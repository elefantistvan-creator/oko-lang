// Okoling – a 0-s kezdő első lépései (0–1. szint).
// Előre megírt mondatok (nincs várakozás, nincs Claude-hívás), hibamentes tanulás:
// előbb megmutatja, aztán fokozatosan eltűnik a súgás. A szavak formás puzzle-darabok:
// a darab formája jelzi a helyét (az ige csak a 2. helyre illik). Alapból néma, hang csak a 🔊-ra.
// A fő szkript (index.html) függvényeit használja: S, save, app, $, T, esc, say, home, LANG, Mascot.
'use strict';

const KZ_PRON_DE = { hu:{ Ich:'én', Du:'te' }, ro:{ Ich:'eu', Du:'tu' }, en:{ Ich:'I', Du:'you' } };
const KZ_FROM = { hu:['aus Ungarn','from Hungary'], ro:['aus Rumänien','from Romania'], en:['aus England','from England'], uk:['aus der Ukraine','from Ukraine'], ar:['aus Syrien','from Syria'], es:['aus Spanien','from Spain'], it:['aus Italien','from Italy'], fr:['aus Frankreich','from France'], pl:['aus Polen','from Poland'] };
const KZ_HOME = () => (KZ_FROM[LANG] || KZ_FROM.hu)[0];
// szavak jelentése a buborékhoz / szólistához
const KZ_WM_DE = {
  Ich:{ hu:'én', ro:'eu', en:'I' }, Du:{ hu:'te', ro:'tu', en:'you' },
  bin:{ hu:'vagyok', ro:'sunt', en:'am' }, bist:{ hu:'vagy', ro:'ești', en:'are' }, 'müde':{ hu:'fáradt', ro:'obosit', en:'tired' }, hier:{ hu:'itt', ro:'aici', en:'here' },
  'heiße':{ hu:'a nevem', ro:'mă numesc', en:'my name is' }, 'heißt':{ hu:'a neved', ro:'te numești', en:'your name is' },
  komme:{ hu:'jövök', ro:'vin', en:'come' }, kommst:{ hu:'jössz', ro:'vii', en:'come (you)' }, 'aus Ungarn':{ hu:'Magyarországról', ro:'din Ungaria', en:'from Hungary' }, 'aus Rumänien':{ hu:'Romániából', ro:'din România', en:'from Romania' }, 'aus England':{ hu:'Angliából', ro:'din Anglia', en:'from England' },
  heute:{ hu:'ma', ro:'azi', en:'today' }, morgen:{ hu:'holnap', ro:'mâine', en:'tomorrow' },
  habe:{ hu:'van nekem', ro:'am', en:'have' }, hast:{ hu:'van neked', ro:'ai', en:'have (you)' }, Hunger:{ hu:'éhség', ro:'foame', en:'hunger' }, Zeit:{ hu:'idő', ro:'timp', en:'time' }, Pause:{ hu:'szünet', ro:'pauză', en:'break' }
};
// 4 legelső szó; szavanként 5 mondat ugyanarra a mintára: Ki? · IGE · többi
const KZ_DE = [
  { id:'sein', show:'ich bin', m:{ hu:'vagyok', ro:'sunt', en:'I am' },
    when:{ hu:'Ezzel mutatkozol be, és ezzel mondod, milyen vagy.', ro:'Cu asta te prezinți și spui cum ești.', en:'You use this to introduce yourself and say how you are.' },
    forms:[['Ich','bin'],['Du','bist']],
    s:[ ['Ich','bin','{N}', { hu:'{N} vagyok.', ro:'Sunt {N}.', en:'I am {N}.' }],
        ['Ich','bin','müde', { hu:'Fáradt vagyok.', ro:'Sunt obosit.', en:'I am tired.' }],
        ['Du','bist','müde', { hu:'Fáradt vagy.', ro:'Ești obosit.', en:'You are tired.' }],
        ['Ich','bin','hier', { hu:'Itt vagyok.', ro:'Sunt aici.', en:'I am here.' }],
        ['Du','bist','hier', { hu:'Itt vagy.', ro:'Ești aici.', en:'You are here.' }] ] },
  { id:'heißen', show:'ich heiße', m:{ hu:'a nevem …', ro:'mă numesc …', en:'my name is …' },
    when:{ hu:'Így mondod meg a neved.', ro:'Așa îți spui numele.', en:'This is how you say your name.' },
    forms:[['Ich','heiße'],['Du','heißt']],
    s:[ ['Ich','heiße','{N}', { hu:'A nevem {N}.', ro:'Mă numesc {N}.', en:'My name is {N}.' }],
        ['Du','heißt','Anna', { hu:'A neved Anna.', ro:'Te numești Anna.', en:'Your name is Anna.' }],
        ['Du','heißt','Max', { hu:'A neved Max.', ro:'Te numești Max.', en:'Your name is Max.' }],
        ['Ich','heiße','{N}', { hu:'A nevem {N}.', ro:'Mă numesc {N}.', en:'My name is {N}.' }],
        ['Du','heißt','Tom', { hu:'A neved Tom.', ro:'Te numești Tom.', en:'Your name is Tom.' }] ] },
  { id:'kommen', show:'ich komme', m:{ hu:'jövök', ro:'vin', en:'I come' },
    when:{ hu:'Így mondod, honnan jössz, vagy hogy mikor érkezel.', ro:'Așa spui de unde vii sau când ajungi.', en:'This is how you say where you come from or when you arrive.' },
    forms:[['Ich','komme'],['Du','kommst']],
    s:[ ['Ich','komme','{HOME}', { hu:'{HOMEHU} jövök.', ro:'Vin {HOMERO}.', en:'I come {HOMEEN}.' }],
        ['Ich','komme','heute', { hu:'Ma jövök.', ro:'Vin azi.', en:'I am coming today.' }],
        ['Du','kommst','heute', { hu:'Ma jössz.', ro:'Vii azi.', en:'You are coming today.' }],
        ['Ich','komme','morgen', { hu:'Holnap jövök.', ro:'Vin mâine.', en:'I am coming tomorrow.' }],
        ['Du','kommst','morgen', { hu:'Holnap jössz.', ro:'Vii mâine.', en:'You are coming tomorrow.' }] ] },
  { id:'haben', show:'ich habe', m:{ hu:'van nekem', ro:'am', en:'I have' },
    when:{ hu:'A németben éhséged és időd „van”: Ich habe Hunger = éhes vagyok.', ro:'În germană foamea și timpul le „ai”: Ich habe Hunger = mi-e foame.', en:'In German you "have" hunger: Ich habe Hunger = I am hungry.' },
    forms:[['Ich','habe'],['Du','hast']],
    s:[ ['Ich','habe','Hunger', { hu:'Éhes vagyok.', ro:'Mi-e foame.', en:'I am hungry.' }],
        ['Du','hast','Hunger', { hu:'Éhes vagy.', ro:'Ți-e foame.', en:'You are hungry.' }],
        ['Ich','habe','Zeit', { hu:'Van időm.', ro:'Am timp.', en:'I have time.' }],
        ['Du','hast','Zeit', { hu:'Van időd.', ro:'Ai timp.', en:'You have time.' }],
        ['Ich','habe','Pause', { hu:'Szünetem van.', ro:'Am pauză.', en:'I have a break.' }] ] }
];
// ukrán és arab anyanyelvűeknek (a német kezdő rész az ő nyelvükön is – nem angolul)
(() => {
  const P = { uk:{ Ich:'я', Du:'ти' }, ar:{ Ich:'أنا', Du:'أنت' } };
  const WM = {
    Ich:['я','أنا'], Du:['ти','أنت'], bin:['є (я)','أكون'], bist:['є (ти)','تكون'], 'müde':['втомлений','متعب'], hier:['тут','هنا'],
    'heiße':['мене звати','اسمي'], 'heißt':['тебе звати','اسمك'], komme:['приходжу, приїжджаю','آتي'], kommst:['приходиш','تأتي'],
    'aus Ungarn':['з Угорщини','من المجر'], 'aus Rumänien':['з Румунії','من رومانيا'], 'aus England':['з Англії','من إنجلترا'],
    'aus der Ukraine':['з України','من أوكرانيا'], 'aus Syrien':['із Сирії','من سوريا'],
    heute:['сьогодні','اليوم'], morgen:['завтра','غدًا'], habe:['маю','عندي'], hast:['маєш','عندك'], Hunger:['голод','جوع'], Zeit:['час','وقت'], Pause:['перерва','استراحة']
  };
  const W = {
    sein:{ m:['я є','أنا (أكون)'], when:['Цим ти представляєшся і кажеш, який ти. Увага: в українській «є» часто пропускають («Я втомлений»), у німецькій – ніколи: Ich bin müde.','بهذا تقدّم نفسك وتقول كيف حالك. انتبه: في العربية نقول «أنا متعب» بلا فعل، أما في الألمانية فالفعل ضروري: Ich bin müde.'],
      s:[['Я {N}.','أنا {N}.'],['Я втомлений.','أنا متعب.'],['Ти втомлений.','أنت متعب.'],['Я тут.','أنا هنا.'],['Ти тут.','أنت هنا.']] },
    'heißen':{ m:['мене звати …','اسمي …'], when:['Так ти кажеш своє ім\'я. Дослівно: «я зовуся».','هكذا تقول اسمك. حرفيًا: «أُسمّى».'],
      s:[['Мене звати {N}.','اسمي {N}.'],['Тебе звати Анна.','اسمك آنا.'],['Тебе звати Макс.','اسمك ماكس.'],['Мене звати {N}.','اسمي {N}.'],['Тебе звати Том.','اسمك توم.']] },
    kommen:{ m:['я приходжу / приїжджаю','آتي'], when:['Так ти кажеш, звідки ти, або коли приходиш.','هكذا تقول من أين أنت أو متى تأتي.'],
      s:[['Я {HOMEN}.','أنا {HOMEN}.'],['Я прийду сьогодні.','سآتي اليوم.'],['Ти прийдеш сьогодні.','ستأتي اليوم.'],['Я прийду завтра.','سآتي غدًا.'],['Ти прийдеш завтра.','ستأتي غدًا.']] },
    haben:{ m:['я маю','عندي'], when:['У німецькій голод і час «мають»: Ich habe Hunger = я голодний (дослівно «маю голод»).','في الألمانية «تملك» الجوع والوقت: Ich habe Hunger = أنا جائع (حرفيًا «عندي جوع»).'],
      s:[['Я голодний.','أنا جائع.'],['Ти голодний.','أنت جائع.'],['У мене є час.','عندي وقت.'],['У тебе є час.','عندك وقت.'],['У мене перерва.','عندي استراحة.']] }
  };
  ['uk','ar'].forEach((L, n) => {
    KZ_PRON_DE[L] = P[L];
    Object.entries(WM).forEach(([k, v]) => { if(!KZ_WM_DE[k]) KZ_WM_DE[k] = {}; KZ_WM_DE[k][L] = v[n]; });
    KZ_DE.forEach(w => { const x = W[w.id]; if(!x) return; w.m[L] = x.m[n]; w.when[L] = x.when[n]; w.s.forEach((s, i) => { s[3][L] = x.s[i][n]; }); });
  });
})();
// a tanult nyelv kezdő csomagja: a német itt fent, a többi a kezdo.<nyelv>.js-ben (KZ_SETS)
window.KZ_SETS = window.KZ_SETS || {};
KZ_SETS.de = { pron:KZ_PRON_DE, wm:KZ_WM_DE, words:KZ_DE, low:true, langs:['hu','ro','en','uk','ar'] };
const KZ_SET = KZ_SETS[TGT] || null;
const KZ_PRON = KZ_SET ? KZ_SET.pron : KZ_PRON_DE, KZ_WM = KZ_SET ? KZ_SET.wm : KZ_WM_DE, KZ = KZ_SET ? KZ_SET.words : KZ_DE;
const KZ_STEPS = [1, 3, 7, 21];                          // ismétlés: ennyi nap múlva jön vissza egy szó
const DAY = 86400000;
const kzToday = () => { const d = new Date(); return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate(); };
const kzL = () => (KZ_SET && KZ_SET.langs.includes(LANG)) ? LANG : (KZ_SET && KZ_SET.langs.includes('en') && TGT !== 'en') ? 'en' : 'hu';   // a kezdő rész szövegei: magyar, román, angol (ukránul és arabul is; a többi nyelv egyelőre angolul)

