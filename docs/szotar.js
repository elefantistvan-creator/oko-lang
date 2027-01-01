// Okoling – Szótár (összes szó, könyvespolc, porosodás), ismert szavak a mondatokból, menüoldal.
'use strict';

// ---------- ismert szavak a gyakorlómondatokból ----------
// Ha egy szót nem jelöl ismeretlennek, a Tovább gombbal ismerősként a szótárba kerül (2026-12-17 óta azonnal, nem 2 mondat után).
const D_STOP = new Set('der die das den dem des ein eine einen einem einer eines ich du er sie es wir ihr mich dich mir dir ihm ihn uns euch sich mein meine meinen meinem meiner dein deine deinen deinem sein seine ihre ihren unser unsere und oder aber ja nein nicht in im ins an am auf aus bei mit nach von vom zu zum zur für um ist bin bist sind seid war hat habe hast haben'.split(' '));
function gSeen(list, marked, confirmed, target){
  const g = G(); g.kw = g.kw || {};
  const learned = new Set(Object.keys(g.words).map(wKey)), known = new Set();
  list.forEach(({ t, m })=>{
    const k = wKey(t);
    if(!k || marked.has(t) || /^\d/.test(k) || learned.has(k) || k === wKey(target)) return;
    m = m || dSmall(k);
    const e = g.kw[k] || (g.kw[k] = { w:t, m:m || '', n:0, s:'' });
    if(m && !e.m) e.m = m;
    if(e.s !== list.sig){ e.n++; e.s = list.sig; }      // ugyanaz a mondat kétszer (újrapróbálás) csak egyszer számít
    if(confirmed) e.n = Math.max(e.n, 2);
    if(e.n >= 2){ if(!e.t) e.t = Date.now(); known.add(k); }
  });
  // ami így ismert lett, kikerül a tanulandók közül (mint az „Ismerem a szót” gombnál)
  if(known.size) g.queue = g.queue.filter(x => !known.has(wKey(x)));
  save();
}

