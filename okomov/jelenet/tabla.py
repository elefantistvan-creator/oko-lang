"""Oko-film: A tábla. Klip (kockak1, 720x1280, 24 fps) + krétabetűk, guruló gömbök, fénycsík, csípés, hang."""
import cv2,numpy as np,sys,subprocess
from multiprocessing import Pool
from scipy.interpolate import splprep,splev
from gomb import *
FPS=24;N=288;W,H=1080,1920;K15=1.5
bg=cv2.imread('bg.png');tip=np.load('tip.npy')
# ---------- krétabetűk
def sima(p,n=40):
    p=np.array(p,float)
    if len(p)==2:return p[0]+(p[1]-p[0])*np.linspace(0,1,n)[:,None]
    tck,_=splprep(p.T,s=0,k=min(3,len(p)-1));return np.array(splev(np.linspace(0,1,n),tck)).T
el=[(.33+.31*np.cos(a),.5+.5*np.sin(a)) for a in np.linspace(1.9,1.9+2*np.pi+.25,13)]
B={'J':(.80,[[(.28,1),(.80,1.02)],[(.56,1),(.57,.5),(.55,.2),(.42,.01),(.22,.02),(.07,.2)]]),
 'a':(.66,[[(.52,.50),(.32,.58),(.10,.44),(.05,.22),(.15,.02),(.33,.03),(.49,.22),(.53,.55)],[(.53,.55),(.52,.12),(.64,.0)]]),
 'j':(.42,[[(.27,.56),(.28,.1),(.25,-.22),(.10,-.34),(-.04,-.24)],[(.28,.80),(.31,.78)]]),
 '!':(.30,[[(.17,1.05),(.12,.32)],[(.11,.05),(.13,.03)]]),
 'O':(.76,[el]),
 'u':(.66,[[(.05,.56),(.05,.2),(.16,.01),(.33,.05),(.46,.25),(.47,.56)],[(.47,.56),(.48,.1),(.57,.0)]]),
 'c':(.62,[[(.47,.47),(.32,.58),(.12,.46),(.05,.24),(.14,.03),(.32,.0),(.48,.12)]]),
 'h':(.58,[[(.08,1.05),(.07,0)],[(.07,.3),(.2,.54),(.36,.54),(.42,.35),(.43,0)]]),
 'A':(.76,[[(.03,0),(.35,1.03)],[(.35,1.03),(.68,0)],[(.14,.36),(.56,.38)]]),
 'i':(.26,[[(.10,.56),(.11,0)],[(.12,.82),(.15,.80)]])}
def szo(s):
    x=0;r=[]
    for ch in s:
        w,st=B[ch];r+=[sima(p)+[x,0] for p in st];x+=w
    return r,x
# (szó, kezdő mp, vég mp, bal x, jobb x, alapvonal y a bal szélen) a 720-as képen
SOR=[('Jaj!',.10,1.45,516,600,536),('Ouch!',2.88,4.12,496,592,597),('Aua!',5.55,6.95,493,580,650),('Ahi!',8.35,9.62,489,570,703)]
BAL=np.array([[485,482],[460,780.]]);JOB=np.array([[691,420],[659,803.]])
def lejt(y):   # a sorok lejtése a tábla távlatából
    u=(y-482)/298;return -.30+.38*u
rng=np.random.default_rng(4);SZ=cv2.GaussianBlur(rng.random((H,W)).astype('f4'),(0,0),.65);SZ=np.clip((SZ-SZ.mean())/SZ.std()*.17+.84,0,1)
SZ2=cv2.GaussianBlur(rng.random((H,W)).astype('f4'),(0,0),6);SZ2=np.clip((SZ2-SZ2.mean())/SZ2.std()*.12+.92,.6,1)
VON=[]
for s,t0,t1,xa,xb,yb in SOR:
    r,w=szo(s);sc=(xb-xa)/w;mag={'Jaj!':42,'Ouch!':38,'Aua!':38,'Ahi!':38}[s];sl=lejt(yb)
    VON.append([np.c_[xa+p[:,0]*sc,yb-p[:,1]*mag+(p[:,0]*sc)*sl]*K15 for p in r])
