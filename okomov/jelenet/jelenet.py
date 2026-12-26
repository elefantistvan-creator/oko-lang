# Egy jelenet: vágás, felugró buborék, lassuló vég, átvezetés a buborékkal. Full HD álló.
import subprocess,cv2,numpy as np
from buborek import buborek,ra
W,H,FPS=1080,1920,24
def olvas(V):
    c=cv2.VideoCapture(V);F=[]
    while 1:
        ok,f=c.read()
        if not ok:return F
        F.append(f)
_d=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
def kocka(F,q):
    q=float(q);k=min(int(q),len(F)-1);r=q-k
    if r<.03 or k+1>=len(F):return F[k]
    a,b=F[k],F[k+1];g=_d.calc(cv2.cvtColor(a,6),cv2.cvtColor(b,6),None);h,w=a.shape[:2];X,Y=np.meshgrid(np.arange(w,dtype=np.float32),np.arange(h,dtype=np.float32));m=lambda x,s:cv2.remap(x,(X+g[...,0]*s).astype(np.float32),(Y+g[...,1]*s).astype(np.float32),1,borderMode=cv2.BORDER_REPLICATE)
    return cv2.addWeighted(m(a,-r),1-r,m(b,1-r),r,0)
def ido(k0,k1,pop,veg=.42):   # forráskockák: a buborékig rendes tempó, utána folyamatosan lassul
    q,L=float(k0),[]
    while q<k1-1:L.append(q);u=np.clip((q-pop)/(k1-pop),0,1);q+=1-(1-veg)*u**.6
    return L
def jelenet(J):
    F=olvas(J['V']);b,s=buborek(W,H,J['T'],*J['hely'][:4],J['fej'],J['fs']);fx,fy=J['fej'];L=ido(J['k0'],J['k1'],J['pop']);n=next(i for i,q in enumerate(L) if q>=J['pop'])
    for i,q in enumerate(L):
        im=cv2.resize(kocka(F,q),(W,H),interpolation=cv2.INTER_LANCZOS4)
        if i>=n:
            u=min((i-n+1)/9,1);z=1+2.7*(u-1)**3+1.7*(u-1)**2 if u<1 else 1+.006*np.sin((i-n)/9)
            if z>.03:M=np.float32([[z,0,fx*(1-z)],[0,z,fy*(1-z)]]);im=ra(im,cv2.warpAffine(b,M,(W,H)),cv2.warpAffine(s,M,(W,H)))
        yield im
def atvezeto(ki,be,cx,cy,n=6,m=7):   # a buborék kitölti a képet, aztán felhő alakú nyíláson át jön a következő jelenet
    ang=np.arctan2(*np.mgrid[-cy:H-cy,-cx:W-cx].astype(np.float32));R=np.hypot(*np.mgrid[-cy:H-cy,-cx:W-cx].astype(np.float32));R=R/(1+.09*np.abs(np.sin(ang*4.5)));mx=R.max()
    for i in range(n+m):
        if i<n:r=mx*((i+1)/n)**2.2*1.02+150*(1-i/n);a=np.clip((r-R)/3+.5,0,1)[...,None];yield np.clip(ki*(1-a)+254*a,0,255).astype(np.uint8)
        else:r=mx*((i-n+1)/m)**1.8*1.02;a=np.clip((r-R)/3+.5,0,1)[...,None];yield np.clip(254*(1-a)+be*a,0,255).astype(np.uint8)
