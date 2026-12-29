"""Poko mozgása: lopakodás, bökés, dermedés, iszkolás, bebújás, kilövés, rázkódás, háló, filmes lendülés, kialvás, zuhanás."""
import numpy as np
from scipy.interpolate import PchipInterpolator as PC
from poko3d import *
DT=1/120
def sm(a,b,x):q=np.clip((x-a)/(b-a),0,1);return q*q*(3-2*q)
UP=np.array([0,-1.,0])
def meret(z):return .080*(max(z,2.2)/2.5)**1.02
# ---- földi út: (idő, képpont x, y, mélység vagy None=padló)
G1=[(0,236,1386,None),(.35,236,1386,None),(.95,176,1402,None),(1.35,174,1404,None),(2.0,148,1478,None),(2.3,150,1484,None),(3.05,285,1592,None),(3.35,290,1595,None),(3.95,408,1626,None),(4.12,412,1626,None),(4.62,512,1588,2.24),(4.95,570,1562,2.25),(7.02,570,1562,2.25),(7.28,470,1606,2.24),(7.62,330,1588,None),(7.98,190,1505,None),(8.16,160,1462,None),(8.52,160,1462,None),(8.85,236,1444,None),(9.0,262,1438,None),(9.45,300,1436,None)]
TB=(5.18,5.50)                 # két bökés
TK=9.50;TL=9.93                # kilövés, földet érés
G2=[(9.93,247,1612),(10.02,243,1622),(10.95,243,1622),(11.35,190,1590),(11.95,104,1466),(12.02,100,1460),(12.55,100,1460)]
TH=12.30                       # első háló
def ut(K):
    t=np.array([k[0] for k in K]);P=np.array([pad(k[1],k[2]) if len(k)<4 or k[3] is None else vil(k[1],k[2],k[3]) for k in K]);return PC(t,P)
g1,g2=ut(G1),ut(G2)
# ---- levegő: kulcspontok (képpont, mélység), sebesség az esés energiájából
def gorbe(P,n=60):
    P=np.array(P);Q=np.vstack([2*P[0]-P[1],P,2*P[-1]-P[-2]]);o=[]
    for i in range(1,len(Q)-2):
        a,b,c,d=Q[i-1:i+3];tt=[0]
        for u,v in((a,b),(b,c),(c,d)):tt.append(tt[-1]+max(np.linalg.norm(v-u),1e-3)**.5)
        t=np.linspace(tt[1],tt[2],n,endpoint=False)[:,None];A1=(tt[1]-t)/(tt[1])*a+t/tt[1]*b;A2=(tt[2]-t)/(tt[2]-tt[1])*b+(t-tt[1])/(tt[2]-tt[1])*c;A3=(tt[3]-t)/(tt[3]-tt[2])*c+(t-tt[2])/(tt[3]-tt[2])*d
        B1=(tt[2]-t)/tt[2]*A1+t/tt[2]*A2;B2=(tt[3]-t)/(tt[3]-tt[1])*A2+(t-tt[1])/(tt[3]-tt[1])*A3;o.append((tt[2]-t)/(tt[2]-tt[1])*B1+(t-tt[1])/(tt[2]-tt[1])*B2)
    o.append(P[-1:]);return np.concatenate(o)
def idozit(C_,seb,n=60):       # -> t(pont), kulcsidők
    d=np.linalg.norm(np.diff(C_,axis=0),axis=1);v=seb(C_);t=np.r_[0,np.cumsum(d/(.5*(v[1:]+v[:-1])))];return t,t[::n]
V=vil
K1=[V(100,1448,3.35),V(118,1180,3.34),V(140,900,3.32),V(168,742,3.28),V(206,706,3.24),V(232,760,3.22),V(248,900,3.22),V(292,1035,3.26),V(362,1052,3.38),V(424,930,3.52),V(456,772,3.66),V(490,688,3.80),V(526,712,3.95),V(542,830,4.08),V(562,975,4.24),V(606,1030,4.46),V(650,940,4.72),V(666,790,4.95),V(658,722,5.08),V(646,733,5.12),V(640,757,5.12)]
yref=-1.45
def seb1(C_):
    y=C_[:,1];v=np.sqrt(np.clip(1.15**2+2*13*(y-(-1.40)),1.15**2,None));n=len(C_);u=np.arange(n)/60.;zip_=np.interp(u,[0,.5,1,2,3,4],[.6,4.0,6.2,6.8,4.2,1.25]);return .86*np.where(u<4,zip_,np.minimum(v,6.6))
