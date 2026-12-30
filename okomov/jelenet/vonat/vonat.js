// Terepasztal 3D-váz: pálya, váltók, álló és szembejövő vonatok, alagút, falu, híd. Egység ~ 1 m (makettben 1:87).
const W=720,H=1280;const R=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});R.setSize(W,H);document.body.appendChild(R.domElement);R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
const S=new THREE.Scene();S.background=new THREE.Color(0x7db8ea);S.fog=new THREE.Fog(0xb9d8ee,120,420);const C=new THREE.PerspectiveCamera(70,W/H,.1,900);
let sd=7;const rnd=(a=0,b=1)=>{sd=(sd*16807)%2147483647;return a+(b-a)*sd/2147483647},ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
S.add(new THREE.HemisphereLight(0xcfe6ff,0x6b6a48,.60));const nap=new THREE.DirectionalLight(0xfff0d2,.95);nap.castShadow=true;nap.shadow.mapSize.set(2048,2048);Object.assign(nap.shadow.camera,{left:-55,right:55,top:55,bottom:-55,near:1,far:260});nap.shadow.bias=-.0008;S.add(nap,nap.target);
const M=(c,o={})=>new THREE.MeshLambertMaterial({color:c,...o}),mk={};const m=c=>mk[c]||(mk[c]=M(c));
// --- középvonal
const S0=-70,DS=.5,KP=[];{let x=0,z=0,th=0;const kap=s=>.0062*(ss(55,75,s)-ss(112,130,s))-.0060*(ss(128,142,s)-ss(196,214,s))+.0052*(ss(214,230,s)-ss(268,282,s))-.0030*(ss(300,320,s)-ss(400,420,s));
 for(let s=S0;s<=620;s+=DS){KP.push([x,z,th]);th+=kap(s)*DS;x+=Math.sin(th)*DS;z-=Math.cos(th)*DS}
 const i0=KP[Math.round(-S0/DS)].slice();for(const p of KP){p[0]-=i0[0];p[1]-=i0[1]}}
const kp=s=>{const u=(s-S0)/DS,i=Math.max(0,Math.min(KP.length-2,Math.floor(u))),f=u-i,a=KP[i],b=KP[i+1];return [a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,a[2]+(b[2]-a[2])*f]};
const P=(s,o,y=0)=>{const [x,z,t]=kp(s);return new THREE.Vector3(x+Math.cos(t)*o,y,z+Math.sin(t)*o)};
const T1=[168,190],T2=[374,470],HID=[278,356];
// --- terep
const zaj=(a,b)=>Math.sin(a*.071+b*.043)*.5+Math.sin(a*.031-b*.083+2)*.35+Math.sin(a*.13+b*.11+1)*.15;
const talaj=(s,o)=>{const c=o-2.5,a=Math.abs(c);let bal=s<130?26:17,h=ss(bal,95,a)*(13+9*zaj(s,o))+ss(9,30,a)*.35*zaj(s*3,o*3);
 const al=(x,y)=>ss(x-34,x-1,s)*(1-ss(y+1,y+22,s));const k=al(...T1),k2=ss(T2[0]-14,T2[0]-1,s);h+=(k+k2)*ss(8,26,a)*11;
 if((s>=T1[0]&&s<=T1[1])||s>=T2[0])h=Math.max(h,12.5+1.5*zaj(s,o));
 const v=ss(HID[0]-1,HID[0]+7,s)*(1-ss(HID[1]-7,HID[1]+1,s));h=h*(1-v)-12*v;return h};
{const sr=[];for(let s=S0;s<=470;s+=2)sr.push(s);for(const x of[T1[0],T1[1],T2[0]])sr.push(x-.05,x,x+.05);sr.sort((a,b)=>a-b);const or=[];for(let o=-125;o<=130;o+=(Math.abs(o-2.5)<32?1.25:5))or.push(o);
 const v=[],c=[],ix=[],n=or.length,kc=new THREE.Color();sr.forEach((s,i)=>or.forEach((o,j)=>{const h=talaj(s,o),p=P(s,o,h-.42);v.push(p.x,p.y,p.z);const q=zaj(s*2.3,o*2.9)*.5+.5+rnd(-.12,.12);kc.setRGB(.30+.13*q,.42+.10*q,.14+.05*q);if(h<-9)kc.setRGB(.55,.50,.36);if(s<100&&o>-2&&o<19)kc.setRGB(.50,.46,.40);c.push(kc.r,kc.g,kc.b);
  if(i&&j){const ug=sr[i]-sr[i-1]<.06&&Math.abs(o-2.5)<7.5;if(!ug){const a=(i-1)*n+j-1,b=a+1,d=i*n+j-1,e=d+1;ix.push(a,b,d,b,e,d)}}}));
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();const t=new THREE.Mesh(g,new THREE.MeshLambertMaterial({vertexColors:true,side:2}));t.receiveShadow=true;S.add(t);
 const w=new THREE.Mesh(new THREE.PlaneGeometry(420,170),new THREE.MeshPhongMaterial({color:0x2f7fa6,shininess:90,specular:0xffffff}));w.rotation.x=-Math.PI/2;const p=P(317,0,-11.3);w.position.copy(p);w.rotation.z=-kp(317)[2];S.add(w)}