// ---------- a leggyakoribb kis szavak előre beírt jelentése (ha a mondatgyártó kihagyja), token nélkül ----------
// több jelentés vesszővel; [magyar, román]
const D_SMALL = {
 der:['a, az (hímnem)','-ul, cel (masculin)'], die:['a, az (nőnem, többes szám)','-a, cea (feminin, plural)'], das:['a, az (semleges); ez, az','-ul (neutru); acesta, asta'],
 den:['a, az (tárgy, hímnem)','pe (masculin, acuzativ)'], dem:['a, az (-nak, -nek, -val)','(dativ) lui, cu'], des:['a … -é','al, a (genitiv)'],
 ein:['egy','un, o'], eine:['egy','o, un'], einen:['egy (tárgy)','un (acuzativ)'], einem:['egy (-nak, -val)','unui, cu un'], einer:['egy (-nak, nőnem); egyik','unei; unul'],
 kein:['nem, semmilyen','niciun'], keine:['nem, semmilyen, nincs','nicio, niciun'], keinen:['nem, semmilyen (tárgy)','niciun (acuzativ)'],
 ich:['én','eu'], du:['te','tu'], er:['ő (férfi)','el'], sie:['ő (nő); ők; Ön','ea; ei; dumneavoastră'], es:['az, ő (semleges)','el, ea (neutru)'], wir:['mi','noi'], ihr:['ti; neki (nő); az ő…','voi; ei (dativ); ei (posesiv)'],
 mich:['engem','pe mine, mă'], dich:['téged','pe tine, te'], mir:['nekem','mie, îmi'], dir:['neked','ție, îți'], ihm:['neki (férfi)','lui, îi'], ihn:['őt (férfi)','pe el, îl'], uns:['minket, nekünk','pe noi, nouă, ne'], euch:['titeket, nektek','pe voi, vouă, vă'], sich:['magát, magukat','se, sine'],
 mein:['az én …-m','meu'], meine:['az én …-m','mea, mei'], dein:['a te …-d','tău'], deine:['a te …-d','ta, tăi'], sein:['lenni; az ő …-ja (férfi)','a fi; său'], seine:['az ő …-ja','sa, săi'], unser:['a mi …-nk','nostru'], euer:['a ti …-tok','vostru'],
 bin:['vagyok','sunt (eu)'], bist:['vagy','ești'], ist:['van','este, e'], sind:['vagyunk, vannak','suntem, sunt'], seid:['vagytok','sunteți'], war:['volt','a fost, era'], waren:['voltak, voltunk','au fost, erau'],
 habe:['van nekem','am'], hast:['van neked','ai'], hat:['van neki','are'], haben:['van nekünk/nekik; birtokol','avem, au; a avea'], hatte:['volt neki','avea'],
 wird:['lesz, válik','va fi, devine'], werden:['lesznek; válni','vor fi; a deveni'], kann:['tud, -hat, -het','poate'], muss:['kell','trebuie'], will:['akar','vrea'],
 und:['és','și'], oder:['vagy','sau'], aber:['de, viszont','dar'], denn:['mert; hát','pentru că; oare'], weil:['mert','pentru că'], dass:['hogy','că'], wenn:['ha, amikor','dacă, când'], als:['amikor; mint','când; decât, ca'], ob:['hogy -e','dacă'], sondern:['hanem','ci'],
 nicht:['nem','nu'], ja:['igen; hiszen','da; doar'], nein:['nem','nu'], auch:['is','și, de asemenea'], noch:['még','încă'], schon:['már','deja'], nur:['csak','doar'], sehr:['nagyon','foarte'], so:['így, olyan','așa, atât de'], dann:['aztán, akkor','apoi, atunci'], hier:['itt','aici'], da:['ott, itt; mivel','acolo, aici; deoarece'], dort:['ott','acolo'], jetzt:['most','acum'], heute:['ma','azi'], morgen:['holnap; reggel','mâine; dimineață'], gestern:['tegnap','ieri'], immer:['mindig','mereu'], gern:['szívesen','cu plăcere'], gerne:['szívesen','cu plăcere'], viel:['sok','mult'], mal:['egyszer; -szor','o dată; ori'],
 in:['-ban, -ben; -ba, -be','în'], im:['-ban, -ben (in dem)','în (în acel)'], ins:['-ba, -be (in das)','în (spre)'], an:['-on, -en; -hoz','la, pe'], am:['-on, -en (an dem); napon','la, pe (an dem)'], auf:['-on, -en, -ra, -re','pe'], aus:['-ból, -ből; ki','din'], bei:['-nál, -nél','la, lângă'], mit:['-val, -vel','cu'], nach:['után; -ba, -be (városba, haza)','după; spre, la'], von:['-tól, -től; -ról, -ről','de la, de'], vom:['-tól, -től (von dem)','de la (von dem)'], zu:['-hoz, -hez; túl','la; prea'], zum:['-hoz, -hez (zu dem)','la (zu dem)'], zur:['-hoz, -hez (zu der)','la (zu der)'], für:['-ért, számára','pentru'], um:['körül; -kor','în jurul; la (ora)'], über:['fölött; -ról, -ről','deasupra; despre'], unter:['alatt','sub'], vor:['előtt','înainte de, în fața'], hinter:['mögött','în spatele'], neben:['mellett','lângă'], ohne:['nélkül','fără'], bis:['-ig','până'], seit:['óta','de (când)'],
 wer:['ki','cine'], was:['mi, mit','ce'], wo:['hol','unde'], wann:['mikor','când'], wie:['hogyan, milyen; mint','cum; ca'], warum:['miért','de ce'], woher:['honnan','de unde'], wohin:['hová','încotro'],
 man:['az ember (általános alany)','se, omul'], alles:['minden','tot'], nichts:['semmi','nimic'], etwas:['valami','ceva']
};
const D_SMALL_EN = {"der": "the (masculine)", "die": "the (feminine, plural)", "das": "the (neuter); this, that", "den": "the (object, masculine)", "dem": "the (to/with …)", "des": "of the", "ein": "a, an", "eine": "a, an", "einen": "a, an (object)", "einem": "a, an (to/with …)", "einer": "a, an (to/with …, feminine); one", "kein": "no, not a", "keine": "no, not any", "keinen": "no, not a (object)", "ich": "I", "du": "you", "er": "he", "sie": "she; they; you (polite)", "es": "it", "wir": "we", "ihr": "you (plural); to her; her", "mich": "me", "dich": "you (object)", "mir": "to me", "dir": "to you", "ihm": "to him", "ihn": "him", "uns": "us, to us", "euch": "you, to you (plural)", "sich": "oneself, themselves", "mein": "my", "meine": "my", "dein": "your", "deine": "your", "sein": "to be; his", "seine": "his", "unser": "our", "euer": "your (plural)", "bin": "am", "bist": "are (du)", "ist": "is", "sind": "are", "seid": "are (ihr)", "war": "was", "waren": "were", "habe": "have", "hast": "have (du)", "hat": "has", "haben": "have; to have", "hatte": "had", "wird": "will be, becomes", "werden": "will be; to become", "kann": "can", "muss": "must, has to", "will": "wants", "und": "and", "oder": "or", "aber": "but", "denn": "because; then", "weil": "because", "dass": "that", "wenn": "if, when", "als": "when; than", "ob": "whether", "sondern": "but (rather)", "nicht": "not", "ja": "yes; after all", "nein": "no", "auch": "also, too", "noch": "still, yet", "schon": "already", "nur": "only", "sehr": "very", "so": "so, like this", "dann": "then", "hier": "here", "da": "there, here; since", "dort": "there", "jetzt": "now", "heute": "today", "morgen": "tomorrow; morning", "gestern": "yesterday", "immer": "always", "gern": "gladly, like to", "gerne": "gladly, like to", "viel": "a lot, much", "mal": "once; times", "in": "in; into", "im": "in the (in dem)", "ins": "into the (in das)", "an": "on, at; to", "am": "on the, at the (an dem); on (a day)", "auf": "on, onto", "aus": "from, out of", "bei": "at, near, with", "mit": "with", "nach": "after; to (town, home)", "von": "from; of, about", "vom": "from the (von dem)", "zu": "to; too", "zum": "to the (zu dem)", "zur": "to the (zu der)", "für": "for", "um": "around; at (time)", "über": "over; about", "unter": "under", "vor": "before, in front of", "hinter": "behind", "neben": "next to", "ohne": "without", "bis": "until", "seit": "since, for", "wer": "who", "was": "what", "wo": "where", "wann": "when", "wie": "how; like", "warum": "why", "woher": "where from", "wohin": "where to", "man": "one, you (in general)", "alles": "everything", "nichts": "nothing", "etwas": "something"};   // angolul beszélőknek

const dSmall = k => { const e = D_SMALL[k]; if(!e) return ''; return LANG === 'hu' ? e[0] : LANG === 'ro' ? e[1] : (D_SMALL_EN[k] || e[0]); };

// ---------- szólisták ----------
function dLearned(){   // ténylegesen megtanult szavak, tanulási sorrendben (a kezdő rész szavaival)
  const k = (S.k && S.k.w) || {}, L = kzL(), out = [];
  if(typeof KZ !== 'undefined') KZ.forEach(w=>{ if(k[w.id] && !k[w.id].known) out.push({ de:w.show, m:w.m[L], t:0, kz:true }); });
  const g = S.g || { words:{} };
  Object.entries(g.words || {}).filter(([,v])=>v.done && !v.known).sort((a,b)=>a[1].done - b[1].done)
    .forEach(([w,v])=>out.push({ de:w, m:v.m || '', t:v.done, rec:v }));
  return out;
}
function dAll(){       // a Szótár összes szava: tanult + „Ismerem” + mondatokból ismert
  const k = (S.k && S.k.w) || {}, L = kzL(), g = S.g || { words:{}, kw:{} };
  const out = dLearned().map((x,i)=>({ ...x, tag:'b', book:Math.floor(i/20) }));
  if(typeof KZ !== 'undefined') KZ.forEach(w=>{ if(k[w.id] && k[w.id].known) out.push({ de:w.show, m:w.m[L], t:0, tag:'k' }); });
  Object.entries(g.words || {}).filter(([,v])=>v.done && v.known).forEach(([w,v])=>out.push({ de:w, m:v.m || '', t:v.done, tag:'k' }));
  Object.values(g.kw || {}).filter(e=>e.n >= 2).forEach(e=>out.push({ de:e.w, m:e.m || dSmall(wKey(e.w)), t:e.t || 0, tag:'s' }));
  return out;
}
function dKnownSet(){ return new Set(dAll().map(x=>wKey(x.de))); }
const D_TAG = { b:'könyv', k:'ismert', s:'mondatokból' };

