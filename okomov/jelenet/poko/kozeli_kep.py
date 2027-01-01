import sys,os;os.chdir('/home/claude/r_oko-lang/okomov/jelenet/poko');sys.path.insert(0,'.')
import numpy as np,cv2
from poko3d import *
BG=cv2.imread('/home/claude/r_oko-lang/okomov/klipek/oko/padlas-hold-b.jpg');print(BG.shape)
BG=cv2.resize(BG,(1080,1920))
# háttér: a padló és a fal közelről, életlenül
c=BG[1090:1730,40:400];c=cv2.resize(c,(1080,1920),interpolation=cv2.INTER_CUBIC);c=cv2.GaussianBlur(c,(0,0),16)
bg=(c[...,::-1].astype('f4')/255)**2.2*.9
U=.52
p=pad(540,1500);f=np.array([0,-1.,0]);e=nor(np.array((-.28,.0,-1.)));o=np.cross(e,f);b=p+f*U*.62;talp=[]
for i in range(8):
    k,s=i//2,(-1 if i%2==0 else 1);talp.append(p+U*(e*OTT[k,0]+o*s*OTT[k,1]))

G=testek(dict(p=b,e=e,o=o,f=f,U=U,talp=np.array(talp),tol=float(sys.argv[1]) if len(sys.argv)>1 else 0))
Fe=np.array([[-.75,-.25,-.35,1.5,.62,.22],[.62,-.62,.45,.55,.85,1.9],[.1,-.9,-.5,.35,.3,.32]]);Fe[:,:3]=nor(Fe[:,:3])
r,al,(x0,y0)=rajzol(G,Fe,[.10,.075,.085],ss=3);im=bg.copy();h,w=al.shape
sh=np.zeros(im.shape[:2],'f4')
for i in range(8):
    x,y=kep(talp[i]);cv2.ellipse(sh,(int(x),int(y)),(60,14),0,0,360,.5,-1)
x,y=kep(p);cv2.ellipse(sh,(int(x),int(y)),(330,80),0,0,360,.75,-1);sh=cv2.GaussianBlur(sh,(0,0),28);im*=(1-sh[...,None])
im[y0:y0+h,x0:x0+w]=im[y0:y0+h,x0:x0+w]*(1-al[...,None])+r
cv2.imwrite('/tmp/kp/a.jpg',(np.clip(im,0,1)**(1/2.2)*255).astype('u1')[...,::-1]);print(w,h)
