// Okoling – Szókirakó Oko ellen (2026-12-17-i döntések)
//  • 9×9 tábla, dupla/tripla mezők, 7 betű a kézben, kb. 40 betűs zsák – egy kör 5–8 perc
//  • a szavakat az app szólistája ellenőrzi (AI nélkül, ingyen) · a saját szótáradban lévő szóért +5 pont
//  • Oko a te szintedhez illő lépést választ (néha „hibázik”); ha új szót rak le, felajánlja a gyakorlásba
//  • 💡 Segítség: megmutat egy lehetséges lépést – játékonként az első ingyen, utána pontba kerül
'use strict';
const SK_N = 9, SK_C = 4, SK_RACK = 7, SK_BAG = 40;
const SK_BON = (() => { const b = {}, set = (t, l) => l.forEach(([r, c]) => b[r + ',' + c] = t);
  set('TW', [[0,0],[0,8],[8,0],[8,8]]); set('DW', [[1,1],[2,2],[1,7],[2,6],[6,2],[7,1],[6,6],[7,7],[4,4]]);
  set('TL', [[0,4],[4,0],[4,8],[8,4]]); set('DL', [[3,3],[3,5],[5,3],[5,5],[2,4],[4,2],[4,6],[6,4]]); return b; })();
// szótár: a szólista egyszavas elemei + a tanult szavak ragozott és többes számú alakjai (+ a kis szavak)
// a bónuszmezők felirata a tanuló nyelvén (2026-12-23): B = betű, Sz = szó
const SK_BL = () => ({ DL:T('2B'), TL:T('3B'), DW:T('2Sz'), TW:T('3Sz') });
function skDict(maxLen = 7){
  const d = new Set(), re = new RegExp(`^\\p{L}{2,${maxLen}}$`, 'u'), add = w => { const k = wKey(w); if(re.test(k)) d.add(k); };
  (typeof WORDS !== 'undefined' ? WORDS : []).forEach(add);
  Object.entries(G().words || {}).forEach(([w, v]) => { add(w); Object.values(v.conj || {}).forEach(f => String(f).split(/\s+/).forEach(add)); if(v.pl) add(v.pl); });
  if(IS_DE && typeof D_SMALL !== 'undefined') Object.keys(D_SMALL).forEach(add);
  dAll().forEach(x => add(x.de));
  // valódi, ragozott alakok a tanult szavak mondataiból és a beépített leckékből/szövegekből (geht, kommt, Kinder…)
  const addS = t => String(t || '').split(/[\s.,!?;:„“"()«»¿¡]+/).forEach(add);
  Object.values(G().words || {}).forEach(v => (v.items || []).forEach(it => addS(it.de)));
  if(IS_DE && typeof LESSONS !== 'undefined') LESSONS.forEach(l => (l.s || []).forEach(x => addS(x[1])));
  if(IS_DE && typeof KZ !== 'undefined') KZ.forEach(w => addS(w.show));
  return d;
}
// zsák és betűértékek a szótár betűgyakorisága szerint (minden nyelvre magától)
function skLetters(dict){
  const f = {}; dict.forEach(w => [...w].forEach(ch => f[ch] = (f[ch] || 0) + 1));
  const ranked = Object.entries(f).sort((a, b) => b[1] - a[1]), tot = ranked.reduce((s, x) => s + x[1], 0);
  const val = {}; ranked.forEach(([ch], i) => val[ch] = i < 8 ? 1 : i < 14 ? 2 : i < 19 ? 3 : i < 23 ? 4 : i < 26 ? 6 : 8);
  const bag = []; ranked.forEach(([ch, n]) => { const k = Math.max(n / tot > 0.012 ? 1 : 0, Math.round(n / tot * SK_BAG)); for(let i = 0; i < k; i++) bag.push(ch); });
  while(bag.length < SK_BAG) bag.push(ranked[bag.length % 8][0]);
  return { val, bag:bag.slice(0, SK_BAG).sort(() => Math.random() - .5) };
}
// egy lerakás ellenőrzése és pontozása. tiles: [[r,c,ch]]. Visszaad: { words:[...], score } vagy { err }
function skEval(B, tiles, dict, val, known){
  if(!tiles.length) return { err:'empty' };
  const rows = new Set(tiles.map(t => t[0])), cols = new Set(tiles.map(t => t[1]));
  if(rows.size > 1 && cols.size > 1) return { err:'line' };
  const at = (r, c) => { if(r < 0 || c < 0 || r >= SK_N || c >= SK_N) return null; const t = tiles.find(x => x[0] === r && x[1] === c); return t ? t[2] : B[r][c]; };
  const isNew = (r, c) => tiles.some(x => x[0] === r && x[1] === c);
  const empty = B.every(row => row.every(x => !x));
  if(tiles.some(([r, c]) => B[r][c])) return { err:'taken' };
  const horiz = rows.size === 1 && (tiles.length > 1 || at(tiles[0][0], tiles[0][1] - 1) || at(tiles[0][0], tiles[0][1] + 1));
  const [dr, dc] = horiz ? [0, 1] : [1, 0];
  // folytonos: a két szélső lerakott betű között nincs lyuk
  const ord = tiles.map(t => horiz ? t[1] : t[0]).sort((a, b) => a - b), fix = horiz ? tiles[0][0] : tiles[0][1];
  for(let i = ord[0]; i <= ord[ord.length - 1]; i++) if(!(horiz ? at(fix, i) : at(i, fix))) return { err:'gap' };
  const wordAt = (r, c, dr, dc) => { while(at(r - dr, c - dc)) { r -= dr; c -= dc; } const cells = []; while(at(r, c)){ cells.push([r, c]); r += dr; c += dc; } return cells; };
  const words = [], main = wordAt(tiles[0][0], tiles[0][1], dr, dc);
  if(main.length > 1) words.push(main);
  tiles.forEach(([r, c]) => { const x = wordAt(r, c, dc, dr); if(x.length > 1) words.push(x); });
  if(!words.length) return { err:'short' };
  if(empty){ if(!tiles.some(([r, c]) => r === SK_C && c === SK_C)) return { err:'center' }; }
  else if(!words.some(w => w.some(([r, c]) => !isNew(r, c)))) return { err:'touch' };
  let score = 0, own = 0; const out = [];
  for(const w of words){
    const s = w.map(([r, c]) => at(r, c)).join('');
    if(!dict.has(s)) return { err:'word', word:s };
    let sum = 0, mul = 1;
    w.forEach(([r, c]) => { const b = isNew(r, c) ? SK_BON[r + ',' + c] : null, v = val[at(r, c)] || 1; sum += v * (b === 'DL' ? 2 : b === 'TL' ? 3 : 1); if(b === 'DW') mul *= 2; if(b === 'TW') mul *= 3; });
    score += sum * mul; if(known.has(s)){ score += 5; own++; } out.push(s);
  }
  if(tiles.length === SK_RACK) score += 15;
  return { words:out, score, own };
}
// minden lehetséges lépés egy kézhez (Okónak és a segítségnek): a szótár szavai egy táblán lévő betűn át, vagy üres táblán a középen át
function skMoves(B, rack, dict, val, known){
  const moves = [], cnt = {}; rack.forEach(ch => cnt[ch] = (cnt[ch] || 0) + 1);
  const empty = B.every(row => row.every(x => !x));
  const anchors = []; if(empty) anchors.push([SK_C, SK_C, null]); else B.forEach((row, r) => row.forEach((ch, c) => { if(ch) anchors.push([r, c, ch]); }));
  for(const w of dict){
    if(w.length > SK_RACK + 1) continue;
    const need = {}; let extra = 0; for(const ch of w) need[ch] = (need[ch] || 0) + 1;
    for(const ch in need) if((need[ch] - (cnt[ch] || 0)) > 0) extra += need[ch] - (cnt[ch] || 0);
    if(extra > (empty ? 0 : 1)) continue;
    for(const [ar, ac, ach] of anchors) for(let i = 0; i < w.length; i++){
      if(ach && w[i] !== ach) continue;
      for(const d of [0, 1]){
        const r0 = ar - (d ? i : 0), c0 = ac - (d ? 0 : i); if(r0 < 0 || c0 < 0 || r0 + (d ? w.length - 1 : 0) >= SK_N || c0 + (d ? 0 : w.length - 1) >= SK_N) continue;
        const tiles = [], use = { ...cnt }; let bad = false;
        for(let k = 0; k < w.length && !bad; k++){ const r = r0 + (d ? k : 0), c = c0 + (d ? 0 : k), ex = B[r][c];
          if(ex){ if(ex !== w[k]) bad = true; } else { if(!use[w[k]]) bad = true; else { use[w[k]]--; tiles.push([r, c, w[k]]); } } }
        if(bad || !tiles.length) continue;
        const e = skEval(B, tiles, dict, val, known); if(e.err) continue;
        moves.push({ tiles, ...e });
      }
    }
  }
  const seen = new Set(); return moves.filter(m => { const k = m.tiles.map(t => t.join()).sort().join('|'); if(seen.has(k)) return false; seen.add(k); return true; }).sort((a, b) => b.score - a.score);
}
// Oko a szintedhez igazodik: kezdőnél gyengébb lépést választ, és inkább ismert szót rak; magas szinten a legjobbat
function skOkoPick(moves, known){
  if(!moves.length) return null;
  const lv = S.profile && S.profile.level != null ? S.profile.level : 3, q = 0.35 + lv * 0.065;
  let list = moves; if(lv < 4 && Math.random() < 0.7){ const k = moves.filter(m => m.words.every(w => known.has(w))); if(k.length) list = k; }
  const idx = Math.min(list.length - 1, Math.floor((1 - q) * (list.length - 1) + Math.random() * 2));
  return list[Math.max(0, idx)];
}
function jSk(){
  const dict = skDict();
  if(dict.size < 80){ app.innerHTML = `<p class="center">${T('Ehhez legalább 6 tanult szó kell. Most {n} van.', {n:dLearned().length})}</p><div class="row"><button class="pri" id="hm">${T('Vissza')}</button></div>`; $('hm').onclick = homeJ; return; }
  const { val, bag } = skLetters(dict), known = dKnownSet();
  const st = { B:Array.from({ length:SK_N }, () => Array(SK_N).fill(null)), bag, me:[], oko:[], ps:0, os:0, pass:0, tent:[], pick:null, help:0, last:null, msg:'' };
  // magánhangzó nélkül nincs szó: ha a kézben kettőnél kevesebb van, a zsákból magánhangzót húz
  const VOW = /[aeiouyäöüéèêëàâîïôûùíóúáìò]/;
  const fill = r => { while(r.length < SK_RACK && st.bag.length){ const need = r.filter(ch => VOW.test(ch)).length < 2; const vi = need ? st.bag.findIndex(ch => VOW.test(ch)) : -1; r.push(vi >= 0 ? st.bag.splice(vi, 1)[0] : st.bag.pop()); } };
  fill(st.me); fill(st.oko);
  const ERR = { line:T('Egy sorba vagy egy oszlopba rakd.'), gap:T('Ne maradjon lyuk a betűk között.'), center:T('Az első szó a ★ mezőn menjen át.'), touch:T('Kapcsolódj a táblán lévő betűkhöz.'), short:T('Legalább két betűs szó kell.'), taken:T('Az a mező foglalt.'), empty:'' };
  const draw = () => {
    const tset = {}; st.tent.forEach(t => tset[t[0] + ',' + t[1]] = t[2]);
    const lastSet = new Set((st.last || []).map(t => t[0] + ',' + t[1]));
    let g = '';
    for(let r = 0; r < SK_N; r++) for(let c = 0; c < SK_N; c++){
      const k = r + ',' + c, ch = st.B[r][c] || tset[k], b = SK_BON[k];
      g += `<div class="skc${ch ? ' has' : ''}${tset[k] ? ' tent' : ''}${lastSet.has(k) ? ' last' : ''}${!ch && b ? ' b' + b : ''}" data-r="${r}" data-c="${c}">${ch ? esc(ch.toUpperCase()) + `<sub>${val[ch] || 1}</sub>` : r === SK_C && c === SK_C ? '★' : b ? SK_BL()[b] : ''}</div>`;
    }
    const used = st.tent.map(t => t[3]);
    app.innerHTML = `<div class="top czs"><button class="ghost bkc" id="quit">←</button><span>🔤 ${T('Te')}: <b>${st.ps}</b> · Oko: <b>${st.os}</b></span><span class="mut">🎒 ${st.bag.length}</span></div>
      <div class="skg">${g}</div>
      <div class="sklg"><span><i class="skc bDL"></i>${T('betű ×2')}</span><span><i class="skc bTL"></i>${T('betű ×3')}</span><span><i class="skc bDW"></i>${T('szó ×2')}</span><span><i class="skc bTW"></i>${T('szó ×3')}</span></div>
      <div class="skmsg">${st.msg}</div>
      <div class="skr">${st.me.map((ch, i) => `<button class="skt${st.pick === i ? ' on' : ''}" data-i="${i}" ${used.includes(i) ? 'disabled' : ''}>${esc(ch.toUpperCase())}<sub>${val[ch] || 1}</sub></button>`).join('')}</div>
      <div class="row skb"><button class="pri" id="skOk" ${st.tent.length ? '' : 'disabled'}>✓ ${T('Lerakom')}</button><button id="skBack" ${st.tent.length ? '' : 'disabled'}>↺</button><button id="skPass">${st.bag.length >= st.me.length ? '🔄 ' + T('Csere') : T('Passz')}</button><button class="ghost" id="skHelp">💡 ${ptHelpLbl(st)}</button></div>`;
    $('quit').onclick = homeJ;
    app.querySelectorAll('.skt').forEach(e => e.onclick = () => { st.pick = +e.dataset.i; draw(); });
    app.querySelectorAll('.skc').forEach(e => e.onclick = () => {
      const r = +e.dataset.r, c = +e.dataset.c, ti = st.tent.findIndex(t => t[0] === r && t[1] === c);
      if(ti >= 0){ st.tent.splice(ti, 1); return draw(); }               // visszaveszi a kézbe
      if(st.B[r][c] || st.pick == null) return;
      st.tent.push([r, c, st.me[st.pick], st.pick]); st.pick = null; draw();
    });
    $('skBack').onclick = () => { st.tent = []; draw(); };
    $('skOk').onclick = async () => { if(st.busy) return; st.busy = true; try{ await play(); } finally { st.busy = false; } };
    $('skPass').onclick = () => { if(st.bag.length >= st.me.length){ st.bag.push(...st.me); st.bag.sort(() => Math.random() - .5); st.me = []; fill(st.me); } st.tent = []; st.pass++; st.msg = T('Cseréltél / passzoltál.'); okoTurn(); };
    $('skHelp').onclick = () => {
      const m = skMoves(st.B, st.me, dict, val, known)[0];
      if(!m){ st.msg = T('Most nincs jó lépés – cserélj!'); return draw(); }
      if(!ptHelp(st)) return;
      const left = st.me.map((ch, i) => [ch, i]); st.tent = m.tiles.map(([r, c, ch]) => { const j = left.findIndex(x => x[0] === ch); const i = left[j][1]; left.splice(j, 1); return [r, c, ch, i]; });
      st.msg = '💡 ' + T('Egy lehetőség: {w}', {w:m.words[0].toUpperCase()}); draw();
    };
  };
  const play = async () => {
    let e = skEval(st.B, st.tent.map(t => t.slice(0, 3)), dict, val, known);
    // nincs a szólistában, de lehet valódi szó: egy gyors AI-kérdés dönt, és megjegyezzük (S.skW), hogy legközelebb ne kelljen kérdezni
    for(let n = 0; e.err === 'word' && n < 4; n++){
      const ok = await skReal(e.word);
      if(!app.querySelector('.skg')) return;
      if(!ok) break;
      dict.add(e.word); e = skEval(st.B, st.tent.map(t => t.slice(0, 3)), dict, val, known);
    }
    if(e.err){ st.msg = e.err === 'word' ? T('„{w}” nincs a szólistában.', {w:e.word.toUpperCase()}) : ERR[e.err]; return draw(); }
    st.tent.forEach(([r, c, ch]) => st.B[r][c] = ch);
    const idx = st.tent.map(t => t[3]).sort((a, b) => b - a); idx.forEach(i => st.me.splice(i, 1)); fill(st.me);
    st.last = st.tent.map(t => t.slice(0, 3)); st.tent = []; st.ps += e.score; st.pass = 0;
    { const M = {}; e.words.forEach(w => M[wKey(w)] = wMeanLocal(w));
      st.msg = `✓ ${wMeanTxt(e.words, M)} +${e.score}${e.own ? ' (' + T('saját szó bónusz') + ')' : ''}`;
      if(e.words.some(w => !M[wKey(w)])){ const ws = e.words, old = st.msg; wMeanP(ws).then(M2 => { if(st.msg.startsWith(old)){ st.msg = st.msg.replace(old, `✓ ${wMeanTxt(ws, M2)} +${e.score}${e.own ? ' (' + T('saját szó bónusz') + ')' : ''}`); if(document.querySelector('.skg')) draw(); } }); } }
    if(!st.me.length && !st.bag.length) return end();
    draw(); setTimeout(okoTurn, 900);
  };
  const skReal = async w => {
    S.skW = S.skW || {}; const k = TGT + ':' + w;
    if(k in S.skW) return S.skW[k];
    st.msg = '🔎 ' + T('Oko megnézi, létezik-e ez a szó…'); draw();
    try{
      const sample = await claudeSample; if(!sample) return false;
      const r = await sample(`Is "${w}" a real, correctly spelled ${TGT_NAME} word (any normal form: inflected verb, plural, case form, adjective ending – but no proper names, abbreviations or made-up words)? Reply ONLY with compact JSON: {"ok":true} or {"ok":false}`, { modelTier:'default', maxTokens:20 });
      const j = pickJson(r && r.text);
      if(!j || typeof j.ok !== 'boolean') return false;
      S.skW[k] = j.ok; save(); return j.ok;
    }catch(err){ return false; }
  };
  const okoTurn = () => {
    if(!app.querySelector('.skg')) return;        // közben kiléptél: Oko már nem rajzol a másik képernyő fölé
    const m = skOkoPick(skMoves(st.B, st.oko, dict, val, known), known);
    if(!m){
      if(st.bag.length >= st.oko.length){ st.bag.push(...st.oko); st.bag.sort(() => Math.random() - .5); st.oko = []; fill(st.oko); }
      st.pass++; st.msg += `<br>🤔 ${T('Oko passzolt.')}`; if(st.pass >= 4) return end(); return draw();
    }
    m.tiles.forEach(([r, c, ch]) => { st.B[r][c] = ch; st.oko.splice(st.oko.indexOf(ch), 1); }); fill(st.oko);
    st.os += m.score; st.pass = 0; st.last = m.tiles;
    const nw = m.words.find(w => !known.has(w)), inList = nw && (typeof WORDS !== 'undefined' ? WORDS : []).find(x => wKey(x) === nw);
    const okoLine = M => `🔵 Oko: ${wMeanTxt(m.words, M)} +${m.score}`, M0 = {}; m.words.forEach(w => M0[wKey(w)] = wMeanLocal(w));
    if(m.words.some(w => !M0[wKey(w)])){ const l0 = okoLine(M0); wMeanP(m.words).then(M2 => { if(st.msg.includes(l0)){ st.msg = st.msg.replace(l0, okoLine(M2)); if(document.querySelector('.skg')) draw(); } }); }
    st.msg += `<br>${okoLine(M0)}${inList ? ` · <button class="ghost" id="skNew">➕ ${T('{w} gyakorlásba', {w:esc(nw)})}</button>` : ''}`;
    if(!st.oko.length && !st.bag.length) return end();
    draw();
    if($('skNew')) $('skNew').onclick = () => { const g = G(); g.queue = [inList].concat((g.queue || []).filter(x => x !== inList)); save(); $('skNew').outerHTML = '✓ ' + T('a sor elejére került'); };
  };
  const end = () => {
    const win = st.ps >= st.os;
    jEnd('k', st.ps, (win ? '🏆 ' + T('Nyertél!') : '🔵 ' + T('Most Oko nyert.')) + ` ${st.ps} : ${st.os}`);
  };
  draw();
}
