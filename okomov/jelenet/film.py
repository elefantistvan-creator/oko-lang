import sys,cv2,numpy as np,subprocess,wave,os
A0=sys.argv;sys.argv=['x'];import comp4 as d;c=d.c;sys.argv=A0
from scipy.signal import butter,sosfilt
W,H=1280,720;M='../muse/'
A,B,P1,P2=[d.read(M+f) for f in ('A1.mp4','B2.mp4','P1.mp4','P2.mp4')]
P3=d.read(M+'P3.mp4') if os.path.exists(M+'P3.mp4') else P1[:1]
S4=len(P3)-1;P3=list(P3)+list(d.read(M+'P4.mp4'))[1:]   # záró duma: pontosan a 3. klip utolsó kockájáról folytatódik
KX,KY,KO=642,205,.57;c.K=.66;c.CX,c.CY=KX,KY+6
oseq=[A[i] for i in range(76,0,-1)]+[B[i] for i in range(0,28,2)]+[B[i] for i in range(28,120)]
o_at=lambda k:oseq[k] if k<len(oseq) else oseq[len(oseq)-1-abs((k-len(oseq))%40-20)]
n1,n2=len(P1),len(P2);POP=n1+22;SNAP=POP+76+14+40;REW=n1+n2;back=list(range(n1+n2-1,-1,-7));RE=REW+len(back);TAIL=RE+5
n3=len(P3);VEG=404;TOT=TAIL+VEG;PAN=TAIL+S4+50;LOGO=TAIL+S4+94   # fordul: a két mondat között; logó: az Okoling név végén
lg=cv2.imread(M+'logo_hd.png',-1)
import os
STREET=np.load('/tmp/utca_kesz.npy',mmap_mode='r')   # utcajav.py + utcakesz.py készíti
yy=np.arange(H,dtype=np.float32)[:,None,None];MEL=np.clip((yy-185)/(H-185),0,1)   # 1 = a kamera lábánál, 0 = távol
def melyseg(f): return f   # István: ne legyen homályos a háttér
def bg(t,Z=None):   # Z: ugyanaz a kameramozgás, mint a szereplőké
    q=min(max(t*24,0),len(STREET)-1.001);k=int(q);f=np.array(STREET[k]) if q-k<.02 else cv2.addWeighted(np.array(STREET[k]),1-q+k,np.array(STREET[k+1]),q-k,0)
    if Z is None:return np.array(f[100:820,:1280])
    m=Z.copy();m[1,2]-=100*Z[1,1];return cv2.warpAffine(np.array(f),m,(W,H),flags=cv2.INTER_LINEAR)
