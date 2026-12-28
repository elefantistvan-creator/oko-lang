"""Holdsugár, szálló por, leereszkedő pók a padlásra (1080x1920, lineáris RGB)"""
import cv2,numpy as np
W,H=1080,1920;Y,X=np.mgrid[0:H,0:W].astype('f4')
def sm(a,b,x):
    q=np.clip((x-a)/(b-a),0,1);return q*q*(3-2*q)
XL=806-(Y-430)*.475;XR=962-(Y-640)*.415
U=(X-XL)/(XR-XL)
ALAK=sm(-.22,.12,U)*sm(1.2,.85,U)*sm(400,560,Y)*(1-.55*sm(500,1500,Y))*sm(1530,1380,Y)
ABL=np.sqrt(((X-985)/196)**2+((Y-490)/182)**2);ALAK*=sm(.92,1.04,ABL)
t_=np.zeros((H,W),'u1');cv2.fillPoly(t_,[np.array([[722,703],[1052,598],[1080,600],[1080,1260],[1010,1530],[950,1530],[955,1270],[715,1215],[690,1400],[650,1400],[680,1210],[640,1190]])],255)
TABLA=cv2.GaussianBlur(t_,(0,0),1.5).astype('f4')/255
LEPL=np.zeros((H,W),'u1');cv2.fillPoly(LEPL,[np.array([[300,785],[360,800],[420,900],[470,1050],[520,1240],[560,1345],[612,1372],[560,1395],[150,1428],[60,1420],[150,1100],[190,900],[240,805]])],255);LEPL=cv2.GaussianBlur(LEPL,(0,0),3).astype('f4')/255
r=np.random.default_rng(21);sav=np.interp(np.linspace(0,1,400),np.linspace(0,1,15),r.uniform(.45,1,15))
def okom(im):
    k=np.clip((im[...,2]-im[...,0]-.02)/.05,0,1)*((X<760)|(Y>720))*(X>330)*(X<830)*(Y>540)*(Y<1260);return cv2.GaussianBlur(k.astype('f4'),(0,0),1.5)
def sugar(t):
    u=np.clip(U+.02*np.sin(t*.5),0,1);a=np.interp(u,np.linspace(0,1,400),sav)*.8+np.interp(np.clip(u*1.7%1,0,1),np.linspace(0,1,400),sav)*.2
    return ALAK*a*(.93+.07*np.sin(t*.8))
P=[]
for k in range(1500):
    if k<950:
        y=r.uniform(460,1500);xl=806-(y-430)*.475;xr=962-(y-640)*.415;x=r.uniform(xl-25,xr+25)
    else:x,y=r.uniform(0,W),r.uniform(250,1850)
    g=r.choice(4,p=[.62,.26,.09,.03]);P.append((x,y,g,r.uniform(-8,8),r.uniform(-5,6),r.uniform(0,6.28,4),r.uniform(.2,.7),r.random()<.75,r.random()**2.2*.95+.05))
SIG=(.72,1.05,2.0,4.6);ERO=(1.35,3.6,7.0,16.)
def por(t,S,ok):
    L=[np.zeros((H,W,3),'f4') for _ in SIG];hat=1-np.clip(ok+TABLA+LEPL,0,1);van=[0]*4
    for x,y,g,vx,vy,f,om,mog,fe in P:
        px=x+vx*t+15*np.sin(om*t+f[0])+5*np.sin(2.3*om*t+f[1]);py=y+vy*t+10*np.sin(.8*om*t+f[2])
        if t>9.7:
            dx,dy=px-640,py-900;d=np.hypot(dx,dy)+1;q=(1-np.exp(-(t-9.7)*4.5))*80*np.exp(-d/330);px+=dx/d*q;py+=dy/d*q
        ix,iy=int(px),int(py)
        if not(4<ix<W-4 and 4<iy<H-4):continue
        v=S[iy,ix];cs=.45+.55*np.sin(3.1*om*t+f[3])**2;e=(.018+1.15*v)*fe*cs
        if mog:e*=hat[iy,ix]
        elif TABLA[iy,ix]>.5 or ok[iy,ix]>.5:e*=.22
        l=.30*np.exp(-(((ix-60)/240)**2+((iy-1180)/240)**2))*fe*cs
        c=np.float32([.78,.86,1.])*e+np.float32([1.,.52,.2])*l
        if c.max()<.004:continue
        ax,ay=px-ix,py-iy;w=np.array([[(1-ax)*(1-ay),ax*(1-ay)],[(1-ax)*ay,ax*ay]],'f4')[...,None]
        L[g][iy:iy+2,ix:ix+2]+=c*w*ERO[g]
    return sum(cv2.GaussianBlur(a,(0,0),sg) for a,sg in zip(L,SIG))*1.5
