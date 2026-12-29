"""Poko feltöltődése és kialvása: fény, kisülések, lökéshullám, fénycsóva. A kész kockára kerül rá (lineárisan hozzáadva)."""
import numpy as np,cv2
from film import *
TR=TE-.06                                   # itt robban ki belőle az energia
SZIK=((TR+.27,.95),(TR+.43,.55),(TR+.56,.28))   # utolsó, egyre gyengébb fellobbanások zuhanás közben
def ero(t):
    if t<TK-.02 or t>TR+.85:return 0.
    if t>=TR:
        d=t-TR;return float(5.5*np.exp(-d/.075)+sum(g*np.exp(-(t-a)/.045)*(t>=a) for a,g in SZIK))
    e=1.+.16*np.sin(2*np.pi*2.6*t)+.07*np.sin(t*57)
    e+=1.5*np.exp(-max(t-TK,0)/.13)*(t>=TK)+2.3*np.exp(-max(t-TL,0)/.16)*(t>=TL)
    if 10.10<t<10.85:e+=.75*(.5+.5*np.sin(2*np.pi*11*t))*np.sin(np.pi*(t-10.10)/.75)**.5
    for a,b,c,A in HAL:e+=.9*np.exp(-max(t-a,0)/.10)*(t>=a)
    if t>17.55:                                 # gyülemlik: egyre gyorsabban lüktet, egyre erősebb
        u=(t-17.55)/(TR-17.55);e=e*(1-.3*u)+2.3*u**2.2*(.55+.45*np.sin(2*np.pi*(4*u+9*u*u)))
    return float(max(e,0))
def villam(a,b,r,sz,n=5,k=.22):
    P=[np.array(a,float),np.array(b,float)];L=np.hypot(*(P[1]-P[0]))
    for j in range(n):
        Q=[P[0]]
        for u,v in zip(P[:-1],P[1:]):m=(u+v)/2+r.normal(size=2)*L*k*.5**j;Q+=[m,v]
        P=Q
    return [[*u,*v,sz,.62,.86,1.,.62,.86,1.,0.] for u,v in zip(P[:-1],P[1:])]
