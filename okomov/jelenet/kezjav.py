import sys;sys.argv=['x']
import comp4 as d,cv2,numpy as np,subprocess
B=d.read('../muse/B1.mp4').copy()
def hand(f):
    fg,a=d.key(f);n,l,s,c=cv2.connectedComponentsWithStats((a>.35).astype(np.uint8))
    k=[i for i in range(1,n) if s[i,4]>5000 and c[i][0]>740 and c[i][1]>400 and s[i,2]<200]
    return fg,a,(l==k[0],s[k[0]]) if k else None
S={}
for i in range(len(B)):
    fg,a,h=hand(B[i]);S[i]=h
    if h and i%4==0:print(i,h[1][:4],end=' | ')
T=100;fg,a,(m,s)=hand(B[T]);x,y,w,h=s[:4];P=6
sl=np.s_[y-P:y+h+P,x-P:x+w+P];hm=cv2.dilate(m.astype(np.uint8),np.ones((7,7)));tf,ta=fg[sl].copy(),(a*hm)[sl].copy();tx,ty=x+w,y
A0,A1=57,97
tr=np.array([[S[i][1][0]+S[i][1][2],S[i][1][1]] for i in range(A0,A1)],float)
sm=np.stack([np.convolve(np.pad(tr[:,j],1,'edge'),[.25,.5,.25],'valid') for j in (0,1)],1)
G=np.median(B[0][4:40].reshape(-1,3),0).astype(np.float32)
for k,i in enumerate(range(A0,A1)):
    f=B[i].astype(np.float32);old=f.copy();m=cv2.dilate(S[i][0].astype(np.uint8),np.ones((9,9)));fgi,ai,_=hand(B[i])
    body=(ai>.02)&~(cv2.dilate(S[i][0].astype(np.uint8),np.ones((13,13)))>0);f[(m>0)&~body]=G
    dx,dy=sm[k,0]-tx,sm[k,1]-ty;M=np.float32([[1,0,x-P+dx],[0,1,y-P+dy]]);al=cv2.warpAffine(ta,M,(1280,720),flags=cv2.INTER_CUBIC);C=cv2.warpAffine(tf*ta[...,None],M,(1280,720),flags=cv2.INTER_CUBIC);al=np.clip(al,0,1)
    f=f*(1-al[...,None])+C
    w_=[.35,.7][k] if k<2 else ([.7,.35][k-(A1-A0-2)] if k>=A1-A0-2 else 1);B[i]=np.clip(old*(1-w_)+f*w_,0,255).astype(np.uint8)
p=subprocess.Popen('ffmpeg -y -loglevel error -f rawvideo -pix_fmt bgr24 -s 1280x720 -r 24 -i - -i ../muse/B1.mp4 -map 0:v -map 1:a -c:v libx264 -crf 10 -pix_fmt yuv444p -c:a copy ../muse/B2.mp4'.split(),stdin=subprocess.PIPE);p.stdin.write(B.tobytes());p.stdin.close();p.wait()
cv2.imwrite('kz.png',cv2.resize(np.vstack([np.hstack([B[i][430:640,740:960] for i in q]) for q in ((55,56,57,58),(60,62,66,70),(76,84,94,98))]),None,fx=2,fy=2))
