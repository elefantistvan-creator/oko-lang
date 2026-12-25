import sys,cv2,numpy as np,subprocess,wave,os
A0=sys.argv;sys.argv=['x'];import comp4 as d;c=d.c;sys.argv=A0
from scipy.signal import butter,sosfilt
W,H=1280,720;M='../muse/'
A,B,P1,P2=[d.read(M+f) for f in ('A1.mp4','B2.mp4','P1.mp4','P2.mp4')]
P3=d.read(M+'P3.mp4') if os.path.exists(M+'P3.mp4') else P1[:1]
KX,KY,KO=640,212,.66;c.K=.72;c.CX,c.CY=KX,KY+6
oseq=[A[i] for i in range(84,0,-1)]+[B[i] for i in range(0,28,2)]+[B[i] for i in range(28,120)]
o_at=lambda k:oseq[k] if k<len(oseq) else oseq[len(oseq)-1-abs((k-len(oseq))%40-20)]
n1,n2=len(P1),len(P2);POP=n1+12;SNAP=POP+84+14+40;REW=n1+n2;back=list(range(n1+n2-1,-1,-7));RE=REW+len(back);TAIL=RE+16
TOT=TAIL+(len(P3) if len(P3)>1 else 10)
def bg(t):
    im=cv2.warpAffine(c.st,np.float32([[1,0,-64],[0,1,-36]]),(W,H)).copy();q=np.zeros((H//4,W//4,4),np.float32)
    def box(x,y,w,h,cc):cv2.rectangle(q,(int(x/4),int(y/4)),(int((x+w)/4),int((y+h)/4)),(*cc,1.),-1)
    def car(x,cc):box(x,362,290,92,cc);box(x+55,316,180,56,(110,98,88))
    car(-420+((210*t+700)%2300),(190,170,150));car(1600-((250*t+300)%2700),(60,60,66));car(-420+((230*t+2000)%3100),(60,140,190))
    x=1600-((190*t+1500)%3900);box(x,170,560,270,(38,30,185));box(x+20,200,520,60,(120,105,90));box(x+20,310,520,56,(120,105,90))
    for x0,v,cc in [(420,34,(70,60,55)),(900,-28,(95,120,160)),(200,22,(130,90,60)),(1150,-36,(60,70,60))]:box((x0+v*t+100)%1500-100,265,46,190,cc)
    q=cv2.resize(cv2.GaussianBlur(q,(0,0),4.2),(W,H));a=q[...,3:]*.86;return np.clip(im*(1-a)+q[...,:3]*.86,0,255).astype(np.uint8)
def ppl(im,f):
    p=f.astype(np.float32);G=np.median(p[2:60,560:760].reshape(-1,3),0);dd=p[...,1]-np.maximum(p[...,0],p[...,2]);D=G[1]-max(G[0],G[2])
    a=np.clip(1-(dd-24)/(D*.86-24),0,1);near=cv2.dilate((dd>D*.55).astype(np.uint8),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(13,13)))>0;a=np.where(near,a,1).astype(np.float32);a[a<.05]=0
    fg=np.clip((p-(1-a[...,None])*G)/np.maximum(a[...,None],.05),0,255);e=near;fg[...,1]=np.where(e,np.minimum(fg[...,1],np.maximum(fg[...,0],fg[...,2])),fg[...,1])
    a=np.clip((a-.3)/.7,0,1);inn=cv2.erode((a>.97).astype(np.uint8),np.ones((5,5))).astype(np.float32);wb=cv2.GaussianBlur(inn,(0,0),2.5);cc=cv2.GaussianBlur(fg*inn[...,None],(0,0),2.5)/np.maximum(wb[...,None],1e-3)
    u=((inn<.5)&(wb>.03)&near)[...,None];fg=np.where(u,cc,fg)   # a perem színe belülről jön, zöld nélkül
    pin=np.clip((1-cv2.GaussianBlur(a,(0,0),5))*a*.6,0,.22)[...,None];env=cv2.blur(im,(41,41)).astype(np.float32)
    c.over(im,np.clip(fg*np.float32([.96,.97,.985])*(1-pin)+env*pin,0,255).astype(np.uint8),a)
def pop(q):q=min(max(q,0),1);u=q-1;return max(.05,1+2.2*u**3+1.2*u*u)
allp=lambda j:P1[j] if j<n1 else P2[j-n1]
def fr(i):
    rw=REW<=i<RE
    src=back[i-REW] if rw else i if i<REW else 0
    if i>=TAIL:src=None
    im=bg((src if src is not None else i-TAIL)/24).copy()
    t1=(i-POP)/24+.55;t2=(i-(RE+3))/24+.62
    for t in (t1,t2):c.puffs(im,t,False)
    ok=POP<=i<RE+5;k=i-POP
    al=1 if i<RE+1 else [.85,.6,.35,.12][i-RE-1] if i<RE+5 else 0
    if ok and not rw:d.oko(im,o_at(k),K=KO*pop((k+1)/9),x=KX,y=KY,al=al)
    for t in (t1,t2):c.puffs(im,t,True)
    ppl(im,allp(src) if src is not None else P3[min(i-TAIL,len(P3)-1)])
    if rw:
        im=c.rew(im,i);d.oko(im,o_at(k),K=KO,x=KX,y=KY)
    return c.grain(im,i)
if __name__=='__main__':
    print('hossz',TOT/24,'pop',POP/24,'csett',SNAP/24,'teker',REW/24,RE/24)
    if len(sys.argv)>1:
        L=[int(x) for x in sys.argv[1:]];cv2.imwrite('ell.png',np.vstack([np.hstack([cv2.resize(fr(i),(960,540)) for i in L[k:k+2]]) for k in range(0,len(L),2)]));sys.exit()
    S=44100;X=np.zeros(int(TOT/24*S)+S);R=np.random.default_rng(1)
    def put(x,t,g):i=int(t*S);x=x[:len(X)-i];X[i:i+len(x)]+=x*g
    bp=lambda x,a,b:sosfilt(butter(2,[a,b],'band',fs=S,output='sos'),x);nrm=lambda x:x/np.abs(x).max()
    aud=lambda f:np.frombuffer(subprocess.run(f'ffmpeg -loglevel error -i {M}{f} -ac 1 -ar {S} -f s16le -'.split(),capture_output=True).stdout,np.int16)/32768.
    def poof(t):
        x=np.arange(int(.7*S))/S;put(nrm(bp(R.normal(size=len(x)),180,1500)*np.minimum(1,x/.03)*np.exp(-x*7)),t,.45);x=np.arange(int(.2*S))/S;put(np.sin(2*np.pi*np.cumsum(260+900*(x/.2)**.6)/S)*np.sin(np.pi*x/.2)**.6,t+.06,.18)
    a1=aud('P1.mp4');put(a1,0,.9);a2=aud('P2.mp4');put(a2,n1/24,.6);poof((POP-2)/24);poof((RE-1)/24)
    b=aud('B1.mp4');s=b[int(62/24*S):int(84/24*S)].copy();s[:800]*=np.linspace(0,1,800);s[-3000:]*=np.linspace(1,0,3000);put(s,(SNAP-6)/24,min(5,.85/np.abs(s).max()))
    r=np.concatenate([a1[:n1*S//24],a2[:n2*S//24]])[::-1][::7];put(r*.55,REW/24,1);dd=len(back)/24;x=np.arange(int(dd*S))/S;put((np.sin(2*np.pi*np.cumsum(900+500*np.sin(2*np.pi*11*x)+700*x/dd)/S)*.35+nrm(bp(R.normal(size=len(x)),1500,6000))*.4)*np.minimum(1,np.minimum(x/.04,(dd-x)/.05)),REW/24,.16)
    if len(P3)>1:put(aud('P3.mp4'),TAIL/24,.9)
    X=X[:int(TOT/24*S)];w=wave.open('hf.wav','wb');w.setparams((1,2,S,0,'NONE',''));w.writeframes((np.clip(X,-.97,.97)*32767).astype('<i2').tobytes());w.close()
    p=subprocess.Popen(f'ffmpeg -y -loglevel error -f rawvideo -pix_fmt rgb24 -s {W}x{H} -r 24 -i - -i hf.wav -c:v libx264 -crf 19 -pix_fmt yuv420p -c:a aac -b:a 160k -movflags +faststart ../kuld/Okoling_film.mp4'.split(),stdin=subprocess.PIPE)
    for i in range(TOT):p.stdin.write(cv2.cvtColor(fr(i),cv2.COLOR_BGR2RGB).tobytes())
    p.stdin.close();p.wait()
