"""Szempilla és pirosító levétele Okóról (a Muse a 2. klipben rátette): csak a külső szemzugokban."""
import cv2,numpy as np
def fej(k):
    f=k.astype('f4');B,G,R=f[...,0],f[...,1],f[...,2];m=((B>1.5*R)&(B>1.25*G)&(B>70)).astype('u1');m[:1000]=0;m[1420:]=0;m=cv2.morphologyEx(cv2.morphologyEx(m,cv2.MORPH_CLOSE,cv2.getStructuringElement(2,(25,25))),cv2.MORPH_OPEN,cv2.getStructuringElement(2,(21,21)));n,l,s,c=cv2.connectedComponentsWithStats(m);j=1+np.argmax(s[1:,4]);cs=cv2.findContours((l==j).astype('u1'),0,1)[0];O=np.zeros(m.shape,'u1');cv2.fillPoly(O,[cv2.convexHull(max(cs,key=len))],1);return O,c[j],s[j,2]/2
def szemek(k,O,c):
    f=k.astype('f4');feh=((f.min(2)>110)&(f[...,2]>f[...,0]*.80)&(O>0)).astype('u1');feh[int(c[1])+35:]=0;feh=cv2.morphologyEx(feh,cv2.MORPH_OPEN,np.ones((5,5)));n,l,s,_=cv2.connectedComponentsWithStats(feh);I=[i for i in range(1,n) if s[i,4]>260];I=sorted(sorted(I,key=lambda i:-s[i,4])[:2],key=lambda i:s[i,0]);pu=((f.max(2)<72)&(O>0)).astype('u1');pu=cv2.morphologyEx(pu,cv2.MORPH_OPEN,cv2.getStructuringElement(2,(13,13)));np_,lp,sp,cp=cv2.connectedComponentsWithStats(pu);ki=[]
    for i in I:
        x,y,w,h=s[i,:4];jo=[q for q in range(1,np_) if x-8<cp[q][0]<x+w+34 and y-14<cp[q][1]<y+h+14 and sp[q,4]<2600]
        jobb=max([sp[q,0]+sp[q,2] for q in jo]+[x+w]);teteje=min([sp[q,1] for q in jo]+[y]);ki.append((x,jobb,teteje,y+h))
    return ki
def tiszta(k,szk=None):
    O,c,rr=fej(k);S=szemek(k,O,c) if szk is None else szk;H,W=O.shape;yy,xx=np.mgrid[0:H,0:W].astype('f4');f=k.copy();Oe=O;L=k.max(2).astype('f4');hat=cv2.GaussianBlur(cv2.morphologyEx(L,cv2.MORPH_CLOSE,cv2.getStructuringElement(2,(25,25))),(0,0),4)
    if len(S)==2:
        M=np.zeros((H,W),'u1')
        a,b=S;xb,_,ty,ay=a;t=(xx<xb-2+np.clip((ty+12-yy),0,30)*.5)&(xx>xb-40)&(yy>ty-9)&(yy<ty+.66*(ay-ty));M|=t.astype("u1")
        _,xj,ty,ay=b;t=(xx>xj+5-np.clip((ty+12-yy),0,30)*.7)&(xx<xj+44)&(yy>ty-9)&(yy<ty+.66*(ay-ty));M|=t.astype("u1")
        M=M&(O>0);d=((hat-L>9)&(M>0)).astype('u1');d=cv2.dilate(d,np.ones((5,5)))&M;bel=d&Oe;f=cv2.inpaint(f,bel,4,cv2.INPAINT_TELEA);bl=cv2.GaussianBlur(f,(0,0),1.6);a=cv2.GaussianBlur(bel.astype('f4'),(0,0),1.)[...,None];f=(f*(1-a)+bl*a).astype('u1')
        kiv=((M==0)&(O==0)&False)
    f=f.astype('f4');B,R=f[...,0],f[...,2];cx,cy=c;z=np.clip((.76*rr-np.hypot(xx-cx-.05*rr,yy-cy))/18,0,1)*np.clip((yy-cy-(-.02)*rr)/14,0,1);tobb=np.clip(R-(.36*B+3),0,45)*(B>1.25*R);f[...,2]-=tobb*z*.9;f[...,1]-=tobb*z*.2;return f.clip(0,255).astype('u1')
if __name__=='__main__':
    c=cv2.VideoCapture('/home/claude/r_oko-lang/okomov/klipek/banan-film-2-dob.mp4');K=[]
    while 1:
        o,k=c.read()
        if not o:break
        K.append(cv2.resize(k,(1080,1920),interpolation=cv2.INTER_LANCZOS4))
    for i in range(0,96,6):O,c_,r_=fej(K[i]);print(i,[tuple(int(v) for v in s) for s in szemek(K[i],O,c_)])
    L=[tiszta(K[i])[960:1330,340:720] for i in(4,16,24,30,38,42,48,60,72,95)];cv2.imwrite('c.jpg',cv2.resize(np.vstack([np.hstack([L[j][30:260] for j in(0,1,3,4)]),np.hstack([L[j][30:260] for j in(6,7,8,9)])]),None,fx=1.35,fy=1.35))
