"""Terepasztal vonat: számolt hang a pályához (ugyanaz az út-idő, mint vonat.js)."""
import numpy as np,wave
from scipy.signal import butter,sosfilt,fftconvolve
SR=48000;D=24.;N=int(SR*D);t=np.arange(N)/SR;R=np.random.default_rng(5);L=np.zeros((N+SR*3,2));AL=np.zeros_like(L)   # AL: ami az alagútban visszhangzik
bp=lambda x,a,b,o=2:sosfilt(butter(o,[a,b],'band',fs=SR,output='sos'),x);lp=lambda x,f,o=2:sosfilt(butter(o,f,'low',fs=SR,output='sos'),x);hp=lambda x,f:sosfilt(butter(2,f,'high',fs=SR,output='sos'),x)
def ut(u):u=np.asarray(u,float);return np.where(u<3,4.5*u+(17-4.5)/6*u*u,13.5+18.75+17*(u-3))
U=np.linspace(0,26,26001);SU=ut(U);mikor=lambda s:float(np.interp(s,SU,U));T=lambda d:np.arange(int(d*SR))/SR
def tesz(x,k,g,p=0.,cel=None):
    i=int(k*SR)
    if i<0 or i>=N:return
    c=L if cel is None else cel;m=min(len(x),len(c)-i);p=np.clip(p,-1,1);c[i:i+m]+=np.c_[x[:m]*np.cos((p+1)*np.pi/4),x[:m]*np.sin((p+1)*np.pi/4)]*g*1.41
ss=lambda a,b,x:(lambda q:q*q*(3-2*q))(np.clip((x-a)/(b-a),0,1))
s=ut(t);v=np.gradient(s,1/SR);tun=ss(166,171,s)*(1-ss(187,193,s))+ss(372,377,s)
# 1. pöfögés
ph=s/3.3;k0=0
for n in range(1,int(ph[-1])+1):
    u=float(np.interp(n,ph,t));vv=float(np.interp(u,t,v));d=.30*(8/(vv+4))**.6;x=T(.34);z=bp(R.normal(size=len(x)),180,1500+900*(n%4==0))*np.exp(-x/ (d*.33))*np.minimum(1,x/.006);z+=.7*lp(R.normal(size=len(x)),220)*np.exp(-x/.06)*2.2
    tesz(z,u,(.42 if n%4==0 else .30)*(1.25-.45*min(vv/17,1)),R.uniform(-.06,.06));tesz(z,u,.22,0,AL)
# 2. sínkattogás: illesztések, tengelyek
def katt(g=1,f=1.):
    x=T(.09);return g*(np.sin(2*np.pi*165*f*x)*np.exp(-x*60)+.55*np.sin(2*np.pi*870*f*x)*np.exp(-x*110)+.35*np.sin(2*np.pi*2300*f*x)*np.exp(-x*190)+.5*bp(R.normal(size=len(x)),900,5200)*np.exp(-x*170))
for j in np.arange(6,392,11.):
    for a,g in((0,1),(1.9,.8),(5.2,.9),(7.0,.75)):
        z=katt(g,R.uniform(.95,1.05));u=mikor(j+a);tesz(z,u,.24,R.uniform(-.1,.1));tesz(z,u,.16,0,AL)
for j in(40,43,47,59,61,64,69,74,78,83,90,97,186,262,269,301,309,316,322):      # váltók
    for a in(0,1.3,2.1):tesz(katt(R.uniform(.7,1.1),R.uniform(1.1,1.5)),mikor(j+a+R.uniform(-.3,.3)),.26,R.uniform(-.45,.45))
