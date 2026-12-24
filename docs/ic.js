// Okoling – saját menüikonok és színtémák (2026-12-22)
// Ikonok: vonal = a szöveg színe, kiemelés = a téma gombszíne (var(--acc)), így minden témában maguktól átszíneződnek.
// Témák: prémium; Oko színe minden témában fix kék.
'use strict';
const IC_A = 'var(--acc)';
const ICONS = {
  g:`<rect x="2.5" y="4" width="8" height="6" rx="1.8"/><rect x="13.5" y="4" width="8" height="6" rx="1.8" fill="${IC_A}" stroke="${IC_A}"/><rect x="7.5" y="14" width="9" height="6" rx="1.8"/>`,
  j:`<path d="M7 8h10a4.5 4.5 0 0 1 4.3 5.8l-1 3.3a2.6 2.6 0 0 1-4.2 1.1L14 16.5h-4l-2.1 1.7a2.6 2.6 0 0 1-4.2-1.1l-1-3.3A4.5 4.5 0 0 1 7 8z"/><path d="M7.5 11v3M6 12.5h3"/><circle cx="16" cy="11.6" r="1.1" fill="${IC_A}" stroke="${IC_A}"/><circle cx="18" cy="13.6" r="1.1" fill="${IC_A}" stroke="${IC_A}"/>`,
  r:`<path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5z"/><path d="M12 6.5v13"/><path d="M15.5 4.8v5l1.5-1.2 1.5 1.2V4.6" fill="${IC_A}" stroke="${IC_A}"/>`,
  n:`<circle cx="12" cy="5.5" r="2.4" fill="${IC_A}" stroke="${IC_A}"/><path d="M12 8v3.5M6 15.5V13.5h12v2"/><circle cx="6" cy="18" r="2.3"/><circle cx="18" cy="18" r="2.3"/>`,
  d:`<rect x="6.5" y="3.5" width="12" height="15" rx="2"/><path d="M4 7v11.5a2 2 0 0 0 2 2h10"/><path d="M10 8h5M10 11.5h5"/><rect x="15.5" y="14" width="3" height="4.5" rx="1" fill="${IC_A}" stroke="${IC_A}"/>`,
  f:`<path d="M3.5 6.5a3 3 0 0 1 3-3h6a3 3 0 0 1 3 3v3a3 3 0 0 1-3 3H9l-3 2.5v-2.6a3 3 0 0 1-2.5-2.9z"/><path d="M11 13.5v.5a3 3 0 0 0 3 3h3l3 2.5v-2.6a3 3 0 0 0 1-2.4v-3a3 3 0 0 0-3-3h-1.2" stroke="${IC_A}"/>`,
  o:`<path d="M4 7a3.5 3.5 0 0 1 3.5-3.5h9A3.5 3.5 0 0 1 20 7v6a3.5 3.5 0 0 1-3.5 3.5H11l-4.5 3.5v-3.6A3.5 3.5 0 0 1 4 13z"/><circle cx="12" cy="10" r="3" stroke="${IC_A}" stroke-width="2.4"/>`,
  p:`<path d="M3.5 20.5h17"/><rect x="5" y="12" width="3.2" height="6" rx="1"/><rect x="10.4" y="8" width="3.2" height="10" rx="1"/><rect x="15.8" y="4" width="3.2" height="14" rx="1" fill="${IC_A}" stroke="${IC_A}"/>`,
  v:`<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M3.8 7l8.2 6 8.2-6"/><circle cx="19" cy="6" r="2.6" fill="${IC_A}" stroke="var(--card)" stroke-width="1.6"/>`,
  // játékok (2026-12-23)
  gV:`<path d="M13.5 2.5L5 13.5h6l-1.5 8 8.5-11h-6z" fill="${IC_A}" stroke="${IC_A}"/>`,
  gT:`<rect x="3" y="14.5" width="5.5" height="5.5" rx="1"/><rect x="9.25" y="14.5" width="5.5" height="5.5" rx="1"/><rect x="15.5" y="14.5" width="5.5" height="5.5" rx="1"/><rect x="9.25" y="8.25" width="5.5" height="5.5" rx="1"/><rect x="15.5" y="2.5" width="5.5" height="5.5" rx="1" fill="${IC_A}" stroke="${IC_A}"/>`,
  gX:`<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18M15 3v18M3 9h18M3 15h18"/><rect x="15" y="3" width="6" height="6" fill="${IC_A}" stroke="${IC_A}"/><rect x="3" y="15" width="6" height="6" fill="${IC_A}" stroke="${IC_A}"/>`,
  gK:`<rect x="2.5" y="7" width="9" height="10" rx="2"/><path d="M5 14.5l2-5.5 2 5.5M5.7 12.7h2.6"/><rect x="12.5" y="7" width="9" height="10" rx="2" fill="${IC_A}" stroke="${IC_A}"/><circle cx="17" cy="12" r="2.2" stroke="var(--card)" stroke-width="1.8"/>`,
  gF:`<circle cx="7" cy="12" r="4" fill="${IC_A}" stroke="${IC_A}"/><circle cx="7" cy="12" r="1.4" fill="var(--card)" stroke="none"/><path d="M11 12h10.5M18 12v3.5M21 12v2.5"/>`,
  gIt:`<circle cx="12" cy="12" r="9"/><path d="M12 5.5l2.5 6.5L12 18.5 9.5 12z"/><path d="M12 5.5l2.5 6.5h-5z" fill="${IC_A}" stroke="${IC_A}"/>`,
  gR:`<rect x="2.5" y="10" width="12.5" height="7" rx="2"/><path d="M5.5 13.5h6.5"/><path d="M18.5 10.5V20"/><circle cx="18.5" cy="7.5" r="3" fill="${IC_A}" stroke="${IC_A}"/>`,
  gS:`<path d="M12 4v16M7.5 20.5h9M4 7h16"/><path d="M4 7l-2.5 6h5z"/><path d="M1.5 13a2.5 2 0 0 0 5 0"/><path d="M20 7l-2.5 6h5z" fill="${IC_A}" stroke="${IC_A}"/><path d="M17.5 13a2.5 2 0 0 0 5 0" fill="${IC_A}" stroke="${IC_A}"/>`,
  gA:`<rect x="9" y="14" width="6" height="6.5" rx="1.2"/><path d="M3.5 20C4.5 9 15 6.5 19.5 16" stroke="${IC_A}" stroke-width="2"/><path d="M20.5 11.8l-.6 4.6-4.3-1.6" stroke="${IC_A}" stroke-width="2"/>`,
  gI:`<path d="M3 7h4c4 0 6 10 10 10h4"/><path d="M18 14l3 3-3 3"/><path d="M3 17h4c4 0 6-10 10-10h4" stroke="${IC_A}" stroke-width="2"/><path d="M18 4l3 3-3 3" stroke="${IC_A}" stroke-width="2"/>`,
  gH:`<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/><path d="M8 8l5 5M13 8l-5 5" stroke="${IC_A}" stroke-width="2"/>`,
  gL:`<rect x="2.5" y="8.5" width="10" height="7" rx="3.5"/><rect x="11.5" y="8.5" width="10" height="7" rx="3.5" stroke="${IC_A}" stroke-width="2"/>`,
  gW:`<rect x="2.5" y="5" width="8" height="5.5" rx="1.5"/><rect x="13.5" y="5" width="8" height="5.5" rx="1.5" fill="${IC_A}" stroke="${IC_A}"/><rect x="2.5" y="13.5" width="8" height="5.5" rx="1.5" fill="${IC_A}" stroke="${IC_A}"/><rect x="13.5" y="13.5" width="8" height="5.5" rx="1.5"/><path d="M10.5 7.75h3M10.5 16.25h3"/>`,
  lock:`<rect x="5" y="10.5" width="14" height="10" rx="2.5" fill="${IC_A}" stroke="${IC_A}"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>`
};
const icSvg = k => `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[k] || ''}</svg>`;

