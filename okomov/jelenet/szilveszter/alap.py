"""A két Muse-darab összefűzése: a hiányzó második ujj, a pördülésbe rejtett vágás, lassabb vége, Oko körének követése."""
import cv2,numpy as np,os
os.makedirs('alap',exist_ok=True)
A=[cv2.imread(f'a/{i:03d}.png') for i in range(1,97)];B=[cv2.imread(f'b/{i:03d}.png') for i in range(1,265)]
# --- a második ujj (kockák 9–22): a mutatóujj másolata kissé elforgatva
def kek(f):f=f.astype(int);return ((f[...,0]>f[...,2]*1.55)&(f[...,0]>70)&(f[...,0]>f[...,1]*1.18)).astype('u1')
P={}
for n in range(9,25):
    f=A[n];m=kek(f);m[:,:285]=0;m[:,480:]=0;m[:290]=0;m[560:]=0;c,l,st,_=cv2.connectedComponentsWithStats(cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((3,3),'u1')));
    # a kéz: a labda gömbjétől jobbra eső legnagyobb folt
    k=max(range(1,c),key=lambda k:st[k,4]*((st[k,0]>287 or st[k,0]+st[k,2]/2>330)));h=l==k;ys,xs=np.where(h);y0=ys.min();tx=xs[ys<y0+5].mean();P[n]=(tx,y0,xs.min(),xs.max(),ys.max(),st[k,4]);print(n,[round(float(v)) for v in P[n]])

P[18]=tuple((np.array(P[17],float)+np.array(P[19],float))/2)
def ujj(f,n,er):
    tx,y0=float(P[n][0]),int(P[n][1]);f=f.astype('f4');x0,x1,ya,yb=int(tx-16),int(tx+15),int(y0-5),int(y0+46)
    m=kek(f.astype('u1'))[ya:yb,x0:x1].astype('f4');yy,xx=np.mgrid[ya:yb,x0:x1];m[(xx>tx+12+.10*(yy-y0))|(xx<tx-14)]=0;m=cv2.GaussianBlur(m,(0,0),1.)*np.clip((y0+44-yy)/12,0,1)       # alul lágyan olvad az ökölbe
    F=np.zeros(f.shape,'f4');K=np.zeros(f.shape[:2],'f4');F[ya:yb,x0:x1]=f[ya:yb,x0:x1];K[ya:yb,x0:x1]=m
    bx,by=float(tx+3),float(y0+40);M=cv2.getRotationMatrix2D((bx,by),-13,1.0*er);M[:,2]+=[19,3];F=cv2.warpAffine(F,M,(720,1280),flags=cv2.INTER_CUBIC);K=np.clip(cv2.warpAffine(K,M,(720,1280)),0,1)[...,None]
    ar=cv2.GaussianBlur(np.roll(K[...,0],2,0),(0,0),3)[...,None]*.18;return (f*(1-ar)*(1-K)+F*.97*K).clip(0,255).astype('u1')
if __name__=='__main__':
    for n in range(10,24):A[n]=ujj(A[n],n,{10:.85,11:.95,22:.8,23:.45}.get(n,1.))
    cv2.imwrite('u.jpg',np.vstack([np.hstack([cv2.resize(A[n][300:540,270:470],(300,360)) for n in r]) for r in(range(9,16),range(16,23))]))

    # vágás a pördülésben: a sapkás Oko a forgás elmosódásából áll össze
    X,Y=np.meshgrid(np.arange(720),np.arange(1280));ov=np.clip(1-np.hypot((X-215)/330,(Y-560)/470),0,1)*2.2;ov=cv2.GaussianBlur(np.clip(ov,0,1).astype('f4'),(0,0),18)[...,None]
    N0=92;U=[f for f in A[:N0]];ut=[A[N0],A[N0+1],A[N0+2],A[N0+3]]
    for j,(w,kv) in enumerate(((.92,170),(.72,120),(.46,76),(.22,40),(.07,18),(0,7))):
        f=B[j].astype('f4');e=cv2.blur(f,(kv,3));e=cv2.GaussianBlur(e,(0,0),1.2);g=f*(1-ov)+e*ov;p=ut[min(j,3)].astype('f4');U.append((g*(1-w)+p*w).clip(0,255).astype('u1'))
    U+=B[6:]
    # az utolsó rész 1,6-szor lassabb (optikai áramlással), hogy a konfettire maradjon idő
    k0=N0+224;V=U[:k0];R=U[k0:];d=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM);GX_,GY_=np.meshgrid(np.arange(720,dtype='f4'),np.arange(1280,dtype='f4'));G=[cv2.cvtColor(f,cv2.COLOR_BGR2GRAY) for f in R];m=0
    while True:
        x=m/1.6;q=int(x);u=x-q
        if q+1>=len(R):break
        if u<.02:V.append(R[q])
        else:
            a=d.calc(G[q],G[q+1],None);b=d.calc(G[q+1],G[q],None);p=cv2.remap(R[q],GX_-a[...,0]*u,GY_-a[...,1]*u,cv2.INTER_LINEAR);r=cv2.remap(R[q+1],GX_-b[...,0]*(1-u),GY_-b[...,1]*(1-u),cv2.INTER_LINEAR);V.append((p*(1-u)+r*u).astype('u1'))
        m+=1
    print('kockák',len(V),len(V)/24)
    K=[]
    for i,f in enumerate(V):
        cv2.imwrite(f'alap/{i:03d}.png',f,[1,1]);h=cv2.resize(f[260:720,20:440],None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA).astype(int)
        b_,g_,r_=h[...,0],h[...,1],h[...,2];mk=((b_>r_*1.25)&(b_>75)&(g_>45)).astype('u1');mk=cv2.morphologyEx(mk,cv2.MORPH_CLOSE,cv2.getStructuringElement(2,(41,41)));D=cv2.distanceTransform(mk,cv2.DIST_L2,5);_,R_,_,c=cv2.minMaxLoc(D);K.append((c[0]*2+20,c[1]*2+260,R_*2))
    K=np.array(K,float);np.save('kor_nyers.npy',K)
    from scipy.ndimage import median_filter,gaussian_filter1d
    md=np.median(K,0);jo=(np.abs(K[:,2]-md[2])<14)&(np.abs(K[:,0]-md[0])<70);print('jó kör',jo.mean(),md);n=np.arange(len(K))
    for c in range(3):K[:,c]=np.interp(n,n[jo],K[jo,c]);K[:,c]=gaussian_filter1d(median_filter(K[:,c],5),1.0)
    np.save('kor.npy',K*1.5)
    L=[]
    for i in(5,40,75,93,96,130,170,200,240,290,330,380):
        g=V[min(i,len(V)-1)].copy();x,y,r=K[min(i,len(V)-1)];cv2.circle(g,(int(x),int(y)),int(r),(0,255,255),2);L.append(cv2.resize(g[200:1000],(290,322)))
    cv2.imwrite('kor.jpg',np.vstack([np.hstack(L[:6]),np.hstack(L[6:])]));cv2.imwrite('v.jpg',np.hstack([cv2.resize(V[i][150:1000],(230,272)) for i in range(89,98)]))