// --- szalag egy vonal mentén
const szalag=(f,s0,s1,o0,o1,y,mat,st=1)=>{const v=[],ix=[];let n=0;for(let s=s0;s<=s1+1e-6;s+=st){const a=P(s,f(s)+o0,y),b=P(s,f(s)+o1,y);v.push(a.x,a.y,a.z,b.x,b.y,b.z);if(n)ix.push(n-2,n-1,n,n-1,n+1,n);n+=2}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();const q=new THREE.Mesh(g,mat);q.receiveShadow=true;S.add(q);return q};
const D2=c=>new THREE.MeshLambertMaterial({color:c,side:2});const kav=D2(0x8b8378),sinT=D2(0xd9dde0),sinO=D2(0x5a3a28),TF=[];const alj=[];
const vagany=(f,s0,s1)=>{TF.push([f,s0,s1]);szalag(f,s0,s1,-1.9,1.9,-.20,kav);for(const g of[-.72,.72]){szalag(f,s0,s1,g-.05,g+.05,.02,sinT);
  for(const e of[-.055,.055]){const v=[],ix=[];let n=0;for(let s=s0;s<=s1+1e-6;s+=1){const a=P(s,f(s)+g+e,.02),b=P(s,f(s)+g+e,-.18);v.push(a.x,a.y,a.z,b.x,b.y,b.z);if(n)ix.push(n-2,n-1,n,n-1,n+1,n);n+=2}const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(v,3));q.setIndex(ix);q.computeVertexNormals();S.add(new THREE.Mesh(q,sinO))}}
  for(let s=s0;s<s1;s+=.72)alj.push([s,f(s)])};
