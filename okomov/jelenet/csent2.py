"""A csent gömbök – 2. rész: a lepel energiája megkeresi és feltölti a két gömböt, azok Oko után gurulnak."""
import cv2,numpy as np,subprocess,sys,gomb as g,csent as c,por,legnyomas as legny
PA3=por.allando('k3',range(0,168,8))
FPS=30; N2=262
# kimeneti kocka -> forráskocka (a lepel lebegése oda-vissza, így tovább tart a keresés)
IK=[0,45,75,95,115,130,148,166,204,262]; SK=[8,64,93,80,97,113,106,122,165,167]
def forras(o):
    i=max(0,min(len(IK)-2,np.searchsorted(IK,o,'right')-1)); u=(o-IK[i])/(IK[i+1]-IK[i])
    if 1<=i<=7: u=.5*u+.5*(u*u*(3-2*u))
    return SK[i]+(SK[i+1]-SK[i])*u
_k={}
def K3(n):
    n=int(np.clip(n,0,167))
    if n not in _k:
        if len(_k)>4: _k.pop(next(iter(_k)))
        _k[n]=np.clip(por.tiszta(cv2.imread(f'k3/{n:03d}.png'),PA3),0,255).astype(np.uint8)
    return _k[n]
DIS=cv2.DISOpticalFlow_create(1); yy,xx=np.mgrid[0:1280,0:720].astype(np.float32)
def kep(s):
    a=int(s); t=s-a
    if t<.06: return K3(a).astype(np.float32)
    if t>.94: return K3(a+1).astype(np.float32)
    A,B=K3(a),K3(a+1); f=DIS.calc(cv2.cvtColor(A,6),cv2.cvtColor(B,6),None)
    x=cv2.remap(A,xx-t*f[...,0],yy-t*f[...,1],1,borderMode=1).astype(np.float32); y=cv2.remap(B,xx+(1-t)*f[...,0],yy+(1-t)*f[...,1],1,borderMode=1).astype(np.float32); return x*(1-t)+y*t
nagy=lambda f:cv2.resize(f,(1080,1920),interpolation=cv2.INTER_CUBIC).astype(np.float32)/255
lin=lambda f:np.clip(f,0,1)[...,::-1]**2.2
PLATE=lin(nagy(K3(2).astype(np.float32))); _t=np.roll(PLATE,(38,-150),(0,1)); _m=np.zeros((1920,1080),np.float32); _m[1322:1412,470:640]=1; _m=cv2.GaussianBlur(_m,(0,0),7)[...,None]; PLATE=PLATE*(1-_m)+_t*_m; Y,X=np.mgrid[0:1920,0:1080].astype(np.float32); ss=g.ss
MASZK=(np.maximum(ss(505,640,X)*ss(1335,1385,Y),ss(330,650,X)*ss(1415,1500,Y)))[...,None]
PADLO=(np.maximum(ss(505,640,X)*ss(1335,1385,Y),ss(1425,1475,Y))).astype(np.float32); RES=(468.,1392.)                                   # a rés közepe
TAV=np.sqrt(((X-RES[0])/330)**2+((Y-RES[1]-20)/150)**2); FENY=np.exp(-TAV*1.05)[...,None]*ss(1290,1360,Y)[...,None]
SZOBA=np.exp(-np.sqrt(((X-RES[0])/900)**2+((Y-RES[1])/900)**2)*1.6)[...,None]
KEK=np.float32([.09,.33,1.]); VIL=np.float32([.55,.80,1.])
DE,GB=c.GOLYO; hely={}
for b in c.GOLYO: X_,D_,h_,M_=b['ki'][-1]; hely[b['n']]=dict(X=X_,D=D_,M=M_@b['M0'])
# események
MEG={'de':112,'gb':134}; CSATT=164; IND={'gb':176,'de':183}
def simazaj(t,mag,f):      # sima, ismételhető zaj -1..1
    i=int(np.floor(t*f)); u=t*f-i; u=u*u*(3-2*u); r=lambda k:np.random.default_rng(int(mag*7919+k)&0xffffffff).uniform(-1,1); return r(i)*(1-u)+r(i+1)*u
