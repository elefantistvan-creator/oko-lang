import numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
from scipy.io import wavfile
from film import ROB,N,FPS,KP,TESES,KILO,KT0,TG,GOR,OSZ
import poko
from golyok import GX,GZ,T0,DTG,NG
S=48000;D=N/FPS;n=int(D*S);r=np.random.default_rng(3);o=np.zeros((n+S*3,2))
def sz(x,a,b,k=2):return sosfilt(butter(k,[a,b],'band',fs=S,output='sos'),x)
def be(t,x,g=1,p=0):
    i=int(t*S);m=min(len(x),len(o)-i);an=(p+1)*np.pi/4;o[i:i+m,0]+=x[:m]*g*np.cos(an);o[i:i+m,1]+=x[:m]*g*np.sin(an)
# visítós: emelkedő, remegő fütty + sistergés
t=np.arange(int(.58*S))/S;s=t/.58;f=1500+2300*s**.8+90*np.sin(2*np.pi*31*t);ph=2*np.pi*np.cumsum(f)/S;e=np.minimum(1,t/.05)*(1-s**6);x=(np.sin(ph)+.35*np.sin(2*ph)+.12*np.sin(3*ph))*e*(.8+.2*np.sin(2*np.pi*31*t))*.16+sz(r.normal(size=len(t)),2500,9000)*e*.12;be(KILO[0][0],x,1,.35)
for ts,te,b in KILO[1:]:
    t=np.arange(int(.42*S))/S;be(ts,sz(r.normal(size=len(t)),900,6500)*np.exp(-((t-.12)/.14)**2)*.34+np.sin(2*np.pi*np.cumsum(500+1500*t/.42)/S)*np.exp(-t/.16)*.035,1,r.uniform(-.4,.4))
def durr(g):
    m=int(2.4*S);t=np.arange(m)/S;f=38+75*np.exp(-t/.05);b=np.sin(2*np.pi*np.cumsum(f)/S)*np.exp(-t/.28);z=r.normal(size=m);return (b*1.0+sz(z,60,420)*np.exp(-t/.22)*2.4+sz(z,500,5000)*np.exp(-t/.045)*1.6+sz(z,40,160)*np.exp(-t/.7)*1.3)*g
for k,(t0,x,y,z,v0,c,sn,el,fa) in enumerate(ROB):
    if fa=='pici':
        t=np.arange(int(.3*S))/S;be(t0,sz(r.normal(size=len(t)),700,7000)*np.exp(-t/.03)*.55,1,.5);cn,g=25,.10
    else:be(t0,durr(.42*(1.25 if c>500 else 1)),1,x*.5);cn,g=(260 if fa=='fuz' else 110),.13
    for i in range(cn):                      # ropogás
        q=np.arange(int(.012*S))/S;be(t0+el*r.uniform(.45,1.25),sz(r.normal(size=len(q)),1800,11000)*np.exp(-q/.0022),g*r.uniform(.3,1.3),np.clip(x+r.normal(0,.5),-1,1))
