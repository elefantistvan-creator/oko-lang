import math,base64,io,json,sys
from playwright.sync_api import sync_playwright
from PIL import Image
FPS=30;HIT=.60
def kf(t,ks):
    if t<=ks[0][0]:return ks[0][1]
    for(a,v),(b,w)in zip(ks,ks[1:]):
        if t<=b:
            q=(t-a)/(b-a);q=q*q*(3-2*q);return v+(w-v)*q
    return ks[-1][1]
def xpos(t): # egység a logó rajzában; ütközésig gurul, aztán visszapattan a helyére
    if t<HIT:return -112+(45+112)*(t/HIT)**.92
    return kf(t,[(HIT,45),(HIT+.20,33),(HIT+.38,39.5),(HIT+.5,38)])
def P(t):
    x=xpos(t);rz=-(x-38)/36 if t>=HIT else -(x-38)/36
    p=dict(rz=rz+kf(t,[(1.5,0),(1.75,.10),(2.3,.10),(2.5,.04)]))
    p['tx']=kf(t,[(0,.3),(.95,.3),(1.08,1),(1.42,1),(1.58,0)]);p['ty']=kf(t,[(0,0),(1.0,0),(1.1,-.15),(1.42,-.15),(1.58,0)])
    sh=kf(t,[(HIT-.06,.25),(HIT,1),(.92,1),(1.05,0)]);w=kf(t,[(1.93,0),(2.0,1),(2.2,1),(2.3,0)])
    p['u0']=sh;p['u1']=max(sh,w)
    p['ll']=kf(t,[(0,.5),(HIT,.9),(.95,.9),(1.05,0),(1.5,0),(1.7,.3),(1.95,.3),(2.02,.6),(2.3,.35)])
    o=kf(t,[(0,.55),(HIT-.05,.55),(HIT,.1),(.95,.1),(1.08,.5),(1.42,.45),(1.62,.3),(1.95,.35),(2.05,.5)])
    p['mo']=o;p['mw']=kf(t,[(0,.55),(HIT,.3),(.95,.3),(1.08,.24),(1.42,.24),(1.62,.56),(2.05,.64)])
    p['mc']=kf(t,[(0,.9),(HIT-.03,.9),(HIT,-.5),(.95,-.5),(1.08,0),(1.42,0),(1.6,.9)]);p['as']=kf(t,[(1.9,0),(2.05,.5),(2.3,.2)])
    b=kf(t,[(0,.5),(HIT,-1),(.95,-1),(1.08,1.6),(1.42,1.6),(1.6,.5)]);p['b0']=b+kf(t,[(1.93,0),(2.02,.9),(2.2,.9),(2.35,0)]);p['b1']=b-kf(t,[(1.93,0),(2.02,.9),(2.2,.9),(2.35,0)])
    p['bt']=kf(t,[(HIT-.02,0),(HIT,-.9),(.95,-.9),(1.08,.3),(1.5,0)])
    sq=kf(t,[(HIT-.04,0),(HIT+.03,1),(HIT+.14,-.35),(HIT+.28,.15),(HIT+.4,0)]);p['sx']=1-.15*sq;p['sy']=1+.09*sq
    h=kf(t,[(1.55,0),(1.72,1.12),(1.8,1)]);p['hs']=h*.85;wv=math.sin((t-1.75)*17)*.13*kf(t,[(1.75,0),(1.85,1),(2.25,1),(2.4,0)])
    p['hx']=-1.18+wv;p['hy']=kf(t,[(1.55,-.1),(1.78,.62),(2.5,.62)])
    return {k:round(v,4) for k,v in p.items()}
N=int(2.42*FPS)+1;ims=[];idx=[];seen={}
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']);g=b.new_page();g.on('pageerror',lambda e:print('HIBA',e));g.goto('file:///home/claude/okl_intro/r.html')
    for i in range(N):
        q=P(i/FPS);k=json.dumps(q)
        if k not in seen:seen[k]=len(ims);ims.append(Image.open(io.BytesIO(base64.b64decode(g.evaluate('p=>fr(p)',q).split(',')[1]))).convert('RGBA'))
        idx.append(seen[k])
    b.close()
C=9;S=336;R=math.ceil(len(ims)/C);o=Image.new('RGBA',(C*S,R*S))
for k,i in enumerate(ims):o.paste(i,(k%C*S,k//C*S))
o.save('oko.webp',quality=82,alpha_quality=90,method=6);import os;print(N,len(ims),o.size,os.path.getsize('oko.webp'))
json.dump(dict(idx=idx,C=C,S=S,R=R,x=[round(xpos(i/60),2) for i in range(90)]),open('oko.json','w'))
d=Image.new('RGB',(9*200,200*R),(18,26,37));d.paste(o.resize((9*200,200*R)),(0,0),o.resize((9*200,200*R)));d.save('sheet.png')
