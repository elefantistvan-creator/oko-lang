// Okoling – Oko megszólalásai (ingyenes rész: előre megírt buborékok, nem kerül pénzbe)
// Szabályok: első találkozás mindenből egyszer · a többi (info, dicséret, súgás) között legalább 45 mp,
// ugyanaz egy napon csak egyszer · gépelés közben nem szól · koppintásra eltűnik · Beállítások: „Oko csendben”.
'use strict';
const OKO_FIRST = [   // [kulcs, mikor (választó a képernyőn), szöveg]
  ['card',   '.kzcard',      'Ez az új szavad. Nézd meg, aztán mondatokban gyakoroljuk.'],
  ['known',  '#known',       'Ha tényleg tudod, egy gyors próba után átugorjuk.'],
  ['puzzle', '.clean #pool', 'Rakd sorba a szavakat. Nem kell sietni.'],
  ['mark',   '.mkh',         'Ha valamit nem ismersz, bökj rá: abból lesz a következő szavad. A többi a Tovább gombbal ismerősként a szótárba kerül.'],
  ['cloze',  '.czs',         'Most fejből: írd be a hiányzó szót.'],
  ['match',  '.mt .mtb',     'Párosítsd össze. Itt nincs hiba, csak gyakorlás.'],
  ['shelf',  '#dsh',         'Minden 10 szó egy füzet, minden 20 egy könyv. Ezek mind a tieid.'],
  ['dust',   '.dustcap',     'Pár napja nem jártál erre. Egy gyors párosítás, és tiszta.'],
  ['nyelvtan','.nyrow',      'Itt lassan, példákkal megnézzük, mi miért van.'],
  ['own',    '#nyOwn',       'Ide gyűlnek a visszatérő hibáid, hogy célzottan gyakorolhasd.']
];
// súgás: hibatéma → [felismerés a következő mondatban, súgás]
const OKO_HINT = {
  kerdes:   [de => de.trim().endsWith('?'), 'Psszt… kérdésnél az ige megy előre.'],
  rend:     [de => !de.trim().endsWith('?') && !/\b(weil|dass|wenn|ob)\b/i.test(de), 'Psszt… az ige a második helyre kívánkozik.'],
  weil:     [de => /\b(weil|dass)\b/i.test(de), 'Psszt… weil és dass után az ige a mondat végére költözik.'],
  wennob:   [de => /\b(wenn|ob)\b/i.test(de), 'Psszt… wenn és ob után is a végére megy az ige.'],
  szetvalo: [de => /\s(auf|an|mit|aus|ein|ab|zu|zurück|vor|weg)[.!?]?$/i.test(de.trim()), 'Psszt… az igekötő a mondat végére megy.'],
  mult:     [de => /\bge[a-zäöüß]{3,}(t|en)\b/.test(de), 'Psszt… a múlt idő második fele (ge…) a mondat végére kerül.'],
  modal:    [de => new RegExp('\\b(' + NY_MOD.join('|') + ')\\b','i').test(de), 'Psszt… kann, muss, will mellett a fő ige a végére megy, alapalakban.'],
  tagad:    [de => /\b(nicht|kein|keine|keinen)\b/i.test(de), 'Psszt… a nicht általában a végén, a kein a főnév előtt áll.']
};
const OKO_POS = {
  book:  'Kész egy újabb könyv. 20 szóval több.',
  fuzet: 'Kész egy füzet. 10 szó, ami már a tiéd.',
  sure:  'Ezt a szót már két hónapja tudod. Ez már a tiéd.',
  clean: 'Egy hiba se. Szép.',
  level: 'Feljebb léptél. Kicsit nehezebb mondatok jönnek.',
  vgate: 'A nyelvtan jól megy! Most a szókincsnek kell utolérnie. Ha már több szót ismersz, a Szóteszttel gyorsan jelezheted.',
  back:  'Jó, hogy itt vagy. Kezdjük egy kis ismétléssel.'
};

const okoS = () => { const o = S.oko || (S.oko = { seen:{} }); if(o.day !== today()){ o.day = today(); o.td = {}; } return o; };
let okoQ = [], okoEl = null, okoT = 0, okoScanT = 0, okoAC = null;

