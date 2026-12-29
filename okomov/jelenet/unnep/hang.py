import numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
from scipy.io import wavfile
from unnep import ROB,N,FPS,KP,TESES
S=48000;D=N/FPS;n=int(D*S);r=np.random.default_rng(3);o=np.zeros((n+S*3,2))
def sz(x,a,b,k=2):return sosfilt(butter(k,[a,b],'band',fs=S,output='sos'),x)
def be(t,x,g=1,p=0):
    i=int(t*S);m=min(len(x),len(o)-i);an=(p+1)*np.pi/4;o[i:i+m,0]+=x[:m]*g*np.cos(an);o[i:i+m,1]+=x[:m]*g*np.sin(an)
# visítós: emelkedő, remegő fütty + sistergés
t=np.arange(int(.86*S))/S;s=t/.86;f=1500+2300*s**.8+90*np.sin(2*np.pi*31*t);ph=2*np.pi*np.cumsum(f)/S;e=np.minimum(1,t/.05)*(1-s**6);x=(np.sin(ph)+.35*np.sin(2*ph)+.12*np.sin(3*ph))*e*(.8+.2*np.sin(2*np.pi*31*t))*.16+sz(r.normal(size=len(t)),2500,9000)*e*.12;be(.18,x,1,.35)
def durr(g):
    m=int(2.4*S);t=np.arange(m)/S;f=38+75*np.exp(-t/.05);b=np.sin(2*np.pi*np.cumsum(f)/S)*np.exp(-t/.28);z=r.normal(size=m);return (b*1.0+sz(z,60,420)*np.exp(-t/.22)*2.4+sz(z,500,5000)*np.exp(-t/.045)*1.6+sz(z,40,160)*np.exp(-t/.7)*1.3)*g
for k,(t0,x,y,z,v0,c,sn,el,fa) in enumerate(ROB):
    if fa=='pici':
        t=np.arange(int(.3*S))/S;be(t0,sz(r.normal(size=len(t)),700,7000)*np.exp(-t/.03)*.55,1,.5);cn,g=25,.10
    else:be(t0,durr(.42*(1.25 if c>500 else 1)),1,x*.5);cn,g=(260 if fa=='fuz' else 110),.13
    for i in range(cn):                      # ropogás
        q=np.arange(int(.012*S))/S;be(t0+el*r.uniform(.45,1.25),sz(r.normal(size=len(q)),1800,11000)*np.exp(-q/.0022),g*r.uniform(.3,1.3),np.clip(x+r.normal(0,.5),-1,1))
# konfetti: pukkanás fent, papírsuhogás, halk érkezés
t=np.arange(int(.5*S))/S;be(4.72,sz(r.normal(size=len(t)),250,3500)*np.exp(-t/.05)*.8,1)
t=np.arange(int((D-4.7)*S))/S;u=np.minimum(1,t/.5)*np.exp(-t/2.6);zz=sz(r.normal(size=len(t)),3500,12000)*np.repeat(np.interp(np.arange(0,len(t),600),np.arange(0,len(t)+6000,6000),r.uniform(.4,1,len(t)//6000+2)),600)[:len(t)];be(4.7,zz*u*.055,1)
for a in TESES[(TESES<D-.05)][::4]:
    q=np.arange(int(.02*S))/S;be(a,sz(r.normal(size=len(q)),2500,9000)*np.exp(-q/.003),.018,r.uniform(-.8,.8))
# padlás visszhangja
t=np.arange(int(.9*S))/S;ir=np.stack([sz(r.normal(size=len(t)),150,5200)*np.exp(-t/.20) for _ in(0,1)],1);ir/=np.sqrt((ir**2).sum(0))
w=np.stack([fftconvolve(o[:,c],ir[:,c])[:len(o)] for c in(0,1)],1);o=(o+.42*w)[:n];o=np.tanh(o*1.5)/1.5;o*=.84/np.abs(o).max();fo=int(.35*S);o[-fo:]*=np.linspace(1,0,fo)[:,None]
wavfile.write('hang.wav',S,(o*32767).astype('i2'))