def golyo(n,o):   # világ helyzet + forgás + energia
    h=hely[n]; X_,D_,M=h['X'],h['D'],h['M']; t=(o-IND[n])/FPS
    x0,y0,_,_=c.vet(X_,D_,0); cel=(1190,1462) if n=='gb' else (1195,1520); a=1.02 if n=='gb' else 1.35
    if t>0:
        u=min(1.,.5*a*t*t/(.5*a*1.45**2)) if n=='gb' else min(1.,(t/1.42)**1.75)
        X1,D1=c.vil(*cel); X2,D2=X_+(X1-X_)*u,D_+(D1-D_)*u; w=np.array([-(D_-D2),0,X2-X_])   # gördülés: v=(vx,0,vz), vz=-dD
        M=cv2.Rodrigues(w.astype(np.float64))[0]@M; X_,D_=X2,D2
    e=0.
    if o>=MEG[n]: 
        u=(o-MEG[n])/(CSATT-MEG[n]); e=np.clip(u,0,1)**1.4*.95*(1+.18*simazaj(o/FPS,3,22))+.10
    if o>=CSATT: e=1.
    ex=max(0,1-(o-CSATT)/16)**1.5 if o>=CSATT else 0
    return X_,D_,M,float(np.clip(e,0,1)),ex
def ero(o):  # az energia ereje: halk keresés, minden találatnál ugrik
    e=.0
    e+=.30*ss(46,72,o); e+=.28*ss(112,122,o); e+=.42*ss(134,150,o); e*=1-ss(CSATT+1,CSATT+22,o); return float(e)
def szal(p0,p1,o,mag,kilengés,vad,n=46):
    """rezgő villámszál a padlón: a két vége rögzített, közte össze-vissza vibrál"""
    p0,p1=np.array(p0,float),np.array(p1,float); L=np.hypot(*(p1-p0)); u=np.linspace(0,1,n); t=o/FPS
    d=(p1-p0)/max(L,1); m=np.array([-d[1],d[0]]); w=np.sin(np.pi*u)**.7; el=np.zeros(n)
    for k,(a,f) in enumerate(((1.,4.),(.55,9.),(.33,17.))):
        el+=a*np.array([simazaj(ui*(k*2+1.6)*1.0+t*f*.35,mag*31+k,1.) for ui in u])
    r=np.random.default_rng(mag*1000+int(o)); el+=vad*.30*np.convolve(r.normal(size=n),[.25,.5,.25],'same')
    P=p0+np.outer(u,p1-p0)+np.outer(el*w*kilengés*L,m); P[:,1]=p0[1]+(P[:,1]-p0[1])   
    P[:,1]=np.interp(u,[0,1],[p0[1],p1[1]])+(P[:,1]-np.interp(u,[0,1],[p0[1],p1[1]]))*.55+-10*w*np.sin(u*7+t*9)*0
    return P
def rajz(buf,P,v,fe):
    q=np.round(P*16).astype(np.int32); n=len(q)
    for i in range(n-1): cv2.line(buf,tuple(int(a) for a in q[i]),tuple(int(a) for a in q[i+1]),float(fe),max(1,int(round(v[i] if np.ndim(v) else v))),cv2.LINE_AA,4)
