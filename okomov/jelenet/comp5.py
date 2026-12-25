import sys,cv2,numpy as np,subprocess,wave
A0=sys.argv;sys.argv=['x'];import comp4 as d;c=d.c;sys.argv=A0
from scipy.signal import butter,sosfilt
W,H=1280,720;A=d.read('../muse/A1.mp4');B=d.read('../muse/B2.mp4')
seq=[A[i] for i in range(84,0,-1)]+[B[i] for i in range(0,28,2)]+[B[i] for i in range(28,112)]
nA=84;PRE=12;OUT=len(seq)+PRE;TOT=OUT+22;c.K=.72;c.CX,c.CY=655,225
print('hossz',TOT/24)
def pop(q):   # megjelenés rugózása
    q=min(max(q,0),1);u=q-1;return max(.05,1+2.2*u**3+1.2*u*u)
def fr(i):
    im=c.bg(i/24*.8).copy();t1=(i-PRE)/24+.55;t2=(i-OUT)/24+.62
    for t in (t1,t2):c.puffs(im,t,False)
    if PRE<=i<OUT+2:   # eltűnéskor nem zsugorodik: a legsűrűbb felhő mögött elhalványul
        k=min(i-PRE,len(seq)-1);s=pop((i-PRE+1)/9);d.oko(im,seq[k],K=.66*s,al=1 if i<OUT-2 else [.85,.6,.35,.12][i-OUT+2])
    for t in (t1,t2):c.puffs(im,t,True)
    d.people(im);return c.grain(im,i)
if len(sys.argv)>1:
    L=[int(x) for x in sys.argv[1:]];cv2.imwrite('ell.png',np.vstack([np.hstack([cv2.resize(fr(i),(960,540)) for i in L[k:k+2]]) for k in range(0,len(L),2)]));sys.exit()
S=44100;X=np.zeros(int(TOT/24*S));R=np.random.default_rng(1)
def put(x,t,g):i=int(t*S);x=x[:len(X)-i];X[i:i+len(x)]+=x*g
bp=lambda x,a,b:sosfilt(butter(2,[a,b],'band',fs=S,output='sos'),x);nrm=lambda x:x/np.abs(x).max()
def poof(t):
    x=np.arange(int(.7*S))/S;put(nrm(bp(R.normal(size=len(x)),180,1500)*np.minimum(1,x/.03)*np.exp(-x*7)),t,.45)
    x=np.arange(int(.2*S))/S;put(np.sin(2*np.pi*np.cumsum(260+900*(x/.2)**.6)/S)*np.sin(np.pi*x/.2)**.6,t+.06,.18)
poof((PRE-2)/24);poof((OUT-4)/24)
a=np.frombuffer(subprocess.run(f'ffmpeg -loglevel error -i ../muse/B1.mp4 -ac 1 -ar {S} -f s16le -'.split(),capture_output=True).stdout,np.int16)/32768.
i0=int(28/24*S);seg=a[i0:int(111/24*S)].copy();seg[:2000]*=np.linspace(0,1,2000);seg[-4000:]*=np.linspace(1,0,4000);put(seg,(PRE+nA+14)/24,min(4,.8/np.abs(seg).max()))
w=wave.open('h5.wav','wb');w.setparams((1,2,S,0,'NONE',''));w.writeframes((np.clip(X,-.97,.97)*32767).astype('<i2').tobytes());w.close()
p=subprocess.Popen(f'ffmpeg -y -loglevel error -f rawvideo -pix_fmt rgb24 -s {W}x{H} -r 24 -i - -i h5.wav -c:v libx264 -crf 18 -pix_fmt yuv420p -c:a aac -b:a 160k -movflags +faststart ../kuld/Oko_teljes_jelenet.mp4'.split(),stdin=subprocess.PIPE)
for i in range(TOT):p.stdin.write(cv2.cvtColor(fr(i),cv2.COLOR_BGR2RGB).tobytes())
p.stdin.close();p.wait()
