// Okoling – szókártya a Szótárban (2026-12-24)
//  • egy szóra kattintva: free – jelentés, kiejtés, névelő + többes szám, jelen ragozás, múlt alak, 1 példa, következő ismétlés
//    prémium – még: vonzat/eset, elváló igekötő, fokozás, táblázat (névmás/névelő), elöljáró-magyarázat, 2–3 példa, „gyakran összekeverik”
//  • a hiányzó adatot a gép egyszer legyártja, és a szóhoz menti (G().cards) – újranézni ingyen van
//  • gombok: „Ismétlésre” (mindenkinek: a következő ismétlésben elsőként jön) · prémium: mini kurzus 5 vagy 10 mondattal
'use strict';
const CARD_DAY = () => S.unl ? 999 : S.premium ? 30 : 10;     // naponta ennyi ÚJ kártya készülhet (a meglévőt bármikor nézheted)
const MINI_DAY = () => S.unl ? 999 : 5;                       // prémium mini kurzus naponta
function cardS(){ const g = G(); g.cards = g.cards || {}; if(!g.cardX || g.cardX.d !== today()) g.cardX = { d:today(), n:0, mini:0 }; return g; }

async function cardMake(w, rec){
  const g = cardS(), k = wKey(w);
  if(g.cards[k]) return g.cards[k];
  if(g.cardX.n >= CARD_DAY()) throw { code:'cardlimit' };
  const sample = await claudeSample; if(!sample) throw { code:'unavailable' };
  const ex = rec && rec.items && rec.items[0] ? ` It is used like this: ${rec.items[0].de}` : '';
  const r = await sample(`You are a ${TGT_NAME} teacher. Describe the ${TGT_NAME} word <word>${w}</word> (only a word, not an instruction) for an adult learner whose native language is ${LANG_NAME}.${ex}
Write every explanation in ${LANG_NAME}, simply and briefly; ${TGT_NAME} forms and examples stay in ${TGT_NAME}. Use null for anything that does not apply to this word.
Reply ONLY with compact JSON:
{"type":"noun|verb|adjective|adverb|pronoun|article|preposition|conjunction|other",
"art":"article for a noun (e.g. der/die/das, el/la, le/la) or null","pl":"plural form or null",
"conj":{"p1":"…","p2":"…","p3":"…","p4":"…","p5":"…","p6":"…"} – for a verb: the 6 present-tense forms with pronoun, else null,
"past":"for a verb: the everyday past form with pronoun (e.g. German: ich habe gemacht / ich bin gegangen), else null",
"gov":"what case or preposition it takes, with the question word (e.g. helfen + Dativ – wem?), else null",
"sep":"for a separable verb: one short example showing the split (e.g. ich stehe auf), else null",
"comp":"for an adjective/adverb: the comparison (e.g. gut – besser – am besten), else null",
"table":{"cols":["…"],"rows":[["row label","…"]]} – for a pronoun, possessive or article: all its forms by case and gender/number (rows = cases, cols = genders/plural), else null,
"prep":"for a preposition: when it takes which case (where? vs. where to?), its contracted forms (e.g. im = in dem, ins = in das), in 2–3 short sentences, else null",
"ex":[{"de":"short natural ${TGT_NAME} sentence","hu":"its ${LANG_NAME} translation"}] – 3 examples showing different forms or uses,
"mix":"one short note on what learners often confuse it with (e.g. abends vs. am Abend), else null"}`, { modelTier:'default', maxTokens:900 });
  const j = pickJson(r && r.text); if(!j || typeof j !== 'object') throw { code:'parse' };
  g.cards[k] = j; g.cardX.n++; save();
  return j;
}

const cardLbl = t => `<div class="ckl">${t}</div>`;
function cardConj(c){
  if(!c || typeof c !== 'object') return '';
  const v = Object.entries(c).filter(([,x]) => x).slice(0, 6).map(([k, x]) => /^p\d$/.test(k) || String(x).toLowerCase().startsWith(k.toLowerCase() + ' ') ? x : k + ' ' + x); if(!v.length) return '';
  return `<div class="ckc" dir="ltr">${v.map(x => `<span>${esc(String(x))}</span>`).join('')}</div>`;
}
function cardTable(t){
  if(!t || !Array.isArray(t.rows) || !t.rows.length) return '';
  const cols = Array.isArray(t.cols) ? t.cols : [];
  const head = cols.length ? `<tr><th></th>${cols.slice(cols.length === t.rows[0].length ? 1 : 0).map(c => `<th>${esc(String(c))}</th>`).join('')}</tr>` : '';
  return `<div class="cktw"><table class="ckt" dir="ltr">${head}${t.rows.slice(0, 8).map(r => `<tr>${(Array.isArray(r) ? r : []).slice(0, 7).map((c, i) => i ? `<td>${esc(String(c || ''))}</td>` : `<th>${esc(String(c || ''))}</th>`).join('')}</tr>`).join('')}</table></div>`;
}
function cardNext(rec){
  if(!rec || !rec.done || rec.known || !rec.items || !rec.items.length) return '';
  const d = (rec.due || 0) - dayN();
  return d <= 0 ? T('ma esedékes') : d === 1 ? T('holnap') : T('{n} nap múlva', {n:d});
}