# konfetti: pukkanás fent, papírsuhogás, halk érkezés
t=np.arange(int(.5*S))/S;be(KT0-.03,sz(r.normal(size=len(t)),250,3500)*np.exp(-t/.05)*.8,1)
t=np.arange(int((D-KT0+.05)*S))/S;u=np.minimum(1,t/.5)*np.exp(-t/2.6);zz=sz(r.normal(size=len(t)),3500,12000)*np.repeat(np.interp(np.arange(0,len(t),600),np.arange(0,len(t)+6000,6000),r.uniform(.4,1,len(t)//6000+2)),600)[:len(t)];be(KT0-.05,zz*u*.055,1)
for a in TESES[(TESES<D-.05)][::4]:
    q=np.arange(int(.02*S))/S;be(a,sz(r.normal(size=len(q)),2500,9000)*np.exp(-q/.003),.018,r.uniform(-.8,.8))
# golyók: üveges gördülés a sebességük szerint, koccanások
v=np.hypot(np.diff(GX,axis=0),np.diff(GZ,axis=0))/DTG;v=np.minimum(v,3)*(np.arange(len(v))[:,None]*DTG>T0);e=np.interp(np.arange(n)/S,np.arange(len(v))*DTG,np.convolve((v**1.3).sum(1),np.ones(9)/9,'same'))
o[:n]+=((sz(r.normal(size=n),180,900)*.030+sz(r.normal(size=n),2200,4200)*.007)*np.sqrt(e)*(.8+.2*np.sin(np.cumsum(9+6*r.random(n))*2*np.pi/S)))[:,None]
a=np.abs(np.diff(v,axis=0));ko=np.argwhere(a>.30)
for i,k in ko[::max(1,len(ko)//260)]:
    q=np.arange(int(.05*S))/S;f=r.uniform(2300,5200);x=np.clip(GX[i,k]/GZ[i,k]*3,-1,1);be(i*DTG,(np.sin(2*np.pi*f*q)+.5*np.sin(2*np.pi*f*2.32*q))*np.exp(-q/.008),.030*r.uniform(.4,1),x)
# takaró suhanása, a szám fellobbanása
for a_,g_ in((1.45,.35),(4.3,.5)):t=np.arange(int(.6*S))/S;be(a_,sz(r.normal(size=len(t)),150,1400)*np.exp(-((t-.2)/.13)**2)*g_*.5,1,-.3)
t=np.arange(int(4.2*S))/S;f=np.cumsum(70+60*np.exp(-t/.2))/S*2*np.pi;be(TG,np.sin(f)*np.exp(-t/.5)*.45+sz(r.normal(size=len(t)),200,2600)*(np.exp(-((t-.12)/.12)**2)*.55+.035*np.minimum(1,t/.4))+sum(np.sin(2*np.pi*fr*t+k)*np.minimum(1,t/.05)*np.exp(-t/1.5)*.045 for k,fr in enumerate((523.3,659.3,784.,1046.5))),1)
# kettős robbanások második csattanása
for k,(t0,x,y,z,v0,c,sn,el,fa) in enumerate(ROB):
    if fa=='kereszt':
        for i in range(33):q=np.arange(int(.05*S))/S;be(t0+OSZ+r.uniform(-.02,.10),sz(r.normal(size=len(q)),400,8000)*np.exp(-q/.009),.32*r.uniform(.5,1),np.clip(x+r.normal(0,.5),-1,1))
# görögtűz: tartós sistergés, apró pattogás
t=np.arange(int((D-GOR)*S))/S;be(GOR,sz(r.normal(size=len(t)),2600,11000)*np.minimum(1,t/.6)*.050*(.8+.2*np.sin(2*np.pi*13*t)),1,.55)
for i in range(420):q=np.arange(int(.010*S))/S;be(GOR+.2+r.random()*(D-GOR-.3),sz(r.normal(size=len(q)),2500,12000)*np.exp(-q/.0018),.07*r.uniform(.3,1.2),r.uniform(.2,.9))
# Poko: kötélnyikorgás minden rántásnál, a végén pendülés, zsáksuhanás
for a_,b_ in((.5,.95),(.95,1.35),(2.4,2.7),(2.7,3.1),(3.9,4.3),(4.3,4.75),(5.6,6.1),(6.5,6.9),(6.9,7.4),(8.2,8.6),(8.6,9.1),(9.8,10.2),(10.2,10.65)):
    t=np.arange(int((b_-a_)*S))/S;w_=t/(b_-a_);f=np.interp(w_,[0,1],[310,520] if b_-a_<.36 else [560,300]);ph=np.cumsum(f)/S;be(a_,sz(np.sign(np.sin(2*np.pi*ph*.14))*0+((ph%1)-.5)*(.6+.4*np.sin(2*np.pi*27*t)),500,3800)*np.sin(np.pi*w_)**.7,.085,.1)
t=np.arange(int(.5*S))/S;be(poko.TE,np.sin(2*np.pi*(210-60*t)*t)*np.exp(-t/.09)*.30+sz(r.normal(size=len(t)),300,2600)*np.exp(-((t-.13)/.09)**2)*.45,1,-.1)
# padlás visszhangja
t=np.arange(int(.9*S))/S;ir=np.stack([sz(r.normal(size=len(t)),150,5200)*np.exp(-t/.20) for _ in(0,1)],1);ir/=np.sqrt((ir**2).sum(0))
w=np.stack([fftconvolve(o[:,c],ir[:,c])[:len(o)] for c in(0,1)],1);o=(o+.42*w)[:n];o=np.tanh(o*1.5)/1.5;o*=.80/np.abs(o).max()
# Oko hangja és a Muse zajai; a szavaknál a robbanások halkabbra húzódnak
v=np.zeros((n,2))
for f,t0,g in(('v1.wav',0,1.6),('v2.wav',81/24,1.25)):
    _,x=wavfile.read(f);x=x/32768.;i=int(t0*S);m=min(len(x),n-i)
    if f=='v1.wav':
        a_=int(72/24*S);b_=int(82/24*S);F_=2400;w_=np.linspace(1,0,F_)[:,None];x=np.r_[x[:a_-F_],x[a_-F_:a_]*w_+x[b_-F_:b_]*(1-w_),x[b_:]];m=min(len(x),n-i,int(3.5*S));x[m-4800:m]*=np.linspace(1,0,4800)[:,None]
    else:x[int(10.80*S):]=0;x[int(10.7*S):int(10.8*S)]*=np.linspace(1,0,int(10.8*S)-int(10.7*S))[:,None];m=min(len(x),n-i)
    v[i:i+m]+=x[:m]*g
t=np.arange(n)/S;du=np.ones(n)
for a,b,k in((6.20,6.95,.72),(10.85,12.2,.68),(12.7,14.2,.30)):du*=1-k*np.clip((t-a)/.10,0,1)*np.clip((b+.25-t)/.25,0,1)
o=o*du[:,None]+v;o=np.tanh(o*1.15)/1.15;o*=.80/np.abs(o).max();fo=int(.45*S);o[-fo:]*=np.linspace(1,0,fo)[:,None]
for a,b in((6.20,6.95),(10.9,12.1)):q=slice(int(a*S),int(b*S));print('hang/zaj dB',20*np.log10(np.sqrt((v[q]**2).mean()/((o[q]-v[q]*0)**2).mean()+1e-9)).round(1),'ének a robbanásokhoz',20*np.log10(np.sqrt((v[q]**2).mean())/np.sqrt(((o[q]/.8-v[q])**2).mean()+1e-9)).round(1))
wavfile.write('hang.wav',S,(o*32767).astype('i2'))
