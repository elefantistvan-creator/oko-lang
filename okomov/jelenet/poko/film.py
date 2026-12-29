"""Poko-próba az alvó Oko képén: háló, izzás, lepel (helykitöltő), árnyék, Oko moccanása. 24 kocka/mp."""
import cv2,numpy as np,sys,subprocess,ctypes as C
from multiprocessing import Pool
from mozgas import *
R_=C.CDLL('./raj.so');R_.vonal.argtypes=[fp,C.c_int,C.c_int,fp,C.c_int,fp]
FPS=24;NK=int((VEGE+1.3)*FPS);Y,X=np.mgrid[0:H,0:W].astype('f4')
BG=(cv2.imread('/home/claude/r_oko-lang/okomov/klipek/oko/alvo-4.jpg')[...,::-1].astype('f4')/255)**2.2
LEP_=np.array([(268,1135),(290,1110),(330,1100),(365,1108),(390,1135),(412,1220),(435,1310),(448,1380),(455,1410),(490,1422),(487,1432),(440,1438),(405,1442),(340,1451),(290,1456),(255,1448),(190,1438),(186,1428),(205,1405),(218,1340),(230,1255),(245,1190)],'i4')
LM=np.zeros((H,W),'u1');cv2.fillPoly(LM,[LEP_],255);LM=cv2.GaussianBlur(LM,(0,0),1.2).astype('f4')/255
HEM=np.interp(np.arange(W),[190,255,290,340,405,440,487],[1436,1447,1455,1450,1441,1437,1431]).astype('f4')
import os
FOLYT=os.environ.get('FOLYT')    # a film folytatása: a Muse képéről indul, a végén Oko felriad
if FOLYT:
    be=lambda f:(cv2.imread(f)[...,::-1].astype('f4')/255)**2.2
    BG=be('plate.png');ARC={n:be(f'arc_{n}.png') for n in('ijedt','bal','jobb','almos')}
ALB=np.clip(BG/(cv2.GaussianBlur(BG,(0,0),70)*1.2+.03),0,2.2)*np.float32([.20,.21,.26])+BG*.5
FENY0=np.array([[-.75,-.25,-.35,1.5,.62,.22],[.62,-.62,.45,.55,.85,1.9],[.1,-.9,-.5,.35,.3,.32]])
def fenyek(p):
    L=FENY0.copy();lp=vil(97,1300,3.9);d=lp-p;r=np.linalg.norm(d);L[0,:3]=d/r;L[0,3:]=np.array([1.9,.78,.26])/(.35+r*r*.9);md=vil(870,960,5.0)-p;L[1,:3]=nor(md)
    x,y=kep(p);sug=np.exp(-(((y-1010)-(700-x)*.62)/110)**2)*sm(380,470,x)*(1-sm(840,900,x));L[1,3:]*=(.75+1.3*sug);L[2,3:]*=1.0;L[:,:3]=nor(L[:,:3]);return L.astype('f4')
