"""A csent gömbök – 1. rész: a két elejtett gömb fizikával, 1,25x gyorsítás (24 kockás felvétel 30-cal lejátszva)."""
import cv2,numpy as np,subprocess,sys,gomb as g,por
from scipy.optimize import least_squares
FPS=30; YH=900.; H=570/47.; F=2060.
def vet(X,D,h):            # világ (sugárnyi egység) -> kép: x, talppont y, R, magasság px
    s=F/D; return 540+X*s,YH+H*s,s,h*s
def vil(x,y): s=(y-YH)/H; return (x-540)/s,F/s
G=62.; E=.56; SUB=8
def szim(x0,y0,yt,vx,vz,T,spin):
    """x0,y0 a gömb közepe induláskor a képen, yt a talppont mélysége; vz>0 a kamera felé"""
    X,D=vil(x0,yt); s=F/D; h=(yt-s-y0)/s; vh=0.; M=np.eye(3); w=np.array(spin,float); ki=[]; ut=[]; dt=1/FPS/SUB; gur=False
    for i in range(int(T*FPS*SUB)+1):
        ki.append((X,D,h,M.copy()))
        if not gur:
            vh-=G*dt; h+=vh*dt
            if h<=0:
                ut.append((i/FPS/SUB,abs(vh))); h=0; vh=-vh*E; vx*=.86; vz*=.86; w=np.array([-vz,0,vx])*.8+w*.2
                if vh<2.0: gur=True; vh=0
        else:
            v=np.hypot(vx,vz); a=1.9+.10*v; k=max(0,v-a*dt)/v if v>1e-6 else 0; vx*=k; vz*=k; w=np.array([-vz,0,vx]); 
        X+=vx*dt; D-=vz*dt
        n=np.linalg.norm(w)
        if n>1e-6: M=cv2.Rodrigues((w*dt).astype(np.float64))[0]@M
    return ki,ut
def loves(x0,y0,yt,cel,T,spin):   # olyan indulás, hogy a kívánt helyen álljon meg
    def f(p): X,D,_,_=szim(x0,y0,yt,*p,T,spin)[0][-1]; a=vet(X,D,0); return (a[0]-cel[0])/20,(a[1]-cel[1])/20
    return least_squares(f,(-2.,2.),diff_step=.02).x
#         név  indul x0,y0  talpmélység  cél            végső állás         pörgés
GOLYO=[dict(n='de',be=150,x0=800,y0=1225,yt=1462,cel=(640,1592),M=g.forg(-14,26,141),spin=(3,0,-5)),
       dict(n='gb',be=163,x0=868,y0=1222,yt=1455,cel=(868,1500),M=g.forg(18,-22,-52),spin=(-2,1,4))]
T=5.
for b in GOLYO:
    p=loves(b['x0'],b['y0'],b['yt'],b['cel'],T,b['spin']); b['ki'],b['ut']=szim(b['x0'],b['y0'],b['yt'],*p,T,b['spin']); b['M0']=b['ki'][-1][3].T@b['M']
    v=b['ki']; b['all']=max(i for i in range(len(v)-1) if abs(v[i][0]-v[i+1][0])+abs(v[i][1]-v[i+1][1])>1e-5)/FPS/SUB
    print(b['n'],p.round(2),'ütések',[(round(t+b['be']/FPS,2),round(a,1)) for t,a in b['ut']],'megáll',round(b['be']/FPS+b['all'],2))
KI=216/FPS+.45    # kialvás kezdete
def energia(t,b):  # pislákolva alszik ki
    u=(t-KI-(.0 if b['n']=='de' else .22))/.75
    if u<=0: return 1.
    if u>=1: return 0.
    return float(np.clip((1-u)**1.3*(1-.55*(np.sin(u*31)>.35)),0,1))
VEG=cv2.imread('k2/215.png'); _m=np.zeros((1280,720),np.uint8); _m[440:700,708:]=255
VEG=cv2.inpaint(VEG,_m,5,cv2.INPAINT_TELEA)
PA=por.allando('k2',range(0,216,9),VEG.astype(np.float32)); VT=por.tiszta(VEG,PA); por.fenyterkep(VT)
def hatter(n):
    f=por.tiszta(cv2.imread(f'k2/{n:03d}.png'),PA,VEG.astype(np.float32)) if n<215 else VT; return cv2.resize(f,(1080,1920),interpolation=cv2.INTER_CUBIC).astype(np.float32).clip(0,255)/255
P_=cv2.resize(cv2.imread('k2/214.png'),(1080,1920)).astype(np.float32)/255
def okomaszk(f):   # Oko előtte van a gömbnek, amíg az ki nem esik mögüle
    d=(f[...,0]-1.1*f[...,2])-(P_[...,0]-1.1*P_[...,2]); d=cv2.GaussianBlur(d,(0,0),1.5); m=(d>.13).astype(np.uint8); m=cv2.morphologyEx(cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((9,9))),cv2.MORPH_CLOSE,np.ones((41,41))); m=cv2.GaussianBlur(m.astype(np.float32),(0,0),1.6)
    m[:,:560]=0; m[1330:]=0; return m[...,None]
def kocka(n):
    f=nyers(n); tk=cv2.resize(cv2.GaussianBlur(por.oko(cv2.imread(f'k2/{n:03d}.png').astype(np.float32),VEG.astype(np.float32)),(0,0),2),(1080,1920)) if n<215 else None
    return por.por(f.copy(),n,tk)
