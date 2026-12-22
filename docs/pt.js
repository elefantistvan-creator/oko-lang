// Okoling – pontok (2026-12-17-i döntések)
//  • videó (jutalmazott reklám): +20 · minden új tanult szó: +2 (napi 2 szó = 4) · a napi gyakorló befejezése: +2
//  • játéksegítség: 5 pont, játékonként az első ingyen · prémiumban havi 150 pont (a pontok nem évülnek el)
//  • 200 pont = 1 prémium nap – teljes prémium csomag (2026-12-21 döntés); S.ptDayUntil jelzi, hogy pontból jött.
'use strict';
const PT_VIDEO = 20, PT_WORD = 2, PT_MIX = 2, PT_HELP = 5, PT_PREM_MONTH = 150, PT_DAY = 200;
function ptS(){ S.pt = S.pt || { n:0 }; return S.pt; }
const ptN = () => ptS().n;
// a pont-üzenet megmondja, miért járt a pont (2026-12-22): így a Kérdezd Okot lapon is érthető
const ptWhy = (why, w) => why === 'word' ? T('az új szóért: {w}', {w}) : why === 'mix' ? T('a napi gyakorlásért') : why === 'video' ? T('a videóért') : '';
function ptAdd(n, why, w){
  const p = ptS(); p.n += n; p.log = (p.log || []).concat([[Date.now(), n, why]]).slice(-50); save();
  if(n > 0 && typeof okoShow === 'function' && why !== 'month') setTimeout(() => okoShow(T('+{n} pont', {n}) + (ptWhy(why, w) ? ' ' + ptWhy(why, w) : '') + ' · ' + T('{a} / {b} pont', {a:ptN(), b:PT_DAY}), 'happy'), 400);
}
function ptSpend(n, why){ const p = ptS(); if(p.n < n) return false; ptAdd(-n, why); return true; }
// prémiumban havonta egyszer 150 pont
function ptMonthly(){
  if(!S.premium) return; const p = ptS(), m = new Date().toISOString().slice(0, 7);
  if(p.mon !== m){ p.mon = m; ptAdd(PT_PREM_MONTH, 'month'); }
}
// beváltás: 200 pont → 1 prémium nap (a futó prémium végéhez adódik)
function ptRedeem(){
  if(!ptSpend(PT_DAY, 'day')) return false;
  const from = Math.max(Date.now(), S.premUntil || 0);
  S.premUntil = from + 86400000; S.ptDayUntil = S.premUntil; delete S.premEndSeen; premSync(); save();
  return true;
}
// játéksegítség: g = a játék állapota (g.help: hányszor kért). Az első ingyen, utána 5 pont.
// Visszaad: true, ha mehet a segítség. Ha nincs elég pont, Oko szól.
function ptHelp(g){
  g.help = (g.help || 0);
  if(g.help === 0){ g.help++; return true; }
  if(ptSpend(PT_HELP, 'help')){ g.help++; return true; }
  if(typeof okoShow === 'function') okoShow(T('Ehhez {n} pont kell. Pontot a tanulásért és a videóért kapsz.', {n:PT_HELP}), 'calm');
  return false;
}
const ptHelpLbl = g => (g.help || 0) === 0 ? T('Segítség (ingyen)') : T('Segítség ({n} pont)', {n:PT_HELP});
// a menüben: pontsor + beváltás
function ptMenuLine(){
  const n = ptN();
  return `<span class="ptl">🪙 ${T('{a} / {b} pont', {a:n, b:PT_DAY})}</span>${n >= PT_DAY ? ` <button class="ghost" id="ptGo">${T('Beváltás: 1 prémium nap')}</button>` : ''}`;
}
function ptInfo(){
  const d = document.createElement('div'); d.className = 'modal';
  d.innerHTML = `<div class="box"><h3 style="margin-top:0">🪙 ${T('Pontok')}</h3>
    <p>${T('Pontot kapsz:')}</p>
    <ul style="margin-top:0"><li>${T('minden új tanult szóért: {n}', {n:PT_WORD})}</li><li>${T('a napi gyakorló befejezéséért: {n}', {n:PT_MIX})}</li><li>${T('egy rövid videóért: {n}', {n:PT_VIDEO})}</li><li>${T('prémiumban havonta: {n}', {n:PT_PREM_MONTH})}</li></ul>
    <p>${T('A játékokban egy segítség {n} pont – játékonként az első ingyen.', {n:PT_HELP})}</p>
    <p><b>${T('{n} pont = 1 prémium nap.', {n:PT_DAY})}</b> ${T('A pontok nem vesznek el.')}</p>
    <div class="row"><button class="pri" id="ptOk">${T('Rendben')}</button></div></div>`;
  document.body.appendChild(d); d.querySelector('#ptOk').onclick = () => d.remove();
}
