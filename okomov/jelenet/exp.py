import json,sys
from playwright.sync_api import sync_playwright
T=[float(x) for x in sys.argv[1:]]
JS='''(async t=>{const st=window.__i||0;let i=st;for(;i<=Math.round(t*24);i++)frameQuiet(i/24);window.__i=i;
 const out=[];G.scene.updateMatrixWorld(true);const mats=[],tex={};
 G.scene.traverse(o=>{if(!o.isMesh||o===G.shadow)return;let p=o;while(p){if(!p.visible||p===G.glass)return;p=p.parent;}
  const g=o.geometry,a=g.attributes.position,v=new THREE.Vector3(),P=[];for(let k=0;k<a.count;k++){v.fromBufferAttribute(a,k).applyMatrix4(o.matrixWorld);P.push(+v.x.toFixed(5),+v.y.toFixed(5),+v.z.toFixed(5));}
  const m=o.material;let id=mats.indexOf(m);if(id<0){id=mats.length;mats.push(m);if(m.map&&m.map.image.toDataURL)tex[id]=m.map.image.toDataURL('image/png');}
  const hand=G.hands.includes(o);out.push({id,hand,c:m.color?m.color.toArray():[1,1,1],type:m.type,tr:!!m.transparent,flip:o.matrixWorld.determinant()<0,P,I:g.index?Array.from(g.index.array):null,U:m.map?Array.from(g.attributes.uv.array).map(x=>+x.toFixed(5)):null});});
 return {out,tex};})'''
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']);g=b.new_page();g.on('pageerror',lambda e:print('ERR',e))
    g.goto('file:///home/claude/okomov/kezek/anim.html')
    # ugyanaz a mozgás, csak kép nélkül
    g.evaluate("()=>{const src=frame.toString().replace('rr(G.scene,G.cam);return G.R.domElement.toDataURL(\\'image/png\\');','');window.frameQuiet=(0,eval)('('+src+')');}")
    for t in T:
        d=g.evaluate(JS,t) if False else g.evaluate('t=>('+JS+')(t)',t);json.dump(d,open(f'g{round(t*24):03d}.json','w'));print(t,len(d['out']),[(o['id'],o['type'][4:],len(o['P'])//3,o['hand'],o['tr'],[round(c,3) for c in o['c']]) for o in d['out']])
    b.close()
