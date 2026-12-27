import numpy as np,soundfile as sf,subprocess
from kokoro_onnx import Kokoro
k=Kokoro('kokoro-v1.0.onnx','voices-v1.0.bin'); V=k.get_voices(); print([v for v in V if v[0] in 'eijp'])
# (fonetika, szünet utána, tempó)
M=[('silˈimma!',.55,.85),('ˈana ʔˈam?',.6,.82),('mˈul!',.35,.8),('mˈul, mˈul!',.6,.9),('ˈaba ʔˈam?',.6,.82),('nˈu, nˈu, nˈu!',.6,1.0),('ɡˈana, ɡˈana!',.6,1.0),('xˈe ʔˈam.',.4,.82)]
def hang(st,fel,nev):
    o=[np.zeros(4800)]
    for ph,sz,te in M:
        a,sr=k.create(ph,voice=st,speed=te/ fel**.35,lang='es',is_phonemes=True); a=np.trim_zeros(np.where(abs(a)<.004,0,a)); 
        x=np.arange(0,len(a)-1,fel); b=np.interp(x,np.arange(len(a)),a)      # magasabb, kisebb "test": gyerekhang
        b/=abs(b).max()+1e-6; n=240; b[:n]*=np.linspace(0,1,n); b[-n:]*=np.linspace(1,0,n); o+=[b*.75,np.zeros(int(sz*sr))]
    y=np.concatenate(o); d=int(.031*sr); r=y.copy(); r[d:]+=.10*y[:-d]; r[2*d:]+=.05*y[:-2*d]
    sf.write('/tmp/x.wav',r/abs(r).max()*.8,sr); subprocess.run(['ffmpeg','-v','error','-y','-i','/tmp/x.wav','-ar','44100','-b:a','160k',nev],check=True); print(nev,round(len(r)/sr,1),'mp')
puha=np.asarray(V and k.get_voice_style('jf_alpha'))*.5+np.asarray(k.get_voice_style('ef_dora'))*.5
hang(puha,1.24,'../kuld/Oko_sumer_hang_1.mp3')
fiu=np.asarray(k.get_voice_style('em_alex'))*.45+np.asarray(k.get_voice_style('if_sara'))*.55
hang(fiu,1.36,'../kuld/Oko_sumer_hang_2.mp3')
