# A film befejezése egy nyelven: öt megszólalás, ráközelítés a telefonra, az Okoling indulása
import cv2,numpy as np,cairosvg,os
from xml.sax.saxutils import escape
from jelenet import W,H,FPS,olvas,kocka
K='/home/claude/r_oko-lang/okomov/klipek/'
VEG={'hu':[dict(V=K+'f2-v1-epito-hu1-video.mp4',k0=1,k1=77,f=['Nem értettem,','mit kér tőlem a főnököm.'],csend=(3.25,3.9)),
 dict(V=K+'f2-veg-hu-konyha.mp4',k0=1,k1=72,f=['Én csak bólogattam,','aztán lesz, ami lesz.'],csend=(3.0,3.9)),
 dict(V=K+'f2-veg-hu-raktar.mp4',k0=1,k1=62,f=['Rajtam egy egyszerű','mondat is kifogott.'],nema=2.27),
 dict(V=K+'f2-veg-hu2-szobalany.mp4',k0=3,k1=110,f=['Minden nap attól féltem,','hogy hozzám szólnak,','és nem értem. De…']),
 dict(V=K+'f2-veg-hu-srac.mp4',k0=3,f=['…aztán jött','az Okoling!'],zaj='../muse/utca_hang.mp4')]}
KEZD,ZK,ZV=30,39,62   # a logó éled; a ráközelítés eleje és vége (forráskocka)
def felirat(sorok,y=1455,fs=62):
    y-=(len(sorok)-2)*37
    t=''.join(f'<text x="{W/2}" y="{y+i*fs*1.2:.0f}" font-size="{fs}" text-anchor="middle" font-family="Inter" font-weight="800" fill="#fff" stroke="#14243A" stroke-width="13" stroke-linejoin="round" paint-order="stroke">{escape(s)}</text>' for i,s in enumerate(sorok))
    t+=''.join(f'<text x="{W/2}" y="{y+i*fs*1.2:.0f}" font-size="{fs}" text-anchor="middle" font-family="Inter" font-weight="800" fill="#fff">{escape(s)}</text>' for i,s in enumerate(sorok))
    b=cv2.imdecode(np.frombuffer(cairosvg.svg2png(bytestring=f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}">{t}</svg>'.encode()),np.uint8),-1);return b
FELIRAT=False   # István: a hang mellé nem kell felirat
def ir(im,b,a=1.):
    if not FELIRAT:return im
    y0,y1=1340,1620;q=b[y0:y1].astype(np.float32);m=q[...,3:]/255*a;im=im.copy();im[y0:y1]=np.clip(im[y0:y1]*(1-m)+q[...,:3]*m,0,255);return im
def beszelo(J):
    F=olvas(J['V']);b=felirat(J['f'])
    return [ir(cv2.resize(F[i],(W,H),interpolation=cv2.INTER_LANCZOS4),b) for i in range(J['k0'],J['k1'])]
def zold(f):
    x=f.astype(np.float32);return x[...,1]-np.maximum(x[...,0],x[...,2])
def sarkok(f):
    m=(zold(f)>90).astype(np.uint8);_,l,s,_=cv2.connectedComponentsWithStats(m);j=1+s[1:,4].argmax();x,y,w,h=s[j,:4];m=l==j;E=[]
    ys=np.arange(int(y+h*.2),int(y+h*.8));xs=np.arange(int(x+w*.25),int(x+w*.75))
    E.append(np.float32([[np.argmax(m[v]),v] for v in ys if m[v].any()]));E.append(np.float32([[m.shape[1]-1-np.argmax(m[v][::-1]),v] for v in ys if m[v].any()]))
    E.append(np.float32([[u,np.argmax(m[:,u])] for u in xs if m[:,u].any()]));E.append(np.float32([[u,m.shape[0]-1-np.argmax(m[:,u][::-1])] for u in xs if m[:,u].any()]))
    V=[]
    for e in E:vx,vy,x0,y0=cv2.fitLine(e,cv2.DIST_HUBER,0,.01,.01).ravel();V.append((vy,-vx,vy*x0-vx*y0))
    M=lambda p,q:np.linalg.solve(np.float64([p[:2],q[:2]]),np.float64([p[2],q[2]]))
    return np.float64([M(V[0],V[2]),M(V[1],V[2]),M(V[1],V[3]),M(V[0],V[3])])
def telefon(J,NY):
    D='app_'+NY+'/';sp=[cv2.imread(f'{D}s{k:02}.png') for k in range(44)];ok=[cv2.imread(f'{D}o{k:02}.jpg') for k in range(48)];bg=sp[0][5,5].tolist()
    F=olvas(J['V']);Q=np.stack([sarkok(f) for f in F[:ZV+2]]);Qp=np.pad(Q.reshape(len(Q),8),((2,2),(0,0)),'edge');kr=np.float64([.08,.24,.36,.24,.08]);Q=np.stack([np.convolve(Qp[:,c],kr,'valid') for c in range(8)],1).reshape(-1,4,2)*1.5+.25
    b=felirat(J['f']);o=[];PH=2300;pad=(PH-H)//2;C0=np.float32([[0,0],[W,0],[W,PH],[0,PH]]);V=np.float64([[0,-pad],[W,-pad],[W,H+pad],[0,H+pad]])
    for i in range(J['k0'],ZV+1):
        f=F[i];g=zold(f);m=np.clip((g-25)/110,0,1);near=cv2.dilate((g>90).astype(np.uint8),np.ones((13,13)))>0;m=np.where(near,m,0).astype(np.float32);ff=f.astype(np.float32);kz=cv2.dilate((g>90).astype(np.uint8),np.ones((25,25)))>0;br=ff[...,2]>ff[...,0]+25;ff[...,1]=np.where(kz,np.minimum(ff[...,1],np.where(br,ff[...,2]*.74,np.maximum(ff[...,0],ff[...,2])+4)),ff[...,1])
        c=cv2.copyMakeBorder(sp[min(max(i-KEZD,0),43)] if i>=KEZD else np.full((H,W,3),bg,np.uint8),pad,pad,0,0,cv2.BORDER_CONSTANT,value=bg)
        e=np.clip((i-ZK)/(ZV-ZK),0,1);e=e*e*(3-2*e);q=Q[i];w0=np.linalg.norm(q[1]-q[0]);u=((W/w0)**e-1)/(W/w0-1);cel=(q*(1-u)+V*u).astype(np.float32)
        S15=np.float64([[1.5,0,.25],[0,1.5,.25],[0,0,1]]);A=cv2.getPerspectiveTransform(q.astype(np.float32),cel)@S15;im=cv2.warpPerspective(ff,A,(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE);mm=cv2.warpPerspective(m,A,(W,H),flags=cv2.INTER_LINEAR)[...,None]
        T=cv2.getPerspectiveTransform(C0,cel);k=w0*(W/w0)**e/W;cc=c if k>.6 else cv2.GaussianBlur(c,(0,0),.42/k);ci=cv2.warpPerspective(cc,T,(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT,borderValue=bg)
        mm=np.maximum(mm,np.clip((e-.8)/.17,0,1))
        im=np.clip(im*(1-mm)+ci*mm,0,255).astype(np.uint8)
        if e<.45:im=ir(im,b,float(np.clip(1-e/.4,0,1)))
        o.append(im)
    r=[sp[min(j,43)] for j in range(ZV+1-KEZD,49)];o+=r;ok_=lambda n:kocka(ok,min(n*.5,46.9))
    for n in range(74):
        a=min((n+1)/10,1);im=ok_(n);o.append(im if a==1 else cv2.addWeighted(sp[43],1-a,im,a,0))
    return o
