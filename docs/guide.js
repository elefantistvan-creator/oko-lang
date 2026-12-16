// Oko bemutatja az appot – egyszerre mindig csak egy dolgot.
// · menüoldal: a még nem használható menük halványan, lakattal látszanak; koppintásra Oko elmondja, mi az, és mikor nyílik
// · kinyílás: a tanult szavak száma (vagy a második nap) nyitja; Oko egy mondatban bejelenti, a csempe felvillan
// · első belépés: „Szia! Én Oko vagyok… Kezdjük?” – a Folytatás gomb „Kezdjük” lesz és lüktet
// · első feladat: egy kéz rámutat a jó darabra; az első kör után „Látod? Ennyi az egész.”
// A szabály a tanult szavak számán múlik, így akinek már sok szava van, annak minden nyitva marad.
'use strict';
const GUIDE = {
  d:{ n:5,  ic:'📚', name:'Szótár',   what:'Itt gyűlnek a szavaid.' },
  j:{ n:10, ic:'🎮', name:'Szójáték', what:'Gyors játékok a tanult szavaiddal.' },
  r:{ n:20, ic:'📖', name:'Olvasó',   what:'Rövid történetek, csak a te szavaidból.' },
  n:{ day:2, ic:'📐', name:'Nyelvtan', what:'A szabályok röviden, példákkal.' },
  p:{ day:2, ic:'📊', name:'Saját',    what:'Itt látod, mennyit haladtál.' }
};
function guideS(){ return S.guide = S.guide || { open:{}, lockSeen:{}, hi:0, hand:0 }; }
function guideLearned(){ try{ return dLearned().length; }catch(e){ return 0; } }
function guideDays(){ try{ if(typeof okoDay === 'function') okoDay(); return (okoS().days || []).length; }catch(e){ return 1; } }
function guideOpen(k){
  const u = GUIDE[k]; if(!u) return true;
  const s = guideS(); if(s.open && s.open[k]) return true;   // ami egyszer kinyílt, nyitva marad
  return u.n ? guideLearned() >= u.n : guideDays() >= u.day;
}
function guideWhen(k){
  const u = GUIDE[k];
  return u.n ? T('{n} tanult szó után nyílik ki – még {m}.', { n:u.n, m:Math.max(1, u.n - guideLearned()) })
             : T('A második alkalommal nyílik ki.');
}
// a menüoldal végén hívódik (szotar.js → homeMenu)
function guideMenu(){
  const s = guideS(); s.open = s.open || {}; s.lockSeen = s.lockSeen || {};
  let fresh = null;
  app.querySelectorAll('.mtile[data-k]').forEach(b=>{
    const k = b.dataset.k, u = GUIDE[k]; if(!u) return;
    if(guideOpen(k)){
      if(!s.open[k]){ s.open[k] = Date.now(); if(s.lockSeen[k] && !fresh) fresh = k; }   // csak az kap bejelentést, ami zárva volt előtte
      return;
    }
    s.lockSeen[k] = 1;
    b.classList.add('lock'); b.insertAdjacentHTML('beforeend', '<span class="mlk">🔒</span>');
    b.onclick = () => okoShow(`${u.ic} ${T('Ez a {x}.', { x:T(u.name) })} ${T(u.what)} ${guideWhen(k)}`, 'point');
  });
  save();
  const go = $('mGo');
  if(!s.hi){   // legelső menü: bemutatkozás, és egyetlen dolog világít: Kezdjük
    if(go){ go.textContent = T('Kezdjük'); go.classList.add('gpulse'); }
    setTimeout(()=>okoShow(T('Szia, {n}! Én Oko vagyok. Mindig csak egy dolgot mutatok, nem kell mindent egyszerre tudnod. Kezdjük?', { n:S.profile ? esc(S.profile.name) : '' }), 'wave', true), 600);
    s.hi = Date.now(); save();
    return;
  }
  if(fresh){
    const b = app.querySelector(`.mtile[data-k="${fresh}"]`); if(b) b.classList.add('mnew');
    const u = GUIDE[fresh];
    setTimeout(()=>okoShow(`${u.ic} ${T('Kinyílt: {x}!', { x:T(u.name) })} ${T(u.what)}`, 'happy', true), 600);
  }
}
// első feladat: egy kéz rámutat arra, amire koppintani kell (csak egyszer, az első feladatnál)
function guideHandWanted(){ return !guideS().hand; }
function guideHand(el){
  if(!el || el.querySelector('.ghand')) return;
  if(getComputedStyle(el).position === 'static') el.style.position = 'relative';
  el.insertAdjacentHTML('beforeend', '<span class="ghand" aria-hidden="true">👆</span>');
}
function guideHandDone(){
  const s = guideS(); if(s.hand) return; s.hand = Date.now(); save();
  setTimeout(()=>{ if(typeof okoShow === 'function') okoShow(T('Látod? Ennyi az egész. Így rakod össze a mondatokat.'), 'happy'); }, 1400);
}
