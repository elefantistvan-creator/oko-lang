"""Poko, a keresztespók: 3D-s test, nyolc ízelt láb, lábhelyezés. Világ: x jobbra, y LE, z befelé; a padló y=1. Kamera: F=1088, horizont 1135 (padlas-hold-b)."""
import numpy as np,ctypes as C
F,HZ,CX=1088.,1135.,540.;W,H=1080,1920
L_=C.CDLL('./gomb3d.so');fp=np.ctypeslib.ndpointer('f4',flags='C');L_.gombok.argtypes=[fp,fp,fp,C.c_int,C.c_int,fp,C.c_int,fp,C.c_int,fp]
def vil(px,py,z):return np.array([(px-CX)/F*z,(py-HZ)/F*z,z],float)
def pad(px,py):return vil(px,py,F/(py-HZ))
def kep(p):p=np.asarray(p,float);return p[...,0]/p[...,2]*F+CX,p[...,1]/p[...,2]*F+HZ
def nor(v):return v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-9)
# láb: k=0..3 elölről hátra, old=-1 bal, +1 jobb. Testkeret: e előre, o jobbra, f fel
CSIP=np.array([[.30,.20],[.12,.27],[-.08,.27],[-.24,.20]])            # előre, oldalra
OTT=np.array([[1.62,1.02],[.62,1.62],[-.55,1.60],[-1.62,1.05]])          # talpak alaphelye
HOSSZ=np.array([[1.10,1.30,.62],[1.02,1.18,.56],[.86,.98,.50],[1.08,1.25,.62]])
def lab(hip,foot,H3,fel):
    """három íz: comb, lábszár, lábfej; a térd felfelé áll"""
    a,b,c=H3;d=foot-hip;l=np.linalg.norm(d)
    if l>(a+b+c)*.985:foot=hip+d/l*(a+b+c)*.985;d=foot-hip;l=np.linalg.norm(d)
    ki=nor(d-fel*np.dot(d,fel));boka=foot+nor(fel*1.0-ki*.55)*c;d2=boka-hip;m=np.linalg.norm(d2);m=min(m,(a+b)*.995);u=nor(d2);co=np.clip((a*a+m*m-b*b)/(2*a*m),-1,1);p=nor(fel-u*np.dot(fel,u));terd=hip+u*a*co+p*a*np.sqrt(1-co*co);boka=terd+nor(boka-terd)*b
    return terd,boka,foot
