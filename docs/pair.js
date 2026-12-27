// Okoling – asztali gép összekötése a telefonnal.
// A gép kér a szervertől egy párosító tokent, és QR-kódként (meg egy rövid, beírható kódként) mutatja.
// A telefon beolvassa (vagy beírja), és hozzáköti a saját mentőkódját; a gép ezt megkapja, és betölti a haladást.
// Ugyanaz a mentőkód marad mindkét eszközön, így utána magától együtt mennek.
// QR-rajzolás: vendor/qrcode.js (qrcode-generator, MIT) · beolvasás: BarcodeDetector, ha van, különben vendor/jsQR.js (Apache-2.0)
'use strict';
const PAIR_PREFIX = 'OKOLING-PAIR:';
const isMobileDev = () => !!NATIVE || /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
function loadScript(src){ return new Promise((ok, no) => { if(document.querySelector(`script[src="${src}"]`)) return ok(); const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }
const fmtShort = s => s.slice(0, 3) + '-' + s.slice(3);

// ---------- a gépen: QR mutatása, várakozás a telefonra ----------
async function pairShow(back){
  const goBack = back || settings;
  app.innerHTML = `<div class="top"><button class="ghost bkc" id="bkTop">←</button><span>${T('Összekötés a telefonnal')}</span><span></span></div>
    <div class="set" style="text-align:center"><p>${T('Nyisd meg a telefonodon az Okolingot: Beállítások → „Használd a gépen is” → „QR beolvasása”, és olvasd be ezt a kódot.')}</p>
    <div id="qrBox" style="display:inline-block;background:#fff;padding:14px;border-radius:14px;margin:10px 0;min-width:220px;min-height:220px"></div>
    <p class="mut">${T('Ha nem megy a kamera, írd be a telefonon ezt a kódot:')}</p><p id="pShort" style="font-family:monospace;font-size:30px;font-weight:700;letter-spacing:4px">…</p>
    <p class="mut" id="pSt" style="font-size:13px">${T('Várakozás a telefonra…')}</p></div>`;
  let alive = true; const stop = () => { alive = false; };
  $('bkTop').onclick = () => { stop(); goBack(); };
  let j;
  try{
    await loadScript('vendor/qrcode.js');
    j = await (await fetch(OKO_API + '/pair/new', { method:'POST' })).json(); if(!j.ok) throw j;
  }catch(e){ $('pSt').textContent = T('Nem sikerült, próbáld újra.'); return; }
  const qr = qrcode(0, 'M'); qr.addData(PAIR_PREFIX + j.p); qr.make();
  $('qrBox').innerHTML = qr.createSvgTag({ cellSize:6, margin:0, scalable:true }); const svg = $('qrBox').querySelector('svg'); if(svg){ svg.style.width = '220px'; svg.style.height = '220px'; }
  $('pShort').textContent = fmtShort(j.s);
  const until = Date.now() + (j.ttl || 600000);
  const poll = async () => {
    if(!alive || !$('qrBox')) return;
    if(Date.now() > until){ $('pSt').innerHTML = `${T('A kód lejárt.')} <button id="pAgain">${T('Új kód')}</button>`; $('pAgain').onclick = () => pairShow(back); return; }
    try{
      const w = await (await fetch(OKO_API + '/pair/wait?p=' + j.p)).json();
      if(w.ok && w.c){
        $('pSt').textContent = T('Megvan! Betöltöm a haladásodat…');
        const r = await syncRestore(w.c); r.apply(); return;
      }
      if(!w.ok && w.code === 'expired'){ $('pSt').innerHTML = `${T('A kód lejárt.')} <button id="pAgain">${T('Új kód')}</button>`; $('pAgain').onclick = () => pairShow(back); return; }
    }catch(e){}
    setTimeout(poll, 2000);
  };
  setTimeout(poll, 1500);
}

// ---------- a telefonon: beolvasás (vagy a rövid kód beírása) ----------
async function pairScan(){
  app.innerHTML = `<div class="top"><button class="ghost bkc" id="bkTop">←</button><span>${T('Asztali gép összekötése')}</span><span></span></div>
    <div class="set" style="text-align:center"><p>${T('Nyisd meg a gépen az Okolingot (elefantistvan-creator.github.io/oko-lang), válaszd a „Összekötés a telefonnal” lehetőséget, és irányítsd a kamerát a képernyőn lévő QR-kódra.')}</p>
    <video id="pVid" playsinline muted style="width:100%;max-width:360px;border-radius:14px;background:#000;aspect-ratio:1;object-fit:cover"></video>
    <p class="mut" id="pSt" style="font-size:13px"></p>
    <p class="mut">${T('Vagy írd be a gépen látható rövid kódot:')}</p>
    <p><input id="pIn" placeholder="ABC-DEF" autocapitalize="characters" autocomplete="off" style="font-family:monospace;font-size:22px;letter-spacing:3px;width:9em;text-align:center;text-transform:uppercase"> <button class="pri" id="pOk">${T('Összekötés')}</button></p></div>`;
  let stream = null, alive = true, busy = false;
  const stop = () => { alive = false; if(stream) stream.getTracks().forEach(t => t.stop()); stream = null; };
  $('bkTop').onclick = () => { stop(); settings(); };
  const st = t => { if($('pSt')) $('pSt').textContent = t; };
  // a telefonnak legyen mentőkódja (ezt kapja meg a gép)
  const ensureCode = async () => { const m = syncMeta(); if(m.c) return m.c; return await syncCreate(); };
  const claim = async key => {
    if(busy) return; busy = true;
    try{
      // összekötéskor mindig a telefon mostani állapota megy fel (akkor is, ha a szerveren egy korábbi, gépi állapot van) –
      // különben a gép a saját régi állapotát töltené vissza, és az összekötés semmit nem változtatna
      const c = await ensureCode(); { const m = syncMeta(); m.t = realNow(); syncMetaPut(m); } await syncPush();
      const j = await (await fetch(OKO_API + '/pair/claim', { method:'POST', headers:{ 'content-type':'application/json' }, body: JSON.stringify({ p:key, c, d:okoDev() }) })).json();
      if(!j.ok){ busy = false; st(T(j.code === 'nocode' ? 'Ez a kód nem jó vagy lejárt. Kérj újat a gépen.' : 'Nem sikerült, próbáld újra.')); return; }
      stop(); { const m = syncMeta(); m.paired = Date.now(); syncMetaPut(m); }
      app.querySelector('.set').innerHTML = `<p style="font-size:40px;margin:20px 0 6px">✅</p><h3>${T('Összekötve!')}</h3><p>${T('A gépen pár másodperc múlva megjelenik a haladásod. Ezután a két eszköz együtt megy: amelyiken utoljára tanultál, annak az állapota nyer.')}</p><p><button class="pri" id="pDone">${T('Rendben')}</button></p>`;
      $('pDone').onclick = settings;
    }catch(e){ busy = false; st(T(e && e.code === 'offline' ? 'Nincs internet.' : 'Nem sikerült, próbáld újra.')); }
  };
  $('pOk').onclick = () => { const v = $('pIn').value.toUpperCase().replace(/[^A-Z0-9]/g, ''); if(v.length === 6) claim(v); else st(T('A kód 6 jelből áll.')); };
  // kamera
  try{
    stream = await navigator.mediaDevices.getUserMedia({ video:{ facingMode:'environment' }, audio:false });
    const v = $('pVid'); if(!v || !alive){ stop(); return; }
    v.srcObject = stream; await v.play();
    st(T('Keresem a QR-kódot…'));
    let det = null; try{ if('BarcodeDetector' in window) det = new BarcodeDetector({ formats:['qr_code'] }); }catch(e){}
    if(!det) await loadScript('vendor/jsQR.js');
    const cv = document.createElement('canvas'), cx = cv.getContext('2d', { willReadFrequently:true });
    const tick = async () => {
      if(!alive || !$('pVid')) return stop();
      let txt = null;
      try{
        if(det){ const r = await det.detect(v); if(r && r[0]) txt = r[0].rawValue; }
        else if(v.videoWidth){ const w = 480, h = Math.round(480 * v.videoHeight / v.videoWidth); cv.width = w; cv.height = h; cx.drawImage(v, 0, 0, w, h); const r = jsQR(cx.getImageData(0, 0, w, h).data, w, h); if(r) txt = r.data; }
      }catch(e){}
      if(txt && txt.startsWith(PAIR_PREFIX)){ st(T('Megvan, összekötöm…')); claim(txt.slice(PAIR_PREFIX.length)); return; }
      setTimeout(tick, 250);
    };
    tick();
  }catch(e){ st(T('A kamerát nem sikerült elindítani. Írd be a rövid kódot.')); }
}

// ---------- „Használd a gépen is”: link küldése magának (a telefon megosztás-ablakával) ----------
const PC_URL = 'https://elefantistvan-creator.github.io/oko-lang/?pc=1';
function pcShare(){
  const url = PC_URL + '&lang=' + LANG + '&target=' + TGT;   // a gépen is a telefon nyelvén nyíljon meg
  const text = T('Okoling a gépen: nyisd meg ezt a linket a számítógépeden, aztán olvasd be a QR-kódot a telefonoddal.') + '\n' + url;
  if(NATIVE && NATIVE.share){ NATIVE.share(text); return; }
  if(navigator.share){ navigator.share({ title:'Okoling', text }).catch(()=>{}); return; }
  (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(() => okoShow(T('Kimásoltam a linket – küldd el magadnak, és nyisd meg a gépen.'), 'happy'), () => okoShow(url, 'nod', true));
}
// használati napok: minden nap, amikor megnyitja, eggyel nő (a 3. napon Oko felajánlja a gépes használatot)
function useDayTick(){
  const d = new Date().toDateString(), u = S.ud || (S.ud = { n:0, last:'' });
  if(u.last !== d){ u.last = d; u.n++; save(); }
  return u.n;
}
setTimeout(() => {
  if(!S.profile) return;
  const n = useDayTick();
  if(n >= 3 && isMobileDev() && !syncMetaPaired() && typeof okoSay === 'function')
    okoSay('pcTip', 'Tudtad? A gépen is tanulhatsz – nagy képernyőn, billentyűzettel, és a haladásod mindkettőn megvan. Koppints ide, és elküldheted magadnak a linket.', 'info', { once:true, act:pcShare });
}, 6000);
const syncMetaPaired = () => { try{ return !!(syncMeta().paired); }catch(e){ return false; } };
// a küldött link a gépen: egyből az összekötés (ha még nincs ott haladás)
setTimeout(() => {
  if(new URLSearchParams(location.search).get('pc') && !isMobileDev() && !syncMeta().c) pairShow(() => home());
}, 800);
