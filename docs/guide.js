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
function guideS(){ const g = S.guide = S.guide || { open:{}, lockSeen:{}, hi:0, hand:0 }; if(!g.carried) guideCarry(g); return g; }
// a többi tanult nyelv bemutató-állapota: ami ott már kinyílt / megvolt, az itt is (új nyelvnél ne kezdőként induljon a menü)
function otherStates(){
  const out = [];
  try{ for(let i = 0; i < localStorage.length; i++){ const k = localStorage.key(i);
    if(k && /^satzbau\.v1(\.|$)/.test(k) && k !== KEY){ try{ const o = JSON.parse(localStorage.getItem(k)); if(o) out.push(o); }catch(e){} } } }catch(e){}
  return out;
}
function guideCarry(g){
  g.carried = 1;
  for(const o of otherStates()){ const og = o.guide; if(!og) continue;
    for(const k in (og.open || {})) if(!g.open[k]) g.open[k] = og.open[k];
    if(og.hi && !g.hi) g.hi = og.hi;
    if(og.hand && !g.hand) g.hand = og.hand;
  }
}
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
    b.classList.add('lock'); b.insertAdjacentHTML('beforeend', `<span class="mlk">${typeof icSvg === 'function' ? icSvg('lock') : '🔒'}</span>`);
    b.onclick = () => okoShow(`${u.ic} ${T('Ez a {x}.', { x:T(u.name) })} ${T(u.what)} ${guideWhen(k)}`, 'point');
  });
  save();
  if(!s.hi){ s.hi = Date.now(); save(); setTimeout(guideTour, 600); return; }   // legelső menü: Oko végigmutatja
  if(fresh){
    const b = app.querySelector(`.mtile[data-k="${fresh}"]`); if(b) b.classList.add('mnew');
    const u = GUIDE[fresh];
    setTimeout(()=>okoShow(`${u.ic} ${T('Kinyílt: {x}!', { x:T(u.name) })} ${T(u.what)}`, 'happy', true), 600);
  }
}
// a nyitott menük, egyenként – mindegyik egy buborék, koppintásra jön a következő; a végén: a többi később nyílik, Kezdjük
const GUIDE_OPEN = {
  g:'🧩 A Gyakorló: itt tanulsz. Minden nap pár új szó, mondatokban, lépésről lépésre. A nagy gomb is ide visz.',
  f:'🌍 A Fordító: ha gyorsan mondanál valamit, írd be vagy mondd be, és lefordítom. A mondataid el is mentődnek, később gyakorolhatod őket.',
  o:'💬 Oko – vagyis én: kérdezhetsz tőlem bármit a nyelvről, ha valamit nem értesz.',
  v:'✉️ Visszajelzés: ha valami furcsa, vagy ötleted van, itt írhatsz nekem. Minden üzenetet elolvasnak.'
};
function guideTour(){
  if(!app.querySelector('.mgrid')) return;
  const name = S.profile ? esc(S.profile.name) : '';
  const steps = [{ t:T('Szia, {n}! Én Oko vagyok. Egyenként mindent megmutatok, nem kell mindent egyszerre tudnod.', { n:name }), mood:'wave' }];
  app.querySelectorAll('.mtile[data-k]').forEach(b=>{
    const k = b.dataset.k; if(!GUIDE_OPEN[k] || b.classList.contains('lock')) return;
    let t = T(GUIDE_OPEN[k]);
    if(typeof PREMIUM_TABS !== 'undefined' && PREMIUM_TABS[k] && !S.premium) t += ' ' + T('Ez a prémium része, később kipróbálhatod.');
    steps.push({ t, k, mood: k === 'o' ? 'wave' : 'point' });
  });
  if(app.querySelector('.mtile.lock')) steps.push({ t:T('🔒 A halvány menük később nyílnak ki, ahogy haladsz. Mindegyiknél szólok majd.'), mood:'nod' });
  steps.push({ t:T('Kezdjük? Nyomd meg a nagy gombot.'), mood:'happy', go:true });
  let i = 0;
  // amíg a séta megy, csak a buborék kattintható (a nagy gomb szürke, felirat nélkül) – a kezdő ne nyomjon mellé
  document.body.classList.add('gtour');
  const go0 = $('mGo'); if(go0){ go0.dataset.t = go0.textContent; go0.textContent = ''; go0.disabled = true; }
  const end = () => {
    document.body.classList.remove('gtour');
    app.querySelectorAll('.gfocus').forEach(e=>e.classList.remove('gfocus'));
    const go = $('mGo'); if(go){ go.disabled = false; go.textContent = T('Kezdjük'); go.classList.add('gpulse'); }
  };
  const show = () => {
    app.querySelectorAll('.gfocus').forEach(e=>e.classList.remove('gfocus'));
    const st = steps[i]; if(!st || !app.querySelector('.mgrid')) return document.body.classList.remove('gtour');
    if(st.k){ const b = app.querySelector(`.mtile[data-k="${st.k}"]`); if(b) b.classList.add('gfocus'); }
    if(st.go) end();   // utolsó buborék: a gomb aktív „Kezdjük” lesz
    const el = okoShow(st.t, st.mood, true, 'first');
    if(!el) return end();
    if(i < steps.length - 1){
      const t = el.querySelector('.okot') || el;
      t.insertAdjacentHTML('afterend', `<button class="gnext">${T('Tovább')} ›</button>`);
      el._act = () => { i++; setTimeout(show, 250); };
    }
  };
  show();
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
  // ha épp szól Oko (pl. az ismeretlen szavakról), nem lökjük le: sorba áll, és utána jön
  setTimeout(()=>{ const t = 'Látod? Ennyi az egész. Így rakod össze a mondatokat.';
    if(typeof okoEl !== 'undefined' && okoEl && typeof okoQ !== 'undefined') okoQ.push({ text:t, mood:'happy' });
    else if(typeof okoShow === 'function') okoShow(T(t), 'happy'); }, 1400);
}
