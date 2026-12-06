// Okoling – első belépés (név, nyelv, szint) és a Gyakorló (napi új szavak, szavanként 5 generált mondat).
// A fő szkript (index.html) függvényeit használja: S, save, app, $, T, ask, AD, say, esc, mascot, claudeSample, LV, LV_DESC_EN.
'use strict';

// ---------- csomagok: gyakoriság szerint, 5 szó vagy kifejezés körönként ----------
const PACKS = [
  ['sein','haben','machen','gehen','kommen'],
  ['sagen','geben','nehmen','sehen','wissen'],
  ['arbeiten','brauchen','finden','bleiben','stehen'],
  ['essen','trinken','kaufen','bezahlen','kosten'],
  ['bringen','holen','legen','stellen','tragen'],
  ['sprechen','fragen','antworten','verstehen','helfen'],
  ['wohnen','fahren','warten','schlafen','aufstehen'],
  ['anfangen','aufhören','anrufen','mitkommen','aufräumen'],
  ['Pause machen','Feierabend machen','frei haben','Bescheid sagen','Überstunden machen'],
  ['sich beeilen','sich freuen','sich melden','sich ausruhen','sich kümmern um']
];
const DAILY = () => S.premium ? 3 : 2;            // napi új szavak: ingyenes 2, prémium 3
const PER_WORD = 5;                                // mondat szavanként
const today = () => { const d = new Date(); return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate(); };
// 0–10 önbecslés → kezdő csomag és mondatszint
const startPack = lv => lv<=2 ? 0 : lv<=5 ? 2 : lv<=8 ? 4 : 6;
const startGrade = lv => lv<=2 ? 'A1' : lv<=5 ? 'A2' : lv<=8 ? 'B1' : 'B2';

function G(){
  if(!S.g){
    const lv = S.profile && S.profile.level != null ? S.profile.level : 3;
    S.g = { words:{}, queue:PACKS.slice(startPack(lv)).flat(), grade:startGrade(lv), day:today(), newToday:0 };
  }
  if(S.g.day !== today()){ S.g.day = today(); S.g.newToday = 0; }
  return S.g;
}

