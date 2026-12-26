import cv2,numpy as np
a=cv2.imread('szereplolap.png')[...,:3];f=a.astype(np.float32);G=np.median(f[:12].reshape(-1,3),0)
dd=f[...,1]-np.maximum(f[...,0],f[...,2]);al=np.clip(1-(dd-15)/(G[1]-max(G[0],G[2])-60),0,1)
print('hézag',[(y,[int(x) for x in np.where(al[y,600:660]<.3)[0][[0,-1]]+600]) for y in (300,330,340,350) if (al[y,600:660]<.3).any()],[(y,[int(x) for x in np.where(al[y,1225:1275]<.3)[0][[0,-1]]+1225]) for y in (300,340,370,380,390,400) if (al[y,1225:1275]<.3).any()])
fg=f.copy();fg[...,1]=np.minimum(fg[...,1],np.maximum(fg[...,0],fg[...,2]));fg=np.where((dd>8)[...,None]&(al<1)[...,None],np.minimum(fg,235),fg)
# határok soronként: a legkisebb fedettségű út (varrat) a két ember között
def varrat(x0,x1):
    c=al[:,x0:x1]+.002*abs(np.arange(x0,x1)-(x0+x1)/2);D=c.copy()
    for y in range(1,len(c)):
        p=np.pad(D[y-1],1,constant_values=1e9);D[y]+=np.minimum(np.minimum(p[:-2],p[1:-1]),p[2:])
    P=[int(D[-1].argmin())]
    for y in range(len(c)-2,-1,-1):
        j=P[-1];q=range(max(j-1,0),min(j+2,c.shape[1]));P.append(min(q,key=lambda k:D[y,k]))
    return np.array(P[::-1])+x0
B=[np.zeros(1024,int),varrat(372,392),varrat(605,660),varrat(925,955),varrat(1235,1275),np.full(1024,1536)];X=np.arange(1536)[None];L=[]
for i,nev in enumerate(('1-epito','2-konyha','3-raktar','4-taxi','5-szobalany')):
    m=al*((X>=B[i][:,None])&(X<B[i+1][:,None]));ys,xs=np.where(m>.5);y0,y1,x0,x1=ys.min(),ys.max(),xs.min(),xs.max();p=26
    c0=np.full((y1-y0+2*p,x1-x0+2*p,3),225,np.float32);F=cv2.copyMakeBorder(fg*m[...,None]+225*(1-m[...,None]),p,p,p,p,cv2.BORDER_CONSTANT,value=(225,)*3);c0=F[y0:y1+2*p,x0:x1+2*p]
    o=cv2.resize(c0.astype(np.uint8),None,fx=1.5,fy=1.5,interpolation=cv2.INTER_LANCZOS4);cv2.imwrite(nev+'.jpg',o,[1,93]);t=np.full((900,400,3),255,np.uint8);r=min(900/o.shape[0],400/o.shape[1]);q=cv2.resize(o,None,fx=r,fy=r,interpolation=cv2.INTER_AREA);t[:q.shape[0],:q.shape[1]]=q;L.append(t)
cv2.imwrite('ell.png',np.hstack(L))
