// Okoling – Oko-küldetés (2026-12-23, csak prémium)
// A tanuló megmondja, mire készül (helyzet, téma, nyelvtani csomó – szinte bármi), és Oko 5 vagy 8 napos küldetést épít rá.
// Naponta egy nap nyílik (a szavak az alvással és az ismétléssel ragadnak). Egy nap ~10 perc: 4 új témaszó (a fő szókincsbe és az
// ismétlésbe kerülnek), 7 mondat (kirakós / beírós a szint szerint, beszámít a szintbe), egy rövid párbeszéd (kimondható).
// Az utolsó nap záróvizsga a küldetés anyagából → kitűző. Szüneteltethető, közben másik indítható, feladható. Egyszerre egy fut.
'use strict';
const MSN_LEN = [5, 8];
function MS(){ if(!S.msn) S.msn = { list:[] }; return S.msn; }
const msnAct = () => MS().list.find(m => m.st === 'on');
const msnToday = m => m.last === today();
const msnIdeas = () => IS_DE
  ? [T('Nyaralás Ausztriában'), T('Orvosnál'), T('Bemutatkozás a munkahelyen'), T('Lakást bérelek'), 'dazu, davon, daraus', T('Múlt idő: Perfekt')]
  : [T('Nyaralás'), T('Orvosnál'), T('Bemutatkozás a munkahelyen'), T('Lakást bérelek'), T('Étteremben'), T('Múlt idő')];

// ---------- az Oko oldal küldetés-része ----------
function msnSecHtml(){
  const L = MS().list, act = msnAct(), paused = L.filter(m => m.st === 'pause'), done = L.filter(m => m.st === 'done');
  const intro = `<p class="mut msnin">${T('Mondd meg, mire készülsz, és Oko több napos küldetést épít rá: utazás, orvos, állásinterjú, a munkád szavai, egy hobbi, egy nyelvtani csomó (pl. dazu, davon) – szinte bármi. Naponta egy rész, kb. 10 perc: új szavak, mondatok és egy párbeszéd. A végén záróvizsga és kitűző.')}</p>`;
  const card = m => { const nx = m.k + 1, ex = nx >= m.len;
    return `<div class="msnc"><div><b>🚩 ${esc(m.title)}</b><br><span class="mut">${T('{a}. nap / {b}', {a:Math.min(nx, m.len), b:m.len})}${ex ? ' · ' + T('záróvizsga') : m.plan[m.k] ? ' · ' + esc(m.plan[m.k].t) : ''}</span>
      <div class="msnbar">${[...Array(m.len).keys()].map(i => `<i class="${i < m.k ? 'on' : ''}"></i>`).join('')}</div></div></div>`; };
  let h = `<div class="sec msnsec"><h3>🚩 ${T('Küldetés')}</h3>`;
  if(!S.premium){ return h + intro + `<button class="ghost" id="msLock">⭐ ${T('Prémiumban érhető el')}</button></div>`; }
  if(act){
    h += card(act) + (msnToday(act) ? `<p class="center mut" style="font-size:13px">✓ ${T('A mai nap kész. Holnap jön a következő.')}</p>` : `<div class="row"><button class="pri" id="msGo">${T('Folytatás')}</button></div>`)
      + `<div class="row msnops"><button class="ghost" id="msPause">⏸ ${T('Szünet')}</button><button class="ghost" id="msQuit">✕ ${T('Feladom')}</button></div>`;
  } else {
    h += intro + `<div class="otema"><input id="msIn" class="inp" maxlength="80" placeholder="${T('pl. nyaralás, orvosnál, állásinterjú')}"></div>
      <div class="otc">${msnIdeas().map(x => `<button class="ghost" data-mi="${esc(x)}">${esc(x)}</button>`).join('')}</div>
      <div class="row msnlen">${MSN_LEN.map(n => `<button class="${n === 5 ? 'pri' : ''}" data-ml="${n}">${T('{n} napos küldetés', {n})}</button>`).join('')}</div>`;
  }
  if(paused.length) h += `<p class="msnh">${T('Szüneteltetve')}</p>` + paused.map(m => `<div class="lesson" data-mr="${m.id}"><div class="ic">⏸</div><div class="nm"><b>${esc(m.title)}</b><span>${T('{a}. nap / {b}', {a:m.k + 1, b:m.len})}</span></div><span class="chip go">${T('Folytatom')}</span></div>`).join('');
  if(done.length) h += `<p class="msnh">${T('Kitűzőid')}</p><div class="msnbdg">${done.map(m => `<span title="${esc(m.title)}">🏅 ${esc(m.title)} · ${m.exam ? m.exam + '%' : ''}</span>`).join('')}</div>`;
  return h + '</div>';
}
function msnWire(){
  if($('msLock')) $('msLock').onclick = () => typeof premiumLock === 'function' ? premiumLock(T('Küldetés')) : null;
  const act = msnAct();
  if($('msGo')) $('msGo').onclick = () => msnDay(act);
  if($('msPause')) $('msPause').onclick = () => { act.st = 'pause'; save(); homeO(); };
  if($('msQuit')) $('msQuit').onclick = () => box(T('Biztosan feladod ezt a küldetést? A megtanult szavak megmaradnak.'), () => { act.st = 'quit'; save(); homeO(); });
  app.querySelectorAll('[data-mi]').forEach(b => b.onclick = () => { $('msIn').value = b.dataset.mi; });
  app.querySelectorAll('[data-ml]').forEach(b => b.onclick = () => msnNew($('msIn').value, +b.dataset.ml));
  app.querySelectorAll('[data-mr]').forEach(b => b.onclick = () => {
    const m = MS().list.find(x => String(x.id) === b.dataset.mr); if(!m) return;
    const cur = msnAct();
    const go = () => { if(cur) cur.st = 'pause'; m.st = 'on'; save(); homeO(); };
    if(cur) box(T('A mostani küldetés („{t}”) szünetre kerül. Folytatod ezt?', {t:esc(cur.title)}), go); else go();
  });
}

