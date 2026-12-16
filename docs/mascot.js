// Oko – sötét fagolyó világító, képernyőszerű szemekkel, mellette két kis lebegő gömbkéz (nincsenek hozzánőve).
// NÉZ: nem szemgolyóval, hanem FEJMOZGÁSSAL – az arca (szemek + szemöldök) a gömbön a célpont felé fordul,
// a fénypötty a helyén marad, így a golyó elfordulni látszik; a szem csak minimálisan mozdul fel/le.
// Lassan lebeg, pislog. Kifejezés (érzés) csúszkákkal, minden simítva változik:
//   open     szemnyitottság (0 csukott … 1 normál … 1.4 tágra nyílt)
//   smile    mosolygó szem (0 … 1 = félhold „^” szem)
//   tilt     ferdeség (−1 dühös: belső sarok le … +1 szomorú: belső sarok fel)
//   pupil    szem szélessége (0.5 … 1.5)
//   browY    szemöldök (−1 lent … +1 fent)
//   browTilt szemöldök dőlése (−1 belül le, dühös … +1 belül fel, aggódó)
//   squeeze  kezek összehúzása (0 … 1)
//
// Használat:  const o = Oko(hostElem, { size: 60 });        // size = a gömb sugara px-ben
//             o.setExpr({ open:1.2, smile:0.4 })            // amit nem adsz meg, alapértékre áll
//             o.update({ cx, floor, target:{x,y} })         // minden képkockán; cx, floor a host szülőjében (px), target képernyő-koordináta
'use strict';
(function(){
  const NS = 'http://www.w3.org/2000/svg', EC = '#8ff2da';
  const clamp = (v,a,b) => v<a?a:v>b?b:v;
  const el = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for(const k in attrs) e.setAttribute(k, attrs[k]); if(parent) parent.appendChild(e); return e; };
  const DEF = { open:1, smile:0, tilt:0, pupil:1, browY:0, browTilt:0, squeeze:0 };
  let uid = 0;

  function Oko(host, o={}){
    const id = ++uid, R = o.size || 60;
    const W = Math.ceil(R*4), H = Math.ceil(R*2.75), cx = W/2, cy = R*1.2;
    const shadowY = cy + R*1.32;
    host.style.position = 'absolute'; host.style.width = W+'px'; host.style.height = H+'px'; host.style.pointerEvents = 'none';

    const svg = el('svg', { width:W, height:H, viewBox:`0 0 ${W} ${H}`, style:'overflow:visible;display:block', 'aria-hidden':'true' }, host);
    const defs = el('defs', {}, svg);
    const rg = el('radialGradient', { id:`oB${id}`, cx:'38%', cy:'32%', r:'72%' }, defs);
    [['0','#5c4b3c'],['.55','#3a2e25'],['1','#221a14']].forEach(([of,c])=>el('stop', { offset:of, 'stop-color':c }, rg));
    const hg = el('radialGradient', { id:`oH${id}`, cx:'38%', cy:'30%', r:'75%' }, defs);
    [['0','#5c4b3c'],['1','#2a2019']].forEach(([of,c])=>el('stop', { offset:of, 'stop-color':c }, hg));
    const gl = el('filter', { id:`oG${id}`, x:'-60%', y:'-60%', width:'220%', height:'220%' }, defs);
    el('feGaussianBlur', { in:'SourceGraphic', stdDeviation:Math.max(1.2, R*0.05), result:'b' }, gl);
    const fm = el('feMerge', {}, gl); el('feMergeNode', { in:'b' }, fm); el('feMergeNode', { in:'SourceGraphic' }, fm);
    const cp = el('clipPath', { id:`oC${id}` }, defs); el('circle', { cx:0, cy:0, r:R*0.97 }, cp);

    const shadow = el('ellipse', { cx, cy:shadowY, rx:R*0.78, ry:R*0.12, fill:'#000', opacity:'.32' }, svg);
    if(o.shadow === false) shadow.style.display = 'none';
    const bodyG = el('g', {}, svg);                          // lebegés + billenés
    el('circle', { cx:0, cy:0, r:R, fill:`url(#oB${id})` }, bodyG);
    if(o.rim) el('circle', { cx:0, cy:0, r:R - 0.5, fill:'none', stroke:'#cfe9ff', 'stroke-width':1, opacity:'.28' }, bodyG);   // halvány perem sötét háttér elé
    const grain = el('g', { 'clip-path':`url(#oC${id})`, stroke:'#6b5847', 'stroke-width':Math.max(1, R*0.03), fill:'none', opacity:'.45' }, bodyG);
    el('path', { d:`M${-R*1.1} ${-R*0.2} Q0 ${-R*0.4} ${R*1.1} ${-R*0.12}` }, grain);
    el('path', { d:`M${-R*1.1} ${R*0.38} Q0 ${R*0.22} ${R*1.1} ${R*0.46}` }, grain);
    el('ellipse', { cx:-R*0.32, cy:-R*0.5, rx:R*0.3, ry:R*0.16, fill:'#fff', opacity:'.12', transform:'rotate(-18)' }, bodyG);
    const face = el('g', {}, bodyG);
    // lowfx: telefonbarát mód – elmosás-szűrő helyett olcsó „ragyogás” (széles, halvány szegély a szem mögött)
    const fx = o.lowfx ? {} : { filter:`url(#oG${id})` };
    const halos = o.lowfx ? [0,1].map(()=>el('path', { fill:'none', stroke:EC, 'stroke-width':Math.max(2, R*0.11), 'stroke-linejoin':'round', opacity:'.28' }, face)) : null;
    const eyes = [el('path', { fill:EC, ...fx }, face), el('path', { fill:EC, ...fx }, face)];
    const brows = [0,1].map(()=>el('path', { fill:'none', stroke:EC, 'stroke-width':Math.max(1.4, R*0.045), 'stroke-linecap':'round', opacity:'.9', ...fx }, face));
    const hands = [-1,1].map(()=>{
      const g = el('g', {}, svg);
      el('circle', { cx:0, cy:0, r:R*0.2, fill:`url(#oH${id})` }, g);
      if(o.rim) el('circle', { cx:0, cy:0, r:R*0.2 - 0.4, fill:'none', stroke:'#cfe9ff', 'stroke-width':0.8, opacity:'.28' }, g);
      el('circle', { cx:-R*0.06, cy:-R*0.07, r:R*0.06, fill:'#fff', opacity:'.13' }, g);
      return g;
    });

    // --- állapot ---
    const E = { ...DEF }; let T = { ...DEF };
    let tx = 0, ty = 0, ex = 0, ey = 0, last = 0, t0 = performance.now();
    let blinkStart = -1, blinkDur = 120, nextBlink = 0;
    let hopStart = -1, hopN = 0, hopDown = false;          // ugrás
    let lastL = null, lastT = null, hostRect = null;        // elhelyezés gyorsítótár (nincs képkockánkénti layout-lekérdezés)
    const hp = [null, null];                                  // kezek simított helye (lekésve követnek)

    function eyePath(i, x, y, lid){
      const w = R*0.145*E.pupil*(1 - 0.22*Math.abs(tx)), hgt = R*0.185;
      const open = Math.max(0.05, E.open*lid);
      const top = hgt*open, bot = Math.max(-top*0.5, hgt*open*(1 - 1.5*E.smile));
      const inner = -E.tilt*hgt*0.55, outer = E.tilt*hgt*0.12;   // belső sarok a fej közepe felé
      const yL = y + (i===0 ? outer : inner), yR = y + (i===0 ? inner : outer), k = 1.3;
      return `M${x-w} ${yL} C${x-w} ${yL-top*k} ${x+w} ${yR-top*k} ${x+w} ${yR} C${x+w} ${yR+bot*k} ${x-w} ${yL+bot*k} ${x-w} ${yL} Z`;
    }

    function update(s){
      const L = Math.round(s.cx - cx), Tp = Math.round(s.floor - shadowY);
      if(L !== lastL || Tp !== lastT){ host.style.left = L+'px'; host.style.top = Tp+'px'; lastL = L; lastT = Tp; hostRect = null; }
      const now = performance.now(), dt = last ? Math.min(100, now-last) : 16.7; last = now;
      const a = 1 - Math.exp(-dt/140);
      for(const k in DEF) E[k] += (T[k] - E[k]) * a;

      // fej: a célpont felé fordul (lassabb), a szem kicsit előbb mozdul fel/le (gyorsabb)
      let ox, oy;
      if(s.origin){ ox = s.origin.x; oy = s.origin.y; }                       // a hívó adja: a gömb közepe a képernyőn
      else { if(!hostRect) hostRect = host.getBoundingClientRect(); ox = hostRect.left + cx; oy = hostRect.top + cy; }
      const vx = s.target.x - ox, vy = s.target.y - oy, d = Math.hypot(vx, vy) || 1, kk = Math.min(1, d/(R*4));
      const wantX = clamp(vx/d*kk, -1, 1), wantY = clamp(vy/d*kk, -1, 1);
      tx += (wantX - tx) * (1 - Math.exp(-dt/170));
      ty += (wantY - ty) * (1 - Math.exp(-dt/170));
      ey += (wantY - ey) * (1 - Math.exp(-dt/70));

      // pislogás 2,4–5,8 mp-enként; tágra nyílt szemnél ritkábban, álmosnál gyakrabban és lassabban
      const sleepy = clamp(1 - E.open, 0, 1);
      if(!nextBlink) nextBlink = now + 1500;
      if(blinkStart < 0 && now >= nextBlink){
        blinkStart = now; blinkDur = 120 + 180*sleepy;
        nextBlink = now + (2400 + Math.random()*3400) * (E.open > 1.1 ? 1.8 : 1) * (1 - 0.5*sleepy);
      }
      let lid = 1;
      if(blinkStart >= 0){ const p = (now-blinkStart)/blinkDur; if(p >= 1) blinkStart = -1; else lid = Math.max(0.05, p < 0.45 ? 1 - p/0.45 : (p-0.45)/0.55); }

      // lebegés
      const t = (now - t0)/1000, bob = Math.sin(t*1.6)*R*0.035;
      // ugrás: hopN ugrás egymás után; down: a „talaj” lejjebb van, a csúcs a normál helyen (kevés hely fölötte)
      let jy = 0, sq = 0;
      if(hopStart >= 0){
        const ph = (now - hopStart)/380;                       // egy ugrás 380 ms
        if(ph >= hopN) hopStart = -1;
        else {
          const h = Math.abs(Math.sin(Math.PI*ph)), env = Math.min(1, ph/0.15, (hopN-ph)/0.15), A = R*0.75;
          jy = hopDown ? A*(1-h)*env : -A*h;
          sq = 0.13*(1-h)*env;                                  // földet éréskor lapul
        }
      }
      const by0 = cy + bob + jy;
      bodyG.setAttribute('transform', `translate(${cx} ${by0}) rotate(${(tx*5).toFixed(2)}) scale(${(1+sq).toFixed(3)} ${(1-sq).toFixed(3)})`);
      shadow.setAttribute('rx', R*0.78*(1 - bob/R*0.6)); shadow.setAttribute('opacity', (0.32 - bob/R*0.4).toFixed(3));
      grain.setAttribute('transform', `translate(${(tx*R*0.16).toFixed(2)} ${(ty*R*0.06).toFixed(2)})`);

      // arc a gömbön: fordul a célpont felé; a szem minimálisan fel/le
      const fx = tx*R*0.34, fy = ty*R*0.17 + (ey - ty)*R*0.04 + ey*R*0.03;
      const exs = [-R*0.3, R*0.3], eyY = -R*0.04;
      for(let i=0;i<2;i++){
        const x = fx + exs[i]*(1 - 0.18*Math.abs(tx)) + (i===0 ? -1 : 1)*0;
        const ed = eyePath(i, x, fy + eyY, lid);
        eyes[i].setAttribute('d', ed); if(halos) halos[i].setAttribute('d', ed);
        const bw = R*0.15*E.pupil, by = fy + eyY - R*0.3 - E.browY*R*0.08;
        brows[i].setAttribute('d', `M${x-bw} ${by} Q${x} ${by - R*0.05} ${x+bw} ${by}`);
        const ang = (i===0 ? -1 : 1) * E.browTilt * 16;
        brows[i].setAttribute('transform', `rotate(${ang.toFixed(1)} ${x} ${by})`);
      }

      // kezek: külön lebegnek, a fordulást kicsit követik; szorításnál közelebb és feljebb jönnek
      // a kezek lekésve, rugósan követik a testet (ugrásnál, fordulásnál is)
            hands.forEach((g,i)=>{
        const side = i===0 ? -1 : 1;
        const wx = cx + side*R*(1.45 - 0.22*E.squeeze) + tx*R*0.18;
        const wy = by0 + R*0.35 - E.squeeze*R*0.12 + Math.sin(t*1.9 + i*1.7)*R*0.05;
        if(!hp[i]) hp[i] = { x:wx, y:wy };
        const a2 = 1 - Math.exp(-dt/(i===0 ? 150 : 190));          // a két kéz kicsit eltérő késéssel
        hp[i].x += (wx - hp[i].x)*a2; hp[i].y += (wy - hp[i].y)*a2;
        g.setAttribute('transform', `translate(${hp[i].x.toFixed(2)} ${hp[i].y.toFixed(2)})`);
      });
    }
    // center: a gömb közepe kerüljön ide (a host szülőjében, px) – lebegő elhelyezéshez árnyék nélkül
    return { update, setExpr(x){ T = { ...DEF, ...(x||{}) }; }, DEF, floorFor(centerY){ return centerY - cy + shadowY; },
      jump(n=2, opt={}){ hopStart = performance.now(); hopN = n; hopDown = !!opt.down; } };
  }
  Oko.DEF = DEF;
  window.Oko = Oko;
})();