const k=c=>s=>c,vt=(a,b,s0,s1)=>s=>a+(b-a)*ss(s0,s1,s);
const EN=vt(0,5,38,62);                                   // a mi mozdonyunk vonala
vagany(EN,-60,470);vagany(k(0),36,470);vagany(k(5),-60,40);vagany(vt(10,5,74,100),-60,99);vagany(vt(15,10,56,80),-60,79);
vagany(vt(5,10,64,86),63,118);vagany(vt(0,-5.5,60,80),59,108);vagany(vt(-5.5,-11,80,98),79,112);     // jobb és bal tárolóvágányok
vagany(s=>10+26*ss(238,300,s)**1.3,190,272);vagany(vt(5,10,186,200),187,192);
{const g=new THREE.BoxGeometry(2.5,.16,.26),I=new THREE.InstancedMesh(g,m(0x4b3524),alj.length),d=new THREE.Object3D();alj.forEach(([s,o],i)=>{d.position.copy(P(s,o,-.12));d.rotation.y=-kp(s)[2];d.updateMatrix();I.setMatrixAt(i,d.matrix)});I.receiveShadow=true;S.add(I)}
// --- segédek
const tarto=(s,o,y=0,rot=0)=>{const g=new THREE.Group();g.position.copy(P(s,o,y));g.rotation.y=-kp(s)[2]+rot;S.add(g);return g};
const box=(g,w,h,d,x,y,z,c)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),typeof c=='number'?m(c):c);q.position.set(x,y,z);q.castShadow=q.receiveShadow=true;g.add(q);return q};
const cyl=(g,r0,r1,h,x,y,z,c,ax='y',n=20)=>{const q=new THREE.Mesh(new THREE.CylinderGeometry(r1,r0,h,n),typeof c=='number'?m(c):c);q.position.set(x,y,z);if(ax=='z')q.rotation.x=Math.PI/2;if(ax=='x')q.rotation.z=Math.PI/2;q.castShadow=q.receiveShadow=true;g.add(q);return q};
const teto=(g,w,d,h,x,y,z,c,tx=.6)=>{const s=new THREE.Shape();s.moveTo(-w/2-tx,0);s.lineTo(w/2+tx,0);s.lineTo(0,h);const q=new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:d+1.2,bevelEnabled:false}),m(c));q.position.set(x,y,z-d/2-.6);q.castShadow=q.receiveShadow=true;g.add(q)};
const haz=(s,o,rot,w,h,d,fal,tc,y)=>{const g=tarto(s,o,y===undefined?talaj(s,o)-.5:y,rot);box(g,w,h,d,0,h/2,0,fal);teto(g,w,d,w*.48,0,h,0,tc);for(let e=0;e<Math.floor(h/3);e++)for(const sx of[-1,1])for(let z=-d/2+1.6;z<d/2-1;z+=2.6){box(g,.1,1.5,1.0,sx*(w/2+.02),1.9+e*3,z,0x35566e);box(g,.14,1.6,.4,sx*(w/2+.02),1.9+e*3,z+.75,0x2f6b45)}for(let e=0;e<Math.floor(h/3);e++)for(const sz of[-1,1])for(const x of[-w/4,w/4])box(g,1.0,1.5,.1,x,1.9+e*3,sz*(d/2+.02),0x35566e);box(g,.9,2.2,.9,w*.22,h+w*.36,d*.2,0x8a4a35);return g};
const SZ=[0xc62f2f,0x2f5fb5,0xe0b23a,0x3b8a4c,0xe8e2d2,0x7a4a9a,0xd9702c];
const ember=(s,o,y,rot=0,i=0)=>{const g=tarto(s,o,y,rot);cyl(g,.26,.2,.85,0,.42,0,[0x39414d,0x5b4632,0x8b8b85][i%3],'y',8);cyl(g,.25,.22,.75,0,1.2,0,SZ[i%7],'y',8);const f=new THREE.Mesh(new THREE.SphereGeometry(.17,10,8),m(0xe9b892));f.position.y=1.75;g.add(f);if(i%2)cyl(g,.2,.17,.12,0,1.9,0,0x3a2a20,'y',10);if(i%5==2)box(g,.3,.45,.6,.5,.25,0,0x6e4426);cyl(g,.45,.45,.06,0,.03,0,0x6f8a3a,'y',12)};
const lampa=(s,o,y)=>{const g=tarto(s,o,y);cyl(g,.09,.05,4,0,2,0,0x1f3a34);cyl(g,.16,.3,.5,0,4.2,0,0xfff2c4);cyl(g,.34,.05,.25,0,4.55,0,0x1f3a34)};
const jelzo=(s,o,fel)=>{const g=tarto(s,o);for(let i=0;i<6;i++)box(g,.24,1.1,.24,0,.55+i*1.1,0,i%2?0xe9e9e4:0xc92a22);const a=box(g,2.0,.34,.08,1.0,6.5,.2,0xc92a22);box(a,.0,0,0,0,0,0,0xffffff);a.rotation.z=fel?.7:0;a.position.y+=fel?.6:0;const q=cyl(g,.36,.36,.1,fel?1.7:2.1,fel?7.9:6.5,.2,0xc92a22,'z');cyl(g,.2,.2,.12,q.position.x,q.position.y,.22,0xffffff,'z')};
const auto=(s,o,rot,c,y=0)=>{const g=tarto(s,o,y,rot);box(g,1.7,.7,4,0,.65,0,c);box(g,1.45,.6,2,0,1.3,.2,0xcfe0ea);box(g,1.5,.1,1.9,0,1.62,.2,c);for(const x of[-.8,.8])for(const z of[-1.2,1.2])cyl(g,.36,.36,.25,x,.36,z,0x1b1b1b,'x',12)};
// --- járművek (a -z irány az eleje)
const kerek=(g,zs,r=.45,c=0x262626)=>{for(const z of zs)for(const x of[-.75,.75])cyl(g,r,r,.14,x,r,z,c,'x',16)};
const V={teher:(c)=>{const g=new THREE.Group();box(g,2.7,.25,9,0,1.05,0,0x2b2b2b);box(g,2.8,2.5,8.8,0,2.4,0,c);cyl(g,1.75,1.75,8.9,0,2.72,0,0x5c5c58,'z',28).scale.set(.82,1,.62);box(g,2.86,2.1,1.7,0,2.3,0,0x4b3222);kerek(g,[-3,-2,2,3]);return g},
 nyitott:(c,r)=>{const g=new THREE.Group();box(g,2.7,.25,9,0,1.05,0,0x2b2b2b);box(g,2.8,1.5,8.8,0,1.9,0,c);const q=new THREE.Mesh(new THREE.DodecahedronGeometry(1.2,1),m(r));q.scale.set(1.05,.55,3.3);q.position.y=2.6;q.castShadow=true;g.add(q);kerek(g,[-3,-2,2,3]);return g},
 tart:(c)=>{const g=new THREE.Group();box(g,2.4,.25,9,0,1.05,0,0x2b2b2b);cyl(g,1.35,1.35,8.4,0,2.5,0,c,'z',28);cyl(g,.45,.45,.5,0,4,0,0x3a3a3a);kerek(g,[-3,-2,2,3]);return g},
 szem:(c,b)=>{const g=new THREE.Group();box(g,2.8,2.6,16,0,2.3,0,c);box(g,2.84,.85,15,0,2.75,0,0x24394a);for(let z=-7;z<=7;z+=1.75)box(g,2.88,.95,.3,0,2.75,z,c);box(g,2.86,.2,16,0,1.9,0,b);cyl(g,1.55,1.55,16.1,0,3.25,0,0x6a6d70,'z',28).scale.set(.92,1,.58);kerek(g,[-6,-5,5,6]);return g},
 goz:(c=0x1b1c1e)=>{const g=new THREE.Group();cyl(g,.95,.95,6.5,0,2.6,-2,c,'z',28);cyl(g,1.0,1.0,.3,0,2.6,-5.3,0x2b2c2e,'z',28);cyl(g,.35,.45,1.3,0,4.05,-4.5,c);cyl(g,.42,.36,.7,0,3.8,-1.6,c);box(g,2.6,2.7,2.4,0,3.1,2.5,c);box(g,3,.2,3,0,4.5,2.6,0x303234);box(g,2.6,.3,9.5,0,1.3,-1,0xa81f1c);box(g,2.6,.4,.3,0,1.2,-5.8,0xa81f1c);for(const x of[-.9,.9])cyl(g,.25,.25,.5,x,1.25,-6.1,0x333333,'z');cyl(g,.22,.22,.2,0,3.7,-5.4,0xfff6cf,'z');for(const x of[-.85,.85])cyl(g,.2,.2,.2,x,1.75,-5.95,0xfff6cf,'z');for(const z of[-3,-1.2,.6])for(const x of[-.8,.8])cyl(g,.8,.8,.16,x,.8,z,0xb3231f,'x',20);box(g,2.6,1.9,4.6,0,2.3,6.3,c);kerek(g,[5,7.5],.5);return g},
 sin:()=>{const g=new THREE.Group();box(g,2.8,1.5,12,0,1.55,0,0xb3231f);box(g,2.7,1.0,11.9,0,2.8,0,0x243a4a);for(let z=-5.9;z<=5.9;z+=1.47)box(g,2.78,1.0,.2,0,2.8,z,0xb3231f);box(g,2.8,.35,12,0,3.4,0,0xe5dcc0);cyl(g,1.5,1.5,12,0,3.4,0,0xb8b3a2,'z',24).scale.set(.93,1,.4);kerek(g,[-4,4],.5);for(const x of[-.9,.9])cyl(g,.18,.18,.1,x,1.5,-6.05,0xfff6cf,'z');return g}};
