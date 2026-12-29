"""Tábla, zászlós gömb a Muse-klipre. python3 klip1.py be.mp4 ki.mp4"""
import sys,subprocess
from tabla import *
from scipy.ndimage import gaussian_filter1d as gf,median_filter as mf
def be(f):
    c=cv2.VideoCapture(f);L=[]
    while 1:
        o,k=c.read()
        if not o:return L
        L.append(cv2.resize(k,(1080,1920),interpolation=cv2.INTER_LANCZOS4))
def gombhely(K,p=(689,1205,48)):
    L=[];r=np.random.default_rng(1)
    for k in K:
        x0,y0=int(p[0])-110,int(p[1])-110;f=k[y0:y0+220,x0:x0+220].astype('f4');m=((f.min(2)>95)&(f[...,2]-f[...,0]<75)&(f.max(2)-f.min(2)<95)).astype('u1');m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((9,9)));n,l,s,c=cv2.connectedComponentsWithStats(m)
        j=1+np.argmin(np.hypot(*(c[1:]-[110,110]).T)-s[1:,4]*.02);q=cv2.findContours((l==j).astype('u1'),0,1)[0];q=max(q,key=len)[:,0].astype('f8');b=(0,None)
        for _ in range(500):
            a,bb,cc=q[r.integers(len(q),size=3)];A=2*np.array([bb-a,cc-a]);d=np.linalg.det(A)
            if abs(d)<200:continue
            o=np.linalg.solve(A,[(bb**2-a**2).sum(),(cc**2-a**2).sum()]);R=np.hypot(*(a-o))
            if not 38<R<62:continue
            z=(abs(np.hypot(*(q-o).T)-R)<1.6).sum()
            if z>b[0]:b=(z,(o[0]+x0,o[1]+y0,R))
        p=b[1] or p;L.append(p)
    L=np.array(L);return np.stack([gf(mf(L[:,c],5),1.0 if c<2 else 6) for c in range(3)],1)
sz,a,por=tabla_kep();W=lambda x:cv2.warpPerspective(x,Hm,(1080,1920),flags=cv2.INTER_AREA);TS,TA,TP=W(sz*a[...,None]),W(a),W(por);yy,xx=np.mgrid[0:1920,0:1080].astype('f4');FE=(.80+.10*np.clip((xx-470)/587,0,1))[...,None]*np.float32([.93,.95,1.])
def ratesz(k,g):
    f=k.astype('f4')/255;t=(1-takar(k))[...,None];A=TA[...,None]*t;o=np.clip(f*(1-A)+TS[...,::-1]*FE*t+TP[...,None]*t*.8,0,1)*255;return gomb(o,*g) if g is not None else o
if __name__=='__main__':
    K=be(sys.argv[1]);G=gombhely(K)
    if len(sys.argv)>3:from pilla import tiszta;K=[tiszta(k) for k in K];cv2.imwrite(sys.argv[3],K[-1],[1,97])
    print(len(K));print(np.round(G[::16],1).tolist());ff=subprocess.Popen(f'ffmpeg -loglevel error -y -f rawvideo -pix_fmt bgr24 -s 1080x1920 -r 24 -i - -i {sys.argv[1]} -map 0:v -map 1:a -c:v libx264 -crf 16 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart {sys.argv[2]}'.split(),stdin=subprocess.PIPE)
    for k,g in zip(K,G):ff.stdin.write(ratesz(k,g).clip(0,255).astype('u1').tobytes())
    ff.stdin.close();ff.wait()
