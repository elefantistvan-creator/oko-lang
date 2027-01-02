// Okoling – első belépés (név, nyelv, szint) és a Gyakorló (napi új szavak, szavanként 5 generált mondat).
// A fő szkript (index.html) függvényeit használja: S, save, app, $, T, ask, AD, say, esc, mascot, claudeSample, LV, LV_DESC_EN.
'use strict';

// ---------- szavak: a words.js szólistájából, gyakorisági sorrendben (minden szófaj) ----------
// TESZT: prémiumban a napi adag után is lehet tovább tanulni („Még egy szó – teszt”); a ráadás csak aznapra szól
const xMore = () => S.xDay === today() ? (S.xMore || 0) : 0;
function xAdd(){ if(S.xDay !== today()){ S.xDay = today(); S.xMore = 0; } S.xMore++; save(); }
const xBtn = id => S.premium ? `<button class="kzgo" id="${id}">${T('Még egy szó (teszt)')}</button>` : '';
const kzNewT = () => S.k && S.k.day === today() ? (S.k.newToday || 0) : 0;   // a kezdő rész aznapi új szavai is beleszámítanak a napi adagba
const DAILY = () => S.unl ? 999 : Math.max(0, (S.premium ? 3 : 2) + xMore() - kzNewT());   // S.unl = korlátlan tanulás (teszt)            // napi új szavak: ingyenes 2, prémium 3
const PER_WORD = 5;                                // mondat szavanként
const today = () => { const d = new Date(); return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate(); };

function G(){
  if(!S.g){
    const lv = S.profile && S.profile.level != null ? S.profile.level : 3;
    const known = (S.k && S.k.w) || {};                 // a kezdő részben már megtanult szavak nem jönnek újra
    S.g = { v:2, words:{}, queue:wordQueue(lv, w => !!known[w]), day:today(), newToday:0, start:Date.now() };
  }
  // régi mentés (50 igés csomag): a sor az új szólistából épül újra, a megtanult szavak maradnak
  if(S.g.v !== 2){
    const have = new Set(Object.keys(S.g.words).map(wKey)), known = (S.k && S.k.w) || {};
    const lv = S.profile && S.profile.level != null ? S.profile.level : 3;
    S.g.queue = wordQueue(lv, w => have.has(wKey(w)) || !!known[w]);
    S.g.v = 2; delete S.g.grade;
  }
  // ha a tanult nyelv közben saját, teljes szólistát kapott (pl. román: a rövid kezdő listáról a 2300 szavasra), a sor abból épül újra; a megtanult szavak maradnak
  const wsrc = (!IS_DE && window.WORD_BANDS_T && WORD_BANDS_T[TGT]) ? 'T' : 'X';
  if(!IS_DE && S.g.wsrc !== wsrc){
    if(S.g.wsrc === 'X' && wsrc === 'T' || !S.g.wsrc && wsrc === 'T' && S.g.queue.length < 400){ const have = new Set(Object.keys(S.g.words).map(wKey)), known = (S.k && S.k.w) || {};
      const lv = S.profile && S.profile.level != null ? S.profile.level : 3;
      S.g.queue = wordQueue(lv, w => have.has(wKey(w)) || !!known[w]); }
    S.g.wsrc = wsrc;
  }
  // belső szint: 0–100 (szint × 10 + alszint); a felhasználó nem látja
  if(S.g.sub == null){ const lv = S.profile && S.profile.level != null ? S.profile.level : 3; S.g.sub = lv * 10; S.g.win = []; }
  if(S.k && S.k.w && S.g.queue.some(w => S.k.w[w])) S.g.queue = S.g.queue.filter(w => !S.k.w[w]);   // amit a kezdő részben megtanult, nem jön újra
  if(S.g.day !== today()){ S.g.day = today(); S.g.newToday = 0; S.g.revToday = 0; gFixFuture(); }
  else if(!S.g.fx1){ S.g.fx1 = 1; gFixFuture(); }
  if(!S.g.ws2 && S.g.words && typeof gRequeue === 'function'){ S.g.ws2 = 1; gRequeue(S.g, Math.min(10, Math.floor((S.g.sub || 0) / 10))); }   // 2027-01-01: új szókincs-görbe – a szósor egyszer újraépül   // a javítás első indulásakor azonnal is
  return S.g;
}
// a Tesztpult időeltolásával „jövőbeli” dátumot kapott szavak (mindig a legfrissebbnek látszottak, így minden nap
// bekerültek a nap végi beíró ellenőrzésbe és „ma” jelzést kaptak): naponta egyszer 2 nappal a valódi most elé tesszük őket (2027-01-01)
function gFixFuture(){
  const now = typeof realNow === 'function' ? realNow() : Date.now(); if(Date.now() > now + 3600000) return;   // épp eltolt idővel tesztel: ne nyúljunk hozzá
  let n = 0; Object.values(S.g.words || {}).forEach(v => { if(v && v.done > now + 60000){ v.done = now - 2 * 86400000; n++; } if(v && v.weak > now + 60000) v.weak = now - 2 * 86400000; });
  if(n) save();
}

// ---------- szintek: a rendszerterv 0–10 lépcsője, szintenként 10 alszint ----------
// ---------- szintek nyelvtana (2026-12-22): minden szint 2–4 nyelvtani lépésből áll, amelyek a szinten belül fokozatosan nyílnak ----------
// (a szint 10 lépcsőjén egyenletesen elosztva). Az új lépésnél Oko röviden bemutatja (gramGate). Nyelvenként külön átnézve.
const LVG = {
  de:[
    ['fixed chunks: greetings, introducing oneself (ich bin, ich heiße, ich komme aus, ich wohne in)'],
    ['present tense of regular verbs with ich and du (ich wohne, du wohnst)', 'sein and haben with ich and du; yes/no questions with the verb first (Hast du Zeit?)'],
    ['all persons in the present tense (er, sie, es, wir, ihr, sie/Sie)', 'der, die, das and ein, eine; common plurals', 'negation with nicht and kein'],
    ['W-questions (wo, was, wann, wie, warum)', 'accusative: den, einen, mich, dich', 'verb in second place when the sentence starts with time or place (Heute gehe ich …)'],
    ['modal verbs können, müssen, wollen, möchten, dürfen + infinitive at the end', 'separable verbs (aufstehen, einkaufen, anrufen)', 'imperative (Komm!, Kommt!, Kommen Sie!)'],
    ['Perfekt with haben (ich habe gekauft)', 'Perfekt with sein for motion and change (ich bin gegangen)', 'Präteritum of sein, haben and the modal verbs (war, hatte, konnte, musste)'],
    ['dative: mir, dir, ihm, dem, der; verbs with dative (helfen, gefallen, gehören)', 'prepositions with dative (mit, bei, nach, von, zu, aus) and accusative (für, ohne, durch)', 'in, auf, an: wo? with dative, wohin? with accusative'],
    ['subordinate clauses with weil and dass (verb at the end)', 'wenn and als; reflexive verbs (sich freuen, sich treffen)', 'comparative and superlative (größer, am größten)'],
    ['future with werden', 'Konjunktiv II for polite requests and wishes (würde, hätte, wäre, könnte)', 'um … zu and zu + infinitive; obwohl and ob'],
    ['relative clauses (der Mann, der …; die Frau, die ich …)', 'passive voice (wird gemacht, wurde gemacht)', 'adjective endings (ein großer Tisch, mit dem neuen Auto); formal situations with Sie: doctor, office'],
    ['Plusquamperfekt (ich hatte schon gegessen)', 'genitive and wegen, trotz, während', 'indirect speech basics; idioms and nuance']
  ],
  en:[
    ['fixed chunks: greetings, introducing oneself (I am, my name is, I live in)'],
    ['present simple with I and you; am / is / are', 'yes/no questions and short answers (Are you …? Yes, I am.)'],
    ['present simple with I, you, we, they; the most common verbs', 'a / an / the; plurals'],
    ['he / she / it with -s', 'questions and negatives with do / does', 'wh-questions (where, what, when, why)'],
    ['present continuous (am / is / are + -ing)', 'can, must, have to, should'],
    ['past simple of regular verbs (-ed)', 'past simple of common irregular verbs (went, had, saw)', 'questions and negatives in the past (did / didn\'t)'],
    ['will and going to for the future', 'comparatives and superlatives (bigger, the biggest)', 'prepositions of time and place (at, on, in)'],
    ['present perfect (have / has + past participle; ever, never, already, yet)', 'subordinate clauses with because, when, if, that', 'first conditional (If it rains, I will …)'],
    ['past continuous and used to', 'relative clauses with who, which, that', 'phrasal verbs in everyday conversation'],
    ['passive voice (is made, was made)', 'second conditional (If I had …, I would …)', 'formal situations: doctor, office, contracts'],
    ['third conditional (If I had known …, I would have …)', 'reported speech', 'idioms and nuance']
  ],
  es:[
    ['fixed chunks: greetings, introducing oneself (soy, me llamo, vivo en, tengo)'],
    ['present tense of regular -ar / -er / -ir verbs with yo and tú', 'ser for who you are and where you are from; yes/no questions'],
    ['present tense, all persons', 'el / la, un / una and gender agreement; hay', 'ser vs estar (estar for states and location)'],
    ['question words (qué, dónde, cuándo, por qué); negation with no', 'stem-changing verbs (quiero, puedo, duermo)', 'irregular yo forms (tengo, hago, voy, salgo)'],
    ['me gusta / me gustan', 'reflexive verbs (me levanto)', 'ir a + infinitive; tener que, poder, querer + infinitive'],
    ['pretérito perfecto (he comido) for today and this week', 'pretérito indefinido of regular verbs (comí, habló)', 'comparatives (más … que)'],
    ['irregular indefinido (fui, tuve, hice, dije)', 'imperfecto for background and habits vs indefinido for events', 'por vs para'],
    ['object pronouns before the verb (lo veo, le doy, se lo digo)', 'subordinate clauses with porque, cuando, que, si', 'futuro simple (iré, tendré)'],
    ['present subjunctive after querer que, para que, ojalá', 'cuando + subjunctive for the future (cuando llegues)', 'imperative (ven, dime, no lo hagas)'],
    ['conditional (me gustaría, podría)', 'passive with se (se vende, se habla)', 'formal situations with usted; imperfect subjunctive in si-clauses (si tuviera …)'],
    ['all uses of the subjunctive', 'reported speech', 'idioms and nuance']
  ],
  ro:[
    ['fixed chunks: greetings, introducing oneself (sunt, mă numesc, locuiesc în, am)'],
    ['present tense of a fi and a avea with eu and tu', 'present tense of regular verbs with eu and tu; yes/no questions'],
    ['present tense, all persons', 'un / o and the definite article at the end of the noun (casa, câinele)', 'adjective after the noun and its agreement'],
    ['question words (unde, când, ce, de ce); negation with nu', '-ez / -esc verbs (lucrez, vorbesc)', 'plurals'],
    ['să + subjunctive after vreau, pot, trebuie (vreau să merg)', 'îmi place / îmi plac', 'reflexive verbs (mă trezesc)'],
    ['perfect compus (am mâncat, a venit)', 'future with o să (o să merg)', 'comparatives (mai mare decât)'],
    ['object pronouns before the verb and doubling with pe (îl văd pe Ion)', 'dative (îi dau, mi-a spus)', 'prepositions în, la, pe'],
    ['genitive (casa lui Ion, mașina mamei; al, a, ai, ale)', 'imperfect for background vs perfect compus for events', 'subordinate clauses with că, când, dacă'],
    ['conditional (aș vrea, dacă aș avea)', 'imperative (vino, spune-mi, nu face)', 'longer everyday conversation'],
    ['passive with se and with a fi', 'formal situations with dumneavoastră: doctor, office, contracts', 'vocative (Ioane, doamnă)'],
    ['mai mult ca perfect and literary past forms (recognising them)', 'reported speech', 'idioms and nuance']
  ],
  it:[
    ['fixed chunks: greetings, introducing oneself (sono, mi chiamo, abito a, ho)'],
    ['present tense of essere and avere with io and tu', 'present tense of regular -are verbs with io and tu; yes/no questions'],
    ['present tense, all persons, -are / -ere / -ire', 'il / lo / la / l\' and un / uno / una; adjective after the noun', 'c\'è / ci sono'],
    ['question words (dove, quando, che cosa, perché); negation with non', 'plurals (-i, -e)', 'irregular andare, fare, venire, volere'],
    ['mi piace / mi piacciono', 'reflexive verbs (mi alzo)', 'articulated prepositions (nel, al, dal, sul, del)'],
    ['passato prossimo with avere (ho mangiato)', 'passato prossimo with essere for motion verbs (sono andato, è arrivata)', 'comparatives (più … di)'],
    ['futuro semplice (andrò, farò)', 'object pronouns before the verb (lo vedo, gli scrivo, l\'ho visto)', 'stare + gerundio'],
    ['imperfetto for background and habits vs passato prossimo', 'condizionale (vorrei, potrei)', 'subordinate clauses with perché, quando, mentre'],
    ['congiuntivo presente after penso che, spero che, voglio che', 'imperative (vieni, dimmi, non farlo)', 'ci and ne'],
    ['se + congiuntivo imperfetto + condizionale (se avessi tempo, verrei)', 'passive and si impersonale', 'formal situations with Lei: doctor, office, contracts'],
    ['trapassato prossimo', 'reported speech', 'idioms and nuance']
  ],
  fr:[
    ['fixed chunks: greetings, introducing oneself (je suis, je m\'appelle, j\'habite à, j\'ai)'],
    ['present tense of être and avoir with je and tu; the subject is never dropped', 'regular -er verbs with je and tu; yes/no questions by intonation'],
    ['present tense, all persons, -er verbs', 'le / la / l\' / les and un / une / des; adjective agreement', 'il y a'],
    ['questions with est-ce que and question words', 'negation ne … pas; partitive du / de la / des and pas de', 'aller, faire, prendre, venir'],
    ['reflexive verbs (je me lève)', 'au / aux / du; à and en with towns and countries', 'futur proche (je vais + infinitive)'],
    ['passé composé with avoir (j\'ai mangé)', 'passé composé with être for motion verbs (je suis allé, elle est arrivée)', 'comparatives (plus … que)'],
    ['object pronouns before the verb (je le vois, je lui parle, je l\'ai vu)', 'y and en', 'imparfait for background and habits vs passé composé'],
    ['futur simple (j\'irai, je ferai)', 'conditionnel (je voudrais, je pourrais)', 'subordinate clauses with parce que, quand, pendant que'],
    ['subjonctif after il faut que, je veux que', 'si + imparfait + conditionnel (si j\'avais le temps, je viendrais)', 'imperative (viens, dis-moi, ne le fais pas)'],
    ['passive voice and on', 'relative pronouns qui, que, où, dont', 'formal situations with vous: doctor, office, contracts'],
    ['plus-que-parfait', 'reported speech', 'register (spoken vs written), idioms and nuance']
  ]
};
const LV10_EN = LVG.de.map(x => x.join('; '));
const LV10_T = Object.fromEntries(Object.entries(LVG).filter(([k]) => k !== 'de').map(([k, v]) => [k, v.map(x => x.join('; '))]));
const LV10_GEN = ['fixed chunks only: greetings, introducing oneself','a few set sentences and yes/no answers; present tense, first and second person',
  'simple present tense, the most common verbs','questions with question words; third person and plural','modal verbs (can, must, want) with an infinitive',
  'the most common past tense','word order variations, object pronouns, common prepositions','subordinate clauses (because, that)',
  'longer sentences: phone calls, complaints, everyday conversation','formal situations: doctor, office, contracts; passive voice','fluent: idioms, conditional, nuance'];
const LV10 = () => TGT === 'de' ? LV10_EN : (LV10_T[TGT] || LV10_GEN);   // a szintek nyelvtana a tanult nyelv szerint
// a generálási utasítás szintrésze: az új nyelvtan alszintenként egyre több mondatba csöpög be, a mondat hossza apránként nő
// a szint nyelvtani lépései (a többi tanult nyelvnél az általános leírás részei)
function gramSteps(L){ const t = LVG[TGT]; return t && t[L] ? t[L] : String(LV10()[L] || '').split(/;\s*/).filter(Boolean); }
function lvPrompt(sub, n){
  const L = Math.min(10, Math.floor(sub/10)), s = sub % 10;
  let k = Math.max(1, Math.min(n, Math.round(n * (s + 1) / 10)));
  const maxW = Math.round(4 + sub * 0.1), minW = Math.max(3, maxW - 3);
  const st = gramSteps(L), open = st.filter((x, j) => s >= Math.floor(j * 10 / st.length)), newest = open[open.length - 1];
  if(L > 0 && open.length){ const j = open.length - 1, a0 = Math.floor(j * 10 / st.length), a1 = Math.floor((j + 1) * 10 / st.length);   // az új lépés a saját szakaszán belül nő: eleinte kevés mondat, a végén a mondatok ~60%-a
    k = Math.max(1, Math.round(n * 0.6 * (s - a0 + 1) / Math.max(1, a1 - a0))); }
  const prev = LV10().slice(0, L).join('; ') + (open.length > 1 ? '; ' + open.slice(0, -1).join('; ') : '');
  const gram = L === 0
    ? `Grammar of this level: ${LV10()[0]}. All ${n} sentences stay inside it.`
    : `New grammar step of this level: ${newest}. Use it in about ${k} of the ${n} sentences; the other sentences use only grammar the learner already knows: ${prev}. Do NOT use grammar of later steps yet${st.length > open.length ? ' (' + st.slice(open.length).join('; ') + ')' : ''}.`;
  return `The learner is at level ${L}.${s} of 10 (second number = progress inside the level). ${gram} Every sentence ${minW}–${maxW} words – count them; shorter sentences are rejected. Each sentence has a different structure and starts differently (not the same pattern with other nouns), and each plays in a different everyday situation (home, work, shopping, travel, friends, health …) – not all in the kitchen or all in the garden.${L >= 7 ? ' At least half of the sentences are complex: a main clause plus a subordinate or second linked clause (vary them: relative clauses with which/who, that-clauses, when/if, although – use because rarely and only for a real, obvious reason; a conditional must be a real condition for its result – never the stock "if I had more time / money" unless it truly fits the word), as a native speaker at this level would talk. The link must be logical ("because" = a real reason, "although" = a real contrast) and both parts must belong together; never force a connector – a natural sentence with a fitting link is the goal.' : ''}`;
}
// csúszó ablak: az utolsó 30 mondat hibaaránya léptet; az ismétlés (másnap+) hibája kétszeres súlyú
// gyors szintváltás után a szósor az új szinttől épül újra (a megtanult és ismert szavak kimaradnak)
function gLevelMoved(g){
  const lv = Math.min(10, Math.floor(g.sub / 10)), was = S.profile ? S.profile.level : lv;
  if(lv > was && typeof okoLater === 'function') okoLater('level');
  if(S.profile) S.profile.level = lv;
  if(lv !== was) gRequeue(g, lv);
  save();
}
function gRequeue(g, lv){
  const have = new Set(Object.keys(g.words || {}).map(wKey)), kz = (S.k && S.k.w) || {};
  const dk = typeof dKnownSet === 'function' ? dKnownSet() : new Set();
  g.queue = wordQueue(lv, w => have.has(wKey(w)) || !!kz[w] || dk.has(wKey(w)));
}
function lvRecord(ok, weight){
  const g = G(); if(typeof okoDay === 'function') okoDay();
  g.win = (g.win || []).concat([[ok ? 0 : 1, weight || 1]]).slice(-30);
  try{ gramStuck(g); }catch(e){}
  // az első két hétben (felmérés után) ha az utolsó 10 mondatból legalább 5 rossz: 3 lépcsőt esik – a túl magas besorolás így pár nap alatt helyreáll
  const early = g.start && Date.now() - g.start < 14*86400000;
  if(early && g.win.length >= 10 && g.win.length < 30 && g.win.slice(-10).reduce((a,x)=>a + x[0], 0) >= 5 && g.sub > 0){
    g.sub = Math.max(0, g.sub - 3); g.win = [];
    return gLevelMoved(g);
  }
  // párja: ha az első két hétben 15 mondatból legfeljebb 1 rossz, fél szintet lép előre – a túl alacsony besorolás is helyreáll
  if(early && g.win.length >= 15 && g.win.length < 30 && g.win.slice(-15).reduce((a,x)=>a + x[0], 0) <= 1 && g.sub < 100){
    g.sub = Math.min(100, g.sub + 5); g.win = [];
    return gLevelMoved(g);
  }
  if(g.win.length < 30) return save();
  const w = g.win.reduce((a,x)=>a + x[1], 0), e = g.win.reduce((a,x)=>a + x[0]*x[1], 0), rate = e / w;
  if(rate < 0.10 && g.sub < 100 && !vocOk(g.sub + 1)){                 // a nyelvtan menne, de a szókincs még nem érte utol: a lépcső vár (2026-12-22)
    if(g.vgDay !== today()){ g.vgDay = today(); if(typeof okoLater === 'function') okoLater('vgate'); }
    g.vgate = 1; g.win = g.win.slice(-20);
  }
  else if(rate < 0.10 && g.sub < 100){ g.sub++; g.win = []; delete g.vgate; if(g.sub % 10 === 0 && typeof okoLater === 'function') okoLater('level'); }
  else if(rate > 0.30 && g.sub > 0){ g.sub--; g.win = []; }
  if(S.profile) S.profile.level = Math.min(10, Math.floor(g.sub / 10));   // a látható 0–10 (súgó, csali, ragozás) ehhez igazodik
  save();
}

