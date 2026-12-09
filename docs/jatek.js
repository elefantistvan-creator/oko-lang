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
    ${IS_DE ? `<div class="lesson" id="jI"><div class="ic">🔀</div><div class="nm"><b>${T('Az ige vándorol')}</b><span>${T('Tedd az igét a helyére!')} · ${T('legjobb')}: ${j.best.g || 0}</span></div><span class="chip go">${T('Indít')}</span></div>` : ''}
    <p class="center mut" style="font-size:13px">${left === Infinity ? '⭐ ' + T('Korlátlan játék') : T('Ma még {n} kör', {n:left})}</p>`;
  const go = f => () => { if(jLeft() <= 0) return jOut(); f(pool); };
  if($('jV')) $('jV').onclick = go(jVillam);
  if($('jT')) $('jT').onclick = go(jTetris);
  if($('jI')) $('jI').onclick = () => { if(jLeft() <= 0) return jOut(); jIge(null); };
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
  if($('ag')) $('ag').onclick = () => kind === 'g' ? jIge() : (kind === 'v' ? jVillam : jTetris)(jPool());
  $('hm').onclick = () => (kind === 'g' && jBack || homeJ)();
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

// ---------- Az ige vándorol (csak német célnyelvnél) ----------
// A tanuló saját mentett mondataiból (az AI 'parts' címkéivel). Egy kártya megváltoztatja a helyzetet
// (valami előre kerül / kérdés lesz / weil-dass-wenn mellékmondat), a játékos csak az igét teszi a helyére.
// Nincs időzítő: az első próbára eltalált hely ér pontot. Rossz helynél az ige visszaugrik, és jön egy soros szabály.
const JI_N = 10;
const JI_LOW = new Set('der die das den dem des ein eine einen einem einer eines mein meine meinen meinem meiner dein deine deinen deinem sein seine seinen seinem ihr ihre ihren ihrem unser unsere euer eure dieser diese dieses diesen jeder jede jedes alle viele ich du er es wir man mein'.split(' '));
const JI_SEP = new Set('ab an auf aus bei ein mit nach vor weg zu zurück zusammen fest los her hin heim fern teil statt vorbei weiter wieder'.split(' '));
// teljes bevezető mondatok a mellékmondathoz – így a mondat egész és érthető (jelentés az anyanyelven)
const JI_SUBI = { dass:[['Ich weiß', 'Tudom, hogy …'], ['Ich glaube', 'Azt hiszem, hogy …'], ['Er sagt', 'Azt mondja, hogy …']],
  wenn:[['Es ist gut', 'Jó, ha …'], ['Ich freue mich', 'Örülök, ha …']], weil:[['Das ist wichtig', 'Ez fontos, mert …'], ['Ich sage das', 'Azért mondom, mert …']], ob:[['Ich frage', 'Megkérdezem, hogy …']] };
const jiLow = s => { const [a, ...r] = s.split(' '); return [JI_LOW.has(a.toLowerCase()) ? a.toLowerCase() : a, ...r].join(' '); };
const jiCap = s => s.charAt(0).toUpperCase() + s.slice(1);
// használható alapmondatok: egyszerű főmondat, alany az élen, utána az ige (Ich kaufe heute Brot.)
function jiPool(){
  const out = [];
  Object.values(G().words || {}).forEach(v => (v.items || []).forEach(it => {
    const p = it.parts, de = String(it.de || '').trim();
    if(!Array.isArray(p) || p.length < 3 || !/\.$/.test(de) || /[,;:"„]/.test(de)) return;
    if(p[0][0] !== 'S' || p[1][0] !== 'V' || p.filter(x => x[0] === 'V').length !== 1 || p.some(x => x[0] === 'Q' || x[0] === 'C')) return;
    if(p[0][1].split(' ')[0] === 'Sie' || p[1][1].includes(' ')) return;                         // Sie: ő vagy Ön? – kihagyjuk
    if(p.map(x => x[1]).join(' ') !== de.replace(/\.$/, '').trim()) return;                    // a darabok pontosan a mondatot adják ki
    const e = p.find(x => x[0] === 'E');
    out.push({ p, de, hu:it.hu, sep: !!(e && JI_SEP.has(e[1].toLowerCase())) });
  }));
  const seen = new Set();
  return out.filter(s => !seen.has(s.de) && seen.add(s.de)).sort(() => Math.random() - .5);
}
// egy kártya: darabok (ige nélkül) + az ige helye (rés sorszáma) + szabály
function jiMake(s, kind, c){
  const V = s.p[1][1], S0 = s.p[0][1], rest = s.p.slice(2);
  const base = { s };
  if(kind === 'f'){                                                     // valami előre kerül → ige a 2. helyen, alany utána
    const cand = rest.filter(x => ['T', 'L', 'M'].includes(x[0])); if(!cand.length) return null;
    const f = cand[Math.floor(Math.random() * cand.length)];
    const chips = [jiCap(f[1]), jiLow(S0)].concat(rest.filter(x => x !== f).map(x => x[1]));
    return { ...base, kind, card:'⏪ ' + T('„{w}” kerül előre', {w:jiCap(f[1])}), chips, end:'.', verbs:[{ w:V, at:1, rule:T('Ha más áll az élen, az ige akkor is a 2. helyen marad, az alany mögé kerül.') }] };
  }
  if(kind === 'q'){                                                     // eldöntendő kérdés → ige az élen
    const chips = [jiLow(S0)].concat(rest.map(x => x[1]));
    return { ...base, kind, card:'❓ ' + T('Kérdés lesz belőle'), chips, end:'?', verbs:[{ w:V, at:0, rule:T('Igen/nem kérdésben az ige áll az első helyen.') }] };
  }
  if(kind === 's'){                                                     // weil/dass/wenn → ige a végén
    if(s.sep) return null;                                              // elváló igekötő: a végén összeolvadna (einkaufe) – kihagyjuk
    const chips = [jiLow(S0)].concat(rest.map(x => x[1]));
    const I = JI_SUBI[c][Math.floor(Math.random() * JI_SUBI[c].length)];
    return { ...base, kind, card:'🔗 ' + I[0] + ', ' + c + ' … = ' + T(I[1]), pre:I[0] + ', ' + c, chips, end:'.', verbs:[{ w:V, at:chips.length, rule:T('{c} után az ige a mondat végére megy.', {c:c}) }] };
  }
  return null;
}
// kombinált kártya: értelmes bevezető főmondat (előre tett szóval, ige a 2. helyen) + a tanuló mondata mellékmondatként (ige a végén)
const JI_INTRO = [['Jetzt', 'ich', 'weiß', 'dass', 'Most már tudom, hogy …'], ['Heute', 'ich', 'glaube', 'dass', 'Ma azt hiszem, hogy …'], ['Manchmal', 'ich', 'denke', 'dass', 'Néha azt gondolom, hogy …'], ['Morgen', 'ich', 'frage', 'ob', 'Holnap megkérdezem, hogy …'], ['Natürlich', 'ich', 'sage', 'dass', 'Persze, azt mondom, hogy …']];
function jiCombo(b){
  const [F, Sb, V, c, hu] = JI_INTRO[Math.floor(Math.random() * JI_INTRO.length)];
  const y = jiMake(b, 's', c); if(!y) return null;
  return { s:b, kind:'c', card:'⏪ ' + F + ' … ' + c + ' … = ' + T(hu), chips:[F, Sb, ', ' + c].concat(y.chips), fixed:2, end:'.',
    verbs:[{ w:V, at:1, rule:T('Ha más áll az élen, az ige akkor is a 2. helyen marad, az alany mögé kerül.') }, { ...y.verbs[0], at:y.verbs[0].at + 3 }] };
}
function jiTasks(pool){
  const C = ['weil', 'dass', 'wenn'], t = [];
  const pick = i => pool[i % pool.length];
  for(let i = 0; t.length < JI_N && i < pool.length * 6; i++){
    const n = t.length, c = C[Math.floor(Math.random() * 3)];
    const kinds = n < 3 ? ['f', 'q'] : n < 6 ? ['f', 'q', 's'] : ['c', 'c', 's'];
    const k = kinds[Math.floor(Math.random() * kinds.length)];
    const task = k === 'c' ? jiCombo(pick(i)) : jiMake(pick(i), k, c);
    if(task && !(t.length && t[t.length - 1].chips.join() === task.chips.join())) t.push(task);
  }
  return t;
}
let jBack = null;
function jIge(back){
  if(back !== undefined) jBack = back;
  const pool = jiPool();
  if(pool.length < 3){
    app.innerHTML = `<div class="big"><span class="mslot" data-size="90" data-mood="calm"></span></div><p class="center">${T('Ehhez még több mentett mondat kell. Tanulj még néhány szót!')}</p><div class="row"><button class="pri" id="hm">${T('Vissza')}</button></div>`;
    $('hm').onclick = jBack || homeJ; return;
  }
  const tasks = jiTasks(pool), max = tasks.reduce((a, x) => a + x.verbs.length, 0);
  let k = 0, score = 0, streak = 0;
  const step = () => {
    if(k >= tasks.length) return jEnd('g', score, score >= max * .85 ? T('Igemester!') : score >= max / 2 ? T('Szép kör!') : T('Kör vége'));
    const tk = tasks[k], placed = [];
    let vi = 0, miss = false;
    const render = () => {
      const v = tk.verbs[vi];
      const parts = [];
      if(tk.pre) parts.push(`<span class="jic fx">${esc(tk.pre)}</span>`);
      for(let g = 0; g <= tk.chips.length; g++){
        const here = placed.filter(p => p.at === g);
        here.forEach(p => parts.push(`<span class="jic ok">${esc(p.w)}</span>`));
        if(v) parts.push(`<span class="jg" data-g="${g}"></span>`);
        if(g < tk.chips.length) parts.push(`<span class="jic${tk.fixed === g ? ' fx' : ''}">${esc(tk.chips[g])}</span>`);
      }
      app.innerHTML = `<div class="top"><button class="ghost bkc" id="jx">←</button><span>🔀 ${k + 1} / ${tasks.length}</span><span>${score} ✓${streak >= 3 ? ' 🔥' + streak : ''}</span></div>
        <div class="jib"><span>${tk.s.p.map(x => x[0] === 'V' ? `<b>${esc(x[1])}</b>` : esc(x[1])).join(' ')}.</span><span class="mut">${esc(tk.s.hu || '')}</span></div>
        <div class="jicard">${esc(tk.card)}${v ? `<div class="jiq">${T('Hova kerül az ige?')}${tk.verbs.length > 1 ? ` (${vi + 1}/${tk.verbs.length})` : ''}</div>` : ''}</div>
        <div class="jis">${parts.join('')}<span class="jic end">${tk.end}</span></div>
        <div class="jiv">${v ? `<span class="jvb" id="jvb">${esc(v.w)}</span>` : ''}</div>
        <p class="center mut jir" id="jir">${v ? T('Húzd vagy koppints a helyére') : ''}</p>
        ${v ? '' : `<div class="row"><button class="pri" id="jn">${T('Tovább')}</button></div>`}`;
      $('jx').onclick = () => (jBack || homeJ)();
      if(!v){
        const full = tk.chips.slice(); placed.slice().sort((a, b) => b.at - a.at).forEach(p => full.splice(p.at, 0, p.w));
        let txt = (tk.pre ? tk.pre + ' ' : '') + full.join(' ') + tk.end; txt = txt.replace(/ ,/g, ',');
        try{ say(txt); }catch(e){}
        $('jn').onclick = () => { k++; step(); }; return;
      }
      const drop = g => {
        if(g === v.at){ if(!miss){ score++; streak++; } else streak = 0; placed.push({ w:g === 0 && !tk.pre ? jiCap(v.w) : v.w, at:g }); vi++; miss = false; render(); return; }
        miss = true; streak = 0;
        const b = $('jvb'); b.classList.remove('wig'); void b.offsetWidth; b.classList.add('wig');
        $('jir').textContent = '💡 ' + v.rule; $('jir').classList.add('rule');
      };
      app.querySelectorAll('.jg').forEach(e => e.onclick = () => drop(+e.dataset.g));
      // húzás: az ige követi az ujjat, elengedéskor a legközelebbi résbe kerül
      const vb = $('jvb');
      vb.onpointerdown = ev => {
        ev.preventDefault(); vb.setPointerCapture(ev.pointerId);
        const r0 = vb.getBoundingClientRect(), dx = ev.clientX - r0.left, dy = ev.clientY - r0.top;
        vb.classList.add('drag');
        const gaps = [...app.querySelectorAll('.jg')];
        const near = (x, y) => { let best = null, bd = 70; gaps.forEach(e => { const r = e.getBoundingClientRect(), d = Math.hypot(r.left + r.width / 2 - x, r.top + r.height / 2 - y); if(d < bd){ bd = d; best = e; } }); return best; };
        let moved = false;
        vb.onpointermove = e => { moved = true; vb.style.position = 'fixed'; vb.style.left = (e.clientX - dx) + 'px'; vb.style.top = (e.clientY - dy) + 'px';
          gaps.forEach(g => g.classList.remove('hot')); const n = near(e.clientX, e.clientY); if(n) n.classList.add('hot'); };
        vb.onpointerup = e => { vb.onpointermove = vb.onpointerup = null; vb.classList.remove('drag'); vb.style.position = vb.style.left = vb.style.top = '';
          gaps.forEach(g => g.classList.remove('hot')); if(!moved) return; const n = near(e.clientX, e.clientY); if(n) drop(+n.dataset.g); };
      };
    };
    render();
  };
  step();
}
