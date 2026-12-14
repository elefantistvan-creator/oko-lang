// Okoling – „Oko kérdése” értesítés, webes rész: átadja a telefonnak a szókészletet, és beírja a tanulásba az értesítésben adott válaszokat.
// Az értesítést maga az app (Notify.java) időzíti és mutatja; ez a fájl csak az appban dolgozik (window.OkoApp.notifyPool).
'use strict';
const NT_LAST = 5, NT_NEXT = 3;
// a jelentés első, rövid része (pl. „kulcs; zár” → „kulcs”)
// valódi keverés (a sort(random) a jó választ gyakran elöl hagyja)
const ntMix = a => { a = a.slice(); for(let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const ntMean = m => String(m || '').split(/[;/]|\s\(/)[0].trim();
function ntPool(){
  const g = S.g; if(!g || !g.words) return [];
  const learned = Object.entries(g.words).filter(([, v]) => v.done && ntMean(v.m)).sort((a, b) => b[1].done - a[1].done).slice(0, NT_LAST).map(([w, v]) => ({ w, m:ntMean(v.m), k:'l' }));
  const next = (g.queue || []).map(w => ({ w, m:ntMean((g.words[w] && !g.words[w].done && g.words[w].m) || (g.pv || {})[w]), k:'n' })).filter(x => x.m).slice(0, NT_NEXT);
  // csalik: a többi ismert jelentés (tanult szavak + a következők előnézete)
  const all = [...new Set(Object.values(g.words).map(v => ntMean(v.m)).concat(Object.values(g.pv || {}).map(ntMean)).filter(Boolean))];
  return learned.concat(next).map(x => {
    const fake = ntMix(all.filter(m => m.toLowerCase() !== x.m.toLowerCase())).slice(0, 2);
    if(fake.length < 2) return null;
    const o = ntMix([x.m].concat(fake));
    return { w:x.w, m:x.m, o, a:o.indexOf(x.m), k:x.k, t:TGT };
  }).filter(Boolean);
}
let ntT = 0, ntSent = '';
function ntSync(){
  if(!window.OkoApp || !OkoApp.notifyPool) return;
  clearTimeout(ntT);
  ntT = setTimeout(() => {
    try{
      const p = ntPool(), key = p.map(x => x.w + '|' + x.m).join(',');   // csak ha változott a szavak köre (a válaszok sorrendje mindegy)
      if(!p.length || key === ntSent) return;
      ntSent = key; OkoApp.notifyPool(JSON.stringify(p));
    }catch(e){}
  }, 1500);
}
// az értesítésben adott válaszok: jó válasz → a szó nem gyenge; rossz → holnap újra előjön (ismétlés)
function ntTake(){
  if(!window.OkoApp || !OkoApp.notifyAnswers) return;
  let a = []; try{ a = JSON.parse(OkoApp.notifyAnswers() || '[]'); }catch(e){}
  const g = S.g; if(!a.length || !g || !g.words) return;
  a.forEach(r => {
    if(r.t !== TGT || r.k !== 'l') return;
    const v = g.words[r.w]; if(!v) return;
    if(r.ok) delete v.weak; else { v.weak = Date.now(); v.due = Math.min(v.due || 1e9, dayN() + 1); }
  });
  save();
}
// minden mentés után (debounce-olva) frissül a telefon szókészlete
if(typeof save === 'function'){
  const ntSave0 = save;
  save = function(){ ntSave0.apply(this, arguments); ntSync(); };
}
ntTake();
ntSync();
document.addEventListener('visibilitychange', () => { if(!document.hidden) ntTake(); });   // visszatérés az értesítés után