# lepel: a szélén kis púp megy végig, majd kilövéskor nagyot emelkedik
def lepel(im,t):
    amp=[]
    if 8.72<t<9.62:amp.append((np.interp(t,[8.75,9.0,9.45],[215,250,262]),44,62*sm(8.72,8.86,t)*(1-.35*sm(8.95,9.15,t))*(1-sm(9.52,9.62,t)),.75))
    if TK-.12<t<TK+1.3:d=t-TK;amp.append((262,64,88*sm(-.12,.06,d)*np.exp(-max(d-.10,0)*3.2)*(1+.18*np.sin(d*19)*np.exp(-max(d,0)*2)),1.4))
    if not amp:return im,None
    lf=sum(a*np.exp(-np.abs((np.arange(W)-c)/w)**2.4) for c,w,a,_ in amp).astype('f4');fe=max(a[3] for a in amp);x0,x1,y0,y1=150,540,1080,1470;xx=X[y0:y1,x0:x1];yy=Y[y0:y1,x0:x1];he=HEM[None,x0:x1];l=lf[None,x0:x1];to=he-330
    src=np.where(yy<he-l,to+(yy-to)*330/(330-l),yy);src=np.where(yy<to,yy,src).astype('f4');px=xx+(xx-312)*0;r=cv2.remap(im,px,src,cv2.INTER_CUBIC);m=cv2.remap(LM,px,src,cv2.INTER_LINEAR)
    bent=np.clip((yy-(he-l))/2.5,0,1)*np.clip((he+2-yy)/3,0,1)*np.clip((l-4)/10,0,1);bent=cv2.GaussianBlur(bent.astype('f4'),(0,0),.9);u=np.clip((yy-(he-l))/np.maximum(l,1),0,1)
    z=.72+.28*np.sin(xx*.11+3*np.sin(yy*.06-t*10)+t*6)*np.sin(yy*.08-t*13+xx*.035);E=np.float32([.05,.30,.95])*((.35+1.5*u**1.6)*z)[...,None]+np.float32([.5,.8,1.])*(u**4*1.2)[...,None];E=E*fe
    r=np.maximum(r,0)+np.float32([.05,.18,.9])*(np.exp(-np.clip(he-l-yy,0,999)/14)*m*np.clip(l/60,0,1)*fe)[...,None]
    o=im.copy();o[y0:y1,x0:x1]=r*(1-bent[...,None])+E*bent[...,None];a=float(lf.max()/95)*fe
    c0=float(np.average(np.arange(W),weights=lf+1e-6));g=np.exp(-(((X-c0)/(90+120*a))**2+((Y-1490)/(34+55*a))**2))*sm(1395,1450,Y)*(1-LM);o+=ALB*(g*a*2.6)[...,None]*np.float32([.12,.48,1.5]);return o,(m,(y0,y1,x0,x1),lf)
KIV=1.3                         # ennyivel hosszabb a dermedés (Oko cuppogása)
def mot(t):return t if FOLYT else t if t<6.3 else max(6.3,t-KIV)
NYM=np.zeros((H,W),'u1');cv2.ellipse(NYM,(746,1572),(9,29),0,0,360,255,-1)
def _tiszta():
    a=((np.clip(BG,0,1)**(1/2.2))*255).astype('u1');return (cv2.inpaint(a,NYM,5,cv2.INPAINT_TELEA).astype('f4')/255)**2.2
TISZ=_tiszta();NYL=(BG-TISZ)*cv2.GaussianBlur(NYM.astype('f4')/255,(0,0),1.5)[...,None]
CSAM=((6.62,.40),(7.06,.40),(7.50,.34))
SZEM=((728,1444,50),(668,1526,50));_n=np.array([.88,.47])
def _hej(A,B,p):
    """szemhéj: a B kép felülről (az arc teteje felől) lefelé takarja be az A-t a két szemnél; p 0..1"""
    o=A.copy()
    for cx,cy,r in SZEM:
        y0,y1,x0,x1=cy-r,cy+r,cx-r,cx+r;xx=X[y0:y1,x0:x1]-cx;yy=Y[y0:y1,x0:x1]-cy;d=xx*_n[0]+yy*_n[1];l=-xx*_n[1]+yy*_n[0];hv=np.clip((r-3-np.hypot(xx,yy))/5,0,1)
        el=-46+92*p-6*(l/40)**2*(1 if p<.99 else 0);m=(np.clip((el-d)/2.2+.5,0,1)*hv)[...,None];pe=np.exp(-((d-el-1.5)/2.4)**2)*hv*np.sin(np.pi*min(max(p,0),1))*.55
        o[y0:y1,x0:x1]=(o[y0:y1,x0:x1]*(1-m)+B[y0:y1,x0:x1]*m)*(1-pe[...,None])
    return o
SZM=np.zeros((H,W),'f4')
for _x,_y,_r in SZEM:SZM=np.maximum(SZM,np.clip((_r-3-np.hypot(X-_x,Y-_y))/5,0,1))
def _keret(A,B,u):                                # a szemen kívüli arc (száj, szemöldök) áttűnése
    return A*(1-u)+B*u
