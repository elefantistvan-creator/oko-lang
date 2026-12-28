import numpy as np,subprocess,scipy.io.wavfile as w
from scipy.signal import butter,sosfilt,fftconvolve
from tabla import G,poz,N,FPS
sr=48000;n=12*sr;t=np.arange(n)/sr;r=np.random.default_rng(2)
_,x=w.read('klip.wav');x=x[:n].astype(float)/32768
sz=lambda a,b,q=2:butter(q,[a,b],'band',fs=sr,output='sos')
def burk(p,v):return np.interp(t,p,v)
# a klip hangja: a krétakopogást kiemeljük, a beszédet békén hagyjuk
g=burk([0,.05,1.55,1.75,2.7,2.85,4.2,4.4,5.5,5.65,7.0,7.2,8.3,8.45,9.62,9.75,12],[2.6,2.6,2.6,1,1,2.6,2.6,1,1,2.6,2.6,1,1,2.6,2.6,1,1])
out=np.zeros((n,2));out+=(x*g*1.0)[:,None]
zaj=lambda:r.standard_normal(n)
def tesz(s,pan,gn):
    p=np.clip(np.asarray(pan),.05,.95);out[:,0]+=s*gn*np.sqrt(1-p)*1.2;out[:,1]+=s*gn*np.sqrt(p)*1.2
pad=sosfilt(sz(60,420),zaj());pad/=pad.std();uv=sosfilt(sz(1400,5200),zaj());uv/=uv.std()
for nev,f,_,t0 in G:
    tt=np.arange(0,12,1/200);u=np.array([f(a) for a in tt]);ok=(u>=0)&(u<1.25);v=np.abs(np.gradient(np.where(ok,u,0),tt))*ok;v[np.r_[0,np.abs(np.diff(ok.astype(int)))]>0]=0
    y=np.array([poz(min(max(a,0),1.15)) for a in u]);kozel=(y[:,2]/85)**1.1;pan=np.clip(y[:,0]/1080,.1,.92)
    sima=np.convolve(v*kozel,np.ones(9)/9,'same');e=np.interp(t,tt,sima);pn=np.interp(t,tt,pan);fut=np.interp(t,tt,np.cumsum(v)/200)
    desz=(np.sin(2*np.pi*fut*17)>.86).astype(float);desz=sosfilt(butter(1,60,fs=sr,output='sos'),desz)   # padlórések
    tesz((pad*(.55+1.3*desz)+uv*.10*(.5+desz))*np.minimum(1,e/.5),pn,.05)
    ki=np.interp(t,tt,np.convolve(ok*np.minimum(1,(tt-t0)/.2).clip(0),np.ones(5)/5,'same'))*np.interp(t,tt,kozel)
    zum=sum(a*np.sin(2*np.pi*fr*t+7*np.sin(2*np.pi*.9*t)) for fr,a in((220,.5),(331,.3),(662,.12),(993,.06)))*(1+.35*np.sin(2*np.pi*23*t));tesz(zum*ki,pn,.022)
    # kibújás: puffanás és lágy csengő
    q=t-(t0+.05);m=q>0;tesz(np.where(m,np.sin(2*np.pi*(70*q+18*np.exp(-q*18)))*np.exp(-np.maximum(q,0)*13),0),.38,.16)
    for fr,a,d in((1480,.5,7),(2320,.3,9),(3710,.18,12)):tesz(np.where(m,a*np.sin(2*np.pi*fr*q)*np.exp(-np.maximum(q,0)*d)*np.minimum(1,np.maximum(q,0)*60),0),.38,.035)
    # lepel: suhogás emelkedéskor, puha puffanás visszaeséskor
    a=np.exp(-((t-(t0-.18))/.13)**2)+.8*np.exp(-((t-(t0+.46))/.10)**2);sel=sosfilt(sz(350,2600),zaj());sel/=sel.std();tesz(sel*a*(1+.5*np.sin(2*np.pi*17*t)),.38,.038)
    q=t-(t0+.56);m=q>0;tesz(np.where(m,np.sin(2*np.pi*62*q)*np.exp(-np.maximum(q,0)*22),0),.38,.10)
    # felszálló szikrák: halk, magas csilingelés
    for k in range(26):
        ts=t0+.2+r.uniform(0,3.2);fr=r.uniform(3200,6800);q=t-ts;m=(q>0)&(q<.4);tesz(np.where(m,np.sin(2*np.pi*fr*q)*np.exp(-np.maximum(q,0)*24),0),r.uniform(.35,.9),.006)
# töltődés és csípés
q=np.clip((t-9.42)/.28,0,1)*(t<9.7);ph=np.cumsum(2*np.pi*(300+1500*q**2)/sr);tesz(np.sin(ph)*q**2,.6,.09)
kat=(r.random(n)<.006*((t>9.70)&(t<10.0))+.0012*((t>=10.0)&(t<10.45))).astype(float)*r.choice([-1,1],n);ropo=fftconvolve(kat,np.exp(-np.arange(500)/70)*r.standard_normal(500))[:n]
b=((t>9.69)&(t<10.0)).astype(float);b=sosfilt(butter(1,90,fs=sr,output='sos'),b)
tesz(ropo,.6,.13);tesz(np.sign(np.sin(2*np.pi*100*t))*sosfilt(sz(900,7000),zaj())*b,.6,.16);tesz(np.sin(2*np.pi*62*t)*b,.6,.2)
q=t-9.69;tesz(np.where(q>0,r.standard_normal(n)*np.exp(-np.maximum(q,0)*55),0),.6,.35)
# elszalad: kis „fiúúú"
q=np.clip((t-10.02)/.55,0,1);m=(t>10.02)&(t<10.57);ph=np.cumsum(2*np.pi*(650+1500*q)/sr);tesz(np.sin(ph)*m*np.sin(np.pi*q)**.8,.6+.3*q,.05)
# pók: apró kaparászás, ahogy felszalad
for k in range(34):
    ts=9.9+k*.0245+r.uniform(-.005,.005);q=t-ts;m=(q>0)&(q<.02);tesz(np.where(m,r.standard_normal(n)*np.exp(-np.maximum(q,0)*420),0),.53,.030*(1-.55*k/34))
ir=r.standard_normal((int(.7*sr),2))*np.exp(-np.arange(int(.7*sr))/sr*9)[:,None];ir=sosfilt(sz(250,4000),ir,axis=0);ir/=np.sqrt((ir**2).sum(0));wet=np.stack([fftconvolve(out[:,c],ir[:,c])[:n] for c in(0,1)],1);out=out+.13*wet
out*=np.minimum(1,(12-t)/.35)[:,None].clip(0,1);p=np.abs(out).max();print('csúcs',p);out=np.tanh(out*1.25)/1.25
out*=.70/np.abs(out).max();w.write('hang.wav',sr,(out*32767).astype('i2'))