C1=gorbe(K1);t1,k1=idozit(C1,seb1);T1=TH+.16
A1=V(172,652,3.30);A2=V(352,622,3.12);A3=V(590,722,3.98);A4=V(676,700,3.80)
# hálók: (lövés, tapad, elengedi, horgony)
R1=(TH,TH+.13,T1+k1[3]-.02);R2=(T1+k1[4]+.03,T1+k1[4]+.15,T1+k1[10]);R3=(T1+k1[11]+.02,T1+k1[11]+.14,T1+k1[17])
TG=T1+t1[-1]                   # gerendára érkezik
G3=[(TG,640,763,5.12),(TG+.12,641,764,5.12),(TG+.30,648,763,5.10),(TG+.95,752,750,4.86),(TG+1.10,758,749,4.85),(TG+1.42,758,749,4.85)];g3=PC([k[0] for k in G3],np.array([V(*k[1:]) for k in G3]))
T2=TG+1.36
K2=[V(758,746,4.85),V(782,742,4.76),V(800,805,4.62),V(782,930,4.44),V(722,1005,4.28),V(664,952,4.16),V(634,850,4.06),V(604,812,3.99),V(566,838,3.95),V(520,915,3.94),V(470,1010,3.95),V(424,1105,3.97),V(392,1190,4.0),V(380,1265,4.0)]
def seb2(C_):
    y=C_[:,1];u=np.arange(len(C_))/60.;v=np.sqrt(np.clip(.95**2+2*11.5*(y-(-1.40)),.95**2,None));v=np.minimum(v,6.);kes=np.sqrt(np.clip(.8**2+2*8.2*(y-y[7*60]),.64,None));return np.where(u>6,np.interp(u,[6,7],[1,0])*v+np.interp(u,[6,7],[0,1])*kes,v)*.9
C2=gorbe(K2);t2,k2=idozit(C2,seb2)
R4=(TG+1.18,TG+1.30,T2+k2[6]);TE=T2+k2[6]      # itt alszik ki az energia
TZ=T2+t2[-1];VEGE=TZ+1.9
HAL=[(*R1,A1),(*R2,A2),(*R3,A3),(*R4,A4)]
def levego(C_,t_,t):return np.array([np.interp(t,t_,C_[:,c]) for c in range(3)])
def hely(t):
    if t<TK:return g1(t),'fold'
    if t<TL:
        u=(t-TK)/(TL-TK);a,b=pad(300,1440),pad(247,1612);p=a+(b-a)*u;p[1]-=.55*4*u*(1-u);return p,'szall'
    if t<T1:return g2(min(t,12.55)),'fold'
    if t<TG:return levego(C1,t1,t-T1),'leng'
    if t<T2:return g3(min(t,G3[-1][0])),'fold'
    return levego(C2,t2,min(t-T2,t2[-1])),('leng' if t<TE else 'zuhan')
def tolt(t):
    if t<TK-.25:return 0
    if t<TE-.62:return float(sm(TK-.25,TK+.05,t))*(1-.12*(np.sin(t*37)>.93))
    if t<TE:u=(t-TE+.62)/.62;return (1-.55*u)*(1 if np.sin(60*u*u+12*u)>-.2 else .22)
    return max(0,.45*np.exp(-(t-TE)/.05))