def krétakép(t):
    m=np.zeros((H,W),np.uint8)
    for (s,t0,t1,xa,xb,yb),r in zip(SOR,VON):
        if t<=t0:continue
        i0,i1=int(t0*FPS),int(t1*FPS);x=tip[i0:i1+1,0].copy();x=np.interp(np.arange(len(x)),np.where(~np.isnan(x))[0],x[~np.isnan(x)]);cm=np.maximum.accumulate(cv2.GaussianBlur(x[None].astype('f4'),(0,0),1.2)[0]);u=np.interp(t,np.linspace(t0,t1,len(cm)),(cm-cm[0])/(cm[-1]-cm[0]));u=.65*u+.35*np.clip((t-t0)/(t1-t0),0,1)
        L=[np.hypot(*np.diff(p,axis=0).T).sum()+14 for p in r];hat=u*sum(L) if t<t1 else 1e9
        for p,l in zip(r,L):
            f=np.clip(hat/l,0,1);hat-=l
            if f<=0:break
            q=p[:max(2,int(round(f*len(p))))]
            cv2.polylines(m,[np.round(q*16).astype(np.int32)],False,255,5,cv2.LINE_AA,4)
    if not m.any():return None
    a=cv2.GaussianBlur(m,(0,0),.9).astype('f4')/255;por=cv2.GaussianBlur(m,(0,0),6).astype('f4')/255
    return np.clip(a*SZ*SZ2*1.05,0,1)*.88+por*.05
def takaro(f,b):     # Oko és a kréta: ami a tábla előtt van
    a=f.astype('f4');c=b.astype('f4');d=np.abs(a-c).max(2);kek=(a[...,0]-a[...,2])-(c[...,0]-c[...,2]);vil=a.max(2)-c.max(2)
    m=np.clip((np.maximum(kek*1.3,vil)-14)/26,0,1);m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((5,5)));m=cv2.GaussianBlur(m,(0,0),.9)
    return m
# ---------- gömbök a padlón
HZ=960.;R0=40/(1425-HZ);FF=1700.;PA=np.array([398,1396.]);PB=np.array([1190,2040.])
def poz(u):
    d0,d1=1/(PA[1]-HZ),1/(PB[1]-HZ);y=HZ+1/(d0+(d1-d0)*u);s=(y-PA[1])/(PB[1]-PA[1]);return PA[0]+(PB[0]-PA[0])*s,y,R0*(y-HZ)
def ut1(t,t0,T):
    s=(t-t0)/T;return -1 if s<0 else (.86*s+.14*(1-np.exp(-6*s))/(1-np.exp(-6)))
MEG=.585
def ut3(t):          # megáll, csíp, elszalad
    t0,ta=7.95,9.42
    if t<t0:return -1
    if t<ta:
        s=(t-t0)/(ta-t0);return MEG*(1-(1-s)**1.75)
    if t<10.02:return MEG-.006*np.sin((t-ta)*16)*np.exp(-(t-ta)*4)-(.018*np.clip((t-9.86)/.16,0,1)**2)
    s=(t-10.02);return MEG-.018+.95*s**2+.18*s
G=[('en',lambda t:ut1(t,2.45,2.55),(12,-15,-10),2.45),('de',lambda t:ut1(t,5.10,2.60),(-10,20,14),5.10),('it',ut3,(8,-10,-12),7.95)]
def vil(u):
    x,y,R=poz(u);q=y-HZ;return np.array([(x-540)/q,FF/q])
MM=[]
for nev,f,dolt,t0 in G:
    M=forg(*dolt);l=[];ue=None
    for i in range(N*4):
        u=f(i/FPS/4)
        if u>=0 and ue is not None and ue>=0 and u<=1.1:
            d=vil(u)-vil(ue);dd=np.array([d[0],0,-d[1]]);n=np.linalg.norm(dd)
            if n>1e-7:
                ax=np.cross([0,-1,0],dd/n);M=cv2.Rodrigues(ax*(n/R0)*.62)[0]@M
        ue=u
        if i%4==0:l.append(M.copy())
    # a zászló akkor nézzen szembe, amikor a legjobban látszik (olasz: a megállásnál)
    k=int({'en':t0+1.15,'de':t0+1.45,'it':9.6}[nev]*FPS);C=l[k].T@forg(*dolt);l=[m@C for m in l]
    MM.append(l)
