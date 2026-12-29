"""Banánsárga betűkockák: Ene kidobja őket, pattannak, gurulnak, és sorban megállnak: BANANA. Sugárkövetett, lekerekített élek."""
import cv2,numpy as np
from PIL import Image,ImageDraw,ImageFont
H,W=1920,1080;F,HZ,CX=1500.,960.,540.;S=.094                      # S: fél élhossz; padló y=1
vil=lambda x,y,z:np.array([(x-CX)*z/F,(y-HZ)*z/F,z]);pad=lambda x,y:np.array([(x-CX)/(y-HZ),1.,F/(y-HZ)])
kep=lambda p:(CX+F*p[...,0]/p[...,2],HZ+F*p[...,1]/p[...,2])
SZO="BANANA";HELY=[(118,1612,-16),(292,1722,11),(470,1606,-7),(640,1730,14),(806,1610,-10),(962,1726,-9)]
rn=np.random.default_rng(12);T0=4.42;IND=[.02,.10,.05,.16,.08,.20]
_f=lambda s:ImageFont.truetype('/usr/share/fonts/truetype/google-fonts/ofl/montserrat/'+__import__('os').popen("ls /usr/share/fonts/truetype/google-fonts/ofl/montserrat | grep -v -i italic | head -1").read().strip(),s)
def lap(b,seed):
    n=360;im=Image.new('RGB',(n,n),(255,205,38));d=ImageDraw.Draw(im);d.rounded_rectangle([26,26,n-26,n-26],34,outline=(196,128,12),width=9);f=_f(236)
    try:f.set_variation_by_axes([900])
    except Exception:pass
    bb=d.textbbox((0,0),b,font=f);d.text(((n-bb[0]-bb[2])/2,(n-bb[1]-bb[3])/2),b,font=f,fill=(74,38,14));a=np.asarray(im).astype('f4')/255;r=np.random.default_rng(seed);m=np.zeros((n,n),'f4')
    for _ in range(16):cv2.ellipse(m,(int(r.integers(n)),int(r.integers(n))),(int(r.integers(2,7)),int(r.integers(1,4))),float(r.uniform(0,180)),0,360,float(r.uniform(.25,.6)),-1)      # banánpöttyök
    m=cv2.GaussianBlur(m,(0,0),1.2)[...,None];a=a*(1-m)+np.float32([.45,.24,.06])*m;return (a**2.2).astype('f4')
LAP=[[lap(c,i*7+j) for j in range(3)] for i,c in enumerate(SZO)]
def Rot(t,a):
    t=t/np.linalg.norm(t);K=np.array([[0,-t[2],t[1]],[t[2],0,-t[0]],[-t[1],t[0],0]]);return np.eye(3)+np.sin(a)*K+(1-np.cos(a))*K@K
START=pad(300,1302)
def palya(i,t):
    """-> középpont, forgás, magasság a padló felett; None, ha még nem indult"""
    u=t-T0-IND[i]
    if u<0:return None
    x,y,yaw=HELY[i];veg=pad(x,y);D=[.56+.03*(i%3),.30,.17,.10];Hm=[.62+.10*((i*2)%3),.17,.055,.014];arany=[.70,.90,.975,1.];fok=[np.pi*3,np.pi/2*3,np.pi/2*4,np.pi/2*4] if 0 else [np.pi/2*6,np.pi/2*8,np.pi/2*9,np.pi/2*9]
    t0=0;a0=0.;f0=0.;h=0.;ut=1.;fo_=fok[-1]
    for d,hm,a,fk in zip(D,Hm,arany,fok):
        if u<t0+d:q=(u-t0)/d;h=4*hm*q*(1-q);ut=a0+(a-a0)*q;fo_=f0+(fk-f0)*(q if d>.12 else q*q*(3-2*q));break
        t0+=d;a0=a;f0=fk
    p=START+(veg-START)*ut;ir=veg-START;ten=np.array([ir[2],0,-ir[0]]);R0=Rot(np.array([0,1.,0]),np.radians(yaw))
    R=Rot(ten,(fo_-fok[-1])*(1 if i%2 else -1)*-1)@R0;tam=S*np.abs(R[1]).sum();return np.array([p[0],1-tam-h,p[2]]),R,h
def fenyek(t):
    b=np.clip((t-T0+.05)/.06,0,1)*np.exp(-max(t-T0-.12,0)/.33)
    L=[(np.array([-.86,-.34,.30]),np.float32([1.75,.95,.42])*1.05),(np.array([.42,-.80,.36]),np.float32([.42,.52,.95])*1.15),(np.array([-.05,-.75,-.66]),np.float32([.62,.46,.40])*.62)]
    if b>.01:L.append((np.array([-.35,-.25,.90]),np.float32([.35,.95,2.6])*2.2*b))
    return [(d/np.linalg.norm(d),c) for d,c in L],np.float32([.16,.12,.11])+np.float32([.02,.07,.20])*b
