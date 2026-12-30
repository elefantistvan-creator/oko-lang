// Ikon-súgó (2026-12-30): az ikonos gombok mellett az első 2 alkalommal magától feltűnik egy kis buborék (3 mp),
// utána már csak kérésre: gépen rámutatásra (title), telefonon hosszú nyomásra.
'use strict';
const TIPS = [
  ['.spkb', 'mic', 'Mondd ki hangosan – Oko meghallgatja a kiejtésed.'],
  ['#snd, #kS2', 'snd', 'Meghallgatod még egyszer.'],
  ['#muteBtn', 'mute', 'Hang ki/be – a felolvasás némítása.'],
  ['#mnBtn', 'menu', 'Menü – innen éred el az összes részt.'],
  ['#setBtn', 'set', 'Beállítások – hang, színek, nyelv, mentőkód.'],
  ['#czBk, #xBk', 'bk', 'Az utolsó darab visszavétele.'],
  ['#hvH, #skHelp', 'help', 'Segítség – az első ingyen, utána pontba kerül.'],
  ['#fDir', 'dir', 'Fordítás iránya – koppints a váltáshoz.'],
  ['#quit', 'quit', 'Kilépés a feladatból.'],
  ['#flg', 'flag', 'Ha egy mondat furcsa vagy hibás, jelezd – kijavítjuk.']
];
const TIP_MAX = 2;
function tipS(){ try{ return S.tipN = S.tipN || {}; }catch(e){ return {}; } }
function tipBubble(el, txt){
  if(!el || !el.isConnected) return;
  document.querySelectorAll('.tipb').forEach(x => x.remove());
  const r = el.getBoundingClientRect(); if(!r.width) return;
  const b = document.createElement('div'); b.className = 'tipb'; b.textContent = txt; document.body.appendChild(b);
  const w = b.offsetWidth, h = b.offsetHeight, vw = innerWidth;
  let left = Math.min(Math.max(8, r.left + r.width / 2 - w / 2), vw - w - 8), top = r.bottom + 8;
  if(top + h > innerHeight - 8){ top = r.top - h - 8; b.classList.add('up'); }
  b.style.left = left + 'px'; b.style.top = top + 'px';
  b.style.setProperty('--ax', Math.max(12, Math.min(w - 12, r.left + r.width / 2 - left)) + 'px');
  b.onclick = () => b.remove();
  setTimeout(() => b.remove(), 3000);
}
let tipBusy = 0;
function tipScan(){
  for(const [sel, key, txt] of TIPS){
    document.querySelectorAll(sel).forEach(el => {
      const t = T(txt);
      if(!el.dataset.tip){ el.dataset.tip = key; el.title = t;
      let lp = null;   // hosszú nyomás (telefon)
      el.addEventListener('touchstart', () => { lp = setTimeout(() => { lp = 'done'; tipBubble(el, t); }, 550); }, { passive:true });
      el.addEventListener('touchend', e => { if(lp === 'done'){ e.preventDefault(); } clearTimeout(lp); lp = null; });
      el.addEventListener('touchmove', () => { clearTimeout(lp); lp = null; }, { passive:true }); }
      const n = tipS();   // a buborék gombonként egyszer, kulcsonként összesen TIP_MAX-szor; egyszerre csak egy
      if(!el.dataset.tipShown && (n[key] || 0) < TIP_MAX && !tipBusy && el.getBoundingClientRect().width){
        el.dataset.tipShown = 1; n[key] = (n[key] || 0) + 1; try{ save(); }catch(e){}
        tipBusy = 1; setTimeout(() => { tipBubble(el, t); setTimeout(() => { tipBusy = 0; tipScan(); }, 3200); }, 600);   // egyszerre csak egy buborék
      }
    });
  }
}
let tipT = null;
new MutationObserver(() => { clearTimeout(tipT); tipT = setTimeout(tipScan, 250); }).observe(document.documentElement, { childList:true, subtree:true });
