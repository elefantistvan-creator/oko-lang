"""Poko a zsinórral és a konfettis zsák a gerendán. Lineáris RGB, 1080x1920."""
import cv2,numpy as np
from scipy.interpolate import PchipInterpolator as PC
W,H=1080,1920;TE=12.30                              # ekkor engedi el
def sm(a,b,x):q=np.clip((x-a)/(b-a),0,1);return q*q*(3-2*q)
HX,HY=604.,181.                                    # szög a gerenda alján: ezen fut át a zsinór
BA=np.array([392.,233.])                           # a zsák bal rögzítése
_=np.array([(0,352),(.5,350),(.95,425),(1.35,338),(2.4,345),(2.7,440),(3.1,300),(3.9,306),(4.3,455),(4.75,287),(5.6,292),(6.1,360),(6.5,352),(6.9,430),(7.4,310),(8.2,318),(8.6,415),(9.1,330),(9.8,336),(10.2,448),(10.65,296),(11.3,330),(12.0,330),(12.30,300)])
YP=PC(_[:,0],_[:,1])
def yp(t):
    if t<TE:return float(YP(t))+2.2*np.sin(t*31)*sm(11.4,12.3,t)
    d=t-TE;return 470-170*np.exp(-3.2*d)*np.cos(6.5*d)-0*d      # saját fonalán rugózik
def lend(t):                                       # oldalirányú lengés (px) és dőlés (rad)
    a=0
    for t0,g in((.95,1),(1.35,-.9),(2.7,1),(3.1,-1.5),(4.3,1.1),(4.75,2.0),(6.9,-1),(7.4,1.4),(8.6,1),(9.1,-1.1),(10.2,1.),(10.65,-1.6),(TE,1.8)):
        d=t-t0
        if d>0:a+=g*np.exp(-1.5*d)*np.sin(5.2*d)
    return 24*a,.42*a
def fonalpont(t):x,_=lend(t);return HX+x,yp(t)
def feszes(t):return (yp(min(t,TE))-352)*.30          # a zsák jobb sarkának emelése
B={}
def folt_(c,a,pts,rajz,sin,ero=1.):
    p=np.asarray(pts,float);m=8;n=a.shape[0];x0,y0=np.maximum(np.floor(p.min(0)-m),0).astype(int);x1,y1=np.minimum(np.ceil(p.max(0)+m),n).astype(int)
    if x1<=x0 or y1<=y0:return
    k=np.zeros((y1-y0,x1-x0),'u1');rajz(k,np.array([x0,y0]));f=k.astype('f4')[...,None]/255*ero;s=c[y0:y1,x0:x1];s[:]=s*(1-f)+np.float32(sin)*f;b=a[y0:y1,x0:x1];b[:]=np.maximum(b,f[...,0])
