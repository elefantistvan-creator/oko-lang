# egy jelenet: vágás, felugró buborék, Full HD álló. python3 jelenet.py klip kezd vege pop ki.mp4 "sor1|sor2" cx cy bw bh fejx fejy betu
import sys,subprocess,cv2,numpy as np
from buborek import buborek,ra
V,k0,k1,pop,KI,T=sys.argv[1],*map(int,sys.argv[2:5]),sys.argv[5],sys.argv[6].split('|');cx,cy,bw,bh,fx,fy,fs=map(int,sys.argv[7:14]);W,H=1080,1920
b,s=buborek(W,H,T,cx,cy,bw,bh,(fx,fy),fs);c=cv2.VideoCapture(V);F=[]
while 1:
    ok,f=c.read()
    if not ok:break
    F.append(f)
p=subprocess.Popen(f'ffmpeg -v error -y -f rawvideo -pix_fmt rgb24 -s {W}x{H} -r 24 -i - -ss {k0/24} -t {(k1-k0)/24} -i {V} -map 0:v -map 1:a -af loudnorm=I=-16:TP=-1.5,aresample=48000 -c:v libx264 -crf 19 -preset faster -pix_fmt yuv420p -c:a aac -b:a 160k -movflags +faststart {KI}'.split(),stdin=subprocess.PIPE)
for i in range(k0,min(k1,len(F))):
    im=cv2.resize(F[i],(W,H),interpolation=cv2.INTER_LANCZOS4)
    if i>=pop:
        u=min((i-pop+1)/9,1);z=1+2.7*(u-1)**3+1.7*(u-1)**2 if u<1 else 1;z*=1+.006*np.sin((i-pop)/7)
        if z>.03:
            M=np.float32([[z,0,fx*(1-z)],[0,z,fy*(1-z)]]);im=ra(im,cv2.warpAffine(b,M,(W,H),flags=cv2.INTER_LINEAR),cv2.warpAffine(s,M,(W,H)))
    p.stdin.write(cv2.cvtColor(im,4).tobytes())
p.stdin.close();p.wait()
