// Okoling – Mondd ki! (2026-12-23): a mondat meghallgatása, kimondása, és hogy mennyit értett belőle a telefon (%).
// Oko hulláma a felolvasással együtt fut (díszítés: a szótagokból rajzolva), a tanulóé élő (a telefon hangerő-jele). Utána pörög fel a %.
// A % az érthetőség: a felismert szöveg és a mondat egyezése (nem hangonkénti kiejtés-mérés). Napi keret: ingyen 5, prémium 10;
// ha a telefon semmit sem hallott, nem számít bele.
'use strict';
const SPK_FREE = 5, SPK_PREM = 10;
function spkS(){ if(!S.spd || S.spd.d !== today()) S.spd = { d:today(), n:0 }; return S.spd; }
const spkLeft = () => S.unl ? 99 : Math.max(0, (S.premium ? SPK_PREM : SPK_FREE) - spkS().n);
const spkOk = () => !!((NATIVE && NATIVE.listen) || window.SpeechRecognition || window.webkitSpeechRecognition);
const spkBtn = de => spkOk() ? `<button class="spkb" data-spk="${esc(de)}" aria-label="${T('Mondd ki')}">🎤</button>` : '';
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-spk]'); if(b){ e.preventDefault(); spkOpen(b.dataset.spk); } });
// a natív felismerő hangerő-jele (dB, kb. -2 … 10)
let spkRmsCb = null; window.__okoRms = v => { if(spkRmsCb) spkRmsCb(v); };
// érthetőség, szigorúan (2026-12-23): csak a telefon első tippje számít, ékezettel együtt; betű- és szószinten is mér (kihagyott szó sokat von le);
// ha a többi tippje mást mond, bizonytalan volt (levon); ha megadja, mennyire biztos, az is beszámít. 100% csak teljesen tiszta felismerésnél.
function spkScore(res, de){
  const alts = Array.isArray(res) ? res : (res && res.a) || [], conf = (res && res.c) || [];
  const nz = t => String(t || '').toLowerCase().replace(/[^\p{L}\p{N} ]+/gu, ' ').replace(/\s+/g, ' ').trim();
  const want = nz(de); if(!want || !alts.length) return 0;
  const one = a => {
    const g = nz(a); if(!g) return 0;
    const ch = Math.max(0, 1 - czLev(g, want) / Math.max(want.length, g.length));
    const W = want.split(' '), G = g.split(' '), L = Array(G.length + 1).fill(0).map(() => Array(W.length + 1).fill(0));   // pontosan egyező szavak (LCS)
    for(let x = 1; x <= G.length; x++) for(let y = 1; y <= W.length; y++) L[x][y] = G[x-1] === W[y-1] ? L[x-1][y-1] + 1 : Math.max(L[x-1][y], L[x][y-1]);
    const wd = L[G.length][W.length] / Math.max(W.length, G.length);
    return .3 * ch + .7 * wd * wd;                                       // a hiányzó vagy rossz szó erősen számít
  };
  const top = one(alts[0]);
  const others = alts.slice(1, 5);
  const agree = others.length ? others.filter(a => one(a) >= top - 1e-9).length / others.length : 1;   // a többi tipp is ugyanilyen jó volt?
  let f = .82 + .18 * agree;
  const c0 = +conf[0]; if(c0 > 0 && c0 <= 1) f *= .65 + .35 * c0;
  return Math.max(0, Math.min(100, Math.round(100 * top * f)));
}
function spkListen(onRms){
  return new Promise((res, rej) => {
    if(NATIVE && NATIVE.listen){ spkRmsCb = onRms; nativeCall('listen', TGT_LOCALE).then(d => { spkRmsCb = null; try{ res(JSON.parse(d || '[]')); }catch(e){ res([]); } }, c => { spkRmsCb = null; rej(c); }); return; }
    const R = window.SpeechRecognition || window.webkitSpeechRecognition; if(!R) return rej('na');
    const r = new R(); r.lang = TGT_LOCALE; r.maxAlternatives = 5; r.interimResults = false;
    let t = 0; const fake = setInterval(() => { t += .2; onRms(3 + 5 * Math.abs(Math.sin(t * 3)) * Math.random()); }, 60);   // a böngészőben nincs hangerő-jel: jelzés, hogy figyel
    r.onresult = e => { clearInterval(fake); const a = []; for(let i = 0; i < e.results[0].length; i++) a.push(e.results[0][i].transcript); res(a); };
    r.onerror = e => { clearInterval(fake); rej(e.error || 'err'); };
    r.onend = () => { clearInterval(fake); res([]); };
    try{ r.start(); }catch(e){ clearInterval(fake); rej('err'); }
  });
}
// Oko hulláma: szótagonként egy „púp”, a felolvasás ideje alatt végigfut
function spkOkoWave(de){
  const pts = []; let seed = de.length;
  const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };   // mindig ugyanaz a hullám ugyanahhoz a mondathoz
  de.split(/\s+/).filter(Boolean).forEach((wd, wi) => {
    if(wi) pts.push(.07);                                                  // szóköz: rövid csend
    const syl = Math.max(1, (wd.match(/[aeiouyäöüáéíóúàèìòùâêîôûăœ]+/gi) || []).length);
    for(let k = 0; k < syl; k++){ const h = .55 + .45 * rnd(); [.3, .75, 1, .8, .45].forEach(f => pts.push(Math.min(1, h * f * (.85 + .3 * rnd())))); }
    if(/[,.!?;:]$/.test(wd)) pts.push(.05, .05);
  });
  return pts;
}
function spkDraw(cv, vals, prog, col){
  const c = cv.getContext('2d'), W = cv.width, H = cv.height, n = Math.max(vals.length, 1), bw = W / n;
  c.clearRect(0, 0, W, H);
  vals.forEach((v, i) => {
    const on = i / n <= prog, h = Math.max(3, v * (H - 6));
    c.fillStyle = on ? col : 'rgba(128,140,160,.28)';
    const x = i * bw + bw * .18, w = Math.max(2, bw * .64), y = (H - h) / 2;
    c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, w / 2) : c.rect(x, y, w, h); c.fill();
  });
}
function spkOpen(de){
  stopSay();
  const ov = document.createElement('div'); ov.className = 'spkov';
  let best = (S.spb || {})[wKey(de)] || 0;
  ov.innerHTML = `<div class="spkbox">
    <div class="spkhd"><b>🎤 ${T('Mondd ki!')}</b><button class="ghost" id="spkX">✕</button></div>
    <p class="spkde">${esc(de)}</p>
    <p class="spkl">🔊 Oko</p><canvas id="spkC1" width="600" height="90"></canvas>
    <p class="spkl">🎤 ${T('Te')}</p><canvas id="spkC2" width="600" height="90"></canvas>
    <div class="spkres" id="spkR"></div>
    <p class="center mut" id="spkI" style="font-size:13px"></p>
    <div class="row" id="spkB"></div></div>`;
  document.body.appendChild(ov);
  const close = () => { spkRmsCb = null; try{ if(NATIVE && NATIVE.listenStop) NATIVE.listenStop(); }catch(e){} stopSay(); ov.remove(); };
  $('spkX').onclick = close; ov.onclick = e => { if(e.target === ov) close(); };
  const c1 = $('spkC1'), c2 = $('spkC2'), acc = getComputedStyle(document.body).getPropertyValue('--acc').trim() || '#4ea1ff';
  const ow = spkOkoWave(de); spkDraw(c1, ow, 0, acc); spkDraw(c2, [], 0, '#f39a2b');
  const info = t => { $('spkI').textContent = t; };
  const btns = () => {
    const left = spkLeft();
    $('spkB').innerHTML = left ? `<button class="pri" id="spkGo">🎤 ${T('Kezdés')}</button>` : `<button class="pri" id="spkCl">${T('Bezár')}</button>`;
    if(left) $('spkGo').onclick = run; else $('spkCl').onclick = close;
    info(left ? `${T('Ma még {n} kimondás', {n:left})}${best ? ' · ' + T('eddigi legjobb: {p}%', {p:best}) : ''}` : T('Mára elfogyott a kimondás. Holnap újra jön.') + (S.premium ? '' : ' ' + T('Prémiumban napi 10.')));
  };
  // 1. Oko felolvassa, a hulláma együtt fut
  const play = () => new Promise(done => {
    const dur = Math.max(1400, de.length * 75), t0 = performance.now(); let fin = false;
    const step = () => { if(fin || !document.body.contains(ov)) return; const p = Math.min(1, (performance.now() - t0) / dur); spkDraw(c1, ow, p, acc); if(p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
    const end = () => { if(fin) return; fin = true; spkDraw(c1, ow, 1, acc); done(); };
    if(S.mute){ setTimeout(end, dur); return; }
    speakSeq([{ text:de }], () => setTimeout(end, 150)); setTimeout(end, dur + 2500);
  });
  const run = async () => {
    $('spkB').innerHTML = ''; $('spkR').innerHTML = '';
    info(T('Hallgasd meg…')); await play();
    if(!document.body.contains(ov)) return;
    info(T('Most te! Mondd ki a mondatot.')); ov.classList.add('rec');
    const mine = [], max = Math.max(24, ow.length * 3);
    let alts = null, err = null;
    try{ alts = await spkListen(v => { mine.push(Math.max(.06, Math.min(1, (v + 2) / 12))); if(mine.length > max) mine.shift(); spkDraw(c2, mine, 1, '#f39a2b'); }); }catch(e){ err = e; }
    ov.classList.remove('rec');
    if(!document.body.contains(ov)) return;
    if(err === 'perm' || err === 'not-allowed'){ btns(); return info(T('Ehhez engedélyezd a mikrofont.')); }
    const list = Array.isArray(alts) ? alts : (alts && alts.a) || [];
    if(!list.length || !list.some(a => String(a).trim())){ btns(); return info(T('Nem hallottam semmit. Próbáld újra, közelebb a telefonhoz.')); }   // nem számít bele a keretbe
    spkS().n++;
    const pct = spkScore(alts, de), k = wKey(de); S.spb = S.spb || {}; const rec = pct > (S.spb[k] || 0); const had = best; if(rec){ S.spb[k] = pct; best = pct; } save();
    const mood = pct < 30 ? 'sad' : pct < 70 ? 'good' : 'happy', msg = pct < 30 ? T('Ez még jobb lesz!') : pct < 70 ? T('Egész jó!') : T('Ügyes!');
    const col = pct < 30 ? 'var(--bad)' : pct < 70 ? 'var(--warn)' : 'var(--ok)';
    $('spkR').innerHTML = `<span class="mslot" data-size="64" data-mood="${mood}"></span><div><b class="spkp" id="spkP" style="color:${col}">0%</b><div class="spkm">${msg}${rec && had ? ' · ' + T('új rekord!') : ''}</div><div class="mut spkh">${T('Ezt értette:')} „${esc(list[0])}”</div></div>`;
    const ms = $('spkR').querySelector('.mslot'); if(ms && typeof Mascot === 'function'){ ms.dataset.on = 1; try{ Mascot(ms, { size:64, style:'line' }).react(mood, 6000); }catch(e){} }
    const t0 = performance.now(), dur = 2200;   // a pörgés eleje gyors, a vége erősen lelassul
    const up = () => { const p = Math.min(1, (performance.now() - t0) / dur), e = 1 - Math.pow(1 - p, 5); if($('spkP')) $('spkP').textContent = Math.round(pct * e) + '%'; if(p < 1) requestAnimationFrame(up); };
    requestAnimationFrame(up);
    btns();
    if(spkLeft()) $('spkGo').innerHTML = '🎤 ' + T('Még egyszer');
  };
  btns();
}