SZ=np.random.default_rng(4);_s=SZ.normal(size=(150,3));_s/=np.linalg.norm(_s,axis=1,keepdims=True);SZORA=_s;SZLAB=SZ.uniform(0,6.283,(8,3,9))
def testek(poz):
    """poz: dict(p,e,o,f,U,talp[8,3], potroh (e,o,f eltolás), toltes 0..1) -> gömblista világban: x y z r  col3 spec emis3"""
    p,e,o,f,U,talp,tol=[poz[k] for k in('p','e','o','f','U','talp','tol')];G=[];em=np.array([.10,.42,1.25])*tol*.9
    def g(c,r,col,sp=.25,ek=1.):G.append((*c,r,*col,sp,*(em*ek)))
    B=lambda a,b,c:p+U*(e*a+o*b+f*c)
    def vonal(A,Bp,r0,r1,c0,c1=None,sp=.22,sav=None):
        n=max(3,int(np.linalg.norm(Bp-A)/(min(r0,r1)*.55)));n=min(n,46)
        for t in np.linspace(0,1,n):
            col=np.array(c0)*(1-t)+np.array(c0 if c1 is None else c1)*t
            s_=sav is not None and any(a<t<b for a,b in sav);col=np.array((.020,.013,.010)) if s_ else col
            g(A*(1-t)+Bp*t,r0*(1-t)+r1*t,col,sp,1.5 if s_ else .24)
    # potroh: tojásforma, világos kereszt és foltok a hátán
    ph=poz.get('pot',np.zeros(3));ab=B(-.86+ph[0],ph[1],.20+ph[2]);er=nor(e*(1)+f*(-.18+ph[2]*.6)-o*ph[1]*.8);fr=nor(f-er*np.dot(f,er));orr=np.cross(er,fr);orr=orr if np.dot(orr,o)>0 else -orr
    r=np.random.default_rng(3)
    N=1100;i=np.arange(N)+.5;ph_=np.arccos(1-2*i/N);th=np.pi*(1+5**.5)*i;nx,ny,nz=np.cos(ph_),np.sin(ph_)*np.cos(th),np.sin(ph_)*np.sin(th)
    ax=np.where(nx>0,.62,.80);rx=ab+U*(er*(nx*ax)[:,None]+orr*(ny*.60)[:,None]+fr*(nz*.56)[:,None])*.76
    nyl=nx;col=np.tile([.150,.070,.030],(N,1))+r.normal(0,.012,(N,1))*[1.3,.8,.5];hat=nz>.1
    ker=hat&(((np.abs(ny)<.085)&(nyl>-.35)&(nyl<.72))|((np.abs(nyl-.30)<.085)&(np.abs(ny)<.42)));folt=hat&~ker&(np.abs(np.abs(ny)-.40)<.09)&(np.abs(((nyl+1)*3.1)%1-.5)<.24)
    sot=hat&~ker&(np.abs(np.abs(ny)-.62-.07*np.sin(nyl*11))<.09);has=nz<-.35;col[sot]=[.030,.014,.009];col[has]*=.55;col[folt]=[.36,.24,.12];col[ker]=[.62,.52,.36]
    for c,k,z_,h_ in zip(rx,col,ker,folt):g(c,U*(.165 if not z_ else .172),k*.72,.12,2.6 if z_ else 1.6 if h_ else .16)
    g(ab,U*.46,(.06,.03,.015));
    for v in SZORA:
        if v[2]>-.5:c=ab+U*(er*v[0]*(.62 if v[0]>0 else .80)+orr*v[1]*.6+fr*v[2]*.56);n_=nor(er*v[0]+orr*v[1]+fr*v[2]);[g(c+n_*U*(.03+.05*q),U*.013,(.20,.13,.08),.3,.6) for q in range(4)]
    # fejtor
    N=240;i=np.arange(N)+.5;ph_=np.arccos(1-2*i/N);th=np.pi*(1+5**.5)*i;n3=np.stack([np.cos(ph_),np.sin(ph_)*np.cos(th),np.sin(ph_)*np.sin(th)],1);c=B(.02,0,.02)+U*(e*(n3[:,0]*.44)[:,None]+o*(n3[:,1]*(.33-.05*n3[:,0]))[:,None]+f*(n3[:,2]*.25)[:,None])*.86
    for q,v in zip(c,n3):g(q,U*.075,(np.array([.115,.062,.032])*(1-.45*(abs(v[1])<.12)*(v[2]>0))+[.10*(abs(abs(v[1])-.55)<.13)*(v[2]>.2)]*np.array([1,.8,.5])),.25,.25)
    # szemek (kettő nagyobb, hogy legyen tekintete), csáprágók, tapogatók
    for s in(-1,1):
        for a,b,h,rr in((.415,.095,.115,.072),(.34,.20,.125,.046),(.29,.10,.205,.040)):
            c=B(a,s*b,h);g(c,U*rr,(.006,.005,.006),1.6,.25);g(c+U*rr*.62*nor(f*.9+e*.55+o*.25),U*rr*.34,(.75,.85,1.),.5,.6)
        vonal(B(.38,s*.09,-.02),B(.47,s*.07,-.20),U*.075,U*.045,(.07,.033,.018));q=B(.42,s*.20,-.04);w=B(.66,s*.24,.02+.05*np.sin(poz.get('t',0)*9+s));vonal(q,w,U*.05,U*.042,(.13,.075,.04));vonal(w,B(.78,s*.19,-.16),U*.044,U*.05,(.09,.045,.025))
    # lábak
    for i in range(8):
        k,s=i//2,(-1 if i%2==0 else 1);hip=B(CSIP[k,0],s*CSIP[k,1],-.02);t,b,ft=lab(hip,talp[i],HOSSZ[k]*U,f)
        vonal(hip,t,U*.105,U*.085,(.105,.055,.028),sav=((.80,.97),));vonal(t,b,U*.082,U*.054,(.120,.066,.034),(.095,.050,.026),sav=((.30,.46),(.82,.97)));vonal(b,ft,U*.052,U*.024,(.075,.040,.022),(.04,.022,.015),sav=((.55,.75),))
        for A,Bp,m,rr in((hip,t,0,.08),(t,b,1,.058),(b,ft,2,.033)):          # szőrök
            d=nor(Bp-A);u=nor(np.cross(d,f+.01));v=np.cross(d,u)
            for j,a in enumerate(SZLAB[i,m]):
                q=A+(Bp-A)*(j+.7)/9.6;n_=nor(u*np.cos(a)+v*np.sin(a)+d*.55)
                for w in range(3):g(q+n_*U*(rr+.035*w),U*.011,(.17,.11,.07),.3,.5)
    return np.array(G,'f4')
