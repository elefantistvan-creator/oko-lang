"""Oko gömbjének követése az él mentén."""
import cv2,numpy as np
from scipy.ndimage import median_filter,gaussian_filter1d,map_coordinates
AN=np.radians(np.r_[np.arange(-40,80,3),np.arange(100,215,3)]);C,S_=np.cos(AN),np.sin(AN)
def kovess(F,start,kihagy=()):
    K=[];Q=[];cx,cy,R=start
    for i,f in enumerate(F):
        if i in kihagy:K.append((np.nan,)*3);Q.append(0);continue
        f=cv2.GaussianBlur(f.astype('f4'),(0,0),1.2);c0=f[...,0]-.35*f[...,2];b=(-1e9,cx,cy,R)
        for st,rg in((6,24 if (i==0 or i-1 in kihagy) else 12),(2,4),(1,1)):
            X0,Y0=b[1:3];b=(-1e9,)
            for x in np.arange(X0-rg,X0+rg+.1,st):
                for y in np.arange(Y0-rg,Y0+rg+.1,st):
                    for r in((R,) if st==6 else (R-3,R,R+3)):
                        s=lambda q:map_coordinates(c0,[y+q*S_,x+q*C],order=1,mode='nearest')
                        v=np.clip(s(r-4)-s(r+4),-10,45).mean()-.035*np.hypot(x-cx,y-cy)-.2*abs(r-R)
                        if v>b[0]:b=(v,x,y,r)
        cx,cy=b[1:3];K.append(b[1:]);Q.append(b[0])
    K=np.array(K,float);Q=np.array(Q);ok=~np.isnan(K[:,0])&(Q>np.median(Q[Q>0])*.3);n=np.arange(len(K));print('min.',np.percentile(Q[Q>0],[1,10,50]).round(1),'R',np.nanmedian(K[:,2]))
    for c in range(3):K[:,c]=np.interp(n,n[ok],K[ok,c]);K[:,c]=gaussian_filter1d(median_filter(K[:,c],5 if c<2 else 41),.8 if c<2 else 6)
    return K
KB=kovess([cv2.imread(f'b/{i:03d}.png') for i in range(1,265)],(565,565,90))