// Oko hangkészletei (beállításokban választható): [frekvencia, késés mp, csúszás szorzó]; k = hullámforma, d = hossz, v = hangerő
const OKO_SND_DEF = {
  potty:  { k:'sine',     d:.16, v:.08, pos:[[660,0],[880,.09]],               hint:[[520,0,1.25],[700,.07]],     one:[[740,0]] },
  csipog: { k:'sine',     d:.09, v:.07, pos:[[1800,0,1.3],[2200,.08,1.25],[2600,.16,1.2]], hint:[[1500,0,1.5],[1500,.12,1.5]], one:[[2000,0,1.3]] },
  robot:  { k:'square',   d:.08, v:.03, pos:[[440,0],[660,.1],[880,.2]],       hint:[[330,0],[330,.12],[495,.24]], one:[[550,0]] },
  bubor:  { k:'triangle', d:.12, v:.09, pos:[[300,0,2.4],[420,.11,2.4]],       hint:[[260,0,2.8]],                 one:[[340,0,2.2]] },
  harang: { k:'sine',     d:.45, v:.06, pos:[[1046,0],[1318,.14]],             hint:[[880,0],[784,.16]],          one:[[1174,0]] },
  csepp:  { k:'sine',     d:.14, v:.09, pos:[[1400,0,.45],[1700,.1,.45]],      hint:[[1200,0,.5]],                 one:[[1500,0,.45]] },
  xilo:   { k:'triangle', d:.18, v:.09, pos:[[784,0],[988,.08],[1175,.16]],    hint:[[659,0],[587,.1]],            one:[[880,0]] },
  fuvola: { k:'sine',     d:.32, v:.06, pos:[[523,0,1.02],[659,.16,1.02]],     hint:[[494,0,.98]],                 one:[[587,0]] },
  pattan: { k:'triangle', d:.06, v:.12, pos:[[900,0,.6],[1200,.07,.6]],        hint:[[700,0,.6],[700,.1,.6]],      one:[[1000,0,.6]] },
  kristaly:{ k:'sine',    d:.6,  v:.04, pos:[[2093,0],[2637,.12],[3136,.24]],  hint:[[1760,0],[1568,.18]],         one:[[2349,0]] },
  ki:     { k:'' }
};
const OKO_SND = [['potty','Puha pötty'], ['csipog','Csipogás'], ['robot','Robot'], ['bubor','Buborék'], ['harang','Csengettyű'], ['csepp','Vízcsepp'], ['xilo','Xilofon'], ['fuvola','Fuvola'], ['pattan','Pattanás'], ['kristaly','Kristály']];
// Oko apró hangjai (nem beszéd): a felhő megjelenésekor, halkan; a némító gomb ezt is elnémítja
function okoBlip(kind){
  if(S.mute || S.okoMute) return;   // fejléc: minden hang · beállítás: csak Oko hangja
  try{
    okoAC = okoAC || new (window.AudioContext || window.webkitAudioContext)();
    if(okoAC.state === 'suspended') okoAC.resume();
    const snd = OKO_SND_DEF[S.okoSnd] || OKO_SND_DEF.potty; if(!snd.k) return;   // „Néma”
    const notes = snd[kind === 'pos' ? 'pos' : kind === 'hint' ? 'hint' : 'one'];
    notes.forEach(([f, t, sl]) => {
      const o = okoAC.createOscillator(), g = okoAC.createGain(), t0 = okoAC.currentTime + t, d = snd.d;
      o.type = snd.k; o.frequency.setValueAtTime(f, t0);
      if(sl) o.frequency.exponentialRampToValueAtTime(f * sl, t0 + d * .8);
      g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(snd.v, t0 + .012); g.gain.exponentialRampToValueAtTime(.001, t0 + d);
      o.connect(g).connect(okoAC.destination); o.start(t0); o.stop(t0 + d + .02);
    });
  }catch(e){}
}

