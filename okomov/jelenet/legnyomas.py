"""A csattanás légnyomása: két lökéshullám a két gömbből, felvert por, levegő-torzulás."""
import cv2,numpy as np,por,csent as c
R=np.random.default_rng(5); Y,X=np.mgrid[0:1920,0:1080].astype(np.float32); F_=(Y>1300)
s_=np.maximum(Y-c.YH,60)/c.H; WX=(X-540)/s_; WD=c.F/s_
K=[c.vil(640,1592),c.vil(868,1500)]; TAV=[np.hypot(WX-a,WD-b) for a,b in K]
zaj=cv2.GaussianBlur(R.standard_normal((1920,1080)).astype(np.float32),(0,0),16,sigmaY=8); zaj=zaj/zaj.std(); z2=cv2.GaussianBlur(R.standard_normal((1920,1080)).astype(np.float32),(0,0),5,sigmaY=3); z3=cv2.GaussianBlur(R.standard_normal((1920,1080)).astype(np.float32),(0,0),55,sigmaY=22); zaj=.35*zaj+.40*z2/z2.std()+.35*z3/z3.std()
RAD=lambda t:1.+25*(1-np.exp(-t/.36))          # a gyűrű sugara gömbsugárban
def gyuru(f,t,maszk):   # fény + porfelhő a padlón (gamma-térben)
    if not 0<t<1.6: return f
    for d in TAV:
        r=RAD(t); fe=np.exp(-t/.20); g=np.exp(-((d-r)/(.55+2.6*t))**2)*fe; f=f+(f*(2.6*g*maszk)[...,None]*np.float32([1.,.62,.30])+(.16*g*maszk)[...,None]*np.float32([1.,.7,.4]))*np.clip(1-f,0,1)
        w=1.3+6*t; p=np.exp(-((d-r*.90)/w)**2)*np.clip(1+.6*zaj,0,2.2)*np.exp(-t/.38)*(1-np.exp(-t/.04)); up=cv2.GaussianBlur((p*maszk).astype(np.float32),(0,0),9)
        for k,am in((0,1.),(-22,.6),(-46,.32)): f=f+(cv2.warpAffine(up,np.float32([[1,0,0],[0,1,k*min(1,t*4)]]),(1080,1920),borderMode=cv2.BORDER_REPLICATE)*.155*am)[...,None]*np.float32([1.,.86,.74])*np.clip(1.05-f,0,1)
    return f
def torzit(f,t):   # a levegő megremeg: gyorsan táguló, halvány fénytörés
    if not 0<t<.24: return f
    mx,my=X.copy(),Y.copy()
    for ex,ey in por.EPI:
        dx,dy=X-ex,Y-ey; d=np.hypot(dx,dy)+1; r=60+2300*t; a=11*np.exp(-((d-r)/46)**2)*(1-t/.24); mx-=a*dx/d; my-=a*dy/d
    return cv2.remap(f.astype(np.float32),mx,my,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
# felvert szemcsék a padlóról
N=1150; hol=R.integers(0,2,N); fi=R.uniform(0,2*np.pi,N); kozep=R.random(N)<.20
v=R.gamma(3.,6.,N)+6; vh=R.gamma(2.4,4.6,N)+3; r0=R.uniform(.8,2.2,N); kk=R.uniform(3.2,5.2,N); el=R.uniform(.9,2.3,N); me=R.choice([.9,1.2,1.7,2.6],N,p=[.42,.33,.19,.06]); fv=R.uniform(.3,1,N)
A=np.array(K); irany=np.arctan2(A[1,1]-A[0,1],A[1,0]-A[0,0])      # ahol a két hullám összeér, felfelé csapódik
fi[kozep]=np.where(hol[kozep]==0,irany,irany+np.pi)+R.normal(0,.35,kozep.sum()); vh[kozep]*=2.1; v[kozep]*=.62
def hely(t):
    q=(1-np.exp(-kk*t))/kk; r=r0+v*q; x=A[hol,0]+np.cos(fi)*r+.25*np.sin(t*2+fi*3)*t; d=A[hol,1]+np.sin(fi)*r*1.0; h=.2+(vh+7./kk)*q*1.6-7./kk*t*.55
    s=c.F/np.maximum(d,14); return 540+x*s,c.YH+c.H*s-np.maximum(h,.05)*s,s,h
def szemcsek(f,t):
    if not 0<t<2.4: return f
    x,y,s,h=hely(t); x0,y0,_,_=hely(max(0,t-.026))
    for i in range(N):
        a=1.75*fv[i]*min(1,t/.03)*np.clip((el[i]-t)/.7,0,1)*(1 if h[i]>.06 else .35)*(.35+.65*np.exp(-t/.7))
        if a<.03: continue
        k=np.exp(-t/.6); sz=(.80+.2*k,.78+.02*k,.72-.30*k); ss_=me[i]*s[i]/50; dx,dy=x[i]-x0[i],y[i]-y0[i]
        if abs(dx)+abs(dy)>3: por.csik(f,x[i],y[i],dx,dy,ss_*.8,a*.55,sz)
        else: por.pont(f,x[i],y[i],ss_,a*(.55 if me[i]<2 else .22),sz)
    return f
def legnyomas(f,o,CS,maszk):
    t=(o-CS)/30.; return torzit(gyuru(f,t,maszk),t)