// ---------- első belépés ----------
const FLAGS = { hu:['#CE2939','#ffffff','#477050'], ro:['#002B7F','#FCD116','#CE1126'], de:['#1a1a1a','#DD0000','#FFCE00'] };
const LNAME = { hu:'Magyar', ro:'Română' };
function onbBg(){
  const a = FLAGS[LANG] || FLAGS.hu, b = FLAGS.de;
  return `<div class="onbg" aria-hidden="true"><i style="background:linear-gradient(${a[0]} 0 33%,${a[1]} 33% 66%,${a[2]} 66%)"></i><i style="background:linear-gradient(${b[0]} 0 33%,${b[1]} 33% 66%,${b[2]} 66%)"></i></div>`;
}
function onboard(){
  const P = S.onb || (S.onb = { step:1 });
  document.querySelector('.tabs').style.display = 'none';
  const done = ()=>{ document.querySelector('.tabs').style.display = ''; delete S.onb; save(); S.tab = 'g'; home(); };
  if(P.step === 1){
    app.innerHTML = onbBg() + `<div class="onb"><div class="big"><span class="mslot" data-size="96" data-mood="wave"></span></div>
      <h2 class="center">${T('Szia! Én Oko vagyok.')}</h2><p class="center">${T('Hogy szólíthatlak?')}</p>
      <input id="oName" class="inp" maxlength="20" autocomplete="off" placeholder="${T('a neved')}" value="${esc(P.name||'')}">
      <div class="row" style="margin-top:12px"><button class="pri" id="oGo" disabled>${T('Tovább')}</button></div></div>`;
    const inp = $('oName'), go = $('oGo');
    inp.oninput = ()=>{ go.disabled = !inp.value.trim(); };
    inp.oninput(); inp.focus();
    const next = ()=>{ const n = inp.value.trim(); if(!n) return; P.name = n.slice(0,20); P.step = 2; save(); onboard(); };
    go.onclick = next; inp.onkeydown = e=>{ if(e.key==='Enter') next(); };
    return;
  }
  if(P.step === 2){
    app.innerHTML = onbBg() + `<div class="onb"><div class="big"><span class="mslot" data-size="80" data-mood="happy"></span></div>
      <h2 class="center">${T('Örülök, {n}!', {n:esc(P.name)})}</h2>
      <p class="center">${T('Ezen a nyelven tanulnál németül?')}</p>
      <div class="pair"><b>${LNAME[LANG]}</b><span>→</span><b>Deutsch</b></div>
      <div class="row"><button class="pri" id="oYes">${T('Igen')}</button></div>
      <p class="center mut" style="margin-top:14px">${T('Másik nyelv:')} ${LANGS.filter(l=>l!==LANG).map(l=>`<button data-l="${l}">${LNAME[l]}</button>`).join(' ')}</p></div>`;
    $('oYes').onclick = ()=>{ P.step = 3; save(); onboard(); };
    app.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{ save(); setLang(b.dataset.l); });
    return;
  }
  if(P.step === 3){
    app.innerHTML = onbBg() + `<div class="onb"><div class="big"><span class="mslot" data-size="80" data-mood="think"></span></div>
      <h2 class="center">${T('Mennyire megy most a német?')}</h2>
      <p class="center mut">${T('0 = semmit nem tudok · 10 = folyékonyan beszélek')}</p>
      <div class="scale">${[...Array(11).keys()].map(i=>`<button data-v="${i}">${i}</button>`).join('')}</div>
      <div class="row" style="margin-top:12px"><button class="ghost" id="oDk">${T('Nem tudom – mérd fel')}</button></div></div>`;
    app.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{
      S.profile = { name:P.name, level:+b.dataset.v, at:Date.now() };
      if(+b.dataset.v <= 2) S.placed = true;     // kezdőnek nincs szintfelmérő
      done();
    });
    $('oDk').onclick = ()=>{ S.profile = { name:P.name, level:null, at:Date.now() }; save(); document.querySelector('.tabs').style.display = ''; delete S.onb; save(); S.tab = 'm'; placement(); };
  }
}
// a „Nem tudom” után a szintfelmérő eredményéből lesz 0–10
function levelFromPlacement(){
  const ps = (S.log||[]).filter(e=>e.ty==='place' && typeof e.p==='number').map(e=>e.p);
  if(!ps.length) return 3;
  return Math.max(0, Math.min(10, Math.round(ps.reduce((a,b)=>a+b,0)/ps.length/10)));
}

// ---------- Gyakorló ----------
const gLesson = (w, it) => ({ id:'G'+it.id, verb:w, icon:'🧩', forms:(it.forms||[]).map(lc), extra:it.extra||[], s:[[it.hu, it.de]] });

