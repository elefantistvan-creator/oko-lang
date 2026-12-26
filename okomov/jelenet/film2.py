# A 2. film összerakása: python3 film2.py [nyelv]  -> ../kuld/Okoling_2_film.mp4
import subprocess,wave,sys,cv2,numpy as np
from jelenet import *
K='/home/claude/r_oko-lang/okomov/klipek/';S=48000;NY=sys.argv[1] if len(sys.argv)>1 else 'hu'
SZ={'hu':[['Mit mondott?','Nem értem…'],['Kért valamit,','de mit?'],['Hová tegyem?','Nem értem, mit mond.'],['Egy szót sem','értek franciául.'],['Megint nem értem.','Most mit csináljak?']]}   # jelenetszám szerint: 1 építkezés, 2 konyha, 3 raktár, 4 taxi, 5 szobalány
JJ=[dict(V=K+'f2-1-epitkezes-v2-video.mp4',k0=8,k1=108,pop=60,hely=(540,440,880,320),fej=(325,725),fs=72,csend=(2.0,4.8),hang=[]),
    dict(V=K+'f2-2-konyha-v1-video.mp4',k0=5,k1=108,pop=70,hely=(560,395,800,320),fej=(440,665),fs=72,csend=(1.9,3.1),hang=[(3.1,3.75)]),
    dict(V=K+'f2-3-raktar-v2-video.mp4',k0=1,k1=119,pop=88,veg=.3,hely=(545,365,860,320),fej=(470,600),fs=72,csend=(2.1,4.8),hang=[]),
    dict(V=K+'f2-4-taxi-v1-video.mp4',k0=5,k1=119,pop=78,veg=1,hely=(545,365,840,320),fej=(690,590),fs=72,csend=(2.1,4.8),hang=[],zaj='../muse/utca_hang.mp4'),
    dict(V=K+'f2-5-szobalany-v1-video.mp4',k0=3,k1=119,pop=81,veg=.38,hely=(540,480,860,320),fej=(405,755),fs=72,csend=(2.9,4.8),hang=[])]
