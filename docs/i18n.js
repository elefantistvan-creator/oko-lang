// OkO – nyelvek. A felület szövegei magyarul vannak a kódban; ez a fájl adja a többi nyelv fordítását.
// Kulcs = a magyar szöveg. {n} jellegű helyek a T(szöveg, {n:…}) hívásban kapnak értéket.
// A nyelv: ?lang=xx az URL-ben → mentett választás → a telefon nyelve → magyar.
'use strict';
(function(){
  const SUPPORTED = ['hu', 'ro', 'en'];
  // a tanuló anyanyelvének neve (a Claude-nak szóló kérésekhez) és a hozzá tartozó beszédkód
  const NAMES = { hu:'Hungarian', ro:'Romanian', en:'English' };
  const LOCALES = { hu:'hu-HU', ro:'ro-RO', en:'en-GB' };
  let saved = null; try{ saved = localStorage.getItem('oko.lang'); }catch(e){}
  const q = new URLSearchParams(location.search).get('lang');
  const phone = (navigator.language || 'hu').slice(0, 2).toLowerCase();
  let lang = [q, saved, phone].find(x => x && SUPPORTED.includes(x)) || 'hu';
  if(q && SUPPORTED.includes(q)){ try{ localStorage.setItem('oko.lang', q); }catch(e){} }
  document.documentElement.lang = lang;

  window.LANG = lang;
  window.LANGS = SUPPORTED;
  window.LANG_NAME = NAMES[lang];
  window.LANG_LOCALE = LOCALES[lang];
  window.setLang = l => { if(!SUPPORTED.includes(l)) return; try{ localStorage.setItem('oko.lang', l); }catch(e){} location.replace(location.pathname + location.search.replace(/([?&])lang=[^&]*&?/, '$1').replace(/[?&]$/, '')); };
  window.I18N = window.I18N || {};
  window.T = (s, v) => {
    let r = (lang !== 'hu' && I18N[lang] && I18N[lang][s]) || s;
    if(v) r = r.replace(/\{(\w+)\}/g, (m, k) => (k in v ? v[k] : m));
    return r;
  };
})();
