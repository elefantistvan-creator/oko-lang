"""4. klip + teljes film: tábla, labda, saját kockák, lebegő por, hang."""
import sys,subprocess;sys.argv=['x'];import klip1;from klip1 import *;from pilla import tiszta,fej;from kocka import kockak
sys.path.insert(0,'/home/claude/r_oko-lang/okomov/jelenet');import por
Q='/home/claude/r_oko-lang/okomov/klipek/';NY=be(Q+'banan-film-4-homlok.mp4');G=gombhely(NY);NZ=be(Q+'banan-film-5-csatt.mp4');GZ=gombhely(NZ,(715,1271,46))
a0=cv2.imread(Q+'oko/banan-4-indul.jpg').astype('f4');a1=kockak(a0.copy(),8.).astype('f4');M=cv2.dilate((np.abs(a1-a0).max(2)>40).astype('u1'),np.ones((3,3)));M=cv2.morphologyEx(M,cv2.MORPH_CLOSE,np.ones((41,41)));M=cv2.GaussianBlur(cv2.erode(M,np.ones((5,5))).astype('f4'),(0,0),1.2);M[:1440]=0;M=M[...,None]
g=a0/255;k=cv2.GaussianBlur(np.clip(g[...,0]-.55*g[...,2],0,1),(0,0),26);O=fej(a0.astype('u1'))[0];k*=1-cv2.GaussianBlur(cv2.dilate(O,np.ones((41,41))).astype('f4'),(0,0),14);k*=np.clip((yy-640)/80,0,1)*np.clip((1420-yy)/120,0,1)*np.clip((xx-330)/80,0,1)
nyal=np.exp(-((xx-(930-(yy-560)*.30))/170)**2)*np.clip((yy-600)/80,0,1)*np.clip((1420-yy)/200,0,1);por.FENY=np.clip(.6*k/max(np.percentile(k[1000:1400,450:],92),1e-3)+.62*nyal,0,1).astype('f4')
F=[]
def kepk(n):
    j,i=F[n]
    if j<3:o=KK[j][i].astype('f4')
    elif j==4:
        q=NZ[i];o=ratesz(q,GZ[i]);v=q.astype('f4');sarga=np.clip((np.abs(v-a1).max(2)-38)/20,0,1);sarga=cv2.GaussianBlur(cv2.morphologyEx(sarga,cv2.MORPH_OPEN,np.ones((7,7))),(0,0),1.2)[...,None];m_=M*(1-sarga);o=o*(1-m_)+a1*m_
    else:
        q=NY[i]
        if i<14:s=min(1,(14-i)/4);q=(tiszta(q)*s+q.astype('f4')*(1-s)).clip(0,255).astype('u1')
        o=ratesz(q,G[i]);o=o*(1-M)+a1*M
    try:T=fej(o.clip(0,255).astype('u1'))[0].astype('f4')
    except Exception:T=None
    im=(o/255).astype('f4');por.por(im,n*30/24,T);return (im*255).clip(0,255).astype('u1')
if __name__=='__main__':
    KK=[be(f) for f in('Banan_1_eszik.mp4','Banan_2_dob.mp4','Banan_3_ene.mp4')]
    for j,n in enumerate([len(x) for x in KK]+[len(NY),len(NZ)]):F+=[(j,i) for i in range(1 if j else 0,n)]
    print(len(F),np.round(GZ[::12]).tolist())
    from multiprocessing import Pool;cv2.setNumThreads(1)
    ff=subprocess.Popen('ffmpeg -loglevel error -y -f rawvideo -pix_fmt bgr24 -s 1080x1920 -r 24 -i - -c:v libx264 -crf 17 -preset slow -pix_fmt yuv420p film.mp4'.split(),stdin=subprocess.PIPE)
    with Pool(2) as p:
        for o in p.imap(kepk,range(len(F)),4):ff.stdin.write(o.tobytes())
    ff.stdin.close();ff.wait()
