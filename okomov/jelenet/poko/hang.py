"""Poko-próba hangja: apró lépések, bökés, zizegés, háló, suhanás, leállás, halk zörej, helykitöltő horkolás. Mind számolt."""
import numpy as np,wave
from scipy.signal import butter,sosfilt,fftconvolve
from mozgas import *
SR=48000;n=int(VEGE*SR);o=np.zeros((n,2));R=np.random.default_rng(5)
def bp(x,a,b,k=2):return sosfilt(butter(k,[a,b],'band',fs=SR,output='sos'),x)
def lp(x,a,k=2):return sosfilt(butter(k,a,'low',fs=SR,output='sos'),x)
def tesz(x,t,g,p=0.):
    i=int(t*SR);i=max(i,0);m=min(len(x),n-i)
    if m>0:o[i:i+m]+=np.c_[x[:m]*np.cos((p+1)*np.pi/4),x[:m]*np.sin((p+1)*np.pi/4)]*g*1.4
T=lambda d:np.arange(int(d*SR))/SR
bal=lambda P:float(np.clip((kep(P)[0]-540)/540,-1,1))*.8
def hely_(t):return POZ[min(int(t/DT),len(POZ)-1)]['p']
# lépések: pici kopogás fán, a matracon tompa
for t,h,g in LEP:
    if 9.02<t<TK:continue
    puha=4.3<t<7.35;x=T(.03);f=R.uniform(1700,3300)*(.35 if puha else 1);s=np.sin(2*np.pi*f*x)*np.exp(-x*(230 if not puha else 160))+.7*bp(R.normal(size=len(x)),1500,7000)*np.exp(-x*420)*(0.25 if puha else 1);tesz(s,t,.050*g*R.uniform(.6,1.2)*(3.3/max(h[2],2.2))**.7*(.8 if t>TG else 1),bal(h))
for t in TB:x=T(.13);tesz(np.sin(2*np.pi*(150+90*np.exp(-x*40))*x)*np.exp(-x*34)+.15*np.sin(2*np.pi*620*x)*np.exp(-x*60),t+.08,.20,.1)
# Oko: horkolás (helykitöltő)
def horkol(t0,k=1.):
    x=T(1.15);e=np.sin(np.pi*np.clip(x/1.15,0,1))**1.3;z=bp(R.normal(size=len(x)),180,900);am=(.5+.5*np.sin(2*np.pi*(27+5*x)*x))**2.5;tesz((z*am*1.7+.25*np.sin(2*np.pi*88*x)*am)*e,t0,.10*k,.28);x=T(1.0);e=np.sin(np.pi*x/1.0)**1.5;tesz(bp(R.normal(size=len(x)),700,2600)*e,t0+1.3,.022*k,.28)
for t in(.15,2.75,7.7,10.9,14.1,17.0):horkol(t,.9 if t<9 or t>TZ else .62)
x=T(.42);tesz(np.sin(2*np.pi*np.cumsum(210+60*np.sin(np.pi*x/.42))/SR)*np.sin(np.pi*x/.42)**1.2*(1+.5*np.sin(2*np.pi*26*x)),5.66,.10,.28)          # „hm”
x=T(.6);tesz(bp(R.normal(size=len(x)),250,1500)*np.sin(np.pi*x/.6)**2,5.6,.05,.25)
# lepel: suhogás, lökés
for t,d,g in((8.68,.4,.10),(TK-.05,.75,.42)):x=T(d);tesz(bp(R.normal(size=len(x)),200,2400)*np.sin(np.pi*np.clip(x/d,0,1))**1.4*(1+.4*np.sin(2*np.pi*13*x)),t,g,-.35)
x=T(.7);tesz(np.sin(2*np.pi*np.cumsum(62+95*np.exp(-x*13))/SR)*np.exp(-x*6.5),TK-.02,.55,-.3);tesz(bp(R.normal(size=len(x)),2500,9000)*np.exp(-x*18)*(R.random(len(x))>.6),TK-.02,.22,-.3)
# elektromos zizegés: a töltéssel él, a végén leül
tt=np.arange(n)/SR;ti=np.array([P['t'] for P in POZ]);tol_=np.interp(tt,ti,[P['tol'] for P in POZ]);seb=np.interp(tt,ti,[np.linalg.norm(P['vel']) for P in POZ]);pan=np.interp(tt,ti,[bal(P['p']) for P in POZ])
from energia import ero,TR,SZIK
qs=np.interp(tt,np.arange(0,VEGE,1/240),[ero(v) for v in np.arange(0,VEGE,1/240)]);qk=np.clip(qs,0,2.4)
def pa(z,g):
    global o
    z=z*g;o=o+np.c_[z*np.cos((pan+1)*np.pi/4),z*np.sin((pan+1)*np.pi/4)]*1.4