const rak=(g,s,f,h=0,ell=false)=>{const a=P(s+3,f(s+3)),b=P(s-3,f(s-3));g.position.copy(P(s,f(s),h));g.rotation.y=Math.atan2(b.x-a.x,b.z-a.z)+(ell?Math.PI:0)};
const allo=(l,s,f,ell)=>l.forEach(([g,h])=>{S.add(g);rak(g,s,f,0,ell);s+=h});
const SK=[0x7a3b26,0x8a4a30,0x54606a,0x6b3a2a,0x86603a,0x3f5b45];
allo([...Array(9)].map((_,i)=>[i%4==1?V.nyitott(0x5f3b2a,0x2b2a2a):i%4==3?V.nyitott(0x4b5862,0xc9a35c):V.teher(SK[i%6]),10]),-28,vt(10,5,74,100));
allo([...Array(7)].map((_,i)=>[V.tart([0xd9d9d2,0x2f5fb5,0xc9452c,0xd9d9d2,0xe0b23a][i%5]),10]),-20,vt(15,10,56,80));
allo([[V.goz(0x23402f),13]],98,vt(0,-5.5,60,80));allo([[V.sin(),13]],106,vt(-5.5,-11,80,98));allo([[V.teher(0x3f5b45),10],[V.nyitott(0x7a3b26,0x8f7c5a),10]],100,vt(5,10,64,86));
// szembejövő gyors
const gyors=[[V.goz(),0],[V.szem(0x8e1f24,0xe8d9a8),18.5],[V.szem(0x8e1f24,0xe8d9a8),35.3],[V.szem(0x8e1f24,0xe8d9a8),52.1]];gyors.forEach(a=>S.add(a[0]));
const busz=[[V.sin(),0]];busz.forEach(a=>S.add(a[0]));
// alsó vonal a híd alatt: keresztben
const AS=313,al0=P(AS,0,0),alT=kp(AS)[2]+Math.PI/2-.45,alp=(u,y)=>new THREE.Vector3(al0.x+Math.sin(alT)*u,y,al0.z-Math.cos(alT)*u);
{const g=new THREE.Group();g.position.copy(alp(0,0));g.rotation.y=-alT;S.add(g);const t=new THREE.Mesh(new THREE.BoxGeometry(7,3.2,360),m(0x8f8a6c));t.position.y=-10.6;t.receiveShadow=true;g.add(t);for(const x of[-.72,.72])box(g,.12,.18,360,x,-8.85,0,0xd9dde0);const I=new THREE.InstancedMesh(new THREE.BoxGeometry(2.5,.12,.26),m(0x4b3524),500),d=new THREE.Object3D();for(let i=0;i<500;i++){d.position.set(0,-8.96,-180+i*.72);d.updateMatrix();I.setMatrixAt(i,d.matrix)}g.add(I)}
const alv=[[V.goz(0x1d3a5c),0],...[...Array(6)].map((_,i)=>[i%2?V.nyitott(0x86603a,0xc9a35c):V.teher(SK[i]),12.5+i*10])];alv.forEach(a=>S.add(a[0]));
// --- állomás
{szalag(k(0),-60,52,-9.5,-2.3,.55,D2(0xb9ae9b));for(const o of[-2.3])for(let s=-60;s<52;s+=2){const g=tarto(s+1,o,.05);box(g,.3,1.0,2.02,0,0,0,0x9b9080)}szalag(k(0),-60,52,-2.9,-2.6,.57,D2(0xf0ead6));
 haz(-2,-15,0,9,7.5,24,0xe2c27e,0xb8502f,.3);haz(20,-14.5,0,7.5,4,13,0xe2c27e,0xb8502f,.3);const g=tarto(6,-8,.55);box(g,3.6,.2,40,1.2,4,0,0x6b4a35);for(let z=-18;z<=18;z+=6)cyl(g,.12,.12,4,2.6,2,z,0x2f4a42);
 [[8,-4,.3],[11,-5.5,2],[12.2,-5.2,-1.2],[16,-3.7,1.57],[20,-6,.8],[22.5,-4.2,1.6],[27,-3.8,1.2],[28,-4.6,-1.4],[33,-5.6,.4],[36,-3.9,1.6],[41,-4.8,2.6],[45,-4,1.2]].forEach(([s,o,r],i)=>ember(s,o,.55,r,i));for(const s of[10,24,38,50])lampa(s,-7,.55);
 for(const s of[14,30]){const q=tarto(s,-7.6,.55);box(q,.6,.12,2.4,0,.5,0,0x7a4a2a);box(q,.1,.7,2.4,-.35,.9,0,0x7a4a2a);box(q,.5,.5,.2,0,.25,.9,0x333333);box(q,.5,.5,.2,0,.25,-.9,0x333333)}
 const v=tarto(60,-13,0);for(const x of[-1.6,1.6])for(const z of[-1.6,1.6])box(v,.35,8,.35,x,4,z,0x5b3a26);for(const y of[2.5,5.5])for(const z of[-1.6,1.6])box(v,3.4,.25,.2,0,y,z,0x5b3a26);cyl(v,2.7,2.7,3.6,0,9.8,0,0x515a60);cyl(v,2.95,.15,1.2,0,12.1,0,0x3d4448);
 const h=haz(94,-20,0,13,6,20,0x9a5a42,0x4b4b50,0);box(h,3.6,4.6,.3,-3,2.3,10.1,0x2a1f1a);box(h,3.6,4.6,.3,3,2.3,10.1,0x2a1f1a);                              // fűtőház
 haz(66,20.5,.1,6,8.5,7,0xd8cdb4,0x8a3b2a,0);jelzo(56,-2.6,1);jelzo(70,13.2,1);jelzo(118,8.4,1);
 for(const s of[40,60,66,76,86])for(const o of[2.6]){const q=tarto(s,s>62?7.6:2.4);box(q,.35,.7,.35,0,.2,0,0xe8e2d2);box(q,.1,.9,.1,.1,.8,0,0x222222)}
 const b=tarto(83,2.5);for(const x of[-13,13.5])box(b,.6,11.4,.6,x,5.7,0,0x4a5a60);box(b,27,.4,.4,.2,11.4,0,0x4a5a60);box(b,27,.4,.4,.2,10.4,0,0x4a5a60);for(const x of[-2.5,2.5,7.5]){box(b,.9,1.8,.3,x,9.6,.3,0x15181a);cyl(b,.24,.24,.1,x,10.05,.5,x==2.5?0x38d26a:0xe03a2c,'z')}}      // jelzőhíd
