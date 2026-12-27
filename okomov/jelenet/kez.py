"""Bal kéz: leveszi az eredeti, mozdulatlan kezet, és a testtel együtt lendíti."""
import cv2,numpy as np,fordul as f
K=f.K; ss=f.ss; X,Y=f.X,f.Y
TISZTA=np.median([K(n) for n in range(132,150,3)],0).astype(np.float32)
D=(slice(590,800),slice(235,480))
def matt(n,kizar=None):   # a kéz kivágása: kékebb, mint a háttér
    a=K(n); d=(a[...,0]-a[...,2])-(TISZTA[...,0]-TISZTA[...,2]); m=ss(22,60,d).astype(np.float32); m*=ss(8,30,a[...,0]-1.15*a[...,2])
    k=f.KOR[n]; r=np.hypot(X-k[0],Y-k[1])/k[2]; m*=ss(1.02,1.05,r)
    z=np.zeros_like(m); z[D]=1; m*=z
    c,l,st,ce=cv2.connectedComponentsWithStats((m>.35).astype(np.uint8)); 
    j=max(range(1,c),key=lambda i:st[i,4]); h=cv2.dilate((l==j).astype(np.uint8),np.ones((5,5)))
    return a,m*h,ce[j]

B0=[n for n,_ in f.TERV]+[72,72,73]+list(range(74,110))   # a kimenet 62. kockájától: melyik eredeti kocka az alap
def eltol(n):   # a lepel széle a tiszta háttérhez képest (még leng)
    a=K(n)[745:800,240:400]; e=[(np.abs(a-TISZTA[745:800,240-d:400-d]).mean(),d) for d in range(-14,15)]; return min(e)[1]
def levesz(img,n):
    _,m,_=matt(n); m=cv2.GaussianBlur(cv2.dilate((m>.08).astype(np.float32),np.ones((11,11))),(0,0),2.0)[...,None]
    d=eltol(n) if n<72 else 0; t=np.roll(TISZTA,d,1) if d else TISZTA
    k=f.KOR[n]; r=np.hypot(X-k[0],Y-k[1])/k[2]; m=m*ss(1.0,1.03,r)[...,None]
    w=1-np.clip(m*3,0,1)*(1-0); w=w*ss(1.0,1.05,r)[...,None]; g=lambda q:cv2.GaussianBlur(q,(0,0),11)
    t=t*np.clip((g(img*w).sum(2,keepdims=True)+2)/(g(t*w).sum(2,keepdims=True)+2),.3,1.8)
    return img*(1-m)+t*m
def szprit(n,kor=None):
    a,m,_=matt(n); m=cv2.GaussianBlur(cv2.erode(m,np.ones((3,3))),(0,0),.8)
    return a,m
def rak(img,sp,c,ide,szog,fe,elmos=0,nagy=1.):
    a,m=sp; M=cv2.getRotationMatrix2D(c,szog,nagy); M[:,2]+=np.array(ide)-np.array(c)
    q=cv2.warpAffine(np.dstack([a*m[...,None],m]),M,(720,1280),flags=cv2.INTER_CUBIC)
    if elmos>1.5: 
        k=int(elmos)|1; q=cv2.blur(q,(k,1))
    al=np.clip(q[...,3:],0,1); return q[...,:3]*fe,al
def kezek(L):
    """L: kimeneti kockák 62-től (B0 szerint)"""
    G,H=szprit(62),szprit(110); cG,cH=(312,690),(382,713); ki=[]; elozo=cG
    for i,(img,n) in enumerate(zip(L,B0)):
        img=levesz(img,n); k=f.KOR[n]; pih=np.array([k[0]-82,k[1]+144])
        u=np.clip((i-1)/13,0,1); e=u*u*(3-2*u); tul=20*np.sin(np.pi*np.clip((i-8)/14,0,1))
        t=i/24; el=ss(16,26,i)
        p=np.array(cG)*(1-e)+pih*e+[tul,16*np.sin(np.pi*u)]+el*np.array([2.5*np.sin(t*3.1),4*np.sin(t*4.3)])*ss(110,100,n)
        sz=el*4*np.sin(t*3.7)*ss(110,100,n)
        v=float(np.clip((i-3)/5,0,1)); v=v*v*(3-2*v); mb=abs(p[0]-elozo[0])*.6; elozo=p
        fe=.84+.16*ss(100,110,n)
        qg,ag=rak(img,G,cG,p,38*v+6*e,1,mb); qh,ah=rak(img,H,cH,p,-22*(1-v)+sz-7*np.sin(np.pi*np.clip((i-8)/14,0,1)),fe,mb)
        wg,wh=min(1,2*(1-v)),min(1,2*v); img=img*(1-ag*wg)+qg*wg; ki.append(img*(1-ah*wh)+qh*wh)
    return ki
if __name__=='__main__':
    L=f.kockak()+[K(n) for n in range(74,110)]; print(len(L),len(B0),[eltol(n) for n in range(62,72)])
    R=kezek(L); z=[cv2.resize(np.clip(r[420:800,235:560],0,255).astype(np.uint8),None,fx=.95,fy=.95) for r in R]
    s=[0,1,2,3,4,5,6,7,8,9,10,12,14,16,18,22,30,40,46,50,52]
    cv2.imwrite('/tmp/h.png',np.vstack([np.hstack([z[j] for j in s[q:q+7]]) for q in(0,7,14)]))