def i16(p):return np.round(np.asarray(p)*16).astype(np.int32)
def pok(im,t,fen=(1,1,1),NG=1.75):
    S=4;n=170;c=np.zeros((2*n*S,2*n*S,3),'f4');a=np.zeros((2*n*S,2*n*S),'f4');O=np.array([n*S,n*S],float)
    fog=t<TE;px,py=fonalpont(t);_,sz0=lend(t);vy=(yp(t+.02)-yp(t-.02))/.04;sz=np.pi+sz0*(1. if fog else 1.6)
    R=np.array([[np.cos(sz),-np.sin(sz)],[np.sin(sz),np.cos(sz)]]);T=lambda p:O+(R@np.asarray(p,float))*S*NG
    rs=np.random.default_rng(8);yy,xx=np.mgrid[0:2*n*S,0:2*n*S].astype('f4');zj=cv2.resize(rs.standard_normal((n,n)).astype('f4'),(2*n*S,2*n*S),interpolation=cv2.INTER_CUBIC)
    def szak(p,q,v0,v1,sin):
        p,q=np.array(p),np.array(q);d=q-p;d/=np.linalg.norm(d)+1e-6;m_=np.array([-d[1],d[0]]);k=np.array([p+m_*v0*S/2,q+m_*v1*S/2,q-m_*v1*S/2,p-m_*v0*S/2])
        folt_(c,a,k,lambda g,o:cv2.fillPoly(g,[i16(k-o)],255,cv2.LINE_AA,4),sin)
        fl=k[[0,1]] if k[:2,0].sum()>k[2:,0].sum() else k[[3,2]];folt_(c,a,fl,lambda g,o:cv2.polylines(g,[i16(fl-o)],False,150,max(1,int(.55*S)),cv2.LINE_AA,4),(.07,.09,.17))
        L=[]
        for u in np.arange(.08,1,.11):
            for e_ in(-1,1):h=p+(q-p)*u+m_*e_*(v0*(1-u)+v1*u)*S*.5;L.append((h,h+m_*e_*S*1.5+d*S*1.0))
        folt_(c,a,np.array(L).reshape(-1,2),lambda g,o:[cv2.line(g,tuple(map(int,i16(x-o))),tuple(map(int,i16(y-o))),110,1,cv2.LINE_AA,4) for x,y in L],(.034,.025,.022))
    kap=np.clip(abs(vy)/260,0,1)*(1 if fog else 1.4)                 # mennyire kapálózik
    for o in(-1,1):
        for k,(hy,ax,ay,bx,by,fx,fy) in enumerate(((5,9,16,14,29,11,43),(2,16,12,25,21,31,33),(-1,16,-3,25,-7,33,-3),(-4,12,-17,17,-31,13,-45))):
            w=(1.6+6.5*kap)*np.sin(t*(3+17*kap)+k*1.9+o*.9)
            p0,p1,p2,p3=(o*3.6,hy),(o*ax,ay+w*.35),(o*bx,by+w*.8),(o*(fx+w*.3),fy+w)
            if k==0 and fog:                            # első lábpár: a zsinórt markolja, felváltva
                h=39+4.5*np.sin(t*7+o*1.57);p1,p2,p3=(o*9.5,15),(o*8.5,29+.3*(h-39)),(o*.7,h)
            if k==3 and fog:p3=(o*(6+3*np.sin(t*5+o)),-46+w);p2=(o*14,-30+w*.6)
            p0,p1,p2,p3=map(T,(p0,p1,p2,p3));szak(p2,p3,1.35,.6,(.030,.019,.013));szak(p1,p2,2.0,1.4,(.055,.031,.018));szak(p1+(p2-p1)*.72,p2,1.85,1.5,(.012,.008,.007));szak(p0,p1,2.6,2.1,(.046,.026,.016))
            for q_ in(p1,p2):folt_(c,a,[q_-8,q_+8],lambda g,o_:cv2.circle(g,tuple(map(int,i16(q_-o_))),int(1.2*S*16),255,-1,cv2.LINE_AA,4),(.02,.013,.010))
    def test(p,rx,ry,alap,minta):
        P0=T(p);d=np.stack([xx-P0[0],yy-P0[1]],-1)@R;u=d[...,0]/(rx*S*NG);v=d[...,1]/(ry*S*NG);u=u/(1+.16*np.clip(-v,-1,1));q=u*u+v*v+zj*.018
        m=np.clip((1-np.sqrt(np.maximum(q,0)))*rx*S*.7,0,1)[...,None];z=np.sqrt(np.clip(1-q,0,1));gx=(xx-P0[0])/(rx*S*NG);gy=(yy-P0[1])/(ry*S*NG)
        l=np.clip(.60*gx-.42*gy+.62*z,0,1)**1.8;ho=np.clip(.86*gx-.34*gy,0,1)**2.6;me=np.clip(-.7*gx+.55*gy,0,1)**3;co=np.float32(alap)*(1+.55*zj[...,None])
        if minta:
            f=np.exp(-((u/.09)**2+((v+.18)/.42)**2)**2)+np.exp(-((u/.34)**2+((v+.32)/.09)**2)**2)
            for g_ in((.36,.12),(-.36,.12),(.30,.45),(-.30,.45)):f+=.6*np.exp(-(((u-g_[0])/.09)**2+((v-g_[1])/.11)**2))
            co=co+np.clip(f,0,1)[...,None]*np.float32([.18,.14,.09]);co=co*(1-.45*np.exp(-((np.abs(u)-.52+.10*np.sin(v*9))/.10)**2))[...,None]
        k=co*(.12+1.45*l)[...,None]+ho[...,None]*np.float32([.05,.075,.17])+me[...,None]*np.float32([.05,.018,.007]);c[:]=c*(1-m)+k*m;a[:]=np.maximum(a,m[...,0])
        L=[]
        for an in np.linspace(0,2*np.pi,46,endpoint=False):e_=np.array([np.cos(an),np.sin(an)]);b_=P0+R@(e_*[rx*S*NG*.97,ry*S*NG*.97]);L.append((b_,b_+(R@e_)*S*2.1))
        folt_(c,a,np.array(L).reshape(-1,2),lambda g,o:[cv2.line(g,tuple(map(int,i16(x-o))),tuple(map(int,i16(y-o))),100,1,cv2.LINE_AA,4) for x,y in L],(.04,.028,.024))
    for o in(-1,1):szak(T((o*1.8,13)),T((o*3.2,18.5)),1.7,1.2,(.04,.024,.016))
    test((0,8),5.6,7.0,(.15,.080,.043),False);test((0,-9.5),10.2,13.2,(.20,.10,.047),True)
    for o in(-1,1):
        for ex,ey,er in((1.5,12.8,1.0),(3.2,11.4,.7)):
            p=T((o*ex,ey));folt_(c,a,[p-9,p+9],lambda g,o_:cv2.circle(g,tuple(map(int,i16(p-o_))),int(er*S*NG*.8*16),255,-1,cv2.LINE_AA,4),(.003,.003,.004));q=p+[.3*S,-.35*S];folt_(c,a,[q-6,q+6],lambda g,o_:cv2.circle(g,tuple(map(int,i16(q-o_))),int(er*S*.5*16),235,-1,cv2.LINE_AA,4),(.7,.8,1.))
    c=cv2.resize(c,(2*n,2*n),interpolation=cv2.INTER_AREA);a=cv2.resize(a,(2*n,2*n),interpolation=cv2.INTER_AREA)
    # a kéz a zsinóron legyen: a test a markolási pont alatt lóg
    v=(R@np.array([0,39.]))*NG;cx,cy=px-v[0],py-v[1]
    M=np.float32([[1,0,cx-n],[0,1,cy-n]]);C=cv2.warpAffine(c,M,(W,H));A=cv2.warpAffine(a,M,(W,H))[...,None]
    fo=np.zeros((H,W),'u1');hat=T((0,-9.5));hx,hy=cx+(hat[0]/S-n),cy+(hat[1]/S-n)       # saját biztonsági fonal
    if not fog:cv2.line(fo,(int((HX+34)*16),int((HY-8)*16)),(int(hx*16),int(hy*16)),120,1,cv2.LINE_AA,4)
    im=im+(fo.astype('f4')/255)[...,None]*np.float32([.22,.27,.38])*np.float32(fen)
    ar=cv2.GaussianBlur(np.roll(np.roll(A[...,0],8,1),14,0),(0,0),6)*.28;im=im*(1-ar[...,None])
    return im*(1-A)+C*np.float32(fen)*A
