import cv2,numpy as np
I=cv2.imread('/mnt/user-data/uploads/12d5c95f-image.png');o=I[0:432,850:1480]
k=4;b=cv2.resize(o,None,fx=k,fy=k,interpolation=cv2.INTER_LANCZOS4);f=cv2.GaussianBlur(b,(0,0),2).astype(np.float32);d=f[...,0]-f[...,2]
lum=f.mean(2);yy,xx=np.mgrid[0:b.shape[0],0:b.shape[1]]
m=((d>62)|((lum<120)&(d>8)&(yy<404*k)&~((xx>455*k)&(yy>396*k)))).astype(np.uint8);m[(yy>397*k)&(xx>455*k)]=0;n,l,s,c=cv2.connectedComponentsWithStats(m)
keep=np.zeros_like(m)
for i in np.argsort(-s[1:,4])[:6]+1:
    x,y,w,h,a=s[i];print(i,x//k,y//k,w//k,h//k,a//k//k)
    if y+h<1000 and x>1900:continue      # kérdőjel
    if a>20000:keep[l==i]=1
cs,_=cv2.findContours(keep,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);out=np.zeros_like(m);cs=sorted([q for q in cs if cv2.contourArea(q)>20000],key=cv2.contourArea)[::-1]
def sima(q,c,skip,sg):
    p=q[:,0,:].astype(np.float32)-c;th=np.degrees(np.arctan2(p[:,1],p[:,0]))%360;r=np.hypot(p[:,0],p[:,1]);R=np.full(720,np.nan)
    for i in range(720):
        z=r[(th>=i/2)&(th<i/2+.5)]
        if len(z):R[i]=z.max()
    A=np.arange(720)/2
    if skip:R[(A>skip[0])&(A<skip[1])]=np.nan
    g=~np.isnan(R)
    # csorbulás ellen: iteratív illesztés, a befelé eső pontok kiesnek
    w=g.copy()
    F=lambda t:np.stack([np.ones_like(t)]+[h(n*np.radians(t)) for n in range(1,sg+1) for h in (np.cos,np.sin)],1)
    for _ in range(12):
        co=np.linalg.lstsq(np.vstack([F(A[w]),np.eye(2*sg+1)*.05]),np.r_[R[w],[0]*(2*sg+1)],rcond=None)[0];e=R-F(A)@co;w=g&(np.nan_to_num(e,nan=-99)>-3)&(np.nan_to_num(e,nan=99)<8)
    print('maradék px',np.abs(e[w]).max()/4,w.sum());rr=F(A)@co;return np.stack([c[0]+rr*np.cos(np.radians(A)),c[1]+rr*np.sin(np.radians(A))],1).astype(np.int32)
body=sima(cs[0],np.float32([1121,900]),(72,140),4);hand=sima(cs[1],np.float32([(463+54)*k,(283+57)*k]),None,4)
cv2.fillPoly(out,[body],1);cv2.fillPoly(out,[hand],1)
kk=np.zeros_like(m);cv2.drawContours(kk,cs,0,1,-1);kk[:,:166*k]=0;kk[:280*k]=0;kk[:,300*k:]=0;out|=kk
out=cv2.morphologyEx(out,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(15,15)));out=cv2.erode(out,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(7,7)))
al=cv2.GaussianBlur(out.astype(np.float32),(0,0),1.6)
np.save('al.npy',al);S=1.55
W,H=1920,1080;x0,x1=78*k,574*k;y0,y1=30*k,427*k;cx,cy=(x0+x1)/2,(y0+y1)/2;q=S/k;M=np.float32([[q,0,W/2-cx*q],[0,q,H/2-cy*q]])
# a perem színe a tárgyból, ne a háttér ragyogásából
C=cv2.warpAffine(b,M,(W,H),flags=cv2.INTER_AREA).astype(np.float32);A=cv2.warpAffine(al,M,(W,H),flags=cv2.INTER_AREA)
inn=cv2.erode((A>.99).astype(np.uint8),np.ones((5,5)));w=cv2.GaussianBlur(inn.astype(np.float32),(0,0),3);cc=cv2.GaussianBlur(C*inn[...,None],(0,0),3)/np.maximum(w[...,None],1e-3)
C=np.where((inn[...,None]>0),C,np.where(w[...,None]>.01,cc,C))
u=np.clip(C,0,255).astype(np.uint8);dd=cv2.GaussianBlur(C[...,0]-C[...,2],(0,0),2);yy,xx=np.mgrid[0:H,0:W];z=((yy>795)&(xx>870)&(xx<1160)&(dd<78)).astype(np.uint8)
z=cv2.dilate(z,np.ones((9,9)));z[(xx<905)&(yy<828)]=0;v=cv2.inpaint(u,z,7,cv2.INPAINT_TELEA);v=np.where(z[...,None]>0,cv2.GaussianBlur(v,(0,0),4),v);zz=cv2.GaussianBlur(z.astype(np.float32),(0,0),2)[...,None];C=C*(1-zz)+v*zz
G=np.float32([33,249,28]);r=C*A[...,None]+G*(1-A[...,None]);r=np.clip(r,0,255).astype(np.uint8)
cv2.imwrite('Oko_gondolkodo_zold.png',r);cv2.imwrite('Oko_gondolkodo_atlatszo.png',np.dstack([np.clip(C,0,255).astype(np.uint8),(A*255).astype(np.uint8)]))