def szalak(o):
    """-> (mag, halvány) rajzok 8 biten"""
    A=np.zeros((1920,1080),np.uint8); E_=ero(o); vg=[]
    if o<50 or o>CSATT+9: return A,vg
    be=ss(50,66,o); ki=1-ss(CSATT,CSATT+8,o); r=np.random.default_rng(int(o)); t=o/FPS
    def kezd(i): return RES[0]-32+22*i+8*simazaj(t,60+i,5),RES[1]+4*simazaj(t,70+i,6)-.05*22*i
    # tapogatók: a csúcsuk a padlón keresgél
    for i in range(4):
        n=('de','gb')[i%2]; X_,D_,_,_,_=golyo(n,min(o,175)); x,y,R,_=c.vet(X_,D_,0); fog=o>=MEG[n] and i<2
        if fog: continue
        ny=be*(.22+.26*ss(54,MEG[n]-14,o)+.52*ss(MEG[n]-9,MEG[n],o)) if i<2 else be*(.45+.25*simazaj(t,90+i,1.3))
        cx=RES[0]+(x-RES[0])*ny if i<2 else RES[0]+(330+70*i)*ny; cy=RES[1]+(y-8-RES[1])*ny if i<2 else RES[1]+(70+75*(i-2))*ny
        kozel=1-ss(MEG[n]-14,MEG[n],o) if i<2 else 1
        cel=(cx+kozel*(70*simazaj(t,100+i,2.2)+22*simazaj(t,110+i,7)),cy+kozel*(48*simazaj(t,120+i,2.0)+14*simazaj(t,130+i,6)))
        P=szal(kezd(i),cel,o,10+i,.16,.10); v=np.linspace(4.4,1.8,len(P)); fe=(150+90*r.random())*ki*(1 if E_<.75 else .7); rajz(A,P,v,fe)
        for q in range(3):   # ujjak a csúcson
            a=np.arctan2(cel[1]-RES[1],cel[0]-RES[0])+(q-1)*.7+.5*simazaj(t,200+i*5+q,6); l=(26+20*r.random()); e=(cel[0]+np.cos(a)*l,cel[1]+np.sin(a)*l*.6); rajz(A,szal(cel,e,o,40+i*5+q,.22,.2,9),1.2,fe*.75)
        vg.append((cel,.35*ki))
    # megtalálta: tartja a kapcsolatot, de vadul rezeg
    for j,n in enumerate(('de','gb')):
        if o<MEG[n]: continue
        X_,D_,_,_,_=golyo(n,o); x,y,R,_=c.vet(X_,D_,0); u=ss(MEG[n],MEG[n]+20,o); fel=.55+.45*u
        for k in range(2+int(2.6*u+.5)):
            a=np.pi+.25+.95*simazaj(t,300+j*10+k,5); veg=(x+np.cos(a)*R*.93,y-R-np.sin(a)*R*.8)
            P=szal(kezd(j*1.4+k*.6),veg,o,20+j*6+k,.17+.03*k,.24+.10*u); v=np.linspace(6+5*u,3.4+2.6*u,len(P))*(1 if k==0 else .5); fe=(235 if k==0 else 150+80*r.random())*ki*fel; rajz(A,P,v,fe)
            if r.random()<.75:   # oldalág
                m=int(r.integers(10,36)); p=P[m]; a2=r.uniform(-.9,.9); l=r.uniform(30,95); rajz(A,szal(p,(p[0]+np.cos(a2)*l,p[1]+np.sin(a2)*l*.6),o,50+k+j*7,.2,.3,10),1.2,fe*.6)
            # körbefutó szikraszálak a gömbön
            a3=r.uniform(0,6.28); Q=np.array([(x+np.cos(a3+q*.16)*R*(.97+.05*r.normal()),y-R+np.sin(a3+q*.16)*R*(.97+.05*r.normal())) for q in range(9)]); rajz(A,Q,1.6,fe*.8*fel)
        vg.append(((x-R*.7,y-R*.5),(.8+.5*u)*ki))
    return A,vg
def kocka2(o):
    f=legny.legnyomas(nyers2(o).astype(np.float32),o,CSATT,PADLO); f=legny.szemcsek(f,(o-CSATT)/30.)
    return por.por(f,c.N+o,None,ero(o),o-CSATT)
def nyers2(o):
    f=lin(nagy(kep(forras(o)))); E_=ero(o); t=o/FPS; vib=1+.16*simazaj(t,5,19)+.10*simazaj(t,6,31)
    Lg=float(np.clip((f[1375:1420,430:520,2].mean()-.10)/.5,0,1.2))
    pad=PLATE*(1+FENY*np.float32([.12,.75,3.0])*(Lg*.8+E_*.9)*vib)+FENY*KEK*.030*(Lg+E_)*vib
    s_=forras(o); mk=MASZK*ss(64,74,s_)*(1-ss(154,163,s_)); f=f*(1-mk)+pad*mk; f*=1-.34*E_*np.clip(TAV*.5,0,1)[...,None]
    f*=1+SZOBA*np.float32([.03,.18,.75])*E_*vib; f+=SZOBA*KEK*.012*E_*vib
    csat=max(0,1-abs(o-CSATT)/3.)**1.2 if abs(o-CSATT)<3 else 0; f*=1+csat*np.float32([.15,.35,.8])*(.10+SZOBA*.7)
    # gömbök
    L=[];rem=1 if min(MEG.values())<=o<CSATT else 0
    for n in('gb','de'):
        X_,D_,M,e,ex=golyo(n,o); x,y,R,_=c.vet(X_,D_,0)
        if o>=MEG[n] and o<CSATT: x+=1.6*simazaj(t,7,26)*(.4+e); y+=.9*simazaj(t,8,29)*(.4+e)
        L.append((x,y,R,M,n,e,0.,ex))
    A,vg=szalak(o)
    if A.any():
        a=A.astype(np.float32)/255; k=cv2.resize(a,(270,480),interpolation=cv2.INTER_AREA); b1=cv2.resize(cv2.GaussianBlur(k,(0,0),2.2),(1080,1920)); b2=cv2.resize(cv2.GaussianBlur(k,(0,0),11,sigmaY=6),(1080,1920))
        lum=f.mean(2,keepdims=True); f+=b2[...,None]*np.float32([.25,.75,2.4])*(.05+3.2*lum)*ss(1290,1350,Y)[...,None]
    fp=np.pad(f,((0,0),(0,320),(0,0)),'edge') if max(q[0]+q[2]*1.5 for q in L)>1075 else f
    g.tesz(fp,[q[:7] for q in L]); f=fp[:,:1080].copy() if fp is not f else f
    for x,y,R,M,n,e,_,ex in L:
        if ex>0: g.add_glow(f,x,y-R,R*1.7,R*1.7,(.22,.52,1.),.34*ex); g.add_glow(f,x,y,R*3.4,R*1.2,g.KEK,.6*ex,True)
    if A.any():
        kf=1 if o<CSATT else max(0,1-(o-CSATT)/5)
        A=(A*kf).astype(np.uint8); a=a*kf; b1=b1*kf; f+=b1[...,None]*np.float32([.05,.34,1.6])*1.5; f+=(a**1.3)[...,None]*VIL*1.25
        for (x,y),w in vg: g.add_glow(f,x,y,20,16,(.3,.6,1.),.6*w); g.add_glow(f,x,y+10,80,30,g.KEK,.5*w,True)
    f=np.where(f>.62,.62+.38*(1-np.exp(-(f-.62)/.38)),f)
    return np.clip(f,0,1)[...,::-1]**(1/2.2)
