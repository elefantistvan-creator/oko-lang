# „A lepel" kedvcsináló: klip + rajzfilmes körzárás a szemre + „Hamarosan." python3 lepel.py resz nyelv
import sys,subprocess,wave,cv2,numpy as np,cairosvg
from jelenet import W,H,FPS,olvas
K='/home/claude/r_oko-lang/okomov/klipek/';S=48000
R={'1':dict(V=K+'lepel-1-v1-video.mp4',k1=166,szem=(417,855),ut=[(.15,0),(.55,3),(.95,0),(1.35,5),(1.75,3),(2.05,7)])}
SZO={'hu':'Hamarosan…'}
J=R[sys.argv[1] if len(sys.argv)>1 else '1'];NY=sys.argv[2] if len(sys.argv)>2 else 'hu'
F=olvas(J['V']);k1=J['k1'];cx,cy=J['szem'];g=np.hypot(*np.mgrid[-cy:H-cy,-cx:W-cx].astype(np.float32));mx=g.max()
t=cv2.imdecode(np.frombuffer(cairosvg.svg2png(bytestring=f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}"><text x="{W/2}" y="985" font-size="118" text-anchor="middle" font-family="Poppins" font-weight="700" fill="#fff">{SZO[NY]}</text></svg>'.encode()),np.uint8),-1)
ta=t[...,3].astype(np.float32)/255;f1=cv2.resize(ta,(W//4,H//4));fk=cv2.resize(cv2.GaussianBlur(f1,(0,0),14)*1.5+cv2.GaussianBlur(f1,(0,0),5)*.6,(W,H))
bg=np.float32([16,8,5]);sz=np.float32([255,150,45])
p=subprocess.Popen(f'ffmpeg -v error -y -f rawvideo -pix_fmt rgb24 -s {W}x{H} -r 24 -i - -c:v libx264 -crf 18 -preset medium -pix_fmt yuv420p lk.mp4'.split(),stdin=subprocess.PIPE);n=0
def ki(im):
    global n
    p.stdin.write(cv2.cvtColor(im,4).tobytes());n+=1
ZAR=k1-9   # innen szűkül a kör
for i in range(k1+22):
    im=cv2.resize(F[min(i,k1)],(W,H),interpolation=cv2.INTER_LANCZOS4)
    if i>=ZAR:
        d=i-ZAR
        r=mx+(135-mx)*(1-(1-min(d/13,1))**2.4) if d<13 else 135 if d<23 else 135*max(1-((d-22)/5)**1.5,0) 
        a=np.clip((r-g)/2.5+.5,0,1)[...,None];im=np.clip(im*a+bg*(1-a),0,255).astype(np.uint8)
    ki(im)
vege=n
for i in range(52):
    a=np.clip((i-5)/12,0,1);a=a*a*(3-2*a);v=1+.12*np.sin(i/7);c=bg+(sz-bg)*np.clip(fk*a*v*.62,0,1)[...,None];m=(ta*a)[...,None];ki(np.clip(c*(1-m)+255*m,0,255).astype(np.uint8))
p.stdin.close();p.wait()
x=np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',J['V'],'-ac','1','-ar',str(S),'-f','s16le','-'],capture_output=True).stdout,np.int16)/32768.
N=int(n/FPS*S);o=np.zeros(N+3*S);w=S//4;x=x*2.6;x[-w:]*=np.linspace(1,0,w);o[:len(x)]+=x
def put(y,t0,v):k=int(t0*S);o[k:k+len(y)]+=y*v
def penget(f,d=.5):t=np.arange(int(d*S))/S;return sum(np.sin(2*np.pi*f*h*t)*np.exp(-t*(9+5*h))/h**1.3 for h in range(1,7))*np.minimum(t*900,1)
def doboz(f,d=1.8):t=np.arange(int(d*S))/S;return (np.sin(2*np.pi*f*t)*np.exp(-t*2.6)+.35*np.sin(2*np.pi*f*3.01*t)*np.exp(-t*7))*np.minimum(t*500,1)
for t0,s in J['ut']:put(penget(146.8*2**(s/12)),t0,.085)
for t0 in (4.0,):put(penget(110,.8),t0,.16)
u=np.arange(int(.22*S))/S;put(np.sin(2*np.pi*(700*u-1250*u**2))*np.exp(-u*14)*np.minimum(u*400,1),(vege-5)/FPS,.22)
for k,f in enumerate((587.3,880,1174.7)):put(doboz(f),vege/FPS+.32+.16*k,.085)
o=np.tanh(o[:N]*1.1);o[-S//3:]*=np.linspace(1,0,S//3);print('csúcs',abs(o).max(),'hossz',n/FPS)
q=wave.open('lh.wav','wb');q.setnchannels(1);q.setsampwidth(2);q.setframerate(S);q.writeframes((o/max(abs(o).max(),1e-6)*.8*32767).astype('<i2').tobytes());q.close()
KI=f'../kuld/Oko_a_lepel_{sys.argv[1] if len(sys.argv)>1 else "1"}.mp4';subprocess.run(f'ffmpeg -v error -y -i lk.mp4 -i lh.wav -c:v copy -c:a aac -b:a 160k -movflags +faststart {KI}'.split(),check=True)