def fold_kep(p,dx,dz):q=np.array([p[0]+dx,1.,max(p[2]+dz,1.8)]);return kep(q)
def energia(im,t,tolt_=None):
    """im: 1080x1920 BGR 0..255"""
    q=ero(t);tol_be=0
    if tolt_ is not None:tol_be=tolt_
    elif 9.0<t<TK:tol_be=((t-9.0)/.5)**2*(.6+.4*np.sin(2*np.pi*(14*(t-9)+10*(t-9)**2)))        # a lepel alatt gyűlik
    fust=TR+.55<t<TR+1.4
    if q<=.01 and tol_be<=0 and not fust:return im
    L=(np.clip(im[...,::-1],0,255)/255)**2.2;L=L.astype('f4');add=np.zeros((H,W,3),'f4');alb=np.clip(L/(cv2.GaussianBlur(L,(0,0),60)*1.2+.035),0,2.2)*np.float32([.20,.21,.26])+L*.5
    P=POZ[min(int(t/DT),len(POZ)-1)];x,y=kep(P['p']);meret_=P['U']*F/P['p'][2];rnd=np.random.default_rng(int(t*24)//2*7+3);elol=P['p'][2]<3.6 or t<12;tak=1-(0 if elol else 1)*LM
    if tol_be>0:
        g=np.exp(-(((X-275)/150)**2+((Y-1480)/46)**2))*(1-.9*LM)*(1-OKM_);add+=alb*(g*tol_be*3.2)[...,None]*np.float32([.12,.45,1.4]);g=np.exp(-(((X-285)/95)**2+((Y-1395)/120)**2))*LM;add+=(L*2.2+.012)*(g*tol_be*2.0)[...,None]*np.float32([.25,.55,1.6])
    if q>.01:
        padlo=P['mod']!='leng' and t<T1 or t<TL+.05
        # környezet: a fa, a gerendák megvilágítása, vele lélegzik és hunyorog
        R0=meret_*(4.6 if padlo else 5.6);g=np.exp(-((X-x)**2+(Y-y)**2)/(2*R0*R0));add+=alb*(g*q*(1.5 if padlo else 2.3))[...,None]*np.float32([.10,.42,1.45])*(1-.45*LM[...,None])*(1-.6*OKM_[...,None])
        g=np.exp(-((X-x)**2+(Y-y)**2)/(2*(meret_*1.5)**2));add+=(g*q*.17)[...,None]*np.float32([.12,.46,1.3])*tak[...,None];g=np.exp(-((X-x)**2+(Y-y)**2)/(2*(meret_*4)**2));add+=(g*q*.045)[...,None]*np.float32([.08,.36,1.2])*tak[...,None]
        # a test csíkjai és a kereszt felizzanak
        G=testek(dict(P,tol=1.));r=rajzol(G,np.zeros((1,6),'f4'),[0,0,0],2)
        if r is not None:c,a,(x0,y0)=r;hh,w=a.shape;add[y0:y0+hh,x0:x0+w]+=c*min(q,2.6)*1.15*tak[y0:y0+hh,x0:x0+w,None]
        S=[]
        # kisülések: a lábak közt, a padlóra, a gerendára
        lab_=np.stack(kep(P['talp']),1);b=np.array([x,y]);db=0 if q<.15 else 1+int(rnd.poisson(.8*q))+(3 if TL<=t<TL+.3 else 0)+(1 if 10.1<t<10.85 else 0)
        for _ in range(min(db,6)):
            i,j=rnd.integers(8,size=2);S+=villam(lab_[i],lab_[j] if rnd.random()<.5 else b+rnd.normal(size=2)*meret_*.6,rnd,.5,4,.30)
        if padlo:
            for _ in range(int(rnd.poisson(.7*q)*(q>.15))+(3 if TL<=t<TL+.3 else 0)):
                th=rnd.uniform(0,6.28);R_a=rnd.uniform(.14,.34)*(1.5 if t<TL+.3 else 1);S+=villam(lab_[rnd.integers(8)],fold_kep(P['p'],np.cos(th)*R_a,np.sin(th)*R_a),rnd,.62,5,.24)
        elif q>.15 and rnd.random()<.30*q:th=rnd.uniform(0,6.28);S+=villam(b,b+np.array([np.cos(th),np.sin(th)])*meret_*rnd.uniform(3,5.5),rnd,.6,5,.24)
        # fénycsóva a lendülésnél
        if P['mod']=='leng':
            N=22;ts=np.linspace(t-.34,t,N);pp=[POZ[int(max(v,T1)/DT)]['p'] if t<TG+.05 else POZ[int(max(v,T2)/DT)]['p'] for v in ts];pp=np.array([kep(p) for p in pp])
            for n in range(N-1):
                k=((n+1)/N)**2*q*.42;S.append([*pp[n],*pp[n+1],1.2+meret_*.16*(n/N),.10*k,.42*k,1.1*k,.10*k,.42*k,1.1*k,0.])
        # energianyalábok: a lepel alól utánanyúlnak, megfeszülnek, elszakadnak
        d=t-TK
        if 0<=d<TL-TK+.42:
            el=1 if d<TL-TK+.16 else max(0,1-(d-(TL-TK+.16))/.26)       # szakadás után visszahúzódnak
            for n in range(4):
                a=np.array([238+22*n,1449+2*n-6*abs(n-1.5)],float);c=b+np.array([(n-1.5)*meret_*.35,0]);c=a+(c-a)*el;m=(a+c)/2+np.array([(n-1.5)*46*np.sin(d*17+n*1.9),-70*np.sin(min(d/.43,1)*np.pi)*(.5+.25*n)+18*np.sin(d*31+n)])
                u=np.linspace(0,1,15)[:,None];Q=(1-u)**2*a+2*u*(1-u)*m+u*u*c+np.c_[np.sin(u*19+t*47+n)*5,np.cos(u*23+t*53+n*2)*4]*np.sin(np.pi*u)
                for z in range(14):k_=(.55+.45*np.sin(u[z,0]*14-t*60+n))*(.95 if n in(1,2) else .6);S.append([*Q[z],*Q[z+1],3.6*(1-.6*u[z,0]),.20*k_,.62*k_,1.25*k_,.20*k_,.62*k_,1.25*k_,0.])
        # a robbanás: sugárirányú kisülések
        d=t-TR
        if 0<=d<.16:
            for n in range(11):th=n*2*np.pi/11+rnd.uniform(-.25,.25);S+=villam(b,b+np.array([np.cos(th),np.sin(th)])*meret_*rnd.uniform(4,8.5)*(.6+d/.16*.6),rnd,.75*(1-d/.22),5,.22)
        if S:
            sz=np.zeros((H,W,3),'f4');A=np.ascontiguousarray(np.array(S),'f4');R_.vonal(sz,W,H,A,len(A),NO);sz*=tak[...,None];add+=sz*1.15+cv2.GaussianBlur(sz,(0,0),3)*.55*np.float32([.35,.75,1.2])+cv2.GaussianBlur(sz,(0,0),14)*.7*np.float32([.2,.6,1.3])
        # lökéshullám földet éréskor
        d=t-TL
        if 0<=d<.55:
            cx,cy=kep(np.array([P['p'][0],1.,P['p'][2]]));rr=60+900*d**.8;e=np.hypot((X-cx),(Y-cy)*2.7);w_=16+70*d;g=np.exp(-((e-rr)/w_)**2)*(Y>1420)*(1-LM)*(1-OKM_)*(1-d/.55)**1.4;add+=(alb*3.4+.02)*g[...,None]*np.float32([.18,.60,1.6])
    d=t-TR
    if 0<=d<.5:                                          # gömbhullám és villanás a padláson
        bx,by=kep(POZ[int(TR/DT)]['p']);e=np.hypot(X-bx,Y-by);rr=30+1150*d**.75;w_=9+60*d;g=np.exp(-((e-rr)/w_)**2)*(1-d/.5)**1.6;add+=(alb*2.2+.05)*g[...,None]*np.float32([.22,.62,1.5]);g=np.exp(-(e/420)**2)*np.exp(-d/.10);add+=(alb*4.5+.03)*g[...,None]*np.float32([.25,.62,1.5])*(1-.5*OKM_[...,None]);add+=(np.exp(-(e/46)**2)*np.exp(-d/.05)*2.2)[...,None]*np.float32([.6,.85,1.1])
    if fust:                                             # utolsó füstpamacs
        d=t-TR-.55;fx,fy=kep(POZ[int(min(t,TZ-.15)/DT)]['p']);fy-=30*d;g=sum(np.exp(-(((X-fx-ox*(1+d)-14*np.sin(3*d+ox))/(13+44*d))**2+((Y-fy+oy+95*d)/(12+52*d))**2)) for ox,oy in((-7,0),(6,11),(1,22)));add+=(g*.026*min(d/.06,1)*(1-d)**1.3)[...,None]*np.float32([.62,.72,.95])
    o=L+add;o=np.where(o>.72,.72+.28*(1-np.exp(-(o-.72)/.55)),o);return ((np.clip(o,0,1)**(1/2.2))*255)[...,::-1]
_m=np.zeros((H,W),'u1');cv2.fillPoly(_m,[np.array([(560,1556),(470,1602),(398,1645),(396,1675),(425,1700),(640,1755),(880,1812),(930,1795),(1010,1660),(1078,1560),(1075,1530),(1000,1505),(860,1480)],'i4')],255);cv2.circle(_m,(722,1494),134,255,-1);OKM_=cv2.GaussianBlur(_m,(0,0),2.5).astype('f4')/255