if __name__=='__main__' and len(sys.argv)>1:
    z=[cv2.resize((np.clip(kocka2(n),0,1)[1000:1720,60:1080]*255).astype(np.uint8),None,fx=.48,fy=.48) for n in map(int,sys.argv[1].split(','))]
    k=4; z+=[z[0]*0]*(-len(z)%k); cv2.imwrite('/tmp/q.png',np.vstack([np.hstack(z[i:i+k]) for i in range(0,len(z),k)]))

SR=48000
def hang():
    n=int(N2/FPS*SR); t=np.arange(n)/SR; o=t*FPS; r=np.random.default_rng(11); Ev=np.interp(o,np.arange(N2),[ero(i) for i in range(N2)])
    sima=lambda x,k:np.convolve(x,np.hanning(k)/np.hanning(k).sum(),'same')
    def sav(x,lo,hi): F=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/SR); F*=1/(1+(lo/np.maximum(f,1))**4)/(1+(f/hi)**4); return np.fft.irfft(F,len(x))
    # morajlás: mély, de telefonon is hallható felhangokkal; az erővel emelkedik
    fr=41+17*Ev+1.5*np.sin(2*np.pi*.7*t); ph=2*np.pi*np.cumsum(fr)/SR
    m=np.sin(ph)+.6*np.sin(2*ph+.4)+.5*np.sin(3.01*ph)+.35*np.sin(4.02*ph)+.22*np.sin(6.03*ph); zaj=r.standard_normal(n); br=sav(zaj,35,260); br/=br.std()
    lukt=1+.45*np.sin(2*np.pi*np.cumsum(1.1+5*Ev)/SR); lassu=np.interp(o,[0,18,34,46,60],[0,.10,.05,.16,.10])
    mor=np.tanh((m*.55+br*.6)*1.3)*(lassu*(o<70)*np.interp(o,[60,70],[1,0])+Ev**1.25)*lukt*.23
    # sercegés
    im=np.zeros(n); k=0
    while k<n:
        e=Ev[k]; ut=.006+.05*(1-min(e,1))**2; k+=int(r.exponential(ut)*SR)+20
        if k<n and Ev[k]>.05: im[k]+=r.normal()*(.4+r.random()**3*1.8)
    ser=sav(im,1500,9000); ser/=np.abs(ser).max()+1e-9; ser*=1.6*np.interp(o,[45,60,CSATT,CSATT+10],[0,.35,1,0])*(.25+.75*Ev)*.30
    zu=np.sign(np.sin(2*np.pi*np.cumsum(100+2*sima(r.standard_normal(n),4001)*30)/SR)); zu=sav(zu*(sima(np.abs(r.standard_normal(n)),1200)-.6),300,5000); zu/=np.abs(zu).max()+1e-9; ser+=zu*Ev**1.4*.10
    h=np.stack([mor+ser*.9,mor+ser*1.1],1)
    def rak(t0,w,l=1.,p=1.):
        i=int(t0*SR); e=min(n,i+len(w)); 
        if e>i: h[i:e]+=np.stack([w*l,w*p],1)[:e-i]
    def csat(ero_,h_=.4):
        q=np.arange(int(h_*SR))/SR; w=sav(r.standard_normal(len(q)),500,7000); w/=np.abs(w).max(); return ero_*(w*np.exp(-q*22)+.5*np.exp(-q*14)*np.sin(2*np.pi*(95*q+60*np.exp(-q*18)/18)))
    # találatok: csattan + üveges felcsendülés
    for nn,al,l,p in(('de',1480,1,.95),('gb',1730,.8,1.1)):
        t0=MEG[nn]/FPS; rak(t0,csat(.34),l,p); q=np.arange(int(1.*SR))/SR; w=sum(a*np.exp(-q*d)*np.sin(2*np.pi*al*m_*q) for m_,a,d in((1,1,7),(1.52,.5,9),(2.31,.4,12),(2.94,.2,16))); rak(t0,.06*w*(1-np.exp(-q*3000)),l,p)
        d=(CSATT-MEG[nn])/FPS; q=np.arange(int(d*SR))/SR; u=q/d; f_=al*.25*(1+1.5*u**1.6); rak(t0,.045*u**1.3*np.sin(2*np.pi*np.cumsum(f_)/SR)*(1+.5*np.sin(2*np.pi*23*q)),l,p)   # töltődés
        # gurulás ki jobbra
        i0=IND[nn]/FPS; q=np.arange(int(1.55*SR))/SR; z=sav(r.standard_normal(len(q)),250,2600); z/=z.std(); u=q/1.55; rak(i0,.028*z*u**.7*(1-ss(.80,1.,u))*(1+.5*np.sin(2*np.pi*np.cumsum(3+16*u)/SR)),.6,1.25)
        rak(i0,.020*np.sin(2*np.pi*al*.5*q)*np.exp(-q*3)*(1-np.exp(-q*200)),.7,1.2)
    q=np.arange(int(1.6*SR))/SR; w=csat(.55,1.6); w+=.40*np.exp(-q*5)*np.sin(2*np.pi*(52*q+70*(1-np.exp(-q*9))/9)); rak(CSATT/FPS,w)
    # légnyomás: beszippantás, majd rövid, tompa ütés
    q=np.arange(int(.5*SR))/SR; z=sav(r.standard_normal(len(q)),400,3500); z/=z.std(); rak(CSATT/FPS-.5,.045*z*(q/.5)**3)
    q=np.arange(int(.9*SR))/SR; z=sav(r.standard_normal(len(q)),70,520); z/=np.abs(z).max(); rak(CSATT/FPS,.62*z*np.exp(-q*13)+.42*np.exp(-q*8)*np.sin(2*np.pi*(44*q+75*(1-np.exp(-q*16))/16)))
    z=sav(r.standard_normal(len(q)),1200,6000); z/=z.std(); rak(CSATT/FPS+.05,.030*z*np.exp(-q*4.5)*(1-np.exp(-q*40)))   # szétszóródó por
    # padlás csendje: az 1. rész végéről
    a=np.fromfile('hang1.f32',np.float32).reshape(-1,2); q=a[int(4.05*SR):int(4.40*SR)]; q=np.vstack([q,q[::-1]]); h+=np.tile(q,(30,1))[:n]*.9
    return h
