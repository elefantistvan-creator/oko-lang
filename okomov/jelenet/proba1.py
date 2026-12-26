import subprocess,cv2,numpy as np,cairosvg
from jelenet import *
V='/home/claude/r_oko-lang/okomov/klipek/f2-1-epitkezes-v2-video.mp4';J=dict(V=V,k0=8,k1=110,pop=60,T=['Most kirúgott,','vagy megdicsért?'],hely=(540,440,880,320),fej=(325,725),fs=72)
# helyfoglaló a konyhának
k=cv2.imread('2-konyha.jpg');h=1500;k=cv2.resize(k,None,fx=h/k.shape[0],fy=h/k.shape[0],interpolation=cv2.INTER_AREA);be=np.full((H,W,3),225,np.uint8);x=(W-k.shape[1])//2;be[420:420+h,x:x+k.shape[1]]=k
t=cv2.imdecode(np.frombuffer(cairosvg.svg2png(bytestring=f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}"><text x="540" y="260" font-size="70" font-weight="800" text-anchor="middle" font-family="Inter" fill="#14243A">2. jelenet: konyha</text><text x="540" y="345" font-size="44" text-anchor="middle" font-family="Inter" fill="#14243A">(ide jön a következő videó)</text></svg>'.encode()),np.uint8),-1).astype(np.float32);be=(be*(1-t[...,3:]/255)+t[...,:3]*t[...,3:]/255).astype(np.uint8)
F=list(jelenet(J));n=len(F);F+=list(atvezeto(F[-1],be,540,440))+[be]*22;print(n/FPS,len(F)/FPS)
p=subprocess.Popen(f'ffmpeg -v error -y -f rawvideo -pix_fmt rgb24 -s {W}x{H} -r 24 -i - -ss {8/24} -i {V} -map 0:v -map 1:a -af loudnorm=I=-16:TP=-1.5,aresample=48000,apad -shortest -c:v libx264 -crf 19 -preset faster -pix_fmt yuv420p -c:a aac -movflags +faststart ../kuld/1_epitkezes_atvezetovel.mp4'.split(),stdin=subprocess.PIPE)
for f in F:p.stdin.write(cv2.cvtColor(f,4).tobytes())
p.stdin.close();p.wait()
cv2.imwrite('v4.png',np.hstack([cv2.resize(F[i],(270,480),interpolation=cv2.INTER_AREA) for i in (60,95,n-1,n+2,n+4,n+7,n+9,n+14)]))
