"""Vékony falú üveggömb zászlóval, a képbe rajzolva. e=energia 0..1"""
import numpy as np, cv2
S=3
def forg(rx,ry,rz):
    a,b,c=np.radians([rx,ry,rz])
    X=np.array([[1,0,0],[0,np.cos(a),-np.sin(a)],[0,np.sin(a),np.cos(a)]])
    Y=np.array([[np.cos(b),0,np.sin(b)],[0,1,0],[-np.sin(b),0,np.cos(b)]])
    Z=np.array([[np.cos(c),-np.sin(c),0],[np.sin(c),np.cos(c),0],[0,0,1]])
    return Z@Y@X
def zaszlo(nev,u,v):               # u,v: -1..1, v lefelé
    o=np.zeros(u.shape+(3,),np.float32)
    if nev=='it':
        o[:]=(.85,.85,.88); o[u<-.33]=(.0,.30,.06); o[u>.33]=(.70,.02,.03)
    elif nev=='de':
        o[:]=(.86,.03,.03); o[v<-.33]=(.018,.016,.018); o[v>.33]=(1,.62,.02)
    elif nev=='fr':
        o[:]=(.85,.85,.88); o[u<-.33]=(.01,.04,.36); o[u>.33]=(.78,.03,.05)
    elif nev=='es':
        o[:]=(1,.60,.02); o[np.abs(v)>.42]=(.66,.01,.02)
    elif nev=='hu':
        o[:]=(.85,.85,.88); o[v<-.33]=(.62,.025,.04); o[v>.33]=(.02,.22,.06)
    elif nev=='ro':
        o[:]=(1,.62,.02); o[u<-.33]=(.0,.035,.32); o[u>.33]=(.62,.01,.03)
    else:
        o[:]=(.012,.045,.32); W=(.88,.88,.92); P=(.78,.02,.05)
        k=.62; d1=np.abs(v-k*u)/np.hypot(1,k); d2=np.abs(v+k*u)/np.hypot(1,k)
        o[(d1<.15)|(d2<.15)]=W; o[(d1<.065)|(d2<.065)]=P
        o[(np.abs(u)<.27)|(np.abs(v)<.27)]=W; o[(np.abs(u)<.165)|(np.abs(v)<.165)]=P
    return o
def ss(a,b,x):
    t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def add_glow(img,cx,cy,rx,ry,szin,ero,textura=False):
    h,w=img.shape[:2]; m=3.2
    x0,x1=max(0,int(cx-rx*m)),min(w,int(cx+rx*m)); y0,y1=max(0,int(cy-ry*m)),min(h,int(cy+ry*m))
    if x1<=x0 or y1<=y0: return
    X,Y=np.meshgrid(np.arange(x0,x1),np.arange(y0,y1))
    g=np.exp(-(((X-cx)/rx)**2+((Y-cy)/ry)**2)*1.1)[...,None].astype(np.float32)*ero
    r=img[y0:y1,x0:x1]
    if textura:
        L=r.mean(2,keepdims=True); r+=g*np.float32(szin)*(.25*1+5.5*L)
    else: r+=g*np.float32(szin)
KEK=(.10,.34,1.0)
def folt(img,cx,cy,R,e,mag=0):
    """padló: érintkezési árnyék + fényfolt; mag=magasság a padló felett (px)"""
    k=np.exp(-mag/(R*1.6)); h,w=img.shape[:2]
    X,Y=np.meshgrid(np.arange(w),np.arange(int(cy-R),min(h,int(cy+R*1.4))))
    y0=int(cy-R)
    a=np.exp(-(((X-cx-R*.12)/(R*.80))**2+((Y-cy+R*.10)/(R*.30))**2)**1.0)*(.93-.40*e)*k
    img[y0:y0+a.shape[0]]*=(1-a[...,None]).astype(np.float32)
    add_glow(img,cx,cy-R*.05,R*2.9,R*1.15,KEK,.60*e*(.35+.65*k),True)
    add_glow(img,cx,cy,R*.80,R*.24,(.22,.50,1.),.34*e*k,True)
