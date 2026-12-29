"""Szilveszteri effektek a padlásra: visítós rakéta, tűzijáték (fénye a szobán, tükröződés a padlón, pattogó szikrák, füst), konfettieső. Lineáris RGB, 1080x1920."""
import cv2,numpy as np,sys,ctypes as C,subprocess
from multiprocessing import Pool
W,H,FPS=1080,1920,24;F=1700.;HZ=960.;N=368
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
TAK0=np.where(TK>.5,ZT,99).astype('f4');TAK=TAK0           # csak a takaró takar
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
ROB=[(2.65,.80,-1.20,3.7,1.5,70,'feher',.7,'pici'),
 (5.72,-0.445,-1.334,3.6,3.8,420,'arany',1.6,'fuz'),
 (5.98,0.229,-0.918,3.9,3.6,420,'kek',1.35,'duplo'),
 (6.34,-0.631,-1.175,3.7,4.2,364,'arany',1.8,'palma'),
 (6.62,-0.127,-1.228,3.6,3.9,440,'voros',1.35,'szaturn'),
 (7.00,-0.780,-0.918,3.9,3.6,360,'lila',1.4,'valto'),
 (7.27,0.042,-1.398,3.6,3.9,430,'kek',1.35,'szaturn'),
 (7.70,-0.522,-1.045,3.7,3.5,324,'voros',1.5,'kereszt'),
 (8.10,0.134,-0.984,3.8,3.9,440,'zold',1.35,'duplo'),
 (8.45,-0.678,-1.271,3.6,3.5,324,'arany',1.5,'kereszt'),
 (8.80,-0.085,-1.122,3.6,3.7,360,'lila',1.4,'valto'),
 (9.18,-0.626,-0.984,3.8,3.8,430,'kek',1.35,'szaturn'),
 (9.52,-0.120,-1.120,3.4,4.6,620,'arany',2.0,'fuz')]
SZ2={2:'feher',3:'arany',4:'feher',5:'voros',6:'feher',7:'arany',8:'arany',9:'voros',10:'kek',11:'lila'}
from golyok import GX,GZ,GM,NG,NEV,KIL,RW,TG,GYUJT,DTG
KILO=[(t0-(.58 if k==0 else .40),t0,KIL[k]) for k,(t0,*_) in enumerate(ROB)]
SUB=5;DT=1/(FPS*SUB)
OSZ=.44
def szimul():
    R=[]
    for bi,(t0,x,y,z,v0,n,sz,el,fa) in enumerate(ROB):
        r=np.random.default_rng(bi+40);u=r.normal(size=(n,3));u/=np.linalg.norm(u,axis=1,keepdims=True);m=np.arange(n);sp=r.normal(1,.12 if fa not in('fuz','pici') else .27,(n,1))
        C0=np.tile(np.float32(SZIN[sz][0]),(n,1));C1=np.tile(np.float32(SZIN[sz][1]),(n,1));B0=np.float32(SZIN[SZ2.get(bi,sz)][0]);B1=np.float32(SZIN[SZ2.get(bi,sz)][1]);szet=None
        if fa=='duplo':b=m%5<2;sp=np.where(b[:,None],.50*r.normal(1,.05,(n,1)),r.normal(1,.05,(n,1)));C0[b],C1[b]=B0,B1              # mag és héj
        if fa=='szaturn':                                                                                          # gömb, körülötte ferde gyűrű
            b=m%7<4;a=r.uniform(0,6.283,n);N=np.array([.42*(-1)**bi,.62,.66]);N/=np.linalg.norm(N);e1=np.cross(N,[0,0,1.]);e1/=np.linalg.norm(e1);e2=np.cross(N,e1);u[b]=(np.cos(a)[:,None]*e1+np.sin(a)[:,None]*e2)[b];sp=np.where(b[:,None],1.25*r.normal(1,.018,(n,1)),.55*r.normal(1,.07,(n,1)));C0[b],C1[b]=B0,B1
        if fa=='kereszt':g=m//9;U=r.normal(size=(n,3));U/=np.linalg.norm(U,axis=1,keepdims=True);u=U[g];sp=r.normal(1,.10,(n,1))[g];szet=r.normal(size=(n,3));szet/=np.linalg.norm(szet,axis=1,keepdims=True);szet*=v0*.36*r.normal(1,.12,(n,1));B=(B0,B1);C1=np.tile(B1,(n,1))      # minden csillag újra szétrobban
        if fa=='palma':g=m//26;U=r.normal(size=(n,3));U[:,1]=-np.abs(U[:,1])*.9-.15;U/=np.linalg.norm(U,axis=1,keepdims=True);u=U[g]+r.normal(0,.028,(n,3));sp=(r.normal(1,.10,(n,1))[g])*(1-.34*r.random((n,1))**1.6)
        v=u*v0*sp;p=np.tile(np.array([x,y,z],float),(n,1));k=int((el*1.5+.6)/DT);T=np.zeros((k,n,3),'f4')
        dr=2.7 if fa not in('fuz','palma') else 2.1;gr=1.15 if fa not in('fuz','palma') else 1.5
        for i in range(k):
            if szet is not None and i==int(OSZ/DT):v=v*.35+szet
            T[i]=p;v+=(-dr*v*(.45+.55*np.linalg.norm(v,axis=1,keepdims=True)/v0)+[0,gr,0])*DT;p=p+v*DT
            a=(p[:,1]>.985)&(v[:,1]>0);v[a,1]*=-.38;v[a,0]*=.7;v[a,2]*=.7;p[a,1]=.985;a=p[:,2]>4.95;v[a,2]*=-.3;p[a,2]=4.95;p[:,2]=np.maximum(p[:,2],1.1)
        R.append((T,r.uniform(.62,1.25,n)*el,r.uniform(0,6.28,n),r.uniform(18,40,n),r.uniform(.6,1.25,n),C0,C1,B0,B1))
    return R