LEP=[]                          # lépéshangok: idő, hely, erő
def szimul():
    N=int(VEGE/DT)+2;out=[];p,_=hely(0);e=nor(np.array([-1,0,.4]));f=UP.copy();U=meret(p[2]);talp=np.array([p+U*(e*OTT[i//2,0]+np.cross(e,f)*(-1 if i%2==0 else 1)*OTT[i//2,1]*-1) for i in range(8)]);v=np.zeros((8,3));lep=[None]*8;mag=.5;elozo='fold';porg=0.;ph=np.zeros(3);pv=np.zeros(3);pe=p.copy();fold0=None;ve=np.zeros(3)
    for n in range(N):
        t=n*DT;p0,mod=hely(t);p1,_=hely(t+DT);p_1,_=hely(max(t-DT,0));vel=(p1-p_1)/(2*DT) if t>DT else (p1-p0)/DT;sp=np.linalg.norm(vel);U=meret(p0[2]);tol=tolt(t);gy=(vel-ve)/DT;ve=vel
        if mod=='fold':
            # irány
            cel=None
            if sp>.05:cel=nor(vel*[1,0,1])
            if 4.75<t<7.0:cel=nor(np.array([.95,0,.10]))
            if 8.2<t<8.42:cel=nor(np.array([.9,0,-.8]))        # visszanéz Okóra
            elif 8.42<=t<8.55:cel=nor(np.array([1,0,.25]))
            if TL<=t<10.9:cel=nor(np.array([-.45,0,-.9]))
            if 12.0<t<T1:cel=nor(np.array([.25,0,-.95]))
            if TG<t<TG+.15:cel=nor(np.array([1,0,-.3]))
            if t>TG+1.02 and t<T2:cel=nor(np.array([-.2,0,-1.]))
            fc=UP.copy()
            if 12.1<t<T1 or (TG+1.1<t<T2):fc=nor(np.array([.05,-1,.55]))          # felágaskodik, a hálót célozza
            k=1-np.exp(-DT*(16 if t>7 and t<8.2 else 9))
            if cel is not None:e=nor(e+(cel-e)*k+(1e-3 if np.dot(e,cel)<-.98 else 0)*np.array([.3,0,1]))
            f=nor(f+(fc-f)*(1-np.exp(-DT*12)));e=nor(e-f*np.dot(e,f));o=np.cross(f,e)*-1;o=np.cross(e,f)
            lop=(t<7.0);ker=t>TG and t<T2
            m=.50 if lop else .62
            if 5.72<t<6.98:m=.36                                       # dermedten lapul
            if TL<=t<TL+.25:m=.22+.4*sm(TL,TL+.25,t)
            if TG<=t<TG+.22:m=.30+.32*sm(TG+.04,TG+.22,t)
            mag+=(m-mag)*(1-np.exp(-DT*18));rz=float(sm(10.12,10.2,t)*(1-sm(10.62,10.82,t)))
            alap=p0.copy();y=p0-UP*0+f*U*mag+UP*U*(.035*np.sin(t*(11 if lop else 26))*min(sp*3,1))
            e2,f2,o2=e.copy(),f.copy(),o.copy()
            if rz>0:a=rz*.38*np.sin(t*2*np.pi*11);e2=nor(e+o*a);f2=nor(f+o*.55*rz*np.sin(t*2*np.pi*11+.8));f2=nor(f2-e2*np.dot(e2,f2));o2=np.cross(e2,f2);y=y+o*U*.10*rz*np.sin(t*2*np.pi*11)
            szel=.42 if ker else 1.
            hv=.05+.10*min(sp,1.2)                                     # előretartás
            Tl=.17 if lop else .062;kusz=.42 if lop else .55;emel=.55 if lop else .34
            mozog=[i for i in range(8) if lep[i] is not None]
            for i in range(8):
                k_,s=i//2,(-1 if i%2==0 else 1);h=alap+U*(e*OTT[k_,0]+o*s*OTT[k_,1]*szel)+vel*hv*(.6 if lop else .45)
                if ker:h=h+UP*0+np.array([0,.55*U*(szel*OTT[k_,1]-.3),0])*0
                if elozo!='fold':talp[i]=talp[i];lep[i]=(t,talp[i].copy());v[i]=0
                kez=False
                if i==1 and 4.98<t<7.0:                              # bökő láb: jobb első
                    c0=alap+U*(e*1.75+o*.18+f*1.45);er=vil(640,1500,2.24);b_=0
                    for tb in TB:b_=max(b_,float(sm(tb,tb+.09,t)*(1-sm(tb+.16,tb+.30,t))))
                    if t>TB[1]+.12:b_=b_*(t<TB[1]+.16)+0;c0=alap+U*(e*1.72+o*.15+f*1.35)      # visszarántja és a levegőben hagyja
                    c=c0*(1-b_)+er*b_;kez=True
                    if t<5.72 or t>6.93:pass
                    else:c=None
                if i in(0,1) and (12.1<t<T1 or TG+1.1<t<T2):          # hálólövő lábak
                    A=A1 if t<T1 else A4;c=y+nor(A-y)*U*(1.95 if i==1 else 1.5)+o*(.22*s*U);kez=True
                if kez:
                    lep[i]=None
                    if c is not None:talp[i]+=(c-talp[i])*(1-np.exp(-DT*34))
                    continue
                if lep[i] is not None:
                    t0,a=lep[i];u=(t-t0)/Tl
                    if u>=1:talp[i]=h;lep[i]=None;LEP.append((t,h.copy(),.35 if lop else .7))
                    else:q=u*u*(3-2*u);talp[i]=a+(h-a)*q+f*U*emel*4*u*(1-u)*(1 if rz==0 else .3)
                else:
                    csop=(k_+(i%2))%2;tav=np.linalg.norm(talp[i]-h)/U
                    if tav>kusz and not(5.72<t<6.95) and (all((m//2+m%2)%2==csop for m in mozog) and len(mozog)<4 or tav>1.15):lep[i]=(t,talp[i].copy());mozog.append(i)
            test,ee,ff,oo=y,e2,f2,o2
        else:
            # levegő: a kötél felé néz, menetirányba dől; a holtponton megpördül
            if elozo=='fold':lep=[None]*8;fold0=t
            A=None
            for(a,b,c_,H_) in HAL:
                if a<=t<c_+.0:A=(a,b,c_,H_)
            if A is not None:ax_,ay_=kep(A[3]);A=(*A[:3],vil(ax_,ay_,p0[2]))      # a képen látszó kötélirány számít
            d=nor(vel) if sp>1e-3 else e;old=nor(np.cross(d,UP)+1e-6)
            if mod=='szall':w=-15.;spin=w*(t-TK);e0=nor(np.array([-.3,0,-1.]));f0=UP
            elif mod=='zuhan':spin=-7.2*(t-TE)-2.;e0=nor(np.array([-1.,0,.2]));f0=UP
            else:spin=0
            if mod in('szall','zuhan'):
                ce=e0*np.cos(spin)+f0*np.sin(spin);cf=-e0*np.sin(spin)+f0*np.cos(spin);kk=1-np.exp(-DT*30)
            else:
                if A is not None and t>=A[1]-.03:
                    r_=nor(A[3]-p0);ce=nor(r_*.80+d*.62);cf=nor(d*-.55+r_*.6);kk=1-np.exp(-DT*15)
                else:                                                   # szabad repülés: szaltó a holtponton
                    i1=[(R1[2],R2[1]),(R2[2],R3[1]),(R3[2],TG)];ce=d;cf=UP;kk=1-np.exp(-DT*20)
                    for a,b in i1[:2]:
                        if a<=t<b:u=(t-a)/(b-a);sp_=2*np.pi*sm(0,1,u);h_=nor(d*[1,0,1]+1e-6);ce=h_*np.cos(sp_+.9*(1-u))+UP*np.sin(sp_+.9*(1-u));cf=-h_*np.sin(sp_+.9*(1-u))+UP*np.cos(sp_+.9*(1-u));kk=1-np.exp(-DT*45)
                    if i1[2][0]<=t<i1[2][1]:ce=nor(np.array([.8,-.1,.2]));cf=UP;kk=1-np.exp(-DT*16)
            e=nor(e+(ce-e)*kk);f=nor(f+(cf-f)*kk);f=nor(f-e*np.dot(e,f));o=np.cross(e,f);test=p0+f*U*.3;mag=.4
            for i in range(8):
                k_,s=i//2,(-1 if i%2==0 else 1);a=np.array([OTT[k_,0],s*OTT[k_,1],-.55])
                if mod=='szall':a=a*[.80,.95,-.4]+[0,0,.35*np.sin(t*40+i)]
                elif mod=='zuhan':a=a*[.62,.62,.2]+[.25*np.sin(t*31+i*2),.2*np.sin(t*27+i),.4*np.sin(t*35+i*1.3)];a=a*(1-.35*sm(TE+.1,TE+.45,t))
                elif A is not None and t>=A[1]-.02:
                    st=float(np.clip(sp/3.8,0,1))
                    if k_==0:a=None;r_=nor(A[3]-p0);c=test+r_*U*(2.05 if s>0 else 1.55)+o*s*U*.05
                    elif k_==1:a=np.array([.75-.5*st,s*1.15,-.95])
                    elif k_==2:a=np.array([-1.0-.6*st,s*(1.15-.4*st),-.65])
                    else:a=np.array([-1.75-.55*st,s*(.85-.45*st),-.35+.15*np.sin(t*9+s)])
                elif A is not None:                                    # lövés
                    a=a*[.75,.8,.9]
                    if i==1:a=None;c=test+nor(A[3]-test)*U*2.2
                else:a=a*[.55,.62,.75]                                # összehúzódik szaltóhoz
                if mod=='leng' and TG-.22<t<TG:a=np.array([OTT[k_,0]*.9,s*OTT[k_,1]*.6,-1.0]) 
                if a is not None:c=test+U*(e*a[0]+o*a[1]+f*a[2])
                w=30.;v[i]+=(w*w*(c-talp[i])+2*.72*w*(vel-v[i]))*DT;talp[i]=talp[i]+v[i]*DT
                l=np.linalg.norm(talp[i]-test);mx=U*2.95
                if l>mx:talp[i]=test+(talp[i]-test)/l*mx
            ee,ff,oo=e,f,o
        # a potroh lomhán követi a testet
        g_=np.clip(gy*.0,-1,1);cp=np.array([0,0,0.]);loc=np.array([np.dot(vel,ee),np.dot(vel,oo),np.dot(vel,ff)]);cp=np.array([0,-np.clip(loc[1]*.10,-.25,.25),-np.clip(loc[2]*.10,-.22,.22)])
        pv+=(260*(cp-ph)-2*.45*16*pv)*DT;ph=ph+pv*DT
        out.append(dict(p=test.copy(),e=ee.copy(),f=ff.copy(),o=oo.copy(),U=U,talp=talp.copy(),tol=tol,pot=ph.copy(),t=t,mod=mod,vel=vel.copy()));elozo=mod
    return out
POZ=szimul()
if __name__=='__main__':
    print('háló',[tuple(np.round(h[:3],2)) for h in HAL]);print('gerenda',round(TG,2),'újra lendül',round(T2,2),'kialszik',round(TE,2),'zörej',round(TZ,2),'vége',round(VEGE,2));print('kulcsidők',np.round(T1+k1,2))
    import cv2
    BG=(cv2.imread('/home/claude/r_oko-lang/okomov/klipek/oko/alvo-4.jpg')[...,::-1].astype('f4')/255)**2.2
    im=BG.copy();Fe=np.array([[-.75,-.25,-.35,1.5,.62,.22],[.62,-.62,.45,.55,.85,1.9],[.1,-.9,-.5,.35,.3,.32]]);Fe[:,:3]=nor(Fe[:,:3])
    for i in list(range(int(T1/DT),int(TZ/DT),11)):
        r=rajzol(testek(POZ[i]),Fe,[.10,.075,.085],3)
        if r:c,a,(x0,y0)=r;h,w=a.shape;im[y0:y0+h,x0:x0+w]=im[y0:y0+h,x0:x0+w]*(1-a[...,None])+c
    cv2.imwrite('t.jpg',((np.clip(im,0,1)**(1/2.2))*255).astype('u1')[560:1300,40:900,::-1])
    L=[]
    for t in(.9,2.6,4.5,5.1,5.3,6.3,7.3,8.35,9.7,10.4,11.6,12.3):
        P=POZ[int(t/DT)];im=BG.copy();r=rajzol(testek(P),Fe,[.10,.075,.085]);x,y=kep(P['p'])
        if r:c,a,(x0,y0)=r;h,w=a.shape;im[y0:y0+h,x0:x0+w]=im[y0:y0+h,x0:x0+w]*(1-a[...,None])+c
        x=int(np.clip(x,130,900));y=int(y);L.append(cv2.resize((np.clip(im[y-100:y+100,x-125:x+125],0,1)**(1/2.2)*255).astype('u1')[...,::-1],(500,400)))
    cv2.imwrite('t2.jpg',np.vstack([np.hstack(L[j:j+4]) for j in(0,4,8)]))
