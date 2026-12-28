# Élő lakás: a körbefordulás + mozgó lombárnyék, lengő növények, hang. Bemenet: pano.png (korbe.py)
import cv2,numpy as np,subprocess,sys
from scipy.signal import fftconvolve,butter,sosfilt
T47=np.tan(np.radians(47));PF=1032/T47;A0=-96;CY=.43*1168
FPS=60;T=14.;N=int(T*FPS);W,H,FOV,HY=1920,1080,80,.41;F=W/2/np.tan(np.radians(FOV/2));rng=np.random.default_rng(5)
P=cv2.imread('pano.png');P=cv2.addWeighted(P,1.45,cv2.GaussianBlur(P,(0,0),1.2),-.45,0);h,w=P.shape[:2]
def szog(t):
    u=np.clip((t-.7)/(T-1.5),0,1);r=.18;v=1/(1-r);return -55+110*(v*u*u/(2*r) if u<r else (1-v*(1-u)**2/(2*r) if u>1-r else v*(u-r/2)))
# --- napfoltok
L=cv2.GaussianBlur(cv2.cvtColor(P,6),(0,0),2.5).astype('f4');sat=cv2.cvtColor(P,40)[...,1]
def folt(poly,a,b):
    m=np.zeros((h,w),'u1');cv2.fillPoly(m,[np.array(poly)],255);m=cv2.GaussianBlur(m,(0,0),6).astype('f4')/255
    s=np.clip((L-a)/(b-a),0,1);return m*s*s*(3-2*s)*(sat<110)
nap=np.maximum.reduce([folt([(2110,1040),(2320,945),(2540,1167),(2180,1167)],206,222),
  folt([(280,960),(480,960),(700,1167),(300,1167)],205,232),
  folt([(530,960),(890,1000),(1010,1167),(640,1167)],165,205),
  folt([(1050,800),(1200,770),(1245,860),(1180,900),(1050,1000),(1060,1167),(880,1060),(880,940)],180,212),
  folt([(900,790),(1090,800),(1060,850),(920,860)],180,212)])