def film(ki='../kuld/Csent_gombok_film.mp4'):
    a=np.fromfile('hang1.f32',np.float32).reshape(-1,2); b=hang(); k=1200; b[:k]*=np.linspace(0,1,k)[:,None]; H=np.zeros((len(a)+len(b)-k,2)); H[:len(a)]=a; H[len(a)-k:]+=b
    H=np.tanh(H*1.15); H[-int(.4*SR):]*=np.linspace(1,0,int(.4*SR))[:,None]; H.astype(np.float32).tofile('hang.f32')
    p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s','1080x1920','-r','30','-i','-','-f','f32le','-ar',str(SR),'-ac','2','-i','hang.f32','-c:v','libx264','-crf','17','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-shortest','-movflags','+faststart',ki],stdin=subprocess.PIPE)
    be=lambda f:p.stdin.write((np.clip(f,0,1)*255+.5).astype(np.uint8).tobytes())
    for i in range(c.N): be(c.kocka(i))
    v=c.nyers(c.N-1)
    for o in range(N2):
        f=kocka2(o)
        if o<10: f=por.por((v*(1-(o+1)/11)+nyers2(o)*(o+1)/11).astype(np.float32),c.N+o)
        if o>N2-11: f=f*(1-(o-(N2-11))/10.)
        be(f)
    p.stdin.close(); p.wait(); return H
if __name__=='__main__' and len(sys.argv)==1:
    H=film(); m=H.mean(1); print(np.abs(H).max(),[int(20*np.log10(np.sqrt((m[i:i+9600]**2).mean())+1e-6)) for i in range(int(8*SR),len(m)-9600,9600)])
