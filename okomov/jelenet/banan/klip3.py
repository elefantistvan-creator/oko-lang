"""3. klip: tábla, labda, sárga kockák + kopogásuk. A villanás alatt a tábla kéken fénylik: a takarást a megvilágítás levonásával mérjük."""
import sys,wave,subprocess
sys.argv=['x'];import klip1;from klip1 import *;from kocka import kockak,palya,T0,IND,kep;from pilla import tiszta
from scipy.signal import butter,sosfilt
B='/home/claude/r_oko-lang/okomov/klipek/banan-film-3-ene.mp4';_t=klip1.takar;ref=None
def takar2(im):
    global ref
    kis=cv2.resize(im.max(2),(135,240),interpolation=cv2.INTER_AREA);m=cv2.medianBlur(kis,31).astype('f4')
    if ref is None:ref=m
    d=cv2.resize(np.clip(m-ref,0,None),(1080,1920));d*=np.clip((1022-yy)/8,0,1);v=im.astype('f4');M=v.max(2);e=np.clip(M-np.where(d>4,d*1.15+6,0),0,255)/np.maximum(M,1);return _t(np.clip(v*e[...,None],0,255))
klip1.takar=takar2
SR=48000;R=np.random.default_rng(4);S=np.zeros((SR*6,2));bp=lambda x,a,b:sosfilt(butter(2,[a,b],'band',fs=SR,output='sos'),x)
def tesz(x,t,g,p):
    i=int(t*SR);m=min(len(x),len(S)-i);S[i:i+m]+=np.c_[x[:m]*np.cos((p+1)*np.pi/4),x[:m]*np.sin((p+1)*np.pi/4)]*g*1.4
KOPP=[]
for i in range(6):
    t=T0+IND[i]
    for d,g in zip([.56+.03*(i%3),.30,.17,.10],[1,.55,.3,.13]):
        t+=d
        if t>5.95:continue
        X=float(kep(palya(i,t)[0])[0]);f=R.uniform(.88,1.16)*(1-.12*(i%2));x=np.arange(int(.16*SR))/SR
        z=np.sin(2*np.pi*430*f*x)*np.exp(-x*48)+.6*np.sin(2*np.pi*1130*f*x)*np.exp(-x*75)+.35*np.sin(2*np.pi*2350*f*x)*np.exp(-x*120)+.5*np.sin(2*np.pi*120*x)*np.exp(-x*42)+.5*bp(R.normal(size=len(x)),1800,7000)*np.exp(-x*300);tesz(z,t,.20*g,np.clip((X-540)/540,-1,1)*.7);KOPP.append(round(t,2))
x=np.arange(int(.5*SR))/SR;tesz(bp(R.normal(size=len(x)),500,2600)*np.sin(np.pi*x/.5)**2,T0,.10,-.3)
w=wave.open('k3.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(S,-1,1)*32767).astype('<i2').tobytes());w.close()
NY=be(B);G=gombhely(NY);takar2(NY[0])
def egy(i):return kockak(ratesz(tiszta(NY[i]),G[i]),i/24).clip(0,255).astype('u1')
if __name__=='__main__':
    from multiprocessing import Pool
    cv2.setNumThreads(1);ff=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s','1080x1920','-r','24','-i','-','-i',B,'-i','k3.wav','-filter_complex','[1:a][2:a]amix=2:normalize=0,alimiter=limit=0.9[a]','-map','0:v','-map','[a]','-c:v','libx264','-crf','16','-preset','medium','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','Banan_3_ene.mp4'],stdin=subprocess.PIPE)
    with Pool() as p:
        for o in p.imap(egy,range(len(NY))):ff.stdin.write(o.tobytes())
    cv2.imwrite('k3_vege.png',o);ff.stdin.close();ff.wait()
