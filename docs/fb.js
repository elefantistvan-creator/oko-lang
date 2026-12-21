// Okoling – Visszajelzés
// Minden visszajelzés (a 🚩 Furcsa jelzések is) egy helyen gyűlik a telefonon: S.fb.
// Mindegyik mellé elmentjük, melyik anyanyelvű (lang) és melyik nyelvet tanuló (tgt) felhasználótól jön, és milyen szinten.
// Később a szerver (az API-proxyval együtt) ezeket fogadja: sent = 0 → még a telefonon vár.
// Az adminoldalon Oko összefoglalja őket, és az egyes jelzéseket magyarra fordítva mutatja, a nyelv megjelölésével.
'use strict';
const FB_CATS = [ ['nyelv','🔤','Hiba a nyelvben'], ['tech','🛠️','Technikai hiba'], ['otlet','💡','Ötlet'], ['kiv','⭐','Kívánság'], ['egyeb','💬','Egyéb'] ];
const FB_MAX = 300;
function fbAdd(o){
  if(!S.fb) S.fb = [];
  S.fb.push(Object.assign({ id:Date.now().toString(36) + Math.random().toString(36).slice(2, 6), t:Date.now(), lang:LANG, tgt:TGT,
    sub:(S.g && S.g.sub) || 0, app:'okoling', sent:0 }, o));
  if(S.fb.length > FB_MAX) S.fb.splice(0, S.fb.length - FB_MAX);
  save(); fbFlush();
}
// a még el nem küldött visszajelzések a szerverre (ott magyarra fordítva várnak az admin oldalon)
let fbBusy = false;
async function fbFlush(){
  if(fbBusy || typeof OKO_API === 'undefined') return;
  const wait = (S.fb || []).filter(f => !f.sent && f.text).slice(0, 30); if(!wait.length) return;
  fbBusy = true;
  try{
    const j = await (await fetch(OKO_API + '/fb', { method:'POST', headers:{ 'content-type':'application/json' }, body: JSON.stringify({ d: okoDev(), items: wait }) })).json();
    if(j.ok){ const ok = new Set(j.ids || []); (S.fb || []).forEach(f => { if(ok.has(f.id)) f.sent = 1; }); save(); }
  }catch(e){}
  fbBusy = false;
}
setTimeout(fbFlush, 3000);
const fbCat = c => FB_CATS.find(x => x[0] === c) || FB_CATS[4];
function homeV(){
  app.classList.remove('clean');
  let cat = null;
  const mine = (S.fb || []).filter(f => f.kind === 'note').slice(-20).reverse();
  const flags = (S.fb || []).filter(f => f.kind === 'flag').length;
  const wait = (S.fb || []).filter(f => !f.sent).length;
  app.innerHTML = `<div class="masc"><span class="mslot" data-size="56" data-mood="good"></span><span>${T('Írd meg, mi tetszik, mi nem, mi hiányzik. Minden üzenetet elolvasunk.')}</span></div>
    <div class="sec"><h3>✉️ ${T('Visszajelzés')}</h3>
      <p class="mut" style="margin:0 0 8px">${T('Miről szól?')}</p>
      <div class="fbcats">${FB_CATS.map(([k, ic, lb]) => `<button class="pchip fbc" data-c="${k}">${ic} ${T(lb)}</button>`).join('')}</div>
      <textarea id="fbTx" class="inp fbtx" maxlength="1000" placeholder="${T('Ide írhatod – a saját nyelveden is.')}"></textarea>
      <div class="row"><button class="pri" id="fbGo" disabled>${T('Küldés')}</button></div>
      <p class="center mut" id="fbMsg" style="font-size:14px"></p></div>
    <div class="sec"><h3>📋 ${T('Korábbi visszajelzéseid')} (${mine.length})</h3>
      ${mine.length ? mine.map(f => `<div class="li"><span class="mut">${fbCat(f.cat)[1]} ${new Date(f.t).toLocaleDateString(LANG)}</span><br>${esc(f.text)}</div>`).join('') : `<p class="mut">${T('Még nincs ilyen.')}</p>`}
      <p class="mut" style="font-size:13px">${T('🚩 Furcsa jelzéseid: {n}', {n:flags})}${wait ? ' · ' + T('{n} vár továbbításra', {n:wait}) : ''}</p>
      ${wait ? `<p class="center"><button id="fbCp">${T('Másolás')}</button></p>` : ''}</div>`;
  const go = $('fbGo'), tx = $('fbTx'), ready = () => { go.disabled = !(cat && tx.value.trim().length >= 3); };
  app.querySelectorAll('.fbc').forEach(b => b.onclick = () => { cat = b.dataset.c; app.querySelectorAll('.fbc').forEach(x => x.classList.toggle('on', x === b)); ready(); });
  tx.oninput = ready;
  go.onclick = () => {
    fbAdd({ kind:'note', cat, text:tx.value.trim().slice(0, 1000) });
    $('fbMsg').textContent = '✓ ' + T('Köszönöm! Elmentettem.');
    if(typeof okoShow === 'function') okoShow(T('Köszönöm! Elmentettem.'), 'happy');
    setTimeout(homeV, 900);
  };
  // amíg nincs szerver: a várakozó visszajelzések kimásolhatók (nyelv, szint és kategória jelöléssel)
  if($('fbCp')) $('fbCp').onclick = () => {
    const t = (S.fb || []).filter(f => !f.sent).map(f => `[${f.kind === 'flag' ? '🚩' : fbCat(f.cat)[1]} ${f.lang}→${f.tgt} · ${f.sub}] ${f.text}`).join('\n');
    (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => { $('fbCp').textContent = T('Kimásolva') + ' ✓'; })
      .catch(() => box(T('Jelöld ki és másold:') + `<textarea readonly style="width:100%;height:200px">${esc(t)}</textarea>`));
  };
}