YSZ=1420.
def szel(t0,t,lift=95):return YSZ-lift*np.clip((t-t0-.04)/.26,0,1)**.8+0
rz=np.random.default_rng(9)
def cikk(a,b,sz,seed,n=6):
    r=np.random.default_rng(seed);p=np.array([a,b],float)
    for k in range(n):
        m=(p[:-1]+p[1:])/2;d=p[1:]-p[:-1];L=np.hypot(*d.T);nn=np.c_[-d[:,1],d[:,0]]/np.maximum(L,1e-6)[:,None]
        m+=nn*(r.normal(size=len(m))*sz*L)[:,None];q=np.empty((len(p)+len(m),2));q[::2]=p;q[1::2]=m;p=q
    return p
def vonal(shape,lista):   # lista: (pontok, vastagság, erő) -> fényréteg
    h,w=shape;a=np.zeros((h,w),np.uint8)
    for p,v,e in lista:
        m=np.zeros_like(a);cv2.polylines(m,[np.round(p*16).astype(np.int32)],False,int(255*min(1,e)),max(1,int(v)),cv2.LINE_AA,4);a=cv2.max(a,m)
    m=a.astype('f4')/255
    k1=cv2.GaussianBlur(m,(0,0),3.2);s=cv2.resize(m,(w//4,h//4),interpolation=cv2.INTER_AREA);k2=cv2.resize(cv2.GaussianBlur(s,(0,0),3.5),(w,h));k3=cv2.resize(cv2.GaussianBlur(s,(0,0),13),(w,h))
    return m[...,None]*np.float32([.85,.95,1.])*1.5+k1[...,None]*np.float32([.25,.55,1.])*1.3+k2[...,None]*np.float32([.08,.30,1.])*1.5+k3[...,None]*np.float32([.05,.20,1.])*1.8
def oko(f):          # Oko helye (1080-as koordináta)
    a=f.astype(int);m=((a[...,0]-a[...,2]>70)&(a[...,0]>110)).astype('u1');m[:430]=0;m[800:]=0;m[:,:240]=0;m[:,540:]=0
    m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((31,31)));ys,xs=np.where(m)
    return None if len(xs)<500 else ((xs.min()+xs.max())/2*K15,(ys.min()+ys.max())/2*K15,(xs.max()-xs.min())/2*K15)
Z0,Z1=9.70,10.00
def kocka(i):
    t=i/FPS;f=cv2.imread(f'kockak1/{i+1:03d}.png');big=cv2.resize(f,(W,H),interpolation=cv2.INTER_LANCZOS4);big=cv2.addWeighted(big,1.35,cv2.GaussianBlur(big,(0,0),1.6),-.35,0)
    im=(big[...,::-1].astype('f4')/255)**2.2
    k=krétakép(t)
    if k is not None:
        m=cv2.resize(takaro(f,bg),(W,H));arny=np.clip(cv2.resize(cv2.GaussianBlur(f,(0,0),3).astype('f4').mean(2)/(cv2.GaussianBlur(bg,(0,0),3).astype('f4').mean(2)+1),(W,H)),.45,1)
        a=(k*(1-m))[...,None];im=im*(1-a)+np.float32([.62,.62,.58])*arny[...,None]*a
    alap=im.copy();fv=[];csipf=0.
    if Z0<=t<Z1+.12:csipf=(1. if t<Z1 else .35)*(.75+.25*np.sin(t*210))
    for (nev,fu,_,t0),Ml in zip(G,MM):
        u=fu(t)
        if u<0:
            continue
        # fénycsík: az elmúlt 1,3 mp útja
        P=[];E=[]
        for tt in np.arange(max(t0,t-1.3),min(t,t0+4)+1e-6,1/48):
            uu=fu(tt)
            if 0<=uu<1.12:x,y,R=poz(uu);P.append((x,y-R*.10,R));E.append(max(0,1-(t-tt)/1.3))
        for q in range(len(P)-1):
            j=np.sin(q*2.1+i*1.7)*P[q][2]*.05;j2=np.sin((q+1)*2.1+i*1.7)*P[q+1][2]*.05
            if P[q][1]>YSZ-6:fv.append((np.array([[P[q][0],P[q][1]+j],[P[q+1][0],P[q+1][1]+j2]]),max(1,P[q][2]*.085*E[q]),.85*E[q]**1.6))
        # felvillanás a lepel alatt, amikor kibújik
        v=np.exp(-((t-t0-.12)/.16)**2);
        if v>.02:add_glow(im,400,1424,95,22,(.12,.40,1.),1.7*v);add_glow(im,400,1424,240,60,KEK,.7*v,True)
    if fv:im+=vonal((H,W),fv)*.62
    for (nev,fu,_,t0),Ml in zip(G,MM):
        u=fu(t)
        if u<0 or u>1.1:continue
        x,y,R=poz(u);e=.80+.08*np.sin(t*7);e=1.0 if nev=='it' and 9.45<t<10.1 else e
        elott=im.copy();folt(im,x,y,R,e)
        # elmosás gyors gurulásnál: két részkép
        v=abs(fu(t+.5/FPS)-u) if fu(t+.5/FPS)>=0 else 0
        if v>.018:
            im2=im.copy();x2,y2,R2=poz(min(1.12,u+v*.9));gomb(im,x,y-R,R,Ml[i],nev,e);gomb(im2,x2,y2-R2,R2,Ml[min(N-1,i+1)],nev,e);im=(im+im2)/2
        else:gomb(im,x,y-R,R,Ml[i],nev,e)
        if t<t0+.45:
            Y=np.arange(H,dtype='f4');m=np.clip((Y-szel(t0,t))/7+.5,0,1)[:,None,None];
            X=np.clip((x+R*1.6-np.arange(W))/1e9+1,0,1);im=elott*(1-m)+im*m
        add_glow(im,x,y-R,R*1.5,R*1.5,KEK,.10*e)
        if nev=='it' and 9.45<t<Z1:      # töltődik: apró szálak a gömbön
            q=(t-9.45)/.25;L=[]
            for s in range(4):
                a=rz.uniform(0,6.28);r=np.random.default_rng(i*7+s);a=r.uniform(0,6.28);b=a+r.uniform(.6,1.5);L.append((cikk([x+R*np.cos(a),y-R+R*np.sin(a)],[x+R*1.35*np.cos(b),y-R+R*1.35*np.sin(b)],.22,i*13+s,4),2,min(1,q)))
            im+=vonal((H,W),L)*.8
    if Z0-.02<=t<Z1+.45:
        c=oko(f);x,y,R=poz(ut3(min(t,10.02)))
        if c:
            ox,oy,orr=c;L=[]
            if t<Z1:
                for s in range(3):L.append((cikk([x,y-R*1.8],[ox+(s-1)*orr*.35,oy+orr*np.sqrt(1-.12*(s-1)**2)*.93],.115,(i//1)*31+s,6),(5,3,2)[(s+i)%3],1))
                add_glow(im,ox,oy+orr*.9,orr*.75,orr*.55,(.2,.45,1.),1.25)
            z=np.clip(1-(t-Z1)/.45,0,1)
            for s in range(int(5*z+.9)):
                r=np.random.default_rng(i*17+s);a=r.uniform(0,6.28);b=a+r.uniform(.5,1.1);L.append((cikk([ox+orr*1.02*np.cos(a),oy+orr*1.02*np.sin(a)],[ox+orr*1.05*np.cos(b),oy+orr*1.05*np.sin(b)],.2,i*19+s,5),2.4,z))
            if L:im+=vonal((H,W),L)
            if t<Z1:im+=alap*np.float32([.10,.30,1.])*.55*csipf
    im=np.where(im>.8,.8+(1-np.exp(-(im-.8)/.35))*.2,im)
    return (np.clip(im,0,1)**(1/2.2)*255+.5).astype('u1')
if __name__=='__main__':
    if sys.argv[1]=='nez':
        L=[int(float(x)*24) for x in sys.argv[2:]]
        with Pool(2) as p:r=p.map(kocka,L)
        c=np.hstack(r)[...,::-1];cv2.imwrite('nez.jpg',cv2.resize(c,None,fx=1900/c.shape[1],fy=1900/c.shape[1],interpolation=cv2.INTER_AREA));cv2.imwrite('nez_n.png',r[0][...,::-1])
    else:
        ff=subprocess.Popen(f'ffmpeg -loglevel error -y -f rawvideo -pix_fmt rgb24 -s {W}x{H} -r 24 -i - -c:v libx264 -crf 14 -preset fast -pix_fmt yuv420p {sys.argv[1]}'.split(),stdin=subprocess.PIPE)
        with Pool(2) as p:
            for k in p.imap(kocka,range(N),chunksize=4):ff.stdin.write(k.tobytes())
        ff.stdin.close();ff.wait()
