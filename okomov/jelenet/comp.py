import cv2,numpy as np,subprocess,sys,wave
W,H,FPS=1280,720,24
m=cv2.imread('/mnt/user-data/uploads/a7871bcd-image.png')[744:911,641:940]
h,w=m.shape[:2]
# a képen már bent ülő kis Oko ki, sötét ablak marad
mask=np.zeros((h,w),np.uint8);cv2.ellipse(mask,(int(w*.68),int(h*.54)),(int(w*.1),int(h*.15)),0,0,360,255,-1)
m=cv2.inpaint(m,mask,4,cv2.INPAINT_TELEA)
m=m[3:-3,4:-6]
big=cv2.resize(m,(1408,792),interpolation=cv2.INTER_CUBIC)
poly=np.array([[int(x*4/3+64),int(y*4/3+36)] for x,y in [(558,314),(600,262),(668,206),(790,186),(806,408),(716,376),(610,334)]])
ab=np.zeros(big.shape[:2],np.uint8);cv2.fillPoly(ab,[poly],255);ab=cv2.GaussianBlur(ab,(0,0),4).astype(np.float32)[...,None]/255
gy=np.linspace(0,1,big.shape[0],dtype=np.float32)[:,None,None];big=(big*(1-ab)+(np.array([66,62,56],np.float32)*(1-gy)+np.array([22,20,20],np.float32)*gy)*ab).astype(np.uint8)
big=cv2.GaussianBlur(big,(0,0),6.0)
rng=np.random.default_rng(4)
def bg(t):
    s=1+.012*t;M=np.float32([[s,0,(W-1408*s)/2-6],[0,s,(H-792*s)/2-6]]);return cv2.warpAffine(big,M,(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
def over(dst,rgb,a,x=0,y=0):
    hh,ww=a.shape;x0,y0=max(0,x),max(0,y);x1,y1=min(W,x+ww),min(H,y+hh)
    if x1<=x0 or y1<=y0:return
    A=a[y0-y:y1-y,x0-x:x1-x,None].astype(np.float32);D=dst[y0:y1,x0:x1]
    D[:]=(D*(1-A)+rgb[y0-y:y1-y,x0-x:x1-x].astype(np.float32)*A).astype(np.uint8)
# felhőgomoly: puha, felül világos, alul kékes
N=200;yy,xx=np.mgrid[-1:1:N*1j,-1:1:N*1j].astype(np.float32);r=np.hypot(xx,yy)
nz=cv2.GaussianBlur(rng.normal(size=(N,N)).astype(np.float32),(0,0),14);nz/=np.abs(nz).max()
pa=np.clip((1-r-.12*nz-.05)*3.2,0,1);pa=pa*pa*(3-2*pa)
sh=np.clip(.5-.38*yy-.2*xx*-1+.15*nz,0,1)[...,None];pc=(np.array([226,205,188])*(1-sh)+np.array([255,254,252])*sh).astype(np.float32)
P=[(rng.uniform(0,6.28),rng.uniform(.35,1),rng.uniform(.7,1.25),rng.uniform(-.08,.05),rng.random()<.45) for _ in range(46)]
CX,CY=905,385
def puffs(im,t,front):
    for a,d,s,dl,f in P:
        if f!=front:continue
        u=(t-.45-dl)/(.95 if not front else .75)
        if u<=0 or u>=1:continue
        e=1-(1-u)**3;R=(60+260*e)*d;sz=int((70+190*e)*s);al=min(1,u*9)*(1-u)**1.1
        x=int(CX+np.cos(a)*R*1.15-sz/2);y=int(CY+np.sin(a)*R*.85-30*u-sz/2)
        over(im,cv2.resize(pc,(sz,sz)),cv2.resize(pa,(sz,sz))*al,x,y)
SX,SY=int(CX+150*1.38),int(CY-150*.6)
def spark(im,t):
    u=(t-3.58)/.42
    if not 0<=u<1:return
    lay=np.zeros((H,W),np.uint8);e=1-(1-u)**2
    for k in range(9):
        a=k*2*np.pi/9+.2;r0,r1=44+74*e,60+(110 if k%2 else 78)*e
        p=lambda r:(int((SX+np.cos(a)*r)*8),int((SY+np.sin(a)*r)*8));cv2.line(lay,p(r0),p(r1),255,int(7*(1-u))+1,cv2.LINE_AA,3)
    a=lay.astype(np.float32)/255*(1-u)
    gl=cv2.GaussianBlur(a,(0,0),9)*1.6;yx=np.zeros((H,W),np.float32);cv2.circle(yx,(SX,SY),60,float(.55*max(0,1-u*2.2)),-1);gl=np.maximum(gl,cv2.GaussianBlur(yx,(0,0),28))
    over(im,np.full((H,W,3),(170,240,255),np.uint8),np.clip(gl,0,.8));over(im,np.full((H,W,3),(235,252,255),np.uint8),a)
def frame(i):
    t=i/FPS;im=bg(t).copy();puffs(im,t,False);env=cv2.blur(im,(41,41)).astype(np.float32)
    if t>=.5:
        o=cv2.imread(f'f/{i:03d}.png',-1);a=o[...,3].astype(np.float32)/255
        s=cv2.GaussianBlur(cv2.resize(a,(W//4,H//4)),(0,0),7);s=cv2.resize(s,(W,H));s=np.roll(s,(34,-26),(0,1))
        over(im,np.full((H,W,3),(25,20,18),np.uint8),s*.26*min(1,(t-.5)*3))
        c=o[...,:3].astype(np.float32)
        # fény a környezetből a peremen, enyhe nappali tónus
        inn=cv2.GaussianBlur(a,(0,0),4);w_=np.clip((1-inn)*a*.8,0,.3)[...,None];c=c*(1-w_)+env*w_
        c=c*np.array([.97,1.0,1.03],np.float32);over(im,np.clip(c,0,255).astype(np.uint8),a)
    puffs(im,t,True);spark(im,t);return im
LAST=111
def grain(im,k):
    g=np.random.default_rng(k).normal(0,3.2,(H//2,W//2)).astype(np.float32);return np.clip(im+cv2.resize(g,(W,H))[...,None],0,255).astype(np.uint8)
def rew(im,k):
    o=im.copy();r=np.random.default_rng(k)
    for _ in range(5):
        y=int(r.integers(0,H-40));hh=int(r.integers(6,34));o[y:y+hh]=np.roll(o[y:y+hh],int(r.integers(-46,46)),1)
    y=(k*83)%H;o[y:y+26]=cv2.addWeighted(o[y:y+26],.45,np.full_like(o[y:y+26],225),.55,0)
    b,g_,rr=cv2.split(o);o=cv2.merge([np.roll(b,-5,1),g_,np.roll(rr,5,1)]);o[::4]=(o[::4]*.82).astype(np.uint8)
    for dx in (0,52):
        cv2.fillPoly(o,[np.array([[110+dx,70],[110+dx,122],[62+dx,96]])],(255,255,255),cv2.LINE_AA)
    return o
if __name__=='__main__':
    if len(sys.argv)>1:
        T=[float(x) for x in sys.argv[1:]];ims=[cv2.resize(frame(int(x*FPS)),(960,540)) for x in T]
        cv2.imwrite('ell.png',np.vstack([np.hstack(ims[i:i+2]) for i in range(0,len(ims),2)]));sys.exit()
    fr=[frame(i) for i in range(LAST+1)]
    rv=list(range(LAST,0,-3));seq=[grain(f,i) for i,f in enumerate(fr)]+[grain(fr[LAST],900+i) for i in range(4)]+[grain(rew(fr[j],k),500+k) for k,j in enumerate(rv)]+[grain(fr[0],700+i) for i in range(14)]
    dur=len(seq)/FPS
    # hang
    S=44100;n=int(dur*S);A=np.zeros(n);R=np.random.default_rng(1)
    from scipy.signal import butter,sosfilt
    bp=lambda x,a,b:sosfilt(butter(2,[a,b],'band',fs=S,output='sos'),x)
    def put(x,t,g):i=int(t*S);x=x[:n-i];A[i:i+len(x)]+=x*g
    nrm=lambda x:x/np.abs(x).max()
    x=np.arange(int(.7*S))/S;put(nrm(bp(R.normal(size=len(x)),180,1500)*np.minimum(1,x/.03)*np.exp(-x*7)),.45,.5)
    x=np.arange(int(.22*S))/S;put(np.sin(2*np.pi*np.cumsum(260+900*(x/.22)**.6)/S)*np.sin(np.pi*x/.22)**.6,.52,.22)
    x=np.arange(int(.12*S))/S;c=nrm(bp(R.normal(size=len(x)),1300,3400)*np.exp(-x*95));put(c,3.6,.95);
    for d,g in ((.023,.25),(.041,.18),(.07,.1)):put(c,3.6+d,g)
    x=np.arange(int(1.0*S))/S;put(sum(np.sin(2*np.pi*f*x)*np.exp(-x*k) for f,k in((1568,5),(2349,6),(3136,8)))/3,3.63,.16)
    t0=(LAST+5)/FPS;d=len(rv)/FPS;x=np.arange(int(d*S))/S;q=900+500*np.sin(2*np.pi*11*x)+900*x/d
    put((np.sin(2*np.pi*np.cumsum(q)/S)*.45+nrm(bp(R.normal(size=len(x)),1500,6000))*.5)*np.minimum(1,np.minimum(x/.04,(d-x)/.05)),t0,.22)
    x=np.arange(int(.1*S))/S;put(np.sin(2*np.pi*120*x)*np.exp(-x*40),t0+d,.6)
    w_=wave.open('h.wav','wb');w_.setparams((1,2,S,0,'NONE',''));w_.writeframes((np.clip(A,-.98,.98)*32767).astype('<i2').tobytes());w_.close()
    p=subprocess.Popen(f'ffmpeg -y -loglevel error -f rawvideo -pix_fmt rgb24 -s {W}x{H} -r {FPS} -i - -i h.wav -c:v libx264 -preset medium -crf 18 -pix_fmt yuv420p -c:a aac -b:a 160k -shortest -movflags +faststart Oko_csettint_proba.mp4'.split(),stdin=subprocess.PIPE)
    for f in seq:p.stdin.write(cv2.cvtColor(f,cv2.COLOR_BGR2RGB).tobytes())
    p.stdin.close();p.wait();print(dur)