# ---------- a zsák: durva vászon a két pont között, tele konfettivel
_r=np.random.default_rng(3);_sz=cv2.GaussianBlur(_r.standard_normal((400,400)).astype('f4'),(0,0),1.1);SZOV=(.5+.5*np.sin(np.arange(400)*2.1))[None]*.10+(.5+.5*np.sin(np.arange(400)*2.1))[:,None]*.10+_sz*.10
def kotel(im,P,v,sin,fen):
    m=np.zeros((H,W),'u1');cv2.polylines(m,[i16(P)],False,255,v,cv2.LINE_AA,4);a=(m.astype('f4')/255)[...,None];s=np.roll(m,3,0);im=im*(1-.35*cv2.GaussianBlur(s,(0,0),1.5).astype('f4')[...,None]/255)
    yy=np.arange(H)[:,None];tw=(.72+.28*np.sin(yy*1.35+np.arange(W)[None]*.9))[...,None];return im*(1-a)+np.float32(sin)*np.float32(fen)*tw*a
def zsak(im,t,fen):
    fel=feszes(t);A=BA+[0,12];J=np.array([560.,213.-fel*1.0])
    if t<TE:
        r=0.;q=0.;tel=1.
    else:
        d=t-TE;tel=np.exp(-d/.16);fi=np.radians(78)*(1-np.exp(-4.2*d)*np.cos(7.5*d))+np.radians(-9);l=np.hypot(*(J-A));J=A+l*np.array([np.cos(fi),np.sin(fi)])*(1-.12*(1-tel))
    # helyi koordináta: s a két sarok között, h lefelé
    n=J-A;l=np.hypot(*n);n/=l;m_=np.array([-n[1],n[0]]) if n[0]>0 else np.array([-n[1],n[0]]);rem=1.6*np.sin(t*23)*np.clip(abs((feszes(t+.02)-feszes(t-.02))/.04)/60,0,1) if t<TE else 0
    N,K=90,40;s=np.linspace(0,1,N);mely=(22+76*tel+rem)*(1 if t<TE else 1);prof=(np.sin(np.pi*s**(1.0-.12*tel))**.72);kup=(15*tel+2)*np.sin(np.pi*s)**.8
    x0,y0,x1,y1=250,60,720,520;Y,X=np.mgrid[y0:y1,x0:x1].astype('f4');dx=X-A[0];dy=Y-A[1];u=(dx*n[0]+dy*n[1])/l;h=dx*m_[0]+dy*m_[1];pr=np.interp(u,s,prof)*mely;ku=np.interp(u,s,kup)
    be=(u>0)&(u<1);v=np.clip(h/np.maximum(pr,1),0,1);al=np.clip(pr-h+.5,0,1)*np.clip(h+3+.5,0,1)*be
    red=.065*np.sin(u*34+3*np.sin(v*3))*(1-v)**.6+.07*np.sin(u*61+1.3)*(1-v)+.10*np.sin((u-.5)*9)*(v)
    gu=np.gradient(red,axis=1)*18;fe=np.clip(.62-.55*(v-.35)+gu+.25*(u-.4),.05,1.4);tx=SZOV[(Y.astype(int)*2+np.int32(t<0))%400,(X.astype(int)*2)%400]
    c=np.float32([.098,.047,.021])*(fe*(1+tx*.9))[...,None]+np.float32([.02,.03,.07])*(np.clip(u-.55,0,1)*np.clip(1-v,0,1))[...,None]
    o=im[y0:y1,x0:x1];ar=np.roll(np.roll(al,9,1),16,0);o=o*(1-.45*cv2.GaussianBlur(ar.astype('f4'),(0,0),7)[...,None])
    if tel>.15:                                    # kikandikáló konfetti a peremen
        r=np.random.default_rng(17);SZ=[(.95,.45,.03),(.80,.02,.03),(.03,.14,.90),(.02,.50,.10),(.85,.07,.38),(.85,.85,.88),(.08,.48,.90),(1.,.66,.05)];o=np.ascontiguousarray(o)
        for i in range(230):
            q=r.uniform(.05,.95);w=r.uniform(-1,.25);p=A+n*l*q+m_*w*np.interp(q,s,kup)-[x0,y0];an=r.uniform(0,3.14);a_=r.uniform(3.5,6);b_=r.uniform(2,4);e=np.array([np.cos(an),np.sin(an)]);g=np.array([-e[1],e[0]])*b_;e=e*a_
            col=np.float32(SZ[int(r.integers(8))])*r.uniform(.10,.34)*np.float32(fen);k=np.zeros(o.shape[:2],'u1') if False else None;cv2.fillConvexPoly(o,i16([p-e-g,p+e-g,p+e+g,p-e+g]),tuple(float(z) for z in col),cv2.LINE_AA,4)
    im[y0:y1,x0:x1]=o*(1-al[...,None])+c*np.float32(fen)*al[...,None]
    im=kotel(im,[A,A-[4,34]],3,(.16,.11,.065),fen)
    if t<TE:
        x,y=fonalpont(t);im=kotel(im,[J,[HX,HY]],2,(.20,.15,.09),fen);k=np.linspace(0,1,14)[:,None];P=np.array([[HX,HY]])*(1-k)+np.array([[x,y+26]])*k;im=kotel(im,P,2,(.20,.15,.09),fen)
    else:
        d=t-TE;k=np.linspace(0,1,16);L=95;P=np.c_[J[0]+10*np.sin(k*5+d*9)*k*np.exp(-d*.8),J[1]+k*L];im=kotel(im,P,2,(.20,.15,.09),fen)
    cv2.circle(im,(int(HX),int(HY)),4,(.16,.13,.11),-1,cv2.LINE_AA);cv2.circle(im,(int(HX+1),int(HY-1)),1,(.6,.6,.7),-1,cv2.LINE_AA)
    return im
