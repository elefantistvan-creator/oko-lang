// Okoling – Szójáték menü: Villámjáték és Szó-tetrisz az utolsó ~15 tanult szóból. Token nélkül fut (a tanult szavak jelentése mentve van).
// Ingyen naponta 5 kör (villám + tetrisz együtt), prémiumban korlátlan.
'use strict';
const J_FREE = 5;
const T_MIN = 3200;   // tetrisz: a leggyorsabb esés is legalább 3,2 mp a tetejétől az aljáig
function J(){ if(!S.jt) S.jt = { day:'', n:0, best:{ v:0, t:0 } }; if(S.jt.day !== today()){ S.jt.day = today(); S.jt.n = 0; } return S.jt; }
const jLeft = () => (S.premium || S.unl) ? Infinity : Math.max(0, J_FREE - J().n);
// a játék szavai: 10 legutóbb tanult + 5 régebbi (nehéz vagy rég látott) szó, célnyelv + jelentés az anyanyelven; jelentés nélküli szó nem
function jPool(n = 15){
  const g = G(), all = Object.entries(g.words).filter(([, v]) => v.done && v.m && v.m !== '(teszt)').sort((a, b) => b[1].done - a[1].done);
  const fresh = all.slice(0, 10), rest = all.slice(10);
  // 5 régebbi szó az elfelejtés ellen: előnyben a nehéz (hibás) és a rég látott szavak
  const score = ([, v]) => (v.weak && Date.now() - v.weak < 30 * 86400000 ? 3 : 0) + (Date.now() - (v.last || v.done)) / (7 * 86400000) + Math.random() * 1.5;
  const old = rest.map(e => [e, score(e)]).sort((a, b) => b[1] - a[1]).slice(0, n - fresh.length).map(x => x[0]);
  return fresh.concat(old).map(([w, v]) => ({ t:w, n:String(v.m).split(/[;,/]/)[0].trim() }));
}
// hasonló szó (hamis válasznak): közös eleje, hasonló hossz – így tényleg figyelni kell
function jSimilar(word, pool, side, k){
  const sc = x => { const a = wKey(word[side]), b = wKey(x[side]); let p = 0; while(p < a.length && p < b.length && a[p] === b[p]) p++; return p * 2 - Math.abs(a.length - b.length) * 0.5 + Math.random(); };
  return pool.filter(x => x !== word && x[side] !== word[side]).sort((a, b) => sc(b) - sc(a)).slice(0, k);
}
function homeJ(){
  const pool = jPool(), left = jLeft(), j = J();
  app.innerHTML = `<div class="masc"><span class="mslot" data-size="48" data-mood="happy"></span><span>${T('Játék a legutóbb tanult szavaiddal. Gyorsan, ügyesen!')}</span></div>
    ${pool.length < 6 ? `<p class="center">${T('Ehhez legalább 6 tanult szó kell. Most {n} van.', {n:pool.length})}</p>` : `
    <div class="lesson" id="jV"><div class="ic">⚡</div><div class="nm"><b>${T('Villámjáték')}</b><span>${T('Gyorsan nyomd meg a jó párt!')} · ${T('legjobb')}: ${j.best.v || 0}</span></div><span class="chip go">${T('Indít')}</span></div>
    <div class="lesson" id="jT"><div class="ic">🧱</div><div class="nm"><b>${T('Szó-tetrisz')}</b><span>${T('Húzd a téglát a párja fölé!')} · ${T('legjobb')}: ${j.best.t || 0}</span></div><span class="chip go">${T('Indít')}</span></div>`}
    <p class="center mut" style="font-size:13px">${left === Infinity ? '⭐ ' + T('Korlátlan játék') : T('Ma még {n} kör', {n:left})}</p>`;
  const go = f => () => { if(jLeft() <= 0) return jOut(); f(pool); };
  if($('jV')) $('jV').onclick = go(jVillam);
  if($('jT')) $('jT').onclick = go(jTetris);
}
function jOut(){
  app.innerHTML = `<div class="big"><span class="mslot" data-size="90" data-mood="calm"></span></div><h2 class="center">${T('Mára ennyi játék, holnap folytatjuk!')}</h2>
    <p class="center mut">${T('Ma {n} kört játszottál.', {n:J().n})} ⭐ ${T('Prémiumban korlátlan.')}</p><div class="row"><button class="pri" id="hm">${T('Vissza')}</button></div>`;
  $('hm').onclick = homeJ;
}
function jEnd(kind, score, extra){
  const j = J(); j.n++; if(score > (j.best[kind] || 0)) j.best[kind] = score; save();
  app.innerHTML = `<div class="big"><span class="mslot" data-size="90" data-mood="${score ? 'happy' : 'wave'}"></span></div>
    <h2 class="center">${extra}</h2><p class="center">${T('Pont')}: <b>${score}</b> · ${T('legjobb')}: ${j.best[kind]}</p>
    <p class="center mut">${jLeft() === Infinity ? '' : T('Ma még {n} kör', {n:jLeft()})}</p>
    <div class="row">${jLeft() > 0 ? `<button class="pri" id="ag">${T('Még egy kör')}</button>` : ''}<button id="hm">${T('Vissza')}</button></div>`;
  if($('ag')) $('ag').onclick = () => (kind === 'v' ? jVillam : jTetris)(jPool());
  $('hm').onclick = homeJ;
}

