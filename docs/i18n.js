// OkO – nyelvek. A felület szövegei magyarul vannak a kódban; ez a fájl adja a többi nyelv fordítását.
// Kulcs = a magyar szöveg. {n} jellegű helyek a T(szöveg, {n:…}) hívásban kapnak értéket.
// A nyelv: ?lang=xx az URL-ben → mentett választás → a telefon nyelve → magyar.
'use strict';
// Tesztpult: időeltolás (napok előretekerése) – csak teszthez. A Date-et eltolja, így minden napi szabály (ismétlés, ajándék, 7 nap) kipróbálható.
(function(){ let sh = 0; try{ sh = +localStorage.getItem('oko.tshift') || 0; }catch(e){}
  if(!sh) return; const RD = Date, N = RD.now.bind(RD);
  class D extends RD { constructor(...a){ if(a.length) super(...a); else super(N() + sh); } static now(){ return N() + sh; } }
  window.Date = D; })();
(function(){
  const SUPPORTED = ['hu', 'ro', 'en', 'de', 'uk', 'ar', 'es', 'it', 'fr', 'pl'];
  // a tanuló anyanyelvének neve (a Claude-nak szóló kérésekhez) és a hozzá tartozó beszédkód
  const NAMES = { hu:'Hungarian', ro:'Romanian', en:'English', de:'German', uk:'Ukrainian', ar:'Arabic', es:'Spanish', it:'Italian', fr:'French', pl:'Polish' };
  const LOCALES = { hu:'hu-HU', ro:'ro-RO', en:'en-GB', de:'de-DE', uk:'uk-UA', ar:'ar-SA', es:'es-ES', it:'it-IT', fr:'fr-FR', pl:'pl-PL' };
  let saved = null; try{ saved = localStorage.getItem('oko.lang'); }catch(e){}
  const q = new URLSearchParams(location.search).get('lang');
  const phone = (navigator.language || 'hu').slice(0, 2).toLowerCase();
  let lang = [q, saved, phone].find(x => x && SUPPORTED.includes(x)) || 'hu';
  if(q && SUPPORTED.includes(q)){ try{ localStorage.setItem('oko.lang', q); }catch(e){} }
  document.documentElement.lang = lang;
  if(lang === 'ar') document.documentElement.dir = 'rtl';   // arab: jobbról balra; a német szövegek külön balról jobbra maradnak (CSS)

  // ---------- a TANULT nyelv (keresztben bármelyik a 9 közül, csak az anyanyelvvel nem egyezhet) ----------
  const TGTS = {
    de:{ name:'German', loc:'de-DE', variety:'standard German (Hochdeutsch), not dialect', art:['der','die','das'], chars:'äöüß' },
    en:{ name:'English', loc:'en-GB', variety:'natural, standard everyday English', art:['the','a','an'], chars:'' },
    hu:{ name:'Hungarian', loc:'hu-HU', variety:'natural, standard everyday Hungarian', art:['a','az'], chars:'áéíóöőúüű' },
    ro:{ name:'Romanian', loc:'ro-RO', variety:'natural, standard everyday Romanian', art:['un','o','a'], chars:'ăâîșț' },
    uk:{ name:'Ukrainian', loc:'uk-UA', variety:'natural, standard everyday Ukrainian', art:[], chars:'' },
    ar:{ name:'Arabic', loc:'ar-SA', variety:'Modern Standard Arabic as used in everyday situations', art:[], chars:'', rtl:true },
    es:{ name:'Spanish', loc:'es-ES', variety:'natural, standard everyday Spanish', art:['el','la','los','las'], chars:'áéíóúñü' },
    it:{ name:'Italian', loc:'it-IT', variety:'natural, standard everyday Italian', art:['il','lo','la','i','gli','le'], chars:'àèéìòù' },
    fr:{ name:'French', loc:'fr-FR', variety:'natural, standard everyday French', art:['le','la','les'], chars:'àâçéèêëîïôûùœ' }
  };
  // tanulható nyelvek (2026-12-14 döntés): angol, német, spanyol, olasz, francia. A román/magyar/ukrán/arab célnyelv kódja megmarad, csak nem választható.
  const LEARNABLE = ['de', 'en', 'es', 'it', 'fr'];
  window.LEARNABLE = LEARNABLE;
  let tgt = null; try{ tgt = localStorage.getItem('oko.target'); }catch(e){}
  const qt = new URLSearchParams(location.search).get('target');
  if(qt && LEARNABLE.includes(qt)){ tgt = qt; try{ localStorage.setItem('oko.target', qt); }catch(e){} }
  if(!LEARNABLE.includes(tgt) || tgt === lang) tgt = lang === 'de' ? 'en' : 'de';
  window.TGT = tgt; window.TGTS = TGTS; window.TGT_CFG = TGTS[tgt];
  window.TGT_NAME = TGTS[tgt].name; window.TGT_LOCALE = TGTS[tgt].loc;
  window.IS_DE = tgt === 'de';
  document.documentElement.style.setProperty('--tdir', TGTS[tgt].rtl ? 'rtl' : 'ltr');   // a tanult nyelv szövegének iránya (arab: jobbról balra), a felülettől függetlenül      // a kézzel írt német részek (kezdő út, nyelvtan, olvasó, szintfelmérő szövegek) csak itt vannak
  window.setTarget = t => { if(!LEARNABLE.includes(t) || t === lang) return; try{ localStorage.setItem('oko.target', t); }catch(e){} location.replace(location.pathname + location.search.replace(/([?&])target=[^&]*&?/, '$1').replace(/[?&]$/, '')); };
  window.LANG = lang;
  window.LANGS = SUPPORTED;
  window.LANG_NAME = NAMES[lang];
  window.LANG_LOCALE = LOCALES[lang];
  window.setLang = l => { if(!SUPPORTED.includes(l)) return; try{ localStorage.setItem('oko.lang', l); }catch(e){} location.replace(location.pathname + location.search.replace(/([?&])lang=[^&]*&?/, '$1').replace(/[?&]$/, '')); };
  window.I18N = window.I18N || {};
  window.LANG_NATIVE = { hu:'Magyar', ro:'Română', en:'English', de:'Deutsch', uk:'Українська', ar:'العربية', es:'Español', it:'Italiano', fr:'Français', pl:'Polski' };
  // adatokban (szavak, mondatok) a hu/ro/en mezők mellé: ha az adott nyelv hiányzik, az angol szöveg kerül oda
  window.LANG_FILL = function fill(o, extra){
    if(!o || typeof o !== 'object') return o;
    if(Array.isArray(o)){ o.forEach(x=>fill(x, extra)); return o; }
    if('hu' in o && 'en' in o && !(lang in o)) o[lang] = o.en;
    Object.keys(o).forEach(k=>{ if(o[k] && typeof o[k] === 'object') fill(o[k], extra); });
    return o;
  };
  window.T = (s, v) => {
    // hiányzó fordításnál az angol jön (a román és a magyar mindig teljes), végül a magyar kulcs
    let r = (lang !== 'hu' && I18N[lang] && I18N[lang][s]) || (lang !== 'hu' && lang !== 'ro' && I18N.en && I18N.en[s]) || s;
    if(v) r = r.replace(/\{(\w+)\}/g, (m, k) => (k in v ? v[k] : m));
    return r;
  };
})();