// --- alagútkapuk
const kapu=(s,irany)=>{const g=tarto(s,2.5,0,irany<0?Math.PI:0),h=new THREE.Shape();h.moveTo(-10,-1);h.lineTo(10,-1);h.lineTo(10,12);h.lineTo(8,13.6);h.lineTo(-8,13.6);h.lineTo(-10,12);const l=new THREE.Path();l.moveTo(-5.6,-1);l.lineTo(-5.6,4);l.absarc(0,4,5.6,Math.PI,0,true);l.lineTo(5.6,-1);h.holes.push(l);const q=new THREE.Mesh(new THREE.ExtrudeGeometry(h,{depth:1.2,bevelEnabled:false}),m(0xa3988a));q.receiveShadow=true;g.add(q);for(let a=0;a<=14;a++){const t=Math.PI*a/14;const b=box(g,.75,1.1,.4,-Math.cos(t)*6.05,4+Math.sin(t)*6.05,1.3,a%2?0xc4b9a8:0xb2a694);b.rotation.z=-t+Math.PI/2+Math.PI/2}box(g,21,.7,1.8,0,13.6,.6,0xc4b9a8)};
kapu(T1[0],1);kapu(T1[1],-1);kapu(T2[0],1);
for(const [a,b] of[T1,T2]){const v=[],ix=[];let r=0;const n=16;for(let s=a;s<=b+.01;s+=1){for(let j=0;j<=n;j++){const t=Math.PI*j/n,p=P(s,2.5-Math.cos(t)*5.7,j==0||j==n?-.5:4+Math.sin(t)*5.7);v.push(p.x,p.y,p.z);if(r&&j){const e=(r-1)*(n+1)+j,f=r*(n+1)+j;ix.push(e-1,e,f-1,e,f,f-1)}}r++}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setIndex(ix);S.add(new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0x0d0a09,side:2})));szalag(k(2.5),a-3,b+(b<300?3:0),-7.8,7.8,-.32,D2(0x6f6a50));const q=tarto((a+Math.min(b,a+26))/2,2.5,0),f=new THREE.Mesh(new THREE.PlaneGeometry(14,24),new THREE.MeshBasicMaterial({color:0x070505,side:2,fog:false}));f.position.y=2;q.add(f)}
// --- falu
[[203,-11.5,.1,8,6.5,10,0xe9dcc0,0xb8502f],[217,-12.5,-.1,9,7,11,0xd9a76c,0x8a3b2a],[231,-11.8,.05,8,6.5,9,0xc9d3c0,0xb8502f],[203,19.5,.1,9,7,12,0xefe6d4,0x9a4530],[216,20,-.15,8,6.5,10,0xd98f6c,0x7a3426],[230,21,.1,9,7.5,10,0xe9dcc0,0xb8502f],[256,-11.5,0,8,6.5,10,0xe2c27e,0x8a3b2a],[205,-36,.3,9,7,11,0xe9dcc0,0xb8502f],[222,-38,-.2,9,7,11,0xd98f6c,0x8a3b2a],[238,-34,.2,8,6.5,10,0xefe6d4,0xb8502f],[214,42,.3,9,7,11,0xe9dcc0,0x9a4530],[232,44,-.2,9,7,11,0xd9a76c,0xb8502f],[262,45,.2,9,7,11,0xefe6d4,0xb8502f]].forEach(a=>haz(...a));
{const g=tarto(270,-23,talaj(270,-23)-.6);box(g,8,8,15,0,4,3,0xf1ead9);teto(g,8,15,6,0,8,3,0x6b3a30);box(g,4.6,17,4.6,0,8.5,-6,0xf1ead9);const c=new THREE.Mesh(new THREE.ConeGeometry(3.6,13,4),m(0x3e4a50));c.position.set(0,23.5,-6);c.rotation.y=Math.PI/4;c.castShadow=true;g.add(c);cyl(g,1.2,1.2,.2,0,13.5,-3.6,0xfaf6e6,'z');cyl(g,1.2,1.2,.2,0,13.5,-8.4,0xfaf6e6,'z')}
{const s=246;const g=tarto(s,2.5);box(g,70,.12,6.5,0,-.06,0,0x55534f);for(const [x,e] of[[-5.2,1],[17.5,-1]])for(const z of[-3.8,3.8]){box(g,.4,1.3,.4,x,.6,z,0xe9e9e4);for(let i=0;i<8;i++)box(g,1.05,.22,.18,x+e*(.6+i*1.05),1.25,z,i%2?0xe9e9e4:0xc92a22)}
 auto(s-1.5,-7.5,-Math.PI/2,0x2f5fb5,.05);auto(s-1.5,-13,-Math.PI/2,0xe0b23a,.05);auto(s-1.5,-18.5,-Math.PI/2,0xc62f2f,.05);auto(s+1.5,24.5,Math.PI/2,0x3b8a4c,.05);auto(s+1.5,30,Math.PI/2,0xe8e2d2,.05);ember(s-4.5,-6.5,0,1.5,2);ember(s-5,-7.6,0,1.5,4);ember(s-4.4,-8.6,0,1.2,1);ember(s+4.4,22,0,-1.5,3)}