// ---------- Villámjáték ----------
// 20 kérdés; a szavak keverve, mindegyik többször, de közben 3+ másik jön; mindkét irány;
// fokozatok: 2 válasz / 3 mp → 3 válasz / 2,5 mp → 4 válasz / 2 mp → 5 válasz / 1,6 mp
function jVillam(pool){
  const N = 20, seq = [];
  let bag = [];
  while(seq.length < N){
    if(!bag.length) bag = pool.slice().sort(() => Math.random() - .5);
    const i = bag.findIndex(w => !seq.slice(-3).includes(w)); seq.push(bag.splice(i < 0 ? 0 : i, 1)[0]);
  }
  let k = 0, score = 0, streak = 0, timer = null;
  const step = () => {
    if(k >= N) return jEnd('v', score, score >= 16 ? T('Villámgyors!') : score >= 10 ? T('Szép kör!') : T('Kör vége'));
    const w = seq[k], stage = Math.min(3, Math.floor(k / 5)), nOpt = 2 + stage, ms = [3000, 2600, 2300, 2100][stage];   // a leggyorsabb is 2,1 mp: 5 választ el kell olvasni
    const dir = Math.random() < .5;                         // true: anyanyelvi szó → célnyelvi válasz
    const q = dir ? w.n : w.t, side = dir ? 't' : 'n';
    const opts = [w].concat(jSimilar(w, pool, side, nOpt - 1)).sort(() => Math.random() - .5);
    app.innerHTML = `<div class="top"><button class="ghost bkc" id="jx">←</button><span>⚡ ${k + 1} / ${N}</span><span>${score} ✓${streak >= 3 ? ' 🔥' + streak : ''}</span></div>
      <div class="jq">${esc(q)}</div><div class="jbar"><i id="jb"></i></div>
      <div class="jopts">${opts.map((o, i) => `<button class="jo" data-i="${i}">${esc(o[side])}</button>`).join('')}</div>`;
    $('jx').onclick = () => { clearTimeout(timer); homeJ(); };
    const bar = $('jb'); bar.style.transition = `width ${ms}ms linear`; requestAnimationFrame(() => requestAnimationFrame(() => bar.style.width = '0%'));
    let done = false;
    const answer = i => {
      if(done) return; done = true; clearTimeout(timer);
      const ok = i != null && opts[i] === w;
      if(ok){ score++; streak++; } else streak = 0;
      app.querySelectorAll('.jo').forEach((b, bi) => { if(opts[bi] === w) b.classList.add('ok'); else if(bi === i) b.classList.add('bad'); });
      k++; setTimeout(step, ok ? 350 : 900);
    };
    app.querySelectorAll('.jo').forEach(b => b.onclick = () => answer(+b.dataset.i));
    timer = setTimeout(() => answer(null), ms);
  };
  step();
}

