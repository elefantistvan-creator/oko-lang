const CACHE='satzbau-v31';
const ASSETS=['./','index.html','i18n.js','i18n.ro.js','lessons.js','lessons.ro.js','reader.js','reader.ro.js','adapt.js','mascot.js','gyakorlo.js','kezdo.js','words.js','nyelvtan.js','szotar.js','oko.js','logo.svg','manifest.json','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)));self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))));self.clients.claim();});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{const c=r.clone();caches.open(CACHE).then(x=>x.put(e.request,c));return r;}).catch(()=>caches.match(e.request)));
});