SIM=szimul()
def vet(p):return p[...,0]/p[...,2]*F+540,p[...,1]/p[...,2]*F+HZ
def ero(k,t):        # robbanás fénye az időben
    t0,x,y,z,v0,n,sz,el,fa=ROB[k];d=t-t0
    if d<0:return 0,0
    return 5.5*np.exp(-d/.045)*(n/360),(1-np.exp(-d/.03))*np.exp(-(d/(el*.62))**2)*(n/360)*(1+.10*np.sin(d*61)+.07*np.sin(d*97))
def rakpoz(k,t):
    ts,te,b=KILO[k];_,x,y,z=ROB[k][:4];i=int(ts/DTG);a=np.array([GX[i,b],1-2*RW,GZ[i,b]]);v=np.array([x,y,z]);s=np.clip((t-ts)/(te-ts),0,1);e=1-(1-s)**1.6
    p=a+(v-a)*np.asarray(e)[...,None]
    if k==0:p=p+np.stack([.05*np.sin(s*24)*s*(1-s),0*s,0*s],-1)*2
    return p
GOR=11.48;_g=np.random.default_rng(61);GN=5200;_s=_g.random(GN);GO=dict(z=np.full(GN,3.7),t=GOR+(_g.random(GN)**1.05)*4.6,l=_g.uniform(.75,1.7,GN),vx=_g.normal(0,.045,GN),vy=_g.uniform(.05,.30,GN),f=_g.uniform(0,6.28,GN),o=_g.uniform(20,45,GN),b=_g.uniform(.35,1.1,GN)**1.4)
GO['x']=(694+_s*372-540)/F*3.7;GO['y']=(168-_s*96-HZ)/F*3.7;GO['t']=np.maximum(GO['t'],GOR+.55*_s+_g.uniform(0,.1,GN))      # végigfut a gerendán a gyújtás
gore=lambda t:sm(GOR,GOR+.7,t)*(.92+.08*np.sin(t*41)+.05*np.sin(t*67))
def szikrak(t):
    S=[]
    for k,(t0,x,y,z,v0,n,sz,el,fa) in enumerate(ROB):
        d=t-t0
        if d<0 or d>el*1.5+.4:continue
        T,le,f,om,fe,c0,c1,B0,B1=SIM[k];hn=int({'fuz':.34,'palma':.55}.get(fa,.15)/DT)
        if fa=='valto':q_=sm(.42,.55,d/el);c0=c0*(1-q_)+B0*q_;c1=c1*(1-q_)+B1*q_
        if fa=='kereszt' and d>OSZ:c0=np.tile(B0,(n,1));hn=min(hn,int((d-OSZ)/DT)+1)
        i1=min(int(d/DT)+SUB//2,len(T)-1);idx=np.unique(np.linspace(max(0,i1-hn),i1,16).astype(int))
        rg_=np.random.default_rng(int(d*24)+k*99);vas=np.where(np.arange(n)%3==0,1.25,.8);ere=3.6 if fa=='fuz' else 3.9;x2,y2=vet(T[idx]);zz=T[i1,:,2];eg=d/le;b=np.clip(1.15-eg,0,1)**1.3*fe
        csil=np.where(eg>.55,.35+1.3*(np.sin(om*d+f)>.25),1.) if fa!='fuz' else np.where(eg>.6,.45+.9*(np.sin(om*d*1.4+f)>.3),1.);b=b*csil*(.32 if fa=='kereszt' and d<OSZ else 1)*(.55 if fa=='palma' else 1)
        heb=np.exp(-d/.10);col=(c0*(1-heb)+np.float32([1,.95,.85])*heb)*(1-np.clip(eg,0,1)[:,None])+c1*np.clip(eg,0,1)[:,None]
        for j in range(len(idx)-1):
            a0,a1=(j/(len(idx)-1))**2.0,((j+1)/(len(idx)-1))**2.0;w=(.62+.42*a1)*3.4/zz*vas
            rez=np.where(rg_.random(n)<.5,.45,1.5) if fa=='fuz' else np.ones(n);t_=np.clip(.35+.65*j/len(idx),0,1);cc=col*t_+c1*(1-t_)
            S.append(np.c_[x2[j],y2[j],x2[j+1],y2[j+1],w,cc*(b*a0*ere)[:,None]*rez[:,None],cc*(b*a1*ere)[:,None]*rez[:,None],zz])
        fej=np.c_[x2[-1],y2[-1],x2[-1]+.01,y2[-1],1.15*3.4/zz*vas,(col*.7+.3)*(b*5.5)[:,None],(col*.7+.3)*(b*5.5)[:,None],zz];S.append(fej)
    # a visítós: izzó fej és szóródó szikrák
    for k,(ts,te_,b_) in enumerate(KILO):
        if not ts<t<te_+.45:continue
        r=np.random.default_rng(5+k);n=260 if k==0 else 220;te=ts+(te_-ts)*np.sort(r.random(n));d=t-te;le=r.uniform(.12,.42,n);a=(d>0)&(d<le);p=rakpoz(k,te);v=r.normal(0,.16,(n,3))+[0,.35,0]
        q0=p+v*d[:,None]+np.c_[0*d,.6*d**2,0*d];q1=p+v*(d-.03)[:,None]+np.c_[0*d,.6*(d-.03)**2,0*d];xa,ya=vet(q1);xb,yb=vet(q0);b=(1-d/le)*2.6;c=np.float32([1,.62,.22])
        S.append(np.c_[xa,ya,xb,yb,np.full(n,1.15),c*(b*.4)[:,None],c*b[:,None],q0[:,2]][a])
        if t<te_:
            h=rakpoz(k,np.array([t-.03,t]));xh,yh=vet(h);S.append(np.float32([[xh[0],yh[0],xh[1],yh[1],3.0,5,3.4,1.6,9,8,6,h[1,2]]]))
        if t-ts<.16:                                  # indulás: szikraszökőkút a golyón
            n=60;u=r.normal(size=(n,3))*[.5,.35,.5]-[0,.9,0];g=t-ts;P0=rakpoz(k,np.array(ts));xa,ya=vet(P0+u*max(g-.04,0));xb,yb=vet(P0+u*g);b=np.full(n,3*(1-g/.16));S.append(np.c_[xa,ya,xb,yb,np.full(n,1.1),c*b[:,None]*.5,c*b[:,None],np.full(n,P0[2]-.05)])
    if t>GOR:
        d=t-GO['t'];a=(d>0)&(d<GO['l'])
        if a.any():
            G={k:v[a] for k,v in GO.items()};d=d[a];q=d/G['l'];po=lambda d:np.c_[G['x']+G['vx']*d,G['y']+G['vy']*d+.55*d*d,G['z']+0*d]
            p0=po(d);p1=po(np.maximum(d-.055-.03*G['b'],0));xa,ya=vet(p1);xb,yb=vet(p0);b=(1-q)**.8*(.55+.9*(np.sin(d*G['o']+G['f'])>-.1))*G['b']*3.1;c=np.float32([1,.90,.66])*(1-q[:,None])+np.float32([1,.46,.12])*q[:,None]
            S.append(np.c_[xa,ya,xb,yb,(1.0+.5*G['b'])*3.4/p0[:,2]*.62,c*(b*.25)[:,None],c*b[:,None],p0[:,2]])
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
            o=r.normal(0,.30,3)*(.35+min(d,1.4))*(.35 if fa=='pici' else 1);px=x+o[0]+.05*d;py=y+o[1]+.02*d-.05*d;R=(.22+.55*(1-np.exp(-d/.8)))*(.45 if fa=='pici' else 1)*F/z/q;su=(1-np.exp(-d/.10))*np.exp(-d/1.5)*.12
            cx,cy=(px/z*F+540)/q,(py/z*F+HZ)/q;M=cv2.getRotationMatrix2D((128,128),r.uniform(0,360)+d*r.uniform(-14,14),R/128);M[:,2]+=[cx-128,cy-128];m=cv2.warpAffine(FTEX[(k+j)%5],M,(W//q,H//q))
            li=np.float32([.010,.011,.016])
            for (lx,ly,lz,c) in Lk:li=li+c*(.050/(.35+(px-lx)**2+(py-ly)**2+(z-lz)**2))
            A+=m[...,None]*li*su*3
    return cv2.resize(cv2.GaussianBlur(A,(0,0),1.2),(W,H),interpolation=cv2.INTER_CUBIC)
ego=lambda t:sm(TG,TG+.35,t)*(1+1.3*np.exp(-np.clip(t-TG-.2,0,9)/.28))
nyit=lambda t:0*t
def fenyek(t):
    o=[]
    for k,(t0,x,y,z,v0,n,sz,el,fa) in enumerate(ROB):
        v,s=ero(k,t);d=max(t-t0,0)
        if v+s>.004:o.append((x,y+.25*d*d*.5,z,np.float32([1,.93,.82])*v+np.float32(SZIN[sz][0])*s*4.2))
    for k,(ts,te,b) in enumerate(KILO):
        if ts<t<te:p=rakpoz(k,np.array(t));o.append((p[0],p[1],p[2],np.float32([1,.62,.25])*.45*(1+.25*np.sin(t*90))))
    e=float(ego(t));o.append((.0,.62,2.75,np.float32([.10,.34,1.])*(.05*sm(4.7,6.,t)+.30*e)*(1+.05*np.sin(t*23)+.04*np.sin(t*37))))
    o.append((-.30,.90,3.55,np.float32([.10,.36,1.])*.30*nyit(t)))
    if t>GOR:
        for x_ in(760,960):o.append(((x_-540)/F*3.7,(300-HZ)/F*3.7,3.45,np.float32([1,.72,.36])*.42*gore(t)))
    return o
KOR=np.load('kor2.npy')
KKT=[1.]
def takaro(t):
    b=t-81/24;top=np.interp(b,[0,.5,1.,1.5,4.5,5.,5.5,6.,6.5],[183,179,168,159,161,167,169,178,183])/444*1920;k=(1412-top)/(1412-791.);KKT[0]=k
    if k<1.004:return TK
    return cv2.remap(TK,X,np.where(Y<1412,1412-(1412-Y)/k,Y).astype('f4'),cv2.INTER_LINEAR)
XQ,YQ=X[::2,::2],Y[::2,::2];PXh,PYh,Zh,TKh,padh,ABh=[np.ascontiguousarray(a[::2,::2]) for a in(PX,PY,Z,TK,pad,ABL)];n0h=np.ascontiguousarray(n0[::2,::2])
def szoba(t,Lk,im,i,TK):
    h=cv2.resize(im,(W//2,H//2),interpolation=cv2.INTER_AREA);bl=cv2.resize(cv2.GaussianBlur(cv2.resize(h,(W//8,H//8),interpolation=cv2.INTER_AREA),(0,0),20),(W//2,H//2),interpolation=cv2.INTER_LINEAR)
    cx,cy,R=KOR[i];u=(XQ-cx)/R;v=(YQ-cy)/R;q=u*u+v*v;ok=np.clip((1-np.sqrt(q))*R/7,0,1)[...,None];sn=np.stack([u,v,-np.sqrt(np.clip(1-q,0,1))],2);kk=KKT[0];tm=TK[::2,::2][...,None];nw=n0h if kk<1.004 else cv2.remap(n0h,XQ/2,(np.where(YQ<1412,1412-(1412-YQ)/kk,YQ)/2).astype('f4'),cv2.INTER_LINEAR);n=n0h*(1-tm)+nw*tm if kk>=1.004 else n0h;n=n*(1-ok)+sn*ok;tkh=TK[::2,::2];zb=np.where(tkh>.02,Zh*(1-tkh)+ZT*tkh,Zh);z=zb*(1-ok[...,0])+ZT*ok[...,0];px=(XQ-540)/F*z;py=(YQ-HZ)/F*z
    E=np.zeros((H//2,W//2,3),'f4')
    for lx,ly,lz,c in Lk:
        dx,dy,dz=lx-px,ly-py,lz-z;d2=dx*dx+dy*dy+dz*dz;nl=(dx*n[...,0]+dy*n[...,1]+dz*n[...,2])/np.sqrt(d2);e=np.clip(.22+.78*nl,0,1)/(.30+d2)
        u_=np.clip((ZT-lz)/(Zh-lz+1e-3),0,1);hx=lx+(PXh-lx)*u_;hy=ly+(PYh-ly)*u_;ta=np.exp(-(((hx+.46*ZT/3.7)/(.20+.22*np.clip(hy,0,1)))**2)**2)*sm(-.42,-.25,hy)*padh*(Zh>ZT)*(lz<ZT);E+=(e*(1-.6*ta))[...,None]*c
    E=cv2.resize(E,(W,H),interpolation=cv2.INTER_LINEAR);bl=cv2.resize(bl,(W,H),interpolation=cv2.INTER_LINEAR);okf=cv2.resize(ok[...,0],(W,H))[...,None]
    a=np.clip(im/(bl*1.15+.035),0,2.2)*np.float32([.30,.235,.19]);a=a*(1-TK[...,None])+TK[...,None]*np.clip(im*3.0+np.float32([.04,.002,.003]),0,.7);a=a*(1-okf)+okf*np.clip(im*1.7+.02,0,.6);a*=(1-ABL[...,None])
    g=a*E*.95;go=g*.62;go=go/(1+go.max(2,keepdims=True)*2.6);return g*(1-okf)+go*okf
# --- konfetti
import poko
KN=2700;rk=np.random.default_rng(77);KT0=11.96
KSZ=np.float32([[.95,.45,.03],[.80,.02,.03],[.03,.14,.90],[.02,.50,.10],[.85,.07,.38],[.85,.85,.88],[.08,.48,.90],[1.,.66,.05]])
KP=dict(z=np.where(rk.random(KN)<.22,rk.uniform(1.3,2.6,KN),rk.uniform(2.6,4.8,KN)),t0=KT0+rk.gamma(1.5,.60,KN)+rk.uniform(0,.15,KN),v=rk.uniform(.62,1.05,KN),f=rk.uniform(0,6.28,(KN,4)),om=rk.uniform(3.5,9.5,KN)*rk.choice([-1,1],KN),am=rk.uniform(.05,.16,KN),sz=KSZ[rk.integers(0,8,KN)],a=rk.uniform(.013,.022,KN),b=rk.uniform(.008,.013,KN),fem=rk.random(KN)<.4)
KP['x']=rk.uniform(-.62,.62,KN)*KP['z']*.62;KP['ang']=rk.uniform(0,6.28,KN)
ytop=-1.0*KP['z']*HZ/F-.12;KP['yt']=ytop;KP['zs']=np.arange(KN)<620;_n=620;KP['z'][:_n]=rk.uniform(2.7,3.7,_n);KP['x'][:_n]=(rk.uniform(400,560,_n)-540)/F*KP['z'][:_n];KP['yt'][:_n]=(rk.uniform(205,275,_n)-HZ)/F*KP['z'][:_n];KP['t0'][:_n]=poko.TE+.05+rk.random(_n)**1.7*.75;KP['ki']=np.where(KP['zs'],rk.normal(.10,.30,KN),0.);ytop=KP['yt'];TESES=(0.992-ytop)/KP['v']+KP['t0']
def konf(t,Lk,EF):
    d=t-KP['t0'];a=(d>0)&(KP['z']>1.2)
    if not a.any():return None
    K={k:v[a] for k,v in KP.items()};d=d[a];tl=TESES[a];fd=np.minimum(d,tl-K['t0']);fold=t>=tl;f=K['f']
    x=K['x']+K['ki']*(1-np.exp(-1.6*fd))+K['am']*np.minimum(1,fd*2.5+(~K['zs']))*np.sin(2.1*fd+f[:,0])+.4*K['am']*np.sin(5.3*fd+f[:,1]);y=K['yt']+K['v']*fd+.35*K['am']*np.cos(4.2*fd+f[:,0]);y=np.where(fold,.992,np.minimum(y,.99));z=K['z']+.6*K['am']*np.sin(1.7*fd+f[:,2])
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
import gomb as gb
HEM=np.interp(np.arange(W),[255,330,370,440,475,520],[1404,1402,1404,1402,1396,1390]).astype('f4')
def emel(im,a,t):
    """takaró szélének megemelése (csak helykitöltő; a filmben a Muse mozgatja)"""
    if a<.01:return im,None
    c=np.arange(W);lf=a*128*np.exp(-np.abs((c-398)/92)**2.6);x0,x1=250,560;y0,y1=960,1440
    xx=X[y0:y1,x0:x1];yy=Y[y0:y1,x0:x1];he=HEM[None,x0:x1];l=lf[None,x0:x1].astype('f4');to=he-430
    src=np.where(yy<he-l,to+(yy-to)*430/(430-l),yy);src=np.where(yy<to,yy,src);r=cv2.remap(im,xx,src.astype('f4'),cv2.INTER_LINEAR);tm=cv2.remap(TK,xx,src.astype('f4'),cv2.INTER_LINEAR)
    ny=np.clip((yy-(he-l))/2.5,0,1)*np.clip((he+3-yy)/3,0,1)*np.clip((l-6)/14,0,1);ny=cv2.GaussianBlur(ny.astype('f4'),(0,0),1.)
    u=np.clip((yy-(he-l))/np.maximum(l,1),0,1);zaj=.75+.25*np.sin(xx*.09+3*np.sin(yy*.05-t*9)+t*5)*np.sin(yy*.07-t*11+xx*.03)
    Ene=np.float32([.10,.42,1.])[None,None]*((.55+1.5*u**1.5)*zaj)[...,None]+np.float32([.55,.75,1.])*(u**4*1.3)[...,None]
    sz=np.exp(-np.clip(he-l-yy,0,999)/16)*tm*(l/128);r=r+sz[...,None]*np.float32([.10,.26,1.])*.8
    o=im.copy();k=r*(1-ny[...,None])+Ene*ny[...,None];o[y0:y1,x0:x1]=k
    return o,(ny,(y0,y1,x0,x1))
LR=np.random.default_rng(8);LN=11500;Lb=LR.integers(0,NG,LN);Lt=LR.uniform(0,16.6,LN);Ll=LR.uniform(.22,.52,LN);La=LR.uniform(0,6.283,LN);Lf=LR.uniform(0,6.28,LN);Lm=LR.random(LN)
from golyok import T0,EL,CEL
VR=np.random.default_rng(55);VN=5200;Ve=VR.integers(0,len(EL),VN);Vu=VR.random(VN);Vt=VR.uniform(TG,16.6,VN);Vl=VR.uniform(.22,.55,VN);Vf=VR.uniform(0,6.28,VN);Vm=VR.random(VN)
EA=np.array([CEL[a] for a,b in EL]);EB=np.array([CEL[b] for a,b in EL])
def vonalak(t):                                   # izzó energiacsík a golyók között: ettől olvasható a szám
    e=float(ego(t))
    if e<=0:return None,None
    k=sm(0,1,np.clip((t-TG)/.30-np.linspace(0,.35,len(EL)),0,1));P=EA;Q=EA+(EB-EA)*k[:,None];y=1-RW*.45;f=lambda p:(p[:,0]*F/p[:,1]+540,y*F/p[:,1]+HZ,F/p[:,1])
    x0,y0,s0=f(P);x1,y1,s1=f(Q);b=(.85+.15*np.sin(t*21+np.arange(len(EL))*1.7))*min(e,1.9);z=EA[:,1]-.02;r=[]
    for w,c in((.0065,(.75,.95,1.6)),(.016,(.05,.24,1.1))):c=np.float32(c);r.append(np.c_[x0,y0,x1,y1,w*s0,c*b[:,None],c*b[:,None],z])
    d=t-Vt;a=(d>0)&(d<Vl);d,l,q_,u,ff,m=d[a],Vl[a],Ve[a],Vu[a],Vf[a],Vm[a];q=d/l;p=EA[q_]+(EB[q_]-EA[q_])*u[:,None];s=F/p[:,1];X0=(p[:,0]+.012*np.sin(ff+t*12+q*5)*q)*s+540;Y0=(y-(.055+.075*m)*q)*s+HZ;dl=(.016+.024*(1-q))*s
    bb=np.sin(np.pi*np.clip(q*1.02+.06,0,1))**1.1*.36;c=np.float32([.40,.72,1.])*(1-q[:,None])**1.6+np.float32([.02,.15,1.])*(1-(1-q[:,None])**1.6)
    return np.ascontiguousarray(np.concatenate(r),'f4'),np.ascontiguousarray(np.c_[X0,Y0-dl,X0,Y0,.0115*(1-.6*q)*s,c*(bb*.4)[:,None],c*bb[:,None],p[:,1]],'f4')
def lang(t):
    e=.42+.58*float(sm(TG-.1,TG+.3,t));d=t-Lt;a=(d>0)&(d<Ll)&(Lt>T0[Lb]+.12)&(Lm<e)
    if not a.any():return None
    d,l,b,an,f=d[a],Ll[a],Lb[a],La[a],Lf[a];i=(Lt[a]/DTG).astype(int);ie=int(t/DTG);w=.35;x=GX[i,b];z=GZ[i,b];q=d/l
    gx=GX[ie,b];gz=GZ[ie,b];x=x*w+gx*(1-w) if t>TG else x*.75+gx*.25;z=z*w+gz*(1-w) if t>TG else z*.75+gz*.25
    R=RW*.92;px=x+R*np.cos(an)*(1-.75*q);py=1-RW-R*np.sin(an)*.8-(.07+.05*e)*q*(.6+.7*Lm[a]/e)-.0;px=px+.012*np.sin(f+t*13+q*5)*q
    dl=.020+.022*(1-q);s=F/z;X0=px*s+540;Y0=(py)*s+HZ;b_=np.sin(np.pi*np.clip(q*1.02+.06,0,1))**1.1*(.30+.35*e);c=np.float32([.40,.70,1.])*(1-q[:,None])**1.5+np.float32([.03,.17,1.])*(1-(1-q[:,None])**1.5)
    return np.ascontiguousarray(np.c_[X0,Y0-dl*s,X0,Y0,(.0135*(1-.62*q))*s,c*(b_*.45)[:,None],c*b_[:,None],z],'f4')
FN=420;FR=np.random.default_rng(31);FP=dict(x=FR.uniform(-.62,.62,FN),z=FR.uniform(2.3,3.5,FN),t=FR.uniform(TG+.05,16,FN),l=FR.uniform(1.2,2.6,FN),v=FR.uniform(.25,.62,FN),f=FR.uniform(0,6.28,(FN,2)),g=FR.uniform(.5,1.2,FN))
def felszallo(t):
    d=t-FP['t'];a=(d>0)&(d<FP['l'])
    if not a.any():return None
    P={k:v[a] for k,v in FP.items()};d=d[a];q=d/P['l'];x=P['x']+.05*np.sin(1.9*d+P['f'][:,0]);y=.93-P['v']*d;s=F/P['z'];b=np.sin(np.pi*q)**.7*(.6+.4*np.sin(9*d+P['f'][:,1]))*3;c=np.float32([.35,.62,1.]);X0=x*s+540;Y0=y*s+HZ
    return np.ascontiguousarray(np.c_[X0,Y0+.4,X0,Y0-.4,.0027*s*P['g'],c*b[:,None],c*b[:,None],P['z']],'f4')
import poko
def alap(i):
    f=cv2.imread(f'alap/{i:03d}.png')[...,::-1];return (cv2.resize(f,(W,H),interpolation=cv2.INTER_LANCZOS4).astype('f4')/255)**2.2
def kocka(i):
    t=i/FPS;Lk=fenyek(t);im=alap(i);cx,cy,R_=KOR[i];r2=np.sqrt((X-cx)**2+(Y-cy)**2);TKt=takaro(t);TAK=np.where(r2<R_-1.5,2.2,np.where(TKt>.5,ZT,99)).astype('f4');OKM=np.clip((R_+1-r2)/5,0,1)[...,None]
    im=im.astype('f4')
    if Lk:im=(im+szoba(t,Lk,im,i,TKt)).astype('f4')
    sz=np.zeros((H,W,3),'f4');S=szikrak(t);ig=min(int(t/DTG),len(GX)-1);gx,gz=GX[ig],GZ[ig];el=T0<=t;eg=float(ego(t));e=.55+.45*min(eg,1)
    nf=float(nyit(t));add=gb.add_glow
    if nf>.01:add(im,400,1440,190*nf+40,62,gb.KEK,.9*nf,True)
    if S is not None:                             # tükröződés a fényes padlón
        tu=np.zeros((H,W,3),'f4');M=S.copy()
        for a,b in((0,1),(2,3)):M[:,b]=HZ+(2*F/S[:,11]-(S[:,b]-HZ))
        M[:,4]*=3.2;M=np.ascontiguousarray(M[(M[:,1]>1300)&(M[:,1]<2300)])
        if len(M):L.vonal(tu,W,H,M,len(M),TAK)
        tu=cv2.blur(tu,(5,71));tu=cv2.GaussianBlur(tu,(0,0),3);im=im+tu*FENY[...,None]*.55
    TA=TAK.copy();so=[k for k in np.argsort(-gz) if el[k]];hat=[];elo=[k for k in so if gz[k]<3.99]
    ny=None
    def rajz(im,k,vil=1.):
        s=F/gz[k];x=gx[k]*s+540;y=HZ+s;R=RW*s
        j=max(ig-2,0);v=np.hypot(GX[ig,k]-GX[j,k],GZ[ig,k]-GZ[j,k])/(2*DTG)*s/FPS*.5
        if v>5 and t<TG:                       # bemozdulás két részképpel
            j2=min(ig+2,len(GX)-1);im2=im.copy();gb.gomb(im,x,y-R,R,GM[ig,k],NEV[k],e);s2=F/GZ[j2,k];gb.gomb(im2,GX[j2,k]*s2+540,HZ+s2-RW*s2,RW*s2,GM[j2,k],NEV[k],e);x0,x1,y0,y1=max(0,int(x-90)),int(x+90),int(y-120),min(H,int(y+60));im[y0:y1,x0:x1]=(im[y0:y1,x0:x1]+im2[y0:y1,x0:x1])/2
        else:gb.gomb(im,x,y-R,R,GM[ig,k],NEV[k],e)
        return x,y,R
    if hat and ny is not None:                  # a takaró alatt lévők csak a nyílásban látszanak
        o=im.copy()
        for k in hat:rajz(o,k)
        m,(y0,y1,x0,x1)=ny;im[y0:y1,x0:x1]=im[y0:y1,x0:x1]*(1-m[...,None])+o[y0:y1,x0:x1]*m[...,None]
    for k in elo:s=F/gz[k];gb.folt(im,gx[k]*s+540,HZ+s,RW*s,e*(.40-.20*min(eg,1)));
    if eg>0:
        for k in elo:s=F/gz[k];add(im,gx[k]*s+540,HZ+s*(1-.3*RW),RW*s*1.2,RW*s*.7,gb.KEK,.20*eg)
    la=np.zeros((H,W,3),'f4');V1,V2=vonalak(t)
    if V1 is not None:L.vonal(im,W,H,V1,len(V1),TAK);L.vonal(la,W,H,V2,len(V2),TAK)
    Q=lang(t)
    if Q is not None:L.vonal(la,W,H,Q,len(Q),TAK);la=cv2.GaussianBlur(la,(0,0),1.6);im=im+la*.75
    for k in elo:
        s_=float(1-sm(3.78,3.97,gz[k]));o_=im.copy() if s_<1 else None;x,y,R=rajz(im,k)
        if s_<1:im=im*s_+o_*(1-s_)
        yy0,yy1,xx0,xx1=int(y-2*R),min(H,int(y)),max(0,int(x-R)),min(W,int(x+R));g=((X[yy0:yy1,xx0:xx1]-x)**2+(Y[yy0:yy1,xx0:xx1]-y+R)**2)<R*R;TA[yy0:yy1,xx0:xx1][g]=gz[k]-.03
        add(im,x,y-R,R*1.2,R*1.2,gb.KEK,.07*e)
    im=im+la*.42
    Q=felszallo(t)
    if Q is not None:L.vonal(sz,W,H,Q,len(Q),TA)
    if S is not None:L.vonal(sz,W,H,S,len(S),TA)
    P0=np.array([(600-540)/F*3.3,(340-HZ)/F*3.3,3.0]);fe=np.float32([1,1,1])
    for lx,ly,lz,c in Lk:fe=fe+c*(1.5/(.45+((np.array([lx,ly,lz])-P0)**2).sum()))
    fe=1+(fe-1)/(1+.22*(fe-1));im=poko.zsak(im,t,fe);im=poko.pok(im,t,fe)
    im=im+fust(t,Lk)*.55*(1-.80*np.maximum(TKt[...,None],OKM))+sz
    if t>KT0:
        NS=11;ko=[np.zeros((H,W,3),'f4') for _ in range(2)];ka=[np.zeros((H,W),'f4') for _ in range(2)];arny=np.zeros((H,W),'f4');rg=np.zeros((H,W,3),'f4')
        for s in range(NS):
            k=konf(t+(s/NS-.4)*.5/FPS,Lk,None)
            if k is None:continue
            q4,col,z,fo=k;kz=z<1.75
            for g,mk in((0,~kz),(1,kz)):
                D=np.c_[q4,col,np.ones(len(z)),z][mk].astype('f4')
                if len(D):
                    a=np.zeros((H,W),'f4');r_=np.zeros((H,W,3),'f4');L.lapok(r_,a,W,H,np.ascontiguousarray(D),len(D),TA);ko[g]+=r_/NS;ka[g]+=a/NS
            if s==NS//2 and fo.any():
                D=np.c_[q4+np.tile([3,2.5],4),0*col,np.ones(len(z)),z-.02][fo].astype('f4');L.lapok(rg,arny,W,H,np.ascontiguousarray(D),len(D),TA)
        im=im*(1-.5*cv2.GaussianBlur(arny,(0,0),2)[...,None]);im=im*(1-ka[0][...,None])+ko[0]
        ko[1]=cv2.GaussianBlur(ko[1],(0,0),3.2);ka[1]=cv2.GaussianBlur(ka[1],(0,0),3.2);im=im*(1-ka[1][...,None])+ko[1]
    im=im+bloom(im)*(1-.55*OKM)
    mx=im.max(2,keepdims=True);g=np.where(mx>.7,.7+.3*(1-np.exp(-(mx-.7)/1.1)),mx);hu=im*(g/np.maximum(mx,1e-4));im=np.where(im>.7,.7+.3*(1-np.exp(-(im-.7)/.9)),im);kv=.45*(1-float(sm(TG-.5,TG,t)));im=im*(1-kv)+hu*kv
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