def ebred(t):
    d=t-TZ;Z=BG
    if d<.20 or os.environ.get('ALSZIK'):return Z.copy()        # az ébredés a Muse-tól jön (kivag.py)
    I,Ba,J,Al=(ARC[n] for n in('ijedt','bal','jobb','almos'))
    def lep(A,B,C_,ta,cs,ny):                       # pislogással A-ból B-be, C_ a csukott szem
        u=float(np.clip((d-ta)/(cs+ny+.04),0,1));k=_keret(A,B,float(sm(.25,.75,u)))
        sz=SZM[...,None]
        if d<ta+cs:e=_hej(A,C_,float(sm(ta,ta+cs,d)))
        elif d<ta+cs+.04:e=C_
        else:e=_hej(B,C_,1-float(sm(ta+cs+.04,ta+cs+.04+ny,d)))
        return k*(1-sz)+e*sz
    if d<.32:return lep(Z,I,Z,.20,.0,.10)
    if d<1.0:return I.copy()
    if d<1.30:return lep(I,Ba,Z,1.0,.11,.13)
    if d<1.95:return Ba.copy()
    if d<2.25:return lep(Ba,J,Z,1.95,.09,.12)
    if d<2.60:return J.copy()
    if d<3.10:return lep(J,Al,Z,2.60,.24,.20)
    if d<3.24:return Al.copy()
    if d<3.64:
        u=float(sm(3.24,3.64,d));sz=SZM[...,None];return _keret(Al,Z,u)*(1-sz)+_hej(Al,Z,u)*sz
    return Z.copy()
def szaj(im,t):
    """nyál visszaszívása és csámcsogás (vázlat a Muse-nak)"""
    if FOLYT:return ebred(t)
    k=1-sm(6.12,6.46,t)
    o=TISZ.copy() if im is BG else im
    x0,x1,y0,y1=700,830,1450,1625;xx=X[y0:y1,x0:x1];yy=Y[y0:y1,x0:x1]
    if k>.03:o[y0:y1,x0:x1]+=cv2.remap(NYL,xx,(1547+(yy-1547)/k).astype('f4'),cv2.INTER_LINEAR)*(yy>1540)[...,None]
    z=.55*sm(6.05,6.2,t)*(1-sm(6.42,6.55,t))+sum(np.sin(np.pi*np.clip((t-a)/d,0,1))**2 for a,d in CSAM)*.92+.45*sm(6.5,6.6,t)*(1-sm(8.1,8.5,t));z=min(z,.93)
    if z>.01:
        n=np.array([.91,.415]);dx=xx-761;dy=yy-1517;d=dx*n[0]+dy*n[1];l=-dx*n[1]+dy*n[0];w=np.exp(-(d/26)**2-(l/36)**4);kk=d*z*3.2*np.exp(-(d/15)**2);all_=5*z*w
        o[y0:y1,x0:x1]=np.maximum(cv2.remap(o,(xx+n[0]*(kk*w+all_)).astype('f4'),(yy+n[1]*(kk*w+all_)).astype('f4'),cv2.INTER_CUBIC),0)
    return o
def oko(im,t):
    """lélegzik; a bökésre megmoccan (helykitöltő, a filmben a Muse játssza)"""
    le=.5-.5*np.cos(2*np.pi*((t%2.6)/2.6 if not FOLYT else ((t-7.7)%3.2)/3.2));
    if not FOLYT and 5.65<t<8.5:le*=.0+sm(8.0,8.5,t)
    mo=0 if FOLYT else sm(5.60,5.74,t)*(1-sm(6.2,6.6,t))+.30*sum(np.sin(np.pi*np.clip((t-a_)/d_,0,1)) for a_,d_ in CSAM)*(not FOLYT);a=np.radians(-3.4*mo*(np.sin(np.clip((t-5.60)/.55,0,1.4)*np.pi*1.2) if t<6.55 else 1.));k=1+(.030 if FOLYT else .024)*le;k+=.055*np.exp(-max(t-TZ-.27,0)*5)*float(sm(TZ+.2,TZ+.29,t))*bool(FOLYT and not os.environ.get('ALSZIK'));cx,cy=722.,(1618. if FOLYT or t<5.0 else 1545.);x0,x1,y0,y1=545,900,1330,1660
    xx=X[y0:y1,x0:x1];yy=Y[y0:y1,x0:x1];w=np.clip((150-np.hypot(xx-722,yy-1497))/16,0,1)*np.clip((1625-yy)/30,0,1);dx=xx-cx;dy=yy-cy;sx=cx+(dx*np.cos(a)-dy*np.sin(a))/k;sy=cy+(dx*np.sin(a)+dy*np.cos(a))/k;mx=(xx+(sx-xx)*w).astype('f4');my=(yy+(sy-yy)*w).astype('f4');o=im.copy();o[y0:y1,x0:x1]=cv2.remap(im,mx,my,cv2.INTER_CUBIC);return np.maximum(o,0)
