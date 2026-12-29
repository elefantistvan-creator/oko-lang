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
    global n;ff.stdin.write(k.clip(0,255).astype('u1').tobytes());n+=1
el=None
for k in be('i.mp4',0,117):w(lagy(k))
for k in be(K+'poko-proba-1-muse.mp4',0,96):w(fel(k))
Y,X=np.mgrid[0:1920,0:1080].astype('f4');bal=np.clip((420-X)/60,0,1)*np.clip((Y-1330)/40,0,1)
for i,(m,v) in enumerate(zip(be(K+'poko-film-1-vege.mp4'),be('f.mp4'))):
    m=fel(m).astype('f4');v=lagy(v).astype('f4')
    if 232<=i<298:o=m*(1-(q:=min(1,(i-231)/3)))+v*q if i<235 else v
    else:
        o=m
        if 298<=i<308:                       # a bal oldali törmelék a porral együtt jelenjen meg
            q=(1-float(sm(299,307,i)))*bal[...,None];o=o*(1-q)+v*q
        if 1:g=np.clip((1160-Y)/110,0,1)[...,None];o=o*(1-g)+v*g        # fent végig a saját kép: a Muse második pókot, hálót, porfüstöt talált ki
        if i>=286:
            le=np.hypot(X-722,Y-1494);g=np.clip((143-le)/5,0,1);g=np.maximum(g,(np.clip((Y-1495)/10,0,1)*np.clip((1640-Y)/10,0,1)*np.clip((X-520)/10,0,1)*np.clip((720-X)/10,0,1)));o=o*(1-g[...,None])+v*g[...,None]
    w(o)
ff.stdin.close();ff.wait();print(n)
