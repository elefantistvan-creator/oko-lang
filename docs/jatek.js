// Okoling – Szójáték menü: Villámjáték és Szó-tetrisz az utolsó ~15 tanult szóból. Token nélkül fut (a tanult szavak jelentése mentve van).
// Ingyen naponta 5 kör (villám + tetrisz együtt), prémiumban korlátlan.
'use strict';
const J_FREE = 5;
const T_MIN = 3200;   // tetrisz: 30 találatig a leggyorsabb esés 3,2 mp a tetejétől az aljáig
const T_MIN2 = 1700;  // 30 találat után tovább gyorsul, egészen 1,7 mp-ig (a szót még el lehet olvasni)
function J(){ if(!S.jt) S.jt = { day:'', n:0, best:{ v:0, t:0 } }; if(S.jt.day !== today()){ S.jt.day = today(); S.jt.n = 0; } return S.jt; }
const jLeft = () => (S.premium || S.unl) ? Infinity : Math.max(0, J_FREE + (typeof ptXn === 'function' ? ptXn('jt') : 0) - J().n);   // pontért +3 kör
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
// szó jelentése anyanyelven (2026-12-23): először helyben (tanult szavak, Szótár), ami nincs meg, azt egy AI-hívás hozza és megjegyzi
function wMeanLocal(k){
  k = wKey(k); S.wmc = S.wmc || {};
  if(S.wmc[k]) return S.wmc[k];
  for(const [w, v] of Object.entries(G().words || {})) if(wKey(w) === k && v.m) return v.m;
  if(typeof dAll === 'function'){ const d = dAll().find(x => wKey(x.de) === k && x.m); if(d) return d.m; }
  if(typeof dSmall === 'function'){ const m = dSmall(k); if(m) return m; }
  return '';
}
async function wMeans(keys){
  const miss = [...new Set(keys.map(wKey))].filter(k => !wMeanLocal(k)).slice(0, 12);
  if(miss.length){
    try{
      const sample = await claudeSample;
      if(sample){ const r = await sample(`Give the most common ${LANG_NAME} meaning (1–3 words) of each ${TGT_NAME} word form. Reply ONLY with compact JSON {"word":"meaning"}. Words: ${miss.map(w => JSON.stringify(w)).join(', ')}`, { modelTier:'default', maxTokens:300 });
        const j = pickJson(r && r.text) || {}; S.wmc = S.wmc || {}; Object.entries(j).forEach(([w, m]) => { if(m) S.wmc[wKey(w)] = String(m).slice(0, 40); });
        const ks = Object.keys(S.wmc); if(ks.length > 400) ks.slice(0, ks.length - 400).forEach(k => delete S.wmc[k]); save(); }
    }catch(e){}
  }
  const o = {}; keys.forEach(k => o[wKey(k)] = wMeanLocal(k)); return o;
}
// gyűjtve kéri a hiányzó jelentéseket (2026-12-23): ne menjen el minden lépésnél külön AI-hívás – 3 szó vagy 12 mp után egyszerre, a játék végén a maradék
let wmQ = [], wmW = [], wmT = null;
function wMeanFlush(){
  clearTimeout(wmT); wmT = null; if(!wmQ.length) return;
  const ks = [...new Set(wmQ)], ws = wmW; wmQ = []; wmW = [];
  wMeans(ks).then(() => ws.forEach(([keys, res]) => { const o = {}; keys.forEach(k => o[wKey(k)] = wMeanLocal(k)); res(o); }));
}
function wMeanP(keys){
  return new Promise(res => {
    const miss = keys.map(wKey).filter(k => !wMeanLocal(k));
    if(!miss.length){ const o = {}; keys.forEach(k => o[wKey(k)] = wMeanLocal(k)); return res(o); }
    wmQ.push(...miss); wmW.push([keys, res]);
    if(new Set(wmQ).size >= 3) wMeanFlush(); else { clearTimeout(wmT); wmT = setTimeout(wMeanFlush, 12000); }
  });
}
const wMeanTxt = (ws, M) => ws.map(w => `${esc(w.toUpperCase())}${M[wKey(w)] ? ` <span class="mut">(${esc(M[wKey(w)])})</span>` : ''}`).join(', ');
// saját játékikonok (ic.js); ha az nincs betöltve, marad az emoji
const jIc = (k, e) => typeof icSvg === 'function' && ICONS[k] ? icSvg(k) : e;
function homeJ(){
  const pool = jPool(), left = jLeft(), j = J();
  app.innerHTML = `<div class="masc"><span class="mslot" data-size="48" data-mood="happy"></span><span>${T('Játék a legutóbb tanult szavaiddal. Gyorsan, ügyesen!')}</span></div>
    ${pool.length < 6 ? `<p class="center">${T('Ehhez legalább 6 tanult szó kell. Most {n} van.', {n:pool.length})}</p>` : `
    <h3 class="jcat">⚡ ${T('Ügyességi')}</h3>
    <div class="lesson" id="jV"><div class="ic">${jIc('gV','⚡')}</div><div class="nm"><b>${T('Villámjáték')}</b><span>${T('Gyorsan nyomd meg a jó párt!')} · ${T('legjobb')}: ${j.best.v || 0}</span></div><span class="chip go">${T('Indít')}</span></div>
    <div class="lesson" id="jT"><div class="ic">${jIc('gT','🧱')}</div><div class="nm"><b>${T('Szó-tetrisz')}</b><span>${T('Húzd a téglát a párja fölé!')} · ${T('legjobb')}: ${j.best.t || 0}</span></div><span class="chip go">${T('Indít')}</span></div>
    <h3 class="jcat">📚 ${T('Szókincs')}</h3>
    <div class="lesson" id="jX"><div class="ic">${jIc('gX','🧩')}</div><div class="nm"><b>${T('Keresztrejtvény')}</b><span>${T('Igazi rejtvény a szavaidból')} · ${T('legjobb')}: ${j.best.x || 0}</span></div><span class="chip go">${T('Indít')}</span></div>
    <div class="lesson" id="jK"><div class="ic">${jIc('gK','🔤')}</div><div class="nm"><b>${T('Szókirakó Oko ellen')}</b><span>${T('Rakj ki szavakat a betűidből!')} · ${T('legjobb')}: ${j.best.k || 0}</span></div><span class="chip go">${T('Indít')}</span></div>`}
    <div class="lesson" id="jLc"><div class="ic">${jIc('gL','🔗')}</div><div class="nm"><b>${T('Szólánc Oko ellen')}</b><span>${T('Az utolsó betűvel folytasd!')} · ${T('legjobb')}: ${j.best.l || 0}</span></div><span class="chip go">${T('Indít')}</span></div>
    <h3 class="jcat">📐 ${T('Nyelvtan')}</h3>
    <div class="lesson" id="jHv"><div class="ic">${jIc('gH','🔎')}</div><div class="nm"><b>${T('Hibavadász')}</b><span>${T('Találd meg a hibát a mondatban!')} · ${T('legjobb')}: ${j.best.h || 0}${typeof hvLeft === 'function' && hvLeft() !== Infinity ? ' · ' + T('ma még {n}', {n:hvLeft()}) : ''}</span></div><span class="chip go">${T('Indít')}</span></div>
    ${TGT === 'fr' ? `<div class="lesson" id="jF"><div class="ic">${jIc('gF','🗝️')}</div><div class="nm"><b>${T('avoir vagy être?')}</b><span>${T('je suis allé · j\'ai mangé')} · ${T('legjobb')}: ${j.best.f || 0}</span></div><span class="chip go">${T('Indít')}</span></div>` : ''}
    ${TGT === 'it' ? `<div class="lesson" id="jIt"><div class="ic">${jIc('gIt','🧭')}</div><div class="nm"><b>${T('essere vagy avere?')}</b><span>${T('sono andato · ho mangiato')} · ${T('legjobb')}: ${j.best.i || 0}</span></div><span class="chip go">${T('Indít')}</span></div>` : ''}
    ${TGT === 'ro' ? `<div class="lesson" id="jR"><div class="ic">${jIc('gR','📌')}</div><div class="nm"><b>${T('A névelő a végén')}</b><span>${T('casă → casa, câine → câinele')} · ${T('legjobb')}: ${j.best.r || 0}</span></div><span class="chip go">${T('Indít')}</span></div>` : ''}
    ${TGT === 'es' ? `<div class="lesson" id="jS"><div class="ic">${jIc('gS','⚖️')}</div><div class="nm"><b>${T('ser vagy estar?')}</b><span>${T('A két „lenni” – melyik kell?')} · ${T('legjobb')}: ${j.best.s || 0}</span></div><span class="chip go">${T('Indít')}</span></div>` : ''}
    ${TGT === 'en' ? `<div class="lesson" id="jA"><div class="ic">${jIc('gA','🦘')}</div><div class="nm"><b>${T('A segédige ugrik')}</b><span>${T('Do, does, did – vagy maga az ige ugrik?')} · ${T('legjobb')}: ${j.best.a || 0}</span></div><span class="chip go">${T('Indít')}</span></div>` : ''}
    ${typeof woOn === 'function' && woOn() ? `<div class="lesson${woOpen() ? '' : ' lockd'}" id="jWo"><div class="ic">${jIc('gW','🧩')}</div><div class="nm"><b>${T('Mikor, mit, hol?')}</b><span>${woOpen() ? T('Rakd sorba a mondatot!') + ' · ' + T('legjobb') + ': ' + (j.best.m || 0) : '🔒 ' + T('A 3. szinttől nyílik meg.')}</span></div><span class="chip go">${woOpen() ? T('Indít') : '🔒'}</span></div>` : ''}
    <p class="center mut" style="font-size:13px">${left === Infinity ? '⭐ ' + T('Korlátlan játék') : T('Ma még {n} kör', {n:left})}</p>`;
  const go = f => () => { if(jLeft() <= 0) return jOut(); f(pool); };
  if($('jV')) $('jV').onclick = go(jVillam);
  if($('jT')) $('jT').onclick = go(jTetris);
  if($('jX')) $('jX').onclick = () => { if(jLeft() <= 0) return jOut(); jXw(); };
  if($('jK')) $('jK').onclick = () => { if(jLeft() <= 0) return jOut(); jSk(); };
  if($('jWo')) $('jWo').onclick = () => { if(!woOpen()) return box(T('Ez a játék a 3. szinttől nyílik meg.')); if(jLeft() <= 0) return jOut(); jWo(); };   // a régi „Az ige vándorol” helyett (2026-12-24)
  if($('jA')) $('jA').onclick = () => { if(jLeft() <= 0) return jOut(); jAux(null); };
  if($('jS')) $('jS').onclick = () => { if(jLeft() <= 0) return jOut(); jSer(null); };
  if($('jR')) $('jR').onclick = () => { if(jLeft() <= 0) return jOut(); jRo(null); };
  if($('jIt')) $('jIt').onclick = () => { if(jLeft() <= 0) return jOut(); jIt(null); };   // saját azonosító: a német „Az ige vándorol” is jI volt, az olasz felülírta
  if($('jF')) $('jF').onclick = () => { if(jLeft() <= 0) return jOut(); jFr(null); };
  if($('jHv')) $('jHv').onclick = () => { if(jLeft() <= 0) return jOut(); jHv(); };
  if($('jLc')) $('jLc').onclick = () => { if(jLeft() <= 0) return jOut(); jLanc(); };
}
function jOut(){
  app.innerHTML = `<div class="big"><span class="mslot" data-size="90" data-mood="calm"></span></div><h2 class="center">${T('Mára ennyi játék, holnap folytatjuk!')}</h2>
    <p class="center mut">${T('Ma {n} kört játszottál.', {n:J().n})} ⭐ ${T('Prémiumban korlátlan.')}</p><div class="row">${typeof ptBuy === 'function' ? `<button id="jBuy"${ptN() < 10 ? ' disabled' : ''}>🪙 ${T('+3 kör: {n} pont', {n:10})}</button>` : ''}<button class="pri" id="hm">${T('Vissza')}</button></div>`;
  $('hm').onclick = homeJ;
  if($('jBuy')) $('jBuy').onclick = () => { if(ptBuy('jt')) homeJ(); };
}
function jEnd(kind, score, extra){
  if(typeof wMeanFlush === 'function') wMeanFlush();
  const j = J(); j.n++; if(score > (j.best[kind] || 0)) j.best[kind] = score; save();
  app.innerHTML = `<div class="big"><span class="mslot" data-size="90" data-mood="${score ? 'happy' : 'wave'}"></span></div>
    <h2 class="center">${extra}</h2><p class="center">${T('Pont')}: <b>${score}</b> · ${T('legjobb')}: ${j.best[kind]}</p>
    <p class="center mut">${jLeft() === Infinity ? '' : T('Ma még {n} kör', {n:jLeft()})}</p>
    <div class="row">${jLeft() > 0 ? `<button class="pri" id="ag">${T('Még egy kör')}</button>` : ''}<button id="hm">${T('Vissza')}</button></div>`;
  if($('ag')) $('ag').onclick = () => kind === 'm' ? jWo() : kind === 'h' ? jHv() : kind === 'l' ? jLanc() : kind === 'x' ? jXw() : kind === 'k' ? jSk() : kind === 'g' ? jIge() : kind === 'a' ? jAux() : kind === 's' ? jSer() : kind === 'r' ? jRo() : kind === 'i' ? jIt() : kind === 'f' ? jFr() : (kind === 'v' ? jVillam : jTetris)(jPool());
  $('hm').onclick = () => ((kind === 'g' || kind === 'a' || kind === 's' || kind === 'r' || kind === 'i' || kind === 'f') && jBack || homeJ)();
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
    const w = seq[k], stage = Math.min(3, Math.floor(k / 5)), nOpt = Math.min(4, 2 + stage), ms = [3000, 2600, 2300, 2100][stage];   // legfeljebb 4 válasz (5 már sok), a leggyorsabb 2,1 mp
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
  const H = 12;                                             // oszlopmagasság egységekben
  const unit = s => 1;                                      // minden tégla egyforma, alacsony; a hosszú szó két kis sorban fér el benne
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
      s.pop(); score++; speed = score < 30 ? Math.max(T_MIN, speed * 0.97) : Math.max(T_MIN2, speed * 0.95);   // 30 találat után erősebben gyorsul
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
  $('jd').onclick = () => { if(fall){ fall.t0 -= speed * 0.35; speed = Math.min(5200, speed * 1.03); } };   // lefelé nyíl: ez a szó gyorsabban leér, cserébe a játék egy kicsit visszalassul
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

// ---------- A segédige ugrik (angol célnyelv) ----------
// A tanuló mentett angol mondataiból. Egy kártya kérdést vagy tagadást kér; a játékos kiválasztja a segédigét
// (Do / Does / Did, vagy maga az is / can „ugrik”), utána a teljes helyes mondat jelenik meg. Nincs időzítő.
const JA_BE = { am:"am not", is:"isn't", are:"aren't", was:"wasn't", were:"weren't", can:"can't", could:"couldn't", will:"won't", would:"wouldn't", should:"shouldn't", must:"mustn't", may:"may not", might:"might not" };
const JA_PAST = { went:'go', saw:'see', took:'take', came:'come', got:'get', made:'make', said:'say', knew:'know', thought:'think', gave:'give', found:'find', told:'tell', became:'become', left:'leave', felt:'feel', brought:'bring', began:'begin', kept:'keep', held:'hold', wrote:'write', stood:'stand', heard:'hear', met:'meet', ran:'run', paid:'pay', sat:'sit', spoke:'speak', grew:'grow', lost:'lose', fell:'fall', sent:'send', built:'build', understood:'understand', drew:'draw', broke:'break', spent:'spend', drove:'drive', bought:'buy', wore:'wear', chose:'choose', ate:'eat', forgot:'forget', slept:'sleep', sold:'sell', won:'win', sang:'sing', swam:'swim', drank:'drink', flew:'fly', threw:'throw', caught:'catch', taught:'teach', fought:'fight', woke:'wake', had:'have', did:'do', learnt:'learn', meant:'mean' };
const JA_LOW = new Set('the a an my your his her its our their this that these those he she it we you they some many'.split(' '));
const jaLow = s => { const [a, ...r] = s.split(' '); return [a !== 'I' && JA_LOW.has(a.toLowerCase()) ? a.toLowerCase() : a, ...r].join(' '); };
function jaKnown(){ if(!jaKnown.s){ jaKnown.s = new Set(WORDS.map(w => wKey(w).replace(/^to /, ''))); } return jaKnown.s; }
// az ige elemzése: be/modális (maga ugrik), vagy do / does / did + alapalak
function jaVerb(V, S, key){
  const v = V.toLowerCase(), s = S.toLowerCase(), ok = x => x && (jaKnown().has(x) || x === key);
  if(JA_BE[v]) return { aux:'jump', base:V };
  if(JA_PAST[v]) return { aux:'Did', base:JA_PAST[v] };
  if(/ed$/.test(v)){ for(const c of [v.slice(0, -2), v.slice(0, -1), v.replace(/ied$/, 'y'), v.slice(0, -3)]) if(c.length > 1 && ok(c) && (c !== v.slice(0, -3) || v[v.length - 3] === v[v.length - 4])) return { aux:'Did', base:c }; return null; }
  const pl = ['i', 'you', 'we', 'they'].includes(s) || /^(the |my |your |our |their |these |those )?\w+s$/.test(s) && !/ss$/.test(s);
  if(v === 'has') return { aux:'Does', base:'have' };
  if(v === 'does') return { aux:'Does', base:'do' };
  if(/s$/.test(v) && !pl){ for(const c of [v.replace(/ies$/, 'y'), v.slice(0, -2), v.slice(0, -1)]) if(c !== v && ok(c)) return { aux:'Does', base:c }; return null; }
  if(pl && ok(v)) return { aux:'Do', base:v };
  return null;
}
function jaPool(){
  const out = [], seen = new Set();
  Object.entries(G().words || {}).forEach(([key, v]) => (v.items || []).forEach(it => {
    const p = it.parts, de = String(it.de || '').trim();
    if(!Array.isArray(p) || p.length < 2 || !/\.$/.test(de) || /[,;:"]/.test(de) || seen.has(de)) return;
    if(p[0][0] !== 'S' || p[1][0] !== 'V' || p.filter(x => x[0] === 'V').length !== 1 || p.some(x => ['Q', 'C', 'N'].includes(x[0]))) return;
    if(p[1][1].includes(' ') || /^there$/i.test(p[0][1]) || /n't$/i.test(p[1][1])) return;
    if(p.map(x => x[1]).join(' ') !== de.replace(/\.$/, '').trim()) return;
    const a = jaVerb(p[1][1], p[0][1], wKey(key).replace(/^to /, '')); if(!a) return;
    seen.add(de); out.push({ p, de, hu:it.hu, ...a });
  }));
  return out.sort(() => Math.random() - .5);
}
const JA_RULE = {
  Do:'I / you / we / they mellett do (don\'t) kell, az ige alapalakban marad.',
  Does:'He / she / it mellett does (doesn\'t) kell, és az ige elveszti az -s-t.',
  Did:'Múlt időben did (didn\'t) kell, és az ige visszaáll alapalakba.',
  jump:'Az is / are / was / can típusú ige maga ugrik előre, vagy maga kapja a not-ot – nem kell do.'
};
function jaMake(s, kind){
  const S0 = jaLow(s.p[0][1]), rest = s.p.slice(2).map(x => x[1]).join(' '), V = s.p[1][1];
  if(kind === 'q'){
    const ans = s.aux === 'jump' ? jiCap(V) : s.aux, full = `${ans} ${S0}${s.aux === 'jump' ? '' : ' ' + s.base}${rest ? ' ' + rest : ''}?`;
    const opts = ['Do', 'Does', 'Did', s.aux === 'jump' ? jiCap(V) : jiCap(V)].map(x => x === jiCap(V) ? '⤴ ' + x : x);
    return { s, card:'❓ ' + T('Kérdés lesz belőle'), shape:`<b class="jagap">▢</b> ${esc(S0)} <span class="mut">…</span>${rest ? ' ' + esc(rest) : ''}?`, ans:s.aux === 'jump' ? '⤴ ' + jiCap(V) : s.aux, opts, full, rule:T(JA_RULE[s.aux]) };
  }
  const negs = { Do:"don't", Does:"doesn't", Did:"didn't" }, ans = s.aux === 'jump' ? JA_BE[V.toLowerCase()] : negs[s.aux];
  const full = `${jiCap(S0)} ${s.aux === 'jump' ? ans : ans + ' ' + s.base}${rest ? ' ' + rest : ''}.`;
  const opts = ["don't", "doesn't", "didn't", s.aux === 'jump' ? JA_BE[V.toLowerCase()] : 'not'];
  return { s, card:'🚫 ' + T('Tagadás lesz belőle'), shape:`${esc(jiCap(S0))} <b class="jagap">▢</b> <span class="mut">…</span>${rest ? ' ' + esc(rest) : ''}.`, ans, opts, full,
    rule:T(JA_RULE[s.aux]), notRule:T('Angolban a not nem állhat egyedül az ige előtt: don\'t / doesn\'t / didn\'t kell.') };
}
function jAux(back){
  if(back !== undefined) jBack = back;
  const pool = jaPool();
  if(pool.length < 3){
    app.innerHTML = `<div class="big"><span class="mslot" data-size="90" data-mood="calm"></span></div><p class="center">${T('Ehhez még több mentett mondat kell. Tanulj még néhány szót!')}</p><div class="row"><button class="pri" id="hm">${T('Vissza')}</button></div>`;
    $('hm').onclick = jBack || homeJ; return;
  }
  const tasks = []; for(let i = 0; tasks.length < JI_N && i < pool.length * 3; i++){ const t = jaMake(pool[i % pool.length], Math.random() < .55 ? 'q' : 'n'); if(!tasks.length || tasks[tasks.length - 1].full !== t.full) tasks.push(t); }
  let k = 0, score = 0, streak = 0;
  const step = () => {
    if(k >= tasks.length) return jEnd('a', score, score >= tasks.length * .85 ? T('Segédige-mester!') : score >= tasks.length / 2 ? T('Szép kör!') : T('Kör vége'));
    const tk = tasks[k], V = tk.s.p[1][1]; let miss = false;
    app.innerHTML = `<div class="top"><button class="ghost bkc" id="jx">←</button><span>🦘 ${k + 1} / ${tasks.length}</span><span>${score} ✓${streak >= 3 ? ' 🔥' + streak : ''}</span></div>
      <div class="jib"><span>${tk.s.p.map(x => x[0] === 'V' ? `<b>${esc(x[1])}</b>` : esc(x[1])).join(' ')}.</span><span class="mut">${esc(tk.s.hu || '')}</span></div>
      <div class="jicard">${esc(tk.card)}<div class="jiq">${T('Melyik segédige kell?')}</div></div>
      <div class="jis jash" id="jaS">${tk.shape}</div>
      <div class="jopts jaop">${tk.opts.map(o => `<button class="jo" data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div>
      <p class="center mut jir" id="jir"></p><div class="row" id="jnR"></div>`;
    $('jx').onclick = () => (jBack || homeJ)();
    app.querySelectorAll('.jo').forEach(b => b.onclick = () => {
      if(b.dataset.o === tk.ans){
        if(!miss){ score++; streak++; } else streak = 0;
        app.querySelectorAll('.jo').forEach(x => { x.disabled = true; x.classList.toggle('ok', x === b); });
        $('jaS').innerHTML = `<span class="jaok">${esc(tk.full)}</span>`; $('jir').textContent = '💡 ' + tk.rule; $('jir').classList.add('rule');
        try{ say(tk.full); }catch(e){}
        $('jnR').innerHTML = `<button class="pri" id="jn">${T('Tovább')}</button>`; $('jn').onclick = () => { k++; step(); };
      } else {
        miss = true; streak = 0; b.disabled = true; b.classList.add('bad'); b.classList.remove('wig'); void b.offsetWidth; b.classList.add('wig');
        $('jir').textContent = '💡 ' + (b.dataset.o === 'not' && tk.notRule ? tk.notRule : T('Jelen idő: I / you / we / they → do, he / she / it → does. Múlt idő → did. Az is / are / was / can maga ugrik.')); $('jir').classList.add('rule');
      }
    });
  };
  step();
}

// ---------- ser vagy estar? (spanyol célnyelv) ----------
// A tanuló mentett spanyol mondataiból, amelyekben a ser vagy az estar valamelyik alakja áll. A mondatban az ige helyén rés van,
// két gomb: a ser és az estar ugyanabban a személyben és időben. Nincs időzítő. Válasz után a szabály és a teljes mondat.
const JS_PAIRS = [['soy','estoy'],['eres','estás'],['es','está'],['somos','estamos'],['sois','estáis'],['son','están'],
  ['era','estaba'],['eras','estabas'],['éramos','estábamos'],['erais','estabais'],['eran','estaban'],
  ['sea','esté'],['seas','estés'],['seamos','estemos'],['sean','estén'],['sido','estado'],['ser','estar'],['siendo','estando']];
const JS_MAP = (() => { const m = {}; JS_PAIRS.forEach(([a, b]) => { m[a] = { ser:a, estar:b, is:'ser' }; m[b] = { ser:a, estar:b, is:'estar' }; }); return m; })();
function jsPool(){
  const out = [], seen = new Set();
  Object.values(G().words || {}).forEach(v => (v.items || []).forEach(it => {
    const de = String(it.de || '').trim(); if(!de || seen.has(de)) return;
    const toks = de.split(/\s+/), i = toks.findIndex(t => JS_MAP[t.toLowerCase().replace(/[¿?¡!.,;:«»]/g, '')]);
    if(i < 0) return;
    const raw = toks[i], core = raw.toLowerCase().replace(/[¿?¡!.,;:«»]/g, ''), pre = raw.match(/^[¿¡«]*/)[0], post = raw.match(/[?!.,;:»]*$/)[0];
    seen.add(de); out.push({ de, hu:it.hu, toks, i, pre, post, cap: raw.replace(/^[¿¡«]*/, '')[0] !== raw.replace(/^[¿¡«]*/, '')[0].toLowerCase(), ...JS_MAP[core] });
  }));
  return out.sort(() => Math.random() - .5);
}
function jSer(back){
  if(back !== undefined) jBack = back;
  const pool = jsPool();
  if(pool.length < 3){
    app.innerHTML = `<div class="big"><span class="mslot" data-size="90" data-mood="calm"></span></div><p class="center">${T('Ehhez még több mentett mondat kell. Tanulj még néhány szót!')}</p><div class="row"><button class="pri" id="hm">${T('Vissza')}</button></div>`;
    $('hm').onclick = jBack || homeJ; return;
  }
  const tasks = []; for(let i = 0; tasks.length < JI_N && i < pool.length * 3; i++){ const t = pool[i % pool.length]; if(!tasks.length || tasks[tasks.length - 1].de !== t.de) tasks.push(t); }
  const RULE = { ser:T('Ser: ki, mi, honnan, milyen (tulajdonság), foglalkozás, idő, ár.'), estar:T('Estar: hogy van (állapot, érzés), hol van (hely), és -ando / -iendo előtt.') };
  const cap = (w, c) => c ? w[0].toUpperCase() + w.slice(1) : w;
  let k = 0, score = 0, streak = 0;
  const step = () => {
    if(k >= tasks.length) return jEnd('s', score, score >= tasks.length * .85 ? T('Ser-estar mester!') : score >= tasks.length / 2 ? T('Szép kör!') : T('Kör vége'));
    const tk = tasks[k]; let miss = false;
    const shape = tk.toks.map((t, j) => j === tk.i ? `${esc(tk.pre)}<b class="jagap">▢</b>${esc(tk.post)}` : esc(t)).join(' ');
    const opts = [tk.ser, tk.estar].sort(() => Math.random() - .5);
    app.innerHTML = `<div class="top"><button class="ghost bkc" id="jx">←</button><span>⚖️ ${k + 1} / ${tasks.length}</span><span>${score} ✓${streak >= 3 ? ' 🔥' + streak : ''}</span></div>
      <div class="jib"><span class="mut">${esc(tk.hu || '')}</span></div>
      <div class="jicard">${T('ser vagy estar?')}<div class="jiq">${T('Melyik „lenni” kell ide?')}</div></div>
      <div class="jis jash" id="jaS">${shape}</div>
      <div class="jopts jaop">${opts.map(o => `<button class="jo" data-o="${esc(o)}">${esc(cap(o, tk.cap))}</button>`).join('')}</div>
      <p class="center mut jir" id="jir"></p><div class="row" id="jnR"></div>`;
    $('jx').onclick = () => (jBack || homeJ)();
    app.querySelectorAll('.jo').forEach(b => b.onclick = () => {
      const right = tk[tk.is];
      if(b.dataset.o === right){
        if(!miss){ score++; streak++; } else streak = 0;
        app.querySelectorAll('.jo').forEach(x => { x.disabled = true; x.classList.toggle('ok', x === b); });
        $('jaS').innerHTML = `<span class="jaok">${esc(tk.de)}</span>`; $('jir').textContent = '💡 ' + RULE[tk.is]; $('jir').classList.add('rule');
        try{ say(tk.de); }catch(e){}
        $('jnR').innerHTML = `<button class="pri" id="jn">${T('Tovább')}</button>`; $('jn').onclick = () => { k++; step(); };
      } else {
        miss = true; streak = 0; b.disabled = true; b.classList.add('bad'); b.classList.remove('wig'); void b.offsetWidth; b.classList.add('wig');
        $('jir').textContent = '💡 ' + T('Ser = ki, mi, milyen, honnan. Estar = hogy van, hol van. Melyik illik ide?'); $('jir').classList.add('rule');
      }
    });
  };
  step();
}

// ---------- A névelő a végén (román célnyelv) ----------
// A tanuló tanult román főneveiből (un / o névelővel). Feladat: „egy kutya = un câine → a kutya = ?” – három alakból a helyes
// határozott alakot kell választani (câinele / câine / câinea). Csak szabályos végű szavak kerülnek be, hogy a helyes alak biztos legyen.
function jrDef(art, w){
  if(art === 'o'){ if(/ă$/.test(w)) return w.slice(0, -1) + 'a'; if(/ie$/.test(w)) return w.slice(0, -1) + 'a'; if(/e$/.test(w)) return w + 'a'; if(/ea$/.test(w)) return w + 'ua'; return null; }
  if(/u$/.test(w)) return w + 'l'; if(/e$/.test(w)) return w + 'le'; if(/[bcdfghjklmnprsștțvz]$/.test(w)) return w + 'ul'; return null;
}
function jrPool(){
  const out = [];
  Object.entries(G().words || {}).forEach(([k, v]) => {
    const m = String(k).trim().match(/^(un|o)\s+([a-zăâîșț]+)$/i); if(!m || !v.done) return;
    const art = m[1].toLowerCase(), w = m[2].toLowerCase(), def = jrDef(art, w); if(!def) return;
    const wrong = art === 'o' ? (/ă$/.test(w) ? w.slice(0, -1) + 'ul' : w + 'le') : (/e$/.test(w) ? w + 'a' : w + 'a');
    const opts = [...new Set([def, w, wrong])]; if(opts.length < 3) return;
    out.push({ k, art, w, def, opts, m:String(v.m || '').split(/[;/]/)[0].trim() });
  });
  return out.sort(() => Math.random() - .5);
}
function jRo(back){
  if(back !== undefined) jBack = back;
  const pool = jrPool();
  if(pool.length < 3){
    app.innerHTML = `<div class="big"><span class="mslot" data-size="90" data-mood="calm"></span></div><p class="center">${T('Ehhez még több tanult főnév kell. Tanulj még néhány szót!')}</p><div class="row"><button class="pri" id="hm">${T('Vissza')}</button></div>`;
    $('hm').onclick = jBack || homeJ; return;
  }
  const tasks = []; for(let i = 0; tasks.length < JI_N && i < pool.length * 3; i++){ const t = pool[i % pool.length]; if(!tasks.length || tasks[tasks.length - 1].k !== t.k) tasks.push(t); }
  const RULE = { o:T('Nőnem: -ă → -a (casa), -e → -ea (cartea), -ie → -ia (familia).'), un:T('Hím- és semleges nem: mássalhangzó után -ul (orașul), -u után -l (lucrul), -e után -le (câinele).') };
  let k = 0, score = 0, streak = 0;
  const step = () => {
    if(k >= tasks.length) return jEnd('r', score, score >= tasks.length * .85 ? T('Névelő-mester!') : score >= tasks.length / 2 ? T('Szép kör!') : T('Kör vége'));
    const tk = tasks[k]; let miss = false;
    const opts = tk.opts.slice().sort(() => Math.random() - .5);
    app.innerHTML = `<div class="top"><button class="ghost bkc" id="jx">←</button><span>📌 ${k + 1} / ${tasks.length}</span><span>${score} ✓${streak >= 3 ? ' 🔥' + streak : ''}</span></div>
      <div class="jib"><span>${esc(tk.art + ' ' + tk.w)}</span><span class="mut">${esc(tk.m)}</span></div>
      <div class="jicard">${T('A névelő a végén')}<div class="jiq">${T('Hogy lesz belőle „a(z) …”?')}</div></div>
      <div class="jis jash" id="jaS"><b class="jagap">▢</b></div>
      <div class="jopts jaop">${opts.map(o => `<button class="jo" data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div>
      <p class="center mut jir" id="jir"></p><div class="row" id="jnR"></div>`;
    $('jx').onclick = () => (jBack || homeJ)();
    app.querySelectorAll('.jo').forEach(b => b.onclick = () => {
      if(b.dataset.o === tk.def){
        if(!miss){ score++; streak++; } else streak = 0;
        app.querySelectorAll('.jo').forEach(x => { x.disabled = true; x.classList.toggle('ok', x === b); });
        $('jaS').innerHTML = `<span class="jaok">${esc(tk.art + ' ' + tk.w)} → ${esc(tk.def)}</span>`; $('jir').textContent = '💡 ' + RULE[tk.art]; $('jir').classList.add('rule');
        try{ say(tk.def); }catch(e){}
        $('jnR').innerHTML = `<button class="pri" id="jn">${T('Tovább')}</button>`; $('jn').onclick = () => { k++; step(); };
      } else {
        miss = true; streak = 0; b.disabled = true; b.classList.add('bad'); b.classList.remove('wig'); void b.offsetWidth; b.classList.add('wig');
        $('jir').textContent = '💡 ' + T('A román névelő a szó VÉGÉRE tapad. Nézd meg: un vagy o?'); $('jir').classList.add('rule');
      }
    });
  };
  step();
}

// ---------- essere vagy avere? (olasz célnyelv) ----------
// A múlt idő (passato prossimo) segédigéje: mozgás, változás és visszaható ige → essere (sono andato), a többi → avere (ho mangiato).
// A tanuló mentett mondataiból és a Nyelvtan két témájának mondataiból: a segédige helyén üres hely, két lehetőség (ugyanaz a személy).
const JI_AUX = { ho:'sono', hai:'sei', ha:'è', abbiamo:'siamo', avete:'siete', hanno:'sono', sono:null, sei:'hai', 'è':'ha', siamo:'abbiamo', siete:'avete' };
const JI_PART = w => /(ato|ata|ati|ate|uto|uta|uti|ute|ito|ita|iti|ite)$/.test(w) || ['fatto','detto','visto','preso','scritto','letto','stato','stata','stati','messo','rimasto','rimasta','rimasti','venuto','venuta','venuti','nato','nata','morto','morta','aperto','chiuso','riso','perso','vinto','corso','sceso','scesa','scesi','preso','bevuto','vissuto','successo'].includes(w);
function jitPool(){
  const out = [], seen = new Set(), cl = t => t.toLowerCase().replace(/[¿?¡!.,;:«»]/g, '');
  const add = (de, hu) => {
    de = String(de || '').trim(); if(!de || seen.has(de)) return;
    const toks = de.split(/\s+/);
    const i = toks.findIndex((t, j) => cl(t) in JI_AUX && toks.slice(j + 1, j + 3).some(x => JI_PART(cl(x))));
    if(i < 0) return;
    const raw = toks[i], core = cl(raw), part = cl(toks.slice(i + 1, i + 3).find(x => JI_PART(cl(x))));
    let other = JI_AUX[core];
    if(core === 'sono') other = /[ie]$/.test(part) && !/^(stato|stata)$/.test(part) ? 'hanno' : 'ho';   // io sono / loro sono: a befejezett alak száma dönt
    if(!other) return;
    const isE = ['sono','sei','è','siamo','siete'].includes(core);
    seen.add(de);
    out.push({ de, hu, toks, i, pre:raw.match(/^[«]*/)[0], post:raw.match(/[?!.,;:»]*$/)[0], cap:raw[0] !== raw[0].toLowerCase(), right:core, wrong:other, is:isE ? 'e' : 'a' });
  };
  Object.values(G().words || {}).forEach(v => (v.items || []).forEach(it => add(it.de, it.hu)));
  // a Nyelvtan két múlt idős témájának mondatai mindig benne vannak (így az első napokban is van mivel játszani)
  // a mondat jelentése az anyanyelven: magyarul és románul kézzel írt, máshol a tárolt AI-fordítás (amíg nincs meg, üresen marad, és a háttérben elkészül)
  const need = [];
  (window.NY_T && NY_T.it || []).filter(t => ['passato','essereavere'].includes(t.id)).forEach(t => t.ex.concat(t.pr).forEach(s => {
    const a = s.split('|'), o = { hu:a[1], ro:a[2] };
    if(!txHave(o)) need.push(a[1]);
    add(a[0], txHave(o) ? txs(o) : '');
  }));
  if(need.length && typeof txBatch === 'function') txBatch(need).catch(() => {});
  return out.sort(() => Math.random() - .5);
}
function jIt(back){
  if(back !== undefined) jBack = back;
  const pool = jitPool();
  if(pool.length < 3){
    app.innerHTML = `<div class="big"><span class="mslot" data-size="90" data-mood="calm"></span></div><p class="center">${T('Ehhez még több mentett mondat kell. Tanulj még néhány szót!')}</p><div class="row"><button class="pri" id="hm">${T('Vissza')}</button></div>`;
    $('hm').onclick = jBack || homeJ; return;
  }
  const tasks = []; for(let i = 0; tasks.length < JI_N && i < pool.length * 3; i++){ const t = pool[i % pool.length]; if(!tasks.length || tasks[tasks.length - 1].de !== t.de) tasks.push(t); }
  const RULE = { e:T('Essere: mozgás és változás (andare, venire, arrivare, partire, uscire, tornare, restare, nascere) és a visszaható igék. A befejezett alak igazodik: è andata, siamo arrivati.'),
    a:T('Avere: a legtöbb ige, főleg ha van tárgya: ho mangiato una pizza, abbiamo visto il film.') };
  const cap = (w, c) => c ? w[0].toUpperCase() + w.slice(1) : w;
  let k = 0, score = 0, streak = 0;
  const step = () => {
    if(k >= tasks.length) return jEnd('i', score, score >= tasks.length * .85 ? T('Essere-avere mester!') : score >= tasks.length / 2 ? T('Szép kör!') : T('Kör vége'));
    const tk = tasks[k]; let miss = false;
    const shape = tk.toks.map((t, j) => j === tk.i ? `${esc(tk.pre)}<b class="jagap">▢</b>${esc(tk.post)}` : esc(t)).join(' ');
    const opts = [tk.right, tk.wrong].sort(() => Math.random() - .5);
    app.innerHTML = `<div class="top"><button class="ghost bkc" id="jx">←</button><span>🧭 ${k + 1} / ${tasks.length}</span><span>${score} ✓${streak >= 3 ? ' 🔥' + streak : ''}</span></div>
      <div class="jib"><span class="mut">${esc(tk.hu || '')}</span></div>
      <div class="jicard">${T('essere vagy avere?')}<div class="jiq">${T('Melyik segédige kell a múlt időhöz?')}</div></div>
      <div class="jis jash" id="jaS">${shape}</div>
      <div class="jopts jaop">${opts.map(o => `<button class="jo" data-o="${esc(o)}">${esc(cap(o, tk.cap))}</button>`).join('')}</div>
      <p class="center mut jir" id="jir"></p><div class="row" id="jnR"></div>`;
    $('jx').onclick = () => (jBack || homeJ)();
    app.querySelectorAll('.jo').forEach(b => b.onclick = () => {
      if(b.dataset.o === tk.right){
        if(!miss){ score++; streak++; } else streak = 0;
        app.querySelectorAll('.jo').forEach(x => { x.disabled = true; x.classList.toggle('ok', x === b); });
        $('jaS').innerHTML = `<span class="jaok">${esc(tk.de)}</span>`; $('jir').textContent = '💡 ' + RULE[tk.is]; $('jir').classList.add('rule');
        try{ say(tk.de); }catch(e){}
        $('jnR').innerHTML = `<button class="pri" id="jn">${T('Tovább')}</button>`; $('jn').onclick = () => { k++; step(); };
      } else {
        miss = true; streak = 0; b.disabled = true; b.classList.add('bad'); b.classList.remove('wig'); void b.offsetWidth; b.classList.add('wig');
        $('jir').textContent = '💡 ' + T('Mozgás, változás vagy visszaható ige? Akkor essere. Egyébként avere.'); $('jir').classList.add('rule');
      }
    });
  };
  step();
}

// ---------- avoir vagy être? (francia célnyelv) ----------
// A passé composé segédigéje: mozgás, változás (aller, venir, arriver, partir…) és visszaható ige → être (je suis allé), a többi → avoir (j'ai mangé).
// A tanuló mentett mondataiból és a Nyelvtan két témájának mondataiból; a tagadott és visszaható mondatok kimaradnak (ott nincs tiszta párja).
const JF_AUX = { "j'ai":'je suis', ai:'suis', as:'es', a:'est', avons:'sommes', avez:'êtes', ont:'sont', 'je':null, suis:'ai', es:'as', est:'a', sommes:'avons', 'êtes':'avez', sont:'ont' };
const JF_PART = w => /(é|ée|és|ées)$/.test(w) || /^(fini|finie|parti|partie|partis|sorti|sortie|sortis|dormi|compris|pris|mis|écrit|écrite|fait|dit|vu|bu|lu|eu|été|né|née|mort|morte|venu|venue|venus|descendu|descendue|attendu|perdu|vendu|ri|ouvert|reçu|su|pu|voulu|dû|vécu|connu|resté|restée)$/.test(w);
function jfPool(){
  const out = [], seen = new Set(), cl = t => t.toLowerCase().replace(/[¿?¡!.,;:«»]/g, '');
  const add = (de, hu) => {
    de = String(de || '').trim(); if(!de || seen.has(de)) return;
    const toks = de.split(/\s+/);
    if(toks.some(t => /^(ne|n'.*|pas)$/i.test(cl(t)))) return;
    const i = toks.findIndex((t, j) => cl(t) in JF_AUX && JF_AUX[cl(t)] && toks.slice(j + 1, j + 3).some(x => JF_PART(cl(x))) && !/^(me|te|se|m'|t'|s')$/.test(cl(toks[j - 1] || '')) && !(/^(nous|vous)$/.test(cl(toks[j - 1] || '')) && /^(nous|vous)$/.test(cl(toks[j - 2] || ''))));
    if(i < 0) return;
    const raw = toks[i], core = cl(raw);
    // „je suis” két szó: ha a mondatban „je suis” áll, a csere „j'ai”
    let right = core, wrong = JF_AUX[core], start = i, len = 1;
    if(core === 'suis' && cl(toks[i - 1] || '') === 'je'){ right = 'je suis'; wrong = "j'ai"; start = i - 1; len = 2; }
    seen.add(de);
    out.push({ de, hu, toks, i:start, len, pre:'', post:raw.match(/[?!.,;:»]*$/)[0], cap:toks[start][0] !== toks[start][0].toLowerCase(), right, wrong, is:['suis','es','est','sommes','êtes','sont','je suis'].includes(right) ? 'e' : 'a' });
  };
  Object.values(G().words || {}).forEach(v => (v.items || []).forEach(it => add(it.de, it.hu)));
  const need = [];
  (window.NY_T && NY_T.fr || []).filter(t => ['passe','etre'].includes(t.id)).forEach(t => t.ex.concat(t.pr).forEach(s => {
    const a = s.split('|'), o = { hu:a[1], ro:a[2] };
    if(!txHave(o)) need.push(a[1]);
    add(a[0], txHave(o) ? txs(o) : '');
  }));
  if(need.length && typeof txBatch === 'function') txBatch(need).catch(() => {});
  return out.sort(() => Math.random() - .5);
}
function jFr(back){
  if(back !== undefined) jBack = back;
  const pool = jfPool();
  if(pool.length < 3){
    app.innerHTML = `<div class="big"><span class="mslot" data-size="90" data-mood="calm"></span></div><p class="center">${T('Ehhez még több mentett mondat kell. Tanulj még néhány szót!')}</p><div class="row"><button class="pri" id="hm">${T('Vissza')}</button></div>`;
    $('hm').onclick = jBack || homeJ; return;
  }
  const tasks = []; for(let i = 0; tasks.length < JI_N && i < pool.length * 3; i++){ const t = pool[i % pool.length]; if(!tasks.length || tasks[tasks.length - 1].de !== t.de) tasks.push(t); }
  const RULE = { e:T('Être: mozgás és változás (aller, venir, arriver, partir, entrer, sortir, rester, tomber, naître, mourir) és a visszaható igék. A befejezett alak igazodik: elle est allée, nous sommes arrivés.'),
    a:T('Avoir: a legtöbb ige, főleg ha van tárgya: j\'ai mangé une pizza, nous avons vu le film.') };
  const cap = (w, c) => c ? w[0].toUpperCase() + w.slice(1) : w;
  let k = 0, score = 0, streak = 0;
  const step = () => {
    if(k >= tasks.length) return jEnd('f', score, score >= tasks.length * .85 ? T('Avoir-être mester!') : score >= tasks.length / 2 ? T('Szép kör!') : T('Kör vége'));
    const tk = tasks[k]; let miss = false;
    const shape = tk.toks.map((t, j) => j === tk.i ? `<b class="jagap">▢</b>${esc(tk.len === 1 ? tk.post : '')}` : j > tk.i && j < tk.i + tk.len ? '' : esc(t)).filter(Boolean).join(' ');
    const opts = [tk.right, tk.wrong].sort(() => Math.random() - .5);
    app.innerHTML = `<div class="top"><button class="ghost bkc" id="jx">←</button><span>🗝️ ${k + 1} / ${tasks.length}</span><span>${score} ✓${streak >= 3 ? ' 🔥' + streak : ''}</span></div>
      <div class="jib"><span class="mut">${esc(tk.hu || '')}</span></div>
      <div class="jicard">${T('avoir vagy être?')}<div class="jiq">${T('Melyik segédige kell a múlt időhöz?')}</div></div>
      <div class="jis jash" id="jaS">${shape}</div>
      <div class="jopts jaop">${opts.map(o => `<button class="jo" data-o="${esc(o)}">${esc(cap(o, tk.cap))}</button>`).join('')}</div>
      <p class="center mut jir" id="jir"></p><div class="row" id="jnR"></div>`;
    $('jx').onclick = () => (jBack || homeJ)();
    app.querySelectorAll('.jo').forEach(b => b.onclick = () => {
      if(b.dataset.o === tk.right){
        if(!miss){ score++; streak++; } else streak = 0;
        app.querySelectorAll('.jo').forEach(x => { x.disabled = true; x.classList.toggle('ok', x === b); });
        $('jaS').innerHTML = `<span class="jaok">${esc(tk.de)}</span>`; $('jir').textContent = '💡 ' + RULE[tk.is]; $('jir').classList.add('rule');
        try{ say(tk.de); }catch(e){}
        $('jnR').innerHTML = `<button class="pri" id="jn">${T('Tovább')}</button>`; $('jn').onclick = () => { k++; step(); };
      } else {
        miss = true; streak = 0; b.disabled = true; b.classList.add('bad'); b.classList.remove('wig'); void b.offsetWidth; b.classList.add('wig');
        $('jir').textContent = '💡 ' + T('Mozgás, változás vagy visszaható ige? Akkor être. Egyébként avoir.'); $('jir').classList.add('rule');
      }
    });
  };
  step();
}