SOR=[0,1,3,2,4]   # sorrend (István): építkezés, konyha, taxi, raktár, szobalány
JJ=[JJ[i] for i in SOR];SZ={k:[v[i] for i in SOR] for k,v in SZ.items()}
def aud(V):return np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',V,'-ac','1','-ar',str(S),'-f','s16le','-'],capture_output=True).stdout,np.int16).astype(np.float64)/32768
def hurok(x,n,xf=S//4):   # háttérzaj folytatása átúsztatva
    o=x.copy()
    while len(o)<n+xf:r=np.linspace(0,1,xf);o=np.concatenate([o[:-xf],o[-xf:]*np.sqrt(1-r)+x[:xf]*np.sqrt(r),x[xf:]])
    return o[:n]
t=np.arange(int(.16*S))/S;PLOP=np.sin(2*np.pi*(300*t+2600*t**2))*np.exp(-t*26)*np.minimum(t*400,1)*.22
rng=np.random.default_rng(3);z=rng.normal(size=int(.55*S));u=np.linspace(0,1,len(z));z=np.diff(np.cumsum(z)*.0+np.convolve(z,np.ones(24)/24,'same'),prepend=0);SUHI=z/abs(z).max()*np.sin(np.pi*u)**2*.16
class Ki:   # képkockák egyenesen a videóba, nem a memóriába
    def __init__(s):s.p=subprocess.Popen(f'ffmpeg -v error -y -f rawvideo -pix_fmt rgb24 -s {W}x{H} -r 24 -i - -c:v libx264 -crf 20 -preset faster -pix_fmt yuv420p kep.mp4'.split(),stdin=subprocess.PIPE)
    def __iadd__(s,F):
        for f in F:s.p.stdin.write(cv2.cvtColor(f,4).tobytes())
        return s
def epit(N=None):
    A=[];n=0;elozo=None;ki=Ki()
    for i,J in enumerate(JJ[:N]):
        J['T']=SZ[NY][i];F=list(jelenet(J));L=ido(**J)
        if elozo is not None:
            T=list(atvezeto(elozo,F[0],*JJ[i-1]['hely'][:2]));ki+=T;A.append((SUHI,n/FPS-.05));n+=len(T)
        x=aud(J['V']);sz=x[int(J['k0']/24*S):int(J['pop']/24*S)];g=.105/np.sqrt(np.mean(np.sort(abs(sz))[len(sz)//2:]**2));c0,c1=(int(v*S) for v in J['csend']);hz=len(F)+13;b=hurok(x[c0:c1],int(hz/FPS*S))*min(g,2.5)
        d=len(sz);xf=S//10;b[:d-xf]=0;b[d-xf:d]*=np.linspace(0,1,xf);sz=sz*g;sz[-xf:]*=np.linspace(1,0,xf);b[-S//4:]*=np.linspace(1,0,S//4);A+=[(sz,n/FPS),(b,n/FPS)]
        if 'zaj' in J:   # a Muse itt szinte néma hátteret adott: halk utcazaj az 1. filmből
            q=aud(J['zaj'])[:int(hz/FPS*S)].copy();q*=.016/np.sqrt((q**2).mean());q[:S//4]*=np.linspace(0,1,S//4);q[-S//4:]*=np.linspace(1,0,S//4);A.append((q,n/FPS))
        for a0,a1 in J['hang']:
            m=next(k for k,q in enumerate(L) if q>=a0*24);h=x[int(a0*S):int(a1*S)].copy();w=S//20;h[:w]*=np.linspace(0,1,w);h[-w:]*=np.linspace(1,0,w);A.append((h*g*2,(n+m)/FPS))
        A.append((PLOP,(n+next(k for k,q in enumerate(L) if q>=J['pop']))/FPS));ki+=F;n+=len(F);elozo=F[-1];print(i+1,'jelenet',len(F)/FPS,'mp')
    if N is None:   # befejezés
        import veg
        szint=lambda x:.105/np.sqrt(np.mean(np.sort(abs(x))[len(x)//2:]**2))
        for i,J in enumerate(veg.VEG[NY]):
            F=veg.beszelo(J) if 'k1' in J else veg.telefon(J,NY)
            if i==0:T=list(atvezeto(elozo,F[0],*JJ[-1]['hely'][:2]));ki+=T;A.append((SUHI,n/FPS-.05));n+=len(T)
            x=aud(J['V']);k0=int(J['k0']/24*S);k1=int(J.get('k1',62)/24*S);y=x[k0:k1].copy();g=szint(y)
            if 'nema' in J:q=int((J['nema']-J['k0']/24)*S);y[q-1500:q]*=np.linspace(1,0,1500);y[q:]=0
            r=S//50;y[:r]*=np.linspace(0,1,r);y[-r*2:]*=np.linspace(1,0,r*2);A.append((y*g,n/FPS))
            if 'zaj' in J:
                q=aud(J['zaj'])[:int(2.5*S)].copy();q*=.014/np.sqrt((q**2).mean());q[:r]*=np.linspace(0,1,r);q[-S:]*=np.linspace(1,0,S);A.append((q,n/FPS))
                A.append((SUHI*.8,(n+veg.ZK-J['k0'])/FPS+.1))
                for f0,d,v in((659.3,.0,.10),(987.8,.14,.10),(1318.5,.30,.075)):tt=np.arange(int(1.8*S))/S;A.append(((np.sin(2*np.pi*f0*tt)+.3*np.sin(4*np.pi*f0*tt)*np.exp(-tt*5))*np.exp(-tt*3.2)*np.minimum(tt*250,1)*v,(n+veg.ZV-J['k0'])/FPS-.35+d))
            ki+=F;n+=len(F);print('vég',i+1,len(F)/FPS,'mp')
    m=np.zeros(int(n/FPS*S)+S)
    for x,t0 in A:k=int(max(t0,0)*S);x=x[:len(m)-k];m[k:k+len(x)]+=x
    m=np.tanh(m[:int(n/FPS*S)]*1.15)*.9;w=wave.open('h.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(S);w.writeframes((m*32767).astype('<i2').tobytes());w.close()
    ki.p.stdin.close();ki.p.wait();subprocess.run('ffmpeg -v error -y -i kep.mp4 -i h.wav -c:v copy -c:a aac -b:a 160k -movflags +faststart ../kuld/Okoling_2_film.mp4'.split(),check=True);print('film',n/FPS,'mp, csúcs',abs(m).max());return ki
if __name__=='__main__':epit()