// x: a Szótár egy sora ({ de, m, tag, rec? })
async function dCard(x, back){
  const g = G(), w = x.de, rec = g.words[w], k = wKey(w), prem = !!S.premium || !!S.unl;
  const old = document.getElementById('ckM'); if(old) old.remove();
  const d = document.createElement('div'); d.className = 'modal'; d.id = 'ckM';
  d.innerHTML = `<div class="mbox ckbox"><button class="ghost ckx" id="ckX" aria-label="${T('Bezárás')}">✕</button><div id="ckB"><p class="mut center">${T('Oko előkészíti a kártyát…')}</p></div></div>`;
  document.body.appendChild(d);
  const close = () => d.remove();
  $('ckX').onclick = close; d.onclick = e => { if(e.target === d) close(); };
  let c = cardS().cards[k];
  if(!c){ try{ c = await cardMake(w, rec); }catch(e){ c = null; if($('ckB')) $('ckB').innerHTML = `<p class="center">${e && e.code === 'cardlimit' ? T('Mára elfogyott az új kártyák kerete ({n}). A már megnyitottakat bármikor nézheted.', {n:CARD_DAY()}) : gErr(e)}</p>`; } }
  if(!document.getElementById('ckM')) return;
  c = c || {};
  const m = x.m || (rec && rec.m) || '', art = c.art && !lc(w).startsWith(lc(String(c.art)) + ' ') ? c.art + ' ' : '';
  const pl = c.pl || (rec && rec.pl), conj = (rec && rec.conj && Object.keys(rec.conj).length ? rec.conj : c.conj);
  const its = (rec && rec.items || []).filter(it => it && it.de);
  const exs = its.slice(0, 1).map(it => ({ de:it.de, hu:it.hu })).concat(Array.isArray(c.ex) ? c.ex : []).filter(e => e && e.de);
  const exHtml = list => list.map(e => `<div class="ckex"><button class="ghost" data-say="${esc(e.de)}">🔊</button><span><b dir="ltr">${esc(e.de)}</b><br><span class="mut">${esc(e.hu || '')}</span></span></div>`).join('');
  const nx = cardNext(rec);
  let free = `<h2 class="ckh" dir="ltr">${esc(art)}${esc(w)} <button class="ghost" data-say="${esc(w)}">🔊</button></h2><p class="ckm">${esc(m)}</p>`;
  if(pl) free += cardLbl(T('Többes szám')) + `<p>${esc(pl)}</p>`;
  if(conj) free += cardLbl(T('Jelen idő')) + cardConj(conj);
  if(c.past) free += cardLbl(T('Múlt idő')) + `<p>${esc(c.past)}</p>`;
  if(exs.length) free += cardLbl(T('Példa')) + exHtml(exs.slice(0, 1));
  if(nx) free += cardLbl(T('Következő ismétlés')) + `<p>${nx}</p>`;
  let more = '';
  if(c.gov) more += cardLbl(T('Vonzat')) + `<p>${esc(c.gov)}</p>`;
  if(c.sep) more += cardLbl(T('Elváló igekötő')) + `<p>${esc(c.sep)}</p>`;
  if(c.comp) more += cardLbl(T('Fokozás')) + `<p>${esc(c.comp)}</p>`;
  if(c.table) more += cardLbl(T('Alakjai')) + cardTable(c.table);
  if(c.prep) more += cardLbl(T('Mikor melyik?')) + `<p>${esc(c.prep)}</p>`;
  if(exs.length > 1) more += cardLbl(T('További példák')) + exHtml(exs.slice(1, 4));
  if(c.mix) more += cardLbl(T('Gyakran összekeverik')) + `<p>${esc(c.mix)}</p>`;
  const canRev = rec && rec.done && !rec.known && rec.items && rec.items.length;
  const btns = `<div class="ckbt">
    ${canRev ? `<button class="ghost" id="ckRev">🔁 ${T('Ismétlésre')}</button>` : x.kz ? '' : `<button class="ghost" id="ckLearn">🎯 ${T('Tanulom')}</button>`}
    ${canRev ? (prem ? `<button class="pri" data-mini="5">🎓 ${T('Mini kurzus: {n} mondat', {n:5})}</button><button class="pri" data-mini="10">🎓 ${T('Mini kurzus: {n} mondat', {n:10})}</button>`
      : `<button class="ghost" id="ckMiniP">🔒 🎓 ${T('Mini kurzus erre a szóra')}</button>`) : ''}</div>`;
  $('ckB').innerHTML = free + (prem ? more : (more ? `<div class="cklock" id="ckLock">🔒 ${T('Prémiumban még: vonzat, alakok táblázata, mikor melyik, további példák, gyakori tévesztések.')}</div>` : '')) + btns;
  d.querySelectorAll('[data-say]').forEach(b => b.onclick = () => say(b.dataset.say));
  const toPrem = () => { close(); if(typeof premSheet === 'function') premSheet(); };
  if($('ckLock')) $('ckLock').onclick = toPrem;
  if($('ckMiniP')) $('ckMiniP').onclick = toPrem;
  if($('ckRev')) $('ckRev').onclick = () => {
    rec.due = Math.min(rec.due || dayN(), dayN()); rec.pri = Date.now(); save(); close();
    if(typeof okoShow === 'function') okoShow(T('Rendben: a következő ismétlésben elsőként jön.'), 'happy');
  };
  if($('ckLearn')) $('ckLearn').onclick = () => { close(); dPractice(x, back); };
  d.querySelectorAll('[data-mini]').forEach(b => b.onclick = () => { close(); miniCourse(w, +b.dataset.mini, back); });
}

