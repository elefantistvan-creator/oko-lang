// Oko hangulat-rendszer – a tanuló nem látja a számokat, csak érzi: az app színei és Oko színe változnak.
// Négy réteg:
//   1) napszak    – a nap állása (dátum + időzóna, internet nélkül): reggel hűvösebb, este meleg, éjjel halk, sötét
//   2) tükör      – a válaszok tempója és pontossága (és ha be van kapcsolva, a kamera: mosoly, szemöldök, szem, pislogás)
//   3) felfelé    – minden jó válasz fényt ad (hibánál is világosodik, csak lassabban) – mindig felfelé húz
//   4) pillanat   – Oko saját reakciói (mascot.js) ezek fölött futnak
// OkoMood.answer(ok, warn, dk, ms) – a feladatok hívják válaszkor.  Tesztpult: OkoMood.test…
'use strict';
(function(){
  // a hangulat-rendszer csak tesztelő eszközön fut (2026-12-17 döntés: a felhasználóknál nincs, az admin menüben marad)
  try{ if(!localStorage.getItem('oko.tester')) return; }catch(e){ return; }
  const clamp = (v,a,b) => v<a?a:v>b?b:v, lerp = (a,b,t) => a+(b-a)*t;
  const KEY = 'oko.mood', SESSION_GAP = 3*3600e3;
  const dayStr = () => new Date().toDateString();
  let M; try{ M = JSON.parse(localStorage.getItem(KEY)); }catch(e){}
  M = M || {};
  // új nap vagy hosszú szünet: új „hangulat-nap” – semleges alapról indul, a fény nullázódik (a tempó-emlékezet marad)
  if(M.day !== dayStr() || Date.now() - (M.last||0) > SESSION_GAP) M = { day:dayStr(), energy:.55, conf:.55, glow:0, n:0, times:M.times||[] };
  const save = () => { M.last = Date.now(); try{ localStorage.setItem(KEY, JSON.stringify(M)); }catch(e){} };
  let testHour = null;   // tesztpult: napszak felülírása (óra, 0–24), null = valódi idő
  // erős, gyors reakció (teszthez): alapból ki, a tesztpultban bekapcsolható
  let AMP = false; try{ AMP = localStorage.getItem('oko.moodAmp') === '1'; }catch(e){}

  // ---------- 2) tükör: válaszok ----------
  function answer(ok, warn, dk, ms){
    M.n = (M.n||0) + 1;
    const a = AMP ? .55 : (M.n <= 5 ? .3 : .12);            // az első pár válasz gyorsan beállítja az alapot, utána lassan követ
    let sp = .5;                               // tempó a saját szokásos tempódhoz képest (medián), nem egy általános mércéhez
    if(ms > 300 && ms < 120000){
      const t = M.times;
      if(t.length >= 5){ const s = [...t].sort((x,y)=>x-y), med = s[s.length>>1]; sp = clamp(.5 + .5*Math.log2(med/ms), 0, 1); }
      t.push(Math.round(ms)); if(t.length > 40) t.shift();
    }
    const q = dk ? .25 : ok ? (warn ? .7 : 1) : 0;
    M.conf = lerp(M.conf, q, a);
    M.energy = lerp(M.energy, sp*.6 + q*.4, a*.8);
    M.glow = clamp(M.glow + (ok ? (warn ? .05 : .07) : .025)*(AMP ? 2.2 : 1), 0, 1);   // hibánál is világosodik, csak lassabban
    save();
  }

  // ---------- 2b) tükör: kamera (opcionális, alapból ki) ----------
  const face = { on:false, seen:false, val:0, alert:.6, msg:'' };
  const MP = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14';
  let stream = null, lm = null, vid = null, timer = 0, fbase = null, calib = null, blinks = [], wasBlink = false, prevSm = 0, lastMirror = 0;
  const avg = (r,a,b) => ((r[a]||0) + (r[b]||0)) / 2;
  async function camStart(){
    if(face.on) return '';
    try{
      stream = await navigator.mediaDevices.getUserMedia({ video:{ facingMode:'user', width:{ideal:320}, height:{ideal:240}, frameRate:{ideal:15} }, audio:false });
    }catch(e){ return 'Nem kaptam kamerát (engedély vagy a böngésző nem engedi).'; }
    vid = document.createElement('video'); vid.playsInline = true; vid.muted = true; vid.srcObject = stream;
    try{ await vid.play(); }catch(e){}
    try{
      if(!lm){
        const V = await import(MP + '/vision_bundle.mjs');
        const fs = await V.FilesetResolver.forVisionTasks(MP + '/wasm');
        const mk = d => V.FaceLandmarker.createFromOptions(fs, { baseOptions:{ modelAssetPath:'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task', delegate:d }, runningMode:'VIDEO', numFaces:1, outputFaceBlendshapes:true });
        try{ lm = await mk('GPU'); }catch(e){ lm = await mk('CPU'); }
      }
    }catch(e){ camStop(); return 'Oko szemei nem töltődtek be (nincs hozzáférés a felismerőhöz).'; }
    face.on = true; fbase = null; calib = { n:0, sum:{} }; blinks = [];
    face.msg = 'Nézz rá nyugodtan 3 mp-ig, megjegyzi az arcod…';
    timer = setInterval(tick, 200);   // 5 kép/mp bőven elég a hangulathoz, és kíméli a gyenge telefont
    return '';
  }
  function camStop(){
    clearInterval(timer); timer = 0; face.on = false; face.seen = false;
    if(stream) stream.getTracks().forEach(t=>t.stop()); stream = null; vid = null; face.msg = '';
  }
  function tick(){
    if(!lm || !vid || vid.readyState < 2) return;
    let r; try{ r = lm.detectForVideo(vid, performance.now()); }catch(e){ return; }
    const cats = r && r.faceBlendshapes && r.faceBlendshapes[0] && r.faceBlendshapes[0].categories;
    if(!cats){ face.seen = false; return; }
    face.seen = true;
    const raw = {}; cats.forEach(c => raw[c.categoryName] = c.score);
    if(!fbase){   // saját alapállás: az első ~3 mp átlaga – az eltérést figyeljük, nem az arc alapformáját
      calib.n++; for(const k in raw) calib.sum[k] = (calib.sum[k]||0) + raw[k];
      if(calib.n >= 15){ fbase = {}; for(const k in calib.sum) fbase[k] = calib.sum[k]/calib.n; face.msg = 'Oko lát.'; }
      return;
    }
    const b = k => fbase[k] || 0, now = performance.now();
    const sm = clamp((avg(raw,'mouthSmileLeft','mouthSmileRight') - avg(fbase,'mouthSmileLeft','mouthSmileRight')) / Math.max(.15, 1 - avg(fbase,'mouthSmileLeft','mouthSmileRight')), 0, 1);
    const fr = clamp((avg(raw,'mouthFrownLeft','mouthFrownRight') - avg(fbase,'mouthFrownLeft','mouthFrownRight')) / .3, 0, 1)*.6
             + clamp((avg(raw,'browDownLeft','browDownRight') - avg(fbase,'browDownLeft','browDownRight')) / .4, 0, 1)*.4;
    const bl0 = avg(fbase,'eyeBlinkLeft','eyeBlinkRight'), bl = avg(raw,'eyeBlinkLeft','eyeBlinkRight');
    const open = clamp(1 - (bl - bl0) / Math.max(.2, .9 - bl0), 0, 1);
    const isBlink = bl > bl0 + .35;
    if(isBlink && !wasBlink) blinks.push(now); wasBlink = isBlink;
    while(blinks.length && now - blinks[0] > 60000) blinks.shift();
    const rate = blinks.length;   // pislogás / perc – sok pislogás: fáradtság
    face.val = lerp(face.val, sm - fr, .1);
    face.alert = lerp(face.alert, open*.7 + clamp(1 - (rate - 15)/25, 0, 1)*.3, .05);
    // tükör: ha rámosolyogsz, Oko visszamosolyog (legfeljebb 20 mp-enként, hogy ne legyen tolakodó)
    if(sm > .55 && prevSm <= .55 && now - lastMirror > 20000 && window.Mascot && Mascot.each){ lastMirror = now; Mascot.each(m => m.react('good', 1400)); }
    prevSm = sm;
  }

  // ---------- 1) napszak ----------
  const TZ = { // időzóna → hozzávetőleges hely (fok); internet és helyengedély nélkül elég a nap állásához
    'Europe/Budapest':[47.5,19.0],'Europe/Vienna':[48.2,16.4],'Europe/Berlin':[52.5,13.4],'Europe/Bucharest':[44.4,26.1],
    'Europe/Warsaw':[52.2,21.0],'Europe/Kyiv':[50.4,30.5],'Europe/Kiev':[50.4,30.5],'Europe/Madrid':[40.4,-3.7],'Europe/Rome':[41.9,12.5],
    'Europe/Paris':[48.9,2.35],'Europe/London':[51.5,-0.1],'Europe/Zurich':[47.4,8.5],'Europe/Prague':[50.1,14.4],'Europe/Bratislava':[48.1,17.1]
  };
  function place(){
    let tz = ''; try{ tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; }catch(e){}
    if(TZ[tz]) return TZ[tz];
    const off = -new Date().getTimezoneOffset()/60;   // ismeretlen zóna: a hosszúság az időeltolódásból, a szélesség Közép-Európa
    return [47, off*15];
  }
  function sun(){
    const d = new Date();
    if(testHour != null){ d.setHours(Math.floor(testHour), Math.round((testHour%1)*60), 0, 0); }
    const [lat, lon] = place(), rad = Math.PI/180;
    const n = d.getTime()/86400000 + 2440587.5 - 2451545;
    const g = (357.529 + .98560028*n)*rad, q = 280.459 + .98564736*n;
    const L = (q + 1.915*Math.sin(g) + .02*Math.sin(2*g))*rad, e = (23.439 - .00000036*n)*rad;
    const ra = Math.atan2(Math.cos(e)*Math.sin(L), Math.cos(L)), dec = Math.asin(Math.sin(e)*Math.sin(L));
    const gmst = ((18.697374558 + 24.06570982441908*n) % 24 + 24) % 24;
    let ha = (gmst*15 + lon)*rad - ra; ha = Math.atan2(Math.sin(ha), Math.cos(ha));
    const el = Math.asin(Math.sin(lat*rad)*Math.sin(dec) + Math.cos(lat*rad)*Math.cos(dec)*Math.cos(ha)) / rad;
    return { el, morning: ha < 0 };
  }

  // ---------- összerakás ----------
  function level(){
    let en = M.energy, b;
    if(face.on && face.seen && fbase){ en = lerp(en, face.alert, .5); b = .35*en + .35*M.conf + .3*clamp(.5 + face.val*.6, 0, 1); }
    else b = .5*en + .5*M.conf;
    return { base:b, m: b + (1 - b)*M.glow };   // a fény az alapból felfelé húz – a végére mindig világosabb
  }
  const mixHue = (a, b, t) => { const d = ((b - a + 540) % 360) - 180; return (a + d*t + 360) % 360; };
  function target(){
    const { m } = level(), { el, morning } = sun();
    const night = clamp((-el - 2)/8, 0, 1);              // a nap -2° és -10° között bukik le teljesen
    const low = clamp(1 - (el - 2)/14, 0, 1)*(1 - night);  // alacsony nap: hajnal / alkony
    const warm = morning ? low*.25 : low, dawn = morning ? low : 0;
    const s = AMP ? .04 + .96*m : .3 + .7*m;               // szürke nap: kevés szín – ahogy telik, egyre több (tesztben szinte teljesen szürke)
    // a kiemelő szín Oko és a logó kékje marad (hajnalban kicsit hűvösebb, éjjel mélyebb); az este melegét a háttér hordozza
    let ah = mixHue(212, 198, dawn*.6); ah = mixHue(ah, 226, night);
    let bh = mixHue(212, 22, warm*.75); bh = mixHue(bh, 230, night);   // alkonyatkor meleg, barnás-mályvás sötét
    const bs = (34 + 14*warm)*(AMP ? 1.6 : 1)*s*(1 - .2*night), bl = 13 - 2.5*night + (AMP ? 4 : 1.2)*m*(1 - night);
    return {
      acc:[ah, 100*s*(1 - .35*night), 60 + 6*m - 8*night],
      bg:[bh, bs, bl], card:[bh, bs*.95, bl + 4.5], line:[bh, bs*.85, bl + 11],
      mut:[bh, 22*s, 63], oko: AMP ? { s:.1 + .95*m, l:.78 + .3*m } : { s:.5 + .5*m, l:.88 + .14*m }
    };
  }
  // lassú átúszás: a szín másodpercek alatt vált, sosem villan
  let cur = null;
  const css = v => `hsl(${v[0].toFixed(1)} ${clamp(v[1],0,100).toFixed(1)}% ${clamp(v[2],0,100).toFixed(1)}%)`;
  function step(){
    const t = target();
    if(!cur) cur = JSON.parse(JSON.stringify(t));
    const k = AMP ? .22 : .08;
    for(const key of ['acc','bg','card','line','mut']){
      const c = cur[key], g = t[key];
      c[0] = mixHue(c[0], g[0], k); c[1] = lerp(c[1], g[1], k); c[2] = lerp(c[2], g[2], k);
    }
    cur.oko.s = lerp(cur.oko.s, t.oko.s, k); cur.oko.l = lerp(cur.oko.l, t.oko.l, k);
    const st = document.documentElement.style;
    st.setProperty('--acc', css(cur.acc)); st.setProperty('--bg', css(cur.bg)); st.setProperty('--card', css(cur.card));
    st.setProperty('--line', css(cur.line)); st.setProperty('--mut', css(cur.mut));
    window.OKO_TINT = cur.oko;
  }
  step(); setInterval(step, 150);

  window.OkoMood = {
    answer,
    camStart, camStop, face,
    info(){ const { base, m } = level(), { el, morning } = sun();
      return { energia:+M.energy.toFixed(2), magabiztos:+M.conf.toFixed(2), fény:+M.glow.toFixed(2), alap:+base.toFixed(2), szint:+m.toFixed(2),
        nap:+el.toFixed(1), délelőtt:morning, kamera:face.on ? (fbase ? `mosoly−homlok ${face.val.toFixed(2)}, éberség ${face.alert.toFixed(2)}` : 'alapállás…') : 'ki' }; },
    test:{
      amp(on){ if(on === undefined) return AMP; AMP = !!on; try{ localStorage.setItem('oko.moodAmp', AMP ? '1' : '0'); }catch(e){} },
      hour(h){ testHour = (h == null || h < 0) ? null : h; },
      getHour(){ return testHour; },
      day(kind){ if(kind === 'bad'){ M.energy = .15; M.conf = .15; } else { M.energy = .9; M.conf = .9; } M.glow = 0; save(); },
      plus(n){ for(let i=0;i<n;i++) answer(true, false, false, 0); },
      reset(){ M.energy = .55; M.conf = .55; M.glow = 0; M.n = 0; save(); }
    }
  };
})();