for(const [s,o] of[[209,-6],[210.2,-6.6],[223,-6.2],[238,-6.4],[236,14.8],[222,15],[221,16],[258,-9]])ember(s,o,0,rnd(0,6),Math.floor(rnd(0,9)));jelzo(240,8,1);jelzo(192,-2.6,1);for(const s of[210,224,238])lampa(s,-4.6,0);
// --- híd
{const f=k(2.5);szalag(f,HID[0]-3,HID[1]+3,-5.4,5.4,-.45,D2(0x8a7f70));for(const e of[-5.4,5.4])for(let s=HID[0]-3;s<HID[1]+3;s+=2){const g=tarto(s+1,2.5+e);box(g,.5,1.0,2.04,0,-.5,0,0x9d9282);box(g,.08,.08,2.04,0,1.0,0,0x8e1f24);box(g,.08,.08,2.04,0,.5,0,0x8e1f24);box(g,.12,1.1,.12,0,.5,0,0x8e1f24)}
 for(let s=HID[0]+2;s<=HID[1];s+=12.1){const g=tarto(s,2.5);box(g,10,12,2.6,0,-6.9,0,0xa59a88)}}
for(const [s,o,r] of[[292,-26,.4],[300,34,-.7],[330,-40,1.2]]){const g=tarto(s,o,-11.2,r);box(g,1.8,.7,5,0,.2,0,0xc62f2f);box(g,1.4,.3,4.2,0,.5,0,0xe8d9b8);cyl(g,.08,.05,7,0,3.6,0,0x6b4a35);const q=new THREE.Shape();q.moveTo(0,0);q.lineTo(2.6,0);q.lineTo(0,5.5);const w=new THREE.Mesh(new THREE.ShapeGeometry(q),D2(0xfaf6e6));w.rotation.y=Math.PI/2;w.position.y=1.4;g.add(w)}
// --- növényzet, póznák
const szabad=(s,o)=>{if(s>HID[0]-6&&s<HID[1]+6)return Math.abs(o)>48;if(s<115)return o<-27||o>25;if(Math.abs(s-246)<5)return Math.abs(o)>42;const a=Math.abs(o-2.5);if(s>186&&s<280)return (o<-24||o>31)&&zaj(s*4,o*4)>-.25;return a>12.5};
{const F=[],L=[];for(let i=0;i<5200;i++){const s=rnd(-40,460),o=rnd(-110,115);if(!szabad(s,o)||(s>164&&s<191&&Math.abs(o-2.5)<11))continue;(rnd()<.66?F:L).push([s,o,rnd(.7,1.35)])}
 for(const [s,o,z] of[[64,-19,1.4],[70,-24,1.1],[104,-26,1.2],[122,-9,1],[126,-13,1.2],[134,-9.5,1.1],[140,16,1.1],[146,-10,1],[150,15.5,1.3],[203,14.5,.8],[210,-10,.6],[262,-12,.8],[270,14,.9]])(z>1?F:L).push([s,o,z]);
 const d=new THREE.Object3D(),kc=new THREE.Color();const inst=(g,c,l,y,sc,sz)=>{const I=new THREE.InstancedMesh(g,M(0xffffff),l.length);l.forEach(([s,o,z],i)=>{d.position.copy(P(s,o,talaj(s,o)-.5+y*z));d.scale.set(sc[0]*z,sc[1]*z,sc[0]*z);d.rotation.set(0,i,0);d.updateMatrix();I.setMatrixAt(i,d.matrix);kc.setHex(c).offsetHSL(((i*37)%10-5)*.006,0,((i*53)%10-5)*.008);I.setColorAt(i,kc)});I.castShadow=true;S.add(I)};
 const kup=new THREE.ConeGeometry(1,1,9),gol=new THREE.DodecahedronGeometry(1,1),tr=new THREE.CylinderGeometry(.18,.25,1,6);inst(tr,0x5b3f2a,F,.8,[1,2]);inst(kup,0x2f5a2c,F,3.2,[2.3,4]);inst(kup,0x356632,F,5.4,[1.8,3.6]);inst(kup,0x3d7038,F,7.4,[1.2,3]);inst(tr,0x5b3f2a,L,1.3,[1.3,3]);inst(gol,0x5f8f36,L,4.2,[2.4,2.2]);inst(gol,0x76a344,L,5.4,[1.6,1.5]);
 const B=[];for(let i=0;i<900;i++){const s=rnd(100,278),a=rnd(9,26)*(rnd()<.5?-1:1);if((s>160&&s<190)||Math.abs(s-246)<6||(a>0&&s>186))continue;B.push([s,2.5+a,rnd(.2,.55)])}inst(gol,0x6b8f38,B,.9,[1.2,1])}
