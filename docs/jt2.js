// Okoling – két új játék (2026-12-23)
//  • Hibavadász (nyelvtan): a saját tanult mondataidból Oko mindegyikbe egy hibát tesz (névelő/eset, igealak, elírt szó, szórend) – bökj a hibás szóra.
//    Egy kör 10 mondat, egy AI-hívás. Jó elsőre +10, másodikra +5. 💡 1 pont: megmutatja, a mondat melyik felében van.
//  • Szólánc Oko ellen (szókincs): felváltva mondtok szót, mindig az előző utolsó betűjével. 30 mp / lépés, egy szó csak egyszer.
//    Pont: a szó hossza; ha Oko feladja, +10. 💡 2 pont: egy lehetséges szó első két betűje. Minden szó mellett ott a jelentése.
'use strict';

// ---------- Hibavadász ----------
const HV_N = 10;
const hvTok = t => String(t).split(/\s+/).filter(Boolean);
const hvCore = t => czN(String(t).replace(/[^\p{L}\p{N}'’-]/gu, ''));
// a hibás és a jó mondat összevetése: pontosan egy eltérő szó, vagy két szomszédos, felcserélt szó (szórend)
function hvDiff(good, bad){
  const A = hvTok(good), B = hvTok(bad);
  if(A.length !== B.length || A.length < 2) return null;
  const d = []; A.forEach((x, i) => { if(hvCore(x) !== hvCore(B[i])) d.push(i); });
  if(d.length === 1) return d;
  if(d.length === 2 && d[1] === d[0] + 1 && hvCore(A[d[0]]) === hvCore(B[d[1]]) && hvCore(A[d[1]]) === hvCore(B[d[0]])) return d;
  return null;
}
// szavanként legfeljebb egy mondat, és egy mondat csak egyszer (2026-12-23: ugyanaz a szó ne jöjjön 3×)
function hvPool(){
  const out = [], seen = new Set();
  Object.entries(G().words || {}).sort(() => Math.random() - .5).forEach(([w, v]) => {
    const ok = (v.items || []).filter(it => it && it.de && it.hu && hvTok(it.de).length >= 3 && hvTok(it.de).length <= 14 && !seen.has(czN(it.de)));
    if(!ok.length) return; const it = ok[Math.floor(Math.random() * ok.length)]; seen.add(czN(it.de)); out.push({ de:it.de, hu:it.hu, w });
  });
  return out.slice(0, 14);
}
// free-ben naponta legfeljebb 2 Hibavadász-kör (2026-12-23: egy kör egy nagyobb AI-hívás)
const HV_FREE = 2;
function hvS(){ const j = J(); if(!j.hv || j.hv.d !== today()) j.hv = { d:today(), n:0 }; return j.hv; }
const hvLeft = () => (S.premium || S.unl) ? Infinity : Math.max(0, HV_FREE - hvS().n);
async function jHv(){
  if(!hvLeft()){ app.innerHTML = `<div class="big"><span class="mslot" data-size="90" data-mood="calm"></span></div><h2 class="center">${T('Mára megvolt a 2 Hibavadász-kör.')}</h2><p class="center mut">${T('Holnap újra jöhet. Prémiumban korlátlan.')}</p><div class="row"><button class="pri" id="hm">${T('Vissza')}</button></div>`; $('hm').onclick = homeJ; return; }
  const pool = hvPool();
  if(pool.length < 4){ app.innerHTML = `<p class="center">${T('Ehhez legalább 4 tanult mondat kell.')}</p><div class="row"><button class="pri" id="hm">${T('Vissza')}</button></div>`; $('hm').onclick = homeJ; return; }
  app.innerHTML = `<div class="masc"><span class="mslot" data-size="48" data-mood="think"></span><span>${T('Oko elrejti a hibákat a mondataidban…')}</span></div>`;
  let list = [];
  try{
    const sample = await claudeSample; if(!sample) throw { code:'unavailable' };
    const r = await sample(`You make a grammar game for a learner of ${TGT_NAME} (native ${LANG_NAME}, level ${Math.floor((G().sub || 0) / 10)} of 10).
For each numbered correct sentence, write a version with EXACTLY ONE clear, unambiguous mistake that a native speaker would immediately call wrong. Vary the mistake type across sentences:
- wrong article or wrong case ending (change one word),
- wrong verb form / conjugation (change one word),
- a misspelled word (change 1–2 letters of one word so it is not a real word),
- wrong word order (swap exactly two neighbouring words).
Rules: keep every other word identical, same number of words, same punctuation. Never make the mistake in the same word twice across the sentences. The mistake must not produce another correct sentence.
For each, give a one-sentence explanation in ${LANG_NAME} of what is wrong and the correct form (proper grammar terms in ${LANG_NAME}).
Sentences:
${pool.map((x, i) => `${i}. ${x.de}`).join('\n')}
Reply ONLY with JSON: {"items":[{"i":0,"bad":"…","why":"…"}]}`, { modelTier:'default', maxTokens:1800 });
    const j = pickJson(r && r.text);
    const usedW = new Set(), usedI = new Set();   // egy körben minden hibás szó és minden mondat más
    ((j && j.items) || []).forEach(x => { const src = pool[+x.i]; if(!src || !x.bad || usedI.has(+x.i)) return; const d = hvDiff(src.de, x.bad); if(!d) return;
      const key = d.map(i => hvCore(hvTok(src.de)[i])).join(' '); if(usedW.has(key)) return; usedW.add(key); usedI.add(+x.i);
      list.push({ ...src, bad:String(x.bad), idx:d, why:String(x.why || '') }); });
  }catch(e){ app.innerHTML = `<p class="center">${gErr(e)}</p><div class="row"><button id="hm">${T('Vissza')}</button></div>`; $('hm').onclick = homeJ; return; }
  list = list.slice(0, HV_N);
  if(list.length >= 3 && !S.premium){ hvS().n++; save(); }   // csak a sikeresen előkészített kör számít
  if(list.length < 3){ app.innerHTML = `<p class="center">${T('Most nem sikerült a mondatokat előkészíteni. Próbáld újra!')}</p><div class="row"><button class="pri" id="ag">${T('Újra')}</button><button id="hm">${T('Vissza')}</button></div>`; $('ag').onclick = jHv; $('hm').onclick = homeJ; return; }
  const st = { k:0, score:0, help:0 };
  const step = () => {
    if(st.k >= list.length) return jEnd('h', st.score, T('Hibavadászat vége!'));
    const x = list[st.k], toks = hvTok(x.bad); let tries = 0, done = false, hint = false;
    const draw = () => {
      const half = Math.ceil(toks.length / 2), inFirst = x.idx[0] < half;
      app.innerHTML = `<div class="top czs"><button class="ghost bkc" id="quit">←</button><span>🔎 ${T('Hibavadász')} · ${st.score}</span><span>${st.k + 1} / ${list.length}</span></div>
        <div class="bar"><i style="width:${st.k / list.length * 100}%"></i></div>
        <p class="center mut" style="margin:10px 0 4px">${T('Melyik szó hibás?')}</p>
        <div class="hu">${esc(x.hu)}</div>
        <div class="hvs">${toks.map((t, i) => `<button class="hvw${hint && (i < half) !== inFirst ? ' dim' : ''}" data-i="${i}">${esc(t)}</button>`).join('')}</div>
        <div class="fb" id="hvFb"></div>
        <div class="row" id="hvB"><button class="ghost" id="hvH">💡 ${ptHelpLbl(st, 1)}</button></div>`;
      $('quit').onclick = homeJ;
      $('hvH').onclick = () => { if(hint || done) return; if(!ptHelp(st, 1)) return; hint = true; draw(); };
      app.querySelectorAll('.hvw').forEach(b => b.onclick = () => {
        if(done) return; const i = +b.dataset.i;
        if(x.idx.includes(i)){ done = true; const p = tries ? 5 : 10; st.score += p; reveal(true, p); }
        else { b.classList.add('bad'); b.disabled = true; tries++; if(tries >= 2){ done = true; reveal(false, 0); } else $('hvFb').innerHTML = `<div class="badt">${T('Nem ez. Még egy próba!')}</div>`; }
      });
    };
    const reveal = (ok, p) => {
      const good = hvTok(x.de);
      app.querySelectorAll('.hvw').forEach(b => { const i = +b.dataset.i; b.disabled = true; if(x.idx.includes(i)) b.classList.add(ok ? 'ok' : 'miss'); });
      $('hvFb').innerHTML = `${ok ? `<div class="okt">${T('Megtaláltad!')} +${p}</div>` : `<div class="badt">${T('Ez volt a hiba:')}</div>`}
        <div class="mut">${T('Helyesen:')} <b>${good.map((t, i) => x.idx.includes(i) ? `<u>${esc(t)}</u>` : esc(t)).join(' ')}</b></div>${x.why ? `<div class="hvwhy">💡 ${esc(x.why)}</div>` : ''}`;
      $('hvB').innerHTML = `<button id="hvSay">🔊</button><button class="pri" id="hvNx">${T('Tovább')}</button>`;
      $('hvSay').onclick = () => say(x.de); $('hvNx').onclick = () => { st.k++; step(); };
    };
    draw();
  };
  step();
}

// ---------- Szólánc Oko ellen ----------
// a szólistán kívüli szó: létező szó-e (egy rövid AI-kérdés, megjegyezve; a jelentést is hozza)
async function lcReal(w){
  S.skW = S.skW || {}; const k = TGT + ':' + w;
  if(k in S.skW) return S.skW[k];
  try{
    const sample = await claudeSample; if(!sample) return false;
    const r = await sample(`Is "${w}" a real, correctly spelled ${TGT_NAME} word (any normal form: inflected verb, plural, case form, adjective ending – but no proper names, abbreviations or made-up words)? If yes, also give its most common ${LANG_NAME} meaning (1–3 words). Reply ONLY with compact JSON: {"ok":true,"m":"meaning"} or {"ok":false}`, { modelTier:'default', maxTokens:60 });
    const j = pickJson(r && r.text); if(!j || typeof j.ok !== 'boolean') return false;
    S.skW[k] = j.ok; if(j.ok && j.m){ S.wmc = S.wmc || {}; S.wmc[wKey(w)] = String(j.m).slice(0, 40); }
    save(); return j.ok;
  }catch(e){ return false; }
}
const LC_SEC = 30;   // 20 → 30 mp (2026-12-30): hosszabb szóra is legyen idő
const lcBare = k => czBare(String(k).toLowerCase());
function jLanc(){
  const dict = skDict(30), learned = new Set(Object.entries(G().words || {}).filter(([, v]) => v.done).map(([w]) => wKey(w)));
  const lim = typeof vocNeed === 'function' ? vocNeed((G().sub || 0)) + 200 : 600;
  const okoPool = [...new Set((typeof WORDS !== 'undefined' ? WORDS : []).slice(0, lim).map(wKey).concat([...learned]))].filter(k => dict.has(k) && /^\p{L}{3,}$/u.test(k));
  if(okoPool.length < 40){ app.innerHTML = `<p class="center">${T('Ehhez legalább 6 tanult szó kell. Most {n} van.', {n:learned.size})}</p><div class="row"><button class="pri" id="hm">${T('Vissza')}</button></div>`; $('hm').onclick = homeJ; return; }
  const starts = new Set([...dict].map(k => lcBare(k)[0]));
  // megjelenítés eredeti írásmóddal (németben a főnév nagybetűs: Haus, nem haus) – 2026-12-23
  const disp = {}; (typeof WORDS !== 'undefined' ? WORDS : []).concat(Object.keys(G().words || {})).forEach(w => { const k = wKey(w); if(!disp[k]) disp[k] = String(w).replace(W_ART, '').replace(/[.,!?;:]/g, '').trim(); });
  const D = k => disp[k] || k;
  // a lánc betűje: az utolsó betű; ha azzal semmi sem kezdődik (pl. ß, x), az előtte lévő
  const nextLetter = k => { const b = lcBare(k); for(let i = b.length - 1; i >= 0; i--) if(starts.has(b[i])) return b[i]; return b[b.length - 1]; };
  const st = { chain:[], used:new Set(), score:0, help:0, letter:'', timer:null, t0:0, msg:'', M:{} };
  const add = (k, who) => { st.chain.push({ k, who }); st.used.add(k); st.letter = nextLetter(k); st.M[k] = wMeanLocal(k);
    if(!st.M[k]) wMeanP([k]).then(M => { st.M[k] = M[k] || ''; if($('lcList')) $('lcList').innerHTML = listH(); }); };   // csak a lista frissül: a teljes újrarajzolás törölte a beírt szót (2026-12-30)
  const cands = (pool) => pool.filter(k => !st.used.has(k) && lcBare(k)[0] === st.letter);
  const stopT = () => { if(st.timer){ clearInterval(st.timer); st.timer = null; } };
  const end = (why, bonus) => { stopT(); st.score += bonus || 0;
    const list = st.chain.map(x => `${x.who === 'o' ? '🔵' : '🟠'} ${esc(D(x.k))}${st.M[x.k] ? ` <span class="mut">(${esc(st.M[x.k])})</span>` : ''}`).join(' → ');
    jEnd('l', st.score, why + `<div class="lcend">${list}</div>`); };
  const listH = () => st.chain.slice(-3)   // kevesebb sor, hogy a beíró és a gomb a billentyűzet fölött maradjon
    .map(x => `<div class="lci ${x.who}"><b>${esc(D(x.k))}</b>${st.M[x.k] ? `<span class="mut">${esc(st.M[x.k])}</span>` : ''}</div>`).join('');
  const draw = () => {
    app.innerHTML = `<div class="top czs"><button class="ghost bkc" id="quit">←</button><span>🔗 ${T('Szólánc')} · ${st.score}</span><span>${st.chain.length}</span></div>
      <div class="bar lcbar"><i id="lcT" style="width:100%"></i></div>
      <div class="lclist" id="lcList">${listH()}</div>
      <div class="lcrow"><span class="lcq">${T('A te szavad ezzel kezdődik:')}</span><span class="lcl">${esc(st.letter.toUpperCase())}</span></div>
      <div class="lcin"><input id="lcIn" class="inp" autocomplete="off" autocapitalize="off" spellcheck="false"><button class="pri" id="lcOk">${T('Mehet')}</button></div>
      <div class="fb" id="lcFb">${st.msg}</div>
      ${TGT_CFG.chars ? `<div class="czum">${[...TGT_CFG.chars].map(c => `<button data-c="${c}">${c}</button>`).join('')}</div>${czumNote()}` : ''}
      <div class="row"><button class="ghost" id="lcH">💡 ${ptHelpLbl(st, 2)}</button><button class="ghost" id="lcG">${T('Feladom')}</button></div>`;
    $('quit').onclick = () => { stopT(); homeJ(); };
    const inp = $('lcIn'); inp.focus(); inp.onkeydown = e => { if(e.key === 'Enter') $('lcOk').click(); };
    app.querySelectorAll('.czum button').forEach(b => b.onclick = () => { inp.value += b.dataset.c; inp.focus(); });
    $('lcG').onclick = () => end(T('Feladtad – Oko nyert.'));
    $('lcH').onclick = () => { const c = cands(okoPool).concat(cands([...dict])); if(!c.length) return; if(!ptHelp(st, 2)) return; const w = c[Math.floor(Math.random() * Math.min(c.length, 8))]; st.msg = '💡 ' + T('Próbáld így: {w}…', {w:D(w).slice(0, 2)}); $('lcFb').innerHTML = st.msg; $('lcH').innerHTML = '💡 ' + ptHelpLbl(st, 2); inp.focus(); };
    $('lcOk').onclick = () => {
      const k = wKey(inp.value); if(!k) return;
      if(lcBare(k)[0] !== st.letter){ $('lcFb').innerHTML = `<div class="badt">${T('Ezzel a betűvel kell kezdődnie: {l}', {l:st.letter.toUpperCase()})}</div>`; return; }
      if(st.used.has(k)){ $('lcFb').innerHTML = `<div class="badt">${T('Ezt már mondtátok.')}</div>`; return; }
      const accept = () => { stopT(); st.score += k.length; add(k, 'p'); st.msg = `<div class="okt">+${k.length}</div>`; draw(); okoMove(); };
      if(dict.has(k)) return accept();
      // nincs a szólistában: Oko megnézi, létező szó-e (az óra közben áll) – 2026-12-23
      const rem = Math.max(1000, LC_SEC * 1000 - (Date.now() - st.t0)); stopT();
      $('lcOk').disabled = true; $('lcFb').innerHTML = '🔎 ' + T('Oko megnézi, létezik-e ez a szó…');
      lcReal(k).then(ok => {
        if(!document.getElementById('lcIn')) return;
        if(ok){ dict.add(k); return accept(); }
        $('lcOk').disabled = false; $('lcFb').innerHTML = `<div class="badt">${T('„{w}” nem létező szó – próbálj mást!', {w:k.toUpperCase()})}</div>`; timer(rem); $('lcIn').focus();
      });
    };
  };
  const timer = (rem) => { stopT(); st.t0 = Date.now() - (rem ? LC_SEC * 1000 - rem : 0);   // rem: a megállított óra maradék ideje
    st.timer = setInterval(() => { const p = 1 - (Date.now() - st.t0) / (LC_SEC * 1000); const e = $('lcT'); if(e) e.style.width = Math.max(0, p * 100) + '%'; if(p <= 0) end(T('Lejárt az idő – Oko nyert.')); }, 100); };
  const okoMove = () => {
    if($('lcOk')) $('lcOk').disabled = true;
    setTimeout(() => {
      if(!document.getElementById('lcList')) return;
      const c = cands(okoPool);
      if(!c.length || (st.chain.length > 14 && Math.random() < .08)) return end(T('Oko feladta – te nyertél!') + ' +10', 10);
      const cm = c.filter(k => wMeanLocal(k)), cc = cm.length ? cm : c;   // inkább olyan szót, aminek a jelentése már megvan (kevesebb AI-hívás)
      const w = cc[Math.floor(Math.random() * Math.min(cc.length, 25))];
      add(w, 'o'); st.msg = ''; draw(); timer();
    }, 900);
  };
  // Oko kezd egy könnyű szóval
  const first = okoPool.slice(0, 200).filter(k => k.length >= 3 && k.length <= 6);
  add(first[Math.floor(Math.random() * first.length)] || okoPool[0], 'o'); draw(); timer();
}
