// Okoling – Mondd ki! (2026-12-23): a mondat meghallgatása, kimondása, és hogy mennyit értett belőle a telefon (%).
// Oko hulláma a felolvasással együtt fut (díszítés: a szótagokból rajzolva), a tanulóé élő (a telefon hangerő-jele). Utána pörög fel a %.
// A % az érthetőség: a felismert szöveg és a mondat egyezése (nem hangonkénti kiejtés-mérés). Napi keret: ingyen 5, prémium 10;
// ha a telefon semmit sem hallott, nem számít bele.
'use strict';
const SPK_FREE = 5, SPK_PREM = 10;
function spkS(){ if(!S.spd || S.spd.d !== today()) S.spd = { d:today(), n:0 }; return S.spd; }
const spkLeft = () => S.unl ? 99 : Math.max(0, (S.premium ? SPK_PREM : SPK_FREE) + (typeof ptXn === 'function' ? ptXn('spk') : 0) - spkS().n);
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
    await new Promise(r => setTimeout(r, 300));   // a felolvasás hangja lecsengjen, mielőtt a mikrofon indul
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

// ---------- Hangos olvasás az Olvasóban (2026-12-23) ----------
// A szöveget mondatonként olvassa fel; mindegyik % kap, a végén összegzés és csillag, amit a szöveghez ment. Pont: ⭐⭐⭐ 10 · ⭐⭐ 6 · ⭐ 3,
// újraolvasásnál csak a javulásért. Napi keret: ingyen 1, prémium 3 szöveg (a feladatok 5 / 10 kimondásától külön).
const RS_FREE = 1, RS_PREM = 3, RS_PT = [0, 3, 6, 10];
const rsStars = p => p >= 85 ? 3 : p >= 70 ? 2 : p >= 50 ? 1 : 0;
function rsS(){ if(!S.rsd || S.rsd.d !== today()) S.rsd = { d:today(), ids:[] }; return S.rsd; }
const rsLeft = id => S.unl || rsS().ids.includes(id) ? 1 : Math.max(0, (S.premium ? RS_PREM : RS_FREE) - rsS().ids.length);
function rsSents(t){
  return t.body.replace(/\n+/g, ' ').replace(/[„“”"]/g, '').split(/(?<=[.!?…])\s+/).map(x => x.trim()).filter(x => /[\p{L}]/u.test(x));
}
const rsBadge = t => { const r = R()[t.id] || {}; return r.rs ? ' ' + '⭐'.repeat(r.rs.s || 0) + ` ${r.rs.p}%` : ''; };
function rsOpen(t){
  if(!spkOk()) return box(T('Ezen az eszközön nem érhető el a beszédfelismerés.'));
  if(!rsLeft(t.id)) return box(T('Mára elfogyott a hangos olvasás. Holnap újra jön.') + (S.premium ? '' : ' ' + T('Prémiumban napi 3 szöveg.')));
  stopSay();
  const sents = rsSents(t), res = Array(sents.length).fill(null);
  let k = 0;
  const step = () => {
    if(k >= sents.length) return rsEnd(t, sents, res);
    const de = sents[k];
    app.innerHTML = `<div class="top czs"><button class="ghost bkc" id="quit">←</button><span>🎤 ${T('Hangos olvasás')}</span><span>${k + 1} / ${sents.length}</span></div>
      <div class="bar"><i style="width:${k / sents.length * 100}%"></i></div>
      <p class="spkde" style="margin:18px 0 12px">${esc(de)}</p>
      <canvas id="rsC" width="600" height="90" class="rsc"></canvas>
      <div class="spkres" id="rsR"></div><p class="center mut" id="rsI" style="font-size:13px"></p>
      <div class="row" id="rsB"><button id="rsH">🔊 ${T('Meghallgatom')}</button><button class="pri" id="rsGo">🎤 ${T('Mondom')}</button></div>
      <p class="center"><button class="ghost" id="rsSk" style="font-size:13px">${T('Kihagyom (0%)')}</button></p>`;
    $('quit').onclick = () => { if(confirmLeave()) readText(t); };
    $('rsH').onclick = () => say(de);
    $('rsSk').onclick = () => { res[k] = 0; k++; step(); };
    const cv = $('rsC'); spkDraw(cv, [], 0, '#f39a2b');
    $('rsGo').onclick = async () => {
      stopSay(); if(!rsS().ids.includes(t.id)){ rsS().ids.push(t.id); save(); }   // a keretbe az első kimondáskor számít bele
      $('rsB').style.visibility = 'hidden'; $('rsI').textContent = T('Most te! Mondd ki a mondatot.'); cv.classList.add('rec');
      await new Promise(r => setTimeout(r, 250));
      const mine = []; let alts = null, err = null;
      try{ alts = await spkListen(v => { mine.push(Math.max(.06, Math.min(1, (v + 2) / 12))); if(mine.length > 60) mine.shift(); spkDraw(cv, mine, 1, '#f39a2b'); }); }catch(e){ err = e; }
      cv.classList.remove('rec'); if(!$('rsB')) return; $('rsB').style.visibility = '';
      const list = Array.isArray(alts) ? alts : (alts && alts.a) || [];
      if(err === 'perm' || err === 'not-allowed'){ $('rsI').textContent = T('Ehhez engedélyezd a mikrofont.'); return; }
      if(!list.length || !list.some(a => String(a).trim())){ $('rsI').textContent = T('Nem hallottam semmit. Próbáld újra, közelebb a telefonhoz.'); return; }
      const pct = spkScore(alts, de); res[k] = Math.max(res[k] || 0, pct);
      const col = pct < 30 ? 'var(--bad)' : pct < 70 ? 'var(--warn)' : 'var(--ok)';
      $('rsR').innerHTML = `<b class="spkp" id="rsP" style="color:${col}">0%</b>`;
      $('rsI').textContent = T('Ezt értette:') + ' „' + list[0] + '”';
      const t0 = performance.now(), dur = 1600;
      const up = () => { const p = Math.min(1, (performance.now() - t0) / dur), e = 1 - Math.pow(1 - p, 5); if($('rsP')) $('rsP').textContent = Math.round(pct * e) + '%'; if(p < 1) requestAnimationFrame(up); };
      requestAnimationFrame(up);
      $('rsB').innerHTML = `<button id="rsAg">🎤 ${T('Még egyszer')}</button><button class="pri" id="rsNx">${T('Tovább')}</button>`;
      $('rsAg').onclick = () => step(); $('rsNx').onclick = () => { k++; step(); };
    };
  };
  const confirmLeave = () => true;
  step();
}
function rsEnd(t, sents, res){
  const avg = Math.round(res.reduce((a, b) => a + (b || 0), 0) / Math.max(1, res.length)), st = rsStars(avg);
  const r = R()[t.id], old = r.rs || { s:0, p:0 }, gain = Math.max(0, RS_PT[st] - RS_PT[old.s || 0]);
  if(avg > (old.p || 0) || st > (old.s || 0)) r.rs = { s:Math.max(st, old.s || 0), p:Math.max(avg, old.p || 0), at:Date.now() };
  save();
  if(gain && typeof ptAdd === 'function') ptAdd(gain, 'read');
  const mood = avg < 30 ? 'sad' : avg < 70 ? 'good' : 'happy', msg = avg < 30 ? T('Ez még jobb lesz!') : avg < 70 ? T('Egész jó!') : T('Ügyes!');
  app.innerHTML = `<div class="big"><span class="mslot" data-size="90" data-mood="${mood}"></span></div>
    <h2 class="center" style="margin-bottom:2px">${st ? '⭐'.repeat(st) : '–'} · <span id="rsA">0%</span></h2>
    <p class="center"><b>${msg}</b>${gain ? ' · ' + T('+{n} pont', {n:gain}) : ''}${old.p && avg > old.p ? ' · ' + T('új rekord!') : ''}</p>
    ${old.p ? `<p class="center mut" style="font-size:13px">${T('Eddigi legjobb: {p}%', {p:Math.max(avg, old.p)})}</p>` : ''}
    <div class="rslist">${sents.map((s, i) => { const p = res[i] || 0; return `<div class="rsl"><span>${esc(s)}</span><b style="color:${p < 30 ? 'var(--bad)' : p < 70 ? 'var(--warn)' : 'var(--ok)'}">${p}%</b></div>`; }).join('')}</div>
    <div class="row"><button id="rsBk">${T('Vissza a szöveghez')}</button><button class="pri" id="rsHm">${T('Kész')}</button></div>`;
  $('rsBk').onclick = () => readText(t); $('rsHm').onclick = homeR;
  const t0 = performance.now(), dur = 2000;
  const up = () => { const p = Math.min(1, (performance.now() - t0) / dur), e = 1 - Math.pow(1 - p, 5); if($('rsA')) $('rsA').textContent = Math.round(avg * e) + '%'; if(p < 1) requestAnimationFrame(up); };
  requestAnimationFrame(up);
}
