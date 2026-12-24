// Okoling – pontok (2026-12-17-i döntések)
//  • videó (jutalmazott reklám): +20 · minden új tanult szó: +2 (napi 2 szó = 4) · a napi gyakorló befejezése: +2
//  • játéksegítség: 5 pont, játékonként az első ingyen · prémiumban havi 150 pont (a pontok nem évülnek el)
//  • 200 pont = 1 prémium nap – teljes prémium csomag (2026-12-21 döntés); S.ptDayUntil jelzi, hogy pontból jött.
'use strict';
const PT_VIDEO = 20, PT_WORD = 2, PT_MIX = 2, PT_HELP = 5, PT_PREM_MONTH = 150, PT_DAY = 200;
function ptS(){ S.pt = S.pt || { n:0 }; return S.pt; }
const ptN = () => ptS().n;
// a pont-üzenet megmondja, miért járt a pont (2026-12-22): így a Kérdezd Okot lapon is érthető
const ptWhy = (why, w) => why === 'word' ? T('az új szóért: {w}', {w}) : why === 'mix' ? T('a napi gyakorlásért') : why === 'video' || why === 'video2' ? T('a videóért') : why === 'read' ? T('a felolvasásért') : '';
function ptAdd(n, why, w){
  const p = ptS(); p.n += n; p.log = (p.log || []).concat([w ? [Date.now(), n, why, String(w)] : [Date.now(), n, why]]).slice(-50); save();
  // a látható pontsor azonnal frissüljön (2026-12-24: videó után csak menüváltáskor frissült)
  document.querySelectorAll('.ptl').forEach(el => el.textContent = '🪙 ' + T('{n} pont', {n:ptN()}) + ' · ' + T('Pontbolt'));
  if(n > 0 && typeof okoShow === 'function' && why !== 'month') setTimeout(() => okoShow(T('+{n} pont', {n}) + (ptWhy(why, w) ? ' ' + ptWhy(why, w) : '') + ' · ' + T('{a} / {b} pont', {a:ptN(), b:PT_DAY}), 'happy'), 400);
}
function ptSpend(n, why){ const p = ptS(); if(p.n < n) return false; ptAdd(-n, why); return true; }
// prémiumban havonta egyszer 150 pont
function ptMonthly(){
  if(!S.premium) return; const p = ptS(), m = new Date().toISOString().slice(0, 7);
  if(p.mon !== m){ p.mon = m; ptAdd(PT_PREM_MONTH, 'month'); }
}
// beváltás: 200 pont → 1 prémium nap (a futó prémium végéhez adódik)
// hetente legfeljebb 1 prémium nap váltható be (2026-12-23): így a pont kóstoló marad, nem az előfizetés helyett
const PT_WEEK = 1, PT_VID2 = 10, PT_VID2_MAX = 2, PT_OKO = 40;
function ptWeekKey(){ const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return d.toISOString().slice(0, 10); }
function ptWk(){ const p = ptS(), k = ptWeekKey(); if(!p.wk || p.wk.k !== k) p.wk = { k, n:0 }; return p.wk; }
const ptWeekLeft = () => Math.max(0, PT_WEEK - ptWk().n);
function ptRedeem(){
  if(!ptWeekLeft()) return false;
  if(!ptSpend(PT_DAY, 'day')) return false;
  ptWk().n++;
  const from = Math.max(Date.now(), S.premUntil || 0);
  S.premUntil = from + 86400000; S.ptDayUntil = S.premUntil; delete S.premEndSeen; premSync(); save();
  return true;
}
// játéksegítség: g = a játék állapota (g.help: hányszor kért). Az első ingyen, utána 5 pont.
// Visszaad: true, ha mehet a segítség. Ha nincs elég pont, Oko szól.
// cost: a segítség ára (alapból 5; keresztrejtvény-betű 1, hibavadász 1, szólánc 2 – 2026-12-23)
function ptHelp(g, cost = PT_HELP){
  g.help = (g.help || 0);
  if(g.help === 0){ g.help++; return true; }
  if(ptSpend(cost, 'help')){ g.help++; return true; }
  if(typeof okoShow === 'function') okoShow(T('Ehhez {n} pont kell. Pontot a tanulásért és a videóért kapsz.', {n:cost}), 'calm');
  return false;
}
const ptHelpLbl = (g, cost = PT_HELP) => (g.help || 0) === 0 ? T('Segítség (ingyen)') : T('Segítség ({n} pont)', {n:cost});
// a menüben: pontsor + beváltás
function ptMenuLine(){
  const n = ptN();
  return `<span class="ptl">🪙 ${T('{n} pont', {n})} · ${T('Pontbolt')}</span>${n >= PT_DAY && ptWeekLeft() ? ` <button class="ghost" id="ptGo">${T('Beváltás: 1 prémium nap')}</button>` : ''}`;
}
// önként nézett videó: +10 pont, naponta legfeljebb 2
function ptVidS(){ const p = ptS(); if(!p.vd || p.vd.d !== today()) p.vd = { d:today(), n:0 }; return p.vd; }
async function ptVideo(after){
  if(ptVidS().n >= PT_VID2_MAX) return;
  const ok = typeof adShow === 'function' ? await adShow() : false;
  if(ok){ ptVidS().n++; ptAdd(PT_VID2, 'video2'); }
  if(after) after();
}
// napi extrák pontért (a nap végén lejárnak)
function ptX(){ const p = ptS(); if(!p.x || p.x.d !== today()) p.x = { d:today() }; return p.x; }
const ptXn = k => ptX()[k] || 0;
const okoDayOn = () => !!(S.ptOko && S.ptOko === today());       // Oko egy napra (csak kérdezni; küldetést nem indít)
// a bolt: [kulcs, ár, kinek ('all' | 'free' | 'prem'), cím, mit ad]
const PT_SHOP = [
  ['spk', 10, 'all', '+5 kimondás', 'a Mondd ki!-hez, ma'],
  ['rd', 15, 'all', '+1 Olvasó-szöveg', 'még egy mai szöveg'],
  ['jt', 10, 'free', '+3 játékkör', 'ma'],
  ['rev', 10, 'free', '+10 ismétlés', 'ma'],
  ['oko', PT_OKO, 'free', 'Oko egy napra', 'egész nap kérdezhetsz tőle (10 kérdés)'],
  ['fp', 10, 'prem', '+10 gyakorlómondat', 'ma'],
];
function ptBuy(k){
  const it = PT_SHOP.find(x => x[0] === k); if(!it) return false;
  if(k === 'oko' && okoDayOn()) return false;
  if(!ptSpend(it[1], k)) return false;
  if(k === 'spk') ptX().spk = ptXn('spk') + 5;
  else if(k === 'rd') ptX().rd = ptXn('rd') + 1;
  else if(k === 'jt') ptX().jt = ptXn('jt') + 3;
  else if(k === 'rev') ptX().rev = ptXn('rev') + 10;
  else if(k === 'oko') S.ptOko = today();
  else if(k === 'fp' && typeof fpS === 'function') fpS().x += 10;
  save(); return true;
}
// pontnapló (2026-12-24): az utolsó mozgások, hogy minden pont visszakövethető legyen
const PT_LOGN = {word:'új szó', mix:'napi gyakorlás', video:'nap végi videó', video2:'rövid videó', read:'felolvasás', month:'havi prémium pont', day:'1 prémium nap', help:'segítség a játékban',
  spk:'+5 kimondás', rd:'+1 Olvasó-szöveg', jt:'+3 játékkör', rev:'+10 ismétlés', oko:'Oko egy napra', fp:'+10 gyakorlómondat'};