def rajzol(G,fenyek,amb,ss=4,keret=26):
    """-> premultiplikált rgb, alfa, (x0,y0), mélységközép"""
    z=G[:,2];x=G[:,0]/z*F+CX;y=G[:,1]/z*F+HZ;r=G[:,3]/z*F;x0,x1=int(max(0,np.floor((x-r).min())-keret)),int(min(W,np.ceil((x+r).max())+keret));y0,y1=int(max(0,np.floor((y-r).min())-keret)),int(min(H,np.ceil((y+r).max())+keret))
    if x1-x0<4 or y1-y0<4:return None
    w,h=(x1-x0)*ss,(y1-y0)*ss;rgb=np.zeros((h,w,3),'f4');al=np.zeros((h,w),'f4');zb=np.full((h,w),1e9,'f4')
    S=np.c_[(x-x0)*ss,(y-y0)*ss,np.maximum(r*ss,.62),z,G[:,4:7],G[:,7],G[:,8:11],G[:,3]].astype('f4');L_.gombok(rgb,al,zb,w,h,np.ascontiguousarray(S),len(S),np.ascontiguousarray(fenyek,'f4'),len(fenyek),np.ascontiguousarray(amb,'f4'))
    rgb=rgb.reshape(y1-y0,ss,x1-x0,ss,3).mean((1,3));al=al.reshape(y1-y0,ss,x1-x0,ss).mean((1,3));return rgb,al,(x0,y0)
if __name__=='__main__':
    import cv2,time
    BG=(cv2.imread('/home/claude/r_oko-lang/okomov/klipek/oko/alvo-4.jpg')[...,::-1].astype('f4')/255)**2.2;out=[]
    for (px,py,ir,U,tol) in((300,1540,(1,0,.1),.068,0),(420,1600,(1,0,-1),.068,0),(200,1600,(.2,0,-1),.068,0),(700,1500,(-1,0,-.6),.068,.9)):
        p=pad(px,py);f=np.array([0,-1.,0]);e=nor(np.array(ir,float));o=np.cross(e,f);o=-o if np.dot(np.cross(f,e),o)<0 else o;b=p+f*U*.62;talp=[]
        for i in range(8):k,s=i//2,(-1 if i%2==0 else 1);talp.append(p+U*(e*OTT[k,0]+o*s*OTT[k,1]))
        a=time.time();G=testek(dict(p=b,e=e,o=o,f=f,U=U,talp=np.array(talp),tol=tol));Fe=np.array([[-.75,-.25,-.35,1.5,.62,.22],[.62,-.62,.45,.55,.85,1.9],[.1,-.9,-.5,.35,.3,.32]]);Fe[:,:3]=nor(Fe[:,:3])
        r,al,(x0,y0)=rajzol(G,Fe,[.10,.075,.085]);im=BG.copy();h,w=al.shape;im[y0:y0+h,x0:x0+w]=im[y0:y0+h,x0:x0+w]*(1-al[...,None])+r;print(len(G),time.time()-a,w,h)
        out.append(cv2.resize((np.clip(im[py-140:py+80,px-150:px+150],0,1)**(1/2.2)*255).astype('u1')[...,::-1],(960,704),interpolation=cv2.INTER_CUBIC))
    cv2.imwrite('t.jpg',np.vstack([np.hstack(out[:2]),np.hstack(out[2:])]))