function K(){
  if(!S.k) S.k = { w:{}, ex:{}, day:kzToday(), newToday:0, revToday:0 };
  if(S.k.day !== kzToday()){ S.k.day = kzToday(); S.k.newToday = 0; S.k.revToday = 0; }
  return S.k;
}
// a kezdő rész csak annak jár, akinek még nincs Gyakorlóban tanult szava (régi mentésnél a tanult szavai ne bújjanak a kezdő rész mögé)
const kzOldWords = () => !!(S.g && S.g.words && Object.values(S.g.words).filter(v => v.done).length >= 4);
const kzActive = () => !!(KZ_SET && S.profile && S.profile.level != null && S.profile.level <= 1 && !(S.k && S.k.grad) && !kzOldWords());
const kzDaily = () => Math.max(0, (S.premium ? 3 : 2) + xMore() - (S.g && S.g.day === kzToday() ? (S.g.newToday || 0) : 0));   // közös napi adag a Gyakorlóval   // + teszt-ráadás prémiumban (gyakorlo.js: xMore)
const kzNewLeft = () => S.unl ? 99 : Math.max(0, kzDaily() - K().newToday);
const kzNextNew = () => KZ.filter(w => !K().w[w.id]);
const kzDue = () => KZ.filter(w => K().w[w.id] && K().w[w.id].due <= Date.now());
const kzKnown = () => { const k = K(); return Object.keys(k.w).length + Object.keys(k.ex).length; };
const kzTabs = show => {};   // a fülsor helyett menüoldal van (index.html: homeMenu)