g_=lp(R.normal(size=N),260)*1.6+bp(R.normal(size=N),260,900)*.35;g_*=(v/17)**1.3*.085;L[:N]+=np.c_[g_,np.roll(g_,331)];AL[:N]+=np.c_[g_,g_]*.7      # gördülés
sz=hp(R.normal(size=N),2600)*.010*(1+.4*np.sin(2*np.pi*.7*t));L[:N]+=np.c_[sz,np.roll(sz,777)]                                               # gőz
def futty(d,f=(698,880,1047),hang=1.):
    x=T(d);e=np.minimum(1,x/.05)*np.minimum(1,(d-x)/.12);b=1+.012*np.minimum(1,x/.12)-.012+.004*np.sin(2*np.pi*6*x);z=sum(np.sin(2*np.pi*np.cumsum(q*hang*b)/SR+i)+.28*np.sin(4*np.pi*np.cumsum(q*hang*b)/SR) for i,q in enumerate(f))/3
    return (z+.35*bp(R.normal(size=len(x)),1500,5000))*e
z=futty(.30);tesz(z,.35,.20);z=futty(.75);tesz(z,.80,.22);z=futty(.55);tesz(z,10.15,.17);tesz(z,10.15,.22,0,AL);z=futty(.5);tesz(z,22.1,.16);tesz(z,22.1,.22,0,AL)
# 3. szembejövő gyors: Doppler, közeledik, balra elsuhan
eh=float(ut(9.0));fr=eh+19*(9.0-t);x=T(24.)
def elhalad(d0,hossz,o):   # hangerő és oldal egy vonatra
    a=np.clip(-(d0),0,None)+np.clip(d0-0,0,None);return a
elol=fr-s;hatul=fr+60-s;tav=np.where(elol>0,elol,np.where(hatul>0,0,-hatul));g=1/(1+(np.abs(tav)/9)**1.5);g*=ss(7.2,7.7,t);pan=np.clip(-.75*(1-np.clip(tav/60,0,1)),-1,0)*np.where(elol>0,1,1)
zz=lp(R.normal(size=N),420)*2.0+bp(R.normal(size=N),420,2600)*.9
for q in range(3):zz=zz
m=.55+.45*np.abs(np.sin(np.pi*(t*19/2.4)))**3;y=zz*g*m*.34;L[:N,0]+=y*np.cos((pan+1)*np.pi/4)*1.41;L[:N,1]+=y*np.sin((pan+1)*np.pi/4)*1.41
for kocsi in(0,2.5,5,18.5-6,18.5-5,18.5+5,18.5+6,35.3-6,35.3-5,35.3+5,35.3+6,52.1-6,52.1-5,52.1+5,52.1+6):tesz(katt(1.2,.85),9.0+(kocsi+6)/36,.42,-.7)
dop=np.where(t<9.0,1.06,.90);dop=1.06-.16*ss(8.9,9.35,t);fz=np.zeros(N)
for q in(587,740,932):fz+=np.sin(2*np.pi*np.cumsum(q*dop)/SR)/3
e=ss(7.75,7.85,t)*(1-ss(9.25,9.7,t));L[:N,0]+=fz*e*g*.34;L[:N,1]+=fz*e*g*.20
# 4. falu: harang, sorompó, sínbusz
def harang(f,d=2.6):
    x=T(d);return sum(a*np.sin(2*np.pi*f*q*x+i)*np.exp(-x*c) for i,(q,a,c) in enumerate(((.5,.5,.9),(1,1,1.3),(1.19,.6,1.8),(1.5,.4,2.4),(2,.55,2.8),(2.74,.25,4),(3.76,.12,6))))*np.minimum(1,x/.002)
for i,u in enumerate((12.75,13.75,14.75,15.75)):tesz(harang(392 if i%2 else 330),u,.055,-.5+.0*i)
for i,u in enumerate(np.arange(12.9,17.1,.31)):
    d=abs(246-float(ut(u)));f=1250*(1.03 if u<15.57 else .97)*(1 if i%2 else .84);x=T(.28);z=(np.sin(2*np.pi*f*x)+.5*np.sin(2*np.pi*f*2.7*x))*np.exp(-x*14);tesz(z,u,.15/(1+(d/13)**1.4),(-.5 if i%2 else .5))