def test(i,c,R,t,ss=2):
    X,Y=kep(c);r=S*1.75*F/c[2];x0,x1,y0,y1=int(max(X-r,0)),int(min(X+r+2,W)),int(max(Y-r,0)),int(min(Y+r+2,H))
    if x1-x0<4 or y1-y0<4:return None
    yy,xx=np.mgrid[0:(y1-y0)*ss,0:(x1-x0)*ss];d=np.stack([(x0+(xx+.5)/ss-CX)/F,(y0+(yy+.5)/ss-HZ)/F,np.ones(xx.shape)],-1);d/=np.linalg.norm(d,axis=-1,keepdims=True);o=(-c)@R;dl=d@R;k=.022;bx=S-k;tt=np.full(xx.shape,np.linalg.norm(c)-S*1.8);el=np.ones(xx.shape,bool)
    for _ in range(26):
        p=o+dl*tt[...,None];q=np.abs(p)-bx;s=np.linalg.norm(np.maximum(q,0),axis=-1)+np.minimum(q.max(-1),0)-k;tt=tt+np.where(el,s,0)*.98;el=el&(s>2e-4)&(s<1)
    p=o+dl*tt[...,None];q=np.abs(p)-bx;s=np.linalg.norm(np.maximum(q,0),axis=-1)+np.minimum(q.max(-1),0)-k;ta=s<1.2e-3;g=np.maximum(q,0)*np.sign(p);n=g/(np.linalg.norm(g,axis=-1,keepdims=True)+1e-9)
    ax=np.abs(p).argmax(-1);sg=np.take_along_axis(np.sign(p),ax[...,None],-1)[...,0];u=np.where(ax==2,-p[...,0]*sg,np.where(ax==0,p[...,2]*sg,p[...,0]));v=np.where(ax==1,np.where(sg<0,-p[...,2],p[...,2]),p[...,1])
    mu,mv=((u/S*.5+.5)*359).astype('f4'),((v/S*.5+.5)*359).astype('f4');T=np.zeros(xx.shape+(3,),'f4')
    for a in range(3):m=ax==a;T[m]=cv2.remap(LAP[i][a],mu,mv,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)[m]
    N=n@R.T;L,amb=fenyek(t);vi=-d;P=c+p@R.T;ao=np.clip((1-P[...,1])/(S*.9),0,1)*.45+.55;C=T*(amb*ao[...,None]*(1.3-.5*N[...,1:2]))
    for l,co in L:
        df=np.clip((N@l)*.88+.12,0,None);hv=l+vi;hv/=np.linalg.norm(hv,axis=-1,keepdims=True);sp=np.clip((N*hv).sum(-1),0,1)**70*.55*(N@l>0);C=C+T*co*df[...,None]*ao[...,None]+co*sp[...,None]
    fr=(1-np.clip((N*vi).sum(-1),0,1))**4;C=C+np.float32([.10,.13,.26])*fr[...,None]*.5;A=ta.astype('f4');rs=lambda z:cv2.resize(z.astype('f4'),(x1-x0,y1-y0),interpolation=cv2.INTER_AREA);return rs(C*A[...,None]),rs(A),(x0,y0),c[2]
yy_,xx_=np.mgrid[0:H,0:W].astype('f4')
def kockak(im,t,takar=None,blur=8):
    """im: BGR 0..255; takar: ami a kockák előtt van (0..1)"""
    if t<T0:return im
    f=(np.clip(im[...,::-1],0,255)/255).astype('f4')**2.2;P=[palya(i,t) for i in range(6)];mo=t<T0+1.65
    for q in P:                                              # árnyék
        if q is None:continue
        c,R,h=q;X,Y=kep(np.array([c[0],1.,c[2]]));m=S*F/c[2];sz=1+h*2.2;er=.92/(1+h*5)*np.clip((t-T0-.35)/.2,0,1);y0,y1,x0,x1=int(max(Y-m*2.2*sz,0)),int(min(Y+m*2.2*sz,H)),int(max(X-m*3*sz,0)),int(min(X+m*3.4*sz,W))
        if y1<=y0 or x1<=x0:continue
        a,b=xx_[y0:y1,x0:x1],yy_[y0:y1,x0:x1];g=np.exp(-(((a-X)/(1.12*m*sz))**2+((b-Y-m*.20)/(.60*m*sz))**2)**1.5)*er;g2=np.exp(-(((a-X-m*.75)/(1.4*m*sz))**2+((b-Y-m*.30)/(.52*m*sz))**2)**1.2)*er*.6;f[y0:y1,x0:x1]*=(1-np.maximum(g,g2))[...,None]
    R_=[]
    for i,q in enumerate(P):
        if q is None:continue
        if mo:
            Cs=np.zeros((H,W,3),'f4');As=np.zeros((H,W),'f4');z=0;n=0
            for s in range(blur):
                w=palya(i,t+(s/blur-.4)*.5/24)
                if w is None:continue
                r=test(i,w[0],w[1],t,2)
                if r is None:continue
                c,a,(x,y),z=r;Cs[y:y+a.shape[0],x:x+a.shape[1]]+=c;As[y:y+a.shape[0],x:x+a.shape[1]]+=a
            R_.append((P[i][0][2],Cs/blur,As/blur,(0,0)))
        else:
            r=test(i,q[0],q[1],t,3)
            if r is not None:R_.append((r[3],r[0],r[1],r[2]))
    for z,c,a,(x,y) in sorted(R_,key=lambda r:-r[0]):
        h,w=a.shape
        if takar is not None and z>2.9:k=1-takar[y:y+h,x:x+w];c=c*k[...,None];a=a*k
        f[y:y+h,x:x+w]=f[y:y+h,x:x+w]*(1-a[...,None])+c
    f=np.where(f>.75,.75+.25*(1-np.exp(-(f-.75)/.4)),f);return (np.clip(f,0,1)**(1/2.2)*255)[...,::-1]
if __name__=='__main__':
    c=cv2.VideoCapture('/home/claude/r_oko-lang/okomov/klipek/banan-film-3-ene.mp4');K=[]
    while 1:
        o,k=c.read()
        if not o:break
        K.append(cv2.resize(k,(1080,1920),interpolation=cv2.INTER_LANCZOS4))
    L=[cv2.resize(kockak(K[min(int(t*24),len(K)-1)],t)[1000:1900],None,fx=.55,fy=.55) for t in(4.5,4.62,4.75,4.9,5.05,5.25,5.5,5.75,5.95)];cv2.imwrite('c.jpg',np.vstack([np.hstack(L[j:j+3]) for j in(0,3,6)]).astype('u1'))