function ptLogHtml(){
  const L = (ptS().log || []).slice(-12).reverse(); if(!L.length) return '<p class="mut">' + T('Még nincs pontmozgás.') + '</p>';
  return '<div class="ptlog">' + L.map(([t, n, why, w]) => { const d = new Date(t);
    return `<div class="ptlr"><span class="mut">${d.getMonth()+1}.${d.getDate()}. ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}</span><span>${T(PT_LOGN[why] || why)}${w ? ': ' + esc(w) : ''}</span><b class="${n < 0 ? 'neg' : 'pos'}">${n > 0 ? '+' : ''}${n}</b></div>`; }).join('') + '</div>';
}
function ptInfo(){
  const old = document.getElementById('ptM'); if(old) old.remove();
  const d = document.createElement('div'); d.className = 'modal'; d.id = 'ptM';
  const n = ptN(), who = S.premium ? 'prem' : 'free', vl = PT_VID2_MAX - ptVidS().n;
  const shop = PT_SHOP.filter(x => x[2] === 'all' || x[2] === who).map(([k, c, , h, sub]) => {
    const own = k === 'oko' && okoDayOn();
    return `<div class="ptrow"><div><b>${T(h)}</b><br><span class="mut">${T(sub)}</span></div><button class="ghost ptb" data-k="${k}"${own || n < c ? ' disabled' : ''}>${own ? '✓' : '🪙 ' + c}</button></div>`; }).join('');
  d.innerHTML = `<div class="mbox ptbox"><button class="ghost ckx" id="ptX" aria-label="${T('Bezárás')}">✕</button><h3 style="margin-top:0">🪙 ${T('Pontbolt')} · ${T('{n} pont', {n})}</h3>
    <p class="pth">${T('Így szerzel')}</p>
    <ul class="ptl2"><li>${T('minden új tanult szóért: {n}', {n:PT_WORD})}</li><li>${T('a napi gyakorló befejezéséért: {n}', {n:PT_MIX})}</li>
      <li>${T('a felolvasott szövegért: ⭐⭐⭐ 10 · ⭐⭐ 6 · ⭐ 3 (újraolvasásnál a javulásért)')}</li>
      ${S.premium ? `<li>${T('prémiumban havonta: {n}', {n:PT_PREM_MONTH})}</li>` : `<li>${T('a nap végi videóért: {n}', {n:PT_VIDEO})}</li>`}
      <li>${T('egy rövid videóért, ha te kéred: {n} (naponta {m})', {n:PT_VID2, m:PT_VID2_MAX})}</li></ul>
    ${vl > 0 ? `<div class="row" style="margin:0 0 8px"><button class="ghost" id="ptV">▶️ ${T('Videó: +{n} pont', {n:PT_VID2})} (${vl})</button></div>` : ''}
    <p class="pth">${T('Erre költheted')}</p>
    <div class="ptrow"><div><b>${T('1 prémium nap')}</b><br><span class="mut">${T('hetente 1 váltható be · ezen a héten: {a} / {b}', {a:ptWk().n, b:PT_WEEK})}</span></div><button class="ghost ptb" data-k="day"${n < PT_DAY || !ptWeekLeft() ? ' disabled' : ''}>🪙 ${PT_DAY}</button></div>
    ${shop}
    <div class="ptrow"><div><b>${T('Segítség a játékokban')}</b><br><span class="mut">${T('játékonként az első ingyen')} · ${T('rejtvénybetű és hibavadász 1, szólánc 2, szókirakó 5')}</span></div><span class="mut">🪙 1–5</span></div>
    <details class="ptlogd"><summary>${T('Pontnapló')}</summary>${ptLogHtml()}</details>
    <p class="mut" style="font-size:13px;margin:10px 0 0">${T('A pontok nem vesznek el. A napi extrák a nap végéig érvényesek.')}</p>
    <div class="row"><button class="pri" id="ptOk">${T('Rendben')}</button></div></div>`;
  document.body.appendChild(d);
  const re = () => { ptInfo(); if(typeof home === 'function' && S.tab === 'm' && typeof homeMenu === 'function') homeMenu(); };
  d.querySelector('#ptOk').onclick = () => { d.remove(); if(typeof homeMenu === 'function' && !S.tab) homeMenu(); };
  d.querySelector('#ptX').onclick = d.querySelector('#ptOk').onclick;
  if(d.querySelector('#ptV')) d.querySelector('#ptV').onclick = () => { d.remove(); ptVideo(ptInfo); };
  d.querySelectorAll('.ptb').forEach(b => b.onclick = () => {
    const k = b.dataset.k, ok = k === 'day' ? ptRedeem() : ptBuy(k);
    if(ok && typeof okoShow === 'function') okoShow(k === 'day' ? T('Beváltva: 1 nap prémium indult.') : T('Megvan! Jó tanulást.'), 'happy');
    ptInfo();
  });
}
