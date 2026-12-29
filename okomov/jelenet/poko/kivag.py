"""Oko kivágása a Muse ébredéséből (menet közben megnőtt), visszakicsinyítve az eredeti helyére és méretére."""
import cv2,numpy as np
E=np.load('E.npy');P=cv2.imread('plate.png').astype('f4');Y,X=np.mgrid[0:1920,0:1080].astype('f4')
u=cv2.imread('/home/claude/r_oko-lang/okomov/klipek/poko-matrac-1-ures.webp');h,w=u.shape[:2];x=(w-h*9/16)/2;u=cv2.resize(u[:,int(round(x)):int(round(w-x))],(360,640),interpolation=cv2.INTER_AREA).astype('f4')
URES=P.copy();URES[1130:1770,540:900]=u
for _k in range(1,26):URES[1540:1665,540-_k]=URES[1540:1665,540+_k]
# árnyék az üres matracon Oko alatt
ar=np.exp(-(((X-722)/125)**2+((Y-1618)/26)**2)**1.2)*.62+np.exp(-(((X-615)/85)**2+((Y-1628)/17)**2)**1.2)*.5;URES*=(1-np.clip(ar,0,.75))[...,None]
RE=np.clip((150-np.hypot(X-722,Y-1494))/9,0,1);RE=np.maximum(RE,cv2.GaussianBlur(((X>522)&(X<705)&(np.abs(Y-1596)<58)).astype('f4'),(0,0),3))
hr=np.random.default_rng(1)
def kek(k):
    f=k.astype('f4');B,G,R=f[...,0],f[...,1],f[...,2];return ((B>1.55*R+8)&(B>1.35*G)&(B>48)).astype('u1')
def kor(k,elo):
    m=kek(k);m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((5,5)));m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((9,9)));n,l,s,c=cv2.connectedComponentsWithStats(m)
    q=l[int(np.clip(elo[1],0,1279)),int(elo[0])];q=q if q else 1+np.argmax(s[1:,4]);m=(l==q).astype('u1');cs,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);p=max(cs,key=len)[:,0].astype('f8');best=(0,None)
    for _ in range(1500):
        a,b,c=p[hr.integers(len(p),size=3)];A=2*np.array([b-a,c-a]);d=np.linalg.det(A)
        if abs(d)<800:continue
        o=np.linalg.solve(A,[(b**2-a**2).sum(),(c**2-a**2).sum()]);r=np.hypot(*(a-o))
        if not(80<r<235):continue
        j=(abs(np.hypot(*(p-o).T)-r)<2.2).sum()
        if j>best[0]:best=(j,(o[0],o[1],r))
    o0,o1,r=best[1];q=p[abs(np.hypot(p[:,0]-o0,p[:,1]-o1)-r)<3];S=np.linalg.lstsq(np.c_[2*q,np.ones(len(q))],(q**2).sum(1),rcond=None)[0];r=np.sqrt(S[2]+S[0]**2+S[1]**2);return (S[0],S[1],r),m
KOR=[];MA=[];HM=[];el=(481,998,87)
for i,k in enumerate(E):
    el,m=kor(k,el);KOR.append(el);MA.append(m)
KOR=np.array(KOR)
if __name__=='__main__':
    for i in range(0,120,1 if False else 3):print(i,np.round(KOR[i],1),end=' | ')
from scipy.ndimage import gaussian_filter1d as gf,median_filter as mf
KS=KOR.copy()
for c in range(3):KS[9:,c]=gf(mf(KOR[9:,c],7),1.6)
S0=86.7/208.;V0=np.array([429.3,913.7]);C0=np.array([481.3,998.3])
def atalak(i):
    if i<=5:return 1.,np.zeros(2)
    ki=lambda j:(KS[j,:2]-V0)*S0+C0
    if i>=9:
        t=C0-V0*S0;al=(KS[i,1]+KS[i,2])*S0+t[1];return S0,t+np.array([0,.8*(1085.2-al)])
    u=(i-5)/4;s=86.7/KOR[i,2]*(1+.10*u);c=C0*(1-u)+ki(9)*u;return s,c-KOR[i,:2]*s