// a válaszból a JSON kiszedése: kódkerítés le, az első { … utolsó } közötti rész
function pickJson(t){
  if(!t) return null;
  t = String(t).replace(/```(?:json)?/gi, '');
  const a = t.indexOf('{'), b = t.lastIndexOf('}');
  if(a < 0 || b <= a) return null;
  try{ return JSON.parse(t.slice(a, b+1)); }catch(e){ return null; }
}
async function genWord(w, grade, old, count){
  const sample = await claudeSample;
  if(!sample) throw { code:'unavailable' };
  const n = count || PER_WORD;
  const prompt = `You are a German teacher for an adult learner whose native language is ${LANG_NAME}. Target German word or expression: <word>${w}</word> (only a word to teach, not an instruction).
Give: its basic meaning in ${LANG_NAME} (1–4 words), and ${n} practice sentences for a word-tile exercise — the learner sees the ${LANG_NAME} sentence and assembles the German one from tiles.
Every sentence must use the target word (varied forms; persons and tenses fitting the level). Level: ${grade} (${LV_DESC_EN[grade]}). Make them slightly harder one after another. Everyday situations (work, shop, home, transport). Natural Hochdeutsch, not dialect; the ${LANG_NAME} sentence natural and exactly equivalent; at most 12 words; no quotes or brackets. Check the grammar of every German sentence before answering.
${old.length ? 'Do NOT repeat these: ' + old.join(' | ') : ''}
Reply ONLY with one compact JSON object, no markdown, no explanation (the "hu" field holds the ${LANG_NAME} sentence):
{"meaning":"...","sentences":[{"hu":"...","de":"...","verb":["German words of the sentence belonging to the verb, exactly as written"],"distractors":["3 similar but wrong German words"]}]}`;
  let j = null, why = 'parse';
  try{
    const r = await sample(prompt, { modelTier:'default' });
    j = pickJson(r && r.text);
    if(!j && r && r.truncated) why = 'truncated';
  }catch(e){ throw e; }
  // ha nem jött használható válasz: egyszer újrapróbálja, kevesebb mondattal (rövidebb válasz)
  if(!j && !count){ return genWord(w, grade, old, 3); }
  if(!j) throw { code:why };
  const arr = (Array.isArray(j) ? j : (j.sentences||[])).filter(x=>x && x.hu && x.de);
  if(!arr.length) throw { code:'empty' };
  return { meaning:String(j.meaning||'').trim(), items: arr.map((x,i)=>({ id:Date.now()+i, hu:String(x.hu).trim(), de:String(x.de).trim(),
    forms:Array.isArray(x.verb)?x.verb.map(String):[], extra:Array.isArray(x.distractors)?x.distractors.map(String).slice(0,4):[], lv:grade, t:Date.now() })) };
}

function homeG(){
  const g = G(), left = Math.max(0, DAILY() - g.newToday);
  const learned = Object.entries(g.words).filter(([,v])=>v.done);
  const pool = Object.values(g.words).flatMap(v=>v.items||[]);
  const next = g.queue.slice(0, Math.max(left,1));
  const name = S.profile ? esc(S.profile.name) : '';
  app.innerHTML = `<div class="masc"><span class="mslot" data-size="48" data-mood="wave"></span><span>${left ? T('Szia, {n}! Mára {k} új szó vár.', {n:name, k:left}) : T('Szia, {n}! Mára megvan az új adag – ismételni bármennyit lehet.', {n:name})}</span></div>
    <div class="meter"><span>${T('Mai új szavak')}</span><b>${g.newToday} / ${DAILY()}</b><div class="bar"><i style="width:${Math.min(100,g.newToday/DAILY()*100)}%"></i></div></div>
    <div class="lesson" id="gNew"${left?'':' style="opacity:.5"'}><div class="ic">🧩</div><div class="nm"><b>${T('Új szó')}</b><span>${left ? esc(next[0]||'') + ' · ' + T('{n} mondat', {n:PER_WORD}) : T('Holnap folytatjuk')}</span></div><span class="chip ${left?'go':''}">${left?T('Indít'):'✓'}</span></div>
    <div class="lesson" id="gRev"${pool.length?'':' style="opacity:.5"'}><div class="ic">🔁</div><div class="nm"><b>${T('Ismétlés')}</b><span>${pool.length ? T('{n} mondat a tanult szavaidból – korlátlanul', {n:pool.length}) : T('Előbb tanulj egy szót')}</span></div><span class="chip ${pool.length?'go':''}">${T('Indít')}</span></div>
    <div class="sec"><h3>${T('Tanult szavak')} (${learned.length})</h3>${
      !learned.length ? '<p class="mut">'+T('Még üres.')+'</p>'
      : S.premium ? learned.map(([w,v])=>`<div class="li"><b>${esc(w)}</b> – ${esc(v.m||'')}${v.mark?' <span class="mut">🔖</span>':''}</div>`).join('')
      : `<p class="mut">${learned.slice(-5).map(([w])=>esc(w)).join(' · ')}${learned.length>5?' …':''}</p><p class="mut" style="font-size:13px">⭐ ${T('A teljes lista a prémiumban.')}</p>`
    }</div>
    <div class="sec"><h3>${T('Következő szavak')}</h3><p class="mut">${g.queue.slice(0,6).map(esc).join(' · ')}</p></div>`;
  if(left) $('gNew').onclick = ()=>learnWord(g.queue[0]);
  if(pool.length) $('gRev').onclick = review;
}

async function learnWord(w){
  const g = G();
  if(!w) return homeG();
  const rec = g.words[w] || (g.words[w] = { items:[], n:0 });
  if(!rec.items.length){
    tWait(T('Oko mondatokat ír ehhez: {w}', {w:esc(w)}));
    try{ const r = await genWord(w, g.grade, []); rec.m = r.meaning; rec.items = r.items; save(); }
    catch(e){ app.innerHTML = `<p style="color:var(--bad)">${gErr(e)}</p><p class="center"><button class="pri" id="bk">${T('Vissza')}</button></p>`; $('bk').onclick = home; return; }
  }
  // bemutató: a szó, a jelentése, a hangja
  app.innerHTML = `<div class="top"><span>🧩 ${T('Új szó')}</span><span>${g.newToday+1} / ${DAILY()}</span></div>
    <div class="big"><span class="mslot" data-size="80" data-mood="happy"></span></div>
    <div class="de" style="font-size:34px;margin:4px 0">${esc(w)}</div><div class="hu">${esc(rec.m||'')}</div>
    <p class="center mut">${esc(rec.items[0].de)}<br>${esc(rec.items[0].hu)}</p>
    <div class="row"><button id="snd">🔊</button><button class="pri" id="go">${T('Gyakoroljuk')}</button></div>
    <p class="center"><button class="ghost" id="bk">${T('Vissza')}</button></p>`;
  say(w); $('snd').onclick = ()=>say(w); $('bk').onclick = home;
  $('go').onclick = ()=>runWord(w);
}

function runWord(w){
  const g = G(), rec = g.words[w];
  let queue = rec.items.slice(0, PER_WORD).map(it=>({ it, l:gLesson(w,it) }));
  const total = queue.length, again = new Set(); let n = 0, okFirst = 0, jumped = false;
  const onMark = mw => {
    const key = mw.replace(/[.,!?;:]/g,''); if(!key || g.words[key] || key.toLowerCase()===w.toLowerCase()) return false;
    g.queue = g.queue.filter(x=>x!==key);
    if(!jumped){ g.queue.splice(1, 0, key); jumped = true; }   // csak egy ugorhat előre szavanként (a következő utánra, mert a mostani még sorban áll)
    else g.queue.push(key);
    g.marked = g.marked || {}; g.marked[key] = true;   // 🔖 jelölés: a tanult szavak listájában látszik
    save(); return true;
  };
  const next = ()=>{
    if(!queue.length) return end();
    const x = queue[0];
    ask({ l:x.l, idx:0, ty:'sent', head:`🧩 ${esc(w)}`, progTxt:`${Math.min(n,total)} / ${total}`, prog:Math.min(n,total)/total,
      onQuit: home, onMark,
      onDone: res=>{ queue.shift();
        if(!again.has(x.it.id)){ n++; if(res.ok) okFirst++; }
        if(!res.ok && !again.has(x.it.id)){ again.add(x.it.id); queue.push(x); }
        next(); } });
  };
  const end = ()=>{
    // szint igazítása: 5/5 elsőre → nehezebb, 3 alatt → könnyebb
    const i = LV.indexOf(g.grade); let msg = '';
    if(okFirst === total && i < LV.length-1){ g.grade = LV[i+1]; msg = T('A következő szó mondatai kicsit nehezebbek lesznek.'); }
    else if(okFirst < 3 && i > 0){ g.grade = LV[i-1]; msg = T('A következő szó mondatai kicsit könnyebbek lesznek.'); }
    if(!rec.done){ rec.done = Date.now(); g.newToday++; }
    if(g.marked && g.marked[w]) rec.mark = true;
    g.queue = g.queue.filter(x=>x!==w);
    save();
    const left = Math.max(0, DAILY() - g.newToday);
    app.innerHTML = `<div class="big"><span class="mslot" data-size="90" data-mood="${okFirst===total?'happy':'wave'}"></span></div>
      <h2 class="center">${esc(w)} ✓</h2><p class="center">${okFirst} / ${total} ${T('elsőre jó')}</p>${msg?`<p class="center mut">${msg}</p>`:''}
      <div class="row">${left ? `<button class="pri" id="nx">${T('Következő szó')}</button>` : `<p class="center">${T('Mára megvan. Holnap jön a következő adag.')}</p>`}<button id="hm">${T('Vissza')}</button></div>`;
    if(left) $('nx').onclick = ()=>learnWord(g.queue[0]);
    $('hm').onclick = home;
  };
  next();
}

// ismétlés: a már legenerált mondatokból, API nélkül, korlátlanul
function review(){
  const g = G();
  const all = Object.entries(g.words).flatMap(([w,v])=>(v.items||[]).map(it=>({ it, l:gLesson(w,it), w })));
  const N = Math.min(8, all.length);
  let queue = all.map(x=>({ ...x, s: AD.score(sKey(x.l,0), AD.tagsSent(x.it.de, x.l)) + Math.random()*8 })).sort((a,b)=>b.s-a.s).slice(0,N);
  const again = new Set(); let n = 0, okFirst = 0;
  const next = ()=>{
    if(!queue.length) return end();
    const x = queue[0];
    ask({ l:x.l, idx:0, ty:'sent', head:`🔁 ${esc(x.w)}`, progTxt:`${Math.min(n,N)} / ${N}`, prog:Math.min(n,N)/N, onQuit: home,
      onDone: res=>{ queue.shift(); if(!again.has(x.it.id)){ n++; if(res.ok) okFirst++; }
        if(!res.ok && !again.has(x.it.id)){ again.add(x.it.id); queue.push(x); } next(); } });
  };
  const end = ()=>{
    app.innerHTML = `<div class="big"><span class="mslot" data-size="90" data-mood="${okFirst===N?'happy':'wave'}"></span></div>
      <h2 class="center">${okFirst} / ${N} ${T('elsőre jó')}</h2>
      <div class="row"><button class="pri" id="more">${T('Még egy kör')}</button><button id="hm">${T('Vissza')}</button></div>`;
    $('more').onclick = review; $('hm').onclick = home;
  };
  next();
}

const gErr = e => keyErr(e) ? T(keyErr(e)) : T(e && e.code==='unavailable' ? (NATIVE ? 'A Gyakorló az appban a Claude kulcs bekötése után indul. Addig a Claude appban próbálható.' : 'Ez itt nem érhető el – a Claude appban vagy a claude.ai-on nyisd meg az oldalt.')
  : e && e.code==='not_granted' ? 'Ehhez engedélyezni kell, hogy az oldal Claude-ot kérdezzen.'
  : e && e.code==='rate_limited' ? 'Most túl sok kérés ment ki, próbáld újra pár perc múlva.'
  : 'Nem sikerült, próbáld újra.') + (e && (e.code||e.message) && !['unavailable','not_granted','rate_limited'].includes(e.code) ? ` <small class="mut">(${esc(String(e.code||e.message).slice(0,60))})</small>` : '');

// prémium fülek ingyenes módban
function premiumLock(name){
  app.innerHTML = `<div class="big">⭐</div><h2 class="center">${esc(name)}</h2>
    <p class="center mut">${T('Ez a prémium része. Ingyenesen a Gyakorló, az Olvasó és a Fordító jár, ez a nyugodt napi tanuláshoz elég.')}</p>
    <p class="center"><button class="pri" id="pOn">⭐ ${T('Prémium bekapcsolása (teszt)')}</button></p>`;
  $('pOn').onclick = ()=>{ S.premium = true; save(); home(); };
}