# ---------- pók
PX=577;GER=199.;KT=[0,.5,1.9,2.7,4.3,5.6,7.0,9.86,10.72,12];KY=[150,150,300,303,402,405,492,500,120,120]
def poky(t):
    j=np.searchsorted(KT,t,'right')-1;j=min(j,len(KT)-2);q=(t-KT[j])/(KT[j+1]-KT[j]);d=KY[j+1]-KY[j]
    if KT[j]==9.86:q=q**1.25+.018*np.sin(q*60)
    elif abs(d)>20:q=q*q*(3-2*q)
    return KY[j]+d*q
def pok(im,t):
    y=poky(t)
    if y<=151 or t>10.75:return im
    ijed=sm(9.72,9.78,t);futo=t>=9.86;x=PX+5.5*np.sin(t*1.5)*np.clip((y-200)/250,0,1)*(1-ijed)+(2.2*np.sin(t*70)*(t>9.72))
    S=5;n=130;c=np.zeros((2*n*S,2*n*S,3),'f4');a=np.zeros((2*n*S,2*n*S),'f4');O=np.array([n*S,n*S],float);NG=1.22
    sz=np.pi*sm(9.76,9.9,t);R=np.array([[np.cos(sz),-np.sin(sz)],[np.sin(sz),np.cos(sz)]]);T=lambda p:O+(R@np.asarray(p,float))*S*NG
    rs=np.random.default_rng(8);yy,xx=np.mgrid[0:2*n*S,0:2*n*S].astype('f4');zj=cv2.resize(rs.standard_normal((n,n)).astype('f4'),(2*n*S,2*n*S),interpolation=cv2.INTER_CUBIC)
    def folt_(m,sin):
        f=m.astype('f4')[...,None]/255;c[:]=c*(1-f)+np.float32(sin)*f;a[:]=np.maximum(a,f[...,0])
    def szakasz(p,q,v0,v1,sin):
        p,q=np.array(p),np.array(q);d=q-p;d/=np.linalg.norm(d)+1e-6;m_=np.array([-d[1],d[0]]);k=np.array([p+m_*v0*S/2,q+m_*v1*S/2,q-m_*v1*S/2,p-m_*v0*S/2]);m=np.zeros(a.shape,np.uint8);cv2.fillPoly(m,[np.round(k*16).astype(np.int32)],255,cv2.LINE_AA,4);folt_(m,sin)
        fl=k[[0,1]] if k[:2,0].sum()>k[2:,0].sum() else k[[3,2]];m=np.zeros(a.shape,np.uint8);cv2.polylines(m,[np.round(fl*16).astype(np.int32)],False,130,max(1,int(.55*S)),cv2.LINE_AA,4);folt_(m,(.055,.075,.15))   # holdfény az élen
        for u in np.arange(.08,1,.11):                    # szőrök
            b_=p+(q-p)*u
            for e_ in(-1,1):
                m=np.zeros(a.shape,np.uint8);h_=b_+m_*e_*(v0*(1-u)+v1*u)*S*.5;cv2.line(m,tuple(int(z*16) for z in h_),tuple(int(z*16) for z in h_+m_*e_*S*1.5+d*S*1.0),105,1,cv2.LINE_AA,4);folt_(m,(.03,.022,.02))
    # nyolc láb, három ízzel; hosszú első és hátsó pár, sötétebb gyűrűk
    for o in(-1,1):
        for k,(hy,ax_,ay_,bx,by,fx,fy) in enumerate(((5,9,16,14,29,11,43),(2,16,12,25,21,31,33),(-1,16,-3,25,-7,33,-3),(-4,12,-17,17,-31,13,-45))):
            w=1.1*np.sin(t*1.3+k*1.9+o*.7)*(1-ijed)
            if futo:w=6.5*np.sin(t*58+k*1.8+(o>0)*np.pi)
            be=1-.20*ijed*(0 if futo else 1)              # ijedtében összerántja magát
            p0,p1,p2,p3=T((o*3.6,hy)),T((o*ax_*be,(ay_+w*.35)*be)),T((o*bx*be,(by+w*.8)*be)),T((o*(fx+w*.25)*be,(fy+w)*be))
            szakasz(p2,p3,1.25,.55,(.022,.014,.010));szakasz(p1,p2,1.9,1.3,(.040,.023,.014));szakasz(p1+(p2-p1)*.72,p2,1.75,1.45,(.010,.007,.006));szakasz(p0,p1,2.5,2.0,(.034,.019,.012))
            m=np.zeros(a.shape,np.uint8)
            for q_ in(p1,p2):cv2.circle(m,tuple(int(z*16) for z in q_),int(1.15*S*16),255,-1,cv2.LINE_AA,4)
            folt_(m,(.016,.010,.008))
    def test(p,rx,ry,alap,minta):
        P0=T(p);d=np.stack([xx-P0[0],yy-P0[1]],-1)@R;u=d[...,0]/(rx*S*NG);v=d[...,1]/(ry*S*NG);sx_=1+.16*np.clip(-v,-1,1);u=u/sx_   # tojásforma
        q=u*u+v*v+zj*.018;m=np.clip((1-np.sqrt(np.maximum(q,0)))*rx*S*.7,0,1)[...,None];z=np.sqrt(np.clip(1-q,0,1));gx=(xx-P0[0])/(rx*S*NG);gy=(yy-P0[1])/(ry*S*NG)
        l=np.clip(.60*gx-.42*gy+.62*z,0,1)**1.8;ho=np.clip(.86*gx-.34*gy,0,1)**2.6;me=np.clip(-.7*gx+.55*gy,0,1)**3;co=np.float32(alap)*(1+.55*zj[...,None])
        if minta:                                          # világos kereszt és foltok a potrohon
            f=np.exp(-((u/.09)**2+((v+.18)/.42)**2)**2)+np.exp(-((u/.34)**2+((v+.32)/.09)**2)**2)
            for g_ in((.36,.12),(-.36,.12),(.30,.45),(-.30,.45)):f+=.6*np.exp(-(((u-g_[0])/.09)**2+((v-g_[1])/.11)**2))
            co=co+np.clip(f,0,1)[...,None]*np.float32([.16,.12,.075]);co=co*(1-.45*np.exp(-((np.abs(u)-.52+.10*np.sin(v*9))/.10)**2))[...,None]
        k=co*(.10+1.25*l)[...,None]+ho[...,None]*np.float32([.035,.055,.13])+me[...,None]*np.float32([.045,.015,.006]);c[:]=c*(1-m)+k*m;a[:]=np.maximum(a,m[...,0])
        for an in np.linspace(0,2*np.pi,46,endpoint=False):  # szőrös körvonal
            e_=np.array([np.cos(an),np.sin(an)]);b_=P0+R@(e_*[rx*S*NG*.97,ry*S*NG*.97]);m=np.zeros(a.shape,np.uint8);cv2.line(m,tuple(int(z_*16) for z_ in b_),tuple(int(z_*16) for z_ in b_+(R@e_)*S*2.0),95,1,cv2.LINE_AA,4);folt_(m,(.035,.024,.020))
    for o in(-1,1):szakasz(T((o*1.8,13)),T((o*3.2,18.5)),1.7,1.2,(.03,.018,.012))   # tapogatók
    test((0,8),5.6,7.0,(.115,.060,.032),False);test((0,-9.5),10.2,13.2,(.165,.082,.038),True)
    for o in(-1,1):                                         # apró, fekete szemek egy-egy csillanással
        for ex,ey,er in((1.3,12.6,.85),(3.0,11.6,.62)):
            m=np.zeros(a.shape,np.uint8);p=T((o*ex,ey));cv2.circle(m,tuple(int(z*16) for z in p),int(er*S*16),255,-1,cv2.LINE_AA,4);folt_(m,(.003,.003,.004));m=np.zeros(a.shape,np.uint8);cv2.circle(m,tuple(int(z*16) for z in p+[.25*S,-.3*S]),int(er*S*.36*16),220,-1,cv2.LINE_AA,4);folt_(m,(.45,.55,.75))
    c=cv2.resize(c,(2*n,2*n),interpolation=cv2.INTER_AREA);a=cv2.resize(a,(2*n,2*n),interpolation=cv2.INTER_AREA)
    M=np.float32([[1,0,x-n],[0,1,y-n]]);C=cv2.warpAffine(c,M,(W,H));A=cv2.warpAffine(a,M,(W,H))
    f=np.zeros((H,W),np.uint8);pts=[(PX,GER-20)]+[(PX+(x-PX)*q+1.5*np.sin(q*3+t*2)*q*(1-q)*4,(GER-20)+(y-(26 if sz<1.5 else 20)-(GER-20))*q) for q in np.linspace(.1,1,10)]
    if y>GER:cv2.polylines(f,[np.round(np.array(pts)*16).astype(np.int32)],False,int(70+45*np.sin(t*1.1)),1,cv2.LINE_AA,4)
    ta=sm(GER-1,GER+5,Y+(X-PX)*.17);F=(f.astype('f4')/255*ta*(1-A))[...,None];A=(A*ta)[...,None]
    im=im+F*np.float32([.20,.25,.36])*(.55+.45*np.sin(Y/23+t)[...,None]);arny=np.roll(np.roll(A,7,1),12,0)*.22;im=im*(1-cv2.GaussianBlur(arny,(0,0),5)[...,None])
    return im*(1-A)+C*A
def hangulat(im,t):
    ok=okom(im);im=pok(im,t);S=sugar(t);S2=S*(1-TABLA)*(1-.55*ok)*(1-.45*LEPL)
    im=im+S2[...,None]*np.float32([.030,.062,.150])
    fo=np.exp(-(((X-455-.35*(Y-1480))/120)**2+((Y-1482)/52)**2))*(Y>1405)*(1-LEPL)*(1-TABLA);L=im.mean(2,keepdims=True)
    im=im+fo[...,None]*(np.float32([.012,.026,.06])+L*np.float32([.5,1.0,2.0]))
    return im+por(t,S,ok)