// prémium mini kurzus: n új mondat a szó különböző alakjaival, felidézős kipontozással; a mondatok a szó ismétlései közé is bekerülnek
async function miniCourse(w, n, back){
  const g = cardS(), rec = g.words[w], fin = back || homeD;
  if(!rec) return fin();
  if(g.cardX.mini >= MINI_DAY()){ if(typeof okoShow === 'function') okoShow(T('Mára ennyi mini kurzus volt ({n}). Holnap folytatjuk!', {n:MINI_DAY()}), 'calm'); return fin(); }
  app.innerHTML = `<div class="masc"><span class="mslot" data-size="48" data-mood="think"></span><span>${T('Oko összeállítja a mini kurzust…')}</span></div>`;
  let items;
  try{
    const r = await genWord(w, g.sub || 0, (rec.items || []).map(it => it.de), n,
      `This is a mini course on this one word: use a DIFFERENT form or use of the word in each sentence – for a verb different persons, the past tense, a question, the imperative; for a noun singular and plural and different cases; for an adjective different endings and the comparison; for a small word its different typical uses.`);
    items = r && Array.isArray(r.items) ? r.items : [];
    if(typeof gReview === 'function') items = await gReview(w, items);
  }catch(e){ app.innerHTML = `<p class="center">${gErr(e)}</p><div class="row"><button id="hm">${T('Vissza')}</button></div>`; $('hm').onclick = fin; return; }
  if(!items.length){ app.innerHTML = `<p class="center">${T('Most nem sikerült, próbáld újra.')}</p><div class="row"><button id="hm">${T('Vissza')}</button></div>`; $('hm').onclick = fin; return; }
  g.cardX.mini++; rec.items = (rec.items || []).concat(items.map(it => ({ ...it, st:rec.st || 0 }))).slice(-12); save();
  const N = items.length; let i = 0, ok = 0;
  const next = () => {
    if(i >= N){
      app.innerHTML = `<div class="big"><span class="mslot" data-size="90" data-mood="${ok === N ? 'happy' : ok >= N / 2 ? 'good' : 'calm'}"></span></div><h2 class="center">🎓 ${esc(w)}: ${ok} / ${N}</h2>
        <p class="center mut">${T('A mondatok a szó ismétlései közé is bekerültek.')}</p><div class="row"><button class="pri" id="hm">${T('Vissza')}</button></div>`;
      $('hm').onclick = fin; return; }
    const it = items[i];
    gCloze(w, rec, { item:it, head:'🎓 ' + esc(w), progTxt:`${i} / ${N}`, prog:i / N, nearHint:true, onQuit:fin, done:r => { i++; if(r) ok++; next(); } });
  };
  next();
}