y7,x7=np.mgrid[0:1280,0:720].astype('f4')
def reteg(i):
    """-> Oko képe és takarása 1080x1920-ban"""
    k=E[i].astype('f4');s,t=atalak(i);cx,cy,r=KS[i];r+=-1.8 if i>=9 else (4 if i>5 else 1)
    d=np.hypot(x7-cx,y7-cy);kor_=np.clip((r-d)/1.2+.5,0,1)
    if 9<=i<18:                                  # itt nyúlt: ellipszis a kontúrra
        cs,_=cv2.findContours(MA[i],cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);p=max(cs,key=len)[:,0].astype('f4');dd=np.hypot(p[:,0]-cx,p[:,1]-cy);p=p[(abs(dd-r)<16)&~((p[:,0]<cx-.3*r)&(p[:,1]>cy+.25*r))&~((p[:,0]>cx)&(p[:,1]<cy-.75*r)&(p[:,0]>cx+.35*r))]
        (ex,ey),(ea,eb),an=cv2.fitEllipse(p);q=np.zeros((1280,720),'u1');cv2.ellipse(q,((ex,ey),(ea-3,eb-3),an),255,-1,cv2.LINE_AA);kor_=q.astype('f4')/255
    if i>=9:                                     # alul a matrac ne jöjjön vele
        nm=((k[...,2]>k[...,0]*.98)&(k[...,2]>40)&(y7>cy+.80*r)).astype('u1');nm=cv2.morphologyEx(nm,cv2.MORPH_OPEN,np.ones((3,3),'u1'));kor_=kor_*(1-cv2.GaussianBlur(cv2.dilate(nm,np.ones((3,3),'u1')).astype('f4'),(0,0),.8))
    h=((x7>cx-1.6*r)&(x7<cx-.15*r)&(y7>cy+(.44 if i>74 else .60)*r)&(y7<cy+1.40*r)).astype('u1')*((k[...,0]>k[...,2]*(1.5 if i>=9 else 1.25))&(k[...,0]>k[...,1]*1.25)&(k[...,0]>30)).astype('u1');h=cv2.morphologyEx(h,cv2.MORPH_OPEN,cv2.getStructuringElement(2,(19,19)) if i>=9 else np.ones((7,7),'u1'));h=cv2.morphologyEx(h,cv2.MORPH_CLOSE,cv2.getStructuringElement(2,(41,41) if 74<i<90 else (17,17)))
    n,l,st,_=cv2.connectedComponentsWithStats(h);h=(l==1+np.argmax(st[1:,4])).astype('f4') if n>1 else h.astype('f4');cs,_=cv2.findContours(h.astype('u1'),0,1);cv2.drawContours(h,cs,-1,1,-1);a=np.maximum(kor_,cv2.GaussianBlur(h,(0,0),1.3))
    if 5<i<9:a=cv2.GaussianBlur(a,(0,0),3)
    M=np.float32([[s*1.5,0,t[0]*1.5],[0,s*1.5,t[1]*1.5]])
    if s<.8:k=cv2.GaussianBlur(k,(0,0),.55);a=cv2.GaussianBlur(a.astype('f4'),(0,0),.8)
    K=cv2.warpAffine(k,M,(1080,1920),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE);A=cv2.warpAffine(a.astype('f4'),M,(1080,1920),flags=cv2.INTER_LINEAR);return K,np.clip(A,0,1)
def ratesz(alap,i):
    K,A=reteg(i);cx,cy,r=KS[i];s,t=atalak(i);bx,by=(cx*s+t[0])*1.5,((cy+r)*s+t[1])*1.5
    if i>5:
        o=alap*(1-RE[...,None])+URES*RE[...,None]
        sh=np.exp(-(((X-bx-4)/88)**2+((Y-by+2)/17)**2)**1.5)*.72;hx=(cx-.72*r)*s*1.5+t[0]*1.5;hy=(cy+1.18*r)*s*1.5+t[1]*1.5;sh=np.maximum(sh,np.exp(-(((X-hx)/72)**2+((Y-hy)/15)**2)**1.5)*.6);o=o*(1-sh*np.clip((Y-1545)/20,0,1))[...,None]
    else:o=alap
    return (o*(1-A[...,None])+K*A[...,None]).clip(0,255)
if __name__=='__main__':
    L=[]
    for i in(6,7,8,9,12,17,30,50,60,74,78,82,86,92,98,119):L.append(cv2.resize(ratesz(P,i)[1270:1690,420:980],None,fx=.9,fy=.9))
    cv2.imwrite('c.jpg',np.vstack([np.hstack(L[j:j+4]) for j in(0,4,8,12)]))
