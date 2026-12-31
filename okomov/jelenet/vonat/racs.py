import json,sys;from ren import lap;from playwright.sync_api import sync_playwright
# talajrács vetítése a 2. rész kockáira
JS="""([n0,n1])=>{const K=[];for(let n=n0;n<n1;n++){kep(9.51+n/24);C.updateMatrixWorld();const r=[];for(let i=0;i<=100;i++)for(let j=0;j<=30;j++){const v=P(222+i*.5,-3+j*.5,-.12).project(C);r.push(+((v.x*.5+.5)*720).toFixed(2),+((.5-v.y*.5)*1280).toFixed(2),v.z<1?1:0)}
 K.push(r)}return K}"""
JF="""(L)=>L.map(([n,s,o,h,w])=>{kep(9.51+n/24);C.updateMatrixWorld();const q=[];for(const [a,y] of[[-w,-.15],[w,-.15],[w,h],[-w,h]]){const v=P(s,o+a,y).project(C);q.push([(v.x*.5+.5)*720,(.5-v.y*.5)*1280])}return q})"""
with sync_playwright() as p:
    b,g=lap(p);d=g.evaluate(JS,[60,156]);json.dump(d,open('racs.json','w'));b.close()