bd=212+7.5*(t-13)-s;g=1/(1+(np.abs(bd)/8)**1.6)*ss(12.0,12.5,t);h=sum(np.sin(2*np.pi*f*t+i)*a for i,(f,a) in enumerate(((62,1),(93,.6),(124,.5),(186,.3),(248,.18))))*(1+.3*np.sin(2*np.pi*15.5*t));y=h*g*.085;L[:N,0]+=y*.45;L[:N,1]+=y*1.2
# 5. madarak, fűrész
for u,p in((13.3,.6),(14.9,-.6),(16.3,.7),(16.9,.5),(20.6,.7),(21.4,-.6),(1.9,-.7),(6.3,.7)):
    for q in range(int(R.integers(3,6))):
        x=T(.075);f=R.uniform(3200,4600);tesz(np.sin(2*np.pi*(f*x+R.uniform(-6000,7000)*x*x))*np.sin(np.pi*x/.075)**2,u+q*.115,.030,p)
fd=286-s;g=1/(1+(np.abs(fd)/12)**1.7);w=(np.sin(2*np.pi*np.cumsum(910+25*np.sin(2*np.pi*3*t)-130*ss(17.2,17.5,t)*(1-ss(18.0,18.3,t)))/SR)*.5+bp(R.normal(size=N),1800,5200)*.5)*g*ss(16.3,16.8,t)*(1-ss(18.7,19.1,t))*.055;L[:N,0]+=w*1.2;L[:N,1]+=w*.4
# 6. vonat fölöttünk a vashídon
ud=312-s;g=1/(1+(np.abs(ud)/11)**1.6)*ss(16.9,17.8,t)*(1-ss(22.3,23.,t));al=np.exp(-(ud/6)**2);y=(lp(R.normal(size=N),150)*3.4*(1+1.2*al)+bp(R.normal(size=N),300,1400)*.55)*g*(.6+.4*np.abs(np.sin(np.pi*t*3.1))**2)*.20;pn=np.interp(t,[17,19.4,22],[-.6,0,.5]);L[:N,0]+=y*np.cos((pn+1)*np.pi/4)*1.41;L[:N,1]+=y*np.sin((pn+1)*np.pi/4)*1.41
for u in np.arange(17.6,22.2,.40):
    d=abs(312-float(ut(u)));q=1/(1+(d/14)**1.5);x=T(.3);z=(np.sin(2*np.pi*310*x)+.7*np.sin(2*np.pi*523*x)+.4*np.sin(2*np.pi*1370*x))*np.exp(-x*22)
    for k in(0,.09):tesz(z,u+k,.17*q,float(np.interp(u,[17,19.4,22],[-.6,0,.5])))
# alagút: visszhang + tompa bömbölés
x=T(1.5);ir=np.stack([lp(R.normal(size=len(x)),2300)*np.exp(-x*4.2) for _ in(0,1)],1);ir/=np.sqrt((ir**2).sum(0));E=np.zeros((len(L),1));E[:N,0]=tun;be=AL*E;v_=np.stack([fftconvolve(be[:,c],ir[:,c])[:len(L)] for c in(0,1)],1);L+=v_*1.5
br=lp(R.normal(size=N),190)*tun*.30;L[:N]+=np.c_[br,np.roll(br,500)]
M=L[:N];M=np.tanh(M*1.5)/1.5;f=np.minimum(1,t/.25)*np.minimum(1,(D-t)/.7);M=M*f[:,None];M*=.80/np.abs(M).max()
w=wave.open('hang.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((M*32767).astype('<i2').tobytes());w.close()
r=lambda a,b:round(20*np.log10(np.sqrt((M[int(a*SR):int(b*SR)]**2).mean())+1e-9),1);print([(a,r(a,a+1)) for a in range(24)])
