"""Végső összerakás: eleje = saját vázlat, közép = Muse (0-4 mp), vége = Muse, javítva a saját képpel. 1080x1920, 24 kocka."""
import cv2,numpy as np,subprocess
from film import sm,OKM
K='/home/claude/r_oko-lang/okomov/klipek/'
def be(f,a=0,b=9999):
    c=cv2.VideoCapture(f);i=0
    while 1:
        o,k=c.read()
        if not o or i>=b:return
        if i>=a:yield k
        i+=1
fel=lambda k:cv2.resize(k,(1080,1920),interpolation=cv2.INTER_LANCZOS4) if k.shape[1]!=1080 else k
lagy=lambda k:cv2.resize(cv2.resize(k,(720,1280),interpolation=cv2.INTER_AREA),(1080,1920),interpolation=cv2.INTER_LANCZOS4)   # azonos élesség
ff=subprocess.Popen('ffmpeg -loglevel error -y -f rawvideo -pix_fmt bgr24 -s 1080x1920 -r 24 -i - -c:v libx264 -crf 16 -preset medium -pix_fmt yuv420p ki.mp4'.split(),stdin=subprocess.PIPE)
n=0
def w(k):
    global n;k=poros(k);ff.stdin.write(k.clip(0,255).astype('u1').tobytes());n+=1
el=None
import sys;sys.path.insert(0,'/home/claude/r_oko-lang/okomov/jelenet');import por
from kivag import ratesz,reteg,P
from film import LM
from energia import energia
Y,X=np.mgrid[0:1920,0:1080].astype('f4');bal=np.clip((420-X)/60,0,1)*np.clip((Y-1330)/40,0,1)
# --- a képbe fagyott porszemcsék leszedése, helyettük lebegő por ---
ABL=np.clip((np.hypot(X-868,(Y-962)*1.0)-104)/6,0,1);OKK=np.clip((np.hypot(X-722,Y-1494)-138)/5,0,1)
def _all():
    u=P.astype('u1');m=cv2.medianBlur(u,21).astype('f4');d=(P-m).max(2);b=(d>4.5).astype('u1');n_,l,st,_=cv2.connectedComponentsWithStats(b,connectivity=8);jo=(st[:,4]<=300)&(st[:,2]<=30)&(st[:,3]<=24);jo[0]=False;return cv2.GaussianBlur(cv2.dilate(jo[l].astype('u1'),np.ones((5,5),'u1')).astype('f4'),(0,0),.8)*ABL*OKK*(1-LM)*np.clip((Y-700)/60,0,1)*np.clip((1395-Y)/30,0,1)*np.clip((X-300)/60,0,1)
ALLO=_all();Pk=cv2.GaussianBlur(P,(0,0),5)
_g=P/255;_k=cv2.GaussianBlur(np.clip(_g[...,0]-.62*_g[...,2],0,1),(0,0),22)*ABL*OKK*(1-cv2.GaussianBlur(LM,(0,0),3))*np.clip((1400-Y)/120,0,1)*np.clip((Y-700)/120,0,1)*np.clip((X-330)/80,0,1)
por.FENY=np.clip(_k/np.percentile(_k[1000:1300,420:760],85),0,1.25).astype('f4')
TK_=None
def poros(o):
    o=np.clip(o,0,255).astype('f4');m=cv2.medianBlur(o.astype('u1'),15).astype('f4');elt=np.abs(cv2.GaussianBlur(o,(0,0),5)-Pk).max(2);a=(ALLO*np.clip((14-elt)/6,0,1))[...,None];o=o*(1-a)+np.minimum(o,m+1.5)*a;im=o/255;por.por(im,n*30/24);return im*255
for k in be('i.mp4',0,117):w(lagy(k))
for k in be(K+'poko-proba-1-muse.mp4',0,96):w(fel(k))
def TOLT(o,z):
    u=(z+3)/29;x_=u*1.4;w(energia(o,9.2,(.12+1.05*u**1.5)*(.62+.38*np.sin(2*np.pi*(3.5*x_+4.2*x_*x_)))))
for i,(m,v) in enumerate(zip(be(K+'poko-film-1-vege.mp4'),be('f.mp4'))):
    m=fel(m).astype('f4');v=lagy(v).astype('f4')
    if 232<=i<298:o=m*(1-(q:=min(1,(i-231)/3)))+v*q if i<235 else v
    else:
        o=m
        if 298<=i<308:                       # a bal oldali törmelék a porral együtt jelenjen meg
            q=(1-float(sm(299,307,i)))*bal[...,None];o=o*(1-q)+v*q
        if 1:g=np.clip((1160-Y)/110,0,1)[...,None];o=o*(1-g)+v*g        # fent végig a saját kép: a Muse második pókot, hálót, porfüstöt talált ki
        if i>=286:                           # a régi, bizonytalan Oko helyére az alvó, arra a Muse ébredése
            R_=168 if i<308 else 149;g=np.clip((R_-np.hypot(X-722,Y-1494))/6,0,1);g=np.maximum(g,((np.abs(X-615)<95)&(np.abs(Y-1590)<60)).astype('f4'))[...,None];o=o*(1-g)+v*g
        el=o.copy()
        if i>=288:o=ratesz(o,i-284)
    t_=7.6+i/24
    if i==37:o37=np.asarray(o,'f4').copy()
    if 37<=i<43:                              # a lepel alatti feltöltődés 20 kockával hosszabb (6 -> 26 kocka)
        if i>37:
            a_,b_=(i-38)/6,(i-37)/6
            for z in range(26):
                u=z/26*5
                if i-38<=u<i-37:TOLT(elozo*(1-(u-(i-38)))+np.asarray(o,'f4')*(u-(i-38)),z)
        elozo=np.asarray(o,'f4').copy();continue
    if 9.0<t_<20.2 and i<292:o=energia(np.asarray(o,'f4'),t_,(0.08+0*t_ if 34<=i<37 else 1.0 if 43<=i<46 else None))
    w(o)
for i in range(384,404):w(ratesz(el,min(i-284,119)))
ff.stdin.close();ff.wait();print(n)