// a mondat darabjai a tanuló nevével / országával
function kzSent(s){
  const name = (S.profile && S.profile.name) || 'Anna', home = KZ_HOME();
  const fill = x => x.replace('{N}', name).replace('{HOME}', home);
  if(!IS_DE) return { p:[fill(s[0]), fill(s[1]), fill(s[2])], nat:s[3][kzL()].replace('{N}', name) };
  const nat = s[3][kzL()].replace('{N}', name).replace('{HOMEHU}', LANG === 'ro' ? 'Romániából' : 'Magyarországról').replace('{HOMERO}', LANG === 'ro' ? 'din România' : 'din Ungaria').replace('{HOMEEN}', (KZ_FROM[LANG] || KZ_FROM.en)[1]).replace('{HOMEN}', { uk:'з України', ar:'من سوريا', pl:'z Polski' }[LANG] || '');
  return { p:[fill(s[0]), fill(s[1]), fill(s[2])], nat };
}
const kzMeaning = w => KZ_WM[w] ? KZ_WM[w][kzL()] : null;

// ---------- kezdőképernyő: egy nagy gomb ----------
function homeK(){
  kzTabs(false);
  const k = K(), name = S.profile ? esc(S.profile.name) : '';
  const left = Math.min(kzNewLeft(), kzNextNew().length), due = kzDue(), n = kzKnown();
  if(!kzNextNew().length && !due.length){
    app.innerHTML = `<div class="kz"><div class="kzbar"><button class="ghost" id="kMenu">☰</button></div>
      <div class="big"><span class="mslot" data-size="110" data-mood="happy"></span></div>
      <h2 class="center">${T('Az első lépések megvannak!')}</h2>
      <p class="center mut">${T('Innen a Gyakorló folytatja, ugyanígy, szavanként.')}</p>
      <button class="pri kzgo" id="kGrad">${T('Tovább')}</button>
      <p class="center"><button class="link" id="kList">${T('{n} szót tudsz már', {n})}</button></p></div>`;
    $('kGrad').onclick = ()=>{ k.grad = true; S.profile.level = Math.max(S.profile.level || 0, 2); delete S.g; save(); kzTabs(true); home(); };
  } else {
    const todo = left || due.length;
    app.innerHTML = `<div class="kz"><div class="kzbar"><button class="ghost" id="kMenu">☰</button></div>
      <div class="big"><span class="mslot" data-size="110" data-mood="wave"></span></div>
      <h2 class="center">${todo ? T('Szia, {n}!', {n:name}) : T('Mára megvan, {n}!', {n:name})}</h2>
      ${todo ? `<button class="pri kzgo" id="kGo">${T('Folytatás')}</button>`
             : `<p class="center mut">${T('Holnap jön a következő szó. Ismételni bármikor lehet.')}</p>${n ? `<button class="kzgo" id="kRev">${T('Ismétlés')}</button>` : ''}${kzNextNew().length ? xBtn('kMore') : ''}`}
      <p class="center"${n?'':' style="display:none"'}><button class="link" id="kList">${T('{n} szót tudsz már', {n})}</button></p></div>`;
    if($('kGo')) $('kGo').onclick = kzSession;
    if($('kRev')) $('kRev').onclick = ()=>kzPractice(()=>homeK());
    if($('kMore')) $('kMore').onclick = ()=>{ xAdd(); kzSession(); };
  }
  $('kMenu').onclick = ()=>{ S.tab = 'menu'; save(); home(); };
  $('kList').onclick = kzList;
}

