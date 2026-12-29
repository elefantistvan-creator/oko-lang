"""Nedves csattanás (1,42) és puffanás (2,75) az 5. kliphez. Számolt hang."""
import numpy as np,wave
from scipy.signal import butter,sosfilt
SR=48000;R=np.random.default_rng(8);S=np.zeros((SR*5,2));bp=lambda x,a,b:sosfilt(butter(2,[a,b],'band',fs=SR,output='sos'),x);T=lambda d:np.arange(int(d*SR))/SR
def tesz(x,t,g,p):
    i=int(t*SR);m=min(len(x),len(S)-i);S[i:i+m]+=np.c_[x[:m]*np.cos((p+1)*np.pi/4),x[:m]*np.sin((p+1)*np.pi/4)]*g*1.4
x=T(.35);n=R.normal(size=len(x))
z=1.1*bp(n,900,6500)*np.exp(-x*55)+.9*np.sin(2*np.pi*np.cumsum(95+170*np.exp(-x*38))/SR)*np.exp(-x*15)+.5*bp(n,350,1200)*np.exp(-x*24);tesz(np.tanh(1.8*z),1.42-.0417,.62,-.15)
for k,(dt,g) in enumerate([(.035,.4),(.075,.26),(.13,.16)]):x=T(.07);tesz(bp(R.normal(size=len(x)),700,3200)*np.exp(-x*85),1.42-.0417+dt,g,-.2)      # a héj szárnyai rácsapnak
x=T(.2);tesz(.8*np.sin(2*np.pi*np.cumsum(80+70*np.exp(-x*40))/SR)*np.exp(-x*26)+.6*bp(R.normal(size=len(x)),300,1900)*np.exp(-x*45),2.75-.0417,.26,-.1)
w=wave.open('k5.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(S,-1,1)*32767).astype('<i2').tobytes());w.close()