def gomb(img,cx,cy,R,M,nev,e):
    """cy = a gömb közepe"""
    p=int(R+3); x0,y0=int(cx)-p,int(cy)-p; n=2*p*S
    if x0<0 or y0<0 or x0+2*p>img.shape[1] or y0+2*p>img.shape[0]:
        b=cv2.copyMakeBorder(img,2*p,2*p,2*p,2*p,cv2.BORDER_REPLICATE); gomb(b,cx+2*p,cy+2*p,R,M,nev,e); img[:]=b[2*p:-2*p,2*p:-2*p]; return
    g=(np.arange(n)+.5)/S; X,Y=np.meshgrid((g+x0-cx)/R,(g+y0-cy)/R); q=X*X+Y*Y; q1=np.sqrt(q)
    bg=cv2.resize(img[y0:y0+2*p,x0:x0+2*p],(n,n),interpolation=cv2.INTER_LINEAR)
    a=ss(1+1.2/R,1-1.2/R,q1)[...,None]; Zf=np.sqrt(np.clip(1-q,0,1))
    F=np.clip(1-Zf,0,1)
    c=bg*(1-.16*F**2)[...,None]
    # belső fény a héjban
    c=c+np.float32(KEK)*(e*(.16+.55*F**1.5))[...,None]
    # zászlós mag
    r=.80; qi=q/(r*r); m=ss(1+1.6/(R*r),1-1.6/(R*r),np.sqrt(qi))[...,None]
    z=np.sqrt(np.clip(1-qi,0,1)); P=np.stack([X/r,Y/r,z],-1); L=P@M      # helyi koordináta
    f=zaszlo(nev,L[...,0],L[...,1])
    li=np.clip(P@np.float32([.42,-.70,.58]),0,1); bal=np.clip(P@np.float32([-.86,.25,.42]),0,1)
    arny=.13+.50*li+.0*bal
    f1=f*(arny[...,None]*np.float32([.80,.86,1.0])+(bal*.22)[...,None]*np.float32([.35,.6,1.4]))
    f2=f*(.46+.34*z+.22*li)[...,None]+np.float32(KEK)*(.03+.42*(1-z)**2)[...,None]
    c=c*(1-m)+(f1*(1-e)+f2*e)*m
    # vékony perem
    per=np.exp(-((q1-.965)/.022)**2); ir=np.arctan2(Y,X)
    er=.12+.62*np.clip(np.cos(ir+1.0),0,1)**2+.34*np.clip(np.cos(ir-2.7),0,1)**2
    c+=np.float32([.62,.78,1.])[None,None]*(per*(er*(.75+e*.75)+e*.10))[...,None]
    per2=np.exp(-((q1-.90)/.018)**2)*np.clip(np.cos(ir-.9),0,1)**3
    c+=np.float32([.55,.72,1.])*(per2*(.16+.5*e))[...,None]
    # holdas ablak tükröződése
    u=(X-.36)*.86-(Y+.43)*.5; v=(X-.36)*.5+(Y+.43)*.86
    ab=ss(1.12,.85,np.sqrt((u/.17)**2+(v/.115)**2))*(1-.6*np.exp(-(u/.018)**2))
    c+=np.float32([.80,.90,1.])*(ab*(.62+.3*e))[...,None]
    s=np.exp(-(((X+.50)/.05)**2+((Y-.60)/.035)**2)); c+=np.float32([.6,.8,1.])*(s*(.35+.9*e))[...,None]
    c=bg*(1-a)+c*a
    img[y0:y0+2*p,x0:x0+2*p]=cv2.resize(c.astype(np.float32),(2*p,2*p),interpolation=cv2.INTER_AREA)
def tukor(img,cx,cy,R,M,nev,e):
    """halvány tükörkép a fényes padlón (cy = talppont)"""
    h=int(R*1.5); y=int(cy); s=img[y-h:y,int(cx-R*1.2):int(cx+R*1.2)][::-1].copy()
    s=cv2.GaussianBlur(s,(0,0),R*.05,sigmaY=R*.16); w=s.shape[1]
    X,Y=np.meshgrid(np.linspace(-1.2,1.2,w),np.arange(h)/R)
    a=np.clip(1-((X/.95)**2+((Y-.6)/.8)**2),0,1)*(.12+.20*e)*np.exp(-Y*1.1)
    d=img[y:y+h,int(cx-R*1.2):int(cx-R*1.2)+w]; hh=d.shape[0]
    d[:]=d*(1-a[:hh,:,None])+s[:hh]*a[:hh,:,None]*1.0
def fenyudvar(img,cx,cy,R,e): add_glow(img,cx,cy,R*1.55,R*1.55,KEK,.20*e)
def szikra(img,cx,cy,R,e,mag=0,t=0.,n=26):
    if e<.05: return
    for i in range(n):
        g=np.random.default_rng(i*7+int(R)); an,ta,fa,me=g.random()*6.283,1.02+g.random()**2*.85,g.random()*6.28,g.random()
        an+=t*(g.random()-.5)*.8; v=(.35+.65*np.sin(t*(3+4*me)+fa)**2)*e*(1.9-ta)
        x,y=cx+np.cos(an)*ta*R,cy-np.sin(an)*ta*R*.9
        if y<cy+mag+R*1.25: add_glow(img,x,y,.9+1.3*me,.9+1.3*me,(.55,.78,1.),.95*v)
def tesz(img,L):
    """L: [(x,talp_y,R,M,nev,e,mag)], hátulról előre"""
    L=sorted(L,key=lambda t:t[1])
    for x,y,R,M,n,e,mg in L: folt(img,x,y,R,e,mg)
    for x,y,R,M,n,e,mg in L:
        fenyudvar(img,x,y-R-mg,R,e); gomb(img,x,y-R-mg,R,M,n,e)
        szikra(img,x,y-R-mg,R,e,mg)
        if mg<1: tukor(img,x,y,R,M,n,e)
    return img
if __name__=='__main__':
    k=cv2.imread('../kuld/Csent_gombok_kezdokep_1.jpg')[...,::-1].astype(np.float32)/255; k=k**2.2
    ki=[]
    for e in(1.,0.):
        i=k.copy(); tesz(i,[(842,1470,47,forg(18,-22,-52),'gb',e,0),(668,1585,54,forg(-14,26,141),'de',e,0)])
        o=(np.clip(i,0,1)**(1/2.2)*255+.5).astype(np.uint8)[...,::-1]; ki.append(o)
        cv2.imwrite(f'../kuld/Gombproba_{"izzo" if e else "kialudt"}.jpg',o,[1,95])
    z=[cv2.resize(o[1330:1680,560:960],None,fx=2.6,fy=2.6,interpolation=cv2.INTER_CUBIC) for o in ki]
    cv2.imwrite('/tmp/g.png',np.hstack(z))
    cv2.imwrite('/tmp/g2.png',cv2.resize(np.hstack(ki),None,fx=.6,fy=.6,interpolation=cv2.INTER_AREA))