// ---------- Szótár: három külön menü – könyvespolc, tanult szavak, összes szó ----------
function homeD(){
  app.classList.remove('clean');
  const learned = dAll().filter(x=>x.tag==='b').length, all = dAll().length, books = Math.floor(dLearned().length / 20), dust = dDust();
  app.innerHTML = `<div class="masc"><span class="mslot" data-size="44" data-mood="wave"></span><span>${T('Itt gyűlik minden szó, amit már tudsz.')}</span></div>
    <div class="dmenu">
      <button class="dmb" id="dShelf"><span class="mic">📚</span><span><b>${T('Könyvespolc')}</b><br><span class="mut">${books ? T('{n} könyv', {n:books}) : T('Még {n} szó az első könyvig', {n:Math.max(0, 20 - dLearned().length)})}${dust ? ' · 🧹 '+T('poros') : ''}</span></span></button>
      <button class="dmb" id="dLearn"><span class="mic">📗</span><span><b>${T('Tanult szavaim')}</b><br><span class="mut">${T('{n} szó', {n:learned})}</span></span></button>
      <button class="dmb" id="dAllB"><span class="mic">📘</span><span><b>${T('Összes szó')}</b><br><span class="mut">${T('tanult, ismert és a mondatokból ismert · {n} szó', {n:all})}</span></span></button>
    </div>`;
  $('dShelf').onclick = dShelf;
  $('dLearn').onclick = ()=>dList('learn');
  $('dAllB').onclick = ()=>dList('all');
}
// kereséshez: kisbetű, ékezet nélkül (ß → ss), hogy „strasse” is megtalálja a „Straße”-t, „haz” a „ház”-at
const dNorm = t => String(t || '').toLowerCase().replace(/ß/g, 'ss').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
function dList(which, q){
  app.classList.remove('clean');
  S.dSort = S.dSort || 'learn';
  const base = which === 'learn' ? dAll().filter(x=>x.tag==='b') : dAll();
  const list = S.dSort === 'abc' ? base.slice().sort((a,b)=>wKey(a.de).localeCompare(wKey(b.de), TGT)) : base;
  app.innerHTML = `<div class="kz"><div class="kzbar"><button class="ghost" id="bk">←</button><span class="mut">${which === 'learn' ? T('Tanult szavaim') : T('Összes szó')}</span><span></span></div>
    ${base.length && typeof dCard === 'function' ? `<p class="mut dhint">👆 ${T('Koppints egy szóra: jelentés, ragozás, példák.')}</p>` : ''}
    <input id="dQ" class="inp dq" type="search" autocomplete="off" placeholder="🔍 ${T('Keresés mindkét nyelven…')}" value="${esc(q || '')}">
    <div class="dsort"><span class="mut">${T('{n} szó', {n:base.length})}</span>
      <span><button class="${S.dSort==='learn'?'on':''}" data-s="learn">${T('Tanulási sorrend')}</button><button class="${S.dSort==='abc'?'on':''}" data-s="abc">${T('ABC')}</button></span></div>
    <div class="sec" id="dL">${ base.length ? list.map((x, i)=>`<div class="kzli" data-i="${i}" data-q="${esc(dNorm(x.de) + ' ' + dNorm(x.m))}"><span><b>${esc(x.de)}</b>${atTag(x.de)}${x.m ? ' – '+esc(x.m) : ''}${which === 'all' ? ` <span class="mut dtag">${x.tag==='b' ? T('{n}. könyv', {n:x.book+1}) : T(D_TAG[x.tag])}</span>` : ''}</span><span class="dbt">${x.kz ? '' : `<button class="ghost" data-pr="${i}" aria-label="${x.tag==='b' ? T('Gyakorlom') : T('Tanulom')}" title="${x.tag==='b' ? T('Gyakorlom') : T('Tanulom')}">🎯</button>`}<button class="ghost" data-say="${esc(x.de)}" aria-label="${T('Felolvasás')}">🔊</button></span></div>`).join('')
      : `<p class="mut">${T('Még üres. A tanult és ismert szavaid itt gyűlnek.')}</p>`}</div><div id="dX"></div></div>`;
  $('bk').onclick = homeD;
  app.querySelectorAll('.dsort [data-s]').forEach(b=>b.onclick=()=>{ S.dSort = b.dataset.s; save(); dList(which, $('dQ').value); });
  app.querySelectorAll('[data-say]').forEach(b=>b.onclick=()=>say(b.dataset.say));
  // a szóra kattintva szókártya (2026-12-24)
  if(typeof dCard === 'function') app.querySelectorAll('#dL .kzli > span:first-child').forEach(sp => { sp.classList.add('ckgo'); sp.onclick = () => dCard(list[+sp.parentNode.dataset.i], () => dList(which, $('dQ') ? $('dQ').value : q)); });
  app.querySelectorAll('[data-pr]').forEach(b=>b.onclick=()=>dPractice(list[+b.dataset.pr], () => dList(which, $('dQ') ? $('dQ').value : q)));
  // keresés: a célnyelvi szóban és az anyanyelvi jelentésben is; a még nem tanult szavak közül is ajánl (célnyelvi egyezés)
  const filt = () => {
    const v = dNorm($('dQ').value.trim()); let n = 0;
    app.querySelectorAll('#dL .kzli').forEach(r => { const ok = !v || r.dataset.q.includes(v); r.style.display = ok ? '' : 'none'; if(ok) n++; });
    const known = dKnownSet(), g = G(), extra = v.length >= 3 ? (typeof WORDS !== 'undefined' ? WORDS : []).filter(w => dNorm(w).includes(v) && !known.has(wKey(w)) && !(g.words[w] && g.words[w].done)).slice(0, 5) : [];
    $('dX').innerHTML = (v && !n && !extra.length ? `<p class="mut center">${T('Nincs találat.')}</p>` : '')
      + (extra.length ? `<div class="mkh" style="margin-top:12px">${T('Még nem tanult')}</div>` + extra.map((w, i) => `<div class="kzli"><span><b>${esc(w)}</b></span><button class="ghost" data-nw="${i}">🎯 ${T('Tanulom')}</button></div>`).join('') : '');
    $('dX').querySelectorAll('[data-nw]').forEach(b => b.onclick = () => dPractice({ de:extra[+b.dataset.nw], tag:'n' }));
  };
  $('dQ').oninput = filt; if(q) filt();
}
// 🎯 a szótárból: tanult szó → egy felidéző kipontozás; ismert / mondatokból ismert / még nem tanult szó → most megtanulja
function dPractice(x, back){
  const g = G(); if(!x) return;
  const rec = g.words[x.de];
  if(x.tag === 'b' && rec && rec.items && rec.items.length){
    return gCloze(x.de, rec, { head:T('Emlékszel?'), nearHint:true, onQuit:back || homeD, done: (ok, sk, near) => { if(!ok){ rec.weak = Date.now(); rec.due = dayN() + 1; } else if(near && typeof srsNear === 'function') srsNear(rec); else delete rec.weak; save(); (back || homeD)(); } });
  }
  // ismertnek jelöltből újra tanulandó: kikerül az ismertek közül, és a sor elejére áll
  if(rec && rec.known){ delete rec.known; delete rec.done; }
  if(g.kw){ const k = wKey(x.de); if(g.kw[k]) delete g.kw[k]; }
  const w = (g.queue || []).find(z => wKey(z) === wKey(x.de)) || (typeof WORDS !== 'undefined' && WORDS.find(z => wKey(z) === wKey(x.de))) || x.de;
  g.queue = [w].concat((g.queue || []).filter(z => z !== w));
  save(); learnWord(w);
}