// ---------- Mascot: az app kabala-felülete, Oko-val (3D, ha van WebGL; különben 2D) ----------
// Mascot(host, {size}) → { react(mood, ms), set(mood), watch(x,y), read(elem) }
//   read(elem): új feladat – Oko végigolvassa a szöveget (a hossza szerint), aztán gondolkodik / alapállás felváltva;
//               60 mp válasz nélkül álmos; a válasz (react egy válasz-hangulattal) zárja.
// Közös viselkedés: gépeléskor a beírt szöveget nézi · 3 percnyi csend után elalszik, koppintásra felébred ·
// ha 10 percnél hosszabb szünet után térsz vissza, meglepődik, aztán integet.
// Mascot.ansMood(ok, warn, dk): a válasz hangulata (3 jó egymás után: nevet; jó, de nem tökéletes: rövid szomorú, aztán mosoly).
(function(){
  const MOODS = {
    idle:  {},
    happy: { open:1.2, smile:0.9, browY:0.35, browTilt:0.2, squeeze:1 },
    good:  { open:1.1, smile:0.6, browY:0.2 },
    wave:  { open:1.1, smile:0.5, browY:0.3 },
    nod:   { smile:0.4 },
    point: { open:1.1, browY:0.3 },
    oops:  { open:1.4, tilt:0.4, browY:1, browTilt:0.4 },
    meh:   { open:0.9, tilt:0.6, browTilt:0.6 },
    sad:   { open:0.9, tilt:0.8, browTilt:0.8 },
    dk:    { open:0.95, browY:0.6, browTilt:0.5, squeeze:0.6 },
    think: { open:0.8, browY:0.4, browTilt:-0.2, look:'up' },
    sleepy:{ open:0.35, browY:-0.2 },
    sleep: { open:0.05 },
    surprised:{ open:1.4, browY:1 },
    laugh: { open:1.2, smile:1, browY:0.4 }
  };
  const ANSWER = new Set(['happy','good','sad','almost','laugh','dk','meh','oops']);
  const SCALE = 0.48;   // a gömb sugara a hely méretéhez képest (régen 0.36) – nagyobb, jobban látható Oko
  const live = new Set();
  let px = null, py = null, pAt = 0, inAt = performance.now(), keyAt = 0, hiddenAt = 0;
  const touch = () => { inAt = performance.now(); };
  addEventListener('pointermove', e=>{ px = e.clientX; py = e.clientY; pAt = performance.now(); }, { passive:true });
  addEventListener('pointerdown', e=>{ px = e.clientX; py = e.clientY; pAt = performance.now(); touch(); }, { passive:true });
  addEventListener('keydown', ()=>{ keyAt = performance.now(); touch(); }, { passive:true });
  addEventListener('input', ()=>{ keyAt = performance.now(); touch(); }, { passive:true });
  document.addEventListener('visibilitychange', ()=>{
    if(document.hidden){ hiddenAt = Date.now(); return; }
    if(hiddenAt && Date.now() - hiddenAt > 10*60e3) live.forEach(m=>m.back());
    hiddenAt = 0; touch();
  });
  const SLEEP_MS = 180e3, SLEEPY_MS = 60e3;

  function Mascot(host, o={}){
    const size = o.size || 48, R = Math.max(12, Math.round(size*SCALE));
    host.innerHTML = '';
    host.style.display = 'inline-block'; host.style.position = 'relative'; host.style.verticalAlign = 'middle';
    host.style.flex = 'none';
    const inner = document.createElement('div'); host.appendChild(inner);
    const oko = Oko(inner, { size:R, rim:true, lowfx:true });
    const W = Math.ceil(R*4), H = oko.H || Math.ceil(R*2.75), CY = oko.CY || R*1.2;   // a 3D-s Oko szűkebb dobozt kér
    host.style.width = W+'px'; host.style.height = H+'px';
    let base = o.mood || 'idle', temp = null, tempUntil = 0, seq = null, look = null, glance = null, glanceUntil = 0, shown = '';
    let ponder = null, drowsy = false;
    const moods = () => (window.Oko && Oko.MOODS) || MOODS;
    const apply = name => { if(name === shown) return; shown = name; const m = moods()[name] || MOODS[name] || {}; const { hop, look:lk, ...ex } = m; oko.setExpr(ex); look = lk || null; if(hop && oko.jump) oko.jump(hop); };
    function want(now){
      if(temp && now < tempUntil){ if(seq && now >= seq.at){ temp = seq.then; seq = null; } return temp; }
      temp = null; seq = null;
      const quiet = now - inAt;
      if(quiet > SLEEP_MS){ drowsy = true; return 'sleep'; }
      if(ponder){
        if(now < ponder.until) return 'idle';
        if(quiet > SLEEPY_MS){ drowsy = true; return 'sleepy'; }
        return ((now - ponder.until) % 7000) < 4000 ? 'think' : 'idle';
      }
      return base;
    }
    const me = {
      tick(now){
        if(!inner.isConnected){ live.delete(me); return; }
        if(drowsy && now - inAt < 400){ drowsy = false; temp = 'surprised'; tempUntil = now + 700; seq = null; }   // felébred
        apply(want(now));
        const r = inner.getBoundingClientRect(), ox = r.left + W/2, oy = r.top + CY;
        let target;
        const a = document.activeElement;
        if(me.w) target = me.w;
        else if(ponder && now < ponder.until && ponder.el && ponder.el.isConnected){
          // végigolvassa: soronként balról jobbra
          const b = ponder.el.getBoundingClientRect(), lh = Math.max(16, parseFloat(getComputedStyle(ponder.el).lineHeight) || 22);
          const lines = Math.max(1, Math.round(b.height / lh)), p = clamp01((now - ponder.from) / (ponder.until - ponder.from)) * lines;
          const li = Math.min(lines-1, Math.floor(p));
          target = { x:b.left + b.width*(0.08 + 0.84*(p - li)), y:b.top + (li + 0.5)*b.height/lines };
        }
        else if(a && /^(INPUT|TEXTAREA)$/.test(a.tagName) && now - keyAt < 1500){
          const b = a.getBoundingClientRect(); target = { x:b.left + Math.min(b.width - 10, 12 + (a.value || '').length*9), y:b.top + b.height/2 };
        }
        else if(px !== null && now - pAt < 3000) target = { x:px, y:py };
        else if(look === 'up') target = { x:ox + R*2, y:oy - R*4 };
        else {
          if(now > glanceUntil){ glance = Math.random() < 0.3 ? { x:ox + (Math.random()*2-1)*R*5, y:oy + (Math.random()*2-1)*R*3 } : null; glanceUntil = now + 2500 + Math.random()*3500; }
          target = glance || { x:ox, y:oy };
        }
        oko.update({ cx:W/2, floor:oko.floorFor(CY), target, origin:{ x:ox, y:oy } });
      },
      react(name, ms=2200){
        const now = performance.now();
        if(ANSWER.has(name)) ponder = null;
        seq = null;
        if(name === 'almost'){ temp = 'sad'; seq = { at:now + 800, then:'good' }; }          // nem tökéletes: rövid szomorú, aztán biztató mosoly
        else if(name === 'tip'){ temp = 'wave'; seq = { at:now + 900, then:'point' }; ms = Math.max(ms, 3200); }   // tipp: integet, aztán a tipp felé mutat
        else temp = name;
        tempUntil = now + ms;
      },
      set(name){ base = name; },
      watch(x, y){ me.w = (x==null) ? null : { x, y }; },
      read(el){
        const now = performance.now(), n = el ? (el.textContent || '').trim().length : 0;
        ponder = { el, from:now, until:now + Math.max(1200, Math.min(6000, n*60)) };
        touch();
      },
      back(){ const now = performance.now(); temp = 'surprised'; seq = { at:now + 800, then:'wave' }; tempUntil = now + 3200; }
    };
    live.add(me);
    return me;
  }
  const clamp01 = v => v<0?0:v>1?1:v;
  let streak = 0;
  Mascot.ansMood = (ok, warn, dk) => {
    if(dk){ streak = 0; return 'dk'; }
    if(!ok){ streak = 0; return 'sad'; }
    streak++;
    if(warn) return 'almost';
    return streak % 3 === 0 ? 'laugh' : 'happy';
  };
  let lastT = 0;
  (function loop(now){ if(now - lastT >= 33){ lastT = now; live.forEach(m=>m.tick(now)); } requestAnimationFrame(loop); })(0);
  Mascot.each = f => live.forEach(f);   // a hangulat-rendszer tükre használja (pl. visszamosolyog)
  window.Mascot = Mascot;
})();
