import cv2,numpy as np,subprocess,sys
from vetit import *
PF=1032/T47;a0=-96;w=int(np.radians(192)*PF);h=1168;cy=.43*h
b,mb=nezet_hengerbe(cv2.imread('bala.png'),-49,PF,w,h,cy,a0);j,mj=nezet_hengerbe(cv2.imread('jobba.png'),49,PF,w,h,cy,a0)
k,mk=nezet_hengerbe(cv2.imread('varrat_a.png'),0,PF,w,h,cy,a0)
ang=np.degrees((np.arange(w)+.5)/PF)+a0
bal=(ang<0)[None,:,None];p=np.where(bal,b,j);m=np.where(bal[...,0],mb,mj)
# színhez igazítás: a középső kép átlaga az átfedésben
for s in(slice(int((-30-a0)*np.pi/180*PF),int((-14-a0)*np.pi/180*PF)),slice(int((14-a0)*np.pi/180*PF),int((30-a0)*np.pi/180*PF))):
    A=cv2.cvtColor(p[300:800,s],6).astype('f4');Bk=cv2.cvtColor(k[300:800,s],6).astype('f4');print('elcsúszás',cv2.phaseCorrelate(A,Bk),'fény',A.mean()-Bk.mean())
belso=cv2.erode(m,np.ones((9,9)))
kell=((np.abs(ang)<9.5)[None,:]|(belso==0))&(np.abs(ang)<44)[None,:]
al=cv2.GaussianBlur(cv2.dilate(kell.astype('u1')*255,np.ones((25,25))),(0,0),7).astype('f4')/255
al=np.maximum(al,(belso==0)*(np.abs(ang)<44)[None,:]);al[mk==0]=0
pano=(p*(1-al[...,None])+k*al[...,None]).astype('u1');fm=np.zeros(pano.shape[:2],'u1');fm[438:474,1754:1784]=255;pano=cv2.inpaint(pano,fm,5,cv2.INPAINT_TELEA);cv2.imwrite('pano.png',pano)
def kep(yaw,W=1920,H=1080,fov=80,hy=.41):
    F=W/2/np.tan(np.radians(fov/2));return henger_nezetbe(pano,yaw,PF,cy,a0,W,H,F,H*hy)
if __name__=='__main__':
    cv2.imwrite('nez.jpg',np.vstack([np.hstack([cv2.resize(kep(y),(760,428)) for y in r]) for r in((-55,-28),(-6,6),(28,55))]))
    if len(sys.argv)>1:
        fps=60;T=14.;N=int(T*fps);ff=subprocess.Popen(f'ffmpeg -loglevel error -y -f rawvideo -pix_fmt bgr24 -s 1920x1080 -r {fps} -i - -c:v libx264 -crf 18 -g 60 -preset medium -pix_fmt yuv420p -movflags +faststart {sys.argv[1]}'.split(),stdin=subprocess.PIPE)
        def szog(t):
            u=np.clip((t-.7)/(T-1.5),0,1);r=.18   # egyenletes fordulás, lágy indulás és megállás
            v=1/(1-r);s=v*u*u/(2*r) if u<r else (1-v*(1-u)**2/(2*r) if u>1-r else v*(u-r/2));return -55+110*s
        for i in range(N):
            a=[szog((i+o)/fps) for o in(0,.4,.8)]
            f=kep(a[1]) if a[2]-a[0]<.02 else cv2.addWeighted(cv2.addWeighted(kep(a[0]),.5,kep(a[2]),.5,0),2/3,kep(a[1]),1/3,0)
            f=cv2.addWeighted(f,1.35,cv2.GaussianBlur(f,(0,0),1.6),-.35,0)
            ff.stdin.write(f.tobytes())
        ff.stdin.close();ff.wait()