for(let s=104;s<280;s+=17){if(s>164&&s<190||Math.abs(s-246)<4)continue;const g=tarto(s,s<190?-6.6:-5.2);cyl(g,.13,.1,7.5,0,3.75,0,0x5b4630,'y',8);for(const y of[6.4,7])box(g,1.8,.12,.12,0,y,0,0x5b4630);for(const x of[-.8,0,.8])cyl(g,.07,.07,.2,x,7.15,0,0xe9e9e4,'y',6)}
// felhők (festett háttér)
{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,4,64,64,62);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(.5,'rgba(255,255,255,.5)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128);var PT=new THREE.CanvasTexture(c)}
const felho=new THREE.Group();S.add(felho);for(let i=0;i<16;i++){const a=rnd(-1.6,1.6),h=rnd(150,330);for(let j=0;j<6;j++){const q=new THREE.Sprite(new THREE.SpriteMaterial({map:PT,opacity:.75,fog:false,depthWrite:false}));q.position.set(Math.sin(a)*650+rnd(-60,60),h+rnd(-12,12),-Math.cos(a)*650);q.scale.set(rnd(90,150),rnd(40,60),1);felho.add(q)}}
// --- a mi mozdonyunk
const mi=new THREE.Group();S.add(mi);{const f=new THREE.MeshPhongMaterial({color:0x17181a,shininess:30,specular:0x3a3f46}),pi=0xa81f1c;cyl(mi,1.0,1.0,7.6,0,2.55,-3.8,f,'z',40);for(const z of[-1.5,-3.9,-6.2])cyl(mi,1.03,1.03,.12,0,2.55,z,0x2b2c2f,'z',40);cyl(mi,.98,.6,.35,0,2.55,-7.75,f,'z',40);
 cyl(mi,.38,.46,1.15,0,3.95,-6.7,f,'y',32);const p=new THREE.Mesh(new THREE.TorusGeometry(.48,.07,12,32),f);p.rotation.x=Math.PI/2;p.position.set(0,4.5,-6.7);mi.add(p);const dm=new THREE.Mesh(new THREE.SphereGeometry(.55,28,16),f);dm.scale.y=.75;dm.position.set(0,3.55,-3.1);mi.add(dm);cyl(mi,.09,.09,.45,.32,3.75,-4.6,0xc9a24a);cyl(mi,.09,.09,.45,-.32,3.75,-4.6,0xc9a24a);
 for(const x of[-1.35,1.35]){box(mi,.75,.1,7.6,x,1.95,-3.8,0x222325);box(mi,.08,.16,7.7,x*1.27,1.95,-3.8,pi);const r=cyl(mi,.035,.035,6.6,x*.86,3.05,-3.9,0xb9bdc0,'z',8);for(const z of[-7.4])box(mi,.07,.9,.07,x*1.2,2.4,z,pi)}box(mi,3.1,.45,.3,0,1.35,-8.1,pi);for(const x of[-1.0,1.0]){cyl(mi,.3,.3,.4,x,1.4,-8.45,0x333333,'z');cyl(mi,.2,.2,.3,x*1.05,2.2,-7.9,0x2a2a2a,'z')}}
const PF=[];for(let i=0;i<34;i++){const q=new THREE.Sprite(new THREE.SpriteMaterial({map:PT,color:0xf2f2f2,transparent:true,depthWrite:false,fog:false}));S.add(q);PF.push(q)}
const PF2=[];for(let i=0;i<20;i++){const q=new THREE.Sprite(new THREE.SpriteMaterial({map:PT,color:0xe6e6e6,transparent:true,depthWrite:false}));S.add(q);PF2.push(q)}
// --- idő
const ut=t=>t<3?4.5*t+(17-4.5)/6*t*t:4.5*3+(17-4.5)/6*9+17*(t-3);
const EX=t=>ut(9.0)+19*(9.0-t);
window.VEG=24;window.kep=t=>{const s=ut(t),a=P(s-1,EN(s-1)),b=P(s-9,EN(s-9)),q=(x)=>P(x,EN(x));
 const e=q(s+7),h=q(s);mi.position.copy(h);mi.rotation.y=Math.atan2(h.x-e.x,h.z-e.z);
 const rz=.05*Math.sin(t*9.1)*.35;mi.rotation.z=rz*.12;mi.updateMatrixWorld();
 const c=new THREE.Vector3(.0,6.15+.012*Math.sin(t*11),1.6);mi.localToWorld(c);C.position.copy(c);const la=q(s+26),l2=new THREE.Vector3(0,1.7,-22);mi.localToWorld(l2);l2.lerp(new THREE.Vector3(la.x,1.7,la.z),.35);C.lookAt(l2);C.rotateZ(rz*.05);
 gyors.forEach(([g,d])=>{const x=EX(t)+d;rak(g,x,k(0),0,true);g.visible=x>90&&x<(t<11.7?179:300)});busz.forEach(([g])=>{const x=212+7.5*(t-13),f=s=>10+26*ss(238,300,s)**1.3;rak(g,x,f);g.visible=t>11});
 alv.forEach(([g,d])=>{const u=20+13*(t-17.7)-d;g.position.copy(alp(u,-8.75));g.rotation.y=-alT;g.visible=t>13});
 const alag=(s>T1[0]-8&&s<T1[1]-6)||s>T2[0]-8;PF.forEach((p,i)=>{const n=PF.length,el=((t*1.0+i/n*1.7)%1.7),v=mi.localToWorld(new THREE.Vector3(.0,4.55,-6.7));const s2=s-el*.0;const y=4.5+el*4.6-.5*el*el,z=-6.7+el*2.6;const w=mi.localToWorld(new THREE.Vector3(.55*el+.35*Math.sin(i*2.4)*el,y+.3*Math.cos(i*1.7)*el,z));p.position.copy(w);const r=.7+2.3*el;p.scale.set(r,r,1);p.material.opacity=(alag?.25:.55)*Math.min(1,el*6)*(1-el/1.7)});
 const g0=gyors[0][0];PF2.forEach((p,i)=>{const el=((t+i/20*1.4)%1.4);const v=g0.localToWorld(new THREE.Vector3(.3*Math.sin(i*3)*el,4.7+el*4,-4.5+el*9));p.position.copy(v);const r=.9+3.5*el;p.scale.set(r,r,1);p.material.opacity=g0.visible&&EX(t)<166?.6*Math.min(1,el*6)*(1-el/1.4):0});
 const n=q(s+22);nap.target.position.copy(n);nap.position.copy(n).add(new THREE.Vector3(-55,95,45));felho.position.set(C.position.x,0,C.position.z);
 R.render(S,C);return R.domElement.toDataURL('image/jpeg',.93)};