# búgás: a töltéssel együtt él, lendüléskor feljebb megy, a végén leereszkedik és akadozik
le_=np.interp(tt,[0,17.55,TR,TR+.01,TR+.7],[1,1,1.9,.8,.25]);fz=100*le_*(1+.07*np.minimum(seb,5)+.10*np.clip(qs-1,0,1.5));ph=2*np.pi*np.cumsum(fz)/SR
z=sum(np.sin(ph*k+k)/k**.8 for k in(1,2,3,4,5,7,9,12))*.42;z=np.tanh(z*1.6)*(1+.30*np.sin(2*np.pi*7.3*tt));pa(lp(z,5200),qk*(.052+.010*np.minimum(seb,5)));pa(np.sin(ph*12.03)*.5+np.sin(ph*17.9)*.3,qk*.010)
def zap(t,g,p,d=.10):
    x=T(d);s_=bp(R.normal(size=len(x)),1400,9500)*(R.random(len(x)//96+1)[np.arange(len(x))//96]>.45)*np.exp(-x*(4.2/d))+.45*np.sin(2*np.pi*np.cumsum(2600*np.exp(-x*22)+180)/SR)*np.exp(-x*(5/d));s_[:24]*=np.linspace(0,1,24);tesz(s_,t,g,p)
def ut(t,g,p,f0=48,d=.55):x=T(d);tesz(np.sin(2*np.pi*np.cumsum(f0+90*np.exp(-x*24))/SR)*np.exp(-x*(4.6/d)),t,g,p)
bo=lambda t:bal(hely_(t))
zap(TK,.38,-.4,.28);ut(TL,.62,bo(TL));zap(TL,.42,bo(TL),.34);zap(TL+.09,.24,bo(TL),.2)
t=TK+.15
while t<TR:                                              # sercegő kisülések
    q=ero(t);sur=(16 if 10.1<t<10.85 else 5.5)*min(q,1.6)+.4;t+=R.exponential(1/sur)
    if ero(t)>.15 and t<TR:zap(t,R.uniform(.05,.15)*min(ero(t),1.8),bo(t),R.uniform(.03,.11))
for a,_,_,_ in HAL:zap(a,.16,bo(a),.12)
# gyülemlés, robbanás, aztán leereszkedő hang akadozva, pukk, csend
x=T(TR-17.55);u=x/x[-1];f=150*(7.5**u);y=np.tanh(1.7*np.sin(2*np.pi*np.cumsum(f)/SR)+.8*np.sin(4*np.pi*np.cumsum(f*1.005)/SR))*u**1.7*(.55+.45*np.sin(2*np.pi*(4*u+9*u*u)));tesz(lp(y,6500),17.55,.24,bo(18.1))
zap(TR,.40,bo(TR),.42);zap(TR+.03,.24,bo(TR),.25);ut(TR,.55,bo(TR)*.5,42,.85);x=T(.9);tesz(bp(R.normal(size=len(x)),90,1500)*np.exp(-x*6)*np.minimum(x/.004,1),TR,.26,bo(TR)*.5)
x=T(.80);u=x/.80;f=620*(.06**u);y=np.tanh(1.5*np.sin(2*np.pi*np.cumsum(f)/SR)+.7*np.sin(3*np.pi*np.cumsum(f)/SR));ak=np.interp(TR+.05+x,tt,np.clip(qs,0,1))**.6;tesz(lp(y,4200)*(.35+.65*ak)*(1-u)**.6,TR+.05,.26,bo(TE))
for a,g in SZIK:zap(a,.26*g,bo(a),.07)
x=T(.5);tesz(bp(R.normal(size=len(x)),500,3200)*np.exp(-x*8)*np.minimum(x/.02,1),TR+.62,.06,bo(TE))
# rázkódás
x=T(.68);tesz(bp(R.normal(size=len(x)),1200,6000)*(.5+.5*np.sin(2*np.pi*22*x))**2*np.sin(np.pi*x/.68),10.12,.15,-.45)
# hálólövés: „thwip” és tapadás; suhanás a sebességgel
for a,b,c,A in HAL:
    x=T(.17);f=900+3800*(x/.17)**.6;s=bp(R.normal(size=len(x)),1200,9000)*np.exp(-((x-.05)/.035)**2)*1.5+.35*np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-x*22);tesz(s,a-.02,.26,bal(A));x=T(.09);tesz(np.sin(2*np.pi*340*x)*np.exp(-x*70)+bp(R.normal(size=len(x)),900,4000)*np.exp(-x*90),b,.13,bal(A));x=T(.3);tesz(np.sin(2*np.pi*np.cumsum(180+260*x)/SR)*np.exp(-x*12)*(1+.4*np.sin(2*np.pi*90*x)),b+.02,.045,bal(A))
le=((tt>T1)&(tt<TG)|(tt>T2)&(tt<TZ)).astype(float);le=np.convolve(le[::480],np.ones(9)/9,'same');le=np.interp(tt,np.arange(len(le))*.01,le);w=R.normal(size=n);sv=np.clip(seb/5,0,1.2);w=(bp(w,250,900)*(1-np.clip(sv,0,1))+bp(w,700,3200)*np.clip(sv,0,1))*sv**2*le*.24;o+=np.c_[w*np.cos((pan+1)*np.pi/4),w*np.sin((pan+1)*np.pi/4)]*1.4
x=T(.08);tesz(np.sin(2*np.pi*240*x)*np.exp(-x*60),TG,.16,.2)
# halk zörej Ene mögött: doboz, bádog, guruló apróság
def fa(f,d,g,t):x=T(d);tesz(sum(np.sin(2*np.pi*f*k*x+k)*np.exp(-x*(26+14*i))/(i+1) for i,k in enumerate((1,2.32,3.87,5.1)))+bp(R.normal(size=len(x)),400,3000)*np.exp(-x*60)*.6,t,g,-.25)
def badog(f,g,t):x=T(.5);tesz(sum(np.sin(2*np.pi*f*k*x)*np.exp(-x*(9+5*i))*a for i,(k,a) in enumerate(((1,.7),(2.76,.5),(5.4,.3),(8.9,.15)))),t,g,-.2)
fa(170,.35,.40,TZ);badog(640,.085,TZ+.07);fa(260,.22,.20,TZ+.17);badog(910,.05,TZ+.27);fa(330,.18,.11,TZ+.36)
for k in range(9):badog(1500+60*k,.020*(1-k/10),TZ+.52+.085*k+.012*k*k*.5)
# apró cserepek koppanásai
from film import TOR
for i,(m,_,_,_,ho) in enumerate(TOR):
    for t,x_,v_ in ho[:3]:
        x=T(.16);f=R.uniform(2300,5200)*(.022/m)**.5;tesz((np.sin(2*np.pi*f*x)+.6*np.sin(2*np.pi*f*1.63*x))*np.exp(-x*55)+bp(R.normal(size=len(x)),2000,8000)*np.exp(-x*300)*.5,t,.022*min(v_,2.5)/2.5,float(np.clip((kep(x_)[0]-540)/540,-1,1))*.8)
# csendes padlás
h=lp(R.normal(size=(n)),240)*.012;o+=np.c_[h,np.roll(h,900)]
ir=R.normal(size=(int(.7*SR),2))*np.exp(-np.arange(int(.7*SR))/SR*9)[:,None];ir=np.c_[lp(ir[:,0],3800),lp(ir[:,1],3800)];ir/=np.sqrt((ir**2).sum(0));wv=np.c_[fftconvolve(o[:,0],ir[:,0])[:n],fftconvolve(o[:,1],ir[:,1])[:n]];o=o+wv*.20
o*=np.minimum(1,(n-np.arange(n))/(.4*SR))[:,None];o=np.tanh(o*1.25);o*=.80/np.abs(o).max()
with wave.open('hang.wav','wb') as f:f.setnchannels(2);f.setsampwidth(2);f.setframerate(SR);f.writeframes((o*32767).astype('i2').tobytes())

# a feltöltődés hangja külön (a lepel alatti, megnyújtott részhez): 1,40 mp
d_=1.40;x=np.arange(int(d_*SR))/SR;u=x/d_;f=62*(13**(u**1.15));fa_=2*np.pi*np.cumsum(f)/SR;lu=.62+.38*np.sin(2*np.pi*(3.5*x+4.2*x*x));y=np.tanh(1.9*np.sin(fa_)+.9*np.sin(2.01*fa_)+.5*np.sin(3.02*fa_))*lu*(.10+.90*u**1.6);y=lp(y,3200)*.75+bp(y,900,6000)*.35*u;y+=np.sin(2*np.pi*np.cumsum(f*7.03)/SR)*.10*u**2;rr=np.zeros(len(x))
for t in np.sort(1.4*R.random(46)**.55):
    if t<1.33:m=T(R.uniform(.02,.07));i=int(t*SR);z=bp(R.normal(size=len(m)),1500,8000)*np.exp(-m*70);k=min(len(z),len(rr)-i);rr[i:i+k]+=z[:k]*R.uniform(.2,.8)*(t/1.4)
y=(y*.30+rr*.35)*np.minimum(1,x/.05)*np.minimum(1,(d_-x)/.01);y=np.c_[y*1.15,y*.8]
with wave.open('tolt.wav','wb') as f:f.setnchannels(2);f.setsampwidth(2);f.setframerate(SR);f.writeframes((np.clip(y,-1,1)*32767).astype('i2').tobytes())