// ---------- egy ülés: előbb az esedékes ismétlések, aztán az új szavak ----------
function kzSession(){
  const tasks = [ ...kzDue().map(w=>({ ty:'rev', w })), ...kzNextNew().slice(0, kzNewLeft()).map(w=>({ ty:'new', w })) ];
  const run = ()=>{
    const t = tasks.shift();
    if(!t) return kzEnd();
    if(t.ty === 'rev') kzReview(t.w, run);
    else kzIntro(t.w, ()=>kzWord(t.w, run), ()=>{
      // ismeri: bekerül a tanult szavak közé, de nem számít új szónak; helyette jöhet a következő
      K().w[t.w.id] = { at:Date.now(), step:1, due:Date.now() + KZ_STEPS[1]*DAY, known:true }; save();
      const more = kzNextNew().find(x => !tasks.some(tt => tt.w === x));
      if(more) tasks.push({ ty:'new', w:more });
      run();
    });
  };
  run();
}

// a szavak összefűzése: aposztróf után nincs szóköz (francia J'habite, J'ai)
const kzJ = a => a.join(' ').replace(/'\s+/g, "'");
// ---------- bemutató kártya ----------
function kzIntro(w, next, known){
  kzTabs(false);
  const L = kzL(), ex = kzSent(w.s[0]);
  app.innerHTML = `<div class="kz"><div class="kzbar"><button class="ghost" id="kBack">←</button><span class="mut">${T('Új szó')}</span><span></span></div>
    <div class="kzcard">
      <div class="big"><span class="mslot" data-size="70" data-mood="happy"></span></div>
      <div class="kzw">${esc(w.show)}</div><div class="kzm">${esc(w.m[L])}</div>
      <table class="kzt">${w.forms.map(([p,f])=>`<tr><td>${esc(KZ_PRON[L][p])}</td><td><b>${esc(kzJ([KZ_SET && !KZ_SET.low ? p : p.toLowerCase(), f]))}</b></td><td class="mut">${esc(kzMeaning(f)||'')}</td></tr>`).join('')}</table>
      <div class="kzex"><b>${esc(kzJ(ex.p))}.</b><br><span class="mut">${esc(ex.nat)}</span></div>
      <div class="tip">💬 ${esc(w.when[L])}</div>
    </div>
    <div class="row"><button id="kSnd" aria-label="${T('Felolvasás')}">🔊</button>${known ? `<button class="mkall" id="kKnown">${T('Ismerem a szót')}</button>` : ''}<button class="pri" id="kStart">${T('Kezdjük')}</button></div></div>`;
  $('kBack').onclick = homeK;
  $('kSnd').onclick = ()=>say(w.forms.map(([p,f])=>kzJ([p,f])).join('. ') + '. ' + kzJ(ex.p));
  $('kStart').onclick = next;
  if(known) $('kKnown').onclick = known;
}

// ---------- egy szó: 5 mondat, fokozatosan kevesebb súgással ----------
function kzWord(w, next){
  let r = 0, firstOk = 0;
  const go = ()=>{
    if(r >= w.s.length) return wordDone();
    kzRound(w, r, false, ok=>{ if(ok) firstOk++; r++; go(); });
  };
  const wordDone = ()=>{
    const k = K();
    if(!k.w[w.id]){ k.w[w.id] = { at:Date.now(), step:0, due:Date.now() + KZ_STEPS[0]*DAY }; k.newToday++; }
    save();
    app.innerHTML = `<div class="kz"><div class="big"><span class="mslot" data-size="110" data-mood="happy"></span></div>
      <h2 class="center">${esc(w.show)} ✓</h2><p class="center mut">${T('Ez már a tiéd.')} ${T('{n} szót tudsz már', {n:kzKnown()})}</p>
      <button class="pri kzgo" id="kNx">${T('Tovább')}</button></div>`;
    $('kNx').onclick = next;
  };
  go();
}

// ismétlés: esedékes szó 2 mondata, súgás nélkül
function kzReview(w, next){
  const pick = w.s.slice().sort(()=>Math.random()-0.5).slice(0, 2);
  let i = 0, allOk = true;
  const go = ()=>{
    if(i >= pick.length){
      const k = K(), rec = k.w[w.id];
      if(allOk) rec.step = Math.min(rec.step + 1, KZ_STEPS.length - 1);
      rec.due = Date.now() + KZ_STEPS[rec.step]*DAY; k.revToday++; save();
      return next();
    }
    kzRound(w, w.s.indexOf(pick[i]), true, ok=>{ if(!ok) allOk = false; i++; go(); });
  };
  go();
}

// szabad gyakorlás a tanult szavakból (5 mondat)
function kzPractice(after){
  const learned = KZ.filter(w => K().w[w.id]);
  if(!learned.length) return after();
  const items = learned.flatMap(w => w.s.map((_,i)=>({ w, i }))).sort(()=>Math.random()-0.5).slice(0, 5);
  const go = ()=>{ const x = items.shift(); if(!x) return after(); kzRound(x.w, x.i, true, ()=>{ K().revToday++; save(); go(); }); };
  go();
}

// ---------- egy mondat: formás puzzle ----------
// darabformák: a = Ki? (jobbra fül), b = IGE (balra bemélyedés + jobbra fül), c = többi (balra bemélyedés)
const KZ_SHAPE = ['a', 'b', 'c'];
function kzRound(w, idx, review, done){
  kzTabs(false);
  const sObj = kzSent(w.s[idx]), parts = sObj.p;
  const ghost = review ? [] : idx === 0 ? [0,1,2] : idx === 1 ? [1] : [];
  // 4. mondattól (és ismétlésnél) a „többi” helyre két egyforma formájú darab közül kell választani a jelentés alapján
  let alt = null;
  if(review || idx >= 3){
    const others = w.s.map(x=>kzSent(x).p[2]).filter(x => x !== parts[2]);
    if(others.length) alt = others[Math.floor(Math.random()*others.length)];
  }
  const pieces = parts.map((t,i)=>({ t, k:String(i), sh:KZ_SHAPE[i] }));
  if(alt) pieces.push({ t:alt, k:'x', sh:'c' });
  pieces.sort(()=>Math.random()-0.5);
  let filled = 0, mistakes = 0;
  app.innerHTML = `<div class="kz"><div class="kzbar"><button class="ghost" id="kBack">←</button><span class="mut">${esc(w.show)}</span><span id="kOko" class="kzoko"></span></div>
    <div class="kzq">${esc(sObj.nat)}</div>
    <div class="kzvaz">${parts.map((t,i)=>`<span class="pz s-${KZ_SHAPE[i]} slot" data-i="${i}"><span class="tx${ghost.includes(i)?' gh':''}">${esc(t)}</span></span>`).join('')}</div>
    <div class="kzlab">${!review && idx < 2 ? `<span>${T('Ki?')}</span><span>${T('IGE')}</span><span>${T('többi')}</span>` : ''}</div>
    <div class="kztray" id="kTray">${pieces.map(p=>`<button class="pz s-${p.sh}" data-k="${p.k}">${esc(p.t)}</button>`).join('')}</div>
    <div id="kFb"></div></div>`;
  const oko = Mascot($('kOko'), { size:58 }); oko.read(app.querySelector('.kzq')); const moodT0 = performance.now();
  const hand = !review && idx === 0 && typeof guideHandWanted === 'function' && guideHandWanted();   // legelső feladat: kéz mutatja, mire koppints
  if(hand) guideHand(app.querySelector('#kTray .pz[data-k="0"]'));
  $('kOko').style.pointerEvents = 'auto'; $('kOko').onclick = ()=>okoSheet({ de:kzJ(parts), hu:sObj.nat });   // koppintás Okóra: kérdezés (prémium)
  $('kBack').onclick = homeK;
  app.querySelectorAll('#kTray .pz').forEach(b=>b.onclick = ()=>{
    if(b.dataset.k === String(filled)){
      const slot = app.querySelector(`.slot[data-i="${filled}"]`);
      slot.classList.add('on'); slot.querySelector('.tx').classList.remove('gh');
      b.remove(); filled++; oko.react('nod', 600);
      if(hand){ const nx = app.querySelector(`#kTray .pz[data-k="${filled}"]`); if(nx) guideHand(nx); }
      if(filled === 3) finish();
    } else {
      // hibamentes: nem büntet, csak megmozdul, és a jó darab felvillan
      mistakes++; oko.react('sad', 900); if(window.OkoMood) OkoMood.answer(false, false, false, performance.now() - moodT0);
      b.classList.remove('wig'); void b.offsetWidth; b.classList.add('wig');
      const good = app.querySelector(`#kTray .pz[data-k="${filled}"]`);
      if(good){ good.classList.remove('glow'); void good.offsetWidth; good.classList.add('glow'); }
    }
  });
  const finish = ()=>{
    if(hand) guideHandDone();
    oko.react('happy', 2000); if(window.OkoMood) OkoMood.answer(true, mistakes > 0, false, performance.now() - moodT0);
    const k = K();
    parts.forEach((t,i)=>{ if(i === 2 && KZ_WM[t]) k.ex[t] = 1; });     // új „többi” szavak (müde, hier, heute…) a szólistába
    save();
    const tray = $('kTray'); if(tray) tray.style.display = 'none';
    const de = kzJ(parts) + '.';
    const wm = parts.map(t=>{ const m = kzMeaning(t); return m ? `<b>${esc(t)}</b> = ${esc(m)}` : `<b>${esc(t)}</b>`; }).join(' · ');
    $('kFb').innerHTML = `<div class="kzok"><div class="kzde">${esc(de)} <button id="kS2" aria-label="${T('Felolvasás')}">🔊</button></div><div class="kzwm">${wm}</div></div>
      <button class="pri kzgo" id="kNx">${T('Tovább')}</button>`;
    $('kS2').onclick = ()=>say(de);
    $('kNx').onclick = ()=>done(mistakes === 0);
  };
}

// ---------- ülés vége, Befejeztem, napi összegzés ----------
function kzEnd(){
  const n = kzKnown();
  app.innerHTML = `<div class="kz"><div class="big"><span class="mslot" data-size="110" data-mood="happy"></span></div>
    <h2 class="center">${T('Mára ennyi!')}</h2><p class="center mut">${T('Ismételni bármikor lehet.')}</p>
    <div class="row"><button id="kMore"${n?'':' disabled'}>${T('Még ismétlek')}</button><button class="pri" id="kFin">${T('Befejeztem')}</button></div></div>`;
  $('kMore').onclick = ()=>kzPractice(kzEnd);
  $('kFin').onclick = kzSummary;
}
// (ide jön majd az ingyenes változatban a napi egy reklám, a Befejeztem gomb után)
function kzSummary(){
  const k = K();
  app.innerHTML = `<div class="kz"><div class="big"><span class="mslot" data-size="110" data-mood="wave"></span></div>
    <h2 class="center">${T('A mai napod')}</h2>
    <div class="kzsum"><div><b>${k.newToday}</b><span>${T('új szó')}</span></div><div><b>${k.revToday}</b><span>${T('ismétlés')}</span></div><div><b>${kzKnown()}</b><span>${T('szó a tiéd')}</span></div></div>
    <button class="pri kzgo" id="kOk">${T('Rendben')}</button></div>`;
  $('kOk').onclick = homeK;
}

// ---------- saját szólista (ingyenes) ----------
function kzList(){
  kzTabs(false);
  const k = K(), L = kzL();
  const main = KZ.filter(w => k.w[w.id]);
  const ex = Object.keys(k.ex);
  app.innerHTML = `<div class="kz"><div class="kzbar"><button class="ghost" id="kBack">←</button><span class="mut">${T('Tanult szavak')}</span><span></span></div>
    <div class="sec">${!main.length && !ex.length ? '<p class="mut">'+T('Még üres.')+'</p>' : ''}
      ${main.map(w=>`<div class="kzli"><span><b>${esc(w.show)}</b> – ${esc(w.m[L])}${k.w[w.id].known ? ' <span class="mut">('+T('ismert')+')</span>' : ''}</span><button data-say="${esc(w.show)}">🔊</button></div>`).join('')}
      ${ex.map(t=>`<div class="kzli"><span><b>${esc(t)}</b> – ${esc(kzMeaning(t)||'')}</span><button data-say="${esc(t)}">🔊</button></div>`).join('')}</div></div>`;
  $('kBack').onclick = homeK;
  app.querySelectorAll('[data-say]').forEach(b=>b.onclick = ()=>say(b.dataset.say));
}