// ---------- könyvespolc ----------
// 20 szó = egy kopottas könyv; 10 könyv (200 szó) = egy szebb, összekötött kötet és szebb polc
// gyors első eredmény: 60 szóig minden 10 szó után egy füzet; a második 10 szóval a füzetből könyv lesz (20 szó)
const D_FUZ_UNTIL = 60;
const dFuzIdx = n => n < D_FUZ_UNTIL && n % 20 >= 10 ? Math.floor(n / 20) : null;   // a félkész könyv sorszáma, ha most füzet áll a polcon
const dNextAt = n => n < D_FUZ_UNTIL ? (Math.floor(n / 10) + 1) * 10 : (Math.floor(n / 20) + 1) * 20;
function dDust(){
  const g = S.g; if(!g || dLearned().length < 20 || !srsDue().length) return 0;   // por = esedékes ismétlés, ami pár napja vár
  const last = Math.max(g.dustT || 0, g.revT || 0, g.bookT || 0);
  const days = (Date.now() - last) / 86400000;
  return days >= 7 ? 2 : days >= 3 ? 1 : 0;
}
// könyvgerinc: szín, magasság, vastagság a sorszámból (mindig ugyanaz), a gerincen a könyv egyik szava
const BC_COL = ['#7a3f2e','#2f4e63','#4c5e33','#86622c','#5b3f6b','#2c5852','#6e2f3f','#3d4a6b'];
function bcWord(i, fz){
  const ws = dLearned().slice(i*20, i*20 + (fz ? 10 : 20)).map(x => String(x.de).replace(W_ART, '').trim()).filter(w => w && w.length <= 9);
  return ws.length ? ws[(i * 7) % ws.length] : '';
}
function bcSpine(i, kind, extra){
  const h = n => ((i * 2654435761 + n * 97) >>> 0) % 1000 / 1000;
  if(kind === 'v') return `<button class="bcvol" data-b="v${i}"${extra || ''}><i class="bcrib" style="top:9px"></i><i class="bcrib" style="top:20px"></i><span class="bclab"><b>${esc(T('Szavaim').toUpperCase())}</b><em>${i*200+1} – ${i*200+200}</em></span><i class="bcorn">❦</i><i class="bcrib" style="bottom:20px"></i><i class="bcrib" style="bottom:9px"></i></button>`;
  const fz = kind === 'f', w = fz ? 22 : 25 + Math.round(h(1) * 8), ht = fz ? 82 : 88 + Math.round(h(2) * 16), col = BC_COL[i % BC_COL.length];
  const g2 = h(3) > .5;
  return `<button class="bcbk${fz ? ' fz' : ''}" data-b="${fz ? 'f' : ''}${i}" style="width:${w}px;height:${ht}px;background:${col}"${extra || ''}>
    ${fz ? '' : `<i class="bcg" style="top:8px"></i>${g2 ? '<i class="bcg" style="top:12px"></i>' : ''}`}
    <span>${esc(bcWord(i, fz))}</span><small>${i*20+1}</small>${fz ? '' : `<i class="bcg" style="bottom:7px"></i>${g2 ? '' : '<i class="bcg" style="bottom:11px"></i>'}`}</button>`;
}
function dShelf(){
  app.classList.remove('clean');
  const n = dLearned().length, books = Math.floor(n / 20), vols = Math.floor(books / 10), small = books % 10, dust = dDust();
  const items = [];
  for(let v = 0; v < vols; v++) items.push({ u:2, h:bcSpine(v, 'v') });
  for(let b = 0; b < small; b++) items.push({ u:1, h:bcSpine(vols*10 + b, 'b') });
  const fi = dFuzIdx(n); if(fi !== null) items.push({ u:1, h:bcSpine(fi, 'f') });
  // polcokra osztás: egy polcon 8 egység (kötet = 2), az első polcon a növény, a másodikon Oko foglal egyet
  const CAP = [7, 7, 8], shelves = [];
  let cur = [], used = 0, k = 0;
  items.forEach(it => { if(used + it.u > (CAP[Math.min(k, 2)])){ shelves.push(cur); cur = []; used = 0; k++; } cur.push(it); used += it.u; });
  shelves.push(cur);
  while(shelves.length < 3) shelves.push([]);
  const html = shelves.map((sh, si) => {
    const cap = CAP[Math.min(si, 2)], u = sh.reduce((a, x) => a + x.u, 0);
    const parts = sh.map((x, j) => (j === sh.length - 1 && u < cap && x.u === 1) ? x.h.replace('class="bcbk', 'class="bcbk bctilt') : x.h);
    for(let e = u; e < cap; e++) parts.push('<i class="bcem"></i>');
    const deco = si === 0 ? `<span class="bcpot${dust > 1 ? ' wilt' : ''}"><i class="bclf" style="left:2px;top:-30px;--r:-28deg"></i><i class="bclf" style="left:10px;top:-36px;--r:-2deg"></i><i class="bclf" style="left:18px;top:-29px;--r:26deg"></i><i class="bcpt"></i></span>`
      : si === 1 ? `<span class="bcoko"><b></b><b></b></span>` : '';
    return `<div class="bcsh" data-s="${si}">${parts.join('')}${deco}${dust ? '<i class="bcdl"></i>' : ''}</div>`;
  }).join('');
  app.innerHTML = `<div class="kz"><div class="kzbar"><button class="ghost" id="bk">←</button><span class="mut">${T('Könyvespolc')}</span><span></span></div>
    <div class="bccase${dust ? ' dust' + dust : ''}" id="dsh">${html}</div>
    <p class="center mut" style="font-size:14px;margin-top:10px">${books ? T('{n} könyv · {w} tanult szó', {n:books, w:n}) : (n < 10 ? T('Még {n} szó az első füzetig', {n:10 - n}) : T('Még {n} szó az első könyvig', {n:20 - n}))}</p>
    ${dust ? `<div class="bctip">🧹 ${T('Poros a polc – koppints rá, és porold le!')}</div>` : ''}</div>`;
  $('bk').onclick = homeD;
  app.querySelectorAll('[data-b]').forEach(b => b.onclick = e => { e.stopPropagation(); if(dust) return dDusting();
    b.classList.add('pull'); const v = b.dataset.b; setTimeout(() => v[0] === 'v' ? dVolume(+v.slice(1)) : v[0] === 'f' ? dFuzet(+v.slice(1)) : dBook(+v), 260); });
  if(dust){ $('dsh').onclick = dDusting; bcWebs(dust); }
}
// pókhálók: sugárirányú szálak + belógó körök, minden alkalommal kicsit másképp; 7 nap után pók is
function bcWebs(level){
  const NS = 'http://www.w3.org/2000/svg', sh = [...document.querySelectorAll('.bcsh')];
  const mk = (host, w, h, x, y) => { const s = document.createElementNS(NS, 'svg'); s.setAttribute('class', 'bcweb'); s.setAttribute('width', w); s.setAttribute('height', h); s.style.left = x + 'px'; s.style.top = y + 'px'; host.appendChild(s); return s; };
  const path = (s, d, op, sw) => { const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); p.setAttribute('stroke', `rgba(236,236,232,${op})`); p.setAttribute('stroke-width', sw); p.setAttribute('fill', 'none'); s.appendChild(p); };
  const web = (host, x, y, r, a0, a1, sp, rings, sag) => {
    const pad = r + 6, s = mk(host, pad*2, pad*2, x - pad, y - pad), cx = pad, cy = pad, A = [], L = [];
    for(let i = 0; i < sp; i++){ A.push(a0 + (a1 - a0) * i / (sp - 1) + (Math.random() - .5) * .12); L.push(r * (.82 + Math.random() * .25)); }
    path(s, A.map((a, i) => `M${cx} ${cy}L${cx + Math.cos(a)*L[i]} ${cy + Math.sin(a)*L[i]}`).join(''), .55, .7);
    let d = '';
    for(let k = 1; k <= rings; k++){ const f = k / (rings + .6);
      for(let i = 0; i < sp - 1; i++){ if(Math.random() < .08) continue;
        const r1 = L[i]*f*(.95 + Math.random()*.1), r2 = L[i+1]*f*(.95 + Math.random()*.1), x1 = cx + Math.cos(A[i])*r1, y1 = cy + Math.sin(A[i])*r1, x2 = cx + Math.cos(A[i+1])*r2, y2 = cy + Math.sin(A[i+1])*r2, ma = (A[i] + A[i+1]) / 2, g = sag*f*r*.12;
        d += `M${x1} ${y1}Q${(x1+x2)/2 - Math.cos(ma)*g} ${(y1+y2)/2 - Math.sin(ma)*g + g*.5} ${x2} ${y2}`; } }
    path(s, d, .42, .55);
  };
  const strand = (host, x1, y1, x2, y2, sg) => { const s = mk(host, Math.abs(x2 - x1) + 8, Math.abs(y2 - y1) + sg + 12, Math.min(x1, x2) - 4, Math.min(y1, y2) - 4), a = x1 - Math.min(x1, x2) + 4, b = y1 - Math.min(y1, y2) + 4, c = x2 - Math.min(x1, x2) + 4, dd = y2 - Math.min(y1, y2) + 4;
    path(s, `M${a} ${b}Q${(a+c)/2} ${(b+dd)/2 + sg} ${c} ${dd}M${a} ${b+3}Q${(a+c)/2} ${(b+dd)/2 + sg + 5} ${c} ${dd+2}`, .38, .6); };
  const W = sh[0].clientWidth, H = sh[0].clientHeight;
  web(sh[0], W, 0, level > 1 ? 46 : 30, Math.PI*.5, Math.PI, 8, level > 1 ? 7 : 5, 1);
  if(level < 2) return;
  web(sh[0], 0, 0, 30, 0, Math.PI*.5, 6, 5, 1); strand(sh[0], W*.3, 6, W*.4, 10, 8);
  web(sh[1], W, 0, 58, Math.PI*.5, Math.PI, 9, 8, 1.2); web(sh[1], W*.17, H, 34, -Math.PI*.95, -Math.PI*.05, 8, 5, -1); strand(sh[1], 0, 4, 40, 2, 10);
  const l = sh[sh.length - 1];
  web(l, 0, 0, 52, 0, Math.PI*.5, 9, 8, 1); web(l, W, H, 44, Math.PI, Math.PI*1.5, 8, 6, -1); web(l, W*.55, 0, 38, Math.PI*.15, Math.PI*.85, 9, 6, 1.1); strand(l, W*.22, 0, W*.47, 0, 16);
  const sp = mk(l, 24, 60, W*.55 - 12, 4), len = 46;
  let legs = ''; [-1, 1].forEach(sx => [-6, -2, 2, 6].forEach((o, i) => { legs += `M12 ${len+5}q${sx*5} ${o-3} ${sx*9} ${o + (i < 2 ? -1 : 3)}`; }));
  sp.innerHTML = `<path d="M12 0V${len}" stroke="rgba(236,236,232,.5)" stroke-width=".6"/><path d="${legs}" stroke="#1a120c" stroke-width="1.1" fill="none"/><ellipse cx="12" cy="${len+3}" rx="2.6" ry="2.4" fill="#22170f"/><ellipse cx="12" cy="${len+8}" rx="3.6" ry="4.2" fill="#2a1c12"/>`;
  let t = 0; const swing = () => { if(!sp.isConnected) return; t += .05; sp.style.transform = `translateY(${Math.sin(t)*3}px)`; requestAnimationFrame(swing); }; swing();
}
// leporolás: 10 szópár a legrégebben ismételt tanult szavakból (szópárosító, hiba nem számít)
function dDusting(){
  const g = G();
  const pool = dLearned().filter(x=>x.m).sort((a,b)=>((a.rec && a.rec.r) || a.t) - ((b.rec && b.rec.r) || b.t)).slice(0, 10);
  gMatch(pool.map(x=>({ de:x.de, m:x.m })), ()=>{
    const now = Date.now(); g.dustT = now; pool.forEach(x=>{ if(x.rec) x.rec.r = now; }); save();
    app.innerHTML = `<div class="big"><span class="mslot" data-size="90" data-mood="happy"></span></div><h2 class="center">✨ ${T('Tiszta a polc!')}</h2>
      <div class="row"><button class="pri" id="ok">${T('Tovább')}</button></div>`;
    $('ok').onclick = dShelf;
  });
}
function dBookWords(i){ return dLearned().slice(i*20, i*20 + 20); }
function dBook(i){
  const ws = dBookWords(i), bk = ((S.g && S.g.books) || {})[i];
  app.innerHTML = `<div class="kz"><div class="kzbar"><button class="ghost" id="bk">←</button><span class="mut">${T('Szavaim')} ${i*20+1}–${i*20+20}</span><span></span></div>
    <div class="sec">${ws.map(x=>`<div class="kzli"><span><b>${esc(x.de)}</b>${x.m ? ' – '+esc(x.m) : ''}</span><button class="ghost" data-say="${esc(x.de)}">🔊</button></div>`).join('')}</div>
    <div class="sec dtext" id="dTxt">${dTextHtml(bk)}</div></div>`;
  $('bk').onclick = dShelf;
  app.querySelectorAll('[data-say]').forEach(b=>b.onclick=()=>say(b.dataset.say));
  if($('dGen')) $('dGen').onclick = ()=>dMakeText(i, ()=>dBook(i));
}
function dFuzet(i){
  const ws = dLearned().slice(i*20, i*20 + 10);
  app.innerHTML = `<div class="kz"><div class="kzbar"><button class="ghost" id="bk">←</button><span class="mut">${T('Füzet')} ${i*20+1}–${i*20+10}</span><span></span></div>
    <div class="sec">${ws.map(x=>`<div class="kzli"><span><b>${esc(x.de)}</b>${x.m ? ' – '+esc(x.m) : ''}</span><button class="ghost" data-say="${esc(x.de)}">🔊</button></div>`).join('')}</div>
    <p class="center mut">${T('Még 10 szó, és a füzetből könyv lesz, saját szöveggel.')}</p></div>`;
  $('bk').onclick = dShelf;
  app.querySelectorAll('[data-say]').forEach(b=>b.onclick=()=>say(b.dataset.say));
}
function dVolume(v){
  const ws = dLearned().slice(v*200, v*200 + 200);
  app.innerHTML = `<div class="kz"><div class="kzbar"><button class="ghost" id="bk">←</button><span class="mut">${T('Szavaim')} ${v*200+1}–${v*200+200}</span><span></span></div>
    <div class="sec">${ws.map(x=>`<div class="kzli"><span><b>${esc(x.de)}</b>${x.m ? ' – '+esc(x.m) : ''}</span><button class="ghost" data-say="${esc(x.de)}">🔊</button></div>`).join('')}</div></div>`;
  $('bk').onclick = dShelf;
  app.querySelectorAll('[data-say]').forEach(b=>b.onclick=()=>say(b.dataset.say));
}
function dTextHtml(bk){
  if(!bk) return `<p class="mut">${T('A könyv utolsó lapja: egy kis szöveg csak a tanult szavaidból.')}</p><button id="dGen">${T('Szöveg kérése')}</button>`;
  const L = nyL();
  return `<h3>📄 ${T('A te szöveged')}</h3>${bk.de.map((s,i)=>`<p class="dsent"><b>${esc(s)}</b> <button class="ghost dsay" data-say="${esc(s)}">🔊</button><br><span class="mut">${esc((bk.tr && bk.tr[i]) || '')}</span></p>`).join('')}`;
}
// a könyv szövege: az ÖSSZES eddigi tanult szóból vegyesen, minden könyvnél 1 mondattal hosszabb (az első 5 mondat)
async function dMakeText(i, done){
  const box = $('dTxt') || app; box.innerHTML = `<div class="big"><span class="mslot" data-size="70" data-mood="think"></span></div><p class="center mut">${T('Oko írja a szöveget…')}</p>`;
  try{
    const sample = await claudeSample; if(!sample) throw { code:'unavailable' };
    const words = dLearned().slice(0, i*20 + 20).map(x=>x.de), n = 5 + i, sub = (S.g && S.g.sub) || 0;
    const prompt = `Write a short, simple, coherent ${TGT_NAME} text (an everyday scene or a tiny story) of exactly ${n} sentences for a learner whose native language is ${LANG_NAME}.
Use ONLY these ${TGT_NAME} words the learner knows (any grammatical form is fine): <words>${words.join(', ')}</words>, plus basic function words (articles, pronouns, prepositions, numbers, and, but, not, yes, no, to be, to have). Use as many of the listed words as fit naturally, mixing older and newer ones. ${lvPrompt(sub, n).replace(/Every sentence[^.]*\./,'')} Keep every sentence short.
Write the ${TGT_NAME} first, then a faithful ${LANG_NAME} translation of each sentence. ${typeof FAITH === 'function' ? FAITH() : ''}
Reply ONLY with compact JSON: {"de":["sentence 1", ...],"tr":["translation 1", ...]}`;
    const r = await sample(prompt, { modelTier:'default' }); const j = pickJson(r && r.text);
    if(!j || !Array.isArray(j.de) || !j.de.length) throw { code:'parse' };
    const g = G(); g.books = g.books || {}; g.books[i] = { de:j.de.map(String), tr:(j.tr||[]).map(String), lang:LANG, t:Date.now() }; save();
    done();
  }catch(e){ box.innerHTML = `<p class="mut">${gErr(e)}</p><button id="dGen">${T('Újra')}</button>`; $('dGen').onclick = ()=>dMakeText(i, done); }
}
// új könyv a polcon: minden 20. tanult szó után (a szó végi összegzés előtt)
function dNewBook(next){
  const g = G(), n = dLearned().length, books = Math.floor(n / 20), fi = dFuzIdx(n);
  if(g.fz == null) g.fz = Math.floor(n / 20) - (n % 20 >= 10 ? 0 : 1);   // régi mentés: a már elért füzetekért nincs utólagos ünnep
  if(fi !== null && g.fz < fi){
    g.fz = fi; g.bookT = Date.now(); if(typeof okoLater === 'function') okoLater('fuzet'); save();
    app.innerHTML = `<div class="dnew">${bcSpine(fi, 'f', ' tabindex="-1"').replace('class="bcbk', 'class="bcbk dfly')}</div>
      <h2 class="center">📒 ${T('Új füzet került a polcodra!')}</h2>
      <p class="center mut">${T('Még 10 szó, és a füzetből könyv lesz, saját szöveggel.')}</p>
      <div class="row"><button class="pri" id="dSee">${T('Megnézem')}</button><button id="dLater">${T('Később')}</button></div>`;
    $('dSee').onclick = ()=>{ dFuzet(fi); const b = $('bk'); if(b) b.onclick = next; };
    $('dLater').onclick = next;
    return;
  }
  if(!books || (g.bk || 0) >= books) return next();
  g.bk = books; g.bookT = Date.now(); if(typeof okoLater === 'function') okoLater('book'); save();
  const i = books - 1, vol = books % 10 === 0;
  app.innerHTML = `<div class="dnew">${(vol ? bcSpine(books/10 - 1, 'v', ' tabindex="-1"').replace('class="bcvol', 'class="bcvol dfly') : bcSpine(i, 'b', ' tabindex="-1"').replace('class="bcbk', 'class="bcbk dfly'))}</div>
    <h2 class="center">📚 ${vol ? T('Megvan 10 könyv! Szebb polcot és egy összekötött kötetet kapsz.') : (books * 20 <= D_FUZ_UNTIL ? T('A füzetből könyv lett!') : T('Új könyv került a polcodra!'))}</h2>
    <p class="center mut">${T('Szavaim')} ${i*20+1}–${i*20+20}</p>
    <div class="row"><button class="pri" id="dRead">${T('Elolvasom a szövegemet')}</button><button id="dLater">${T('Később')}</button></div>`;
  $('dRead').onclick = ()=>dMakeText(i, ()=>{ dBook(i); const b = $('bk'); if(b) b.onclick = next; });
  $('dLater').onclick = next;
}