NO=np.full((H,W),99,'f4')
TAKL=np.where(LM>.5,3.57,99).astype('f4')
def halo(t):
    S=[]
    for n,(a,b,c,A) in enumerate(HAL):
        if t<a or t>c+1.6:continue
        P=POZ[min(int(t/DT),len(POZ)-1)];ax,ay=kep(A);far=.25 if t<c else .20;col=np.float32([.80,.84,.95])*far;sz=.62
        r=np.random.default_rng(n)
        if t>=b:                                   # tapadó kis pókháló a gerenda alján
            u=float(sm(b,b+.10,t));el=(1-sm(c+.9,c+1.6,t));R=21*u*(3.4/A[2])**.6;m=7;an=np.linspace(0,2*np.pi,m,endpoint=False)+.3*n;hr=r.uniform(.75,1.2,m);pt=np.c_[ax+R*hr*np.cos(an)*1.25,ay-6+R*hr*np.sin(an)*.55]
            for i in range(m):
                S.append([ax,ay-6,*pt[i],.62,*(col*.65*el),*(col*.35*el),A[2]-.3])
                for q in(.42,.78):p=np.array([ax,ay-6]);j=(i+1)%m;S.append([*(p+(pt[i]-p)*q),*(p+(pt[j]-p)*q*.97),.5,*(col*.45*el),*(col*.45*el),A[2]-.3])
        if t<c:
            u=min(1,(t-a)/(b-a));lb=P['talp'][1] if t<b else P['talp'][1];q0=lb;q1=lb+(A-lb)*(u if t<b else 1);N=26 if t<b+.10 else 2;s=np.linspace(0,1,N)[:,None];L=q0+(q1-q0)*s
            if t<b+.10:w=(1-sm(b,b+.10,t));L=L+np.c_[.016*np.sin(s*9+t*40)*w*s*(1-s)*4,.012*np.sin(s*11+t*50)*w*(1-s),0*s]
            hos=np.linalg.norm(A-P['p'])
            if n==3 and t>TE-.0:continue
            x,y=kep(L);
            for i in range(N-1):S.append([x[i],y[i],x[i+1],y[i+1],sz,*col,*col,L[i,2]-.05])
        elif n<3:                                  # az elengedett fonal lebegve foszlik szét
            d=t-c;le=1.0*np.exp(-d*2.2);e_=(1-d/1.6);N=18;s=np.linspace(0,1,N);l0=.75;x=ax+(10+14*n%3)*np.sin(s*3+d*4)*s*min(d*3,1);y=ay+s*l0*F/A[2]*(.85-.25*min(d,1));k=col*e_*.55*(1-s[:,None]*.8)
            for i in range(N-1):S.append([x[i],y[i],x[i+1],y[i+1],.8,*k[i],*k[i+1],A[2]-.2])
    if t>=TE and t<TZ:                              # rátekeredő háló
        P=POZ[min(int(t/DT),len(POZ)-1)];d=t-TE;N=int(34+90*min(d/.4,1));s=np.arange(N)/12.;rr=P['U']*(1.05-.27*min(d/.35,1));an=s*2*np.pi+d*16;h=(s/s.max()-.5)*2*P['U'];e,f,o=P['e'],P['f'],P['o'];L=P['p']-e*P['U']*.42+e*(h[:,None]*1.25)+f*(rr*np.sqrt(np.clip(1-(h/(P["U"]*1.25))**2,.15,1))*np.cos(an))[:,None]+o*(rr*np.sqrt(np.clip(1-(h/(P["U"]*1.25))**2,.15,1))*np.sin(an))[:,None];x,y=kep(L);k=np.float32([.50,.53,.60])*.42
        for i in range(N-1):
            if L[i,2]<=(P['p']-e*P['U']*.42+e*h[i]*1.25)[2]+.004:S.append([x[i],y[i],x[i+1],y[i+1],.5,*(k*.75),*(k*.75),P['p'][2]-.2])
        N=20;s=np.linspace(0,1,N);tp=P['p'];x0,y0=kep(tp);x=x0+(30+60*s)*s*np.sin(3*s+d*7);y=y0-120*s*(1-.3*np.sin(d*5));k=np.float32([.40,.50,.66])*.4
        for i in range(N-1):S.append([x[i],y[i],x[i+1],y[i+1],.7,*(k*(1-s[i]*.8)),*(k*(1-s[i+1]*.8)),tp[2]-.2])
    return np.ascontiguousarray(np.array(S),'f4') if S else None
