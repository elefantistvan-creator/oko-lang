// Okoling – Keresztrejtvény a tanult és ismert szavakból (2026-12-17-i döntések)
//  • igazi rejtvény-meghatározás (kép, helyzet – soha nem a fordítás), az AI szavanként egyszer írja meg, két nyelven, és elmentjük
//  • a tanult nyelvű meghatározás jön, ha a szavainak legalább 80%-át már ismered, különben az anyanyelvi
//  • 🌐 Nem értem: az anyanyelvi meghatározás (ingyen) · 💡 Betű: egy betű (játékonként az első ingyen, utána pontba kerül)
//  • kis képernyő: egy sor a meghatározásnak, alatta saját betűsor (a szó betűi + csalik), nincs billentyűzet
'use strict';
const XW_N = 8, XW_MAX = 8;
// jelöltek: egyszavas tanult/ismert szavak, 3–8 betű (névelő nélkül)
function xwCands(){
  const out = [], seen = new Set();
  // az összes ismert szó (tanult, „ismerem”, mondatokból ismert) – véletlen sorrendben, de a legfrissebb 1–2 tanult szó előre kerül
  const all = dAll().filter(x => { const k = wKey(x.de); if(seen.has(k) || !/^\p{L}{3,8}$/u.test(k) || !x.m) return false; seen.add(k); return true; });
  const fresh2 = all.filter(x => x.tag === 'b').sort((a, b) => (b.t || 0) - (a.t || 0)).slice(0, 2);
  fresh2.concat(all.filter(x => !fresh2.includes(x)).sort(() => Math.random() - .5)).forEach(x =>
    out.push({ k:wKey(x.de), show:x.de, m:String(x.m).split(/[;,/]/)[0].trim(), f:fresh2.includes(x) }));
  // az előző körök szavai ne jöjjenek újra: ha van elég más szó, ezek kimaradnak; ha kevés a szó, a legrégebben használtak jönnek vissza előbb
  const hist = ((S.xwH || {})[TGT] || []), fresh = out.filter(x => !hist.includes(x.k));
  if(fresh.length >= 8) return fresh.slice(0, 40);
  const old = out.filter(x => hist.includes(x.k)).sort((a, b) => hist.indexOf(a.k) - hist.indexOf(b.k));
  return fresh.concat(old).slice(0, 40);
}
// a kör szavai a történetbe (nyelvenként az utolsó kb. 5 kör)
function xwRemember(words){
  S.xwH = S.xwH || {}; const h = (S.xwH[TGT] || []).filter(k => !words.includes(k)).concat(words);
  S.xwH[TGT] = h.slice(-40); save();
}
// rács építése: mohó elhelyezés, csak keresztezéssel, egymás melletti betűk nélkül; 30 próbából a legtöbb szavas
function xwBuild(cands){
  let best = null;
  for(let t = 0; t < 30; t++){
    const pool0 = cands.slice().sort(() => Math.random() - .5).sort((a, b) => b.k.length - a.k.length + (Math.random() - .5) * 4);
    const pool = pool0.filter(x => !x.f).slice(0, 1).concat(pool0.filter(x => x.f), pool0.filter(x => !x.f).slice(1));   // a friss szavak korán próbálnak helyet kapni (nem kötelező)
    const G = Array.from({ length:XW_N }, () => Array(XW_N).fill(null)), placed = [];
    const at = (r, c) => r >= 0 && c >= 0 && r < XW_N && c < XW_N ? G[r][c] : null;
    const ok = (w, r, c, d) => {
      const dr = d ? 1 : 0, dc = d ? 0 : 1, L = w.length; let cross = 0;
      if(r < 0 || c < 0 || r + dr * (L - 1) >= XW_N || c + dc * (L - 1) >= XW_N) return false;
      if(at(r - dr, c - dc) || at(r + dr * L, c + dc * L)) return false;
      for(let i = 0; i < L; i++){
        const rr = r + dr * i, cc = c + dc * i, ch = G[rr][cc];
        if(ch){ if(ch !== w[i]) return false; cross++; continue; }
        if(at(rr + dc, cc + dr) || at(rr - dc, cc - dr)) return false;   // oldalt nem érhet hozzá másik szóhoz
      }
      return placed.length ? cross > 0 && cross < L : true;
    };
    const put = (x, r, c, d) => { const w = x.k; for(let i = 0; i < w.length; i++) G[r + (d ? i : 0)][c + (d ? 0 : i)] = w[i]; placed.push({ ...x, r, c, d }); };
    for(const x of pool){
      if(placed.length >= XW_MAX) break;
      const w = x.k;
      if(!placed.length){ const c = Math.floor((XW_N - w.length) / 2), r = Math.floor(XW_N / 2) - 1; if(ok(w, r, c, 0)) put(x, r, c, 0); continue; }
      const opts = [];
      for(const p of placed) for(let i = 0; i < p.k.length; i++) for(let j = 0; j < w.length; j++){
        if(p.k[i] !== w[j]) continue;
        const pr = p.r + (p.d ? i : 0), pc = p.c + (p.d ? 0 : i), d = p.d ? 0 : 1;
        const r = pr - (d ? j : 0), c = pc - (d ? 0 : j);
        if(ok(w, r, c, d)) opts.push([r, c, d]);
      }
      if(opts.length){ const o = opts[Math.floor(Math.random() * opts.length)]; put(x, ...o); }
    }
    if(!best || placed.length > best.placed.length) best = { G, placed };
    if(best.placed.length >= XW_MAX) break;
  }
  // számozás a valódi rejtvények szerint (balról jobbra, fentről le)
  const starts = best.placed.slice().sort((a, b) => a.r - b.r || a.c - b.c); let n = 0; const num = {};
  starts.forEach(p => { const key = p.r + ',' + p.c; if(!num[key]) num[key] = ++n; p.n = num[key]; });
  best.num = num; return best;
}
// meghatározások: szavanként egyszer, mentve (S.xc), két nyelven
// homályos meghatározás („egy dolog, amivel…”, „etwas, mit dem…”): nem mentjük, újrakérjük (2026-12-22)
const XW_VAGUE = /^(ez\s+)?(egy\s+)?(dolog|tárgy|valami|izé)\b|^(ein(e)?\s+)?(ding|sache|etwas)\b|^(a\s+|some)?(thing|object|something)\b|^(un(e|a|o)?\s+)?(chose|cosa|objet|oggetto|lucru|ceva)\b/i;
const xwVague = c => !c || !c.n || XW_VAGUE.test(String(c.n).trim()) || (c.t && XW_VAGUE.test(String(c.t).trim()));
async function xwClues(words){
  S.xc = S.xc || {};
  Object.keys(S.xc).forEach(k => { if(xwVague(S.xc[k])) delete S.xc[k]; });   // a régi, homályos meghatározások újra készülnek
  for(let round = 0; round < 2; round++){
  const miss = words.filter(x => !S.xc[TGT + ':' + x.k]);
  if(miss.length){
    try{
      const sample = await claudeSample;
      if(sample){
        const r = await sample(`Write crossword clues for a ${LANG_NAME}-speaking learner of ${TGT_NAME}. For each ${TGT_NAME} answer word write two short riddle-style clues (max 6 words each): "n" in ${LANG_NAME}, "t" in ${TGT_NAME} using only very simple, very common words. A clue describes a picture, situation or use (e.g. for the German "Schlüssel": n = "Ezzel nyitod az ajtót" in Hungarian, t = "Damit öffnest du die Tür") – NEVER the translation of the word, and never the word itself or a word of the same family.
<words>${miss.map(x => x.k).join(' | ')}</words>
Be concrete: name a specific object, place, person, action or situation the learner can picture. NEVER write a vague clue such as "a thing you use for something", "egy dolog, amivel…", "etwas, mit dem…".${round ? ' Your previous clues for these words were too vague – make them clearly concrete this time.' : ''}
Reply ONLY with compact JSON: {"word":{"n":"...","t":"..."}}`, { modelTier:'default', maxTokens:900 });
        const j = pickJson(r && r.text);
        if(j) miss.forEach(x => { const v = j[x.k] || j[x.show] || Object.entries(j).find(([k]) => wKey(k) === x.k)?.[1]; if(v && v.n){ const c = { n:String(v.n).trim(), t:String(v.t || '').trim() }; if(!xwVague(c)) S.xc[TGT + ':' + x.k] = c; } });
        save();
      }
    }catch(e){}
  }
  }
  return words.map(x => S.xc[TGT + ':' + x.k] || { n:x.m, t:'' });   // ha nincs AI: a jelentés (ritka)
}
// a tanult nyelvű meghatározás, ha a szavainak legalább 80%-át ismeri
function xwUseT(t, answer){
  if(!t) return false;
  const known = dKnownSet(), stop = typeof D_STOP !== 'undefined' && IS_DE ? D_STOP : new Set();
  const toks = tokens(t).map(x => wKey(x)).filter(x => x.length >= 2 && x !== answer);
  if(!toks.length) return false;
  return toks.filter(x => known.has(x) || stop.has(x)).length / toks.length >= 0.8;
}
async function jXw(){
  app.classList.add('clean');
  app.innerHTML = `<div class="big"><span class="mslot" data-size="70" data-mood="calm"></span></div><p class="center mut">${T('Oko rejtvényt szerkeszt…')}</p>`;
  const cands = xwCands();
  if(cands.length < 6){ app.innerHTML = `<p class="center">${T('Ehhez legalább 6 tanult szó kell. Most {n} van.', {n:cands.length})}</p><div class="row"><button class="pri" id="hm">${T('Vissza')}</button></div>`; $('hm').onclick = homeJ; return; }
  const b = xwBuild(cands);
  xwRemember(b.placed.map(p => p.k));
  const cl = await xwClues(b.placed);
  b.placed.forEach((p, i) => { p.cl = cl[i]; p.useT = xwUseT(cl[i].t, p.k); });
  const st = { sel:0, solved:new Set(), help:0, hint:0, fill:{}, lock:{} };   // fill: "r,c" → betű
  const cells = p => Array.from({ length:p.k.length }, (_, i) => [p.r + (p.d ? i : 0), p.c + (p.d ? 0 : i)]);
  const key = (r, c) => r + ',' + c;
  const draw = () => {
    const p = b.placed[st.sel], cur = new Set(cells(p).map(([r, c]) => key(r, c)));
    let grid = '';
    for(let r = 0; r < XW_N; r++) for(let c = 0; c < XW_N; c++){
      const ch = b.G[r][c], k = key(r, c);
      grid += ch ? `<div class="xc${cur.has(k) ? ' cur' : ''}${st.lock[k] ? ' ok' : ''}" data-r="${r}" data-c="${c}">${b.num[k] ? `<i>${b.num[k]}</i>` : ''}${esc((st.fill[k] || '').toUpperCase())}</div>` : '<div class="xe"></div>';
    }
    const native = !p.useT || st.nat === st.sel;
    const empty = cells(p).filter(([r, c]) => !st.fill[key(r, c)]).map(([r, c]) => b.G[r][c]);
    if(!st.pool || st.poolFor !== st.sel){ st.poolFor = st.sel; st.pool = empty.concat('enrstalio'.split('').filter(x => !p.k.includes(x)).sort(() => Math.random() - .5).slice(0, 3)).sort(() => Math.random() - .5); }
    app.innerHTML = `<div class="top czs"><button class="ghost bkc" id="quit">←</button><span>🧩 ${T('Keresztrejtvény')}</span><span>${st.solved.size} / ${b.placed.length}</span></div>
      <div class="xg" style="grid-template-columns:repeat(${XW_N},1fr)">${grid}</div>
      <div class="xclue"><b>${p.n} ${p.d ? '↓' : '→'}</b> ${esc(native ? p.cl.n : p.cl.t)} <span class="mut">(${p.k.length})</span></div>
      <div class="xbtn">${p.useT && st.nat !== st.sel ? `<button class="ghost" id="xNat">🌐 ${T('Nem értem')}</button>` : ''}${!st.solved.has(st.sel) ? `<button class="ghost" id="xHelp">💡 ${ptHelpLbl(st, 1)}</button>` : ''}</div>
      ${st.solved.has(st.sel) ? '' : `<div class="czpool">${st.pool.map((ch, i) => `<button data-i="${i}">${esc(ch.toUpperCase())}</button>`).join('')}<button id="xBk" class="ghost">⌫</button></div>`}`;
    $('quit').onclick = homeJ;
    app.querySelectorAll('.xc').forEach(e => e.onclick = () => {
      const r = +e.dataset.r, c = +e.dataset.c, hits = b.placed.map((q, i) => [q, i]).filter(([q]) => cells(q).some(([a, d]) => a === r && d === c));
      const nx = hits.find(([, i]) => i !== st.sel) || hits[0]; st.sel = hits.length > 1 && hits.some(([, i]) => i === st.sel) ? nx[1] : hits[0][1]; draw();
    });
    if($('xNat')) $('xNat').onclick = () => { st.nat = st.sel; draw(); };
    if($('xHelp')) $('xHelp').onclick = () => {
      const free = cells(p).filter(([r, c]) => !st.fill[key(r, c)]); if(!free.length) return;
      if(!ptHelp(st, 1)) return; st.hint++;   // egy betű 1 pont
      const [r, c] = free[Math.floor(Math.random() * free.length)]; st.fill[key(r, c)] = b.G[r][c]; st.lock[key(r, c)] = true; st.pool = null; check();
    };
    app.querySelectorAll('.czpool [data-i]').forEach(e => e.onclick = () => {
      const nxt = cells(p).find(([r, c]) => !st.fill[key(r, c)]); if(!nxt) return;
      st.fill[key(...nxt)] = st.pool[+e.dataset.i]; st.pool.splice(+e.dataset.i, 1); check();
    });
    if($('xBk')) $('xBk').onclick = () => { const f = cells(p).filter(([r, c]) => st.fill[key(r, c)] && !st.lock[key(r, c)]).pop(); if(f){ st.pool.push(st.fill[key(...f)]); delete st.fill[key(...f)]; } draw(); };
  };
  const check = () => {
    const p = b.placed[st.sel], cs = cells(p);
    if(cs.some(([r, c]) => !st.fill[key(r, c)])) return draw();
    const got = cs.map(([r, c]) => st.fill[key(r, c)]).join('');
    if(got === p.k){
      cs.forEach(([r, c]) => st.lock[key(r, c)] = true); st.solved.add(st.sel); st.pool = null;
      if(st.solved.size === b.placed.length){ draw(); setTimeout(() => jEnd('x', b.placed.length * 10 - st.hint * 3, '🧩 ' + T('Kész a rejtvény!')), 700); return; }
      const nx = b.placed.findIndex((q, i) => !st.solved.has(i)); st.sel = nx; draw(); return;
    }
    draw(); cs.forEach(([r, c]) => { const e = app.querySelector(`.xc[data-r="${r}"][data-c="${c}"]`); if(e && !st.lock[key(r, c)]) e.classList.add('bad'); });
    setTimeout(() => { cs.forEach(([r, c]) => { if(!st.lock[key(r, c)]) delete st.fill[key(r, c)]; }); st.pool = null; draw(); }, 800);
  };
  draw();
}