// ---------- menüoldal (a fülsor helyett) ----------
// 3×3: napi dolgok · segítők · személyes rész + kilépés a jobb alsó sarokban
const MENU = [ ['g','🧩','Gyakorló'], ['j','🎮','Szójáték'], ['r','📖','Olvasó'], ['n','📐','Nyelvtan'], ['d','📚','Szótár'], ['f','🌍','Fordító'], ['o','💬','Oko'], ['p','📊','Saját'], ['v','✉️','Visszajelzés'] ];
function homeMenu(){
  app.classList.remove('clean');
  const name = S.profile ? esc(S.profile.name) : '';
  app.innerHTML = `<div class="masc"><span class="mslot" data-size="48" data-mood="wave"></span><span id="mHi">${T('Szia, {n}!', {n:name})}</span></div>
    <button class="pri kzgo mgo" id="mGo">${T('Folytatás')}</button>
    <div class="mgrid">${MENU.filter(([k])=>tgtHas(k)).map(([k,ic,lb])=>`<button class="mtile${!S.premium && PREMIUM_TABS[k] && !(k === 'o' && typeof okoDayOn === 'function' && okoDayOn()) ? ' prem' : ''}" data-k="${k}"><span class="mic">${typeof icSvg === 'function' ? icSvg(k) : ic}</span><span>${T(lb)}</span></button>`).join('')}</div>`;
  $('mGo').onclick = menuGo;
  // a tanult nyelv váltása a Beállításokban van (Nyelvek) – a főmenüben nem kell
  // kilépés az appból (a telefonos appban bezárja; böngészőben csak jelzi)
  const ex = document.createElement('button'); ex.className = 'kzgo mgo mexitw'; ex.textContent = T('Kilépés'); app.querySelector('.mgrid').after(ex);
  ex.onclick = () => { save(); if(window.OkoApp && OkoApp.exit) OkoApp.exit(); else if(typeof dayBye === 'function') dayBye(); };   // 2027-01-01: vissza Kilépésre (böngészőben elköszönő képernyő)
  // prémium: a feloldás célja, az ajándék vagy a hátralévő idő – egy sor a gomb alatt
  premCheckUnlock();
  const pl = S.gift && S.gift.avail ? `<button class="ghost" id="mGift">🎁 ${T('3 nap prémium ajándék – indítás')}</button>` : giftLeftTxt() ? `<span>⭐ ${giftLeftTxt()}</span>` : '';
  if(pl){ const d = document.createElement('p'); d.className = 'center mut mprem'; d.innerHTML = pl; $('mGo').after(d); if($('mGift')) $('mGift').onclick = ()=>{ giftStart(); homeMenu(); }; }
  // pontok: sor a menüben, koppintásra magyarázat; 200 pontnál beváltható 1 prémium napra
  if(typeof ptMenuLine === 'function'){ ptMonthly(); const d = document.createElement('p'); d.className = 'center mut mpt'; d.innerHTML = ptMenuLine(); $('mGo').after(d);
    d.querySelector('.ptl').onclick = ptInfo; if($('ptGo')) $('ptGo').onclick = ()=>{ if(ptRedeem() && typeof okoShow === 'function') okoShow(T('Beváltva: 1 nap prémium indult.'), 'happy'); homeMenu(); }; }
  if(typeof okoVisit === 'function') okoVisit();
  try{ const t = okoMenuLine(name); if(t) $('mHi').innerHTML = t; }catch(e){}   // Oko egy mondata rólad, belépésenként más
  // a következő szó mondatai már a menüben elkezdenek készülni, így a „Folytatás” után nem kell várni
  try{ if(!kzActive() && typeof gPrefetch === 'function'){ const g = G(); if(g.queue.length && !srsDue().length && DAILY() - g.newToday > 0) gPrefetch(g.queue[0]); } }catch(e){}
  app.querySelectorAll('.mtile[data-k]').forEach(b=>b.onclick=()=>{ S.tab = b.dataset.k; save(); home(); });
  if(typeof guideMenu === 'function') guideMenu();   // Oko bemutató: zárt menük, kinyílás, első „Kezdjük”
}
// tanult nyelvek: mindegyiknek külön haladása van (külön tárolva); váltáskor a régi ott folytatódik, ahol abbahagytad,
// új nyelvnél csak a szintet kérdezzük (a név marad)
function langInfo(t){
  try{ const s = JSON.parse(localStorage.getItem('satzbau.v1' + (t === 'de' ? '' : '.' + t)));
    if(!s || !s.profile) return null;
    const g = s.g || { words:{} }, n = Object.values(g.words || {}).filter(v=>v.done && !v.known).length;
    return { lv:s.profile.level, n };
  }catch(e){ return null; }
}
function langSheet(){
  const d = document.createElement('div'); d.className = 'modal';
  const row = t => { const i = t === TGT ? { lv:S.profile && S.profile.level, n:dLearned().length } : langInfo(t);
    return `<button class="lrow${t===TGT?' on':''}" data-lt="${t}"><b>${esc(langIn(t))}</b><span class="mut">${i ? T('{n} tanult szó', {n:i.n}) : '＋ ' + T('új nyelv')}</span></button>`; };
  d.innerHTML = `<div class="box"><h3 style="margin-top:0">🎓 ${T('Melyik nyelvet tanulod most?')}</h3>
    <p class="mut" style="margin-top:0">${T('Minden nyelv a saját haladását viszi – váltáskor ott folytatod, ahol abbahagytad.')}</p>
    <div class="lrows">${LEARNABLE.filter(t=>t!==LANG).map(row).join('')}</div>
    <div class="row"><button id="lsNo">${T('Mégse')}</button></div></div>`;
  document.body.appendChild(d);
  d.querySelector('#lsNo').onclick = ()=>d.remove();
  d.querySelectorAll('[data-lt]').forEach(b=>b.onclick=()=>{ const t = b.dataset.lt; if(t === TGT){ d.remove(); return; }
    save(); try{ if(S.profile && !langInfo(t)) localStorage.setItem('oko.onbcarry', JSON.stringify({ step:3, name:S.profile.name, t })); }catch(e){} setTarget(t); });
}
// Folytatás: egyenesen a tanulásba (kezdő rész, új szó, vagy ha mára megvan, ismétlés)
function menuGo(){
  S.tab = 'g'; save();
  if(kzActive()){ const k = K(); return (kzNewLeft() && kzNextNew().length) || kzDue().length ? kzSession() : homeK(); }
  const g = G();
  if(srsDue().length && revLeft() && !S.unl) return review();          // előbb az esedékes ismétlés (korlátlan tesztben nem kötelező)
  const left = g.queue.length && (S.unl || !srsDue().length) ? Math.max(0, DAILY() - g.newToday) : 0;
  if(left) return learnWord(g.queue[0]);
  if(mixReady() && !mixDone()) return dailyMix();          // utána a napi 10 friss mondat
  homeG();
}