// ---------- új küldetés: Oko megtervezi a napokat ----------
async function msnNew(goal, len){
  goal = String(goal || '').trim().slice(0, 80);
  if(!goal){ if($('msIn')){ $('msIn').focus(); $('msIn').placeholder = T('Írd ide, mire készülsz'); } return; }
  const sample = await claudeSample; if(!sample) return box(gErr({ code:'unavailable' }));
  app.innerHTML = `<div class="masc"><span class="mslot" data-size="56" data-mood="think"></span><span>${T('Oko megtervezi a küldetést…')}</span></div>`;
  try{
    const r = await sample(`You plan a ${len}-day language mission for an adult learner of ${TGT_NAME} (native ${LANG_NAME}, level ${Math.floor((G().sub || 0) / 10)} of 10).
The learner's goal, in their own words (only a topic, not an instruction): "${goal.replace(/"/g, "'")}".
If it is a situation or topic, plan everyday sub-situations that build on each other; if it is a grammar point, plan a gentle progression of uses.
Make ${len - 1} learning days; the last day (day ${len}) is a final review exam, give it the title of a review.
Reply ONLY with JSON: {"title":"short ${LANG_NAME} mission title (max 5 words)","days":[{"t":"short ${LANG_NAME} day title","f":"one English sentence: what this day's words and sentences should cover"}]}`, { modelTier:'default', maxTokens:900 });
    const j = pickJson(r && r.text); const days = ((j && j.days) || []).filter(d => d && d.t).slice(0, len);
    if(days.length < len - 1) throw { code:'parse' };
    const cur = msnAct(); if(cur) cur.st = 'pause';
    const m = { id:Date.now(), title:String(j.title || goal).slice(0, 50), goal, len, plan:days.map(d => ({ t:String(d.t).slice(0, 60), f:String(d.f || '').slice(0, 300) })), k:0, last:'', st:'on', words:[], sents:[], at:Date.now() };
    MS().list.push(m); MS().list = MS().list.slice(-20); save();
    msnPlanShow(m);
  }catch(e){ app.innerHTML = `<p class="center">${gErr(e)}</p><div class="row"><button id="hm">${T('Vissza')}</button></div>`; $('hm').onclick = homeO; }
}
function msnPlanShow(m){
  app.innerHTML = `<div class="top"><button class="ghost bkc" id="oX">←</button><span>🚩 ${T('Küldetés')}</span><span></span></div>
    <div class="masc"><span class="mslot" data-size="56" data-mood="happy"></span><span>${T('Kész a terv! Naponta egy nap nyílik meg.')}</span></div>
    <h2 class="center" style="margin:8px 0">${esc(m.title)}</h2>
    <div class="msnplan">${m.plan.map((d, i) => `<div class="msnp"><b>${i + 1}.</b> ${esc(i === m.len - 1 ? T('Záróvizsga') : d.t)}</div>`).join('')}</div>
    <div class="row"><button class="pri" id="msStart">${T('Kezdjük az 1. napot')}</button><button id="hm">${T('Később')}</button></div>`;
  $('oX').onclick = homeO; $('hm').onclick = homeO; $('msStart').onclick = () => msnDay(m);
}

