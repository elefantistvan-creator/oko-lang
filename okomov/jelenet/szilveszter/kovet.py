import cv2,numpy as np
from scipy.ndimage import median_filter,gaussian_filter1d,map_coordinates
k0=np.load('kor.npy')/1.5;N=len(k0);an=np.radians(np.r_[np.arange(-35,75,3),np.arange(105,215,3)]);K=[];Q=[]   # jobb és bal ív (fent sapka, lent párna)
for i in range(N):
    f=cv2.imread(f'alap/{i:03d}.png').astype('f4');f=cv2.GaussianBlur(f,(0,0),1.2);b=None;cx,cy=k0[i,:2]
    if 82<=i<=97:K.append((np.nan,)*3);Q.append(0);continue
    c0=f[...,0]-.35*f[...,2]
    j=next((q for q in range(len(K)-1,-1,-1) if not np.isnan(K[q][0])),None)
    if j is not None and not(i<=100 and j<=82):cx,cy=K[j][:2]
    best=(-1e9,)
    for st,rg in((6,30),(2,6)) if (j is None or (i<=100 and j<=82)) else ((6,12),(2,4)):
        X0,Y0,R0=(cx,cy,98) if st==6 else best[1:]
        for x in np.arange(X0-rg,X0+rg+.1,st):
            for y in np.arange(Y0-rg,Y0+rg+.1,st):
                for r in((96,) if st==6 else np.arange(R0-6,R0+7,2)):
                    co,si=np.cos(an),np.sin(an);s=lambda q:map_coordinates(c0,[y+q*si,x+q*co],order=1,mode='nearest')
                    g=s(r-4)-s(r+4);v=np.clip(g,-10,45).mean()-.035*np.hypot(x-cx,y-cy)-.25*abs(r-96)
                    if v>best[0]:best=(v,x,y,r)
    K.append(best[1:]);Q.append(best[0])
K=np.array(K,float);Q=np.array(Q);print('minőség',np.percentile(Q[Q>0],[1,10,50]).round(1),'R',np.nanpercentile(K[:,2],[5,50,95]))
ok=(Q>np.nanmedian(Q)*.35)&~np.isnan(K[:,0]);n=np.arange(N)
for c in range(3):K[:,c]=np.interp(n,n[ok],K[ok,c]);K[:,c]=gaussian_filter1d(median_filter(K[:,c],5 if c<2 else 41),.8 if c<2 else 6)
np.save('kor2.npy',K*1.5);print('legnagyobb ugrás',np.abs(np.diff(K,axis=0)).max(0).round(1),np.abs(np.diff(K,axis=0)).max(1).argsort()[-6:]);L=[]
for i in(98,140,176,180,184,187,190,193,196,200,205,215,225,235,255,285,340,376):
    g=cv2.imread(f'alap/{i:03d}.png');x,y,r=K[i];cv2.circle(g,(int(x),int(y)),int(r),(0,255,255),1);L.append(cv2.resize(g[250:640,0:480],(330,268)))
cv2.imwrite('kor.jpg',np.vstack([np.hstack(L[j:j+6]) for j in(0,6,12)]))