def bg_regi(t):
    im=cv2.warpAffine(c.st,np.float32([[1,0,-64],[0,1,-36]]),(W,H)).copy();q=np.zeros((H//4,W//4,4),np.float32)
    def box(x,y,w,h,cc):cv2.rectangle(q,(int(x/4),int(y/4)),(int((x+w)/4),int((y+h)/4)),(*cc,1.),-1)
    def car(x,cc):box(x,362,290,92,cc);box(x+55,316,180,56,(110,98,88))
    car(-420+((210*t+700)%2300),(190,170,150));car(1600-((250*t+300)%2700),(60,60,66));car(-420+((230*t+2000)%3100),(60,140,190))
    x=1600-((190*t+1500)%3900);box(x,170,560,270,(38,30,185));box(x+20,200,520,60,(120,105,90));box(x+20,310,520,56,(120,105,90))
    for x0,v,cc in [(420,34,(70,60,55)),(900,-28,(95,120,160)),(200,22,(130,90,60)),(1150,-36,(60,70,60))]:box((x0+v*t+100)%1500-100,265,46,190,cc)
    q=cv2.resize(cv2.GaussianBlur(q,(0,0),4.2),(W,H));a=q[...,3:]*.86;return np.clip(im*(1-a)+q[...,:3]*.86,0,255).astype(np.uint8)
def szin(f):
    g=f.mean(2,keepdims=True);f=g+(f-g)*.9;return 255*np.clip(f/255,0,1)**1.06*np.float32([.97,.98,.99])
def leng(t):   # kézben tartott kamera: alig látható, lassú lengés; minden réteg együtt mozog
    q=np.sin;return 3.4*q(.9*t)+1.5*q(2.1*t+.7)-1.5*.644,2.3*q(1.15*t)+1.1*q(2.6*t+.4)-1.1*.389
def kamera(im,t):
    x,y=leng(t);z=1.022;m=np.float32([[z,0,W/2*(1-z)+x],[0,z,H/2*(1-z)+y]]);return cv2.warpAffine(im,m,(W,H),flags=cv2.INTER_CUBIC)
LUT=np.zeros((1,256,3),np.uint8);_v=np.arange(256)/255.
_k=.022+.955*(_v+.10*(_v-.5)*4*_v*(1-_v))   # közös film-szín: puhább fekete és fehér, kicsi kontraszt
for _c,(_l,_h) in enumerate(((1.35,.955),(1.0,.99),(.8,1.015))):LUT[0,:,_c]=np.clip(255*(_k*_h+.012*_l*(1-_v)**3),0,255)
vx,vy=np.meshgrid(np.linspace(-1,1,W),np.linspace(-1,1,H));VIG=cv2.merge([(1-.16*np.clip((vx**2+vy**2)/2,0,1)**1.3).astype(np.float32)]*3)
def kozos(im):
    b=cv2.resize(im,(W//4,H//4),interpolation=cv2.INTER_AREA);b=cv2.GaussianBlur(cv2.subtract(b,(150,150,150)),(0,0),9);im=cv2.addWeighted(im,1,cv2.resize(b,(W,H)),.22,0)
    return cv2.LUT(cv2.multiply(im,VIG,dtype=cv2.CV_8U),LUT)
FENY=np.linspace(1.05,.80,H,dtype=np.float32)[:,None,None]   # borult ég: fentről fény, lent sötétebb
def ppl(im,f,M_=None,t=0,kez=False):
    p=f.astype(np.float32);G=np.median(p[2:60,560:760].reshape(-1,3),0);dd=p[...,1]-np.maximum(p[...,0],p[...,2]);D=G[1]-max(G[0],G[2])
    # kivágás a szomszédos valódi színből: minden perempontnál tudjuk, milyen szín van beljebb (bőr, haj, kabát), abból jön ki a zöld aránya
    mx=np.maximum(p[...,0],p[...,2]);El=lambda n:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(n,n));near=(cv2.dilate((dd>D*.55).astype(np.uint8),El(15))>0)|(cv2.dilate((dd>48).astype(np.uint8),El(9))>0)
    solid=cv2.erode((dd<26).astype(np.uint8),El(7)).astype(np.float32);solid2=cv2.erode((dd<12).astype(np.uint8),El(3)).astype(np.float32)*.02;ws=solid+solid2
    sm=lambda x,sg:cv2.resize(cv2.GaussianBlur(cv2.resize(x,(W//2,H//2),interpolation=cv2.INTER_AREA),(0,0),sg),(W,H))
    n1_,n2_=sm(ws,2.2),sm(ws,9);C1,C2=sm(p*ws[...,None],2.2),sm(p*ws[...,None],9);t1=np.clip(n1_/.03,0,1)[...,None];IN=C1/np.maximum(n1_,1e-4)[...,None]*t1+C2/np.maximum(n2_,1e-4)[...,None]*(1-t1)
    kk=np.clip(np.maximum(IN[...,0],IN[...,2])-IN[...,1],-10,230);v=np.clip((dd+kk)/(D+kk),0,1);v=np.where(near,v,0).astype(np.float32);v=np.where(solid>0,0,v).astype(np.float32);v=cv2.GaussianBlur(v,(0,0),.75)
    a=np.clip((1-v-.07)/.86,0,1).astype(np.float32);fg=np.clip((p-v[...,None]*G)/np.maximum(1-v[...,None],.2),0,255)
    w_=np.clip((v-.35)/.35,0,1)[...,None];fg=fg*(1-w_)+IN*w_;fg[...,1]=np.where(near,np.minimum(fg[...,1],np.maximum(fg[...,0],fg[...,2])-kk*.75+2),fg[...,1]);fg[...,1]=np.where(near&(IN.max(2)<95),np.minimum(fg[...,1],fg[...,0]*.5+fg[...,2]*.5+1),fg[...,1]);fg=np.clip(fg,0,255).astype(np.float32)   # sötét haj: semleges
    if kez:   # a nő keze: a zöld arányát a bőrszínből számoljuk, így az elmosódott ujjak is tiszták
        r=p[250:560,670:];h=((r[...,2]>185)&(r[...,2]-r[...,1]>28)&(r[...,1]>120)&(r[...,0]>105)&(abs(r[...,1]-r[...,0])<45)).astype(np.uint8);h=cv2.morphologyEx(h,cv2.MORPH_OPEN,np.ones((5,5)))
        if h.sum()>150:
            S_=np.median(r[h>0],0);A_=np.stack([S_,G],1);uv=r@np.linalg.pinv(A_).T;v=np.clip(uv[...,1],0,1);res=np.linalg.norm(r-np.clip(uv[...,:1],0,2)*S_-v[...,None]*G,axis=2)
            al=np.clip((1-v-.06)/.88,0,1);f2=np.clip((r-v[...,None]*G)/np.maximum(1-v[...,None],.12),0,255);f2=np.where((al<.75)[...,None],S_*.97,f2)
            reg=cv2.dilate(h,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(45,45)));k_=reg*np.clip((46-res)/14,0,1)*(cv2.dilate((v>.12).astype(np.uint8),np.ones((9,9)))>0);k_=cv2.GaussianBlur(k_.astype(np.float32),(0,0),.8)
            a[250:560,670:]=a[250:560,670:]*(1-k_)+al*k_;fg[250:560,670:]=fg[250:560,670:]*(1-k_[...,None])+f2*k_[...,None];a=a.astype(np.float32);fg=fg.astype(np.float32)
            q_=fg[250:560,670:];gb=S_[1]-S_[0];y_=np.clip((q_[...,1]-q_[...,0]-gb-8)/14,0,1)*np.clip((q_[...,2]-70)/40,0,1)*reg*(cv2.dilate((v>.05).astype(np.uint8),np.ones((13,13)))>0);y_=cv2.GaussianBlur(y_.astype(np.float32),(0,0),.8)[...,None]
            fg[250:560,670:]=q_*(1-y_)+S_*np.clip(np.maximum(q_[...,2],q_[...,1])/S_[2],.45,1)[...,None]*y_   # zöldes-sárgás ujjvég -> bőrszín
    px,py=leng(t);M_=np.float32([[1,0,0],[0,1,0]]) if M_ is None else M_.copy();M_[0,2]+=.55*px;M_[1,2]+=.55*py+2   # közelebb vannak: kicsit jobban mozdulnak
    if M_ is not None:
        pm=cv2.warpAffine(np.dstack([fg*a[...,None],a*255]).astype(np.float32),M_,(W,H),flags=cv2.INTER_AREA);a=pm[...,3]/255;fg=pm[...,:3]/np.maximum(a[...,None],1e-3)
    pin=np.clip((1-cv2.GaussianBlur(a,(0,0),5))*a*.35,0,.14)[...,None];env=cv2.blur(im,(41,41)).astype(np.float32)
    q=cv2.resize(a,(W//4,H//4),interpolation=cv2.INTER_AREA);sh=np.zeros_like(q);sh[:,:]=cv2.GaussianBlur(np.roll(q,7,1),(0,0),17)*.75+cv2.GaussianBlur(q,(0,0),5)*.35
    g=np.clip((yy[:,:,0]-260)/420,0,1)**1.1;sh=1-.50*cv2.resize(sh,(W,H))*g;im[:]=cv2.multiply(im,cv2.merge([sh.astype(np.float32)]*3),dtype=cv2.CV_8U)   # lágy árnyék a járdán
    c.over(im,np.clip(szin(fg)*FENY*(1-pin)+env*pin,0,255).astype(np.uint8),a);return a
def csik(m,k):   # ugyanaz az eltolás, mint a visszatekerés csíkjai
    r=np.random.default_rng(k);o=m.copy()
    for _ in range(5):
        y=int(r.integers(0,H-40));hh=int(r.integers(6,34));o[y:y+hh]=np.roll(o[y:y+hh],int(r.integers(-46,46)),1)
    return o
J0,JN=S4+110,VEG   # a záró mosoly: J0-tól egyre lassul és végig él egy kicsit (nincs oda-vissza játszás)
def p3(j):
    if j<=J0 or n3<=J0:return P3[min(j,n3-1)]
    D=n3-1-J0;N=JN-1-J0;u=(j-J0)/N;C=.12;pw=(1-C)/(D/N-C)-1;q=J0+N*(C*u+(1-C)*(1-(1-u)**(pw+1))/(pw+1));k=min(int(q),n3-1);r=q-k
    if r<.04 or k+1>=n3:return P3[k]
    a,b=P3[k],P3[k+1];g=lambda x:cv2.cvtColor(x,cv2.COLOR_BGR2GRAY)
    F=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM).calc(g(a),g(b),None)
    X,Y=np.meshgrid(np.arange(W,dtype=np.float32),np.arange(H,dtype=np.float32));w=lambda x,m:cv2.remap(x,X+F[...,0]*m,Y+F[...,1]*m,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    return cv2.addWeighted(w(a,-r),1-r,w(b,1-r),r,0)
def zaro(im,i):   # a pár balra húzódik, jobbra kerül a logó
    pass
def pop(q):q=min(max(q,0),1);u=q-1;return max(.05,1+2.2*u**3+1.2*u*u)
allp=lambda j:P1[j] if j<n1 else P2[j-n1]
def fr(i):
    rw=REW<=i<RE
    src=back[i-REW] if rw else i if i<REW else 0
    if i>=TAIL:src=None
    tt=(src if src is not None else i-TAIL)/24;
    e=min(max((i-PAN)/36,0),1);e=e*e*e*(10+e*(6*e-15));z=1-.1*e;Z=np.float32([[z,0,-118*e],[0,z,H*(1-z)]]) if e>0 else None
    im=bg(tt if src is not None else tt*(len(STREET)-1)/VEG,Z)
    t1=(i-POP)/24+.55;t2=(i-(RE+3))/24+.62
    for t in (t1,t2):c.puffs(im,t,False)
    ok=POP<=i<RE+5;k=i-POP
    al=1 if i<RE+1 else [.85,.6,.35,.12][i-RE-1] if i<RE+5 else 0
    if ok and not rw:d.oko(im,o_at(k),K=KO*pop((k+1)/9),x=KX,y=KY,al=al)
    for t in (t1,t2):c.puffs(im,t,True)
    pa=ppl(im,allp(src) if src is not None else p3(i-TAIL),Z,tt,src is not None or i-TAIL<130)
    if not rw:im=kamera(kozos(im),tt)
    if rw:
        im=c.rew(im,i);tiszta=im.copy();d.oko(im,o_at(k),K=KO,x=KX,y=KY);m=csik(pa,i)[...,None];im=(im*(1-m)+tiszta*m).astype(np.uint8)   # Oko itt is mögöttük
    if rw:im=kamera(kozos(im),tt)
    return c.grain(im,i)
def fin(i):   # Full HD; a logó nagyításba, szemcse nélkül, vektoros forrásból kerül rá
    im=cv2.resize(fr(i),(1920,1080),interpolation=cv2.INTER_LANCZOS4)
    if i<LOGO:return im
    q=pop((i-LOGO+1)/10);ww,hh=max(2,round(582*q/2)*2),max(2,round(324*q/2)*2);L=cv2.resize(lg,(ww,hh),interpolation=cv2.INTER_AREA).astype(np.float32);x,y=1584-ww//2,495-hh//2;m=np.zeros((270,480),np.float32)
    x0,y0=max(x,0),max(y,0);x1,y1=min(x+ww,1920),min(y+hh,1080);L=L[y0-y:y1-y,x0-x:x1-x];a=L[...,3:]/255;m[y0//4:y1//4,x0//4:x1//4]=1
    sh=1-.28*cv2.resize(cv2.GaussianBlur(np.roll(m,4,0),(0,0),5.2),(1920,1080));im=cv2.multiply(im,cv2.merge([sh]*3),dtype=cv2.CV_8U);im[y0:y1,x0:x1]=np.clip(im[y0:y1,x0:x1]*(1-a)+L[...,:3]*a+.5,0,255);return im
if __name__=='__main__':
    print('hossz',TOT/24,'pop',POP/24,'csett',SNAP/24,'teker',REW/24,RE/24)
    if len(sys.argv)>1:
        L=[int(x) for x in sys.argv[1:]];cv2.imwrite('ell.png',np.vstack([np.hstack([cv2.resize(fin(i),(960,540),interpolation=cv2.INTER_AREA) for i in L[k:k+2]]) for k in range(0,len(L),2)]));sys.exit()
    S=44100;X=np.zeros(int(TOT/24*S)+S);R=np.random.default_rng(1)
    def put(x,t,g):i=int(t*S);x=x[:len(X)-i];X[i:i+len(x)]+=x*g
    bp=lambda x,a,b:sosfilt(butter(2,[a,b],'band',fs=S,output='sos'),x);nrm=lambda x:x/np.abs(x).max()
    aud=lambda f:np.frombuffer(subprocess.run(f'ffmpeg -loglevel error -i {M}{f} -ac 1 -ar {S} -f s16le -'.split(),capture_output=True).stdout,np.int16)/32768.
    def poof(t):
        x=np.arange(int(.7*S))/S;put(nrm(bp(R.normal(size=len(x)),180,1500)*np.minimum(1,x/.03)*np.exp(-x*7)),t,.45);x=np.arange(int(.2*S))/S;put(np.sin(2*np.pi*np.cumsum(260+900*(x/.2)**.6)/S)*np.sin(np.pi*x/.2)**.6,t+.06,.18)
    a1=aud('P1.mp4');put(a1,0,.9);a2=aud('P2.mp4');put(a2,n1/24,.6);poof((POP-2)/24);poof((RE-1)/24)
    b=aud('B1.mp4');s=b[int(62/24*S):int(84/24*S)].copy();s[:800]*=np.linspace(0,1,800);s[-3000:]*=np.linspace(1,0,3000);put(s,(SNAP-6)/24,min(5,.85/np.abs(s).max()))
    r=np.concatenate([a1[:n1*S//24],a2[:n2*S//24]])[::-1][::7];put(r*.55,REW/24,1);dd=len(back)/24;x=np.arange(int(dd*S))/S;put((np.sin(2*np.pi*np.cumsum(900+500*np.sin(2*np.pi*11*x)+700*x/dd)/S)*.35+nrm(bp(R.normal(size=len(x)),1500,6000))*.4)*np.minimum(1,np.minimum(x/.04,(dd-x)/.05)),REW/24,.16)
    uh=aud('utca_hang.mp4').copy();z1=uh[:REW*S//24].copy();z1[-2000:]*=np.linspace(1,0,2000);put(z1,0,.55);put(z1[::-1][::7],REW/24,.3)   # utcazaj, a visszatekerésnél az is visszafelé
    xf=S//2;z2=np.concatenate([uh[:-xf],uh[-xf:]*np.linspace(1,0,xf)+uh[:xf]*np.linspace(0,1,xf),uh[xf:]])[:(TOT-TAIL)*S//24].copy();z2[:4000]*=np.linspace(0,1,4000);z2[-S:]*=np.linspace(1,0,S);put(z2,TAIL/24,.5)
    if len(P3)>1:a3=aud('P3.mp4').copy();a3=a3[:(S4+1)*S//24];a3[-3000:]*=np.linspace(1,0,3000);put(a3,TAIL/24,1.25);a4=aud('P4.mp4').copy();a4[:3000]*=np.linspace(0,1,3000);a4[-9000:]*=np.linspace(1,0,9000);put(a4,(TAIL+S4)/24,1.25)
    for f_,t_ in ((784,0),(988,.1),(1318,.2)):
        x=np.arange(int(1.1*S))/S;put(np.sin(2*np.pi*f_*x)*np.exp(-x*4.5)*np.minimum(1,x/.004)+.3*np.sin(4*np.pi*f_*x)*np.exp(-x*7),LOGO/24+.08+t_,.13)
    X=X[:int(TOT/24*S)];w=wave.open('hf.wav','wb');w.setparams((1,2,S,0,'NONE',''));w.writeframes((np.clip(X,-.97,.97)*32767).astype('<i2').tobytes());w.close()
    p=subprocess.Popen(f'ffmpeg -y -loglevel error -f rawvideo -pix_fmt rgb24 -s 1920x1080 -r 24 -i - -i hf.wav -c:v libx264 -crf 20 -preset faster -pix_fmt yuv420p -c:a aac -b:a 160k -movflags +faststart ../kuld/Okoling_film.mp4'.split(),stdin=subprocess.PIPE)
    for i in range(TOT):p.stdin.write(cv2.cvtColor(fin(i),cv2.COLOR_BGR2RGB).tobytes())
    p.stdin.close();p.wait()