// ---------- Szó-tetrisz ----------
// 3 oszlop; alul egy-egy célnyelvi szó. Fentről a párjuk esik (anyanyelven). Jó helyre esik: mindkettő eltűnik, előbukkan az alatta lévő.
// Rossz helyre esik: ráfekszik az oszlopra – onnan csak a SAJÁT párja tünteti el (a másik nyelven). Mindig jön olyan tégla, ami valahova illik.
// Ha egy oszlop felér a tetejéig: vége. Az esés egyre gyorsul.
function jTetris(pool){
  const H = 9;                                              // oszlopmagasság egységekben
  const unit = s => String(s).length > 12 ? 2 : 1;          // hosszú szó: két sor
  const cols = [[], [], []];
  let reserve = pool.slice().sort(() => Math.random() - .5), score = 0, speed = 5200, raf = null, over = false;
  const nextWord = () => { if(!reserve.length) reserve = pool.slice().sort(() => Math.random() - .5); return reserve.pop(); };
  const onBoard = () => cols.flat().map(b => b.w);
  for(let c = 0; c < 3; c++){ let w = nextWord(), g = 0; while(onBoard().includes(w) && g++ < 20) w = nextWord(); cols[c].push({ w, side:'t' }); }
  const height = c => cols[c].reduce((a, b) => a + unit(b.w[b.side]), 0);
  let fall = null;
  const spawn = () => {
    const tops = cols.map((s, c) => s.length ? { c, b:s[s.length - 1] } : null).filter(Boolean);
    const pick = tops[Math.floor(Math.random() * tops.length)].b;
    fall = { w:pick.w, side:pick.side === 't' ? 'n' : 't', col:1, y:0, t0:performance.now() };
  };
  app.innerHTML = `<div class="top"><button class="ghost bkc" id="jx">←</button><span>🧱 ${T('Szó-tetrisz')}</span><span id="jsc">0</span></div>
    <div class="jt" id="jt"><div class="jtc" data-c="0"></div><div class="jtc" data-c="1"></div><div class="jtc" data-c="2"></div><div class="jfb" id="jfb"></div></div>
    <div class="row jctl"><button id="jl">◀</button><button id="jd">⬇</button><button id="jr">▶</button></div>`;
  const board = $('jt'), fb = $('jfb');
  const draw = () => {
    const uh = (board.clientHeight - 8) / H;   // egy sor magassága: a tégla csak annyi, amennyi a szónak kell
    board.querySelectorAll('.jtc').forEach((el, c) => { el.innerHTML = cols[c].map(b => `<div class="jtb ${b.side === 't' ? 'tg' : 'nt'}" style="height:${unit(b.w[b.side]) * uh - 2}px">${esc(b.w[b.side])}</div>`).reverse().join(''); });
    $('jsc').textContent = score;
  };
  const land = () => {
    const c = fall.col, s = cols[c], top = s[s.length - 1];
    if(top && top.w === fall.w && top.side !== fall.side){
      s.pop(); score++; speed = Math.max(T_MIN, speed * 0.97);   // lassabban gyorsul, és van felső határ: a szót el kell tudni olvasni
      if(!s.length){ let w = nextWord(), g = 0; while(onBoard().includes(w) && g++ < 20) w = nextWord(); s.push({ w, side:'t' }); }
      board.classList.add('hit'); setTimeout(() => board.classList.remove('hit'), 180);
    } else {
      s.push({ w:fall.w, side:fall.side });
      board.classList.add('miss'); setTimeout(() => board.classList.remove('miss'), 250);
      if(height(c) >= H){ over = true; }
    }
    draw();
    if(over){ cancelAnimationFrame(raf); fb.style.display = 'none'; setTimeout(() => jEnd('t', score, T('Felért a torony!')), 700); return; }
    spawn();
  };
  const tick = now => {
    if(over || !document.getElementById('jt')) return;
    const bh = board.clientHeight - 8, uh = bh / H;
    const stackTop = bh - height(fall.col) * uh, fh = unit(fall.w[fall.side]) * uh;
    fall.y = (now - fall.t0) / speed * bh;
    if(fall.y + fh >= stackTop){ land(); }
    else { fb.style.top = fall.y + 'px'; fb.style.left = (fall.col * 33.333) + '%'; fb.style.height = (fh - 4) + 'px'; fb.textContent = fall.w[fall.side]; fb.className = 'jfb ' + (fall.side === 't' ? 'tg' : 'nt'); }
    raf = requestAnimationFrame(tick);
  };
  const move = d => { if(!fall) return; const nc = Math.max(0, Math.min(2, fall.col + d)); const bh = board.clientHeight - 8; if(fall.y + unit(fall.w[fall.side]) * bh / H < bh - height(nc) * bh / H) fall.col = nc; };
  $('jl').onclick = () => move(-1); $('jr').onclick = () => move(1);
  $('jd').onclick = () => { if(fall) fall.t0 -= speed * 0.35; };
  board.onpointerdown = e => { const r = board.getBoundingClientRect(), c = Math.floor((e.clientX - r.left) / r.width * 3); if(fall) move(c - fall.col); };
  $('jx').onclick = () => { over = true; cancelAnimationFrame(raf); homeJ(); };
  draw(); spawn(); raf = requestAnimationFrame(tick);
}