// ---------- színtémák ----------
// [osztály, név, háttér, gombszín] – az első a mostani sötét, ez az ingyenes
const THEMES = [['', 'Sötét', '#16202c', '#4ea1ff'], ['th-light', 'Világos', '#eceee9', '#5b93cc'], ['th-olive', 'Olíva', '#3c4234', '#a7b77a'], ['th-beige', 'Bézs-barna', '#ebe2d5', '#b0835a'], ['th-pink', 'Pink', '#f7dfe8', '#df6f9e']];
// a választott téma csak prémiumban él; ha lejár a prémium, a sötét jön vissza (a választás megmarad)
function thApply(){
  if(typeof document === 'undefined' || !document.body) return;
  const want = S.premium ? (S.theme || '') : '', th = THEMES.find(t => t[0] === want) || THEMES[0];
  THEMES.forEach(t => { if(t[0]) document.body.classList.toggle(t[0], t[0] === th[0]); });
  const m = document.querySelector('meta[name=theme-color]'); if(m) m.setAttribute('content', th[2]);
  try{ localStorage.setItem('oko.th', th[0]); }catch(e){}   // a következő indításkor az első pillanattól ez látszik
  document.querySelectorAll('img.onblogo').forEach(i => { i.src = logoSrc(); });
}
// a világos témákon a sötét betűs logó kell (a sima logó betűi fehérek)
const logoSrc = () => /\bth-(light|beige|pink)\b/.test(document.body.className) ? 'logo-light.svg' : 'logo.svg';
function thHtml(){
  const cur = S.premium ? (S.theme || '') : '';
  return `<div class="sec"><h3>🎨 ${T('Téma')}</h3><div class="thsw">${THEMES.map(([c, n, bg, ac]) =>
    `<button class="thb${c === cur ? ' on' : ''}" data-th="${c}" style="background:${bg};color:${c === '' || c === 'th-olive' ? '#eef1e8' : '#3d3a36'}"><i style="background:${ac}"></i><span>${T(n)}</span></button>`).join('')}</div>
    ${S.premium ? '' : `<p class="mut" style="font-size:13px">⭐ ${T('A színtémák a prémium részei. Oko mindegyikben ugyanaz marad.')}</p>`}</div>`;
}
function thWire(rerender){
  document.querySelectorAll('.thb').forEach(b => b.onclick = () => {
    const c = b.dataset.th;
    if(c && !S.premium){ if(typeof premSheet === 'function') premSheet(); return; }
    S.theme = c; save(); thApply();
    document.querySelectorAll('.thb').forEach(x => x.classList.toggle('on', x === b));
  });
}
// induláskor azonnal (a mentett állapotból), hogy ne villanjon fel a sötét
if(typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', () => { try{ if(typeof premSync === 'function') premSync(); else thApply(); }catch(e){ try{ thApply(); }catch(e2){} } });