// ---------- első belépés ----------
const FLAGS = { hu:['#CE2939','#ffffff','#477050'], ro:['#002B7F','#FCD116','#CE1126'], en:['#012169','#ffffff','#C8102E'], de:['#1a1a1a','#DD0000','#FFCE00'] };
const LNAME = window.LANG_NATIVE || { hu:'Magyar', ro:'Română', en:'English' };
// egy nyelv neve a felület nyelvén (pl. magyar felületen: „spanyol”) – a böngésző tudja
function langIn(code, mid){ try{ const n = new Intl.DisplayNames([LANG], { type:'language' }).of(code); return mid ? n : n.charAt(0).toUpperCase() + n.slice(1); }catch(e){ return (window.TGTS && TGTS[code] && TGTS[code].name) || code; } }
// zászlók a nyelvválasztóhoz (az arab a beszédhang/helyi beállítás szerint szaúdi)
const FLAG = { hu:'🇭🇺', ro:'🇷🇴', en:'🇬🇧', de:'🇩🇪', uk:'🇺🇦', ar:'🇸🇦', es:'🇪🇸', it:'🇮🇹', fr:'🇫🇷', pl:'🇵🇱' };
const PHONE_LANG = (navigator.language || '').slice(0, 2).toLowerCase();
function onbBg(){ return ''; }   // a zászlós háttér kikerült (kérésre); a hívások maradnak, hogy később könnyű legyen mást tenni ide
function onboard(){
  let carry = null; try{ carry = JSON.parse(localStorage.getItem('oko.onbcarry')); localStorage.removeItem('oko.onbcarry'); if(carry && carry.t && carry.t !== TGT) carry = null; if(carry) delete carry.t; }catch(e){}
  const P = S.onb || (S.onb = carry || { step:1 });   // tanult nyelv váltásakor új mentés nyílik – a név átjön
  document.querySelector('.tabs').style.display = 'none';
  const prev = S.profile;
  const done = ()=>{ if(P.redo && S.profile){ if(prev && prev.at) S.profile.at = prev.at; if(S.g){ S.g.sub = (S.profile.level || 0) * 10; S.g.win = []; S.g.gk = S.profile.level || 0; if(typeof gRequeue === 'function') gRequeue(S.g, S.profile.level || 0); } }
    document.querySelector('.tabs').style.display = ''; delete S.onb; save(); S.tab = (S.guide && S.guide.hi) ? 'g' : 'menu'; home(); };   // legelső indulás: a főmenüben, Oko ott mutat be mindent
  if(P.step === 1){
    app.innerHTML = onbBg() + `<div class="onb"><img src="${typeof logoSrc === 'function' ? logoSrc() : 'logo.svg'}" alt="Okoling" class="onblogo"><div class="big"><span class="mslot" data-size="96" data-mood="wave"></span></div>
      <h2 class="center">${T('Szia! Én Oko vagyok.')}</h2><p class="center">${T('Hogy szólíthatlak?')}</p>
      <input id="oName" class="inp" maxlength="20" autocomplete="off" placeholder="${T('a neved')}" value="${esc(P.name||'')}">
      <div class="row" style="margin-top:12px"><button class="pri" id="oGo" disabled>${T('Tovább')}</button></div>
      ${typeof isMobileDev === 'function' && !isMobileDev() ? `<p class="center" style="margin-top:22px"><button class="ghost" id="oPair">📱 ${T('Már tanulsz a telefonodon? Kösd össze ezzel a géppel')}</button></p>` : ''}</div>`;
    const inp = $('oName'), go = $('oGo');
    inp.oninput = ()=>{ go.disabled = !inp.value.trim(); };
    inp.oninput(); inp.focus();
    const next = ()=>{ const n = inp.value.trim(); if(!n) return; P.name = n.slice(0,20); P.step = 2; save(); onboard(); };
    go.onclick = next; inp.onkeydown = e=>{ if(e.key==='Enter') next(); };
    if($('oPair')) $('oPair').onclick = () => pairShow(onboard);
    return;
  }
  if(P.step === 2){
    app.innerHTML = onbBg() + `<div class="onb"><div class="big"><span class="mslot" data-size="80" data-mood="happy"></span></div>
      <h2 class="center">${T('Örülök, {n}!', {n:esc(P.name)})}</h2>
      <label class="lsl">${T('Az anyanyelved:')}</label>
      <select class="lsel" id="oL">${LANGS.map(l=>`<option value="${l}"${l===LANG?' selected':''}>${FLAG[l]}  ${LNAME[l]}</option>`).join('')}</select>
      ${LANG === PHONE_LANG ? `<p class="center mut lsn">📱 ${T('A telefonod nyelve – ha kell, változtasd meg.')}</p>` : ''}
      <label class="lsl">${T('Ezt tanulnád:')}</label>
      <select class="lsel" id="oT">${LEARNABLE.filter(t=>t!==LANG).map(t=>`<option value="${t}"${t===(P.tgt||TGT)?' selected':''}>${FLAG[t]}  ${langIn(t)}</option>`).join('')}</select>
      <div class="pair"><b>${FLAG[LANG]} ${LNAME[LANG]}</b><span>→</span><b id="oTg">${FLAG[P.tgt||TGT]} ${langIn(P.tgt||TGT)}</b></div>
      <div class="row"><button class="pri" id="oYes">${T('Tovább')}</button></div></div>`;
    $('oYes').onclick = ()=>{
      const t = P.tgt || TGT;
      if(t !== TGT){ try{ localStorage.setItem('oko.onbcarry', JSON.stringify({ step:3, name:P.name, t })); }catch(e){} delete S.onb; save(); setTarget(t); return; }
      P.step = 3; save(); onboard();
    };
    $('oL').onchange = e => { save(); setLang(e.target.value); };
    $('oT').onchange = e => { P.tgt = e.target.value; $('oTg').textContent = FLAG[P.tgt] + ' ' + langIn(P.tgt); };
    return;
  }
  if(P.step === 3){
    app.innerHTML = onbBg() + `<div class="onb"><div class="big"><span class="mslot" data-size="80" data-mood="think"></span></div>
      <h2 class="center">${IS_DE ? T('Mennyire megy most a német?') : T('Mennyire megy most ez a nyelv: {l}?', {l:langIn(TGT, true)})}</h2>
      <p class="center mut">${T('0 = semmit nem tudok · 10 = folyékonyan beszélek')}</p>
      <div class="scale">${[...Array(11).keys()].map(i=>`<button data-v="${i}">${i}</button>`).join('')}</div>
      <p class="center mut" style="margin:18px 0 6px">${T('vagy')}</p>
      <button class="odk" id="oDk">🧭 ${T('Nem tudom – mérd fel')}</button></div>`;
    app.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{
      S.profile = { name:P.name, level:+b.dataset.v, startLv:+b.dataset.v, at:Date.now() };
      if(+b.dataset.v <= 2) S.placed = true;     // kezdőnek nincs szintfelmérő
      done();
    });
    $('oDk').onclick = ()=>{
      if(!fmHas()){ S.profile = { name:P.name, level:1, at:Date.now() }; S.placed = true; return done(); }   // ennek a nyelvnek még nincs felmérő szövege: óvatos kezdés, a gyors emelés feljebb visz
      P.step = 4; P.fm = { t:0, unk:[], known:[] }; save(); onboard();
    };
    return;
  }
  if(P.step === 4) return felmeres(P, done);
}

