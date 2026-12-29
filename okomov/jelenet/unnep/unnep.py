"""Szilveszteri effektek a padlásra: visítós rakéta, tűzijáték (fénye a szobán, tükröződés a padlón, pattogó szikrák, füst), konfettieső. Lineáris RGB, 1080x1920."""
import cv2,numpy as np,sys,ctypes as C,subprocess
from multiprocessing import Pool
W,H,FPS=1080,1920,24;F=1700.;HZ=960.;N=228
L=C.CDLL('./raj.so');fp=np.ctypeslib.ndpointer('f4',flags='C');L.vonal.argtypes=[fp,C.c_int,C.c_int,fp,C.c_int,fp];L.lapok.argtypes=[fp,fp,C.c_int,C.c_int,fp,C.c_int,fp]
Y,X=np.mgrid[0:H,0:W].astype('f4')
def sm(a,b,x):q=np.clip((x-a)/(b-a),0,1);return q*q*(3-2*q)
bg=cv2.imread('/home/claude/r_oko-lang/okomov/klipek/oko/kezdo-csent-3.jpg')[...,::-1].astype('f4')/255;BG=bg**2.2
# --- a padlás doboza: padló, hátfal, ferde tető, takaró (kameramagasság = 1)
ZF=F/np.maximum(Y-HZ,1);WALL=F/(1300-HZ);Z=np.where(Y>1300,ZF,WALL).astype('f4')
teto=np.clip((820-Y-.25*(X-300))/900,0,1);Z=np.where(Y<=1300,WALL-3.1*teto,Z)
tk=np.zeros((H,W),'u1');cv2.fillPoly(tk,[np.array([[255,790],[300,787],[352,800],[385,850],[430,1010],[470,1160],[510,1290],[555,1345],[612,1368],[560,1392],[420,1402],[300,1428],[150,1430],[58,1412],[70,1375],[110,1300],[150,1100],[185,900],[215,820]])],255);TK=cv2.GaussianBlur(tk,(0,0),1.6).astype('f4')/255
ZT=F/(1415-HZ);Z=Z*(1-TK)+ZT*TK
ABL=(np.sqrt(((X-1000)/200)**2+((Y-490)/190)**2)<.93).astype('f4');ABL=cv2.GaussianBlur(ABL,(0,0),2)
TAK=np.where(TK>.5,ZT,99).astype('f4')           # csak a takaró takar
PX=(X-540)/F*Z;PY=(Y-HZ)/F*Z                       # világpontok (y lefelé, padló y=1)
# normálisok: alap + a kép világosságából dombormű
g=cv2.GaussianBlur(BG.mean(2)**.45,(0,0),1.3);bx=cv2.Sobel(g,cv2.CV_32F,1,0,ksize=3);by=cv2.Sobel(g,cv2.CV_32F,0,1,ksize=3)
n0=np.zeros((H,W,3),'f4');pad=(Y>1300)*(1-TK);n0[...,1]-=pad;n0[...,2]-=(1-pad)
n0[...,1]+=teto*.7*(1-pad)*(1-TK);tx=np.clip((X-(255+(Y-790)*.13))/(60+(Y-790)*.38),-1,1);n0[...,0]+=TK*tx*1.1
n0[...,0]-=bx*2.2;n0[...,1]-=by*2.2*(1-pad)+by*.0;n0[...,2]-=0;n0/=np.linalg.norm(n0,axis=2,keepdims=True)
ALB=np.clip(BG/(cv2.GaussianBlur(BG,(0,0),160)*1.15+.035),0,2.2)          # a megvilágítástól megtisztított anyagszín
ALB=ALB*np.float32([.30,.235,.19])*(1-TK[...,None])+TK[...,None]*np.clip(BG*3.2+np.float32([.05,.002,.003]),0,.8)
ALB*=(1-ABL[...,None])*(1-.0*teto[...,None])
q=4;PXq,PYq,Zq=[cv2.resize(a.astype('f4'),(W//q,H//q),interpolation=cv2.INTER_AREA) for a in(PX,PY,Z)]
SZIN={'arany':((1,.72,.30),(1,.42,.10)),'kek':((.30,.62,1),(.12,.28,1)),'voros':((1,.22,.16),(1,.08,.05)),'zold':((.35,1,.45),(.10,.8,.22)),'feher':((1,.95,.88),(1,.75,.45)),'lila':((.78,.36,1),(.5,.15,1))}
# (idő, x, y, z, sebesség, darab, szín, élet, fajta)
ROB=[(1.02,.62,-1.15,3.6,1.5,70,'feher',.7,'pici'),
 (1.75,-.42,-.95,3.3,3.9,420,'arany',1.7,'fuz'),(2.15,.55,-.55,3.9,3.6,330,'kek',1.25,'gomb'),(2.60,-.05,-1.30,3.0,4.1,380,'voros',1.3,'gomb'),
 (3.05,.72,-1.05,3.4,3.5,300,'zold',1.2,'gomb'),(3.45,-.62,-.50,3.9,3.6,320,'lila',1.25,'gomb'),(3.95,.10,-.95,3.3,4.6,620,'arany',2.0,'fuz')]
SUB=5;DT=1/(FPS*SUB)
def szimul():
    R=[]
    for bi,(t0,x,y,z,v0,n,sz,el,fa) in enumerate(ROB):
        r=np.random.default_rng(bi+40);u=r.normal(size=(n,3));u/=np.linalg.norm(u,axis=1,keepdims=True)
        v=u*v0*r.normal(1,.12 if fa=='gomb' else .27,(n,1));p=np.tile(np.array([x,y,z],float),(n,1));k=int((el*1.5+.6)/DT);T=np.zeros((k,n,3),'f4')
        dr=2.7 if fa!='fuz' else 2.2;gr=1.15 if fa!='fuz' else 1.5
        for i in range(k):
            T[i]=p;v+=(-dr*v*(.45+.55*np.linalg.norm(v,axis=1,keepdims=True)/v0)+[0,gr,0])*DT;p=p+v*DT
            a=(p[:,1]>.985)&(v[:,1]>0);v[a,1]*=-.38;v[a,0]*=.7;v[a,2]*=.7;p[a,1]=.985;a=p[:,2]>4.95;v[a,2]*=-.3;p[a,2]=4.95;p[:,2]=np.maximum(p[:,2],1.1)
        R.append((T,r.uniform(.62,1.25,n)*el,r.uniform(0,6.28,n),r.uniform(18,40,n),r.uniform(.6,1.25,n)))
    return R
SIM=szimul()
def vet(p):return p[...,0]/p[...,2]*F+540,p[...,1]/p[...,2]*F+HZ
def ero(k,t):        # robbanás fénye az időben
    t0,x,y,z,v0,n,sz,el,fa=ROB[k];d=t-t0
    if d<0:return 0,0
    return 9*np.exp(-d/.045)*(n/360),(1-np.exp(-d/.03))*np.exp(-(d/(el*.62))**2)*(n/360)*(1+.10*np.sin(d*61)+.07*np.sin(d*97))
def rakpoz(t):      # a visítós
    s=np.clip((t-.18)/.84,0,1);e=1-(1-s)**1.6;return np.stack([.10+.52*e+.035*np.sin(s*24)*(1-s*.4),.62-1.77*e,3.3+.3*e],-1)
def szikrak(t):
    S=[]
    for k,(t0,x,y,z,v0,n,sz,el,fa) in enumerate(ROB):
        d=t-t0
        if d<0 or d>el*1.5+.4:continue
        T,le,f,om,fe=SIM[k];hn=int((.34 if fa=='fuz' else .15)/DT);c0,c1=[np.float32(c) for c in SZIN[sz]];i1=min(int(d/DT)+SUB//2,len(T)-1);idx=np.unique(np.linspace(max(0,i1-hn),i1,16).astype(int))
        rg_=np.random.default_rng(int(d*24)+k*99);vas=np.where(np.arange(n)%3==0,1.25,.8);ere=3.6 if fa=='fuz' else 3.9;x2,y2=vet(T[idx]);zz=T[i1,:,2];eg=d/le;b=np.clip(1.15-eg,0,1)**1.3*fe
        csil=np.where(eg>.55,.35+1.3*(np.sin(om*d+f)>.25),1.) if fa!='fuz' else np.where(eg>.6,.45+.9*(np.sin(om*d*1.4+f)>.3),1.);b=b*csil
        heb=np.exp(-d/.10);col=(c0*(1-heb)+np.float32([1,.95,.85])*heb)[None]*(1-np.clip(eg,0,1)[:,None])+c1[None]*np.clip(eg,0,1)[:,None]
        for j in range(len(idx)-1):
            a0,a1=(j/(len(idx)-1))**2.0,((j+1)/(len(idx)-1))**2.0;w=(.62+.42*a1)*3.4/zz*vas
            rez=np.where(rg_.random(n)<.5,.45,1.5) if fa=='fuz' else np.ones(n);t_=np.clip(.35+.65*j/len(idx),0,1);cc=col*t_+c1[None]*(1-t_)
            S.append(np.c_[x2[j],y2[j],x2[j+1],y2[j+1],w,cc*(b*a0*ere)[:,None]*rez[:,None],cc*(b*a1*ere)[:,None]*rez[:,None],zz])
        fej=np.c_[x2[-1],y2[-1],x2[-1]+.01,y2[-1],1.15*3.4/zz*vas,(col*.7+.3)*(b*5.5)[:,None],(col*.7+.3)*(b*5.5)[:,None],zz];S.append(fej)
    # a visítós: izzó fej és szóródó szikrák
    if .18<t<1.45:
        r=np.random.default_rng(5);n=260;te=.18+.84*np.sort(r.random(n));d=t-te;le=r.uniform(.12,.42,n);a=(d>0)&(d<le);p=rakpoz(te);v=r.normal(0,.16,(n,3))+[0,.35,0]
        q0=p+v*d[:,None]+np.c_[0*d,.6*d**2,0*d];q1=p+v*(d-.03)[:,None]+np.c_[0*d,.6*(d-.03)**2,0*d];xa,ya=vet(q1);xb,yb=vet(q0);b=(1-d/le)*2.6;c=np.float32([1,.62,.22])
        S.append(np.c_[xa,ya,xb,yb,np.full(n,1.25),c*(b*.4)[:,None],c*b[:,None],q0[:,2]][a])
        if t<1.02:
            h=rakpoz(np.array([t-.03,t]));xh,yh=vet(h);S.append(np.float32([[xh[0],yh[0],xh[1],yh[1],3.2,5,3.4,1.6,9,8,6,3.3]]))
    return np.ascontiguousarray(np.concatenate(S),'f4') if S else None
rf=np.random.default_rng(9);FTEX=[]
for k in range(5):
    a=sum(cv2.resize(rf.standard_normal((m,m)).astype('f4'),(256,256),interpolation=cv2.INTER_CUBIC)*w for m,w in((5,1.),(10,.6),(22,.35),(50,.18)));yy,xx=np.mgrid[-1:1:256j,-1:1:256j];FTEX.append((np.clip(.5+.38*a,0,1)*np.clip(1-np.hypot(xx,yy),0,1)**1.1).astype('f4'))
def fust(t,Lk):
    A=np.zeros((H//q,W//q,3),'f4')
    for k,(t0,x,y,z,v0,n,sz,el,fa) in enumerate(ROB):
        d=t-t0
        if d<.03:continue
        r=np.random.default_rng(k+70)
        for j in range(9):
            o=r.normal(0,.30,3)*(.35+min(d,1.4))*(.35 if fa=='pici' else 1);px=x+o[0]+.05*d;py=y+o[1]+.02*d-.05*d;R=(.22+.55*(1-np.exp(-d/.8)))*(.45 if fa=='pici' else 1)*F/z/q;su=(1-np.exp(-d/.10))*np.exp(-d/2.6)*.20
            cx,cy=(px/z*F+540)/q,(py/z*F+HZ)/q;M=cv2.getRotationMatrix2D((128,128),r.uniform(0,360)+d*r.uniform(-14,14),R/128);M[:,2]+=[cx-128,cy-128];m=cv2.warpAffine(FTEX[(k+j)%5],M,(W//q,H//q))
            li=np.float32([.010,.011,.016])
            for (lx,ly,lz,c) in Lk:li=li+c*(.050/(.35+(px-lx)**2+(py-ly)**2+(z-lz)**2))
            A+=m[...,None]*li*su*3
    return cv2.resize(cv2.GaussianBlur(A,(0,0),1.2),(W,H),interpolation=cv2.INTER_CUBIC)
def fenyek(t):
    o=[]
    for k,(t0,x,y,z,v0,n,sz,el,fa) in enumerate(ROB):
        v,s=ero(k,t);d=max(t-t0,0)
        if v+s>.004:o.append((x,y+.25*d*d*.5,z,np.float32([1,.93,.82])*v+np.float32(SZIN[sz][0])*s*4.2))
    if .18<t<1.02:p=rakpoz(np.array(t));o.append((p[0],p[1],p[2],np.float32([1,.62,.25])*.55*(1+.25*np.sin(t*90))))
    return o
def szoba(t,Lk):
    E=np.zeros((H,W,3),'f4')
    for lx,ly,lz,c in Lk:
        dx,dy,dz=lx-PX,ly-PY,lz-Z;d2=dx*dx+dy*dy+dz*dz;nl=(dx*n0[...,0]+dy*n0[...,1]+dz*n0[...,2])/np.sqrt(d2);nl=np.clip(.22+.78*nl,0,1)
        e=nl/(.30+d2)
        # a takaró árnyéka a padlón: a fényből a padlópontba tartó sugár elhalad-e a takaró mellett
        u=np.clip((ZT-lz)/(Z-lz+1e-3),0,1);hx=lx+(PX-lx)*u;hy=ly+(PY-ly)*u;ta=np.exp(-(((hx+.46*ZT/3.7)/(.20+.22*np.clip(hy-.0,0,1)))**2)**2)*sm(-.42,-.25,hy)*pad*(Z>ZT)*(lz<ZT);e=e*(1-.6*ta)
        E+=e[...,None]*c
    return ALB*E*1.05
# --- konfetti
KN=2600;rk=np.random.default_rng(77);KT0=4.75
KSZ=np.float32([[.95,.45,.03],[.80,.02,.03],[.03,.14,.90],[.02,.50,.10],[.85,.07,.38],[.85,.85,.88],[.08,.48,.90],[1.,.66,.05]])
KP=dict(z=rk.uniform(1.25,4.7,KN)**1.0,t0=KT0+rk.gamma(1.6,.85,KN)+rk.uniform(0,.15,KN),v=rk.uniform(.62,1.05,KN),f=rk.uniform(0,6.28,(KN,4)),om=rk.uniform(3.5,9.5,KN)*rk.choice([-1,1],KN),am=rk.uniform(.05,.16,KN),sz=KSZ[rk.integers(0,8,KN)],a=rk.uniform(.013,.022,KN),b=rk.uniform(.008,.013,KN),fem=rk.random(KN)<.4)
KP['x']=rk.uniform(-.62,.62,KN)*KP['z']*.62;KP['ang']=rk.uniform(0,6.28,KN)
ytop=-1.0*KP['z']*HZ/F-.12;KP['yt']=ytop;TESES=(0.992-ytop)/KP['v']+KP['t0']
def konf(t,Lk,EF):
    d=t-KP['t0'];a=(d>0)&(KP['z']>1.2)
    if not a.any():return None
    K={k:v[a] for k,v in KP.items()};d=d[a];tl=TESES[a];fd=np.minimum(d,tl-K['t0']);fold=t>=tl;f=K['f']
    x=K['x']+K['am']*np.sin(2.1*fd+f[:,0])+.4*K['am']*np.sin(5.3*fd+f[:,1]);y=K['yt']+K['v']*fd+.35*K['am']*np.cos(4.2*fd+f[:,0]);y=np.where(fold,.992,np.minimum(y,.99));z=K['z']+.6*K['am']*np.sin(1.7*fd+f[:,2])
    th=K['om']*fd+f[:,3];ps=K['ang']+.8*np.sin(1.3*fd+f[:,1])
    e1=np.stack([np.cos(ps),np.sin(ps)*.35,np.sin(ps)],1);e1/=np.linalg.norm(e1,axis=1,keepdims=True);h=np.cross(e1,[0.,1,0]);h/=np.linalg.norm(h,axis=1,keepdims=True);w_=np.cross(e1,h);e2=h*np.cos(th)[:,None]+w_*np.sin(th)[:,None]
    fe1=np.stack([np.cos(ps),0*ps,np.sin(ps)],1);fe2=np.stack([-np.sin(ps),0*ps,np.cos(ps)],1);e1=np.where(fold[:,None],fe1,e1);e2=np.where(fold[:,None],fe2,e2);nn=np.cross(e1,e2)
    P=np.stack([x,y,z],1);A=e1*K['a'][:,None];B=e2*K['b'][:,None]
    ny=np.stack([P-A-B,P+A-B,P+A+B,P-A+B],1);sx,sy=vet(ny)
    # fény: meleg lámpás balról, hold jobbról, lágy szobafény, tűzijáték
    E=np.tile(np.float32([.05,.045,.055]),(len(x),1));V=-P/np.linalg.norm(P,axis=1,keepdims=True)
    for lx,ly,lz,c in [(-1.0,.35,3.4,np.float32([1,.52,.18])*.75),(1.1,-.9,4.2,np.float32([.35,.55,1.])*1.6),(-.1,-.2,.2,np.float32([1,.9,.8])*1.25)]+list(Lk):
        l=np.array([lx,ly,lz])-P;d2=(l*l).sum(1);l/=np.sqrt(d2)[:,None];nl=np.abs((nn*l).sum(1));hh=l+V;hh/=np.linalg.norm(hh,axis=1,keepdims=True)+1e-6;sp=np.abs((nn*hh).sum(1))**60*np.where(K['fem'],7.,.5);E=E+c[None]*((nl*.85+.12)/(.35+d2))[:,None];K['sz']=K['sz']+0;K.setdefault('sp',np.zeros((len(x),3)));K['sp']=K['sp']+c[None]*(sp/(.35+d2))[:,None]
    col=K['sz']*E+K['sp']*(.35+.65*K['sz'])
    o=np.argsort(-z);return np.concatenate([sx[...,None],sy[...,None]],2).reshape(len(x),8)[o],col[o],z[o],fold[o]
def bloom(im):
    s=np.clip(im-.55,0,None);o=0;k=cv2.resize(s,(W//2,H//2),interpolation=cv2.INTER_AREA)
    for sg,w in((2.5,.32),(8,.16),(26,.085),(80,.05)):
        o=o+cv2.GaussianBlur(k,(0,0),sg)*w if sg<20 else o+cv2.resize(cv2.GaussianBlur(cv2.resize(k,(W//8,H//8),interpolation=cv2.INTER_AREA),(0,0),sg/4),(W//2,H//2),interpolation=cv2.INTER_LINEAR)*w
    return cv2.resize(o,(W,H),interpolation=cv2.INTER_LINEAR)
FENY=pad*np.clip(ALB.mean(2)*2.2,.1,1)*sm(1300,1360,Y)*(.12+.88*sm(1890,1620,Y))
def kocka(i):
    t=i/FPS;Lk=fenyek(t);im=BG.copy()
    if Lk:im=im+szoba(t,Lk)
    sz=np.zeros((H,W,3),'f4');S=szikrak(t)
    if S is not None:L.vonal(sz,W,H,S,len(S),TAK)
    if S is not None:                             # tükröződés a fényes padlón
        tu=np.zeros((H,W,3),'f4');M=S.copy();
        for a,b in((0,1),(2,3)):M[:,b]=HZ+(2*F/S[:,11]-(S[:,b]-HZ))     # tükörkép a padló síkjában
        M[:,4]*=3.2;M=np.ascontiguousarray(M[(M[:,1]>1300)&(M[:,1]<2300)]);
        if len(M):L.vonal(tu,W,H,M,len(M),TAK)
        tu=cv2.blur(tu,(5,71));tu=cv2.GaussianBlur(tu,(0,0),3);im=im+tu*FENY[...,None]*.55
    im=im+fust(t,Lk)*(1-.85*TK[...,None])+sz
    if t>KT0:
        al=np.zeros((H,W),'f4');rg=np.zeros((H,W,3),'f4');NS=5;ko=[np.zeros((H,W,3),'f4') for _ in range(2)];ka=[np.zeros((H,W),'f4') for _ in range(2)];arny=np.zeros((H,W),'f4')
        for s in range(NS):                       # bemozdulás: öt részidő
            k=konf(t+(s/NS-.4)*.5/FPS,Lk,None)
            if k is None:continue
            q4,col,z,fo=k;kz=z<1.75
            for g,mk in((0,~kz),(1,kz)):
                D=np.c_[q4,col,np.ones(len(z)),z][mk].astype('f4')
                if len(D):
                    a=np.zeros((H,W),'f4');r_=np.zeros((H,W,3),'f4');L.lapok(r_,a,W,H,np.ascontiguousarray(D),len(D),TAK);ko[g]+=r_/NS;ka[g]+=a/NS
            if s==2 and fo.any():
                D=np.c_[q4+np.tile([3,2.5],4),0*col,np.ones(len(z)),z-.02][fo].astype('f4');L.lapok(rg,arny,W,H,np.ascontiguousarray(D),len(D),TAK)
        im*=(1-.5*cv2.GaussianBlur(arny,(0,0),2)[...,None]);im=im*(1-ka[0][...,None])+ko[0]
        ko[1]=cv2.GaussianBlur(ko[1],(0,0),3.2);ka[1]=cv2.GaussianBlur(ka[1],(0,0),3.2);im=im*(1-ka[1][...,None])+ko[1]
    im=im+bloom(im)
    im=np.where(im>.7,.7+.3*(1-np.exp(-(im-.7)/.75)),im);m=im.max(2,keepdims=True)
    r=np.random.default_rng(i);return ((np.clip(im,0,1)**(1/2.2)+r.normal(0,.004,(H,W,1)))*255+.5).clip(0,255).astype('u1')
if __name__=='__main__':
    if sys.argv[1]=='nez':
        import time;a=time.time()
        with Pool(2) as p:R=p.map(kocka,[int(float(x)*24) for x in sys.argv[2:]])
        print(round((time.time()-a)/len(R),2),'mp/kocka (2 szalon)');c=np.hstack([cv2.resize(r,(540,960),interpolation=cv2.INTER_AREA) for r in R[:4]]);
        if len(R)>4:c=np.vstack([c,np.hstack([cv2.resize(r,(540,960),interpolation=cv2.INTER_AREA) for r in R[4:8]])])
        cv2.imwrite('nez.jpg',c[...,::-1]);cv2.imwrite('nagy.png',R[int(len(R)/2)][...,::-1])
    else:
        ff=subprocess.Popen(f'ffmpeg -loglevel error -y -f rawvideo -pix_fmt rgb24 -s {W}x{H} -r 24 -i - -c:v libx264 -crf 14 -preset fast -pix_fmt yuv420p {sys.argv[1]}'.split(),stdin=subprocess.PIPE)
        with Pool(2) as p:
            for k in p.imap(kocka,range(N),chunksize=4):ff.stdin.write(k.tobytes())
        ff.stdin.close();ff.wait()
