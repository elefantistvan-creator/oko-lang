// ===== Oko 3D: ugyanaz a felület (update, setExpr, setFace, blink, wink, jump...), de valódi 3D-ben =====
// Ha nincs WebGL vagy nem töltődik be a three.js, a fenti 2D-s Oko marad.
(function(){
  if(!window.THREE) return;
  const T3=THREE, clamp=(v,a,b)=>v<a?a:v>b?b:v;
  let ENG=null;
  function engine(){
    if(ENG) return ENG;
    const R=new T3.WebGLRenderer({antialias:true,alpha:true});
    R.setPixelRatio(Math.min(devicePixelRatio,2));
    R.outputEncoding=T3.sRGBEncoding; R.toneMapping=T3.ACESFilmicToneMapping; R.toneMappingExposure=.92;
    R.domElement.style.display='block';
    const scene=new T3.Scene();
    {
      const env=new T3.Scene(), g=new T3.SphereGeometry(10,32,16), cols=[], p=g.attributes.position;
      for(let i=0;i<p.count;i++){const y=p.getY(i)/10;const v=.36+.4*Math.max(0,y);cols.push(v,v,v*1.04);}
      g.setAttribute('color',new T3.Float32BufferAttribute(cols,3));
      env.add(new T3.Mesh(g,new T3.MeshBasicMaterial({side:T3.BackSide,vertexColors:true})));
      const box=(x,y,z,w,h,c)=>{const m=new T3.Mesh(new T3.PlaneGeometry(w,h),new T3.MeshBasicMaterial({color:c,side:T3.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);env.add(m);};
      box(4,5,5,5,3,0xffffff); box(-5,2,3,2,4,0x34456e); box(0,-1,-6,6,2,0x9fb4e6);
      scene.environment=new T3.PMREMGenerator(R).fromScene(env,.04).texture;
    }
    const key=new T3.DirectionalLight(0xffffff,1.7); key.position.set(1.6,5,4); scene.add(key);
    const rim=new T3.DirectionalLight(0xbcd4ff,.12); rim.position.set(-4,1,-3); scene.add(rim);
    scene.add(new T3.HemisphereLight(0xdfe8ff,0x4a64a8,.24));
    const fill=new T3.DirectionalLight(0xdbe6ff,.28); fill.position.set(0,-2.5,5); scene.add(fill);

    const lin=m=>{m.color.convertSRGBToLinear();return m;};
    const mBody=lin(new T3.MeshPhysicalMaterial({color:0x2a63d6,roughness:.42,clearcoat:.3,clearcoatRoughness:.35,envMapIntensity:.4}));
    const mLid=lin(new T3.MeshPhysicalMaterial({color:0x2251bd,roughness:.42,clearcoat:.3,clearcoatRoughness:.35,envMapIntensity:.4,side:T3.DoubleSide}));
    const mRing=lin(new T3.MeshPhysicalMaterial({color:0x0e2f78,roughness:.3,clearcoat:1,envMapIntensity:.4}));
    const mIris=lin(new T3.MeshPhysicalMaterial({color:0x1f55bf,roughness:.3,clearcoat:1,envMapIntensity:.4}));
    const mPupil=lin(new T3.MeshPhysicalMaterial({color:0x010208,roughness:.12,clearcoat:1,envMapIntensity:.4}));
    const mBrow=lin(new T3.MeshPhysicalMaterial({color:0x15215c,roughness:.4,clearcoat:.4,envMapIntensity:.4}));
    const mGlass=lin(new T3.MeshPhysicalMaterial({color:0xe8eef5,roughness:.25,metalness:.3,clearcoat:1,transparent:true,opacity:0}));
    const mGlint=new T3.MeshBasicMaterial({color:0xffffff});
    const scl=document.createElement('canvas'); scl.width=8; scl.height=256;
    {const g=scl.getContext('2d');const gr=g.createLinearGradient(0,0,0,256);
     gr.addColorStop(0,'#2c3d72');gr.addColorStop(.1,'#6577ad');gr.addColorStop(.2,'#c3cce6');gr.addColorStop(.3,'#ffffff');gr.addColorStop(1,'#f3f5fb');
     g.fillStyle=gr;g.fillRect(0,0,8,256);}
    const sclTex=new T3.CanvasTexture(scl); sclTex.encoding=T3.sRGBEncoding;
    const mScl=new T3.MeshPhysicalMaterial({map:sclTex,roughness:.2,clearcoat:1,clearcoatRoughness:.1,envMapIntensity:.8});

    const cap=(r,th)=>{const g=new T3.SphereGeometry(r,40,12,0,Math.PI*2,0,th);g.rotateX(Math.PI/2);return g;};
    const flatGeo=g=>({g,b:g.attributes.position.array.slice()});
    const _e=new T3.Euler(),_m=new T3.Matrix4(),_v=new T3.Vector3();
    // a szem alsó íve lapított: a csúcspontokat mozgatjuk, így nézés közben is lapított marad
    function shape(G,k,rx,ry,rz=0){
      const a=G.g.attributes.position.array,b=G.b; _m.makeRotationFromEuler(_e.set(rx,ry,rz));
      for(let i=0;i<b.length;i+=3){_v.set(b[i],b[i+1],b[i+2]).applyMatrix4(_m); if(_v.y<0)_v.y*=k; a[i]=_v.x;a[i+1]=_v.y;a[i+2]=_v.z;}
      G.g.attributes.position.needsUpdate=true; G.g.computeVertexNormals();
    }

    const root=new T3.Group(); scene.add(root);
    const body=new T3.Group(); root.add(body);
    body.add(new T3.Mesh(new T3.SphereGeometry(1,96,64),mBody));
    const eyes=[];
    for(const sx of [-1,1]){
      const n=new T3.Vector3(sx*.355,.2,0); n.z=Math.sqrt(1-n.x*n.x-n.y*n.y);
      const eg=new T3.Group(); eg.position.copy(n).multiplyScalar(.9); body.add(eg);
      eg.lookAt(n.clone().multiplyScalar(3)); eg.scale.set(1,1.2,.55);
      const r=.27, sg=new T3.SphereGeometry(r,64,48); sg.rotateX(.42);
      const sc=flatGeo(sg); eg.add(new T3.Mesh(sg,mScl));
      const caps=[[1.004,.74,mRing],[1.008,.69,mIris],[1.012,.54,mPupil]].map(([f,t,mt])=>{const g=cap(r*f,t);eg.add(new T3.Mesh(g,mt));return flatGeo(g);});
      const bx=-sx*.32, gxp=Math.sin(bx)*r+r*.3, gyp=r*.24;
      const gl=new T3.Mesh(new T3.SphereGeometry(r*.13,16,12),mGlint);
      gl.position.set(gxp,gyp,Math.sqrt(Math.max(0,r*r-gxp*gxp-gyp*gyp))*1.02); eg.add(gl);
      const lg=new T3.SphereGeometry(r*1.025,48,16,0,Math.PI*2,0,Math.PI/2); const up=flatGeo(lg); eg.add(new T3.Mesh(lg,mLid));
      eyes.push({sc,caps,up,gl,bx,k:-1});
    }
    const brows=[];
    for(const sx of [-1,1]){
      const n=new T3.Vector3(sx*.36,.6,0); n.z=Math.sqrt(1-n.x*n.x-n.y*n.y);
      const pv=new T3.Group(); pv.position.copy(n).multiplyScalar(1.005); body.add(pv); pv.lookAt(n.clone().multiplyScalar(3));
      const curve=new T3.QuadraticBezierCurve3(new T3.Vector3(-.16,-.035,-.02),new T3.Vector3(0,.075,.015),new T3.Vector3(.16,-.035,-.02));
      const SEG=40,RAD=14,g=new T3.TubeGeometry(curve,SEG,1,RAD,false),pos=g.attributes.position,c=new T3.Vector3(),v=new T3.Vector3();
      // bentről kifelé vékonyodik
      const rad=t=>{const inner=sx<0?t:1-t;return .009+.03*Math.pow(inner,.9);};
      for(let i=0;i<pos.count;i++){const ring=Math.floor(i/(RAD+1)),t=ring/SEG;curve.getPointAt(t,c);v.fromBufferAttribute(pos,i).sub(c).multiplyScalar(rad(t)).add(c);pos.setXYZ(i,v.x,v.y,v.z);}
      g.computeVertexNormals();
      const m=new T3.Mesh(g,mBrow); pv.add(m);
      for(const t of [0,1]){const e=new T3.Mesh(new T3.SphereGeometry(rad(t),12,10),mBrow);curve.getPointAt(t,c);e.position.copy(c);m.add(e);}
      brows.push({m,side:-sx});
    }
    // szemüveg: két keret és híd, áttűnéssel
    const glass=new T3.Group(); body.add(glass);
    for(const sx of [-1,1]){
      const n=new T3.Vector3(sx*.355,.2,0); n.z=Math.sqrt(1-n.x*n.x-n.y*n.y);
      const t=new T3.Mesh(new T3.TorusGeometry(.34,.035,12,48),mGlass); t.position.copy(n).multiplyScalar(1.1); t.lookAt(n.clone().multiplyScalar(3)); t.scale.set(1.05,1,1); glass.add(t);
    }
    {const c=new T3.QuadraticBezierCurve3(new T3.Vector3(-.06,.28,1.04),new T3.Vector3(0,.33,1.07),new T3.Vector3(.06,.28,1.04));glass.add(new T3.Mesh(new T3.TubeGeometry(c,12,.03,8,false),mGlass));}
    // száj: rajzolt forma a gömb felületén
    const mc=document.createElement('canvas'); mc.width=512; mc.height=256;
    const mx=mc.getContext('2d');
    const mTex=new T3.CanvasTexture(mc); mTex.encoding=T3.sRGBEncoding; mTex.anisotropy=4;
    const mMouth=new T3.MeshStandardMaterial({map:mTex,transparent:true,roughness:.4,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
    body.add(new T3.Mesh(new T3.SphereGeometry(1.003,64,32,Math.PI/2-.55,1.1,1.42,.9),mMouth));
    function drawMouth(m){
      mx.clearRect(0,0,512,256);
      const cx=256,cy=110,hw=m.w*200;
      const cyc=cy-m.c*22, ly=cyc+m.asym*7, ry=cyc-m.asym*7, lx=cx-hw, rx=cx+hw;
      const up=cyc+m.c*(60-22*Math.min(1,m.o*2)), lo=Math.min(250,up+m.o*150+m.c*8);
      mx.lineCap='round'; mx.lineJoin='round';
      const shape=()=>{mx.beginPath(); mx.moveTo(lx,ly); mx.quadraticCurveTo(cx,up,rx,ry); mx.quadraticCurveTo(cx,lo,lx,ly); mx.closePath();};
      if(m.o>.03){
        const topMid=(ly+2*up+ry)/4, botMid=(ly+2*lo+ry)/4, h=Math.max(4,botMid-topMid);
        shape();
        const gr=mx.createLinearGradient(0,topMid,0,botMid); gr.addColorStop(0,'#120309'); gr.addColorStop(1,'#4a1020');
        mx.fillStyle=gr; mx.fill();
        mx.save(); shape(); mx.clip();
        mx.fillStyle='#e07080'; mx.beginPath(); mx.ellipse(cx,botMid+h*.32,hw*.45,h*.36+4,0,0,Math.PI*2); mx.fill();
        if(m.t>.02){
          mx.fillStyle='#f4f6fb'; mx.fillRect(0,0,512,topMid+h*.5*m.t+2); mx.fillRect(0,botMid-h*.5*m.t-2,512,256);
          mx.strokeStyle='#b9c0d4'; mx.lineWidth=3;
          for(let i=-3;i<=3;i++){mx.beginPath();mx.moveTo(cx+i*hw/3.5,0);mx.lineTo(cx+i*hw/3.5,256);mx.stroke();}
          mx.beginPath();mx.moveTo(0,(topMid+botMid)/2);mx.lineTo(512,(topMid+botMid)/2);mx.stroke();
        }
        /* belső árnyék: ettől mélyül be a száj */
        shape(); mx.strokeStyle='rgba(5,10,35,.55)'; mx.lineWidth=16; mx.stroke();
        mx.restore();
        /* ajak: az alsó ív alatt finom fény, a felső fölött finom árnyék */
        mx.save(); mx.translate(0,-5); mx.beginPath(); mx.moveTo(lx,ly); mx.quadraticCurveTo(cx,up,rx,ry); mx.strokeStyle='rgba(10,25,80,.28)'; mx.lineWidth=8; mx.stroke(); mx.restore();
        shape(); mx.strokeStyle='rgba(12,28,90,.5)'; mx.lineWidth=4; mx.stroke();
      }else{
        mx.strokeStyle='#14226a'; mx.lineWidth=11; mx.beginPath(); mx.moveTo(lx,ly); mx.quadraticCurveTo(cx,up,rx,ry); mx.stroke();
      }
      /* a szájzug kanyarja kivéve, István kérésére */
    mTex.needsUpdate=true;
    }
    
    // kezek: kísérők, lebegnek
    const hands=[-1,1].map(sx=>{const h=new T3.Mesh(new T3.SphereGeometry(.3,48,32),mBody);h.position.set(sx*1.35,-.2,.1);scene.add(h);return h;});
    // puha árnyék a padlón (szemből nézve lapos ellipszis a test mögött)
    const shc=document.createElement('canvas'); shc.width=shc.height=128;
    {const g=shc.getContext('2d');const gr=g.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'rgba(0,0,0,.5)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,128,128);}
    const shadow=new T3.Mesh(new T3.PlaneGeometry(1,1),new T3.MeshBasicMaterial({map:new T3.CanvasTexture(shc),transparent:true,depthWrite:false}));
    shadow.position.set(0,-1.32,-2); shadow.scale.set(1.7,.3,1); scene.add(shadow);
    const cam=new T3.OrthographicCamera(-1,1,1,-1,.1,30); cam.position.set(0,0,10);
    ENG={R,scene,cam,root,body,eyes,brows,glass,mGlass,hands,shadow,shape,drawMouth,mPrev:''};
    return ENG;
  }

  const DEF={open:1,smile:0,tilt:0,pupil:1,browY:0,browTilt:0,squeeze:0};
  function Oko3D(host,o={}){
    const G=engine();
    const R=o.size||60, W=Math.ceil(R*4), H=Math.ceil(R*2.75), cx=W/2, cy=R*1.2, shadowY=cy+R*1.32;
    host.style.position='absolute';host.style.width=W+'px';host.style.height=H+'px';host.style.pointerEvents='none';
    host.appendChild(G.R.domElement); G.R.setSize(W,H);
    // 1 egység = R képpont, a test közepe ugyanott van, ahol a 2D-s Okónál
    Object.assign(G.cam,{left:-cx/R,right:cx/R,top:cy/R,bottom:-(H-cy)/R}); G.cam.updateProjectionMatrix();
    const E={...DEF};let T={...DEF};
    let headT=170,tx=0,ty=0,last=0,t0=performance.now(),blinkStart=-1,blinkDur=120,nextBlink=0,hopStart=-1,hopN=0,gA=0,gT=0;
    let mirror=false,winkI=-1,winkStart=0;const WINK_MS=420;
    const mBrow=[0,0],mBrowT=[0,0],MT={brow:[0,0],browT:[0,0],m:{s0:0,s1:0,f0:0,f1:0,j:0,pk:0,pr:0,sh:0}},MC={s0:0,s1:0,f0:0,f1:0,j:0,pk:0,pr:0,sh:0};
    const handT=[null,null];
    // pózok (gondolkodik, integet, mutat): saját tekintet, száj, fejdöntés és kezek
    let pose=null,poseSince=0,headZ=0;const think={side:1,next:0};
    function winkAmt(now){if(winkI<0)return 0;const p=(now-winkStart)/WINK_MS;if(p>=1){winkI=-1;return 0;}return p<0.2?p/0.2:p<0.7?1:(1-p)/0.3;}
    function update(s){
      host.style.left=(s.cx-cx)+'px';host.style.top=(s.floor-shadowY)+'px';
      const now=performance.now(),dt=last?Math.min(100,now-last):16.7;last=now;
      const a=1-Math.exp(-dt/140);for(const k in DEF)E[k]+=(T[k]-E[k])*a;
      gA+=(gT-gA)*(1-Math.exp(-dt/200)); G.mGlass.opacity=gA; G.glass.visible=gA>.02;
      const hr=host.getBoundingClientRect(),ox=hr.left+cx,oy=hr.top+cy;
      const vx=s.target.x-ox,vy=s.target.y-oy,d=Math.hypot(vx,vy)||1,kk=Math.min(1,d/(R*4));
      let wantX=clamp(vx/d*kk,-1,1),wantY=clamp(vy/d*kk,-1,1);if(s.look){wantX=clamp(s.look.x,-1,1);wantY=clamp(s.look.y,-1,1);}
      const pph=((now-poseSince)/1000)%3.2;let hT=headT;
      if(pose==='gondolkodik'){if(now>think.next){think.side=Math.random()<.7?1:-1;think.next=now+2500+Math.random()*2500;}wantX=think.side*.5;wantY=-.7;hT=Math.max(headT,360);}
      else if(pose==='integet'){wantX=0;wantY=-.05;}
      else if(pose==='mutat'){if(pph<2.1){wantX=.8;wantY=-.05;}else{wantX=0;wantY=0;}}
      tx+=(wantX-tx)*(1-Math.exp(-dt/hT));ty+=(wantY-ty)*(1-Math.exp(-dt/hT));
      {const aB=1-Math.exp(-dt/60);for(let i=0;i<2;i++){mBrow[i]+=(MT.brow[i]-mBrow[i])*aB;mBrowT[i]+=(MT.browT[i]-mBrowT[i])*aB;}for(const k in MC)MC[k]+=(MT.m[k]-MC[k])*aB;}
      // pislogás: esemény, végigfut; ha a kamera lát, Oko a te pislogásodat követi
      const sleepy=clamp(1-E.open,0,1);
      if(!nextBlink)nextBlink=now+1500;
      if(mirror)nextBlink=now+1500;
      if(blinkStart<0&&now>=nextBlink){blinkStart=now;blinkDur=120+180*sleepy;nextBlink=now+(2400+Math.random()*3400)*(1-0.5*sleepy);}
      let bl=0;if(blinkStart>=0){const p=(now-blinkStart)/blinkDur;if(p>=1)blinkStart=-1;else bl=p<0.4?p/0.4:1-(p-0.4)/0.6;}
      // test: fordul, lebeg, ugrik
      const t=(now-t0)/1000,bob=Math.sin(t*1.6)*.035;let jy=0,sq=0;
      if(hopStart>=0){const ph=(now-hopStart)/380;if(ph>=hopN)hopStart=-1;else{const h=Math.abs(Math.sin(Math.PI*ph)),env=Math.min(1,ph/0.15,(hopN-ph)/0.15);jy=.75*h;sq=0.13*(1-h)*env;}}
      G.root.position.y=bob+jy;
      const hzT=pose==='gondolkodik'?-.12:pose==='integet'?-.08:pose==='mutat'?.05:0;headZ+=(hzT-headZ)*(1-Math.exp(-dt/220));
      G.body.rotation.y=tx*.42; G.body.rotation.x=ty*.22; G.body.rotation.z=headZ;
      G.body.scale.set((1+sq)*1.04,(1-sq)*.96,1+sq);
      G.shadow.scale.set(1.7*(1-G.root.position.y*.5),.3,1); G.shadow.material.opacity=clamp(1-G.root.position.y*1.2,.2,1);
      // arc: kifejezés (setExpr) vagy a kamerából jövő mimika (setFace)
      let mw,mo,mc,curl,mt=0,asym,ll;
      if(mirror){
        const sm=(MC.s0+MC.s1)/2,fr=(MC.f0+MC.f1)/2,jo=MC.j*(1-0.85*MC.pr);
        mc=clamp(.3+sm*.9-fr*1.1-MC.pk*.2,-1,1); mo=clamp(jo*1.25+MC.pk*.12,0,1);
        mw=clamp(.5+.24*sm-.28*MC.pk+.1*MC.pr-.1*jo*(1-sm),.22,.86); asym=clamp((MC.s1-MC.s0)*1.2+MC.sh*.6,-1,1);
        curl=clamp(.35+sm*.5,0,.9); mt=clamp((fr-.3)*2,0,1)*clamp(jo*3,0,1); ll=clamp(sm*.35,0,.4);
      }else{
        const sm=E.smile, surprise=clamp((E.open-1.1)/.3,0,1);
        mc=clamp(.45+.5*sm-.9*E.tilt*.6,-1,1)*(1-surprise); mo=clamp(sm*.45+surprise*.7,0,1);
        mw=.5+.16*sm-.2*surprise; curl=.5*(1-surprise); asym=.15; ll=sm*.35;
      }
      if(pose==='gondolkodik'){mc=-.28;mw=.26;mo=0;asym=.6;ll=0;}
      else if(pose==='integet'){mc=.9;mo=.5;mw=.66;ll=.25;}
      else if(pose==='mutat'){mc=.7;mo=.18;mw=.5;asym=.2;ll=.15;}
      const lu0=clamp((1-E.open)*.95,0,.9), lidTilt=E.tilt*.35+E.browTilt*.25;
      G.eyes.forEach((e,i)=>{
        const k=.72-ll*.4;
        if(Math.abs(k-e.k)>.002){G.shape(e.sc,k,0,0);e.k=k;}
        for(const c of e.caps)G.shape(c,k,.2+ty*.34,e.bx+tx*.4);
        const w=i===winkI?winkAmt(now):0, u=Math.max(lu0,bl,w);
        G.shape(e.up,k,-1.45+u*2.95,0,(i?-1:1)*lidTilt);
        e.gl.visible=u<.25;
      });
      G.brows.forEach((br,i)=>{
        const wl=(winkI>=0&&i!==winkI)?.03*winkAmt(now):0;
        const bA=pose==='gondolkodik'?(br.side<0?.07:-.07*.25):0;
        br.m.position.y=E.browY*.035+mBrow[i]*.05+wl+bA;
        br.m.rotation.z=br.side*(E.browTilt*.4+mBrowT[i]*.5);
      });
      const m={w:mw,o:mo,c:mc,curl,t:mt,asym};
      const sig=Object.values(m).map(v=>v.toFixed(3)).join();
      if(sig!==G.mPrev){G.drawMouth(m);G.mPrev=sig;}
      // kezek: lebegnek, vagy követik a kapott célt
      G.hands.forEach((h,i)=>{
        const side=i?1:-1;let wx=side*(1.35-0.22*E.squeeze)+tx*.18,wy=G.root.position.y-.22-E.squeeze*.12+Math.sin(t*1.9+i*1.7)*.05;
        if(handT[i]){wx=clamp(handT[i].x,-2.8,2.8);wy=-clamp(handT[i].y,-2.3,1.3);}
        let wz=.1,ws=1,hs=handT[i]?90:(i?190:150);const ry=G.root.position.y;
        if(pose==='gondolkodik'){
          if(i===0){const v=new T3.Vector3(-.24,-.64,.98).applyEuler(G.body.rotation);wx=v.x;wy=v.y+ry+Math.pow(Math.max(0,Math.sin(t*4.5)),6)*.035;wz=v.z;ws=.82;hs=120;}
          else{wx=1.02;wy=-.4+ry;wz=-.6;hs=160;}
        }else if(pose==='integet'&&i===1){wx=1.18+Math.sin(t*9)*.13;wy=.5+Math.abs(Math.cos(t*9))*.05+ry;wz=.3;hs=70;}
        else if(pose==='mutat'&&i===1){const pk=pph<2.1?Math.pow(Math.max(0,Math.sin(pph*2*Math.PI/1.05)),3)*.16:0;wx=1.22+pk;wy=-.02+ry;wz=.85+pk*.4;hs=110;}
        const k2=1-Math.exp(-dt/hs);h.position.x+=(wx-h.position.x)*k2;h.position.y+=(wy-h.position.y)*k2;h.position.z+=(wz-h.position.z)*k2;
        const sc=h.scale.x+(ws-h.scale.x)*k2;h.scale.set(sc,sc,sc);
      });
      G.R.render(G.scene,G.cam);
    }
    return {G,update,setExpr(x){T={...DEF,...(x||{})};const p=(x&&x.pose)||null;if(p!==pose){pose=p;poseSince=performance.now();}},setGlasses(on){gT=on?0.95:0;},
      setFace(f){if(!f){mirror=false;MT.brow=[0,0];MT.browT=[0,0];MT.m={s0:0,s1:0,f0:0,f1:0,j:0,pk:0,pr:0,sh:0};return;}mirror=true;MT.brow=f.brow;MT.browT=f.browT;MT.m=f.m;},
      setSpeed(ms){headT=ms;},blink(){if(blinkStart<0){blinkStart=performance.now();blinkDur=140;}},
      wink(i){winkI=i;winkStart=performance.now();},setHands(a,b){handT[0]=a;handT[1]=b;},jump(n=2){hopStart=performance.now();hopN=n;},R};
  }
  try{engine();Oko3D.DEF=DEF;window.Oko2D=window.Oko;window.Oko=Oko3D;}catch(err){console.warn('Oko 3D nem indult, marad a 2D:',err);}
})();