def nyers(n):
    f=hatter(n); t=n/FPS; L=[b for b in GOLYO if n>=b['be']]
    if not L: return f
    li=(f**2.2)[...,::-1].copy(); ossz=np.zeros_like(li)
    kozep=[b['ki'][min(int((t-b['be']/FPS)*FPS*SUB),len(b['ki'])-1)] for b in L]
    mozog=any(t<b['be']/FPS+min(b['all'],1.6) for b in L); al=([0,.5,1,1.5,2,2.5,3,3.5] if any(t<b['be']/FPS+.55 for b in L) else [0,2,4]) if mozog else [0]
    for q in al:
        i=li.copy(); lista=[]
        for b in L:
            u=min((t-b['be']/FPS)*FPS*SUB+q,len(b['ki'])-2); j=int(u); k=u-j; A,B=b['ki'][j],b['ki'][j+1]; X,D,h=[A[c]*(1-k)+B[c]*k for c in range(3)]; M=A[3]; x,y,R,mg=vet(X,D,h); lista.append((x,y,R,M@b['M0'],b['n'],energia(t,b),mg))
        ossz+=g.tesz(i,lista)
    o=np.clip(ossz/len(al),0,1)[...,::-1]**(1/2.2)
    if any(n<b['be']+16 for b in L): m=okomaszk(f); o=o*(1-m)+f*m
    return o
N=216+45
if __name__=='__main__':
    if len(sys.argv)>1:
        z=[cv2.resize((kocka(n)[1000:1700,480:1080]*255).astype(np.uint8),None,fx=.55,fy=.55) for n in map(int,sys.argv[1].split(','))]
        k=6; z+=[z[0]*0]*(-len(z)%k); cv2.imwrite('/tmp/q.png',np.vstack([np.hstack(z[i:i+k]) for i in range(0,len(z),k)])); sys.exit()

    SR=48000; V='/home/claude/r_oko-lang/okomov/klipek/csent-2-v1-video.mp4'
    a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',V,'-af','atempo=1.25','-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).reshape(-1,2).copy()
    L=int(N/FPS*SR); o=np.zeros((L,2),np.float32); a=a[:int(216/FPS*SR)]; o[:len(a)]=a
    # a csendes morajlás meghosszabbítása
    q=a[int(4.05*SR):int(4.40*SR)]; q=np.vstack([q,q[::-1]]); p=len(a)-2400; f=np.linspace(0,1,2400)[:,None]
    R=np.tile(q,(20,1))[:L-p]; R[:2400]*=f; o[p:p+2400]*=1-f; o[p:]+=R
    rng=np.random.default_rng(4)
    def koppan(t0,ero,alap,pan):
        n=int(.55*SR); t=np.arange(n)/SR; w=np.zeros(n)
        for m,am,le in((1,1,16),(1.52,.55,22),(2.31,.6,26),(2.94,.35,34),(4.07,.3,45),(5.4,.2,60)): w+=am*np.exp(-t*le*(1.1-.2*ero))*np.sin(2*np.pi*alap*m*t+rng.random()*6)
        w*=1-np.exp(-t*6000); w+=.9*np.exp(-t*60)*np.sin(2*np.pi*(170+40*ero)*t)          # fa padló
        w+=.5*np.exp(-t*900)*rng.standard_normal(n)                                        # kemény csattanás
        i=int(t0*SR); e=min(L,i+n); w=w[:e-i,None]*np.array([1-pan,pan])*2; o[i:e]+=(.12*ero**1.15*w).astype(np.float32)
    for b in GOLYO:
        al=1480 if b['n']=='de' else 1730; pa=.5 if b['n']=='de' else .62
        for t0,v in b['ut']: koppan(t0+b['be']/FPS,v/22.5,al*(1+.02*rng.standard_normal()),pa)
        t1=b['be']/FPS+b['ut'][-1][0]; t2=b['be']/FPS+b['all']; i,e=int(t1*SR),int(t2*SR); n=e-i                # gurulás
        z=np.convolve(rng.standard_normal(n+400),np.hanning(60)/30,'same')[:n]; z-=np.convolve(z,np.ones(400)/400,'same'); u=np.linspace(0,1,n)
        o[i:e]+=(.020*z*(1-u)**1.2*(1+.4*np.sin(u*(1-u*.5)*70)))[:,None].astype(np.float32)
        t1=KI+(0 if b['n']=='de' else .22); n=int(.8*SR); i=int(t1*SR); t=np.arange(n)/SR; fr=520*np.exp(-t*2.6)*(1 if b['n']=='de' else 1.19)   # kialvás
        w=np.sin(2*np.pi*np.cumsum(fr)/SR)*np.exp(-t*4)*(1-np.exp(-t*60))*.030*(1-.6*(np.sin(t/.75*31)>.35)); e=min(L,i+n); o[i:e]+=w[:e-i,None].astype(np.float32)
    o=np.tanh(o*1.0); o[-1200:]*=np.linspace(1,0,1200)[:,None]; o.astype(np.float32).tofile('hang1.f32')
    pp=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s','1080x1920','-r',str(FPS),'-i','-','-f','f32le','-ar',str(SR),'-ac','2','-i','hang1.f32','-c:v','libx264','-crf','17','-preset','medium','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-movflags','+faststart','../kuld/Csent_gombok_1_klip.mp4'],stdin=subprocess.PIPE)
    for n in range(N): pp.stdin.write((np.clip(kocka(n),0,1)*255+.5).astype(np.uint8).tobytes())
    pp.stdin.close(); pp.wait()