SR=np.random.default_rng(11);SN=2600;ST=SR.uniform(TK-.05,TE+.1,SN);SL=SR.uniform(.18,.6,SN);SD=SR.normal(size=(SN,3));SD/=np.linalg.norm(SD,axis=1,keepdims=True);SF=SR.uniform(0,6.28,SN);SM=SR.random(SN)
def szikra(t):
    d=t-ST;a=(d>0)&(d<SL);S=[]
    for i in np.where(a)[0]:
        P=POZ[int(ST[i]/DT)];sp=np.linalg.norm(P['vel']);
        if P['tol']<.2 or SM[i]>(.12+.07*min(sp,3)):continue
        dd=d[i];q=dd/SL[i];p=P['p']+SD[i]*P['U']*1.5+P['vel']*.18*dd+SD[i]*.10*dd+np.array([0,.35*dd*dd,0]);p0=p-(P['vel']*.18+SD[i]*.1)*.03;x,y=kep(p);x0,y0=kep(p0);b=(1-q)**1.2*1.5*(.5+.5*np.sin(SF[i]+dd*40));k=np.float32([.35,.65,1.])*max(b,0);S.append([x0,y0,x,y,.85,*(k*.4),*k,p[2]])
    for t0,x_,y_,z_,nn,c_ in((TK,300,1445,3.4,46,(.4,.7,1.)),(TZ-.02,384,1235,4.0,26,(.55,.5,.45))):
        d_=t-t0
        if 0<d_<.6:
            r=np.random.default_rng(int(t0*10));v=r.normal(size=(nn,2))*[190,120]-[0,150];p=np.array([x_,y_])+v*d_+[0,1]*np.array(260*d_*d_);p0=p-v*.02;b=(1-d_/.6)*1.3
            for i in range(nn):S.append([*p0[i],*p[i],.9,*(np.float32(c_)*b*.4),*(np.float32(c_)*b),z_])
    return np.ascontiguousarray(np.array(S),'f4') if S else None
# apró törött darabok a zuhanásnál: kirepülnek Ene mögül, pattannak, a padlón maradnak
def _tor():
    r=np.random.default_rng(21);D=[]
    for i in range(26):
        p=vil(392,1215,4.0);jobb=r.random()<.8;v=np.array([r.uniform(.15,.85) if jobb else r.uniform(-1.15,-.8),r.uniform(-2.1,-.5),r.uniform(-1.0,.25)]);m=r.uniform(.018,.042);n=int(r.integers(3,6));an=np.sort(r.uniform(0,6.28,n));al=np.c_[np.cos(an),np.sin(an),0*an]*r.uniform(.5,1,n)[:,None]
        fa=[(.30,.13,.07),(.34,.17,.09),(.22,.24,.27),(.16,.085,.045)][int(r.integers(4))];w=r.normal(size=3)*14;th=r.uniform(0,6,3);H_=[];x,vv,ho=p.copy(),v.copy(),[]
        for k in range(int((VEGE-TZ+1)/DT)):
            vv[1]+=7.5*DT;x=x+vv*DT
            if x[1]>1-.004 and vv[1]>0:
                if vv[1]>.5:ho.append((TZ+k*DT,x.copy(),vv[1]))
                x[1]=1-.004;vv=vv*[.52,-.34,.52];w=w*.45
                if abs(vv[1])<.25:vv=vv*[.8,0,.8];w=w*0;th=np.array([1.45,0,th[2]])
            th=th+w*DT;H_.append(np.r_[x,th])
        D.append((m,al,np.float32(fa),np.array(H_),ho))
    return D
