// Oko 3D – kék, fényes gömb (three.js). Ugyanaz a felület, mint a 2D-s Oko-é (mascot.js):
//   const o = Oko(host, { size:R });  o.setExpr({...}); o.update({ cx, floor, target, origin }); o.jump(n); o.floorFor(y)
// Egy közös WebGL-rajzoló van; minden Oko a saját kis vásznára kapja a képét, így egy képernyőn több is lehet.
// Ha nincs WebGL vagy a three.js nem töltődik be, a 2D-s Oko marad.
//
// Pózok (setExpr({ pose })): gondolkodik · integet · mutat · nevet · szomoru · alszik
'use strict';
(function(){
  if(!window.THREE || !window.Oko) return;
  const T3 = THREE, clamp = (v,a,b) => v<a?a:v>b?b:v;
  const DEF = { open:1, smile:0, tilt:0, pupil:1, browY:0, browTilt:0, squeeze:0 };
  let ENG = null;

  function engine(){
    if(ENG) return ENG;
    const R = new T3.WebGLRenderer({ antialias:true, alpha:true, preserveDrawingBuffer:true, powerPreference:'low-power' });
    const PR = Math.min(devicePixelRatio || 1, 2);
    R.setPixelRatio(1);
    R.outputEncoding = T3.sRGBEncoding; R.toneMapping = T3.ACESFilmicToneMapping; R.toneMappingExposure = .92;
    R.setClearColor(0x000000, 0);
    const scene = new T3.Scene();
    {
      const env = new T3.Scene(), g = new T3.SphereGeometry(10,32,16), cols = [], p = g.attributes.position;
      for(let i=0;i<p.count;i++){ const y = p.getY(i)/10; const v = .36 + .4*Math.max(0,y); cols.push(v,v,v*1.04); }
      g.setAttribute('color', new T3.Float32BufferAttribute(cols,3));
      env.add(new T3.Mesh(g, new T3.MeshBasicMaterial({ side:T3.BackSide, vertexColors:true })));
      const box = (x,y,z,w,h,c) => { const m = new T3.Mesh(new T3.PlaneGeometry(w,h), new T3.MeshBasicMaterial({ color:c, side:T3.DoubleSide })); m.position.set(x,y,z); m.lookAt(0,0,0); env.add(m); };
      box(4,5,5,5,3,0xffffff); box(-5,2,3,2,4,0x34456e); box(0,-1,-6,6,2,0x9fb4e6);
      scene.environment = new T3.PMREMGenerator(R).fromScene(env,.04).texture;
    }
    const key = new T3.DirectionalLight(0xffffff,1.7); key.position.set(1.6,5,4); scene.add(key);
    const rim = new T3.DirectionalLight(0xbcd4ff,.12); rim.position.set(-4,1,-3); scene.add(rim);
    scene.add(new T3.HemisphereLight(0xdfe8ff,0x4a64a8,.24));
    const fill = new T3.DirectionalLight(0xdbe6ff,.28); fill.position.set(0,-2.5,5); scene.add(fill);

    const lin = m => { m.color.convertSRGBToLinear(); return m; };
    const mBody = lin(new T3.MeshPhysicalMaterial({ color:0x2a63d6, roughness:.42, clearcoat:.3, clearcoatRoughness:.35, envMapIntensity:.4 }));
    const mLid  = lin(new T3.MeshPhysicalMaterial({ color:0x2251bd, roughness:.42, clearcoat:.3, clearcoatRoughness:.35, envMapIntensity:.4, side:T3.DoubleSide }));
    const mRing = lin(new T3.MeshPhysicalMaterial({ color:0x0e2f78, roughness:.3, clearcoat:1, envMapIntensity:.4 }));
    const mIris = lin(new T3.MeshPhysicalMaterial({ color:0x1f55bf, roughness:.3, clearcoat:1, envMapIntensity:.4 }));
    const mPupil= lin(new T3.MeshPhysicalMaterial({ color:0x010208, roughness:.12, clearcoat:1, envMapIntensity:.4 }));
    const mBrow = lin(new T3.MeshPhysicalMaterial({ color:0x15215c, roughness:.4, clearcoat:.4, envMapIntensity:.4 }));
    const mGlint = new T3.MeshBasicMaterial({ color:0xffffff });
    const scl = document.createElement('canvas'); scl.width = 8; scl.height = 256;
    { const g = scl.getContext('2d'), gr = g.createLinearGradient(0,0,0,256);
      gr.addColorStop(0,'#2c3d72'); gr.addColorStop(.1,'#6577ad'); gr.addColorStop(.2,'#c3cce6'); gr.addColorStop(.3,'#ffffff'); gr.addColorStop(1,'#f3f5fb');
      g.fillStyle = gr; g.fillRect(0,0,8,256); }
    const sclTex = new T3.CanvasTexture(scl); sclTex.encoding = T3.sRGBEncoding;
    const mScl = new T3.MeshPhysicalMaterial({ map:sclTex, roughness:.2, clearcoat:1, clearcoatRoughness:.1, envMapIntensity:.8 });

    const cap = (r,th) => { const g = new T3.SphereGeometry(r,32,10,0,Math.PI*2,0,th); g.rotateX(Math.PI/2); return g; };
    const flatGeo = g => ({ g, b:g.attributes.position.array.slice(), sig:'' });
    const _e = new T3.Euler(), _m = new T3.Matrix4(), _v = new T3.Vector3();
    // a szem alsó íve lapított: a csúcspontokat mozgatjuk (csak ha változott – több Oko is használja ugyanazt)
    function shape(G,k,rx,ry,rz=0){
      const sig = k.toFixed(3)+','+rx.toFixed(3)+','+ry.toFixed(3)+','+rz.toFixed(3);
      if(sig === G.sig) return; G.sig = sig;
      const a = G.g.attributes.position.array, b = G.b; _m.makeRotationFromEuler(_e.set(rx,ry,rz));
      for(let i=0;i<b.length;i+=3){ _v.set(b[i],b[i+1],b[i+2]).applyMatrix4(_m); if(_v.y<0) _v.y *= k; a[i]=_v.x; a[i+1]=_v.y; a[i+2]=_v.z; }
      G.g.attributes.position.needsUpdate = true; G.g.computeVertexNormals();
    }

    const root = new T3.Group(); scene.add(root);
    const body = new T3.Group(); root.add(body);
    body.add(new T3.Mesh(new T3.SphereGeometry(1,64,48), mBody));
    const eyes = [];
    for(const sx of [-1,1]){
      const n = new T3.Vector3(sx*.355,.2,0); n.z = Math.sqrt(1-n.x*n.x-n.y*n.y);
      const eg = new T3.Group(); eg.position.copy(n).multiplyScalar(.9); body.add(eg);
      eg.lookAt(n.clone().multiplyScalar(3)); eg.scale.set(1,1.2,.55);
      const r = .27, sg = new T3.SphereGeometry(r,40,32); sg.rotateX(.42);
      const sc = flatGeo(sg); eg.add(new T3.Mesh(sg,mScl));
      const caps = [[1.004,.74,mRing],[1.008,.69,mIris],[1.012,.54,mPupil]].map(([f,t,mt]) => { const g = cap(r*f,t); eg.add(new T3.Mesh(g,mt)); return flatGeo(g); });
      const bx = -sx*.32, gxp = Math.sin(bx)*r + r*.3, gyp = r*.24;
      const gl = new T3.Mesh(new T3.SphereGeometry(r*.13,12,10), mGlint);
      gl.position.set(gxp, gyp, Math.sqrt(Math.max(0, r*r-gxp*gxp-gyp*gyp))*1.02); eg.add(gl);
      const lg = new T3.SphereGeometry(r*1.025,32,12,0,Math.PI*2,0,Math.PI/2); const up = flatGeo(lg); eg.add(new T3.Mesh(lg,mLid));
      eyes.push({ sc, caps, up, gl, bx });
    }
    const brows = [];
    for(const sx of [-1,1]){
      const n = new T3.Vector3(sx*.36,.6,0); n.z = Math.sqrt(1-n.x*n.x-n.y*n.y);
      const pv = new T3.Group(); pv.position.copy(n).multiplyScalar(1.005); body.add(pv); pv.lookAt(n.clone().multiplyScalar(3));
      const curve = new T3.QuadraticBezierCurve3(new T3.Vector3(-.16,-.035,-.02), new T3.Vector3(0,.075,.015), new T3.Vector3(.16,-.035,-.02));
      const SEG = 32, RAD = 10, g = new T3.TubeGeometry(curve,SEG,1,RAD,false), pos = g.attributes.position, c = new T3.Vector3(), v = new T3.Vector3();
      const rad = t => { const inner = sx<0 ? t : 1-t; return .009 + .03*Math.pow(inner,.9); };   // bentről kifelé vékonyodik
      for(let i=0;i<pos.count;i++){ const ring = Math.floor(i/(RAD+1)), t = ring/SEG; curve.getPointAt(t,c); v.fromBufferAttribute(pos,i).sub(c).multiplyScalar(rad(t)).add(c); pos.setXYZ(i,v.x,v.y,v.z); }
      g.computeVertexNormals();
      const m = new T3.Mesh(g,mBrow); pv.add(m);
      for(const t of [0,1]){ const e = new T3.Mesh(new T3.SphereGeometry(rad(t),10,8), mBrow); curve.getPointAt(t,c); e.position.copy(c); m.add(e); }
      brows.push({ m, side:-sx });
    }
    // száj: minden Oko saját kis vászonra rajzolja, a gömbfelület anyaga a soron következőét kapja
    const mMouth = new T3.MeshStandardMaterial({ transparent:true, roughness:.4, depthWrite:false, polygonOffset:true, polygonOffsetFactor:-2 });
    body.add(new T3.Mesh(new T3.SphereGeometry(1.003,48,24,Math.PI/2-.55,1.1,1.42,.9), mMouth));
    function mouthCanvas(){
      const c = document.createElement('canvas'); c.width = 256; c.height = 128;
      const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; t.anisotropy = 4;
      return { c, x:c.getContext('2d'), t, sig:'' };
    }
    function drawMouth(M, m){
      const mx = M.x; mx.setTransform(.5,0,0,.5,0,0); mx.clearRect(0,0,512,256);
      const cx = 256, cy = 110, hw = m.w*200;
      const cyc = cy - m.c*22, ly = cyc + m.asym*7, ry = cyc - m.asym*7, lx = cx - hw, rx = cx + hw;
      const up = cyc + m.c*(60 - 22*Math.min(1, m.o*2)), lo = Math.min(250, up + m.o*150 + m.c*8);
      mx.lineCap = 'round'; mx.lineJoin = 'round';
      const shp = () => { mx.beginPath(); mx.moveTo(lx,ly); mx.quadraticCurveTo(cx,up,rx,ry); mx.quadraticCurveTo(cx,lo,lx,ly); mx.closePath(); };
      if(m.o > .03){
        const topMid = (ly+2*up+ry)/4, botMid = (ly+2*lo+ry)/4, h = Math.max(4, botMid-topMid);
        shp(); const gr = mx.createLinearGradient(0,topMid,0,botMid); gr.addColorStop(0,'#120309'); gr.addColorStop(1,'#4a1020'); mx.fillStyle = gr; mx.fill();
        mx.save(); shp(); mx.clip();
        mx.fillStyle = '#e07080'; mx.beginPath(); mx.ellipse(cx, botMid+h*.32, hw*.45, h*.36+4, 0, 0, Math.PI*2); mx.fill();
        shp(); mx.strokeStyle = 'rgba(5,10,35,.55)'; mx.lineWidth = 16; mx.stroke();   // belső árnyék: ettől mélyül be
        mx.restore();
        mx.save(); mx.translate(0,-5); mx.beginPath(); mx.moveTo(lx,ly); mx.quadraticCurveTo(cx,up,rx,ry); mx.strokeStyle = 'rgba(10,25,80,.28)'; mx.lineWidth = 8; mx.stroke(); mx.restore();
        shp(); mx.strokeStyle = 'rgba(12,28,90,.5)'; mx.lineWidth = 4; mx.stroke();
      } else {
        mx.strokeStyle = '#14226a'; mx.lineWidth = 13; mx.beginPath(); mx.moveTo(lx,ly); mx.quadraticCurveTo(cx,up,rx,ry); mx.stroke();
      }
      M.t.needsUpdate = true;
    }
    const hands = [-1,1].map(sx => { const h = new T3.Mesh(new T3.SphereGeometry(.3,32,24), mBody); h.position.set(sx*1.35,-.2,.1); scene.add(h); return h; });
    const shc = document.createElement('canvas'); shc.width = shc.height = 128;
    { const g = shc.getContext('2d'), gr = g.createRadialGradient(64,64,0,64,64,64); gr.addColorStop(0,'rgba(0,0,0,.5)'); gr.addColorStop(1,'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0,0,128,128); }
    const shadow = new T3.Mesh(new T3.PlaneGeometry(1,1), new T3.MeshBasicMaterial({ map:new T3.CanvasTexture(shc), transparent:true, depthWrite:false }));
    shadow.position.set(0,-1.12,-2); shadow.scale.set(1.7,.3,1); scene.add(shadow);
    const cam = new T3.OrthographicCamera(-1,1,1,-1,.1,30); cam.position.set(0,0,10);
    let bw = 0, bh = 0;
    // egy Oko képe: a közös rajzolón elkészül, aztán átmásoljuk a saját vásznára
    // a hangulat-rendszer (mood.js) Oko színét is hangolja: szürke napon tompább kék, ahogy világosodik, felragyog
    const tinted = [mBody, mLid, mIris, mRing].map(m => { const hsl = {}; m.color.getHSL(hsl); return { m, hsl }; });
    let tintSig = '';
    function applyTint(){
      const t = window.OKO_TINT; if(!t) return;
      const sig = t.s.toFixed(3) + t.l.toFixed(3); if(sig === tintSig) return; tintSig = sig;
      for(const { m, hsl } of tinted) m.color.setHSL(hsl.h, Math.min(1, hsl.s*t.s), Math.min(1, hsl.l*t.l));
    }
    function renderTo(ctx, w, h){
      applyTint();
      if(w > bw || h > bh){ bw = Math.max(bw,w); bh = Math.max(bh,h); R.setSize(bw, bh, false); }
      R.setViewport(0, bh-h, w, h);   // a bal felső sarokba rajzol
      R.render(scene, cam);
      ctx.clearRect(0,0,w,h); ctx.drawImage(R.domElement, 0, 0, w, h, 0, 0, w, h);
    }
    ENG = { R, PR, scene, cam, root, body, eyes, brows, hands, shadow, shape, mMouth, mouthCanvas, drawMouth, renderTo };
    return ENG;
  }

  function Oko3D(host, o={}){
    const G = engine();
    // szűk doboz: a fej teteje és az árnyék alja között nincs fölös hely (régen 2.75R magas volt, ettől kellett görgetni)
    const R = o.size || 60, W = Math.ceil(R*4), H = Math.ceil(R*2.3), cx = W/2, cy = R*1.02, shadowY = cy + R*1.12;
    host.style.position = 'absolute'; host.style.width = W+'px'; host.style.height = H+'px'; host.style.pointerEvents = 'none';
    const cv = document.createElement('canvas'), pw = Math.ceil(W*G.PR), ph = Math.ceil(H*G.PR);
    cv.width = pw; cv.height = ph; cv.style.cssText = `width:${W}px;height:${H}px;display:block`; cv.setAttribute('aria-hidden','true');
    host.appendChild(cv); const ctx = cv.getContext('2d');
    const M = G.mouthCanvas();
    const E = { ...DEF }; let T = { ...DEF };
    let tx = 0, ty = 0, last = 0, t0 = performance.now(), blinkStart = -1, blinkDur = 120, nextBlink = 0, hopStart = -1, hopN = 0, hopDown = false;
    let pose = null, poseSince = 0, headZ = 0, pz = 0; const think = { side:1, next:0 };
    const hp = [[-1.35,-.2,.1,1],[1.35,-.2,.1,1]];   // a két kéz saját helye (a közös jelenetben csak rajzoláskor áll be)
    let lastL = null, lastT = null;
    function update(s){
      const L = s.cx - cx, Tp = s.floor - shadowY;
      if(L !== lastL || Tp !== lastT){ host.style.left = L+'px'; host.style.top = Tp+'px'; lastL = L; lastT = Tp; }
      const now = performance.now(), dt = last ? Math.min(100, now-last) : 16.7; last = now;
      const a = 1 - Math.exp(-dt/140); for(const k in DEF) E[k] += (T[k]-E[k])*a;
      let ox, oy; if(s.origin){ ox = s.origin.x; oy = s.origin.y; } else { const hr = host.getBoundingClientRect(); ox = hr.left+cx; oy = hr.top+cy; }
      const vx = s.target.x-ox, vy = s.target.y-oy, d = Math.hypot(vx,vy) || 1, kk = Math.min(1, d/(R*4));
      let wantX = clamp(vx/d*kk,-1,1), wantY = clamp(vy/d*kk,-1,1), hT = 170;
      const pph = ((now-poseSince)/1000) % 3.2;
      if(pose === 'gondolkodik'){ if(now > think.next){ think.side = Math.random() < .7 ? 1 : -1; think.next = now + 2500 + Math.random()*2500; } wantX = think.side*.5; wantY = -.7; hT = 360; }
      else if(pose === 'integet' || pose === 'nevet'){ wantX = 0; wantY = -.05; }
      else if(pose === 'mutat'){ if(pph < 2.1){ wantX = .8; wantY = -.05; } else { wantX = 0; wantY = 0; } }
      else if(pose === 'alszik'){ wantX = 0; wantY = .45; hT = 700; }
      tx += (wantX-tx)*(1-Math.exp(-dt/hT)); ty += (wantY-ty)*(1-Math.exp(-dt/hT));
      // pislogás: esemény, végigfut
      const sleepy = clamp(1-E.open,0,1);
      if(!nextBlink) nextBlink = now + 1500;
      if(blinkStart < 0 && now >= nextBlink && pose !== 'alszik'){ blinkStart = now; blinkDur = 120 + 180*sleepy; nextBlink = now + (2400 + Math.random()*3400)*(1-0.5*sleepy); }
      let bl = 0; if(blinkStart >= 0){ const p = (now-blinkStart)/blinkDur; if(p >= 1) blinkStart = -1; else bl = p < .4 ? p/.4 : 1-(p-.4)/.6; }
      // test: lebeg (alváskor lassan lélegzik), ugrik
      const t = (now-t0)/1000, bob = pose === 'alszik' ? Math.sin(t*.9)*.05 : Math.sin(t*1.6)*.035; let jy = 0, sq = 0;
      if(hopStart >= 0){ const p2 = (now-hopStart)/380; if(p2 >= hopN) hopStart = -1; else { const h = Math.abs(Math.sin(Math.PI*p2)), env = Math.min(1,p2/.15,(hopN-p2)/.15); jy = (hopDown ? -.25 : .75)*h; sq = .13*(1-h)*env; } }
      const hzT = pose === 'gondolkodik' ? -.12 : pose === 'integet' ? -.08 : pose === 'mutat' ? .05 : pose === 'alszik' ? .1 : 0;
      headZ += (hzT-headZ)*(1-Math.exp(-dt/220));
      G.root.position.y = bob + jy;
      G.body.rotation.set(ty*.22, tx*.42, headZ);
      G.body.scale.set((1+sq)*1.04, (1-sq)*.96, 1+sq);
      G.shadow.scale.set(1.7*(1-G.root.position.y*.5), .3, 1); G.shadow.material.opacity = clamp(1-G.root.position.y*1.2, .2, 1);
      // arc
      const sm = E.smile, surprise = clamp((E.open-1.1)/.3, 0, 1);
      let mc = clamp(.45 + .5*sm - .9*E.tilt*.6, -1, 1)*(1-surprise), mo = clamp(sm*.45 + surprise*.7, 0, 1), mw = .5 + .16*sm - .2*surprise, asym = .15, ll = sm*.35;
      let lu0 = clamp((1-E.open)*.95, 0, .9);
      if(pose === 'gondolkodik'){ mc = -.28; mw = .26; mo = 0; asym = .6; ll = 0; }
      else if(pose === 'integet'){ mc = .9; mo = .5; mw = .66; ll = .25; }
      else if(pose === 'mutat'){ mc = .7; mo = .18; mw = .5; asym = .2; ll = .15; }
      else if(pose === 'nevet'){ mc = 1; mo = .85; mw = .74; asym = 0; ll = .4; lu0 = .62; }
      else if(pose === 'szomoru'){ mc = -.55; mo = 0; mw = .36; asym = -.1; ll = 0; }
      else if(pose === 'alszik'){ mc = .1; mo = .12; mw = .22; asym = 0; ll = .2; lu0 = 1; }
      const lidTilt = E.tilt*.35 + E.browTilt*.25;
      G.eyes.forEach((e,i) => {
        const k = .72 - ll*.4;
        G.shape(e.sc, k, 0, 0);
        for(const c of e.caps) G.shape(c, k, .2 + ty*.34, e.bx + tx*.4);
        const u = Math.max(lu0, bl);
        G.shape(e.up, k, -1.45 + u*2.95, 0, (i ? -1 : 1)*lidTilt);
        e.gl.visible = u < .25;
      });
      G.brows.forEach(br => {
        const bA = pose === 'gondolkodik' ? (br.side < 0 ? .07 : -.07*.25) : 0;
        br.m.position.y = E.browY*.035 + bA;
        br.m.rotation.z = br.side*(E.browTilt*.4);
      });
      const m = { w:mw, o:mo, c:mc, t:0, asym };
      const sig = mw.toFixed(3)+mo.toFixed(3)+mc.toFixed(3)+asym.toFixed(3);
      if(sig !== M.sig){ G.drawMouth(M, m); M.sig = sig; }
      G.mMouth.map = M.t; G.mMouth.needsUpdate = G.mMouth._had !== true; G.mMouth._had = true;
      // kezek
      const ry = G.root.position.y;
      G.hands.forEach((h,i) => {
        const side = i ? 1 : -1;
        let wx = side*(1.35 - .22*E.squeeze) + tx*.18, wy = ry - .22 - E.squeeze*.12 + Math.sin(t*1.9 + i*1.7)*.05, wz = .1, ws = 1, hs = i ? 190 : 150;
        if(pose === 'gondolkodik'){
          if(i === 0){ const v = new T3.Vector3(-.24,-.64,.98).applyEuler(G.body.rotation); wx = v.x; wy = v.y + ry + Math.pow(Math.max(0, Math.sin(t*4.5)), 6)*.035; wz = v.z; ws = .82; hs = 120; }
          else { wx = 1.02; wy = -.4 + ry; wz = -.6; hs = 160; }
        } else if(pose === 'integet' && i === 1){ wx = 1.18 + Math.sin(t*9)*.13; wy = .5 + Math.abs(Math.cos(t*9))*.05 + ry; wz = .3; hs = 70; }
        else if(pose === 'mutat' && i === 1){ const pk = pph < 2.1 ? Math.pow(Math.max(0, Math.sin(pph*2*Math.PI/1.05)), 3)*.16 : 0; wx = 1.22 + pk; wy = -.02 + ry; wz = .85 + pk*.4; hs = 110; }
        else if(pose === 'nevet'){ wy = ry - .3 + Math.abs(Math.sin(t*7))*.06; }
        else if(pose === 'alszik'){ wy = ry - .45; wx = side*1.25; }
        const P = hp[i], k2 = 1 - Math.exp(-dt/hs);
        P[0] += (wx-P[0])*k2; P[1] += (wy-P[1])*k2; P[2] += (wz-P[2])*k2; P[3] += (ws-P[3])*k2;
        h.position.set(P[0], P[1], P[2]); h.scale.setScalar(P[3]);
      });
      // rajzolás: 1 egység = R képpont, a test közepe ugyanott, ahol a 2D-s Okónál
      Object.assign(G.cam, { left:-cx/R, right:cx/R, top:cy/R, bottom:-(H-cy)/R }); G.cam.updateProjectionMatrix();
      if(cv.isConnected) G.renderTo(ctx, pw, ph);
    }
    return {
      update, DEF, R, H, CY:cy,
      setExpr(x){ T = { ...DEF, ...(x||{}) }; for(const k in T) if(!(k in DEF)) delete T[k];
        const p = (x && x.pose) || null; if(p !== pose){ pose = p; poseSince = performance.now(); } },
      floorFor(centerY){ return centerY - cy + shadowY; },
      jump(n=2, opt={}){ hopStart = performance.now(); hopN = n; hopDown = !!opt.down; },
      blink(){ if(blinkStart < 0){ blinkStart = performance.now(); blinkDur = 140; } }
    };
  }

  // a 3D-s Oko hangulatai (a Mascot innen veszi; a 2D-s megmaradt a mascot.js-ben)
  Oko3D.MOODS = {
    idle:{}, calm:{},
    happy:{ smile:.9, browY:.3 },
    good:{ smile:.6, browY:.15 },
    nod:{ smile:.35 },
    wave:{ pose:'integet', smile:.8 },
    point:{ pose:'mutat' },
    think:{ pose:'gondolkodik' },
    laugh:{ pose:'nevet', smile:1, browY:.4 },
    sad:{ pose:'szomoru', open:.85, tilt:.9, browTilt:.9, browY:.1 },
    meh:{ pose:'szomoru', open:.9, tilt:.6, browTilt:.6 },
    oops:{ pose:'szomoru', open:.85, tilt:.9, browTilt:.9, browY:.1 },
    dk:{ open:.95, browY:.5, browTilt:.5, smile:.2 },
    sleepy:{ open:.35, browY:-.2 },
    sleep:{ pose:'alszik', open:0 },
    surprised:{ open:1.4, browY:1 }
  };
  Oko3D.DEF = DEF; Oko3D.is3D = true;
  try{ engine(); window.Oko2D = window.Oko; window.Oko = Oko3D; }
  catch(err){ console.warn('Oko 3D nem indult, marad a 2D:', err); }
})();
