// Kezes Oko: a gömbkézből sima átmenettel kinövő ujjak (mutató, középső, kisujj, hüvelyk)
const POZ={
 nyitott:{f:[[[-.13,.16,0],[-.2,.36,.03],[-.25,.5,.07]],[[.02,.2,0],[.03,.42,.03],[.03,.58,.07]],[[.16,.14,0],[.25,.31,.03],[.31,.43,.07]]],t:[[-.16,-.06,.06],[-.35,.02,.12],[-.45,.13,.15]]},
 csettint:{f:[[[.02,.18,-.12],[.0,.45,-.13],[-.08,.62,-.12]],[[-.02,.18,.03],[-.12,.42,.05],[-.33,.4,.07]],[[.06,.12,.17],[.0,.27,.25],[-.14,.2,.29]]],t:[[-.14,-.06,.08],[-.37,.05,.12],[-.4,.24,.1]]},
 csettintett:{f:[[[.02,.18,-.12],[.02,.45,-.13],[-.03,.63,-.12]],[[-.02,.14,.08],[-.1,.27,.2],[-.17,.1,.27]],[[.08,.1,.16],[.04,.2,.27],[-.03,.05,.3]]],t:[[-.15,-.04,.06],[-.36,.12,.08],[-.47,.31,.06]]}
};
function sdfHand(p){
  const caps=[];const add=(l,r)=>caps.push({l,r});
  // hajlított ujj: a három pontból sima ív
  const smooth=l=>{const [a,b,c]=l.map(v=>new THREE.Vector3(...v));const cu=new THREE.CatmullRomCurve3([a,b,c]);return cu.getPoints(14).map(v=>[v.x,v.y,v.z]);};
  p.f.forEach(l=>add(smooth(l),.105));add(smooth(p.t),.11);
  const seg=(x,y,z,a,b)=>{const bx=b[0]-a[0],by=b[1]-a[1],bz=b[2]-a[2],px=x-a[0],py=y-a[1],pz=z-a[2];let h=(px*bx+py*by+pz*bz)/(bx*bx+by*by+bz*bz);h=h<0?0:h>1?1:h;return Math.hypot(px-bx*h,py-by*h,pz-bz*h);};
  return (x,y,z)=>{
    let d=Math.hypot(x,y,z)-.29;
    for(const c of caps){let m=9;for(let i=0;i<c.l.length-1;i++){const s=seg(x,y,z,c.l[i],c.l[i+1]);if(s<m)m=s;}m-=c.r;
      const k=.09,h=Math.max(0,k-Math.abs(d-m))/k;d=Math.min(d,m)-h*h*k*.25;}
    return d;};
}
function meshOf(f){ // surface nets
  const N=[92,100,80],lo=[-.66,-.4,-.42],s=.0125,idx=(i,j,k)=>i+N[0]*(j+N[1]*k),V=new Float32Array(N[0]*N[1]*N[2]);
  for(let k=0;k<N[2];k++)for(let j=0;j<N[1];j++)for(let i=0;i<N[0];i++)V[idx(i,j,k)]=f(lo[0]+i*s,lo[1]+j*s,lo[2]+k*s);
  const id=new Int32Array(V.length).fill(-1),P=[],Nn=[],T=[];
  const E=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
  for(let k=0;k<N[2]-1;k++)for(let j=0;j<N[1]-1;j++)for(let i=0;i<N[0]-1;i++){
    const c=[];for(let q=0;q<8;q++)c.push(V[idx(i+(q&1),j+(q>>1&1),k+(q>>2))]);
    let n=0,x=0,y=0,z=0;for(const [a,b] of E)if((c[a]<0)!==(c[b]<0)){const t=c[a]/(c[a]-c[b]);n++;x+=(a&1)+t*((b&1)-(a&1));y+=(a>>1&1)+t*((b>>1&1)-(a>>1&1));z+=(a>>2)+t*((b>>2)-(a>>2));}
    if(!n)continue;let X=lo[0]+(i+x/n)*s,Y=lo[1]+(j+y/n)*s,Z=lo[2]+(k+z/n)*s;const e=.006;
    let g=[f(X+e,Y,Z)-f(X-e,Y,Z),f(X,Y+e,Z)-f(X,Y-e,Z),f(X,Y,Z+e)-f(X,Y,Z-e)];const L=Math.hypot(...g);g=g.map(v=>v/L);const d=f(X,Y,Z);
    id[idx(i,j,k)]=P.length/3;P.push(X-g[0]*d,Y-g[1]*d,Z-g[2]*d);Nn.push(...g);}
  const quad=(a,b,c,d,fl)=>!fl?T.push(a,b,c,a,c,d):T.push(a,c,b,a,d,c);
  for(let k=1;k<N[2]-1;k++)for(let j=1;j<N[1]-1;j++)for(let i=1;i<N[0]-1;i++){const v=V[idx(i,j,k)]<0,I=(a,b,c)=>id[idx(i-a,j-b,k-c)];
    if(v!==V[idx(i+1,j,k)]<0)quad(I(0,0,0),I(0,1,0),I(0,1,1),I(0,0,1),!v);
    if(v!==V[idx(i,j+1,k)]<0)quad(I(0,0,0),I(0,0,1),I(1,0,1),I(1,0,0),!v);
    if(v!==V[idx(i,j,k+1)]<0)quad(I(0,0,0),I(1,0,0),I(1,1,0),I(0,1,0),!v);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(Nn,3));g.setIndex(T);return g;
}
const GEO={};const hg=n=>GEO[n]||(GEO[n]=meshOf(sdfHand(POZ[n])));
