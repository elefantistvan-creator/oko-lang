const CACHE='satzbau-v156';
const ASSETS=['./','index.html','i18n.js','i18n.ro.js','i18n.en.js','i18n.de.js','i18n.uk.js','i18n.ar.js','i18n.es.js','i18n.it.js','i18n.fr.js','i18n.pl.js','lessons.js','lessons.ro.js','lessons.en.js','reader.js','reader.ro.js','reader.en.js','adapt.js','mascot.js','three.min.js','mascot3d.js','guide.js','tips.js','gyakorlo.js','spk.js','fm.pl.js','kezdo.js','kezdo.pl.js','prem.js','msn.js','jatek.js','jt2.js','jt3.js','at.js','xw.js','sk.js','pt.js','words.x.js','words.en.js','kezdo.en.js','fm.en.js','ny.en.js','rd.en.js','words.es.js','words.ro.js','words.it.js','kezdo.it.js','fm.it.js','ny.it.js','rd.it.js','words.fr.js','kezdo.fr.js','fm.fr.js','ny.fr.js','rd.fr.js','kezdo.ro.js','fm.ro.js','ny.ro.js','rd.ro.js','nyelvtan.uk.js','nyelvtan.ar.js','nyelvtan.pl.js','kezdo.es.js','fm.es.js','ny.es.js','rd.es.js','tx.js','words.js','nyelvtan.js','nyelvtan.en.js','szotar.js','card.js','ic.js','wh.js','pair.js','fb.js','oko.js','notify.js','nyito.js','nyito-oko.webp','logo.svg','logo-light.svg','manifest.json','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)));self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))));self.clients.claim();});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  if(new URL(e.request.url).origin!==self.location.origin)return;   // csak az app saját fájljai: a szerver (AI, mentőkód) válaszai ne kerüljenek a gyorstárba
  e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{const c=r.clone();caches.open(CACHE).then(x=>x.put(e.request,c));return r;}).catch(()=>caches.match(e.request)));
});
