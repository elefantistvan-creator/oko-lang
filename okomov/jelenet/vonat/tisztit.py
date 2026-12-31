"""2. rész: a sínek közé tévedt figurák és sorompóoszlop kivétele a talaj későbbi kockáiból; 1. rész: fehér csík."""
import cv2,json,numpy as np,subprocess;from scipy.interpolate import griddata
Q='/home/claude/r_oko-lang/okomov/klipek/'
def be(f):
    c=cv2.VideoCapture(f);K=[]
    while 1:
        o,k=c.read()
        if not o:return K
        K.append(k)
def ki(K,f):
    p=subprocess.Popen(f'ffmpeg -loglevel error -y -f rawvideo -pix_fmt bgr24 -s 720x1280 -r 24 -i - -c:v libx264 -crf 12 -pix_fmt yuv420p {f}'.split(),stdin=subprocess.PIPE);[p.stdin.write(k.tobytes()) for k in K];p.stdin.close();p.wait()
K=be(Q+'vonat-film-2-resz.mp4');G=np.array(json.load(open('racs.json')),'f4').reshape(96,101,31,3);N0=60
SR,OR=1000,300                                               # 0,05 egység
def suru(n):
    g=G[n-N0];mx=np.linspace(0,30,OR+1,dtype='f4')[None].repeat(SR+1,0);my=np.linspace(0,100,SR+1,dtype='f4')[:,None].repeat(OR+1,1);return [cv2.remap(g[...,c],mx,my,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE) for c in(0,1,2)]
LP=np.array([(300,628),(418,628),(424,770),(478,800),(520,828),(604,812),(720,1280),(20,1280),(126,812),(208,828),(250,800),(296,770)]);LM=np.zeros((1280,720),'u1');cv2.fillPoly(LM,[LP],1);LMd=cv2.dilate(LM,np.ones((9,9)))
AK=[(238.5,2.05,2.15,.55,.55),(242.6,2.45,2.15,.62,.55),(247.8,2.0,2.15,.55,.55),(237.3,7.0,2.1,1.0,1.0),(240.5,6.9,3.0,1.1,.9)]    # s,o,magasság,bal,jobb
def pont(n,s,o):
    g=G[n-N0];return np.array([cv2.remap(g[...,c],np.float32([[(o+3)*2]]),np.float32([[(s-222)*2]]),cv2.INTER_LINEAR)[0,0] for c in(0,1,2)])
def maszk(n,nov=1.):
    m=np.zeros((1280,720),'u1')
    for s,o,h,b,j in AK:
        p=pont(n,s,o)
        if p[2]<1:continue
        e=np.hypot(*(pont(n,s,min(o+.5,11.9))-pont(n,s,o-.5))[:2]);x,y=p[:2]
        if y>1700:continue
        cv2.rectangle(m,(int(x-b*e*nov),int(y-h*e*nov)),(int(x+j*e*nov),int(y+.42*e)),1,-1)
    return m
if __name__=='__main__':
    A=np.zeros((SR+1,OR+1,3),'f4');W=np.zeros((SR+1,OR+1),'f4')
    for n in range(66,155):                                  # talajtérkép: a közelebbi (élesebb) kocka többet számít
        x,y,z=suru(n);v=(x>3)&(x<716)&(y>0)&(y<1276)&(z>.99);im=cv2.remap(K[n],x,y,cv2.INTER_LINEAR).astype('f4');t=np.maximum(LMd,maszk(n,1.12));v&=cv2.remap(t,x,y,cv2.INTER_NEAREST)==0
        w=v*np.exp((np.clip(y,560,1280)-1280)/70.);A+=im*w[...,None];W+=w
    B=A/np.maximum(W,1e-9)[...,None];lyuk=(W<1e-6).astype('u1');print('lyuk',lyuk[300:600,20:270].mean());B=cv2.inpaint(np.clip(B,0,255).astype('u1'),cv2.dilate(lyuk,np.ones((3,3))),9,cv2.INPAINT_TELEA);cv2.imwrite('terkep.png',np.rot90(B[250:700]))
    for n in range(64,155):
        m=maszk(n);m[LM>0]=0
        if m.sum()==0:continue
        x,y,z=suru(n);ys,xs=np.nonzero(cv2.dilate(m,np.ones((13,13))));y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1
        ok=(z>.99)&(x>x0-60)&(x<x1+60)&(y>y0-60)&(y<y1+60);ii,jj=np.nonzero(ok);st=max(1,len(ii)//30000);ii,jj=ii[::st],jj[::st]
        gy,gx=np.mgrid[y0:y1,x0:x1];M=griddata(np.c_[x[ii,jj],y[ii,jj]],np.c_[ii,jj].astype('f4'),(gx,gy),'linear').astype('f4');jo=np.isfinite(M[...,0]);M=np.nan_to_num(M,nan=-9)
        uj=cv2.remap(B,M[...,1],M[...,0],cv2.INTER_LINEAR).astype('f4');a=cv2.GaussianBlur(cv2.dilate(m,np.ones((3,3))).astype('f4'),(0,0),1.6)[y0:y1,x0:x1]*jo*(1-LM[y0:y1,x0:x1])
        r=K[n][y0:y1,x0:x1].astype('f4');K[n][y0:y1,x0:x1]=np.clip(r*(1-a[...,None])+uj*a[...,None],0,255).astype('u1')
    ki(K,'t2.mp4')
    J=be(Q+'vonat-film-1b-resz.mp4');yy,xx=np.mgrid[0:1280,0:720];E=[k.copy() for k in J]
    for n in range(220,238):
        T=np.median(np.stack([E[q] for q in range(n-9,n+10) if abs(q-n)>1]).astype('f4'),0);k=E[n].astype('f4');terulet=(yy>800)&(xx<215-(yy-898)*.365-14);d=(k.min(2)-T.min(2)>22)&(k.max(2)-k.min(2)<45)&terulet&(k.min(2)>55)
        a=cv2.GaussianBlur(cv2.dilate(d.astype('u1'),np.ones((25,25))).astype('f4'),(0,0),5)*terulet;J[n]=(k*(1-a[...,None])+T*a[...,None]).astype('u1')
    ki(J,'t1.mp4')