TOR=_tor();OKM=np.clip(134-np.hypot(X-722,Y-1494),0,1);OKM=np.maximum(OKM,((Y>1520)&(X>400)).astype('f4'))
def torott(im,t):
    k=int((t-TZ)/DT)
    if k<0:return im
    for m,al,fa,h,_ in TOR:
        x=h[min(k,len(h)-1)];a,b,c=x[3:];R=np.array([[np.cos(b),0,np.sin(b)],[0,1,0],[-np.sin(b),0,np.cos(b)]])@np.array([[1,0,0],[0,np.cos(a),-np.sin(a)],[0,np.sin(a),np.cos(a)]])@np.array([[np.cos(c),-np.sin(c),0],[np.sin(c),np.cos(c),0],[0,0,1]]);q=x[:3]+(al@R.T)*m;u,v=kep(q);n=R[:,2];L=fenyek(x[:3]);s=np.float32([.10,.08,.10])+sum(abs(float(np.dot(n,l[:3])))*l[3:]*.8 for l in L)
        cx,cy=int(u.mean()),int(v.mean())
        if not(40<cx<W-40 and 40<cy<H-40):continue
        y0,x0=cy-32,cx-32;M=np.zeros((64,64),'u1');cv2.fillPoly(M,[np.round((np.c_[u,v]-[x0,y0])*16).astype('i4')],255,cv2.LINE_AA,4);M=M.astype('f4')/255
        if x[1]>.93:Sg=cv2.GaussianBlur(np.roll(M,2,0),(0,0),2)*.55;im[y0:y0+64,x0:x0+64]*=(1-Sg*(1-LM[y0:y0+64,x0:x0+64]*(x[2]>3.55)))[...,None]
        if x[2]>3.55:M=M*(1-LM[y0:y0+64,x0:x0+64])
        M=M*(1-OKM[y0:y0+64,x0:x0+64]);im[y0:y0+64,x0:x0+64]=im[y0:y0+64,x0:x0+64]*(1-M[...,None])+fa*s*1.5*M[...,None]
    return im
def arnyek(im,P,G):
    """érintkezési árnyék: a test a talpak síkjára vetítve"""
    if P['mod']!='fold':
        if P['mod']!='szall':return im
    sy=np.sort(P['talp'][:,1])[-3];K=G[::3].copy();h=sy-K[:,1];K[:,0]+=h*.45;K[:,2]-=h*.18;K[:,1]=sy;K[:,3]*=1.5
    r=rajzol(K,np.zeros((1,6),'f4'),[0,0,0],1,30)
    if r is None:return im
    c,a,(x0,y0)=r;mg=np.clip(h.mean()/P['U'],.3,3);a=cv2.GaussianBlur(a,(0,0),2.2*mg)*.62/(1+.35*(mg-1));hh,w=a.shape;a=a*(1-LM[y0:y0+hh,x0:x0+w]) if P['t']<1.7 else a;im[y0:y0+hh,x0:x0+w]*=(1-a[...,None]*np.float32([.92,.95,.86]));return im          # a lepel mögül ne essen árnyék a lepelre
