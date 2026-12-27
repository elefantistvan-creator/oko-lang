"""Álló porszemcsék leszedése + lebegő por a holdfényben (az egész filmen folyamatosan)."""
import cv2,numpy as np,os
def szemcse(f):
    u=np.clip(f,0,255).astype(np.uint8); m=cv2.medianBlur(u,9).astype(np.float32); d=(f-m).max(2)
    b=(d>7).astype(np.uint8); n,l,st,_=cv2.connectedComponentsWithStats(b,connectivity=8); w,h,a=st[:,2],st[:,3],st[:,4]
    jo=(a<=34)&(w<=8)&(h<=8)&(a>=.38*w*h); jo[0]=False; return jo[l].astype(np.float32),m
Y,X=np.mgrid[0:1280,0:720].astype(np.float32)
TER=((Y>395)&(Y<905)&(X>200)).astype(np.float32)      # háttér: fal, ládák, holdsugár
TER*=1-(((X-610)/118)**2+((Y-335)/150)**2<1)          # az ablak lombja marad
def oko(f,V):  # ahol Oko (vagy a gömbök fénye) takar
    d=cv2.GaussianBlur((f[...,0]-1.1*f[...,2])-(V[...,0]-1.1*V[...,2]),(0,0),3); return cv2.dilate((d>22).astype(np.uint8),np.ones((15,15))).astype(np.float32)
def allando(mappa,idx,V=None):   # hol áll ugyanaz a szemcse a klip nagy részében
    nev=f'{mappa}_por.npy'
    if os.path.exists(nev): return np.load(nev)
    S=np.zeros((1280,720),np.float32); N=S+.001
    for n in idx:
        f=cv2.imread(f'{mappa}/{n:03d}.png').astype(np.float32); s,_=szemcse(f); g=1-oko(f,V) if V is not None else 1; S+=s*g; N+=g
    m=cv2.dilate((S/N>.30).astype(np.float32),np.ones((3,3)))*TER; np.save(nev,m); return m
def tiszta(f,A,V=None):
    f=f.astype(np.float32); _,m=szemcse(f); a=cv2.GaussianBlur(A,(0,0),.7)
    if V is not None: a=a*(1-cv2.GaussianBlur(oko(f,V),(0,0),1.5))
    else: a=a*(X>355+(Y-480).clip(0)*.36)
    return f*(1-a[...,None])+np.minimum(f,m+2)*a[...,None]
# --- lebegő por ---
R=np.random.default_rng(77); NP=430
P=dict(x=R.uniform(330,1120,NP),y=R.uniform(560,1420,NP),vx=R.normal(-9,6,NP),vy=R.normal(7,5,NP),a=R.uniform(6,26,NP),f=R.uniform(.12,.42,NP),p=R.uniform(0,6.28,(NP,3)),s=R.choice([1.,1.35,1.8,2.9],NP,p=[.42,.33,.19,.06]),b=R.uniform(.35,1.,NP),elol=R.random(NP)<.22)
FENY=None
def fenyterkep(V):     # ahol a kép szerint holdfény van, ott csillan a por
    global FENY
    g=cv2.resize(np.clip(V,0,255).astype(np.float32),(1080,1920))/255; k=cv2.GaussianBlur(np.clip(g[...,0]-.62*g[...,2],0,1),(0,0),26); yy,xx=np.mgrid[0:1920,0:1080]
    k*=1-np.exp(-((((xx-915)/150)**2+((yy-500)/190)**2)**3)); k*=np.clip((1330-yy)/260,0,1)*np.clip((yy-520)/90,0,1)*np.clip((xx-330)/120,0,1); FENY=np.clip(k/np.percentile(k[650:1100,450:],92),0,1.25).astype(np.float32); return FENY
def por(img,n,takar=None,E=0.,lok=None):
    """img: 1080x1920 BGR 0..1; n: a film kockája; takar: 0..1 ahol Oko elöl van; lok: hány kocka telt el a csattanás óta"""
    t=n/30; x=P['x']+P['vx']*t+P['a']*np.sin(6.283*P['f']*t+P['p'][:,0])+7*np.sin(6.283*P['f']*2.3*t+P['p'][:,1]); y=P['y']+P['vy']*t+P['a']*.7*np.cos(6.283*P['f']*.8*t+P['p'][:,2])
    if lok is not None and lok>0:   # a csattanás meglöki
        k=1-np.exp(-lok/14.); d=np.exp(-((y-1400)/420)**2); x=x+70*k*d; y=y-38*k*d
    x=330+(x-330)%790; y=560+(y-560)%860; cs=.55+.45*np.sin(6.283*P['f']*3.1*t+P['p'][:,1])
    for i in range(NP):
        s=P['s'][i]; r=int(s*3)+2; xi,yi=int(x[i]),int(y[i])
        if xi-r<0 or yi-r<0 or xi+r>=1080 or yi+r>=1920: continue
        a=FENY[yi,xi]*P['b'][i]*cs[i]*min((y[i]-560)/50,(1420-y[i])/60,(x[i]-330)/50,1)*(1+.5*E)
        if takar is not None and not P['elol'][i]: a*=1-takar[yi,xi]
        if a<.02: continue
        q=np.arange(-r,r+1); g=np.exp(-((q-(x[i]-xi))**2)/(2*s*s*.55)); h=np.exp(-((q-(y[i]-yi))**2)/(2*s*s*.55)); a*=.62 if s<2.5 else .20
        img[yi-r:yi+r+1,xi-r:xi+r+1]+=(a*np.outer(h,g))[...,None]*np.float32([1.,.90,.78])
    return img
