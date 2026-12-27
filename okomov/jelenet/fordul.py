"""Az arc előbukkanása helyett valódi fordulás: a kimenő fordulás kockái visszafelé (csak a gömb felülete)."""
import cv2,numpy as np
from scipy.optimize import least_squares
K=lambda n:cv2.imread(f'k1/{n:03d}.png').astype(np.float32)
def kor(f,c0,a0=150,a1=290):
    f=cv2.GaussianBlur(f,(0,0),1.2); b=f[...,0]-f[...,2]; P=[]
    for a in np.radians(np.arange(a0,a1,3)):
        r=np.arange(100,142,.5); x=c0[0]+np.cos(a)*r; y=c0[1]+np.sin(a)*r
        v=cv2.remap(b,x.astype(np.float32)[None],y.astype(np.float32)[None],1)[0]; i=np.diff(v).argmin(); P.append((x[i],y[i]))
    P=np.array(P); return least_squares(lambda p:np.hypot(P[:,0]-p[0],P[:,1]-p[1])-p[2],(*c0,121),loss='soft_l1').x
KOR={}; c=(460,570)
for n in range(56,126): KOR[n]=kor(K(n),c[:2],*((185,285) if n>108 else (150,290))); c=KOR[n]
def simit(ks):
    a=np.array([KOR[k] for k in ks]); g=np.pad(a,((3,3),(0,0)),'edge'); return {k:g[i+1:i+6].mean(0) for i,k in enumerate(ks)}
KOR=simit(list(range(56,126)))
Y,X=np.mgrid[0:1280,0:720].astype(np.float32)
def igaz(f,ks,kt):
    s=kt[2]/ks[2]; M=np.float32([[s,0,kt[0]-s*ks[0]],[0,s,kt[1]-s*ks[1]]]); return cv2.warpAffine(f,M,(720,1280),flags=cv2.INTER_CUBIC,borderMode=1)
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def takaro(k):   # a gömbcsokor és a keze: elöl marad
    P=np.float32([(1.3,-.30),(.80,-.16),(.60,-.03),(.37,.10),(.31,.40),(.0,.60),(-.08,1.3),(1.6,1.6)])
    m=np.zeros((1280,720),np.uint8); cv2.fillPoly(m,[np.int32(P*k[2]+np.array(k[:2]))],255); return cv2.GaussianBlur(m.astype(np.float32)/255,(0,0),3)
def alap(n,kt):  # tiszta kék felület a 63. kockából
    f=K(n); 
    if n<=65: return f
    t=igaz(K(63),KOR[63],KOR[n]); r=np.hypot(X-KOR[n][0],Y-KOR[n][1])/KOR[n][2]
    m=(ss(.985,.955,r)*(1-takaro(KOR[n])))[...,None]; return f*(1-m)+t*m
def rak(n,src,k_src):
    k=KOR[n]; b=alap(n,k); t=igaz(src,k_src,k); u=(X-k[0])/k[2]; v=(Y-k[1])/k[2]; r=np.hypot(u,v)
    sav=ss(-.72,-.64,v)*ss(-.34,-.42,v); kul=ss(.45,.65,u)*np.maximum(ss(1.03,1.0,r),sav*ss(1.12,1.07,r)); bel=ss(.955,.90,r)
    m=np.maximum(bel,kul)*ss(.62,.42,v)*(1-takaro(k)); return b*(1-m[...,None])+t*m[...,None]
def atmenet(A,B,t):  # áramlásos átalakítás
    g=[cv2.cvtColor(np.clip(i,0,255).astype(np.uint8),cv2.COLOR_BGR2GRAY) for i in(A,B)]
    D=cv2.DISOpticalFlow_create(2); f=D.calc(g[0],g[1],None); h=D.calc(g[1],g[0],None)
    a=cv2.remap(A,X-t*f[...,0],Y-t*f[...,1],1); b=cv2.remap(B,X-(1-t)*h[...,0],Y-(1-t)*h[...,1],1); return a*(1-t)+b*t
#   kép alapja, forrás (kimenő fordulás visszafelé)
TERV=[(62,121),(63,119),(63,117),(64,116),(64,114),(65,113),(65,112),(66,111),(66,110),(67,109),(68,108),(69,107),(70,106),(71,105)]
def kockak():
    ki=[rak(n,K(s),KOR[s]) for n,s in TERV]
    A=igaz(K(104),KOR[104],KOR[73]); B=K(73)
    for n,t in((72,.25),(72,.5),(73,.75)): ki.append(rak(n,igaz(atmenet(A,B,t),KOR[73],KOR[73]),KOR[73]))
    return ki           # ezután a 74. kocka jön
if __name__=='__main__':
    import os; os.makedirs('ford',exist_ok=True); L=[K(n) for n in(60,61)]+kockak()+[K(n) for n in range(74,79)]
    for i,f in enumerate(L): cv2.imwrite(f'ford/{i:02d}.png',np.clip(f,0,255))
    z=[cv2.resize(np.clip(f[400:730,280:720],0,255),(330,248)) for f in L]
    cv2.imwrite('/tmp/v5.png',np.vstack([np.hstack(z[i:i+6]) for i in range(0,24,6)]))