// Oko, aki a képernyőn van, balra húzódik, és mellette, jobbra jelenik meg a szövegfelhő.
// Első találkozás: ott marad, amíg rá nem koppintasz. A többi magától eltűnik (és koppintásra is).
// Ha a képernyőn nincs Oko (pl. párosító), a felhő alul jelenik meg egy kis Okóval.
let okoLast = null;   // az utolsó üzenet: koppintás Okóra visszahozza
function okoShow(text, mood, stay, kind){
  okoLast = { text, mood, t:Date.now() };
  okoHide(true);
  okoBlip(kind);
  const host = [...app.querySelectorAll('#qm, .mslot')].find(e => e.offsetParent !== null);
  const el = document.createElement('div');
  if(host){
    const row = host.parentElement, h = row.offsetHeight;
    el.className = 'okoc'; el.innerHTML = `<span class="okot">${text}</span>`;
    const old = row.classList.contains('masc') ? row.querySelector(':scope > span:not(.mslot)') : null;
    if(old) old.style.display = 'none';
    row.classList.add('okorow'); host.after(el);
    el._row = row; el._old = old; el._h = h;
    if(host._m) host._m.react(mood || 'nod', 2400);
  } else {
    el.className = 'okob';
    el.innerHTML = `<span class="mslot" data-size="30" data-mood="${mood || 'nod'}"></span><span class="okot">${text}</span>`;
    document.body.appendChild(el);
    const ms = el.querySelector('.mslot'); ms.dataset.on = 1; try{ Mascot(ms, { size:30, style:'line' }).react(mood || 'nod', 2400); }catch(e){}
  }
  if(stay) el.classList.add('stay');
  el.onclick = e => { e.stopPropagation(); const a = el._act; okoHide(); if(a) a(); };
  okoEl = el;
  clearTimeout(okoT); if(!stay) okoT = setTimeout(okoHide, Math.max(7500, Math.min(15000, text.length * 128)));   // 50%-kal tovább marad (7,5–15 mp)
  return el;
}
function okoHide(quiet){
  clearTimeout(okoT);
  if(!okoEl) return;
  const el = okoEl; okoEl = null;
  if(el._row && el._row.isConnected){
    // a sor magassága marad, hogy alatta semmi ne ugorjon fel (pl. kirakás közben)
    const nh = el._row.offsetHeight; el.remove(); el._row.classList.remove('okorow');
    if(el._old) el._old.style.display = '';
    if(nh > el._h) el._row.style.minHeight = nh + 'px';
  } else el.remove();
  if(quiet !== true) setTimeout(okoNext, 600);
}
const okoTyping = () => { const a = document.activeElement; return a && /^(INPUT|TEXTAREA)$/.test(a.tagName) && a.type !== 'checkbox' && !!a.value; };   // gépel: van már beírt betű
function okoNext(){
  if(okoEl || !okoQ.length || okoTyping()) return;
  const x = okoQ.shift();
  if(x.sel && !app.querySelector(x.sel)) return okoNext();   // már nincs ott, amire vonatkozott
  okoShow(T(x.text), x.mood, true, 'first');   // első találkozás: koppintásig marad
}
// általános megszólalás: kind = first | info | pos | hint
function okoSay(key, text, kind, o){
  if(S.okoQuiet) return false;
  const s = okoS();
  if(kind === 'first'){ if(s.seen[key]) return false; s.seen[key] = 1; save(); okoQ.push({ text, sel:o && o.sel }); okoNext(); return true; }
  if(s.td[key] || okoEl || okoTyping() || Date.now() - (s.last || 0) < 45000) return false;
  s.td[key] = 1; s.last = Date.now(); if(o && o.once) s.seen[key] = 1; save();
  const el = okoShow(T(text, o && o.v), kind === 'pos' ? 'happy' : kind === 'hint' ? 'tip' : 'nod', false, kind);
  if(o && o.act){ el._act = o.act; el.classList.add('act'); }
  if(kind === 'hint') el.classList.add('hint');
  return true;
}

// képernyőfigyelő: első találkozások + a félretett dicséretek
function okoScan(){
  if(S.okoQuiet || !S.profile) return;
  OKO_FIRST.forEach(([k, sel, txt]) => { const e = app.querySelector(sel); if(e && e.offsetParent !== null) okoSay('f_' + k, txt, 'first', { sel }); });
  const s = okoS();
  if(s.pend && !app.querySelector('#pool') && okoSay('p_' + s.pend, OKO_POS[s.pend], 'pos')){ delete s.pend; save(); }
}
function okoLater(k){ const s = okoS(); s.pend = k; save(); }
new MutationObserver(ms => {
  if(ms.some(m => m.target === app)) { if(okoEl) okoHide(true); setTimeout(okoNext, 600); }      // új képernyő: a régi felhő eltűnik
  clearTimeout(okoScanT); okoScanT = setTimeout(okoScan, 450);
}).observe(app, { childList:true, subtree:true });