def kocka(i):
    t=i/FPS;im=oko(szaj(BG,t),t);t=mot(t);im,lp=lepel(im,t);P=POZ[min(int(t/DT),len(POZ)-1)];tol=P['tol'];x,y=kep(P['p']);bent=9.02<t<TK-.01 or t>TZ
    G=testek(P)
    if not bent:
        im=arnyek(im,P,G)
        if tol>.02:                                 # az izzás megvilágítja a fát körülötte
            rr=150*P['U']/.09*(2.6/P['p'][2])**.4;g=np.exp(-((X-x)**2+(Y-y)**2)/(2*(rr*.62)**2));im=im+ALB*(g*tol*(1.15+.12*np.sin(t*43)+.08*np.sin(t*71)))[...,None]*np.float32([.10,.42,1.35])*(1-.55*LM[...,None]*(P['p'][2]>3.6))
            if P['mod']=='fold' and t<TG:g=np.exp(-(((X-x)/(rr*.75))**2+((Y-y-28)/(rr*.24))**2));im=im+ALB*(g*tol*1.5)[...,None]*np.float32([.10,.42,1.35])
        elif t<9:pass
    if t>TZ-.02:                                    # tompa kék pukkanás a lepel mögött
        d=t-TZ+.02;g=np.exp(-(((X-400)/70)**2+((Y-1215)/60)**2))*np.exp(-d/.10)*1.6*(1-LM);im=im+(ALB+.04)*g[...,None]*np.float32([.3,.55,1.2])
        po=np.exp(-(((X-405-20*d)/(60+90*d))**2+((Y-1225+70*d)/(34+80*d))**2))*np.clip(d/.08,0,1)*np.exp(-d/.75)*.075*(1-LM);im=im+po[...,None]*np.float32([1.,.72,.55])
    im=torott(im,t)
    TA=NO if t<12 else TAKL
    H_=halo(t);sz=np.zeros((H,W,3),'f4')
    if H_ is not None:R_.vonal(sz,W,H,H_,len(H_),TA);im=im+sz+cv2.GaussianBlur(sz,(0,0),2)*.12
    if not bent:
        alm=1 if P['mod']=='fold' and np.linalg.norm(P['vel'])<.35 and not 10.1<t<10.85 else 11;Fe=fenyek(P['p']);C_=np.zeros((H,W,3),'f4');A_=np.zeros((H,W),'f4')
        for s in range(alm):
            q=POZ[min(int((t+(s/alm-.4)*.24/FPS)/DT),len(POZ)-1)] if alm>1 else P;r=rajzol(testek(q) if alm>1 else G,Fe,[.10,.075,.085],4 if alm==1 else 3)
            if r is None:continue
            c,a,(x0,y0)=r;hh,w=a.shape;C_[y0:y0+hh,x0:x0+w]+=c/alm;A_[y0:y0+hh,x0:x0+w]+=a/alm
        ta=np.zeros((H,W),'f4')
        if P['p'][2]>3.6 or t<1.2 or 8.6<t<9.1:
            ta=LM
            if lp is not None:m,(a0,a1,b0,b1),_=lp;ta=LM.copy();ta[a0:a1,b0:b1]=m
            if P['mod']=='leng' and P['p'][2]<3.6:ta=ta*0
        k=(1-ta);A_*=k;C_*=k[...,None];im=im*(1-A_[...,None])+C_
        if tol>.02:
            h2=cv2.resize(A_,(W//2,H//2),interpolation=cv2.INTER_AREA);g=cv2.GaussianBlur(h2,(0,0),4)*.16+cv2.GaussianBlur(h2,(0,0),13)*.40+cv2.GaussianBlur(h2,(0,0),36)*.5;im=im+(cv2.resize(g,(W,H))*(1-.72*A_))[...,None]*np.float32([.05,.26,.95])*tol*(1+.12*np.sin(t*51))
    S=szikra(t)
    if S is not None:sz=np.zeros((H,W,3),'f4');R_.vonal(sz,W,H,S,len(S),TA);im=im+sz+cv2.GaussianBlur(sz,(0,0),3)*.5
    im=np.where(im>.75,.75+.25*(1-np.exp(-(im-.75)/.6)),im);r=np.random.default_rng(i);return ((np.clip(im,0,1)**(1/2.2)+r.normal(0,.003,(H,W,1)))*255+.5).clip(0,255).astype('u1')
if __name__=='__main__':
    if sys.argv[1]=='nez':
        T=[float(v) for v in sys.argv[2:]]
        with Pool(2) as p:K=p.map(kocka,[int(t*24) for t in T])
        cv2.imwrite('nez.jpg',np.vstack([np.hstack([cv2.resize(k,(540,960),interpolation=cv2.INTER_AREA) for k in K[j:j+4]]) for j in range(0,len(K),4)])[...,::-1]);[cv2.imwrite(f'n{j}.png',k[...,::-1]) for j,k in enumerate(K)]
    else:
        a_,b_=(int(float(v)*FPS) for v in sys.argv[2:4]) if len(sys.argv)>3 else (0,NK)
        ff=subprocess.Popen(f'ffmpeg -loglevel error -y -f rawvideo -pix_fmt rgb24 -s {W}x{H} -r 24 -i - -c:v libx264 -crf 14 -preset fast -pix_fmt yuv420p {sys.argv[1]}'.split(),stdin=subprocess.PIPE)
        with Pool(2) as p:
            for k in p.imap(kocka,range(a_,b_),chunksize=4):ff.stdin.write(k.tobytes())
        ff.stdin.close();ff.wait()