nap=cv2.GaussianBlur(nap,(0,0),2)
kan=np.zeros((h,w),'f4');cv2.fillPoly(kan,[np.array([(870,780),(1260,740),(1260,1167),(1000,1167),(885,1090)])],1);kan=cv2.GaussianBlur(kan,(0,0),4)[...,None]
SZIN=np.float32([.30,.20,.11])*(1-kan)+np.float32([.19,.18,.17])*kan
fal=np.zeros((h,w),'f4');fal[160:1110,1412:1800]=1;fal=cv2.GaussianBlur(fal,(0,0),5)*(L>185)*(sat<60);fal=cv2.GaussianBlur(fal,(0,0),3)
def zaj(sx,sy):
    n=cv2.GaussianBlur(rng.standard_normal((h//4+80,w//4+80)).astype('f4'),(0,0),sigmaX=sx,sigmaY=sy);n/=n.std();return n
Z1,Z2=zaj(6,4.5),zaj(3.2,2.4)
def arny(t):
    r=lambda Z,x,y:cv2.warpAffine(Z,np.float32([[1,0,-40+x],[0,1,-40+y]]),(w//4,h//4))
    szel=.6+.4*np.sin(.55*t+1)
    n=r(Z1,5*szel*np.sin(1.05*t),2*np.sin(.8*t+.6))+.7*r(Z2,5*szel*np.sin(1.75*t+1.1)+2*np.sin(3.1*t),2.5*np.sin(1.35*t))
    return cv2.resize(np.clip(.42+.6*n,0,1),(w,h))
# --- növények: (x0,x1,felfüggesztés y, alja y, lágy szél, kitérés px, ütem, irány 1=lóg -1=áll)
NOV=[(1434,1566,442,815,22,5.5,1.15,1),(660,778,365,512,20,2.2,1.4,1),(700,880,465,690,28,2.0,1.0,-1),(548,690,520,712,24,1.4,1.25,-1),(0,88,600,820,14,1.3,.9,-1)]
def leng(K,t):
    for i,(x0,x1,y0,y1,s,A,om,ir) in enumerate(NOV):
        a,b,c,d=max(0,x0-s-8),min(w,x1+s+8),max(0,y0-6),min(h,y1+30)
        X,Y=np.meshgrid(np.arange(a,b,dtype='f4'),np.arange(c,d,dtype='f4'))
        ma=lambda v:np.clip(v,0,1)**2*(3-2*np.clip(v,0,1))
        m=ma((X-(x0-s))/s if x0>0 else np.ones_like(X))*ma(((x1+s)-X)/s)
        u=np.clip((Y-y0)/(y1-y0),0,1);g=(u**1.3 if ir>0 else (1-u)**1.4)*ma((Y-y0+6)/12)*ma((d-Y)/28)
        dx=A*m*g*(np.sin(om*t+i*1.7-1.2*u)*.75+.25*np.sin(2.3*om*t+i)+.25*np.sin(.4*t))
        K[c:d,a:b]=cv2.remap(P,X-dx.astype('f4'),Y,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
xx=(np.arange(W)+.5-W/2)/F;yy=(np.arange(H)+.5-H*HY)/F;XX,YY=np.meshgrid(xx,yy);AA=np.arctan(XX)
MX=(AA*PF).astype('f4');MY=(YY*np.cos(AA)*PF+CY-.5).astype('f4')
def kocka(i):
    t=i/FPS;y=szog(t);K=P.copy();leng(K,t);s=arny(t);k=(nap*s)[...,None]*SZIN
    c=(np.radians(y-A0))*PF;x0=max(0,int(c-PF*.72));x1=min(w,int(c+PF*.72))
    K=cv2.convertScaleAbs(K[:,x0:x1].astype('f4')*(1-k[:,x0:x1]))
    b=abs(np.radians(szog(t+.4/FPS)-szog(t-.4/FPS)))*PF
    if b>.05:
        n=2*int(np.ceil((b+1)/2))+1;q=np.arange(n)-n//2;ker=np.clip(np.minimum(q+.5,b/2+.5)-np.maximum(q-.5,-b/2-.5),0,1);ker=np.clip((b/2+.5)-np.abs(q),0,1);K=cv2.filter2D(K,-1,(ker/ker.sum())[None].astype('f4'),borderType=cv2.BORDER_REPLICATE)
    return cv2.remap(K,MX+np.float32(c-.5-x0),MY,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
def hang(ki):
    sr=48000;n=int(T*sr);t=np.arange(n)/sr;Y=np.array([szog(v) for v in np.arange(0,T,.02)]);yaw=np.interp(t,np.arange(0,T,.02),Y)
    ki_=np.zeros((n,2))
    def pan(sig,ang,g):
        d=np.radians(np.asarray(ang)-yaw);p=.5+.42*np.sin(d);return np.stack([sig*np.sqrt(1-p),sig*np.sqrt(p)],1)*(g if np.isscalar(g) else g[:,None])
    zz=lambda:rng.standard_normal(n)
    sz=sosfilt(butter(2,[180,1500],'band',fs=sr,output='sos'),zz());sz/=sz.std();szel=.6+.4*np.sin(.55*t+1)
    ki_+=pan(sz,180,.0045*szel)+pan(sosfilt(butter(2,[2500,7000],'band',fs=sr,output='sos'),zz()),200,.004*szel**2)
    ki_+=np.stack([sosfilt(butter(2,220,fs=sr,output='sos'),zz())*.02 for _ in(0,1)],1)
    # hűtő: halk zúgás, akkor hallani jobban, amikor elé fordulunk (+19 fok)
    hu=sum(a*np.sin(2*np.pi*f*t+p) for f,a,p in((50,.5,0),(100,1,.4),(150,.35,1),(200,.3,2),(300,.12,.3)))*(1+.06*np.sin(2*np.pi*1.3*t))
    ki_+=pan(hu,19,.0035+.013*np.exp(-((yaw-19)/28)**2))
    # madarak az ablakok felől (a hátunk mögött)
    m=np.zeros((n,2))
    def csip(t0,f0,f1,d,g,ang,viv=0,vf=0):
        k=int(d*sr);i=int(t0*sr)
        if i+k>=n:return
        u=np.arange(k)/k;f=f0+(f1-f0)*u+viv*np.sin(2*np.pi*vf*u*d);ph=2*np.pi*np.cumsum(f)/sr;s=(np.sin(ph)+.12*np.sin(2*ph))*np.sin(np.pi*u)**.7*g
        p=.5+.42*np.sin(np.radians(ang)-np.radians(yaw[i]));m[i:i+k,0]+=s*np.sqrt(1-p);m[i:i+k,1]+=s*np.sqrt(p)
    def cinege(t0,ang,g,r):
        for j in range(r): csip(t0+j*.34,5200,5050,.10,g,ang);csip(t0+j*.34+.15,3950,3850,.13,g*.9,ang)
    def rigo(t0,ang,g):
        q=t0
        for _ in range(rng.integers(4,7)):
            f=rng.uniform(1900,3100);d=rng.uniform(.10,.26);csip(q,f,f*rng.uniform(.82,1.22),d,g,ang,rng.uniform(0,140),rng.uniform(8,22));q+=d+rng.uniform(.02,.09)
        for j in range(4):csip(q+j*.055,rng.uniform(4200,5600),rng.uniform(3600,6200),.045,g*.45,ang)
    def vereb(t0,ang,g):
        for j in range(rng.integers(2,5)):csip(t0+j*rng.uniform(.18,.3),rng.uniform(3300,3700),rng.uniform(4100,4700),.07,g,ang,300,45)
    rigo(.5,-140,.05);vereb(2.3,150,.02);cinege(3.5,-150,.03,4);rigo(5.6,165,.036);vereb(7.4,-160,.018);cinege(8.4,140,.026,3);rigo(10.1,-170,.045);vereb(12.0,150,.02);cinege(12.4,170,.018,3)
    m=sosfilt(butter(1,5200,fs=sr,output='sos'),m,axis=0)
    ir=rng.standard_normal((int(.9*sr),2))*np.exp(-np.arange(int(.9*sr))/sr*7.5)[:,None];ir=sosfilt(butter(1,[300,4500],'band',fs=sr,output='sos'),ir,axis=0);ir/=np.sqrt((ir**2).sum(0))
    m=.7*m+.55*np.stack([fftconvolve(m[:,c],ir[:,c])[:n] for c in(0,1)],1);ki_+=m
    e=np.minimum(1,np.minimum(t/.6,(T-t)/.9));ki_*=e[:,None];ki_*=.32/np.abs(ki_).max();ki_.astype('f4').tofile(ki);print('hang rms dB',20*np.log10(ki_.std()))
if __name__=='__main__':
    if len(sys.argv)<2:
        a=[kocka(i) for i in(20,60)];cv2.imwrite('nez.jpg',np.vstack([cv2.resize(cv2.hconcat([kocka(20),kocka(300)]),(1500,422)),cv2.resize(cv2.hconcat([kocka(430),kocka(820)]),(1500,422)),cv2.cvtColor(cv2.resize((np.maximum(nap,fal*.4)*255).astype('u1'),(1500,543)),8)]));sys.exit()
    hang('hang.f32')
    ff=subprocess.Popen(f'ffmpeg -loglevel error -y -f rawvideo -pix_fmt bgr24 -s {W}x{H} -r {FPS} -i - -f f32le -ar 48000 -ac 2 -i hang.f32 -c:v libx264 -crf 18 -g 60 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart {sys.argv[1]}'.split(),stdin=subprocess.PIPE)
    for i in range(N): ff.stdin.write(kocka(i).tobytes())
    ff.stdin.close();ff.wait()