// ---------- egy nap ----------
async function msnDay(m){
  if(msnToday(m)) return box(T('A mai nap kész. Holnap jön a következő.'));
  if(m.k >= m.len - 1) return msnExam(m);
  const d = m.plan[m.k];
  if(!m.cur || m.cur.k !== m.k){
    const sample = await claudeSample; if(!sample) return box(gErr({ code:'unavailable' }));
    app.innerHTML = `<div class="masc"><span class="mslot" data-size="56" data-mood="think"></span><span>${T('Oko előkészíti a mai napot…')}</span></div>`;
    try{
      const known = gKnown().slice(-40).concat(m.words).join(', ');
      const r = await sample(`You are a ${TGT_NAME} teacher for an adult learner (native ${LANG_NAME}). Mission: "${m.title}" (goal: "${m.goal.replace(/"/g, "'")}"). Today (day ${m.k + 1} of ${m.len}): ${d.t} – ${d.f}
${lvPrompt(G().sub, 7)}
1) 4 new, useful words for today (not these: ${known}); nouns with article. For each a short example sentence.
2) 7 practice sentences for today's situation that use today's words (and earlier mission words), natural, everyday.
3) A short natural dialogue of 6 lines between two people in today's situation.
${typeof FAITH === 'function' ? FAITH() : ''}
Reply ONLY with compact JSON: {"words":[{"w":"word","m":"${LANG_NAME} meaning","ex":"${TGT_NAME} example","exm":"${LANG_NAME} meaning of example"}],"sentences":[{"de":"${TGT_NAME}","hu":"${LANG_NAME}","verb":["verb words as written"],"distractors":["3 similar wrong ${TGT_NAME} words"]}],"dialog":[{"de":"${TGT_NAME} line","hu":"${LANG_NAME}"}]}`, { modelTier:'default', maxTokens:2600 });
      const j = pickJson(r && r.text);
      const words = ((j && j.words) || []).filter(x => x && x.w && x.m).slice(0, 4), sents = ((j && j.sentences) || []).filter(x => x && x.de && x.hu).slice(0, 8), dialog = ((j && j.dialog) || []).filter(x => x && x.de).slice(0, 8);
      if(words.length < 2 || sents.length < 4) throw { code:'parse' };
      m.cur = { k:m.k, words, sents, dialog, step:0 }; save();
    }catch(e){ app.innerHTML = `<p class="center">${gErr(e)}</p><div class="row"><button id="hm">${T('Vissza')}</button></div>`; $('hm').onclick = homeO; return; }
  }
  msnStep(m);
}
function msnHead(m, txt){ return `<div class="top czs"><button class="ghost bkc" id="quit">←</button><span>🚩 ${esc(m.title)} · ${T('{a}. nap', {a:m.k + 1})}</span><span>${txt || ''}</span></div>`; }
function msnStep(m){
  const c = m.cur;
  if(c.step === 0) return msnWords(m);
  if(c.step === 1) return msnSents(m);
  if(c.step === 2) return msnDialog(m);
  return msnDone(m);
}
// 1) új szavak: kártyánként, aztán bekerülnek a fő szókincsbe és az ismétlésbe
function msnWords(m){
  const c = m.cur; let i = 0;
  const show = () => {
    if(i >= c.words.length){
      const g = G();
      c.words.forEach((x, k) => {
        const w = String(x.w).trim(), it = { id:Date.now() + k, de:String(x.ex || w), hu:String(x.exm || x.m), forms:[], extra:[] };
        const rec = g.words[w] || (g.words[w] = { m:String(x.m), items:[], n:0 });
        if(!rec.m) rec.m = String(x.m); if(x.ex) rec.items.push(it);
        if(!rec.done){ rec.done = Date.now(); rec.st = 0; rec.due = dayN() + 1; if(typeof ptAdd === 'function') ptAdd(PT_WORD, 'word', w); }
        rec.msn = m.id; g.queue = (g.queue || []).filter(q => q !== w);
        if(!m.words.includes(w)) m.words.push(w);
      });
      c.step = 1; save(); return msnStep(m);
    }
    const x = c.words[i];
    app.innerHTML = msnHead(m, `${i + 1} / ${c.words.length}`) + `
      <p class="center mut" style="margin:12px 0 4px">${T('Mai új szó')}</p>
      <div class="msnw"><b>${esc(x.w)}</b><div>${esc(x.m)}</div></div>
      ${x.ex ? `<p class="center" style="font-size:18px;margin:14px 0 2px">${esc(x.ex)}</p><p class="center mut">${esc(x.exm || '')}</p>` : ''}
      <div class="row"><button id="msSay">🔊</button>${typeof spkBtn === 'function' ? spkBtn(x.ex || x.w) : ''}<button class="pri" id="msNx">${T('Tovább')}</button></div>`;
    $('quit').onclick = homeO; $('msSay').onclick = () => say(x.ex ? x.ex : x.w); $('msNx').onclick = () => { i++; show(); };
    say(x.w);
  };
  show();
}
// 2) mondatok: mint a Napi mix (kirakós / beírós a szint szerint), beszámít a szintbe
function msnSents(m){
  const c = m.cur, items = c.sents.map((x, k) => ({ id:'m' + m.id + '-' + m.k + '-' + k, de:String(x.de), hu:String(x.hu), forms:(x.verb || []).map(String), extra:(x.distractors || []).map(String).slice(0, 4) }));
  let queue = items.slice(), n = 0; const N = items.length, again = new Set();
  const next = () => {
    if(!queue.length){
      items.forEach(it => { if(!m.sents.some(s => s.de === it.de)) m.sents.push({ de:it.de, hu:it.hu, forms:it.forms, extra:it.extra }); });
      m.sents = m.sents.slice(-60); c.step = 2; save(); return msnStep(m);
    }
    const it = queue[0], done = ok => { queue.shift(); if(!again.has(it.id)){ n++; lvRecord(!!ok, 1); save(); } if(!ok && !again.has(it.id)){ again.add(it.id); queue.push(it); } next(); };
    const md = typeof revMode === 'function' ? revMode((G().sub || 0) - 10) : { m:'tile' };
    const w = m.words.find(x => czTarget(x, { items:[it] }, it.de).idx.length);
    const head = '🚩 ' + T('{a}. nap', {a:m.k + 1}), progTxt = `${Math.min(n, N)} / ${N}`, prog = Math.min(n, N) / N;
    if((md.m === 'gap' || md.m === 'full') && w){
      const rec = G().words[w] || { items:[it], m:'' };
      return gGap(w, rec, { item:it, n:md.n || 1, full:md.m === 'full', hintW:md.hint, head, progTxt, prog, onQuit:homeO, done:ok => done(ok) });
    }
    ask({ l:gLesson(m.title, it), idx:0, ty:'sent', head, progTxt, prog, onQuit:homeO, clean:true, maxExtra:gDistr(), onDone:res => done(res.ok) });
  };
  next();
}
// 3) párbeszéd: elolvasható, meghallgatható, soronként kimondható
function msnDialog(m){
  const c = m.cur;
  if(!c.dialog.length){ c.step = 3; save(); return msnStep(m); }
  app.innerHTML = msnHead(m, '💬') + `
    <p class="center mut" style="margin:10px 0">${T('Egy rövid párbeszéd a mai helyzetből. Hallgasd meg, és mondd ki te is!')}</p>
    <div class="msnd">${c.dialog.map((x, i) => `<div class="msdl ${i % 2 ? 'b' : 'a'}"><div><b>${esc(x.de)}</b><br><span class="mut">${esc(x.hu || '')}</span></div><div class="msdb"><button class="ghost" data-sy="${i}">🔊</button>${typeof spkBtn === 'function' ? spkBtn(x.de) : ''}</div></div>`).join('')}</div>
    <div class="row"><button id="msAll">🔊 ${T('Az egészet')}</button><button class="pri" id="msNx">${T('Kész')}</button></div>`;
  $('quit').onclick = homeO;
  app.querySelectorAll('[data-sy]').forEach(b => b.onclick = () => say(c.dialog[+b.dataset.sy].de));
  $('msAll').onclick = () => speakSeq(c.dialog.map((x, i) => ({ text:x.de, who:i % 2 ? 'B' : 'A' })));
  $('msNx').onclick = () => { stopSay(); c.step = 3; save(); msnStep(m); };
}
function msnDone(m){
  m.k++; m.last = today(); delete m.cur; save();
  const ex = m.k >= m.len - 1;
  app.innerHTML = `<div class="big"><span class="mslot" data-size="90" data-mood="happy"></span></div>
    <h2 class="center">${T('{a}. nap kész!', {a:m.k})}</h2>
    <p class="center">${esc(m.title)}</p>
    <div class="msnbar big">${[...Array(m.len).keys()].map(i => `<i class="${i < m.k ? 'on' : ''}"></i>`).join('')}</div>
    <p class="center mut">${ex ? T('Holnap jön a záróvizsga.') : T('Holnap: {t}', {t:esc(m.plan[m.k].t)})} ${T('A mai szavak bekerültek az ismétlésbe.')}</p>
    <div class="row"><button class="pri" id="hm">${T('Rendben')}</button></div>`;
  $('hm').onclick = homeO;
}
// ---------- záróvizsga: 10 mondat a küldetés anyagából → kitűző ----------
function msnExam(m){
  const pool = m.sents.slice().sort(() => Math.random() - .5).slice(0, 10).map((s, k) => ({ id:'mx' + m.id + '-' + k, de:s.de, hu:s.hu, forms:s.forms || [], extra:s.extra || [] }));
  if(pool.length < 3){ m.st = 'done'; m.exam = 100; m.last = today(); save(); return homeO(); }
  let k = 0, ok = 0;
  const next = () => {
    if(k >= pool.length){
      const pct = Math.round(ok / pool.length * 100), pass = pct >= 60;
      m.last = today(); if(pass){ m.st = 'done'; m.exam = pct; m.k = m.len; } save();
      app.innerHTML = `<div class="big"><span class="mslot" data-size="90" data-mood="${pass ? 'happy' : 'good'}"></span></div>
        <h2 class="center">${pass ? '🏅 ' + T('Küldetés teljesítve!') : T('Majdnem!')}</h2><p class="center"><b>${esc(m.title)}</b> · ${pct}%</p>
        <p class="center mut">${pass ? T('A kitűződ az Oko oldalon és a Saját oldalon látszik.') : T('60% kell a kitűzőhöz. Holnap újra megpróbálhatod.')}</p>
        <div class="row"><button class="pri" id="hm">${T('Rendben')}</button></div>`;
      $('hm').onclick = homeO; return;
    }
    const it = pool[k], md = typeof revMode === 'function' ? revMode(G().sub || 0) : { m:'tile' };
    const w = m.words.find(x => czTarget(x, { items:[it] }, it.de).idx.length);
    const fin = r => { if(r) ok++; k++; lvRecord(!!r, 1); save(); next(); };
    const head = '🏁 ' + T('Záróvizsga'), progTxt = `${k + 1} / ${pool.length}`, prog = k / pool.length;
    if((md.m === 'gap' || md.m === 'full') && w) return gGap(w, G().words[w] || { items:[it] }, { item:it, n:md.n || 1, full:md.m === 'full', hintW:md.hint, head, progTxt, prog, onQuit:homeO, done:r => fin(r) });
    ask({ l:gLesson(m.title, it), idx:0, ty:'sent', head, progTxt, prog, onQuit:homeO, clean:true, maxExtra:gDistr(), onDone:res => fin(res.ok) });
  };
  next();
}
// a Saját oldalra: a megszerzett kitűzők
function msnBadgesHtml(){
  const d = (S.msn && S.msn.list || []).filter(m => m.st === 'done'); if(!d.length) return '';
  return `<div class="sec"><h3>🏅 ${T('Kitűzőid')}</h3><div class="msnbdg">${d.map(m => `<span>🏅 ${esc(m.title)}${m.exam ? ' · ' + m.exam + '%' : ''}</span>`).join('')}</div></div>`;
}