// a szóhoz kötött tudnivaló (a kártya adataiból, csak ahol tényleg van mit mondani)
function okoInfo(w, rec){
  const s = okoS(); if(s.seen['i_' + w]) return;
  if(TGT === 'en') return okoInfoEn(w, rec, s);
  if(TGT === 'es') return okoInfoEs(w, rec, s);
  if(TGT === 'ro') return okoInfoRo(w, rec, s);
  if(TGT === 'it') return okoInfoIt(w, rec, s);
  if(TGT === 'fr') return okoInfoFr(w, rec, s);
  if(!IS_DE) return;   // a többi nyelv tudnivalói később
  const bare = x => String(x || '').replace(/^(der|die|das)\s+/i, '').trim(), um = x => (x.match(/[äöü]/gi) || []).length;
  let msg = null, v = {};
  if(rec.type === 'noun'){
    const sg = bare(w), pl = bare(rec.pl);
    if(/^das\s/i.test(w) && /(chen|lein)$/.test(sg)) { msg = 'A(z) {s} das, mert a -chen és -lein végű szavak mind das-ok.'; v = { s:sg }; }
    else if(pl && pl !== '–' && um(pl) > um(sg)) { msg = 'A(z) {s} többese {p}: ékezetet is kap.'; v = { s:sg, p:pl }; }
  } else if(rec.type === 'verb' && rec.conj){
    const ich = String(rec.conj.ich || ''), du = String(rec.conj.du || ''), er = String(rec.conj.er || '');
    const sep = ich.trim().split(/\s+/);
    if(sep.length === 2 && /^(auf|an|mit|aus|ein|ab|zu|zurück|vor|weg|fern|her|hin|los|nach)$/.test(sep[1])) { msg = 'Elváló ige: a(z) „{p}” a mondat végére vándorol – ich {i} … {p}.'; v = { p:sep[1], i:sep[0] }; }
    else if(du && um(du.split(' ')[0]) > um(wKey(w)) || /ie/.test(du) && !/ie/.test(wKey(w))) { msg = 'Figyelj: du {d}, er {e} – itt a magánhangzó is megváltozik.'; v = { d:du, e:er }; }
  }
  if(msg) setTimeout(() => okoSay('i_' + w, msg, 'info', { v, once:true }), 5200);
}
// angol tudnivalók: rendhagyó ige (go – went – gone), he/she/it alak, rendhagyó többes szám
function okoInfoEn(w, rec){
  let msg = null, v = {};
  const base = String(w).replace(/^to\s+/i, '').trim().toLowerCase(), reg = x => /(ed|d)$/.test(x) && x.slice(0, 2) === base.slice(0, 2);
  if(rec.type === 'verb' && rec.irr && !(reg(String(rec.irr[1]).toLowerCase()) && reg(String(rec.irr[2]).toLowerCase()))){ msg = 'Rendhagyó ige: {a} – {b} – {c}. Ezt a hármat együtt érdemes megtanulni.'; v = { a:rec.irr[0], b:rec.irr[1], c:rec.irr[2] }; }
  else if(rec.type === 'verb' && rec.conj){ const e = String(rec.conj.p3 || '').trim().split(/\s+/).pop().toLowerCase();
    if(e && e !== base + 's' && e !== base) { msg = 'Figyelj: he / she / it {e} – itt nem csak egy -s kerül a végére.'; v = { e }; } }
  else if(rec.type === 'noun' && rec.pl && rec.pl !== '–'){ const sg = base.replace(/^(a|an|the)\s+/, ''), pl = String(rec.pl).replace(/^(the)\s+/i, '').trim();
    if(!/s$/i.test(pl)) { msg = 'Rendhagyó többes szám: {s} → {p}.'; v = { s:sg, p:pl }; }
    else if(pl.toLowerCase() !== sg + 's' && pl.toLowerCase() !== sg + 'es') { msg = 'A(z) {s} többese {p}: a végződés is változik.'; v = { s:sg, p:pl }; } }
  if(msg) setTimeout(() => okoSay('i_' + w, msg, 'info', { v, once:true }), 5200);
}
// spanyol tudnivalók: kivételes nem (el problema, la mano, el agua), szótőváltó és rendhagyó „én” alak, visszaható ige, ser/estar
function okoInfoEs(w, rec){
  let msg = null, v = {};
  const m = String(w).trim().match(/^(el|la|los|las)\s+(.+)$/i), noun = m ? m[2] : null, art = m ? m[1].toLowerCase() : null;
  const FEM_EL = ['agua','águila','alma','arma','hambre','hacha','aula','área','ave'];
  if(/^(ser|estar)$/i.test(w)){ msg = 'A spanyolban két „lenni” van: ser = ki, mi, milyen, honnan; estar = hogy van, hol van.'; }
  else if(noun && art === 'el' && FEM_EL.includes(noun.toLowerCase())){ msg = 'Az {w} nőnemű – csak a hangsúlyos a- miatt kap el-t (pl. el agua fría).'; v = { w }; }
  else if(noun && art === 'el' && /a$/.test(noun)){ msg = 'Figyelj: {w} hímnemű, pedig -a a vége. Névelővel együtt érdemes megjegyezni.'; v = { w }; }
  else if(noun && art === 'la' && /o$/.test(noun)){ msg = 'Figyelj: {w} nőnemű, pedig -o a vége. Névelővel együtt érdemes megjegyezni.'; v = { w }; }
  else if(noun && art === 'la' && /(ción|sión|dad|tad|tud)$/.test(noun)){ msg = 'A -ción, -dad, -tad végű szavak mindig nőneműek: {w}.'; v = { w }; }
  else if(rec.type === 'verb' && rec.conj){
    const inf = String(w).trim().toLowerCase(), stem = inf.replace(/(se)$/, '').slice(0, -2), yo = String(rec.conj.p1 || '').trim().split(/\s+/).pop().toLowerCase(), we = String(rec.conj.p4 || '').trim().split(/\s+/).pop().toLowerCase();
    if(/se$/.test(inf) && rec.conj.p1){ msg = 'Visszaható ige: {y} – a me / te / se az ige elé kerül.'; v = { y:String(rec.conj.p1).trim() }; }
    else if(/(go|zco)$/.test(yo) && !/(go|zco)$/.test(stem + 'o')){ msg = 'Rendhagyó „én” alak: {y}. Ezt külön érdemes megjegyezni.'; v = { y:yo }; }
    else if(yo && (/ie/.test(yo) && !/ie/.test(stem) || /ue/.test(yo) && !/ue/.test(stem))){ msg = 'Szótőváltó ige: {y}, de nosotros {n} – a „mi” alakban nem változik.'; v = { y:yo, n:we }; }
  }
  if(msg) setTimeout(() => okoSay('i_' + w, msg, 'info', { v, once:true }), 5200);
}
// olasz tudnivalók: lo / l' névelő, rendhagyó nem (il problema, la mano), rendhagyó többes (l'uomo – gli uomini), -isc- igék, visszaható ige, essere/avere
function okoInfoIt(w, rec){
  let msg = null, v = {};
  const t = String(w).trim(), m = t.match(/^(il|lo|la|l')\s*(.+)$/i), art = m ? m[1].toLowerCase() : null, noun = m ? m[2] : null, pl = String(rec.pl || '').trim();
  const M_A = ['problema','sistema','programma','tema','clima','cinema','pianeta','papà','poeta','dramma','schema'], F_O = ['mano','radio','foto','moto','auto'];
  if(/^(essere|avere)$/i.test(t)) msg = 'essere = lenni (sono, sei, è), avere = birtokolni (ho, hai, ha – a h néma). A múlt időben mindkettő segédige: ho mangiato, sono andato.';
  else if(noun && art === 'lo') { msg = 'Lo, mert s+mássalhangzóval, z-vel vagy ps-sel kezdődik: {w} – többesben gli.'; v = { w:t }; }
  else if(noun && art === 'il' && M_A.includes(noun.toLowerCase())){ msg = 'Figyelj: {w} hímnemű, pedig -a a vége. Névelővel együtt érdemes megjegyezni.'; v = { w:t }; }
  else if(noun && art === 'la' && F_O.includes(noun.toLowerCase())){ msg = 'Figyelj: {w} nőnemű, pedig -o a vége. Névelővel együtt érdemes megjegyezni.'; v = { w:t }; }
  else if(noun && pl && /^(gli|le|i)\s/.test(pl) && !new RegExp('^(gli|le|i)\\s+' + noun.slice(0, Math.max(2, noun.length - 2))).test(pl)){ msg = 'Rendhagyó többes szám: {s} → {p}.'; v = { s:t, p:pl }; }
  else if(rec.type === 'verb' && rec.conj){
    const inf = t.toLowerCase(), io = String(rec.conj.p1 || '').trim().split(/\s+/).pop().toLowerCase();
    if(/(arsi|irsi)$/.test(inf) && rec.conj.p1){ msg = 'Visszaható ige: {y} – a mi / ti / si az ige elé kerül, és a múlt időben essere jár: mi sono {p}.'; v = { y:String(rec.conj.p1).trim(), p:inf.replace(/arsi$/, 'ato').replace(/irsi$/, 'ito') }; }
    else if(/ersi$/.test(inf) && rec.conj.p1){ msg = 'Visszaható ige: {y} – a mi / ti / si az ige elé kerül, és a múlt időben essere jár.'; v = { y:String(rec.conj.p1).trim() }; }
    else if(/isco$/.test(io) && /ire$/.test(inf)){ msg = 'Ez az ige -isc- betoldást kap: {y}, de noi {n}.'; v = { y:io, n:String(rec.conj.p4 || '').trim().split(/\s+/).pop() }; }
    else if(/^(andare|venire|arrivare|partire|uscire|tornare|restare|rimanere|entrare|nascere|morire|diventare|cadere|salire|scendere)$/.test(inf)){ msg = 'Mozgást vagy változást jelent, ezért a múlt ideje essere-vel megy: sono {p} (nő: {f}).'; const IRR = { venire:'venuto', nascere:'nato', morire:'morto', rimanere:'rimasto', scendere:'sceso' }, p = IRR[inf] || inf.replace(/are$/, 'ato').replace(/ere$/, 'uto').replace(/ire$/, 'ito'); v = { p, f:p.replace(/o$/, 'a') }; }
  }
  if(msg) setTimeout(() => okoSay('i_' + w, msg, 'info', { v, once:true }), 5200);
}
// francia tudnivalók: rendhagyó nem (le problème, la plage), -al → -aux, visszaható ige, être-vel képzett múlt, -ger / -cer igék
function okoInfoFr(w, rec){
  let msg = null, v = {};
  const t = String(w).trim(), m = t.match(/^(le|la|l')\s*(.+)$/i), art = m ? m[1].toLowerCase() : null, noun = m ? m[2] : null, pl = String(rec.pl || '').trim();
  const M_E = ['problème','système','programme','thème','musée','lycée','silence','groupe','modèle','manque','sourire','verre','légume','beurre'], F_X = ['plage','page','image','eau','fin','main','mer','nuit','dent','forêt','fois','clé','croix'];
  if(/^(être|avoir)$/i.test(t)) msg = 'être = lenni (je suis, tu es, il est), avoir = birtokolni (j\'ai, tu as, il a). A múlt időben mindkettő segédige: j\'ai mangé, je suis allé.';
  else if(noun && art === 'le' && M_E.includes(noun.toLowerCase())){ msg = 'Figyelj: {w} hímnemű, pedig -e a vége. Névelővel együtt érdemes megjegyezni.'; v = { w:t }; }
  else if(noun && art === 'la' && F_X.includes(noun.toLowerCase())){ msg = 'Figyelj: {w} nőnemű. Névelővel együtt érdemes megjegyezni.'; v = { w:t }; }
  else if(noun && art === "l'"){ msg = 'Az l\' nem mutatja a nemet: {w} – nézd meg, hímnemű vagy nőnemű (un / une).'; v = { w:t }; }
  else if(noun && pl && /aux$/.test(pl) && !/aux$/.test(noun)){ msg = 'Rendhagyó többes szám: {s} → {p}.'; v = { s:t, p:pl }; }
  else if(rec.type === 'verb' && rec.conj){
    const inf = t.toLowerCase().replace(/^(se |s')/, ''), refl = /^(se |s')/.test(t.toLowerCase());
    if(refl && rec.conj.p1){ msg = 'Visszaható ige: {y} – a me / te / se az ige elé kerül, és a múlt időben être jár.'; v = { y:String(rec.conj.p1).trim() }; }
    else if(/^(aller|venir|arriver|partir|entrer|sortir|monter|descendre|rester|tomber|naître|mourir|retourner|rentrer|devenir|revenir)$/.test(inf)){
      const IRR = { venir:'venu', naître:'né', mourir:'mort', descendre:'descendu', devenir:'devenu', revenir:'revenu', partir:'parti', sortir:'sorti' }, p = IRR[inf] || inf.replace(/er$/, 'é');
      msg = 'Mozgást vagy változást jelent, ezért a múlt ideje être-vel megy: je suis {p} (nő: {f}).'; v = { p, f:p + 'e' }; }
    else if(/ger$/.test(inf)){ msg = 'Figyelj a „nous” alakra: nous {n} – a g után e marad, hogy lágy maradjon a hang.'; v = { n:inf.replace(/er$/, 'eons') }; }
    else if(/cer$/.test(inf)){ msg = 'Figyelj a „nous” alakra: nous {n} – a c-ből ç lesz, hogy sz maradjon a hang.'; v = { n:inf.replace(/cer$/, 'çons') }; }
  }
  if(msg) setTimeout(() => okoSay('i_' + w, msg, 'info', { v, once:true }), 5200);
}
// román tudnivalók: semleges nem (un scaun – două scaune), tőváltós többes (o masă – două mese), -ez/-esc igék, visszaható ige, a fi/a avea
function okoInfoRo(w, rec){
  let msg = null, v = {};
  const m = String(w).trim().match(/^(un|o)\s+([^\s]+)$/i), art = m ? m[1].toLowerCase() : null, sg = m ? m[2] : null, pl = String(rec.pl || '').replace(/^(două|doi|niște)\s+/i, '').trim();
  if(/^a (fi|avea)$/i.test(w)) msg = 'a fi = lenni (sunt, ești, e), a avea = birtokolni (am, ai, are) – és az éhség: mi-e foame.';
  else if(art === 'un' && pl && /(e|uri)$/.test(pl) && !/i$/.test(pl)){ msg = 'Semleges nemű: {s}, de többesben nőnemű: două {p}.'; v = { s:'un ' + sg, p:pl }; }
  else if(art && pl && sg && pl.slice(0, 2) === sg.slice(0, 2) && pl.replace(/(e|i|uri)$/, '') !== sg.replace(/(ă|e|u)$/, '')){ msg = 'Figyelj: a többesben a tő is változik: {s} → {p}.'; v = { s:sg, p:pl }; }
  else if(rec.type === 'verb' && rec.conj){
    const inf = String(w).trim().toLowerCase(), eu = String(rec.conj.p1 || '').trim().split(/\s+/).pop().toLowerCase();
    if(/^a se /.test(inf) && rec.conj.p1){ msg = 'Visszaható ige: {y} – a mă / te / se az ige elé kerül.'; v = { y:String(rec.conj.p1).trim() }; }
    else if(/(ez|esc)$/.test(eu)){ msg = 'Ez az ige -ez / -esc bővítményt kap: {y}. Szóval együtt érdemes megjegyezni.'; v = { y:eu }; }
  }
  if(msg) setTimeout(() => okoSay('i_' + w, msg, 'info', { v, once:true }), 5200);
}
// súgás a következő mondat előtt, ha ugyanaz a hiba 14 napon belül legalább 3×
function okoHint(de){
  const from = Date.now() - 14*86400000, c = {};
  (S.nyErr || []).filter(e => e.t >= from).forEach(e => e.top.forEach(k => { c[k] = (c[k] || 0) + 1; }));
  const H = TGT === 'de' ? OKO_HINT : (window.NY_T && NY_T[TGT] && NY_T[TGT].hint) || {};
  const test = k => TGT === 'de' ? OKO_HINT[k][0](de) : true, text = k => TGT === 'de' ? OKO_HINT[k][1] : txs(H[k]);
  const hit = Object.keys(H).filter(k => (c[k] || 0) >= 3 && test(k)).sort((a,b) => c[b] - c[a])[0];
  if(hit) setTimeout(() => okoSay('h_' + hit, text(hit), 'hint', { act: () => { S.tab = 'n'; save(); home(); setTimeout(() => nyTopic(hit), 50); } }), 700);
}
// visszatérés hosszabb szünet után (4+ nap) – csak kedvesen, bűntudat nélkül
function okoVisit(){
  const s = okoS();
  if(s.visit && Date.now() - s.visit > 4*86400000 && srsDue().length) okoLater('back');
  s.visit = Date.now(); save();
}

setTimeout(okoScan, 600);   // az első képernyő még ennek a fájlnak a betöltése előtt rajzolódott ki

// ---------- menüoldal: Oko egy mondata rólad (tények, nem dicséret; belépésenként egy, mindig más) ----------
function okoDay(){ const s = okoS(), d = dayN(); s.days = s.days || []; if(s.days[s.days.length-1] !== d){ s.days.push(d); s.days = s.days.slice(-60); save(); } }
function okoStreak(){
  const ds = (okoS().days || []), d = dayN(); let n = 0;
  for(let i = ds.length - 1, want = ds[ds.length-1] === d ? d : d - 1; i >= 0 && ds[i] === want; i--, want--) n++;
  return n;
}
// olyan mondat a már megtanult szavaid példáiból, aminek minden szavát ismered
function okoCanSay(){
  const g = S.g || { words:{} }, known = new Set();
  dAll().forEach(x => wKey(x.de).split(/\s+/).forEach(k => known.add(k)));
  Object.keys(D_SMALL).forEach(k => known.add(k));
  Object.values(g.words || {}).filter(r => r.done).forEach(r => {
    Object.values(r.conj || {}).join(' ').split(/\s+/).forEach(k => known.add(lc(k)));
    if(r.pl) wKey(r.pl).split(/\s+/).forEach(k => known.add(k));
  });
  const c = [];
  Object.values(g.words || {}).filter(r => r.done && !r.known).forEach(r => (r.items || []).forEach(it => {
    const t = tokens(it.de).map(lc);
    if(t.length >= 3 && t.length <= 8 && t.every(k => known.has(k))) c.push(it);
  }));
  return c.length ? c[Math.floor(Math.random() * c.length)] : null;
}
function okoMenuLine(name){
  const s = okoS(), g = S.g || { words:{} }, now = Date.now(), d = dayN();
  const learned = typeof dLearned === 'function' ? dLearned().length : 0;
  const recs = Object.entries(g.words || {}).filter(([,r]) => r.done && !r.known);
  const C = [];   // [kulcs, szöveg] – fontossági sorrendben
  const say = learned >= 6 && okoCanSay();
  if(say) C.push(['say', T('Ezt már el tudod mondani:') + ` <b>${esc(say.de)}</b> <span class="mut">(${esc(say.hu)})</span>`]);
  const weak = recs.find(([,r]) => r.weak && now - r.weak < 2*86400000 && r.due <= d);
  if(weak) C.push(['weak', T('Tegnap ez a szó nehezen ment: {w}. Ma visszajön, most könnyebb lesz.', { w:`<b>${esc(weak[0])}</b>` })]);
  const nx = dNextAt(learned), left = nx - learned;
  if(learned >= 4 && left <= 4) C.push(['book', nx < D_FUZ_UNTIL && nx % 20 ? T('Még {n} szó, és kész a következő füzeted.', { n:left }) : T('Még {n} szó, és kész a következő könyved.', { n:left })]);
  const st = okoStreak();
  if(st >= 3) C.push(['streak', T('{n}. nap egymás után. Így ragad meg a legjobban.', { n:st })]);
  const wk = recs.filter(([,r]) => now - r.done < 7*86400000).length;
  if(wk >= 3) C.push(['week', T('Ezen a héten {n} új szót tanultál.', { n:wk })]);
  if(learned) C.push(['total', T('Már {n} szót tanultál meg.', { n:learned })]);
  // ami ma még nem volt, és nem ugyanaz, mint legutóbb
  s.md = s.md || {};
  if(s.mdDay !== d){ s.mdDay = d; s.md = {}; }
  const pick = C.find(([k]) => !s.md[k] && k !== s.mLast) || C.find(([k]) => k !== s.mLast) || C[0];
  const hi = s.hiDay !== d ? T('Szia, {n}!', { n:name }) + ' ' : '';
  s.hiDay = d;
  if(!pick){ save(); return hi ? hi.trim() : null; }
  s.md[pick[0]] = 1; s.mLast = pick[0]; save();
  return hi + pick[1];
}