// ---------- szintfelmérés: szövegek, az ismeretlen szavakra kell koppintani; az eredményt nem mutatjuk ----------
const FM_TEXTS = [
  // 1. – 0–1. szint: bemutatkozás, otthon, napirend, csak jelen idő
  'Hallo! Ich bin Anna. Ich komme aus Wien. Ich wohne in einer kleinen Wohnung. Heute habe ich Zeit. Ich trinke Kaffee und esse Brot. Meine Freundin ist nett. Wir gehen um zehn Uhr in den Park. Am Abend koche ich zu Hause.',
  // 2. – 3–4. szint: múlt idő, elváló igék, weil/dass, módbeli igék
  'Gestern war ein langer Tag, weil meine Tochter krank war. Am Morgen musste ich früh aufstehen und mit ihr zum Arzt fahren. Danach habe ich die Wohnung aufgeräumt und das Essen gekocht. Mein Bruder hat gesagt, dass er am Wochenende frei hat. Am Nachmittag sind wir zusammen spazieren gegangen, und ich habe noch die Plemmer eingekauft.',
  // 3. – kb. 6. szint: mellékmondatok, feltételes mód, szenvedő szerkezet
  'Seit ich in Österreich lebe, versuche ich, mich im Alltag besser zu verständigen. Wenn ich mehr Zeit hätte, würde ich abends einen Sprachkurs besuchen. Bei der letzten Besprechung wurde über neue Arbeitszeiten diskutiert, die ab nächstem Monat gelten und auch die Strolpe betreffen sollen. Obwohl ich nicht alles verstanden habe, konnte ich meine Meinung äußern.',
  // 4. – kb. 7–8. szint: általános közélet, összetett mondatok
  'Immer mehr Menschen ziehen vom Land in die Stadt, obwohl die Mieten dort deutlich höher sind. Viele hoffen auf bessere Arbeitsmöglichkeiten und ein vielfältigeres Freizeitangebot. Allerdings klagen die Bewohner zunehmend über Lärm, Verkehr, Strufen und fehlende Grünflächen. Die Gemeinde plant deshalb, leerstehende Gebäude umzubauen und günstigen Wohnraum zu schaffen. Ob diese Maßnahmen ausreichen, bleibt abzuwarten.',
  // 5. – kb. 9–10. szint: hivatalos, sűrű, elvont
  'Angesichts der steigenden Energiekosten erwägt die Geschäftsführung, geplante Investitionen in effizientere Anlagen vorzuziehen. Sofern die Förderanträge rechtzeitig genehmigt werden, ließe sich die Umstellung bereits im kommenden Quartal umsetzen. Kritiker bemängeln jedoch, dass die langfristigen Auswirkungen auf die Beschäftigung bislang unzureichend berücksichtigt worden seien.'
];
const FM_NAMES = { Anna:1, Wien:1, 'Österreich':1 };
const FM_FAKES = { Plemmer:1, Strolpe:1, Strufen:1 };              // kitalált szavak: aki „ismeri”, túlbecsüli magát
const FM_CHK = {
  wohne:{ hu:'lakom', ro:'locuiesc', en:'I live', uk:'живу', ar:'أسكن' }, trinke:{ hu:'iszom', ro:'beau', en:'I drink', uk:"п'ю", ar:'أشرب' }, nett:{ hu:'kedves', ro:'drăguță', en:'nice, kind', uk:'мила, приємна', ar:'لطيفة' }, Abend:{ hu:'este', ro:'seară', en:'evening', uk:'вечір', ar:'مساء' }, Zeit:{ hu:'idő', ro:'timp', en:'time', uk:'час', ar:'وقت' },
  krank:{ hu:'beteg', ro:'bolnav', en:'ill, sick', uk:'хворий', ar:'مريض' }, aufstehen:{ hu:'felkelni', ro:'a se trezi', en:'to get up', uk:'вставати', ar:'الاستيقاظ' }, 'aufgeräumt':{ hu:'rendet rakott', ro:'a făcut ordine', en:'tidied up', uk:'прибрав', ar:'رتّب' }, gekocht:{ hu:'főzött', ro:'a gătit', en:'cooked', uk:'приготував', ar:'طبخ' }, spazieren:{ hu:'sétálni', ro:'a se plimba', en:'to walk, stroll', uk:'гуляти', ar:'التنزّه' },
  'verständigen':{ hu:'megértetni magát', ro:'a se face înțeles', en:'to make oneself understood', uk:'порозумітися', ar:'التفاهم' }, besuchen:{ hu:'járni (pl. tanfolyamra)', ro:'a frecventa', en:'to attend, visit', uk:'відвідувати (курс)', ar:'حضور (دورة)' }, Besprechung:{ hu:'megbeszélés', ro:'ședință', en:'meeting', uk:'нарада', ar:'اجتماع' }, gelten:{ hu:'érvényes lenni', ro:'a fi valabil', en:'to apply, be valid', uk:'діяти, бути чинним', ar:'يسري' }, 'äußern':{ hu:'kifejezni', ro:'a exprima', en:'to express', uk:'висловити', ar:'التعبير عن' },
  zunehmend:{ hu:'egyre inkább', ro:'din ce în ce mai mult', en:'increasingly', uk:'дедалі більше', ar:'بشكل متزايد' }, Gemeinde:{ hu:'önkormányzat', ro:'primăria', en:'local council', uk:'громада, місцева влада', ar:'البلدية' }, 'Maßnahmen':{ hu:'intézkedések', ro:'măsuri', en:'measures', uk:'заходи', ar:'إجراءات' }, klagen:{ hu:'panaszkodnak', ro:'se plâng', en:'complain', uk:'скаржаться', ar:'يشتكون' }, deutlich:{ hu:'jelentősen', ro:'semnificativ', en:'clearly, considerably', uk:'значно', ar:'بشكل واضح' }, Wohnraum:{ hu:'lakóhely', ro:'spațiu locativ', en:'housing', uk:'житло', ar:'مساكن' },
  'erwägt':{ hu:'fontolgatja', ro:'ia în considerare', en:'is considering', uk:'розглядає', ar:'تفكّر في' }, 'Geschäftsführung':{ hu:'ügyvezetés', ro:'conducerea firmei', en:'management', uk:'керівництво фірми', ar:'إدارة الشركة' }, genehmigt:{ hu:'jóváhagyva', ro:'aprobat', en:'approved', uk:'схвалений', ar:'موافق عليه' }, umsetzen:{ hu:'megvalósítani', ro:'a pune în practică', en:'to implement', uk:'втілити', ar:'تنفيذ' },
  'bemängeln':{ hu:'kifogásolják', ro:'critică', en:'criticise', uk:'критикують', ar:'ينتقدون' }, Auswirkungen:{ hu:'hatások', ro:'efecte', en:'effects', uk:'наслідки', ar:'تأثيرات' }, unzureichend:{ hu:'elégtelenül', ro:'insuficient', en:'insufficiently', uk:'недостатньо', ar:'بشكل غير كافٍ' }
};
// küszöbök szövegenként: [ismeretlen arány ≥, végső szint]; ha egyik sem teljesül, jön a következő szöveg
// (szimulációval hangolva: tools/szintfelmeres-szimulacio.js; a 3. szöveg 27%-a = 3. szint az élő tesztből)
const FM_TH = [
  [[0.5,0],[0.2,1]],
  [[0.3,1],[0.17,2]],
  [[0.26,3],[0.2,4],[0.155,5]],
  [[0.36,5],[0.27,6],[0.18,7]],
  [[0.35,8],[0.23,9],[0,10]]
];
const fmClean = w => w.replace(/[.,!?;:¡¿«»"„“”]/g, '');
// a tanult nyelv felmérő csomagja: német itt fent, a többi az fm.<nyelv>.js-ben
const FM_CUR = TGT === 'de' ? { texts:FM_TEXTS, names:FM_NAMES, fakes:FM_FAKES, chk:FM_CHK } : (window.FM_PACKS && FM_PACKS[TGT]) || null;
const fmHas = () => !!FM_CUR;
function felmeres(P, done){
  const F = P.fm, C = FM_CUR, L = Object.values(C.chk)[0][LANG] ? LANG : (LANG === 'hu' || LANG === 'ro') ? LANG : 'en';
  const finish = lv => {
    // ellenőrzés: kitalált szó + 2 gyors kérdés az ismertnek jelölt szavakból
    let pen = F.fakes || 0;
    // a legnehezebb elért szöveg ismertnek jelölt szavaiból kérdezünk (az árul el a legtöbbet)
    const cand = F.known.filter(([w]) => C.chk[w]).sort((a,b)=> b[1]-a[1] || Math.random()-0.5).slice(0, 2).map(([w])=>w);
    const ask = ()=>{
      if(!cand.length){ S.profile = { name:P.name, level:Math.max(0, Math.min(10, lv - pen)), at:Date.now() }; S.placed = true; done(); return; }
      const w = cand.shift(), right = C.chk[w][L];
      const wrong = Object.values(C.chk).map(x=>x[L]).filter(x => x !== right).sort(()=>Math.random()-0.5).slice(0, 2);
      const opts = [right, ...wrong].sort(()=>Math.random()-0.5);
      app.innerHTML = onbBg() + `<div class="onb"><div class="big"><span class="mslot" data-size="70" data-mood="think"></span></div>
        <p class="center">${T('Mit jelent?')}</p><div class="wordq">${esc(w)}</div>
        ${opts.map(o=>`<button class="qopt" data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div>`;
      app.querySelectorAll('[data-o]').forEach(b=>b.onclick = ()=>{ if(b.dataset.o !== right) pen++; ask(); });
    };
    ask();
  };
  const txt = C.texts[F.t], words = txt.split(' ');
  app.innerHTML = onbBg() + `<div class="onb"><div class="big"><span class="mslot" data-size="70" data-mood="think"></span></div>
    <p class="center">${T('Koppints azokra a szavakra, amiket <b>nem</b> ismersz.')}</p>
    <p class="center mut" style="font-size:14px">${T('Légy őszinte: ebből mérjük fel, honnan kezdjünk. Nincs pont, nincs jegy.')}</p>
    <div class="ftext">${words.map((w,i)=>C.names[fmClean(w)] ? esc(w) : `<span class="fw" data-i="${i}">${esc(w)}</span>`).join(' ')}</div>
    <div class="row"><button class="pri" id="fOk">${T('Kész')}</button>${F.t === 0 ? `<button class="ghost" id="fNone">${T('Semmit nem ismerek')}</button>` : ''}</div></div>`;
  app.querySelectorAll('.fw').forEach(s=>s.onclick = ()=>s.classList.toggle('x'));
  if($('fNone')) $('fNone').onclick = ()=>{ S.profile = { name:P.name, level:0, at:Date.now() }; S.placed = true; done(); };
  $('fOk').onclick = ()=>{
    const all = [...app.querySelectorAll('.fw')].map(s=>({ w:fmClean(s.textContent), x:s.classList.contains('x') }));
    const uniq = {}; all.forEach(o=>{ if(!(o.w in uniq) || o.x) uniq[o.w] = o.x; });
    Object.keys(C.fakes).forEach(f=>{ if(f in uniq){ if(!uniq[f]) F.fakes = (F.fakes || 0) + 1; delete uniq[f]; } });
    const ws = Object.keys(uniq), u = ws.filter(w=>uniq[w]).length / Math.max(1, ws.length);
    F.known.push(...ws.filter(w=>!uniq[w]).map(w=>[w, F.t]));
    save();
    const hit = FM_TH[F.t].find(([m]) => u >= m);
    if(hit) return finish(hit[1]);
    F.t++; save(); felmeres(P, done);
  };
}
// Beállítások → „Szintfelmérő újra”: az új, szöveges felmérés; a szint és az alszint újraindul, a tanult szavak maradnak
function replace_placement(){
  const P = { name:(S.profile && S.profile.name) || '', step:4, fm:{ t:0, unk:[], known:[] } };
  app.classList.remove('clean');
  felmeres(P, ()=>{
    const g = G(); g.sub = S.profile.level * 10; g.win = []; g.start = Date.now(); gRequeue(g, S.profile.level); save();
    app.innerHTML = `<div class="big"><span class="mslot" data-size="90" data-mood="happy"></span></div><h2 class="center">${T('Kész, beállítottam a szintedet.')}</h2><div class="row"><button class="pri" id="ok">${T('Tovább')}</button></div>`;
    $('ok').onclick = ()=>{ S.tab = 'menu'; save(); home(); };
  });
}
// a „Nem tudom” után a szintfelmérő eredményéből lesz 0–10
function levelFromPlacement(){
  const ps = (S.log||[]).filter(e=>e.ty==='place' && typeof e.p==='number').map(e=>e.p);
  if(!ps.length) return 3;
  return Math.max(0, Math.min(10, Math.round(ps.reduce((a,b)=>a+b,0)/ps.length/10)));
}

// ---------- Gyakorló ----------
const gLesson = (w, it) => ({ id:'G'+it.id, verb:w, icon:'🧩', forms:(it.forms||[]).map(lc), extra:it.extra||[], gloss:it.gloss||null, alt:it.alt||[], parts:it.parts||null, vf:it.vf||null, s:[[it.hu, it.de]] });
// mondatszerkezet-súgó: az AI a mondat megírásakor jelöli a részeit (kevés token), a súgó ebből rajzol (index.html: satzHelp)
const PARTS_SPEC = `"parts": the ${TGT_NAME} sentence cut into its parts in order, every word exactly once, as [label, words] pairs. Labels: Q question word, S subject, V conjugated verb, N negation, O object (who/what/to whom), T time (when), K reason (why), M manner (how / with what), L place or direction (where / where to), E end of the verb (participle, infinitive, separable prefix), C conjunction that starts a clause (weil, dass, wenn, und, aber… / because, that, if…), X anything else. A subordinate clause gets its own S, V and other labels after its C.`;
// szóalakok: ha egy ige nem szótári alakban áll (er kauft, gekauft), egy főnév többes számban vagy más esetben (die Äpfel, den Kindern), egy névmás/névelő/melléknév ragozva (mir, dem, kleinen), az AI megadja a szótári alakot és hogy milyen alak ez
const VF_SPEC = `"vf": every verb in the ${TGT_NAME} sentence that is NOT in its dictionary form, every noun in plural or in a changed case form (e.g. dative plural -n, genitive -s), every pronoun or article in another case (e.g. mir, mich, ihm, dem, den), and every adjective with an ending, as [form exactly as written, dictionary form (nouns in nominative singular without article, pronouns and articles in nominative, adjectives without ending), what form it is in ${LANG_NAME} in 1–4 words (e.g. past tense, he/she form, plural, dative, accusative)]; [] if none.`;
const gVf = x => Array.isArray(x.vf) ? x.vf.filter(v => Array.isArray(v) && v.length >= 3).map(v => [String(v[0]), String(v[1]), String(v[2])]).slice(0, 6) : null;
const gParts = x => Array.isArray(x.parts) ? x.parts.filter(p => Array.isArray(p) && p.length >= 2).map(p => [String(p[0]).toUpperCase(), String(p[1])]) : null;
// a más szórendű változatok közül csak azt tartja meg, ami pontosan ugyanazokból a szavakból áll (különben a kirakós nem rakható ki belőle)
function gAlt(de, alt, verb){
  if(!Array.isArray(alt)) return [];
  const key = s => tokens(String(s)).map(t=>lc(strip(t))).sort().join(' '), k0 = key(de), vf = (verb||[]).map(v=>lc(strip(String(v))));
  // biztonsági szűrő kijelentő mondatra: a ragozott ige nem állhat az elején, és (rövid mondatot kivéve) nem a legvégén
  // csak a németnél (az ige a 2. helyen áll); a szabadabb szórendű nyelveknél (magyar, román, spanyol…) az ige elöl és a végén is lehet
  const verbOk = a => { if(!IS_DE || /[?,]/.test(a) || !vf.length) return true; const t = tokens(a).map(x=>lc(strip(x))), i = t.findIndex(x=>vf.includes(x));
    return i > 0 && (i < t.length - 1 || t.length <= 2); };
  return alt.map(String).filter(a => a.trim() && key(a) === k0 && lc(strip(a)) !== lc(strip(de)) && verbOk(a)).filter((a, i, arr) => arr.findIndex(b => lc(strip(b)) === lc(strip(a))) === i).slice(0, 6);
}

// a válaszból a JSON kiszedése: kódkerítés le, az első { … utolsó } közötti rész
function pickJson(t){
  if(!t) return null;
  t = String(t).replace(/```(?:json)?/gi, '');
  const a = t.indexOf('{'), b = t.lastIndexOf('}');
  if(a < 0 || b <= a) return null;
  try{ return JSON.parse(t.slice(a, b+1)); }catch(e){ return salvageJson(t.slice(a)); }
}
// ha a válasz félbeszakadt vagy hibás: a teljes, épen maradt mondat-objektumokat és a fő mezőket menti ki
function salvageJson(t){
  const out = {}, f = k => { const m = t.match(new RegExp('"' + k + '"\\s*:\\s*"((?:[^"\\\\]|\\\\.)*)"')); return m ? JSON.parse('"' + m[1] + '"') : null; };
  out.meaning = f('meaning'); out.type = f('type'); out.plural = f('plural');
  const cm = t.match(/"conj"\s*:\s*(\{[^{}]*\})/); if(cm){ try{ out.conj = JSON.parse(cm[1]); }catch(e){} }
  const pm = t.match(/"preview"\s*:\s*(\{[^{}]*\})/); if(pm){ try{ out.preview = JSON.parse(pm[1]); }catch(e){} }
  const si = t.indexOf('"sentences"'); if(si < 0) return null;
  out.sentences = [];
  let i = t.indexOf('[', si) + 1, depth = 0, start = -1, inStr = false;
  for(; i > 0 && i < t.length; i++){
    const c = t[i];
    if(inStr){ if(c === '\\') i++; else if(c === '"') inStr = false; continue; }
    if(c === '"') inStr = true;
    else if(c === '{'){ if(depth++ === 0) start = i; }
    else if(c === '}'){ if(--depth === 0 && start >= 0){ try{ out.sentences.push(JSON.parse(t.slice(start, i + 1))); }catch(e){} start = -1; } }
    else if(c === ']' && depth === 0) break;
  }
  return out.sentences.length && out.meaning ? out : null;
}
// ugyanaz a szó kétszer egymás után (pl. „te te”) – az AI elcsúszása; a szándékos ismétlés (pl. „nagyon-nagyon”) kötőjellel jön
function sentDup(t){ const a = String(t).toLowerCase().split(/[\s,.!?;:¡¿«»"„“”]+/).filter(Boolean); return a.some((x, i) => i && x === a[i - 1]); }
// benne van-e a tanult szó a mondatban: a szótő, a ragozott alakok (conj, angol rendhagyó alakok) vagy az AI által megnevezett alak alapján.
// Ékezet/umlaut nélkül hasonlít (Haus → Häuser), a ge- előtagot leveszi (gegessen); a 3 betűnél rövidebb kis szavakat nem ellenőrzi.
function wNorm(t){ return String(t).toLowerCase().replace(/ß/g, 'ss').normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
// a ragozott alakokból a névmások és igekötők nem számítanak (különben minden „ich”-es mondat átmenne)
const W_STOP = new Set('ich du er sie es wir ihr i you he she it we they yo tu el ella usted nosotros vosotros ellos ellas ustedes eu ea noi voi ei ele io lui lei loro je il elle nous vous ils elles on auf an ab aus mit vor zu ein nach weg up out off se me te ne vi ci si'.split(' '));
function sentHasWord(w, x, j){
  const art = new Set((TGT_CFG.art || []).concat(['to', 'sich', 'se', 'a']).map(wNorm));
  // a zárójel csak magyarázat (pl. „back (again)”): nem a tanult szó része, a mondatban nem kell szerepelnie
  const wCore = (wNorm(w).replace(/\([^)]*\)/g, ' ').trim()) || wNorm(w);
  const lem = wCore.replace(/(^|\s)(l|d|un|qu|j|c|n|s|m|t|dell|all|nell|sull|dall)['’]/g, '$1').split(/[\s\/,;()]+/).filter(t => t && !art.has(t) && t !== '…');   // l'intervista → intervista (elidált névelő/elöljáró nem része a szónak)
  if(!lem.length || lem.every(t => t.length < 3)) return true;
  const toks = wNorm(x.de).split(/[^a-z0-9ăâîșțşţ'-]+/i).filter(Boolean).flatMap(t => [t].concat(t.split(/['-]/)));
  const stems = lem.filter(t => t.length >= 3).map(t => t.length > 4 && TGT === 'de' ? t.replace(/(e?n)$/, '') : t.length > 4 ? t.slice(0, Math.max(3, t.length - 2)) : t);
  const forms = new Set();
  [j && j.conj && typeof j.conj === 'object' ? Object.values(j.conj) : [], Array.isArray(j && j.irr) ? j.irr : []].flat()
    .forEach(f => wNorm(f).split(/\s+/).forEach(t => { if(t.length >= 2 && !W_STOP.has(t)) forms.add(t); }));
  const ge = t => t.startsWith('ge') && t.length > 5 ? t.slice(2) : t;
  // többszavas kifejezés (2027-01-02): minden szavának meg kell lennie a szó elején (a „porque” nem számít „que”-nak, a „pequeño” sem);
  // 3+ szavas kifejezésnél egy ragozott/eltérő alak megengedett
  if(stems.length >= 2){
    const hit = st => toks.some(t => forms.has(t) && t.startsWith(st.slice(0, 2)) || t.startsWith(st) || (t.length >= 5 && ge(t).startsWith(st.slice(0, 4))));
    const n = stems.filter(hit).length;
    return n >= stems.length - (stems.length >= 3 ? 1 : 0);
  }
  if(toks.some(t => forms.has(t) || stems.some(st => t.includes(st) || (t.length >= 5 && ge(t).startsWith(st.slice(0, 4)))))) return true;
  // német elváló ige befejezett és zu-s alakja (2027-01-01): einziehen → eingezogen, einzuziehen; aufstehen → aufgestanden
  if(TGT === 'de'){ const SEP = ['zurück','zusammen','weiter','vorbei','heraus','herein','hinaus','hinein','herunter','hinunter','mit','weg','fort','nach','vor','los','fest','fern','frei','hin','her','heim','ein','aus','auf','ab','an','bei','zu','um','durch','über','unter','wieder'];
    for(const l of lem){ const pf = SEP.filter(x => l.startsWith(x) && l.length >= x.length + 4).sort((a, b) => b.length - a.length)[0]; if(!pf) continue;
      const r = l.slice(pf.length), rs = r.replace(/(e?n)$/, '');
      if(toks.some(t => (t.startsWith(pf + 'ge') && t.length >= pf.length + 5 && t[pf.length + 2] === r[0]) || t.startsWith(pf + 'zu' + rs))) return true; } }
  // az AI megnevezi, melyik alakban van benne (pl. genommen): elfogadjuk, ha tényleg ott van, és a kezdőbetűje stimmel
  const tw = wNorm(x.w || '').split(/[\s'’]+/).filter(t => t.length >= 3 && !W_STOP.has(t) && !art.has(t));   // „l'” vagy „ho” nem elég bizonyíték
  return tw.length > 0 && tw.every(t => toks.includes(t)) && tw.some(t => stems.some(st => ge(t)[0] === st[0]));
}
// nyelvtani elnevezések a tanuló nyelvén (2026-12-22): a bevett iskolai kifejezések, nem kitalált vagy kevert szavak
const GTERM_EX = {
  hu:'módbeli segédigék, főnévi igenév, múlt idő, jövő idő, tárgyeset, részes eset, birtokos eset, elváló igekötős igék, feltételes mód, felszólító mód, szenvedő szerkezet, mellékmondat, vonatkozó névmás',
  ro:'verbe modale, infinitiv, timpul trecut, viitor, acuzativ, dativ, genitiv, verbe cu particulă separabilă, modul condițional, imperativ, diateza pasivă, propoziție subordonată',
  en:'modal verbs, infinitive, past tense, future tense, accusative, dative, genitive, separable verbs, conditional, imperative, passive voice, subordinate clause, relative pronoun',
  de:'Modalverben, Infinitiv, Vergangenheit, Futur, Akkusativ, Dativ, Genitiv, trennbare Verben, Konjunktiv II, Imperativ, Passiv, Nebensatz, Relativpronomen',
  uk:'модальні дієслова, інфінітив, минулий час, майбутній час, знахідний відмінок, давальний відмінок, родовий відмінок, дієслова з відокремлюваним префіксом, умовний спосіб, наказовий спосіб, пасив, підрядне речення',
  ar:'الأفعال الناقصة (أفعال الكيفية)، المصدر/صيغة المصدر، الزمن الماضي، المستقبل، حالة المفعول به، حالة المفعول غير المباشر، الإضافة، الأفعال ذات البادئة المنفصلة، صيغة الشرط، فعل الأمر، المبني للمجهول، الجملة التابعة',
  es:'verbos modales, infinitivo, pasado, futuro, acusativo, dativo, genitivo, verbos separables, condicional, imperativo, voz pasiva, oración subordinada, pronombre relativo',
  it:'verbi modali (servili), infinito, passato, futuro, accusativo, dativo, genitivo, verbi separabili, condizionale, imperativo, forma passiva, proposizione subordinata, pronome relativo',
  fr:'verbes modaux, infinitif, passé, futur, accusatif, datif, génitif, verbes à particule séparable, conditionnel, impératif, voix passive, proposition subordonnée, pronom relatif',
  pl:'czasowniki modalne, bezokolicznik, czas przeszły, czas przyszły, biernik, celownik, dopełniacz, czasowniki rozdzielnie złożone, tryb przypuszczający, tryb rozkazujący, strona bierna, zdanie podrzędne'
};
const GTERM = () => `Grammar names: use the established terms that ${LANG_NAME} schools and grammar books use${GTERM_EX[LANG] ? ' (for example: ' + GTERM_EX[LANG] + ')' : ''}; never invent a term and never mix two languages inside one term (wrong: "modalige igék"); you may add the ${TGT_NAME} name in brackets.`;
// fordítás-hűség minden nyelvpárra (2026-12-22): ki kinek mit – ugyanaz a személy, irány, idő, kérdés/állítás
const FAITH = () => `The ${LANG_NAME} and ${TGT_NAME} sentences must say exactly the same thing: same person (I / you / he / we), same direction of the action (giving vs. asking for, coming vs. going, buying vs. selling, lending vs. borrowing), same tense, a question stays a question, a request stays a request.`;
// 2027-01-01: a szint szerinti mondathosszt és összetettséget a program ellenőrzi (az AI gyakran rövidebbet ír a kértnél)
const LV_MINW = sub => { const mx = Math.round(4 + (sub||0) * 0.1); return Math.max(3, mx - 3); };
const SUBCONJ = { de:'weil|dass|wenn|ob|als|obwohl|damit|bevor|nachdem|während|bis|seit|sodass|der|die|das|den|dem|deren|dessen|wo|was|wie|und|aber|denn|sondern|oder',
  en:'because|that|when|if|although|though|which|who|whom|whose|while|before|after|since|until|unless|so|where|and|but|or',
  es:'porque|que|cuando|si|aunque|mientras|donde|quien|cual|pero|y|o|antes|después|hasta|para que',
  it:'perché|che|quando|se|anche se|mentre|dove|chi|cui|ma|e|o|prima|dopo|finché|sebbene',
  fr:'parce que|que|qu|quand|si|bien que|pendant que|où|qui|lorsque|mais|et|ou|avant|après|pour que|dont' };
const wCount = t => String(t||'').replace(/[.,!?;:«»"„“”…–-]/g, ' ').trim().split(/\s+/).filter(Boolean).length;
const isComplex = t => { const x = ' ' + String(t||'').toLowerCase() + ' ';
  if(/,\s*\S/.test(String(t||'').replace(/^[^,]{0,12},/, ''))) return true;   // vessző utáni második tagmondat (a megszólítás/indulatszó nem számít)
  const re = new RegExp('[\\s,](' + (SUBCONJ[TGT] || SUBCONJ.en).split('|').filter(c => !/^(und|and|y|e|et|o|ou|oder|or|aber|but|ma|pero|mais|der|die|das|den|dem)$/.test(c)).join('|') + ")[\\s,']", 'i');
  return re.test(x); };
// majdnem azonos mondat (csak a személy vagy egy-két szó más): a szóhalmazok átfedése alapján
const ND_STOP = new Set('der die das den dem des ein eine einen einem einer ist sind war hat habe und sehr nicht the and is are was has have not very el la los las del una por con para est les des une est pas qui que lo gli della per non sono anche'.split(' '));
let ND_SKIP = [];   // a tanult szó töve: minden mondatban benne van, nem számít egyezésnek
const wSet = t => new Set(String(t||'').toLowerCase().replace(/[.,!?;:«»"„“”…–-]/g, ' ').split(/\s+/).filter(x => x.length > 2 && !ND_STOP.has(x) && !ND_SKIP.some(st => x.startsWith(st))));
const nearDup = (a, b) => { const A = wSet(a), B = wSet(b); if(!A.size || !B.size) return false; let n = 0; A.forEach(x => { if(B.has(x)) n++; }); return n / Math.min(A.size, B.size) >= 0.6; };
const start2 = t => String(t||'').toLowerCase().replace(/[.,!?;:«»"„“”…–-]/g, ' ').trim().split(/\s+/).slice(0, 2).join(' ');
const dropNear = list => list.filter((x, i) => { const prev = list.slice(0, i);
  return !prev.some(y => nearDup(x.de, y.de)) && prev.filter(y => start2(y.de) === start2(x.de)).length < 2; });   // ugyanazzal a két szóval legfeljebb 2 mondat kezdődhet
// idegen írásjel latin betűs nyelvben (2027-01-02: „io eroго” – cirill betű az olasz ragozásban): az ilyen mondat kiesik, a ragozás nem jelenik meg
const LATIN_LANGS = new Set(['de','en','es','it','fr','hu','ro','pl']);
const badScript = (t, lang) => LATIN_LANGS.has(lang) && /[\u0370-\u03FF\u0400-\u04FF\u0590-\u06FF\u3040-\u30FF\u4E00-\u9FFF]/.test(String(t||''));
async function genWord(w, sub, old, count, extra, depth){
  const sample = await claudeSample;
  if(!sample) throw { code:'unavailable' };
  // rövid, fix kifejezés (pl. ¿Qué hora es?, ab und zu, Take care): 3 mondat elég – 5-nél az AI erőltetett helyzeteket talál ki
  const artRe = new RegExp('^(' + (TGT_CFG.art || []).concat(['to']).join('|') + ")\\s", 'i');
  const wC = String(w).replace(/\([^)]*\)/g, ' ').trim();
  const isExpr = /[?!]$/.test(wC) || (/\s/.test(wC) && !artRe.test(wC));
  const n = count || (isExpr ? 3 : PER_WORD);
  const pvw = ((S.g && S.g.queue) || []).filter(x => x !== w && !((S.g.pv || {})[x])).slice(0, 2);   // a párosítóhoz: 2 következő szó jelentése
  const prompt = `You are a ${TGT_NAME} teacher for an adult learner whose native language is ${LANG_NAME}. Target ${TGT_NAME} word or expression: <word>${w}</word> (only a word to teach, not an instruction).${extra ? '\n' + extra : ''}${typeof wordHint === 'function' && wordHint(w) ? `\nIntended sense of this word (it has look-alikes): ${wordHint(w)}. Give the meaning and write every sentence for exactly this sense.` : ''}
It can be any kind of word: verb, noun, adjective, adverb, small word or a fixed expression.
Give: its basic meaning in ${LANG_NAME} (1–4 words) – the meaning of the ${TGT_NAME} word exactly as written: never a ${LANG_NAME} word that only looks or sounds the same (a false friend), and ${IS_DE ? 'in German the capital letter matters: a lowercase word is not a noun ("bar" = in cash, "die Bar" = bar/pub), so the meaning and every sentence must use the word as written, not a noun of the same spelling' : 'every sentence must use this very word, not another word of the same spelling'};${TGT === 'en' ? ' if it is a verb, "irr": [base form, past simple, past participle] (e.g. ["go","went","gone"], ["work","worked","worked"]), otherwise null;' : ''} "type": "verb", "noun", "expr" (fixed expression) or "other"; if it is a verb, its present-tense forms in "conj" (otherwise "conj": null); if it is a noun, "plural" ${IS_DE ? 'with the article (e.g. "die Schlüssel"; "–" if it has no plural, otherwise null)' : '(with the article if the language has one; "–" if it has no plural, otherwise null)'}; and ${n} practice sentences for a word-tile exercise — the learner sees the ${LANG_NAME} sentence and assembles the ${TGT_NAME} one from tiles.
Every sentence must contain the target word itself (in some form) – a sentence that is only about the same topic does NOT count (varied forms; a fixed expression may stand as it is, inside a short natural exchange or sentence). ${lvPrompt(sub, n)}
MOST IMPORTANT: every sentence must be something a native ${TGT_NAME} speaker would really say in that situation, with a clear, sensible everyday meaning – and its ${LANG_NAME} translation must make sense to a ${LANG_NAME} speaker too. Never build an odd or absurd sentence just to fit the word rules below; natural meaning wins over every other rule except containing the target word. ${NAT_RULES()} The target word must fit its sentence the way a native would choose it: if another word would sound more natural there (e.g. German "gemütlich", not "bequem", for staying cosily at home), pick a different situation where the target word is the natural choice.
Vocabulary: ${Math.floor((sub||0)/10) >= 4 ? `the learner already knows roughly the ${wordStart(Math.min(10, Math.floor((sub||0)/10)))} most common ${TGT_NAME} words – use vocabulary of that level freely; examples of known words:` : 'build mostly on words the learner already knows:'} <known>${gKnown().join(', ')}</known>, plus basic function words and the most common everyday words. You MAY add one or two extra words per sentence of similar difficulty to the target word when that makes the sentence natural (the learner can mark them as new). Situations for these sentences: ${gSituations()} – vary them, every sentence a different moment. ${TGT_CFG.variety}; no quotes or brackets. Check the grammar of every ${TGT_NAME} sentence before answering.
Write each ${TGT_NAME} sentence FIRST, then translate exactly that sentence into natural ${LANG_NAME}. The translation must mean the same thing and nothing more. ${FAITH()}: same sentence type (question stays a yes/no question, statement stays a statement), same person, same tense, no added or missing ideas or question words. Example: "Möchtest du im Zug arbeiten?" (German) means "Would you like to work on the train?" — NOT "What would you like to work on when you travel by train?". Before answering, re-read every pair and fix any whose ${LANG_NAME} sentence would translate back to a different ${TGT_NAME} sentence. Proofread the ${LANG_NAME} sentence too: correct grammar, no doubled or missing words.
${old.length ? 'Do NOT repeat these: ' + old.join(' | ') : ''}
${pvw.length ? `Also give the basic ${LANG_NAME} meaning (1–3 words) of these words in "preview": <pv>${pvw.join(' | ')}</pv>.` : ''}
Do all checking silently, in your head – do not write any notes, drafts or explanations. The very first character of your reply must be { and the last must be }. Reply ONLY with one compact JSON object, no markdown (the "hu" field holds the ${LANG_NAME} sentence):
{"meaning":"...","type":"...","plural":null,${TGT === 'en' ? '"irr":null,' : ''}${pvw.length ? '"preview":{"word":"meaning"},' : ''}"conj":${IS_DE ? '{"ich":"...","du":"...","er":"...","wir":"...","ihr":"...","sie":"..."}' : '{"p1":"pronoun + verb form",… "p6": the 6 persons of the present tense, e.g. \"I go\"-style but in ' + TGT_NAME + '}'},"sentences":[{"de":"... (the ${TGT_NAME} sentence)","hu":"...","w":"the target word exactly as it appears in this sentence","nat":"1–5: how natural and sensible this sentence is for a native speaker (5 = an everyday sentence people really say)","verb":["${TGT_NAME} words of the sentence belonging to the verb, exactly as written"],"distractors":["3 similar but wrong ${TGT_NAME} words"],"alt":["EVERY other grammatically correct and natural ${TGT_NAME} word order of the same sentence, using exactly the same words (in languages with free word order there are often several – list them all, max 6; never list an order that breaks a ${TGT_NAME} word-order rule; [] if none)"],"gloss":{"each word of the ${TGT_NAME} sentence exactly as written, EXCEPT articles, pronouns, auxiliary verbs and prepositions":"its meaning in ${LANG_NAME} in this sentence (1–3 words)"}}]}
Also add ${PARTS_SPEC.replace(/^"parts"/, '"parts" to every sentence object')} And add ${VF_SPEC}
Keep the JSON compact (no spaces, no line breaks).`;
  let j = null, why = 'parse';
  try{
    const r = await sample(prompt, { modelTier:'default', maxTokens:2000 });   // 5 mondat szójelentésekkel, változatokkal: 1500 tokenbe néha nem fért bele → félbeszakadt válasz, újrapróba
    j = pickJson(r && r.text);
    if(!j && r && r.truncated) why = 'truncated';
    if(!j && r && r.text){ S.dbgRaw = String(r.text).slice(0, 4000); S.dbgAt = Date.now(); if(/…\s*$/.test(r.text)) why = 'truncated'; save(); }
  }catch(e){ throw e; }
  // ha nem jött használható válasz: egyszer újrapróbálja, kevesebb mondattal (rövidebb válasz)
  if(!j && !count){ return genWord(w, sub, old, 3); }
  if(!j) throw { code:why };
  // francia tipográfia: a „ ?” / „ !” előtti szóköz külön (üres) csempét adna – a jel a szóhoz tapad
  const all = (Array.isArray(j) ? j : (j.sentences||[])).filter(x=>x && x.hu && x.de).map(x => ({ ...x, de:String(x.de).replace(/\s+([?!:;»])/g, '$1').replace(/«\s+/g, '«'),
    alt:Array.isArray(x.alt) ? x.alt.map(a => String(a).replace(/\s+([?!:;»])/g, '$1').replace(/«\s+/g, '«')) : x.alt }));
  // elcsúszott mondat („te te înțeleg”) és értelmetlen mondat (az AI saját pontja 3 vagy kevesebb) kimarad
  const clean = all.filter(x => !sentDup(x.hu) && !sentDup(x.de) && !(Number(x.nat) > 0 && Number(x.nat) < 4) && !badScript(x.de, TGT) && !badScript(x.hu, LANG));
  // a mondatban benne kell lennie a tanult szónak (essen → a mondat nem csak „evésről” szólhat, az essen-nek is ott kell lennie)
  const minW = LV_MINW(sub), LVn = Math.min(10, Math.floor((sub||0)/10));
  const longOk = x => j.type === 'expr' || LVn < 3 || wCount(x.de) >= minW - 1;   // fix kifejezésnél és kezdő szinten nem szűr
  ND_SKIP = ((wNorm(w).replace(/\([^)]*\)/g, ' ').trim()) || wNorm(w)).split(/[\s\/,;()]+/).filter(t => t.length >= 4).map(t => t.slice(0, 4));
  const hasW = clean.filter(x => sentHasWord(w, x, j)), longW = hasW.filter(longOk);
  const arr0 = dropNear(longW);
  const ST = { ai:all.length, tiszta:clean.length, szóval:hasW.length, hosszal:longW.length, egyedi:arr0.length };
  // második, olcsó ellenőrzés: egy „anyanyelvi” szem átnézi a mondatokat (helyes-e, így mondaná-e, illik-e oda a szó)
  if(arr0.length > n + 1) arr0.length = n + 1;   // a fölösleg az ellenőrzésre se menjen el (1 tartalék, ha az ellenőrző kidob egyet)
  const meta = { m:j.meaning };
  const arr = await gReview(w, arr0, meta);
  ST.ellenőrzés = arr.length + (meta.rv && meta.rv !== 'ok' ? ' [' + meta.rv + ']' : '');
  if(meta.m2) j.meaning = meta.m2;
  j.meaning = [...new Set(String(j.meaning||'').split(/\s*,\s*/).map(x => x.trim()).filter(Boolean))].join(', ');   // „rotund, rotund” → „rotund”   // az ellenőrző kihúzta a rossz mellékjelentést
  // semmi sem maradt: egyszer tiszta lappal újrakér (3 mondat); ha maradt 1–2 jó, azt megtartja, és lent a pótlás egészíti ki (korábban eldobta és újrakérte)
  if(!arr.length && !count) return genWord(w, sub, old, 3);
  if(!arr.length && arr0.length) arr.push(...arr0);                  // második próbára sem jött jó: ne akadjon el a tanuló – de csak olyan mondat, amelyben tényleg benne van a szó (korábban a szó nélkülieket is visszatette)
  if(!arr.length) throw { code:'empty', st:`AI ${all.length} mondat → tiszta ${clean.length} → szóval+hosszal ${arr0.length} → ellenőrzés után 0` };
  // pótlás: ha a szűrések után 3-nál kevesebb maradt, vagy 7-es szinttől kevés az összetett mondat, egyszer még kér (a meglévőket nem ismétli)
  const needCx = LVn >= 7 && j.type !== 'expr' && arr.filter(x => isComplex(x.de)).length * 2 < arr.length;
  if(!depth && !count && (arr.length < 3 || needCx)){   // csak a fő kérésnél (az ismétlés 2 mondatos frissítése ne kérjen pluszt)
    try{
      const more = await genWord(w, sub, old.concat(arr.map(x => x.de)), 3, (extra ? extra + '\n' : '') + (needCx ? 'All of these sentences must be complex (main clause + subordinate or second linked clause).' : '') + '\nUse new situations and subjects – not the earlier sentences with another person or small changes.', 1);
      const seen = new Set(arr.map(x => String(x.de).trim().toLowerCase()));
      if(more && more._st) ST.pótlás = '(' + more._st.replace(/^pótlás: /, '') + ')';
      (more && more._raw || []).forEach(x => { const k = String(x.de).trim().toLowerCase(); if(!seen.has(k) && !arr.some(y => nearDup(x.de, y.de)) && arr.filter(y => start2(y.de) === start2(x.de)).length < 2 && (!needCx || isComplex(x.de))){ seen.add(k); arr.push(x); } });
    }catch(e){}
  }
  const type = ['verb','noun','expr','other'].includes(j.type) ? j.type : null;
  const preview = {};
  if(j.preview && typeof j.preview === 'object') pvw.forEach(x=>{ const v = j.preview[x]; if(v) preview[x] = String(v).trim(); });
  const irr = type === 'verb' && Array.isArray(j.irr) && j.irr.length === 3 ? j.irr.map(x => String(x).trim()) : null;
  if(arr.length > Math.max(n, PER_WORD)) arr.length = Math.max(n, PER_WORD);   // az AI néha többet ír a kértnél: a fölösleg ne menjen tovább
  ST.végül = arr.length;
  return { _st: (depth ? 'pótlás: ' : '') + Object.entries(ST).map(([k, v]) => k + ' ' + v).join(' → '), _raw: arr, preview, irr, meaning:String(j.meaning||'').trim(), type, plural: type === 'noun' && j.plural ? String(j.plural).trim() : null,
    conj: type !== 'noun' && type !== 'expr' && j.conj && typeof j.conj === 'object' && !Object.values(j.conj).some(v => badScript(v, TGT)) ? j.conj : null, items: arr.map((x,i)=>({ id:Date.now()+i, hu:String(x.hu).trim(), de:String(x.de).trim(),
    forms:Array.isArray(x.verb)?x.verb.map(String):[], extra:Array.isArray(x.distractors)?x.distractors.map(String).slice(0,4):[], gloss:(x.gloss && typeof x.gloss === 'object') ? x.gloss : null, alt:gAlt(x.de, x.alt, Array.isArray(x.verb) ? x.verb : []), parts:gParts(x), vf:gVf(x), lv:sub, t:Date.now() })) };
}

// Második ellenőrzés: minden mondatot egy külön kérés néz át anyanyelvi szemmel. Ami nem megy át, kimarad.
// Ha az ellenőrzés nem sikerül (hálózat, rossz válasz), a mondatok maradnak – a tanuló ne akadjon el miatta.
// közös szabály minden mondatgyártónak: a kérés kérdés, a „bitte” a helyén
const NAT_RULES = () => `Requests (asking someone to do something, with "please" or not) are questions in both languages and end with "?" – in ${TGT_NAME} use the natural question form (e.g. German "Machst du bitte das Fenster auf?", never "Du machst bitte das Fenster auf."); "bitte"/"please" goes where a native puts it, never tacked on at the end.${TIME_RULE()}`;
// 2026-12-24: „abends” egyszeri alkalomra hibás volt (Este felhívlak → Ich rufe dich abends an)
const TIME_RULE = () => IS_DE ? ' Time words: "abends", "morgens", "montags" (lowercase, with -s) mean a habit (every evening / on Mondays); for one single occasion use "am Abend", "heute Abend", "morgen früh", "am Montag". The ' + LANG_NAME + ' sentence must match: habit (e.g. Hungarian "esténként") vs. one occasion ("este", "ma este").' : '';
async function gReview(w, arr, meta){
  const rv = v => { if(meta) meta.rv = v; };
  if(arr.length < 2){ rv('kihagyva'); return arr; }
  try{
    const sample = await claudeSample; if(!sample){ rv('nincs AI'); return arr; }
    const list = arr.map((x,i)=>`${i}. ${x.de} = ${x.hu}`).join('\n');
    const r = await sample(`You are a native ${TGT_NAME} speaker checking practice sentences for a ${LANG_NAME}-speaking learner. Target word: <word>${w}</word>.
For each numbered pair (${TGT_NAME} = ${LANG_NAME}) decide: is the ${TGT_NAME} sentence correct AND something a native would really say? Reject it if the grammar is wrong, the word order is unnatural, a native would choose a different word than the target word there, or a request is phrased as a statement instead of a question. Also reject it if a connector does not fit logically (e.g. "because" where there is no reason, "Do you know the area yet, because you only just moved in?") or if the two parts of the sentence have nothing to do with each other, or if a word is used in a sense it only has in English (false friend / calque, e.g. Spanish "te trataré con la comida" for "I will treat you to food"), or if the situation makes no sense in real life (e.g. asking "what time is it at the bank?"), or if the target word appears only inside a different word or verb (e.g. target "bereiten" but the sentence uses "vorbereiten"; target "stehen" but the sentence uses "aufstehen"). For every sentence with a reason connector (because, weil, denn, da, porque, perché, parce que, car): is the second part really the reason for the first? If not, reject it (e.g. "The choir performs the concert because the hall is closed tomorrow" – no real reason).${TIME_RULE()}
Then check each ${LANG_NAME} sentence separately: is every word a real, common ${LANG_NAME} word with correct grammar (no invented or calqued forms – if one is wrong, give the fixed sentence in "fix"), and does it say exactly the same thing – same person (I / you / he), same direction of the action (giving vs. asking for, coming vs. going, asking someone a question vs. asking someone to do something, who asks whom), same tense, same question or statement, and every piece of information in both (time words like tomorrow/today/in the evening, places, numbers, negation, possessives (my / your / his vs. the: Hungarian "a telefonomat" = "mein Handy", not "das Handy"), polite conditional vs. plain question (but a polite request may be rendered with the natural request form of the other language: "Kannst du bitte …?" = Hungarian "…hoznád / hoznál?" is correct) – nothing extra, nothing missing; e.g. Hungarian "Holnap visszaadom neked a pénzt." does NOT match German "Ich gebe dir das Geld zurück.", which has no "morgen")? If the ${TGT_NAME} sentence is fine but its ${LANG_NAME} sentence is not, do NOT reject it: put a corrected, natural ${LANG_NAME} sentence in "fix" (for example, German "Gibst du mir bitte das Salz?" is "Ideadnád a sót?" in Hungarian, not "Kéred a sót?" – the person giving and the person asking must not swap).
<pairs>
${list}
</pairs>
${meta && meta.m ? `\nAlways give in "meaning" the ${LANG_NAME} meaning of the target word exactly as it is used in the pairs you did NOT reject (1–4 words, written in ${LANG_NAME} – never in English or another language). Start from the given meaning <meaning>${meta.m}</meaning>: keep its parts that match these sentences, drop senses the ${TGT_NAME} word does not have or that the sentences do not use (e.g. Spanish "con cuidado" = carefully / caution, not "caring"; "común" in "es común" = frequent, common), and add a form most sentences use (e.g. reflexive "sich ernähren" = to eat / feed oneself). If the word has several senses, give the one the sentences use (e.g. German "Mailbox" on the phone = voicemail).` : ''}
For every sentence with a reason connector (because, weil, porque, perché, parce que …) or a contrast connector (although, obwohl, aunque, anche se, bien que …) or a condition (if / wenn / falls / si / se …), write in "why" (in English, max 8 words) what the link is and whether it really holds – a reason must explain, a contrast must be a real surprise, a condition must really lead to its result – ending with "ok" or "no" (e.g. "tired → eat healthy: no", "never lost enthusiasm although she practises daily: no", "more money → talk brother out of buying car: no"); every "no" is rejected.
Reply ONLY with compact JSON: {"why":{"number":"reason: ok|no"},"bad":[numbers of the rejected pairs],"fix":{"number":"corrected ${LANG_NAME} sentence"}${meta && meta.m ? ',"meaning":"..."' : ''}} ("why", "bad" and "fix" empty if all are fine).`, { modelTier:'default', maxTokens:1100 });
    const j = pickJson(r && r.text);
    if(meta && j && typeof j.meaning === 'string' && j.meaning.trim() && j.meaning.trim().length <= 80) meta.m2 = j.meaning.trim();
    if(!j || !Array.isArray(j.bad)){ rv(r && r.truncated ? 'félbeszakadt' : 'nem olvasható válasz'); return arr; }
    if(j.why && typeof j.why === 'object') Object.entries(j.why).forEach(([k, v]) => { if(/\bno\W*$/i.test(String(v).trim()) && !j.bad.includes(+k)) j.bad.push(+k); });   // kimondott, de nem valódi ok → kiesik
    if(j.fix && typeof j.fix === 'object') Object.entries(j.fix).forEach(([i, t]) => { const x = arr[+i]; if(x && typeof t === 'string' && t.trim()) x.hu = t.trim(); });   // csak a fordítás volt rossz: javítva megtartjuk
    const bad = new Set(j.bad.map(Number));
    const keep = arr.filter((x,i)=>!bad.has(i));
    rv(keep.length ? 'ok' : 'mindet elvetette');
    return keep;   // ha mindet elvetette: üres – a genWord tiszta lappal újrakér (korábban ilyenkor mind átment)
  }catch(e){ rv('hiba'); return arr; }
}

// véletlen helyzetek a mondatokhoz: ugyanarra a szóra is mindig más mondatok jönnek
const G_SIT = ['at home','with family','with friends','in the supermarket','in a shop','on the bus or train','in the car','on the street','in the park','at the doctor','at the pharmacy','at school or a course','on the phone','at the weekend','on holiday','about the weather','about a hobby','about sport','about food and cooking','at a birthday','in the morning','in the evening','with neighbours','at the post office or bank','at the authorities','at work','about feelings','in nature','about plans for tomorrow','at a café'];   // általános, hétköznapi – a munka csak egy a sok közül
function gSituations(){ const a = G_SIT.slice().sort(()=>Math.random() - .5); return a.slice(0, 3).join(', '); }
function gKnown(){
  const g = S.g || {}, kz = Object.keys((S.k && S.k.w) || {});
  const learned = Object.entries(g.words || {}).filter(([,v])=>v.done).sort((a,b)=>a[1].done - b[1].done).map(([w])=>w);
  // 2027-01-01: a szint alatti szókincset ismertnek vesszük (aki 4-es szinten lép be, az ~850 szót tud) – a sáv felső részéből mintát adunk
  const ws = typeof wordStart === 'function' ? wordStart(Math.min(10, Math.floor((g.sub || 0) / 10))) : 0;
  const band = ws > 60 && typeof WORDS !== 'undefined' ? WORDS.slice(Math.max(0, ws - 400), ws).sort(() => Math.random() - .5).slice(0, 60) : [];
  return [...new Set(kz.concat(band, learned))].slice(-120);
}
// a szó adatait egy helyre teszi (generálás vagy előre készítés után)
// a jelentés nem lehet a tanult nyelv egy alakja (2026-12-24: „in” → „im” volt). Rossz, ha minden szava a szó saját
// célnyelvi mondataiban szerepel, a fordításokban viszont egyik sem.
function mBad(rec){
  if(rec && rec.mFixN >= 2) return false;   // kétszer újrakérve ugyanaz jött: elfogadjuk (pl. nemzetközi szó)
  const m = String(rec && rec.m || '').toLowerCase().trim(); if(!m) return true;
  const its = (rec.items || []); if(!its.length) return false;
  const de = new Set(its.flatMap(it => String(it.de || '').toLowerCase().split(/[^\p{L}]+/u)).filter(Boolean)), hu = its.map(it => String(it.hu || '').toLowerCase()).join(' ');
  const tk = m.split(/[^\p{L}]+/u).filter(x => x.length > 1); if(!tk.length) return false;
  return tk.every(x => de.has(x)) && !tk.some(x => hu.includes(x));
}
const mFixing = {};
async function mFix(w, rec){
  if(mFixing[w] || (rec.mFixT && Date.now() - rec.mFixT < 864e5)) return; mFixing[w] = 1; rec.mFixT = Date.now();
  try{
    const sample = await claudeSample; if(!sample) return;
    const ex = (rec.items || []).slice(0, 2).map(it => it.de).join(' | ');
    const r = await sample(`Give the basic ${LANG_NAME} meaning (1–4 words) of the ${TGT_NAME} word ${JSON.stringify(w)}${ex ? ` as used in: ${ex}` : ''}. Write it ONLY in ${LANG_NAME}, never a ${TGT_NAME} word or form (not a contraction, not an inflected form of it). If ${LANG_NAME} expresses it with a suffix, write the suffix(es), e.g. "-ban/-ben, -ba/-be". Reply ONLY with JSON: {"meaning":"..."}`, { modelTier:'default', maxTokens:80 });
    const j = pickJson(r && r.text), m = j && String(j.meaning || '').trim();
    rec.mFixN = (rec.mFixN || 0) + 1;
    if(m && m.length < 60 && !mBad({ m, items:rec.items })){ rec.m = m; delete rec.mFixT; delete rec.mFixN; }
    save();
  }catch(e){} finally{ delete mFixing[w]; }
}
function gStore(rec, r, w){ if(S.g && r.preview) S.g.pv = Object.assign(S.g.pv || {}, r.preview); rec.m = r.meaning; rec.type = r.type; rec.pl = r.plural; rec.conj = r.conj; rec.items = r.items; if(r.irr) rec.irr = r.irr; if(w && mBad(rec)) mFix(w, rec); }

// nem német tanult nyelv: ha fogy a szósor, az AI utántölt 40 következő gyakori szót (a már ismerteket kihagyva)
let gRefilling = false;
async function gWordRefill(){
  if(IS_DE || gRefilling) return;
  const g = G(); if(g.queue.length >= 15) return;
  const sample = await claudeSample; if(!sample) return;
  gRefilling = true;
  try{
    const have = Object.keys(g.words).concat(g.queue).slice(-400);
    const lv = S.profile && S.profile.level != null ? S.profile.level : 3;
    const r = await sample(`List the next 40 most useful, most frequent words and fixed expressions of spoken ${TGT_NAME} for an adult learner at level ${lv} of 10 (0 = beginner), in learning order. Mix verbs (infinitive / dictionary form), nouns (with article if the language has one), adjectives, adverbs, small words and fixed everyday expressions. ${TGT_CFG.variety}. Do NOT include any of these: <known>${have.join(' | ')}</known>. Reply ONLY with the words separated by |, nothing else.`, { modelTier:'default', maxTokens:700 });
    const list = String((r && r.text) || '').replace(/\n/g, '|').split('|').map(x=>x.trim().replace(/^\d+[.)]\s*/, '')).filter(x=>x && x.length < 40);
    const hk = new Set(have.map(wKey)), add = [];
    list.forEach(w=>{ const k = wKey(w); if(k && !hk.has(k)){ hk.add(k); add.push(w); } });
    if(add.length){
      let st = []; try{ st = JSON.parse(localStorage.getItem('oko.wx.' + TGT)) || []; }catch(e){}
      st.push(add.join('|')); try{ localStorage.setItem('oko.wx.' + TGT, JSON.stringify(st)); }catch(e){}
      add.forEach(w=>WORDS.push(w)); g.queue = g.queue.concat(add); save();
    }
  }catch(e){}
  gRefilling = false;
}

// a Gyakorló tetején: mi van még hátra ma (új szavak, ismétlés, napi mix)
function gDayRows(g, due){
  const D = DAILY(), nw = g.newToday >= D || !g.queue.length, m = typeof mixToday === 'function' ? mixToday() : null, md = typeof mixDone === 'function' && mixDone();
  const row = (ok, label, val) => `<div class="gdr"><span>${ok ? '✅' : '▫️'} ${label}</span><b>${val}</b></div>`;
  return row(nw, T('Új szavak'), S.unl ? g.newToday : `${Math.min(g.newToday, D)} / ${D}`)
    + row(!due, T('Ismétlés'), due ? T('{n} szó vár', {n:due}) : T('kész'))
    + row(md, T('Napi mix'), md ? T('kész') : m && m.n ? `${m.n} / ${m.items.length}` : nw ? T('jöhet') : T('az új szavak után'));   // új szavak után már „jöhet”
}
// a „nehéz” szavak gyakorlása: felidézős mondat szavanként; ha megy, lekerül róla a jel (az ismétlés időzítését nem bántja)
function gWeakPractice(words){
  const g = G(); let queue = words.filter(w => g.words[w] && g.words[w].items && g.words[w].items.length), n = 0, ok = 0; const N = queue.length;
  if(!N) return homeG();
  const next = () => {
    if(!queue.length){
      app.innerHTML = `<div class="big"><span class="mslot" data-size="90" data-mood="${ok === N ? 'happy' : 'wave'}"></span></div><h2 class="center">${ok} / ${N} ${T('elsőre jó')}</h2>
        <div class="row"><button class="pri" id="hm">${T('Vissza')}</button></div>`; $('hm').onclick = home; return; }
    const w = queue.shift(), rec = g.words[w];
    gCloze(w, rec, { item:srsPick(rec), head:'⚠️ ' + esc(String(rec.m || '').split(/[;/]/)[0]), progTxt:`${n} / ${N}`, prog:n / N, onQuit:home, done:r => { n++; if(r){ ok++; delete rec.weak; } save(); next(); } });
  };
  next();
}
// Legutóbb tanult (2026-12-24): csak a leckében tanult szavak (az „ismerem” / Szóteszt-jóváírás nem), a legfrissebb felül, nap-jelöléssel
function gRecent(learned){
  const L = learned.filter(([,v]) => !v.known && !v.vt).sort((x,y) => (y[1].done||0) - (x[1].done||0)).slice(0, 5), d0 = new Date(); d0.setHours(0,0,0,0);
  return L.map(([w,v]) => { const dd = Math.round((d0 - new Date(v.done).setHours(0,0,0,0)) / 86400000), tag = dd <= 0 ? T('ma') : dd === 1 ? T('tegnap') : T('{n} napja', {n:dd});
    return `<div class="li"><b>${esc(w)}</b> – ${esc(v.m||'')} <span class="mut" style="float:inline-end">${tag}</span></div>`; }).join('');
}
function homeG(){
  gWordRefill(); premCheckUnlock();
  const g = G(), due = srsDue().length, gate = due > 0 && !S.unl;   // korlátlan tesztben az ismétlés nem zárja el az új szót   // előbb az esedékes ismétlés, utána jöhet új szó (szimuláció: így marad meg a legtöbb)
  const left = g.queue.length && !gate ? Math.max(0, DAILY() - g.newToday) : 0;
  const learned = Object.entries(g.words).filter(([,v])=>v.done);
  const weakW = learned.filter(([,v])=>v.weak && Date.now() - v.weak < 30*86400000 && v.items && v.items.length).sort((x,y)=>y[1].weak-x[1].weak);
  const pool = Object.values(g.words).flatMap(v=>v.items||[]);
  const ordN = (S.ordErr || []).filter(t => Date.now() - t < 7 * 864e5).length;
  const ordT = (S.ordAll || []).filter(t => Date.now() - t < 7 * 864e5).length, ordShow = ordN && ordT >= 10 && ordN / ordT >= 0.1;   // csak ha feltűnő: legalább 10 mondatból 10% fölött (2026-12-31)
  const next = g.queue.slice(0, Math.max(left,1));
  const name = S.profile ? esc(S.profile.name) : '';
  app.innerHTML = `<div class="masc"><span class="mslot" data-size="48" data-mood="wave"></span><span>${left ? T('Szia, {n}! Mára {k} új szó vár.', {n:name, k:left}) : (gate ? T('Szia, {n}! Előbb átismételjük a régebbi szavaidat ({k}), utána jöhet az új.', {n:name, k:due}) : typeof mixDone === 'function' && mixDone() ? T('Szia, {n}! Mára mindent megcsináltál. Ügyes!', {n:name}) : T('Szia, {n}! Az új szavak és az ismétlés megvan. Jöhet a Napi mix vagy egy játék.', {n:name}))}</span></div>
    <div class="sec gday"><h3>📋 ${T('Mai nap')}</h3>${gDayRows(g, due)}</div>
    ${vocGateHtml()}
    <div class="lesson" id="gNew"${left?'':' style="opacity:.5"'}><div class="ic">🧩</div><div class="nm"><b>${T('Új szó')}</b><span>${left ? esc(next[0]||'') + ' · ' + T('{n} mondat', {n:PER_WORD}) : gate && revLeft() ? T('Előbb az ismétlés ({n} szó)', {n:due}) : gate ? T('Mára sok volt az ismétlés – holnap folytatjuk') : T('Holnap folytatjuk')}</span></div><span class="chip ${left?'go':''}">${left?T('Indít'):'✓'}</span></div>
    ${mixTiles()}
    ${due || S.premium ? `<div class="lesson" id="gRev"${pool.length?'':' style="opacity:.5"'}><div class="ic">🔁</div><div class="nm"><b>${T('Ismétlés')}</b><span>${due && revLeft() ? T('{n} szó esedékes ma', {n:due}) : pool.length ? T('Mára kész – szabad gyakorlás a tanult szavaidból') : T('Előbb tanulj egy szót')}</span></div><span class="chip ${pool.length?'go':''}">${T('Indít')}</span></div>` : ''}
    ${learned.some(([,v])=>!v.known && !v.vt) ? `<div class="sec"><h3>🕘 ${T('Legutóbb tanult')}</h3>${gRecent(learned)}</div>` : ''}
    ${weakW.length ? `<div class="sec"><h3>⚠️ ${T('Ezeken csúsztál el')}</h3><div class="otc">${weakW.slice(0,8).map(([w])=>`<span class="pchip">${esc(w)}</span>`).join('')}</div>
      <div class="row" style="margin-top:10px"><button id="gWk">${T('Gyakorold ezeket')}</button></div></div>` : ''}
    ${ordShow ? `<div class="sec"><h3>🔀 ${T('Szórend')}</h3><p>${T('Az elmúlt héten {t} mondatból {n}-ben csúszott el a sorrend – a szavakat tudtad.', {t:ordT, n:ordN})}</p><div class="row" style="margin-top:6px"><button id="gOrd">📐 ${T('Gyakorold a Nyelvtanban')}</button></div></div>` : ''}
    <div class="sec"><h3>${T('Következő szavak')}</h3><p class="mut">${g.queue.slice(0,6).map(esc).join(' · ')}</p></div>
    ${learned.length ? `<p class="center"><button class="ghost" id="gAll">📚 ${T('Összes szavam ({n}) → Szótár', {n:learned.length})}</button></p>` : ''}`;
  if($('gAll')) $('gAll').onclick = ()=>{ S.tab = 'd'; save(); home(); };
  if($('vtGo')) $('vtGo').onclick = vTest;
  if($('gWk')) $('gWk').onclick = ()=>gWeakPractice(weakW.slice(0, 6).map(([w])=>w));
  if($('gOrd')) $('gOrd').onclick = () => { S.tab = 'n'; save(); home(); };
  if(left){ $('gNew').onclick = ()=>learnWord(g.queue[0]); gPrefetch(g.queue[0]); }
  else if(S.premium && g.queue.length){ $('gNew').style.opacity = ''; $('gNew').onclick = ()=>{ xAdd(); learnWord(g.queue[0]); }; $('gNew').querySelector('.nm span').textContent = T('Még egy szó (teszt)'); }
  if(pool.length && $('gRev')) $('gRev').onclick = review;
  mixWire();
}

// a következő szó mondatai előre, a háttérben készülnek – így nem kell várni (csak ha még belefér a napi adagba)
const gPre = {};
function gPrefetch(w){
  const g = G();
  if(!w || gPre[w]) return;
  const rec = g.words[w];
  if(rec && rec.items && rec.items.length) return;
  gPre[w] = genWord(w, g.sub, []).then(r=>{
    const x = g.words[w] || (g.words[w] = { items:[], n:0 });
    if(!x.items.length){ gStore(x, r, w); save(); }
  }).catch(()=>{}).finally(()=>{ delete gPre[w]; });
}
// ragozás a bemutató kártyán: a szinthez illő személyek (0–3: ich, du · 4–5: + er, wir · 6-tól mind)
const G_PRON = { hu:{ ich:'én', du:'te', er:'ő', wir:'mi', ihr:'ti', sie:'ők / Ön' }, ro:{ ich:'eu', du:'tu', er:'el / ea', wir:'noi', ihr:'voi', sie:'ei / dvs.' }, en:{ ich:'I', du:'you', er:'he / she / it', wir:'we', ihr:'you (pl.)', sie:'they / you (polite)' },
  uk:{ ich:'я', du:'ти', er:'він / вона / воно', wir:'ми', ihr:'ви', sie:'вони / Ви' }, ar:{ ich:'أنا', du:'أنتَ / أنتِ', er:'هو / هي', wir:'نحن', ihr:'أنتم', sie:'هم / حضرتك' },
  es:{ ich:'yo', du:'tú', er:'él / ella', wir:'nosotros', ihr:'vosotros', sie:'ellos / usted' }, it:{ ich:'io', du:'tu', er:'lui / lei', wir:'noi', ihr:'voi', sie:'loro / Lei' }, fr:{ ich:'je', du:'tu', er:'il / elle', wir:'nous', ihr:'vous', sie:'ils / vous (poli)' } };
function gConjRows(conj, rec){
  const lv = S.profile && S.profile.level != null ? S.profile.level : 3;
  if(TGT === 'en' && (conj || (rec && rec.irr))){   // angol: csak a két eltérő jelen alak (I go · he goes) + múlt és 3. alak
    const r = conj ? [conj.p1, conj.p3].filter(Boolean).map(x => `<tr><td></td><td><b>${esc(String(x))}</b></td></tr>`).join('') : '';
    const irr = rec && rec.irr ? `<tr><td class="mut">${T('múlt idő')}</td><td><b>${esc(rec.irr[1])}</b></td></tr><tr><td class="mut">${T('3. alak')}</td><td><b>${esc(rec.irr[2])}</b></td></tr>` : '';
    return r || irr ? `<table class="kzt">${r}${irr}</table>` : '';
  }
  if(!conj) return '';
  if(!conj.ich && conj.p1){   // nem német tanult nyelv: "névmás + igealak" sorok (p1–p6)
    const n = lv <= 3 ? 2 : lv <= 5 ? 4 : 6;
    const r = ['p1','p2','p3','p4','p5','p6'].slice(0, n).filter(k=>conj[k]).map(k=>`<tr><td></td><td><b>${esc(String(conj[k]))}</b></td></tr>`).join('');
    return r ? `<table class="kzt">${r}</table>` : '';
  }
  const keys = lv <= 3 ? ['ich','du'] : lv <= 5 ? ['ich','du','er','wir'] : ['ich','du','er','wir','ihr','sie'];
  const L = G_PRON[LANG] ? LANG : 'en', label = { er:'er/sie/es', sie:'sie/Sie' };
  const rows = keys.filter(k=>conj[k]).map(k=>`<tr><td>${esc(G_PRON[L][k])}</td><td><b>${esc(label[k]||k)} ${esc(String(conj[k]))}</b></td></tr>`).join('');
  return rows ? `<table class="kzt">${rows}</table>` : '';
}
const gDistr = () => { const lv = S.profile && S.profile.level != null ? S.profile.level : 3; return lv <= 2 ? 0 : lv <= 5 ? 2 : 4; };

async function learnWord(w){
  const g = G();
  if(!w) return homeG();
  if(gramGate(() => learnWord(w))) return;                      // új nyelvtani lépés: előbb Oko bemutatja
  if(!g.newToday && typeof newAdGate === 'function' && newAdGate(() => learnWord(w))) return;   // a nap első új szava előtt: napi egy reklám (ingyenes)
  kzTabs(false); app.classList.add('clean');
  const rec = g.words[w] || (g.words[w] = { items:[], n:0 });
  if(!rec.items.length){
    tWait(T('Oko mondatokat ír ehhez: {w}', {w:esc(w)}));
    try{
      if(gPre[w]) await gPre[w];
      if(!rec.items.length){ const r = await genWord(w, g.sub, []); gStore(rec, r, w); save(); }
    }
    catch(e){ app.innerHTML = `<p style="color:var(--bad)">${gErr(e)}</p><p class="center"><button class="pri" id="bk">${T('Vissza')}</button>${S.dbgRaw ? ` <button id="dbg">📋 ${T('Hiba részletei')}</button>` : ''}</p>`; $('bk').onclick = home;
      if($('dbg')) $('dbg').onclick = ()=>{ try{ navigator.clipboard.writeText(S.dbgRaw); $('dbg').textContent = '✓ ' + T('Kimásolva – illeszd be nekem'); }catch(x){ app.insertAdjacentHTML('beforeend', `<pre style="white-space:pre-wrap;font-size:11px">${esc(S.dbgRaw)}</pre>`); } };
      return; }
  }
  // bemutató kártya: szó, jelentés, ragozás, példa – hang csak a 🔊-ra
  const ex = rec.items[0];
  app.innerHTML = `<div class="kz"><div class="kzbar"><button class="ghost" id="bk">←</button><span class="mut">${T('Új szó')} · ${g.newToday+1} / ${DAILY()}</span><span></span></div>
    <div class="kzcard">
      <div class="big"><span class="mslot" data-size="70" data-mood="happy"></span></div>
      <div class="kzw">${esc(w)}</div><div class="kzm">${esc(rec.m||'')}</div>${atWord(w) ? `<div class="kzat">🇦🇹 ${T('Ausztriában')}: <b>${esc(atWord(w))}</b></div>` : ''}
      ${rec.pl && rec.pl !== '–' ? `<div class="kzpl"><span class="mut">${T('többes szám')}:</span> <b>${esc(rec.pl)}</b></div>` : gConjRows(rec.conj, rec)}
      <div class="kzex"><b>${esc(ex.de)}</b><br><span class="mut">${esc(ex.hu)}</span></div>
    </div>
    <div class="row"><button id="snd" aria-label="${T('Felolvasás')}">🔊</button><button class="mkall" id="known">${T('Ismerem a szót')}</button><button class="pri" id="go">${rec.prog && rec.prog.day === dayN() && !rec.done && rec.prog.n ? T('Folytatjuk ({n} / {t})', {n:Math.min(rec.prog.n + 1, Math.min(PER_WORD, rec.items.length)), t:Math.min(PER_WORD, rec.items.length)}) : T('Gyakoroljuk')}</button></div></div>`;
  $('snd').onclick = ()=>say(w + '. ' + ex.de); $('bk').onclick = home;
  $('go').onclick = ()=>runWord(w);
  if(typeof okoInfo === 'function') okoInfo(w, rec);   // Oko: elváló ige, rendhagyó többes szám stb.
  // ismeri: bekerül a tanult szavak közé, de nem számít új szónak, és jön a következő
  $('known').onclick = ()=>{
    // csak akkor ismert, ha egy kipontozott mondatban magától előhozza; különben „akkor gyakoroljuk”
    gCloze(w, rec, { head:T('Ismered? Írd be!'), onQuit: ()=>learnWord(w), done: ok=>{
      if(ok){ rec.done = Date.now(); rec.known = true; g.queue = g.queue.filter(x=>x!==w); save(); learnWord(g.queue[0]); }
      else { app.innerHTML = `<div class="big"><span class="mslot" data-size="80" data-mood="wave"></span></div><h2 class="center">${T('Akkor gyakoroljuk!')}</h2><div class="row"><button class="pri" id="go2">${T('Gyakoroljuk')}</button></div>`;
        $('go2').onclick = ()=>runWord(w); } } });
  };
}

function runWord(w){
  const g = G(), rec = g.words[w];
  let queue = rec.items.slice(0, PER_WORD).map(it=>({ it, l:gLesson(w,it) }));
  const total = queue.length, again = new Set(); let n = 0, okFirst = 0, jumped = false;
  // félbehagyott szó: ugyanazon a napon onnan folytatja, ahol abbahagyta; másnap elölről (addigra az első mondatok kimennek a fejből)
  const pg = rec.prog;
  if(pg && pg.day === dayN() && !rec.done && Array.isArray(pg.left)){
    const byId = new Map(queue.map(x => [String(x.it.id), x]));
    const rest = pg.left.map(id => byId.get(String(id))).filter(Boolean);
    if(rest.length){ queue = rest; n = pg.n || 0; okFirst = pg.ok || 0; (pg.again || []).forEach(id => again.add(id)); }
  }
  const keep = () => { rec.prog = { day:dayN(), left:queue.map(x => x.it.id), n, ok:okFirst, again:[...again] }; save(); };
  kzTabs(false);
  if(DAILY() - g.newToday > 1) gPrefetch(g.queue.find(x=>x!==w));     // a következő szó készül, amíg ezt gyakorolod
  const tw = wKey(w).split(/\s+/), stems = tw.map(x=>x.replace(/(en|n|e)$/,'')).filter(x=>x.length >= 3);
  const alt = Object.values(rec.conj || {}).join(' ').split(/\s+/).concat(rec.pl ? wKey(rec.pl).split(/\s+/) : []).map(x=>lc(x));
  // a tanult szó alakja: pontos egyezés, ragozott alak, vagy a tő + egy szokásos végződés (arbeit+e/est/et…) – de a „drei” nem zárja ki a „dreißig”-et
  const ENDS = /^(e|n|en|er|es|em|s|st|est|t|et|te|ten|test|tet)$/;
  let dk = dKnownSet();   // a Szótárban már szereplő szavak (tanult, ismert, mondatokból ismert) – ezeket nem kérdezzük
  const markSkip = t => { const k = wKey(t); return dk.has(k) || tw.includes(k) || alt.includes(k) || stems.some(st => k.startsWith(st) && (k === st || ENDS.test(k.slice(st.length)))); };
  // a mondatok szótári alakjai (vf): a megjelölt ragozott alak helyett az alapszó kerül a tanulási sorba (bleibt → bleiben)
  const vfMap = {}; (rec.items || []).forEach(it => (it.vf || []).forEach(v => { if(v && v[0] && v[1]) vfMap[wKey(v[0])] = v[1]; }));
  const onMark = mw => {
    let key = mw.replace(/[.,!?;:]/g,''); if(vfMap[wKey(key)]) key = vfMap[wKey(key)]; const kk = wKey(key);
    if(!key || kk === wKey(w) || Object.keys(g.words).some(x=>wKey(x)===kk)) return false;
    key = g.queue.find(x=>wKey(x)===kk) || WORDS.find(x=>wKey(x)===kk) || key;   // a listában névelővel szerepel (Küche → die Küche)
    g.queue = g.queue.filter(x=>x!==key);
    if(!jumped){ g.queue.splice(1, 0, key); jumped = true; }   // csak egy ugorhat előre szavanként (a következő utánra, mert a mostani még sorban áll)
    else g.queue.push(key);
    g.marked = g.marked || {}; g.marked[key] = true;   // 🔖 jelölés: a tanult szavak listájában látszik
    save(); return true;
  };
  const next = ()=>{
    if(!queue.length) return end();
    const x = queue[0];
    ask({ l:x.l, idx:0, ty:'sent', head:esc(w), progTxt:`${Math.min(n,total)} / ${total}`, prog:Math.min(n,total)/total,
      clean:true, maxExtra:gDistr(), onQuit: home, onMark, markSkip, onSeen:(list, marked, conf)=>{ gSeen(list, marked, conf, w); dk = dKnownSet(); }, onWeak:gWeak, onGood:gGood,
      onDone: res=>{ queue.shift();
        if(!again.has(x.it.id)){ n++; if(res.ok) okFirst++; lvRecord(res.ok, 1); }
        if(!res.ok){ again.add(x.it.id); queue.push(x); }
        if(queue.length) keep();
        next(); } });
  };
  const end = ()=>{
    // a szint nem egy körből lép: az utolsó 30 mondat hibaaránya dönt (lvRecord)
    delete rec.prog;
    if(!rec.done){ rec.done = Date.now(); g.newToday++; rec.st = 0; rec.due = dayN() + 1; if(typeof ptAdd === 'function') ptAdd(PT_WORD, 'word', w); }
    if(g.marked && g.marked[w]) rec.mark = true;
    g.queue = g.queue.filter(x=>x!==w);
    save();
    // felidézés: kipontozott mondat – ha nem megy, a szó holnap biztosan visszajön (gyenge jellel)
    gCloze(w, rec, { head:T('Emlékszel?'), nearHint:true, onQuit: home, done: (ok, sk, near)=>{ if(!ok){ rec.weak = Date.now(); rec.wkOk = 0; rec.due = dayN() + 1; } else if(near) srsNear(rec); else delete rec.weak; save();
      const last = !g.queue.length || DAILY() - g.newToday <= 0 || (S.unl && g.newToday % 2 === 0);   // a nap utolsó új szava (korlátlan tesztben minden 2. szó után): párosító helyett beírós ellenőrzés
      if(last && gWriteRows().length >= 2) gWrite(gWriteRows(), ()=>dNewBook(summary));
      else gMatch(gMatchPairs(w), ()=>dNewBook(summary)); } });   // utána párosító, és ha megvan a következő 20 szó, új könyv a polcon
  };
  const summary = ()=>{
    const msg = '';
    const left = srsDue().length ? 0 : Math.max(0, DAILY() - g.newToday);
    app.innerHTML = `<div class="big"><span class="mslot" data-size="90" data-mood="${okFirst===total?'happy':'wave'}"></span></div>
      <h2 class="center">${esc(w)} ✓</h2><p class="center">${okFirst} / ${total} ${T('elsőre jó')}</p>${msg?`<p class="center mut">${msg}</p>`:''}
      <div class="row">${left ? `<button class="pri" id="nx">${T('Következő szó')}</button>` : `<p class="center">${T('Mára megvan. Holnap jön a következő adag.')}</p>${xBtn('xMore')}`}<button id="hm">${T('Vissza')}</button></div>${left ? '' : (typeof dayLeft === 'function' ? dayLeft(true) : '')}`;   // a napi szavak után: mivel tanulhat még (2027-01-01)
    if(left) $('nx').onclick = ()=>learnWord(g.queue[0]);
    if(okFirst === total && typeof okoSay === 'function') setTimeout(()=>okoSay('p_clean', OKO_POS.clean, 'pos'), 400);
    if($('xMore')) $('xMore').onclick = ()=>{ xAdd(); learnWord(g.queue[0]); };
    $('hm').onclick = home;
    if(typeof mixWire === 'function') mixWire();
  };
  next();
}

// ---------- felidézés: kipontozott mondat (a kirakós nem bizonyítja, hogy a szó megmaradt) ----------
// A tanult szó helye üres; a tanulónak magának kell előhozni. 0–3. szint: betűkből rakja ki (+ csalibetűk); 4-től billentyűzettel.
const czN = s => lc(strip(String(s))).replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/ß/g,'ss').replace(/\s+/g,' ').trim();
function czLev(a, b){ const m = a.length, n = b.length, d = Array.from({length:m+1}, (_,i)=>[i].concat(Array(n).fill(0))); for(let j=1;j<=n;j++) d[0][j]=j;
  for(let i=1;i<=m;i++) for(let j=1;j<=n;j++){ d[i][j] = Math.min(d[i-1][j]+1, d[i][j-1]+1, d[i-1][j-1] + (a[i-1]===b[j-1]?0:1));
    if(i > 1 && j > 1 && a[i-1] === b[j-2] && a[i-2] === b[j-1]) d[i][j] = Math.min(d[i][j], d[i-2][j-2] + 1); }   // két betű felcserélve = 1 hiba
  return d[m][n]; }
// elírás-tűrés a szó hosszától (2026-12-22): 4–9 betű 1, 10–14 betű 2, 15-től 3 eltérés
const czTol = n => n < 4 ? 0 : n < 10 ? 1 : n < 15 ? 2 : 3;
const czBare = s => czN(s).replace(/ae/g,'a').replace(/oe/g,'o').replace(/ue/g,'u').replace(/ss/g,'s').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ł/g,'l').replace(/œ/g,'oe');   // ékezet nélkül minden nyelvben (ü→u, ñ→n, é→e, ă→a, ș→s): csak elírás
// segítség az elírt szó másnapi ismétléséhez: a kezdőbetű és minden harmadik betű látszik
const czHintPat = ans => { let k = 0; return [...ans].map(c => /\s/.test(c) ? ' ' : (k++ % 3 === 0 ? c : '_')).join(''); };
// elírás: nem gyenge, nem esik vissza; másnap segítséggel jön
function srsNear(rec){ rec.hint = 1; rec.due = dayN() + 1; delete rec.weak; }
// a mondatban melyik szó(k) a tanult szó (pontos alak, ragozott alak, többes szám, tő + szokásos végződés)
function czTarget(w, rec, de){
  const toks = tokens(de), tw = wKey(w).split(/\s+/), stems = tw.map(x=>x.replace(/(en|n|e)$/,'')).filter(x=>x.length >= 3);
  const alt = Object.values(rec.conj || {}).join(' ').split(/\s+/).concat(rec.pl ? wKey(rec.pl).split(/\s+/) : []).map(x=>lc(x)).filter(Boolean);
  const ENDS = /^(e|n|en|er|es|em|s|st|est|t|et|te|ten|test|tet)$/;
  const idx = []; toks.forEach((t,i)=>{ const k = wKey(t); if(tw.includes(k) || alt.includes(k) || stems.some(st => k.startsWith(st) && (k === st || ENDS.test(k.slice(st.length))))) idx.push(i); });
  return { toks, idx };
}
// felidézős mondat kiválasztása: olyan, amiben a szó megtalálható
function czPick(w, rec, prefer){
  const its = (prefer ? [prefer] : []).concat((rec.items || []).slice().sort(()=>Math.random() - .5));
  for(const it of its){ const t = czTarget(w, rec, it.de); if(t.idx.length) return { it, ...t }; }
  return null;
}
// a képernyő; done(ok) – ok: elsőre helyes (egy elütés belefér, ha legalább 4 betűs)
// ---------- segítség a nehéz szavakhoz (prémium, 2026-12-22): Oko egy rövid emlékeztetőt ír, ami eltárolva marad ----------
const memBtn = rec => !rec || !rec.m ? '' : rec.mem ? `<div class="fb memo">🧠 ${esc(rec.mem)}</div>`
  : `<div class="row" style="margin-top:6px"><button class="ghost" id="memGo">🧠 ${T('Segíts megjegyezni')}${S.premium ? '' : ' ⭐'}</button></div><div id="memOut"></div>`;
function memWire(w, rec){
  const b = $('memGo'); if(!b) return;
  b.onclick = async () => {
    if(!S.premium){ if(typeof premSheet === 'function') premSheet(); return; }
    const sample = await claudeSample; if(!sample) return;
    b.disabled = true; $('memOut').innerHTML = `<p class="mut center">${T('Oko gondolkodik…')}</p>`;
    try{
      const prompt = `You help an adult (native language ${LANG_NAME}) remember the ${TGT_NAME} word "${w}" (meaning: ${String(rec.m).slice(0, 80)}).
Write ONE short memory hook in ${LANG_NAME}, at most 2 sentences: a ${LANG_NAME} word or phrase that sounds similar and a tiny vivid scene linking it to the meaning; or, if no natural sound-alike exists, the word's origin or a related word the learner may know. Never force a weak similarity. No intro, no quotes.
Reply ONLY with JSON: {"tip":"..."}`;
      const r = await sample(prompt, { modelTier:'default', maxTokens:300 });
      const j = pickJson(r && r.text); const tip = j && j.tip ? String(j.tip).trim().slice(0, 300) : '';
      if(!tip) throw { code:'parse' };
      rec.mem = tip; save();
      b.parentNode.remove(); $('memOut').innerHTML = `<div class="fb memo">🧠 ${esc(tip)}</div>`;
    }catch(e){ b.disabled = false; $('memOut').innerHTML = `<p class="mut center">${gErr(e)}</p>`; }
  };
}
function gCloze(w, rec, o){
  const pk = czPick(w, rec, o.item);
  if(!pk) return o.done(true, true);                                   // ha egyik mondatban sem található (ritka), nem kérdezzük
  const parts = pk.idx.map(i=>strip(pk.toks[i])), ans = parts.join(' ');
  const typed = (G().sub || 0) >= 40;                                  // 4. szinttől billentyűzet
  // minden hiányzó rész a saját helyén: szétváló igénél (Wo ruft er jetzt an?) a „ruft” középen, az „an” a végén, az írásjel a rés után marad
  const czPre = t => (t.match(/^[^\p{L}\p{N}]*/u) || [''])[0], czPost = t => (t.match(/[^\p{L}\p{N}]*$/u) || [''])[0];
  const shown = pk.toks.map((t,i)=>{ const k = pk.idx.indexOf(i); return k < 0 ? esc(t) : esc(czPre(t)) + `<span class="czgap" data-k="${k}">${'_'.repeat(Math.max(3, parts[k].length))}</span>` + esc(czPost(t)); }).join(' ');
  let built = '';
  const letters = ans.replace(/\s/g,'').split(''), decoy = 'enrstaliogh'.split('').sort(()=>Math.random()-.5).slice(0, 3);
  const pool = letters.map(c=>lc(c)).concat(decoy).sort(()=>Math.random()-.5);
  app.classList.add('clean');
  app.innerHTML = `<div class="top czs"><button class="ghost bkc" id="quit">←</button><span>${esc(o.head || T('Emlékszel?'))}</span><span>${o.progTxt || ''}</span></div>
    <div class="bar"><i style="width:${(o.prog||0)*100}%"></i></div>
    <p class="center mut" style="margin:6px 0 2px">${T('Írd be a hiányzó szót')}</p>
    ${o.hint ? `<p class="center czhint">💡 ${T('Segítség:')} <b>${esc(czHintPat(ans))}</b></p>` : ''}
    <div class="hu">${esc(pk.it.hu)}</div>
    <div class="czde">${shown}</div>
    ${typed ? `<input id="czIn" class="inp czin" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${T('a hiányzó szó')}">
      ${TGT_CFG.chars ? `<div class="czum">${[...TGT_CFG.chars].map(c=>`<button data-c="${c}">${c}</button>`).join('')}</div>${czumNote()}` : ''}`
    : `<div class="czpool">${pool.map((c,i)=>`<button data-i="${i}">${esc(c)}</button>`).join('')}<button id="czBk" class="ghost">⌫</button></div>`}
    <div class="fb" id="czFb"></div>
    <div class="row" id="czBtns"><button class="pri" id="czOk">${T('Ellenőrzés')}</button></div>`;
  $('quit').onclick = o.onQuit || home;
  // a beírt/kirakott szöveg szóközönként a résekbe kerül sorban (a többlet az utolsóba)
  const gaps = [...app.querySelectorAll('.czgap')];
  const setGap = (v, cls) => { const ps = v ? String(v).split(' ') : []; gaps.forEach((g, k) => { const t = k === gaps.length - 1 ? ps.slice(k).join(' ') : ps[k]; g.textContent = t ? t : '_'.repeat(Math.max(3, parts[k].length)); if(cls) g.classList.add(cls); }); };
  const show = v => setGap(v);
  // több szavas válasznál (pl. „nach Hause”) a szóköz a helyén marad: a betűk sorban töltik ki a mintát
  // (kint kell lennie: az ellenőrzés is használja – blokkon belül rossz válasznál hibára futott, és a gomb nem reagált)
  const fill = v => { let k = 0; return [...ans].map(c => /\s/.test(c) ? ' ' : (k < v.length ? v[k++] : '_')).join('') + (k < v.length ? v.slice(k) : ''); };
  if(typed){
    const inp = $('czIn'); inp.focus(); inp.oninput = ()=>show(inp.value);
    inp.onkeydown = e=>{ if(e.key === 'Enter') $('czOk').click(); };
    app.querySelectorAll('.czum button').forEach(b=>b.onclick=()=>{ inp.value += b.dataset.c; show(inp.value); inp.focus(); });
  } else {
    const used = [];
    const showT = () => setGap(built ? fill(built) : '');
    app.querySelectorAll('.czpool [data-i]').forEach(b=>b.onclick=()=>{ if(b.disabled) return; b.disabled = true; used.push(b); built += b.textContent; showT(); });
    $('czBk').onclick = ()=>{ const b = used.pop(); if(!b) return; b.disabled = false; built = built.slice(0, -1); showT(); };
  }
  $('czOk').onclick = ()=>{
    const got = typed ? $('czIn').value : built;
    if(!got.trim()) return;
    const a = czN(ans), g2 = czN(got), dist = czLev(a.replace(/ /g,''), g2.replace(/ /g,''));
    const ok = a === g2 || a.replace(/ /g,'') === g2.replace(/ /g,'');
    const tol = czTol(ans.replace(/\s/g,'').length), bare = czLev(czBare(ans).replace(/ /g,''), czBare(got).replace(/ /g,''));
    const near = !ok && (bare === 0 || (tol > 0 && Math.min(dist, bare) <= tol));
    setGap(ok || near ? ans : (typed ? got : fill(got)), ok || near ? 'ok' : 'bad');   // hibánál a résben a tanuló saját válasza marad (pirosan), a helyes alatta
    $('czFb').innerHTML = ok ? `<div class="okt">${T('Pontosan!')}</div>`
      : near ? `<div class="okt">${T('Majdnem jó – csak elírtad.')}</div><div class="mut">${T('Ezt írtad:')} <s>${esc(got)}</s> · ${T('Helyesen:')} <b>${esc(ans)}</b></div>${!o.nearHint ? '' : `<div class="mut" style="font-size:13px">${T('Holnap segítséggel újra jön, hogy az írása is meglegyen.')}</div>`}`
      : `<div class="badt">${T('Nem ez volt.')}</div><div class="mut">${T('Helyesen:')} <b>${esc(ans)}</b> · ${T('Holnap újra jön.')}</div>${memBtn(rec)}`;
    $('czBtns').innerHTML = `<button id="czSay" aria-label="${T('Felolvasás')}">🔊</button>${typeof spkBtn === 'function' ? spkBtn(pk.it.de) : ''}<button class="pri" id="czNx">${T('Tovább')}</button>`;
    memWire(w, rec);
    say(pk.it.de);   // a kirakóshoz hasonlóan a kitöltős feladat is felolvassa a mondatot ellenőrzés után (némítva nem) – 2027-01-01
    $('czSay').onclick = ()=>say(pk.it.de); $('czNx').onclick = ()=>o.done(ok || near, false, near);
    if(typed) $('czIn').disabled = true;
  };
}

// ---------- időzített ismétlés (1, 3, 7, 21, 60 nap) ----------
// Szimulációval választva: hibánál a szó 1 napra esik vissza; naponta legfeljebb 35 ismétlés; új szó csak ha kész a mai ismétlés.
// REV_LV_W: az ismétlés súlya a szintben. 0 = nem számít. A tanuló-szimuláció (tools/tanulo-szimulacio.js) szerint 2-es súllyal
// a felejtés lehúzta a szintet: a szorgalmas kezdő 180 nap után a 3. lépcsőn állt, miközben valójában a 46.-on volt.
const REV_LV_W = 0;
const SRS_LAD = [1, 3, 7, 21, 60], REV_CAP = 35, REV_SESSION = 10;   // 35: szimuláció szerint így alig marad el az új szavak száma a korlátlantól
const dayN = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000);
const revLeft = () => S.unl ? 999 : Math.max(0, REV_CAP + (typeof ptXn === 'function' && !S.premium ? ptXn('rev') : 0) - (G().revToday || 0));   // free: pontért +10
function srsInit(rec){ if(rec.st == null){ rec.st = 0; rec.due = Date.now() - (rec.done || 0) > 20 * 3600000 ? dayN() : dayN() + 1; } }
function srsDue(){
  const g = G(), d = dayN();
  return Object.entries(g.words).filter(([,v]) => v.done && !v.known && !v.sure && v.items && v.items.length)
    .map(([w,v]) => { srsInit(v); return [w,v]; }).filter(([,v]) => v.due <= d).sort((a,b) => (b[1].pri || 0) - (a[1].pri || 0) || a[1].due - b[1].due);   // pri: a szótárból „Ismétlésre” tett szó elöl
}
function srsGrade(rec, ok){
  if(typeof okoDay === 'function') okoDay();
  if(ok){ rec.st++; if(rec.st >= SRS_LAD.length){ if(!rec.sure && typeof okoLater === 'function') okoLater('sure'); rec.sure = Date.now(); } else rec.due = dayN() + SRS_LAD[rec.st]; }
  else { rec.st = 0; rec.due = dayN() + 1; rec.weak = Date.now(); rec.wkOk = 0; }
}
// melyik mondat jöjjön: a 7 napos lépcsőtől lehetőleg friss (a mostani szinten írt) mondat, különben a legkevésbé használt
function srsPick(rec){
  const its = rec.items.slice().sort((a,b) => (rec.st >= 2 ? ((b.st || 0) >= rec.st) - ((a.st || 0) >= rec.st) : 0) || (a.u || 0) - (b.u || 0));
  const it = its[0]; it.u = (it.u || 0) + 1; return it;
}
// friss mondatok a 7 napos lépcsőtől: a háttérben, a tanuló mostani szintjén (kevés token, ritkán kell)
const srsFresh = {};
function srsRefresh(w, rec){
  if(rec.st < 2 || srsFresh[w] || rec.items.some(it => (it.st || 0) >= rec.st)) return;
  srsFresh[w] = genWord(w, G().sub, rec.items.map(it => it.de), 2)
    .then(r => { rec.items = rec.items.concat(r.items.map(it => ({ ...it, st:rec.st }))).slice(-12); save(); })
    .catch(() => {}).finally(() => { delete srsFresh[w]; });
}
function review(){
  const g = G(), due = srsDue();
  if(!due.length || !revLeft()) return S.premium || S.unl ? freePractice() : (mixReady() && !mixDone() ? dailyMix() : homeG());   // ingyen nincs végtelen gyakorlás: a napi mix után vége
  const list = due.slice(0, Math.min(REV_SESSION, revLeft()));
  if(typeof okoSay === 'function') okoSay('f_review', 'Visszanézünk pár régebbi szót, hogy ne felejtsd el.', 'first');
  list.forEach(([w, rec]) => srsRefresh(w, rec));
  let queue = list.map(([w, rec]) => { const it = srsPick(rec); return { w, rec, it, l:gLesson(w, it), md:rec.hint ? { m:'gap', n:Math.max(1, (REV_TYPE[Math.min(10, Math.floor((g.sub || 0) / 10))] || [0, 1])[1]) } : revMode() }; });
  const N = queue.length, again = new Set(); let n = 0, okFirst = 0;
  const next = ()=>{
    if(!queue.length) return end();
    const x = queue[0];
    const md = x.md || { m:'cz' }, L = Math.min(10, Math.floor((g.sub || 0) / 10));
    const fn = md.m === 'tile' ? null : md.m === 'cz' || L < 3 ? gCloze : gGap;
    const opt = { head:'🔁 ' + T('Ismétlés'), item:x.it, hint:!!x.rec.hint, nearHint:true, n:md.n || 1, full:md.m === 'full', hintW:md.hint, progTxt:`${Math.min(n,N)} / ${N}`, prog:Math.min(n,N)/N, onQuit: home,
      done: (ok, sk, near, fullOk)=>{ queue.shift();
        if(!again.has(x.w)){ n++; if(ok) okFirst++; g.revToday = (g.revToday || 0) + 1; delete x.rec.pri;
          if(near) srsNear(x.rec);                                              // elírás: holnap segítséggel
          else if(ok && x.rec.hint){ delete x.rec.hint; x.rec.due = dayN() + 1; delete x.rec.weak; }   // segítséggel jó: holnap segítség nélkül, utána léphet tovább
          else { delete x.rec.hint; srsGrade(x.rec, ok); if(ok) delete x.rec.weak;
            if(fullOk && x.rec.st < SRS_LAD.length - 1){ x.rec.st++; x.rec.due = dayN() + SRS_LAD[x.rec.st]; } }   // egész mondat hibátlanul: egy lépcsővel tovább
          if(REV_LV_W) lvRecord(ok, REV_LV_W); save(); }   // az ismétlés (felejtés) nem mozgatja a nehézségi szintet – lásd REV_LV_W
        if(!ok){ again.add(x.w); queue.push(x); } next(); } };
    if(fn) fn(x.w, x.rec, opt);
    else ask({ l:x.l, idx:0, ty:'sent', head:'🔁 ' + T('Ismétlés'), progTxt:opt.progTxt, prog:opt.prog, onQuit:home, clean:true, maxExtra:gDistr(), onDone: res => opt.done(!!res.ok, false, false) });   // kirakós
  };
  const end = ()=>{
    g.revT = Date.now(); if(typeof premMarkDay === "function") premMarkDay(); save();   // ismétlés: a könyvespolc nem porosodik
    const more = srsDue().length, rl = revLeft(), canNew = (!more || S.unl) && g.queue.length && DAILY() - g.newToday > 0, canMix = !more && !canNew && mixReady() && !mixDone();
    app.innerHTML = `<div class="big"><span class="mslot" data-size="90" data-mood="${okFirst===N?'happy':'wave'}"></span></div>
      <h2 class="center">${okFirst} / ${N} ${T('elsőre jó')}</h2>
      ${more && rl ? `<p class="center mut">${T('Még {n} szó esedékes ma.', {n:more})}</p>` : !more ? `<p class="center mut">${T('A mai ismétlés kész.')}</p>` : ''}
      <div class="row">${more && rl ? `<button class="pri" id="more">${T('Ismétlés folytatása')}</button>` : canNew ? `<button class="pri" id="nw">${T('Új szó')}</button>` : canMix ? `<button class="pri" id="mx">🔀 ${T('Napi mix')}</button>` : ''}<button id="hm">${T('Vissza')}</button></div>`;
    if($('more')) $('more').onclick = review; if($('mx')) $('mx').onclick = dailyMix;
    if($('nw')) $('nw').onclick = ()=>learnWord(g.queue[0]);
    $('hm').onclick = ()=>{ clearTimeout(auto); home(); };
    // egy „Folytatás” végigvisz: ha kész a mai ismétlés és jöhet új szó, rövid szünet után magától jön (a Vissza megállítja)
    const auto = !more && canNew ? setTimeout(()=>{ if($('nw')) learnWord(g.queue[0]); }, 1800) : null;
  };
  // 2026-12-24: bevezető lap, hogy az ismétlés ne keveredjen az új szóval
  const ws = list.map(([w]) => esc(w)).slice(0, 6).join(', ') + (list.length > 6 ? ' …' : '');
  app.innerHTML = `<div class="big"><span class="mslot" data-size="90" data-mood="wave"></span></div><h2 class="center">🔁 ${T('Előbb ismétlünk')}</h2>
    <p class="center">${T('{n} szó a korábbi napokról:', {n:N})}<br><b>${ws}</b></p><p class="center mut">${T('Így marad meg a fejedben. Utána jöhet az új szó.')}</p>
    <div class="row"><button class="ghost" id="rvB">←</button><button class="pri" id="rvGo">${T('Kezdjük')}</button></div>`;
  $('rvB').onclick = home; $('rvGo').onclick = next;
}
// szabad gyakorlás: ha mára nincs esedékes szó – a tanult szavak mondataiból, nem módosítja az időzítést
// prémium szabad gyakorlás: napi 30 mondat, pontért +10 (2026-12-22 döntés); a VIP lesz korlátlan
const FP_CAP = 30, FP_MORE = 10, FP_COST = 10;
function fpS(){ const g = G(); if(!g.fp || g.fp.d !== today()) g.fp = { d:today(), n:0, x:0 }; return g.fp; }
const fpLeft = () => S.unl ? 999 : Math.max(0, FP_CAP + fpS().x - fpS().n);
function fpOut(){
  const can = ptN() >= FP_COST;
  app.innerHTML = `<div class="big"><span class="mslot" data-size="90" data-mood="happy"></span></div>
    <h2 class="center">${T('Mára megvan a {n} mondat', {n:FP_CAP + fpS().x})}</h2>
    <p class="center mut">${T('Holnap újra jön. Pontokért most is kérhetsz még {n} mondatot.', {n:FP_MORE})}</p>
    <p class="center">🪙 ${T('{a} / {b} pont', {a:ptN(), b:PT_DAY})}</p>
    <div class="row"><button class="pri" id="fpX"${can ? '' : ' disabled'}>${T('+{n} mondat ({c} pont)', {n:FP_MORE, c:FP_COST})}</button><button id="hm">${T('Vissza')}</button></div>
    ${can ? '' : `<p class="center mut" style="font-size:13px">${T('Ehhez {n} pont kell. Pontot a tanulásért és a videóért kapsz.', {n:FP_COST})}</p>`}`;
  $('hm').onclick = home;
  $('fpX').onclick = () => { if(ptSpend(FP_COST, 'fp')){ fpS().x += FP_MORE; save(); freePractice(); } };
}
function freePractice(){
  const g = G();
  const all = Object.entries(g.words).flatMap(([w,v])=>(v.items||[]).map(it=>({ it, l:gLesson(w,it), w })));
  if(!all.length) return homeG();
  if(gramGate(freePractice)) return;
  if(!fpLeft()) return fpOut();
  const N = Math.min(8, all.length, fpLeft());
  const wk = w => { const v = g.words[w]; return v && v.weak && Date.now() - v.weak < 14*86400000 ? 40 : 0; };   // kirakásnál elrontott ismert szó: előrébb jön
  let queue = all.map(x=>({ ...x, s: AD.score(sKey(x.l,0), AD.tagsSent(x.it.de, x.l)) + wk(x.w) + Math.random()*8 })).sort((a,b)=>b.s-a.s).slice(0,N);
  const again = new Set(); let n = 0, okFirst = 0;
  const next = ()=>{
    if(!queue.length) return end();
    const x = queue[0];
    ask({ l:x.l, idx:0, ty:'sent', head:esc(x.w), progTxt:`${Math.min(n,N)} / ${N}`, prog:Math.min(n,N)/N, onQuit: home, clean:true, maxExtra:gDistr(), onWeak:gWeak, onGood:gGood,
      onDone: res=>{ queue.shift(); if(res.ok && g.words[x.w]) delete g.words[x.w].weak; if(!again.has(x.it.id)){ n++; fpS().n++; if(res.ok) okFirst++; lvRecord(res.ok, 1); }
        if(!res.ok){ again.add(x.it.id); queue.push(x); } next(); } });
  };
  const end = ()=>{
    g.revT = Date.now(); if(typeof premMarkDay === "function") premMarkDay(); save();
    app.innerHTML = `<div class="big"><span class="mslot" data-size="90" data-mood="${okFirst===N?'happy':'wave'}"></span></div>
      <h2 class="center">${okFirst} / ${N} ${T('elsőre jó')}</h2>
      ${S.unl ? '' : `<p class="center mut">${T('Mára még {n} mondat', {n:fpLeft()})}</p>`}
      <div class="row"><button class="pri" id="more">${T('Még egy kör')}</button><button id="hm">${T('Vissza')}</button></div>`;
    $('more').onclick = freePractice; $('hm').onclick = home;
  };
  next();
}

const gErr = e => keyErr(e) ? T(keyErr(e)) : T(e && e.code==='unavailable' ? (NATIVE ? 'A Gyakorló az appban a Claude kulcs bekötése után indul. Addig a Claude appban próbálható.' : 'Ez itt nem érhető el – a Claude appban vagy a claude.ai-on nyisd meg az oldalt.')
  : e && e.code==='not_granted' ? 'Ehhez engedélyezni kell, hogy az oldal Claude-ot kérdezzen.'
  : e && e.code==='rate_limited' ? 'Most túl sok kérés ment ki, próbáld újra pár perc múlva.'
  : 'Nem sikerült, próbáld újra.') + (e && (e.code||e.message) && !['unavailable','not_granted','rate_limited'].includes(e.code) ? ` <small class="mut">(${esc(String(e.code||e.message).slice(0,60))})</small>` : '');

// prémium fülek ingyenes módban
// premiumLock: a prem.js-ben (feloldás + ajándék)

// ---------- szópárosító a szó végén: utolsó 5 tanult + max. 3 régebbi + 2 még nem tanult (jelentése a mondatokkal együtt jött) ----------
function gMatchPairs(w){
  const g = G(), mix = a => a.slice().sort(()=>Math.random() - .5);
  const learned = Object.entries(g.words).filter(([x,v])=>v.done && v.m && !(mBad(v) && (mFix(x, v), true))).sort((a,b)=>b[1].done - a[1].done).map(([x,v])=>({ de:x, m:v.m }));
  const last = learned.slice(0, 5), older = mix(learned.slice(5)).slice(0, 3);
  const pv = g.queue.filter(x => (g.pv || {})[x] && !g.words[x]).slice(0, 2).map(x=>({ de:x, m:g.pv[x] }));
  const seen = new Set(), out = [];
  last.concat(older, pv).forEach(p=>{ const k = lc(p.m); if(!seen.has(k) && !seen.has(p.de)){ seen.add(k); seen.add(p.de); out.push(p); } });   // azonos jelentés kétszer nem lehet
  return mix(out);
}
// 5 pár egy képernyőn; hiba nem számít a szintbe – csak pirosan villan, és újra lehet próbálni
function gMatch(pairs, done){
  if(pairs.length < 2) return done();
  const rounds = []; for(let i = 0; i < pairs.length; i += 10) rounds.push(pairs.slice(i, i + 10));   // mind a 10 pár egy képernyőn
  if(rounds.length > 1 && rounds[rounds.length-1].length < 2) rounds[rounds.length-2].push(rounds.pop()[0]);
  let r = 0;
  const show = ()=>{
    if(r >= rounds.length) return done();
    const ps = rounds[r], L = ps.slice().sort(()=>Math.random() - .5), R = ps.slice().sort(()=>Math.random() - .5);
    let sel = null, left = ps.length;
    app.innerHTML = `<div class="kz"><div class="kzbar"><span></span><span class="mut">${T('Párosítsd a szavakat')}${rounds.length > 1 ? ` · ${r+1} / ${rounds.length}` : ''}</span><span></span></div>
      <div class="mt"><div>${L.map((p,i)=>`<button class="mtb" data-s="d" data-i="${ps.indexOf(p)}">${esc(p.de)}</button>`).join('')}</div>
      <div>${R.map(p=>`<button class="mtb" data-s="m" data-i="${ps.indexOf(p)}">${esc(p.m)}</button>`).join('')}</div></div></div>`;
    app.querySelectorAll('.mtb').forEach(b=>b.onclick=()=>{
      if(b.classList.contains('ok')) return;
      if(b.dataset.s === 'd' && typeof say === 'function') say(ps[+b.dataset.i].de);   // a tanult nyelvű szót koppintáskor felolvassa
      if(!sel || sel.dataset.s === b.dataset.s){ if(sel) sel.classList.remove('sel'); sel = b; b.classList.add('sel'); return; }
      const a = sel; sel = null; a.classList.remove('sel');
      if(a.dataset.i === b.dataset.i){
        a.classList.add('ok'); b.classList.add('ok');
        if(--left === 0) setTimeout(()=>{ r++; show(); }, 450);
      } else {
        a.classList.add('bad'); b.classList.add('bad');
        setTimeout(()=>{ a.classList.remove('bad'); b.classList.remove('bad'); }, 600);
      }
    });
  };
  show();
}

// ---------- beírós ellenőrzés a nap végén: a mai friss szavak + a legutóbbi 4; soronként egy oszlop üres ----------
// A friss szavaknál mindig a célnyelvi szó hiányzik (elő kell hívni), a régebbieknél vegyesen. A névelő előre beírva látszik
// (így rögzül, nem kell tippelni), csak a szót kell mögé írni. A nem tudott szó „nehéz” jelet kap és holnap visszajön. A szintbe nem számít.
function gWriteRows(){
  const g = G(), L = Object.entries(g.words).filter(([,v]) => v.done && v.m).sort((a,b) => b[1].done - a[1].done);
  const fresh = L.filter(([,v]) => Date.now() - v.done < 20 * 3600000).slice(0, 2), rest = L.filter(e => !fresh.includes(e)).slice(0, 6 - fresh.length);
  return fresh.map(([w,v]) => ({ w, m:String(v.m).split(/[;/]/)[0].trim(), miss:'t' }))
    .concat(rest.map(([w,v]) => ({ w, m:String(v.m).split(/[;/]/)[0].trim(), miss:Math.random() < .5 ? 't' : 'n' })))
    .concat(typeof dLearned === 'function' ? dLearned().filter(x => x.kz && x.m).reverse().slice(0, Math.max(0, 6 - fresh.length - rest.length)).map(x => ({ w:x.de, m:String(x.m).split(/[;/]/)[0].trim(), miss:'t' })) : [])   // a kezdő rész szavai is
    .sort(() => Math.random() - .5);
}
const gwN = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[.,!?;:()"„“”'’-]/g, ' ').replace(/\s+/g, ' ').trim();
const GW_HU_IRR = { vinni:'visz', venni:'vesz', tenni:'tesz', hinni:'hisz', enni:'esz', eszik:'esz', inni:'isz', iszik:'isz', lenni:'van', lesz:'van', menni:'megy', jonni:'jon', aludni:'alsz', alszik:'alsz', fekudni:'feksz', fekszik:'feksz' };
function gwVerb(x){
  x = String(x).trim();
  if(LANG === 'hu'){ if(GW_HU_IRR[x]) return GW_HU_IRR[x]; return x.replace(/ni$/, '').replace(/ik$/, '').replace(/^(.*?[^aeiou])(ani|eni)$/, '$1'); }
  if(LANG === 'en') return x.replace(/^to /, '');
  if(LANG === 'ro') return x.replace(/^a /, '');
  return x;
}
function gwCheck(r, ans){
  ans = String(ans || '').trim(); if(!ans) return { ok:false };
  if(r.miss === 'n'){                                                     // anyanyelvi jelentés: bármelyik megadott jelentés jó, elnézőn
    const alts = String((G().words[r.w] || {}).m || r.m).split(/[;,/]/).map(gwN).filter(Boolean), a = gwN(ans);
    // igéknél az alapalak és a szótári alak ugyanaz: maradni = marad, ülni = ül, vinni = visz (to stay = stay, a rămâne = rămâne)
    const vb = gwVerb(a);
    return { ok: alts.some(x => x === a || gwVerb(x) === vb || (a.length >= 3 && (x.includes(a) || a.includes(x)))) };
  }
  const core = lc(strip(ans.replace(W_ART, ''))).trim(), want = lc(strip(r.w.replace(W_ART, ''))).trim();   // a névelő előre adott; ha mégis beírja, levágjuk
  if(core === want) return { ok:true };
  if(czN(core) === czN(want) || czBare(core) === czBare(want) || (czTol(want.length) > 0 && Math.min(czLev(czN(core), czN(want)), czLev(czBare(core), czBare(want))) <= czTol(want.length))) return { ok:true, near:true };   // ékezet / elírás a hossz szerinti tűrésen belül: jó, de mutatja
  return { ok:false };
}
function gWrite(rows, done){
  if(rows.length < 2) return done();
  app.innerHTML = `<div class="kz"><div class="kzbar"><span></span><span class="mut">✍️ ${T('Írd be, ami hiányzik!')}</span><span></span></div>
    <div class="gw">${rows.map((r, i) => `<div class="gwr"><div>${r.miss === 'n' ? `<input class="inp gwi" data-i="${i}" autocomplete="off" autocapitalize="off" spellcheck="false">` : esc(r.m)}</div>
      <div${r.miss === 't' ? ' class="gwt"' : ''}>${r.miss === 't' ? `${(r.w.match(W_ART) || [''])[0].trim() ? `<span class="gwa">${esc(r.w.match(W_ART)[0].trim())}</span>` : ''}<input class="inp gwi" data-i="${i}" autocomplete="off" autocapitalize="off" spellcheck="false" lang="${TGT_LOCALE}">` : `<b>${esc(r.w)}</b>`}</div></div>`).join('')}</div>
    ${TGT_CFG.chars ? `<div class="czum">${[...TGT_CFG.chars].map(c => `<button data-c="${c}">${c}</button>`).join('')}</div>${czumNote()}` : ''}
    <div class="row"><button class="pri" id="gwGo">${T('Ellenőrzés')}</button></div></div>`;
  let foc = app.querySelector('.gwi');
  app.querySelectorAll('.gwi').forEach(e => { e.onfocus = () => foc = e; e.onkeydown = ev => { if(ev.key === 'Enter'){ const n = app.querySelectorAll('.gwi'), k = [...n].indexOf(e); if(n[k + 1]) n[k + 1].focus(); else $('gwGo').click(); } }; });
  app.querySelectorAll('[data-c]').forEach(b => b.onmousedown = ev => { ev.preventDefault(); if(!foc) return; const p = foc.selectionStart || foc.value.length; foc.value = foc.value.slice(0, p) + b.dataset.c + foc.value.slice(p); foc.focus(); foc.setSelectionRange(p + 1, p + 1); });
  if(foc) foc.focus();
  $('gwGo').onclick = () => {
    const g = G(); let ok = 0;
    const res = rows.map((r, i) => { const v = (app.querySelector(`.gwi[data-i="${i}"]`) || {}).value; const c = gwCheck(r, v); if(c.ok) ok++;
      else if(g.words[r.w]){ g.words[r.w].weak = Date.now(); g.words[r.w].wkOk = 0; g.words[r.w].due = dayN() + 1; }
      return { r, v, c }; });
    save();
    app.innerHTML = `<div class="kz"><div class="kzbar"><span></span><span class="mut">✍️ ${T('{a} / {b} jó', {a:ok, b:rows.length})}</span><span></span></div>
      <div class="gw">${res.map(({ r, v, c }) => { const note = !c.ok ? `<span class="gwn">${v ? '✗ ' + esc(v) : '✗'}</span>` : c.near ? `<span class="gwn">${T('Majdnem: {w}', {w:esc(v)})}</span>` : '';
        return `<div class="gwr ${c.ok ? 'ok' : 'bad'}"><div>${esc(r.m)}${r.miss === 'n' ? note : ''}</div><div><b>${esc(r.w)}</b>${r.miss === 't' ? note : ''}</div></div>`; }).join('')}</div>
      <p class="center mut">${ok === rows.length ? T('Mind megvan!') + ' 🎉' : T('Ami nem ment, holnap újra jön.')}</p>
      <div class="row"><button class="pri" id="gwN">${T('Tovább')}</button></div></div>`;
    $('gwN').onclick = done;
    if(typeof okoSay === 'function' && ok === rows.length) try{ okoSay('p_clean', OKO_POS.clean, 'pos'); }catch(e){}
  };
}

// jól kirakott mondatban szereplő „elcsúszott” szó: 2 jó után lekerül az „Ezeken csúsztál el” listáról (bármelyik feladatban – 2026-12-31)
function gGood(toks){
  const g = G(), keys = new Map(Object.keys(g.words).filter(w=>g.words[w].weak).map(w=>[wKey(w), w]));
  let hit = false;
  new Set(toks.map(t=>keys.get(wKey(t))).filter(Boolean)).forEach(w=>{ const v = g.words[w]; v.wkOk = (v.wkOk || 0) + 1; if(v.wkOk >= 2){ delete v.weak; delete v.wkOk; } hit = true; });
  if(hit) save();
}
// kirakásnál rossz helyre tett szavak: ha a szó már tanult, „gyenge” jelet kap, és a következő ismétlésben előrébb jön
function gWeak(bad){
  const g = G(), keys = new Map(Object.keys(g.words).filter(w=>g.words[w].done).map(w=>[wKey(w), w]));
  let hit = false;
  bad.forEach(t=>{ const w = keys.get(wKey(t)); if(w){ g.words[w].weak = Date.now(); g.words[w].wkOk = 0; hit = true; } });
  if(hit) save();
}

// ---------- új nyelvtan bemutatása (2026-12-22) ----------
// Szintenként 2–4 lépés nyílik fokozatosan (gramSteps). Az első gyakorlás előtt Oko röviden bemutatja az új lépést:
// magyarázat, 3 példa, 3 kirakós próbamondat. Ami a kezdő szintig tart (felmérés), azt ismertnek vesszük.
// Ha a szinten belül elakad (az utolsó 6 mondatból 4 rossz), a bemutató egyszer újra feljön. Mindenkinek jár, nem prémium.
const gramKnownLv = () => { const g = G(); return g.gk != null ? g.gk : (S.profile && S.profile.startLv != null ? S.profile.startLv : (S.profile && S.profile.level) || 0); };
function gramPending(){
  const g = G(), sub = g.sub || 0, L = Math.min(10, Math.floor(sub / 10)), s = sub % 10;
  if(L <= gramKnownLv()) return null;
  const st = gramSteps(L), seen = g.gs || (g.gs = {});
  if(g.gre && seen[g.gre]){ const [l, j] = g.gre.split(':').slice(1).map(Number); if(st[j] && l === L) return { L, j, step:st[j], key:g.gre, again:true }; delete g.gre; }
  for(let j = 0; j < st.length; j++){
    if(s < Math.floor(j * 10 / st.length)) break;
    const key = `${TGT}:${L}:${j}`; if(!seen[key]) return { L, j, step:st[j], key };
  }
  return null;
}
function gramStuck(g){
  const w = g.win || []; if(w.length < 6) return;
  const bad = w.slice(-6).reduce((a, x) => a + x[0], 0), L = Math.min(10, Math.floor((g.sub || 0) / 10)), seen = g.gs || {};
  if(bad < 4 || g.greDay === today()) return;
  const st = gramSteps(L); for(let j = st.length - 1; j >= 0; j--){ const k = `${TGT}:${L}:${j}`; if(seen[k]){ g.gre = k; g.greDay = today(); return; } }
}
function gramGate(then){
  const p = gramPending(); if(!p) return false;
  gramIntro(p, then); return true;
}
async function gramIntro(p, then){
  const g = G(), ck = `${p.key}:${LANG}:2`; S.gic = S.gic || {};   // :2 = a pontos nyelvtani elnevezésekkel újraírt változat
  const done = () => { g.gs = g.gs || {}; g.gs[p.key] = Date.now(); if(p.again) delete g.gre; save(); then(); };
  kzTabs(false); app.classList.add('clean');
  let c = S.gic[ck];
  if(!c){
    app.innerHTML = `<div class="masc"><span class="mslot" data-size="48" data-mood="think"></span><span>${T('Oko előkészíti az új nyelvtant…')}</span></div>`;
    try{
      const sample = await claudeSample; if(!sample) throw { code:'unavailable' };
      const known = LV10().slice(0, p.L).join('; ') + (p.j ? '; ' + gramSteps(p.L).slice(0, p.j).join('; ') : '');
      const r = await sample(`You are a friendly ${TGT_NAME} teacher for an adult learner (native language ${LANG_NAME}) at level ${p.L} of 10. The learner now starts this new grammar step: ${p.step}. Already known: ${known}.
Write in simple ${LANG_NAME}:
- "title": the name of the step, 2–5 words;
- "explain": 2–4 short, simple sentences: what it is for and how it is built (a mini pattern is welcome, e.g. "habe + … + gekauft"), no heavy grammar terms;
- "examples": 3 short everyday ${TGT_NAME} sentences that use it, each with its ${LANG_NAME} translation;
- "drill": 3 more short ${TGT_NAME} sentences that practise exactly this step, for a word-tile exercise, with "verb" (the verb words as written) and "distractors" (3 similar wrong ${TGT_NAME} words).
${GTERM()} Use only common words and only grammar that is already known plus this step. ${TGT_CFG.variety}. ${typeof FAITH === 'function' ? FAITH() : ''}
Reply ONLY with compact JSON: {"title":"…","explain":"…","examples":[{"de":"${TGT_NAME}","hu":"${LANG_NAME}"}],"drill":[{"de":"${TGT_NAME}","hu":"${LANG_NAME}","verb":["…"],"distractors":["…"]}]}`, { modelTier:'default', maxTokens:1300 });
      const j = pickJson(r && r.text);
      if(!j || !j.explain || !Array.isArray(j.examples)) throw { code:'parse' };
      c = { title:String(j.title || p.step).slice(0, 60), explain:String(j.explain).slice(0, 600),
        ex:j.examples.filter(x => x && x.de && x.hu).slice(0, 3).map(x => ({ de:String(x.de), hu:String(x.hu) })),
        dr:(j.drill || []).filter(x => x && x.de && x.hu).slice(0, 3).map(x => ({ de:String(x.de), hu:String(x.hu), verb:(x.verb || []).map(String), dis:(x.distractors || []).map(String).slice(0, 4) })) };
      S.gic[ck] = c; save();
    }catch(e){ return then(); }                                   // ha most nem megy, a gyakorlás nem akad el – legközelebb újra próbálja
  }
  app.innerHTML = `<div class="masc"><span class="mslot" data-size="56" data-mood="happy"></span><span>${p.again ? T('Nézzük meg újra együtt, ez most nehezebben megy.') : T('Új nyelvtan jön! Előbb megmutatom, aztán kipróbáljuk.')}</span></div>
    <div class="card gram"><div style="flex:1"><div class="mut" style="font-size:13px">🎓 ${p.again ? T('Ismétlés') : T('Új nyelvtan')} · ${T('{n}. szint', {n:p.L})}</div>
      <h2 style="margin:4px 0 8px">${esc(c.title)}</h2><p style="margin:0 0 10px">${esc(c.explain)}</p>
      ${c.ex.map((x, i) => `<div class="gex"><button class="ghost gsay" data-i="${i}" aria-label="${T('Felolvasás')}">🔊</button><div><b>${esc(x.de)}</b><div class="mut">${esc(x.hu)}</div></div></div>`).join('')}</div></div>
    <div class="row">${c.dr.length ? `<button class="pri" id="gTry">${T('Kipróbálom')}</button>` : ''}<button id="gGo">${c.dr.length ? T('Kihagyom') : T('Értem, mehetünk')}</button></div>`;
  app.querySelectorAll('.gsay').forEach(b => b.onclick = () => say(c.ex[+b.dataset.i].de));
  $('gGo').onclick = done;
  if($('gTry')) $('gTry').onclick = () => {
    let queue = c.dr.map((x, i) => { const it = { id:Date.now() + i, de:x.de, hu:x.hu, forms:x.verb, extra:x.dis }; return { it, l:gLesson(c.title, it) }; });
    const N = queue.length, again = new Set(); let n = 0, okF = 0;
    const next = () => {
      if(!queue.length){
        app.innerHTML = `<div class="big"><span class="mslot" data-size="90" data-mood="happy"></span></div><h2 class="center">${okF} / ${N} ${T('elsőre jó')}</h2><p class="center mut">${esc(c.title)} – ${T('a gyakorlásban mostantól egyre többször jön.')}</p><div class="row"><button class="pri" id="gGo2">${T('Tovább')}</button></div>`;
        $('gGo2').onclick = done; return;
      }
      const x = queue[0];
      ask({ l:x.l, idx:0, ty:'sent', head:'🎓 ' + esc(c.title), progTxt:`${Math.min(n, N)} / ${N}`, prog:Math.min(n, N) / N, onQuit:done, clean:true, maxExtra:gDistr(),
        onDone: res => { queue.shift(); if(!again.has(x.it.id)){ n++; if(res.ok) okF++; } if(!res.ok){ again.add(x.it.id); queue.push(x); } next(); } });
    };
    next();
  };
}
// a Nyelvtan menüből visszanézhető: az eddigi bemutatók
function gramList(){
  const g = G(), seen = g.gs || {}, out = [];
  Object.keys(seen).filter(k => k.startsWith(TGT + ':')).forEach(k => { const c = (S.gic || {})[k + ':' + LANG + ':2']; if(c) out.push([k, c]); });
  return out.sort((a, b) => { const [, l1, j1] = a[0].split(':').map(Number), [, l2, j2] = b[0].split(':').map(Number); return l2 - l1 || j2 - j1; });
}

// Tesztpult: a mostani lépcső nyelvtani bemutatója azonnal (a kezdő szinttől és a „már láttad” jeltől függetlenül)
function gramTest(){
  const g = G(), sub = g.sub || 0, L = Math.min(10, Math.floor(sub / 10)), s = sub % 10, st = gramSteps(L);
  let j = 0; for(let i = 0; i < st.length; i++) if(s >= Math.floor(i * 10 / st.length)) j = i;
  if(!st[j]) return;
  gramIntro({ L, j, step:st[j], key:`${TGT}:${L}:${j}` }, toMenu);
}

// ---------- szókincs és szintlépés (2026-12-22) ----------
// A lépcső csak akkor nő, ha a szókincs eléri a következő lépcső sávját. Szókincs = tanult + „Ismerem” + a Szótárban ismert
// + a kezdő szint alatti szavak (a felmérés szerint ismertnek vesszük) + félig az Olvasó „ismerős” szavai (3 szövegben megértette).
// A napi új szó marad 2 / 3 (a mélység miatt); aki több szót tud, a Szóteszttel jelezheti.
function vocNeed(sub){
  const L = Math.min(10, Math.floor(sub / 10)), s = sub % 10, a = wordStart(L), b = L < 10 ? wordStart(L + 1) : wordStart(10) + 600;
  return Math.round(a + (b - a) * s / 10);
}
function vocSet(){
  const g = G(), set = new Set();
  Object.entries(g.words || {}).forEach(([w, v]) => { if(v.done) set.add(wKey(w)); });
  Object.keys((S.k && S.k.w) || {}).forEach(w => set.add(wKey(w)));
  if(typeof dKnownSet === 'function') dKnownSet().forEach(k => set.add(k));
  WORDS.slice(0, wordStart(gramKnownLv())).forEach(w => set.add(wKey(w)));
  return set;
}
function vocN(){
  const set = vocSet(); let half = 0;
  Object.entries(S.rf || {}).forEach(([k, ids]) => { if(ids.length >= 3 && !set.has(k)) half++; });
  return set.size + Math.floor(half / 2);
}
const vocOk = sub => S.unl || vocN() >= vocNeed(sub);
function vocGateHtml(){
  const g = G(); if(!g.vgate || (g.sub || 0) >= 100) return '';
  const need = vocNeed((g.sub || 0) + 1), have = vocN(); if(have >= need){ delete g.vgate; return ''; }
  return `<div class="sec"><h3>📚 ${T('Szókincs')}</h3><p style="margin:0 0 6px"><b>${have} / ${need}</b> ${T('szó a következő lépcsőhöz')}</p>
    <p class="mut" style="font-size:14px;margin:0 0 10px">${T('A nyelvtan jól megy, most a szókincs utolér. Ha már több szót ismersz, a Szóteszttel gyorsan jelezheted.')}</p>
    ${vtLeft() ? `<button class="ghost" id="vtGo">📝 ${T('Szóteszt')}</button>` : `<p class="mut" style="font-size:13px">${T('A mai szóteszteket elvégezted.')}</p>`}</div>`;
}
// Olvasó: ami egy szövegben nem kellett rákoppintani, az ott „megértett” szó; 3 különböző szöveg után ismerős
function rfMark(t){
  try{
    const r = R()[t.id], seen = new Set(Object.keys(r.words || {}));
    S.rf = S.rf || {};
    Object.entries(t.dict || {}).forEach(([k, d]) => {
      if(seen.has(k)) return;
      const key = wKey((d && d[1]) || k); if(!key || key.length < 2) return;
      const ids = S.rf[key] || (S.rf[key] = []); if(!ids.includes(t.id)){ ids.push(t.id); if(ids.length > 3) ids.splice(0, ids.length - 3); }
    });
    save();
  }catch(e){}
}
// ---------- Szóteszt: 20 szó a következő sávból; bejelöli, amit ismer; 3-at be kell írnia. Ha mind jó, mind ismert. ----------
const VT_DAY = 3;
function vtS(){ const g = G(); if(!g.vt || g.vt.d !== today()) g.vt = { d:today(), n:0 }; return g.vt; }
const vtLeft = () => S.unl ? 9 : Math.max(0, VT_DAY - vtS().n);
function vTest(){
  const g = G(), set = vocSet(), lim = vocNeed((g.sub || 0) + 1) + 200;
  const cand = WORDS.slice(0, lim).filter(w => !set.has(wKey(w)) && !(g.words[w] && g.words[w].done)).slice(0, 20);
  if(!cand.length){ box(T('Ezen a szinten nincs több ellenőrizhető szó.')); return; }
  kzTabs(false); app.classList.add('clean');
  const sel = new Set();
  app.innerHTML = `<div class="top czs"><button class="ghost bkc" id="quit">←</button><span>📝 ${T('Szóteszt')}</span><span></span></div>
    <div class="masc"><span class="mslot" data-size="44" data-mood="think"></span><span>${T('Jelöld meg, amelyik szót ismered. Hármat utána be kell írnod – ha mind jó, az összes bejelölt a tiéd.')}</span></div>
    <div class="otc vtg">${cand.map((w, i) => `<button class="pchip vtw" data-i="${i}">${esc(w)}</button>`).join('')}</div>
    <div class="row"><button class="pri" id="vtOk" disabled>${T('Kész')} (0)</button></div>`;
  $('quit').onclick = homeG;
  app.querySelectorAll('.vtw').forEach(b => b.onclick = () => { const i = +b.dataset.i; sel.has(i) ? sel.delete(i) : sel.add(i); b.classList.toggle('on', sel.has(i)); $('vtOk').disabled = !sel.size; $('vtOk').textContent = `${T('Kész')} (${sel.size})`; });
  $('vtOk').onclick = () => vtCheck([...sel].map(i => cand[i]));
}
async function vtCheck(marked){
  const g = G(), pick = marked.slice().sort(() => Math.random() - .5).slice(0, Math.min(3, marked.length));
  vtS().n++; save();
  app.innerHTML = `<div class="masc"><span class="mslot" data-size="48" data-mood="think"></span><span>${T('Oko előkészíti a próbát…')}</span></div>`;
  let mean = {};
  try{
    const sample = await claudeSample; if(!sample) throw { code:'unavailable' };
    const r = await sample(`Give the most common ${LANG_NAME} meaning (1–3 words) of each ${TGT_NAME} word. Reply ONLY with compact JSON: {"word":"meaning"}. Words: ${pick.map(w => JSON.stringify(w)).join(', ')}`, { modelTier:'default', maxTokens:200 });
    mean = pickJson(r && r.text) || {};
    if(!pick.every(w => mean[w])) throw { code:'parse' };
  }catch(e){ vtS().n--; save(); app.innerHTML = `<p class="center">${gErr(e)}</p><div class="row"><button id="hm">${T('Vissza')}</button></div>`; $('hm').onclick = homeG; return; }
  let i = 0, good = 0;
  const ask1 = () => {
    if(i >= pick.length) return vtEnd(marked, pick, good, mean);
    const w = pick[i], art = (w.match(W_ART) || [''])[0].trim();
    app.innerHTML = `<div class="top czs"><span></span><span>📝 ${T('Szóteszt')}</span><span>${i + 1} / ${pick.length}</span></div>
      <p class="center mut" style="margin:14px 0 4px">${T('Írd be a célnyelven:')}</p><div class="hu">${esc(mean[w])}</div>
      <p class="center">${art ? `<span class="gwa">${esc(art)}</span> ` : ''}<input id="vtIn" class="inp czin" autocomplete="off" autocapitalize="off" spellcheck="false"></p>
      ${TGT_CFG.chars ? `<div class="czum">${[...TGT_CFG.chars].map(c => `<button data-c="${c}">${c}</button>`).join('')}</div>${czumNote()}` : ''}
      <div class="fb" id="vtFb"></div><div class="row" id="vtB"><button class="pri" id="vtGo2">${T('Ellenőrzés')}</button></div>`;
    const inp = $('vtIn'); inp.focus(); inp.onkeydown = e => { if(e.key === 'Enter') $('vtGo2') && $('vtGo2').click(); };
    app.querySelectorAll('.czum button').forEach(b => b.onclick = () => { inp.value += b.dataset.c; inp.focus(); });
    $('vtGo2').onclick = () => {
      const res = gwCheck({ w, miss:'t' }, inp.value); if(res.ok) good++;
      $('vtFb').innerHTML = res.ok ? `<div class="okt">${res.near ? T('Majdnem jó – csak elírtad.') : T('Jó!')}</div>` : `<div class="badt">${T('Nem ez volt.')}</div><div class="mut">${T('Helyesen:')} <b>${esc(w)}</b></div>`;
      $('vtB').innerHTML = `<button class="pri" id="vtNx">${T('Tovább')}</button>`; $('vtNx').onclick = () => { i++; ask1(); };
    };
  };
  ask1();
}
function vtEnd(marked, pick, good, mean){
  const g = G(), all = good === pick.length, credit = all ? marked : pick.filter((w, i) => false);
  credit.forEach(w => { if(!g.words[w]) g.words[w] = { items:[], n:0 }; const r = g.words[w]; if(!r.done) r.done = Date.now(); r.known = true; r.vt = 1; if(mean[w] && !r.m) r.m = mean[w]; });   // már tanult szó dátuma nem frissül (különben „új”-nak látszana)
  g.queue = g.queue.filter(w => !credit.includes(w)); save();
  app.innerHTML = `<div class="big"><span class="mslot" data-size="90" data-mood="${all ? 'happy' : 'wave'}"></span></div>
    <h2 class="center">${all ? T('{n} szó ismertnek jelölve', {n:credit.length}) : T('{a} / {b} jó', {a:good, b:pick.length})}</h2>
    <p class="center mut">${all ? T('Szókincs: {a} / {b} szó a következő lépcsőhöz', {a:vocN(), b:vocNeed((g.sub || 0) + 1)}) : T('Lehet, hogy pár szó csak ismerősnek tűnt. Ezek a tanulás során jönnek – később újra próbálhatod.')}</p>
    <div class="row"><button class="pri" id="hm">${T('Vissza')}</button></div>`;
  $('hm').onclick = homeG;
}

// ---------- ismétlés: fokozatos beírás (2026-12-22) ----------
// 3. szinttől egyre több mondatban kell beírni: 1, 2, 3 hiányzó szót, a 7. szinttől egész mondatot is; ami nem beírós, kirakós.
// [beírós arány, hiányzó szavak száma, egész mondat arány] szintenként; a szinten belül a következő szint felé nő
const REV_TYPE = { 3:[.3,1,0], 4:[.5,1,0], 5:[.6,2,0], 6:[.7,3,0], 7:[.4,3,.3], 8:[.5,3,.5], 9:[.1,3,.9], 10:[.1,3,.9] };
function revMode(at){                                                  // at: más lépcső szerint (a Napi mix egy szinttel szelídebb)
  const sub = Math.max(0, at != null ? at : G().sub || 0), L = Math.min(10, Math.floor(sub / 10)), s = sub % 10;
  if(L < 3) return { m:'cz' };
  const a = REV_TYPE[L], b = REV_TYPE[Math.min(10, L + 1)], f = L < 10 ? s / 10 : 0;
  const gap = a[0] + (b[0] - a[0]) * f, full = a[2] + (b[2] - a[2]) * f, r = Math.random();
  if(r < full) return { m:'full', hint:L < 9 };                       // 9–10: súgó nélkül
  if(r < full + gap) return { m:'gap', n:a[1] };
  return { m:'tile' };
}
const gpW = t => czN(strip(t)), gpB = t => czBare(strip(t));
function gpNear(a, b){ const A = gpW(a), B = gpW(b); if(A === B) return 2; const tol = czTol(strip(b).length); return gpB(a) === gpB(b) || (tol > 0 && Math.min(czLev(A, B), czLev(gpB(a), gpB(b))) <= tol) ? 1 : 0; }
// o: mint a gCloze-nál (item, hint, progTxt, prog, onQuit, done) + n (hiányzó szavak) vagy full:true (+ hint: összekevert szavak)
function gGap(w, rec, o){
  const pk = czPick(w, rec, o.item);
  if(!pk) return gCloze(w, rec, o);
  const raw = pk.it.de.split(' '), words = raw.map(strip), isW = i => /[\p{L}\p{N}]/u.test(words[i] || '');
  let gaps = [];
  if(o.full) gaps = words.map((x, i) => i).filter(isW);
  else {
    const verb = (pk.it.verb || pk.it.forms || []).map(v => gpW(v));
    const order = pk.idx.concat(words.map((x, i) => i).filter(i => isW(i) && verb.includes(gpW(words[i])) && !pk.idx.includes(i)))
      .concat(words.map((x, i) => i).filter(isW).sort((a, b) => words[b].length - words[a].length));
    for(const i of order){ if(!gaps.includes(i)) gaps.push(i); if(gaps.length >= o.n) break; }
    gaps.sort((a, b) => a - b);
  }
  const pre = t => (t.match(/^[^\p{L}\p{N}]*/u) || [''])[0], post = t => (t.match(/[^\p{L}\p{N}]*$/u) || [''])[0];
  const tw = pk.idx.map(i => words[i]).join(' ');
  app.classList.add('clean');
  app.innerHTML = `<div class="top czs"><button class="ghost bkc" id="quit">←</button><span>${esc(o.head || T('Emlékszel?'))}</span><span>${o.progTxt || ''}</span></div>
    <div class="bar"><i style="width:${(o.prog || 0) * 100}%"></i></div>
    <p class="center mut" style="margin:6px 0 2px">${o.full ? T('Írd le az egész mondatot') : gaps.length > 1 ? T('Írd be a hiányzó szavakat') : T('Írd be a hiányzó szót')}</p>
    ${o.hint && !o.full ? `<p class="center czhint">💡 ${T('Segítség:')} <b>${esc(czHintPat(tw))}</b></p>` : ''}
    <div class="hu">${esc(pk.it.hu)}</div>
    ${o.full ? `${o.hintW ? `<p class="center mut" style="font-size:13px;margin:6px 0">${T('Ezekből a szavakból:')} ${words.filter((x, i) => isW(i)).slice().sort(() => Math.random() - .5).map(esc).join(' · ')}</p>` : ''}
      <textarea id="gpFull" class="inp gpfull" rows="2" autocomplete="off" autocapitalize="off" spellcheck="false"></textarea>`
      : `<div class="czde gpde">${raw.map((t, i) => gaps.includes(i) ? `${esc(pre(t))}<input class="inp gpi" data-i="${i}" style="width:${Math.max(3, words[i].length) * 0.7 + 1.2}em" autocomplete="off" autocapitalize="off" spellcheck="false">${esc(post(t))}` : esc(t)).join(' ')}</div>`}
    ${TGT_CFG.chars ? `<div class="czum">${[...TGT_CFG.chars].map(c => `<button data-c="${c}">${c}</button>`).join('')}</div>${czumNote()}` : ''}
    <div class="fb" id="czFb"></div>
    <div class="row" id="czBtns"><button class="pri" id="czOk">${T('Ellenőrzés')}</button></div>`;
  $('quit').onclick = o.onQuit || home;
  let focus = null;
  const ins = [...app.querySelectorAll('.gpi, #gpFull')];
  ins.forEach((e, k) => { e.onfocus = () => focus = e; e.onkeydown = ev => { if(ev.key === 'Enter' && !ev.shiftKey){ ev.preventDefault(); if(ins[k + 1]) ins[k + 1].focus(); else $('czOk') && $('czOk').click(); } }; });
  if(ins[0]){ ins[0].focus(); focus = ins[0]; }
  app.querySelectorAll('.czum button').forEach(b => b.onclick = () => { const e = focus || ins[0]; e.value += b.dataset.c; e.focus(); });
  const finish = (ok, near, alt, html) => {
    $('czFb').innerHTML = html;
    $('czBtns').innerHTML = `<button id="czSay" aria-label="${T('Felolvasás')}">🔊</button>${typeof spkBtn === 'function' ? spkBtn(pk.it.de) : ''}<button class="pri" id="czNx">${T('Tovább')}</button>`;
    $('czSay').onclick = () => say(pk.it.de);
    if(!ok) memWire(w, rec);
    $('czNx').onclick = () => o.done(ok || near, false, near && !ok, o.full && ok && !near);
  };
  $('czOk').onclick = async () => {
    $('czOk').disabled = true;
    if(o.full){
      const got = ($('gpFull').value || '').trim(), gw = got.split(/\s+/).filter(Boolean), want = words.filter((x, i) => isW(i));
      if(!gw.length){ $('czOk').disabled = false; return; }
      const sc = gw.length === want.length ? want.map((x, i) => gpNear(gw[i], x)) : null;
      const right = `<div class="mut">${T('Helyesen:')} <b>${esc(pk.it.de)}</b></div>`;
      if(sc && sc.every(v => v === 2)) return finish(true, false, false, `<div class="okt">${T('Pontosan így!')}</div>`);
      if(sc && sc.every(v => v >= 1)) return finish(false, true, false, `<div class="okt">${T('Majdnem jó – csak elírtad.')}</div>${right}`);
      // más szórenddel / szóval is lehet helyes: Oko röviden ellenőrzi
      $('czFb').innerHTML = `<p class="mut center">${T('Oko ellenőrzi…')}</p>`;
      let alt = false;
      try{ const sample = await claudeSample; if(sample){ const r = await sample(`A learner (native ${LANG_NAME}) translated this ${LANG_NAME} sentence into ${TGT_NAME}: "${pk.it.hu}". Model answer: "${pk.it.de}". Learner wrote: "${got}". Is the learner's sentence correct, natural ${TGT_NAME} with the same meaning (small spelling slips allowed)? Reply ONLY with JSON: {"ok":true or false}`, { modelTier:'default', maxTokens:30 }); const j = pickJson(r && r.text); alt = !!(j && j.ok === true); } }catch(e){}
      if(alt) return finish(true, false, true, `<div class="okt">${T('Így is helyes!')}</div><div class="mut">${T('A mintamondat:')} <b>${esc(pk.it.de)}</b></div>`);
      const mark = want.map((x, i) => (sc && sc[i]) || gw.some(g => gpNear(g, x) === 2) ? esc(x) : `<span class="gpbad">${esc(x)}</span>`).join(' ');
      return finish(false, false, false, `<div class="badt">${T('Nem egészen.')}</div><div class="mut">${T('Ezt írtad:')} ${esc(got)}</div><div class="mut">${T('Helyesen:')} <b>${mark}</b></div>${memBtn(rec)}`);
    }
    const el = app.querySelectorAll('.gpi'); let all2 = true, all1 = true;
    el.forEach(e => { const v = gpNear(e.value.trim(), words[+e.dataset.i]); e.classList.add(v === 2 ? 'gpok' : v === 1 ? 'gpnear' : 'gpbad'); e.disabled = true; if(v < 2) all2 = false; if(v < 1) all1 = false; });
    const right = `<div class="mut">${T('Helyesen:')} <b>${esc(pk.it.de)}</b></div>`;
    if(all2) return finish(true, false, false, `<div class="okt">${T('Jó!')}</div>`);
    if(all1) return finish(false, true, false, `<div class="okt">${T('Majdnem jó – csak elírtad.')}</div>${right}<div class="mut" style="font-size:13px">${T('Holnap segítséggel újra jön, hogy az írása is meglegyen.')}</div>`);
    finish(false, false, false, `<div class="badt">${T('Nem ez volt.')}</div>${right} · ${T('Holnap újra jön.')}${memBtn(rec)}`);
  };
}

// a különleges betűk gombjai alatt rövid magyarázat az első 7 tanulónapon, amíg megszokja (2026-12-23)
function czumNote(){
  const d = today(); S.czd = S.czd || [];
  if(!S.czd.includes(d)){ if(S.czd.length >= 7) return ''; S.czd.push(d); save(); }
  return `<p class="center mut czumh">(${T('Ezekkel a gombokkal beírhatod azokat a betűket, amelyek nincsenek a billentyűzeteden.')})</p>`;
}

// ---------- Tesztpult: mondatpróba (2027-01-01) ----------
// 10 szó a megadott szintek között egyenletesen, szavanként 3 mondat (összesen 30), a szokásos generálással és AI-ellenőrzéssel;
// az eredmény egy blokkban a vágólapra kerül, hogy Claude-nak beillesztve át lehessen nézni. A tanulási állapotot nem módosítja.
async function tpProbe(a, b){
  const N = 10, PER = 3, words = typeof WORDS !== 'undefined' ? WORDS : [];
  const picks = [];
  for(let i = 0; i < N; i++){
    const lv = a + (b - a) * (N > 1 ? i / (N - 1) : 0), sub = Math.min(100, Math.round(lv * 10) + 5);   // a szint közepe (az új nyelvtani lépés ott már több mondatban van)
    const hi = Math.min(words.length, Math.max(20, vocNeed(sub))), lo = Math.min(hi - 1, Math.max(0, vocNeed(Math.max(0, sub - 10))));
    let w = null; for(let t = 0; t < 20 && !w; t++){ const c = words[lo + Math.floor(Math.random() * Math.max(1, hi - lo))]; if(c && !picks.some(p => p.w === c)) w = c; }
    if(w) picks.push({ w, sub, lv:Math.round(lv * 10) / 10 });
  }
  const head = `Okoling mondatpróba · anyanyelv: ${LANG_NAME} (${LANG}) · tanult: ${TGT_NAME} (${TGT}) · szint ${a}–${b} · ${new Date().toISOString().slice(0, 16)}`;
  let out = head + '\n', done = 0;
  app.classList.remove('clean');
  const show = (txt, fin) => { app.innerHTML = `<div class="sec"><h3>🧪 ${T('Mondatpróba')}</h3><p class="mut">${fin ? '' : `${done} / ${picks.length} szó…`}</p>
    <textarea id="tpOut" class="inp" rows="18" style="width:100%;font-size:13px;font-family:monospace;text-align:left">${esc(txt)}</textarea>
    <div class="row">${fin ? `<button class="pri" id="tpCp">📋 Másolás</button>` : ''}<button id="tpBk">${T('Vissza')}</button></div></div>`;
    $('tpBk').onclick = home;
    if($('tpCp')) $('tpCp').onclick = () => { const t = $('tpOut'); t.select(); try{ navigator.clipboard.writeText(t.value); }catch(e){ try{ document.execCommand('copy'); }catch(x){} } $('tpCp').textContent = '✓ Kimásolva – illeszd be Claude-nak'; }; };
  show(out, false);
  window.okoProbe = true;   // a próba hívásai nem a napi tanulási keretből mennek
  try{
  for(const p of picks){
    try{
      const r = await genWord(p.w, p.sub, []);   // ugyanúgy, mint tanuláskor (5 mondat, újrapróba, pótlás)
      out += `\n[szint ${p.lv}] ${p.w} = ${r.meaning || '?'}${r.type ? ' (' + r.type + ')' : ''}\n`;
      (r.items || []).forEach((it, k) => { out += `  ${k + 1}. ${TGT.toUpperCase()}: ${it.de}\n     ${LANG.toUpperCase()}: ${it.hu}\n`; });
      if(r.conj && Object.keys(r.conj).length) out += `  ragozás: ${Object.entries(r.conj).map(([k, v]) => k + ' ' + v).join(', ')}\n`;
      if(r._st) out += `  szűrés: ${r._st}\n`;
    }catch(e){ out += `\n[szint ${p.lv}] ${p.w}: HIBA – ${e && (e.code || e.message) || e}${e && e.st ? ' (' + e.st + ')' : ''}\n`; }
    done++; show(out, false);
  }
  } finally { window.okoProbe = false; }
  show(out, true);
}
