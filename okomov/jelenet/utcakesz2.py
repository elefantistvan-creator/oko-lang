# kivágás a szereplőkhöz, lassítás 10 -> 14 mp, részletek az állóképről
import cv2,numpy as np
c=cv2.VideoCapture('../muse/utca2_nyers.mp4');O=[]
while 1:
    ok,f=c.read()
    if not ok:break
    O.append(f)
VAG=28;F0=O[0];O=O[VAG:]   # István: az első mp-ben egy autó a taxiból indul ki, levágva
from_=cv2.imread('../muse/utca_eredeti.png');W,H=1580,830;R=336   # szélesebb vászon: a végén a kamera elfordul (felül +100, jobbra +300)
still=cv2.warpAffine(from_,np.float32([[.952,0,-405*.952],[0,.952,-(.952*592-174)+100]]),(W,H),flags=cv2.INTER_AREA)
s=.952*1659/1280;M=np.float32([[s,0,0],[0,s,.952*233-(.952*592-174)+100]])
up=lambda f:cv2.warpAffine(f,M,(W,H),flags=cv2.INTER_CUBIC)
u0=up(F0);e=[cv2.cvtColor(x,cv2.COLOR_BGR2GRAY).astype(np.float32) for x in (cv2.GaussianBlur(still,(0,0),2),cv2.GaussianBlur(u0,(0,0),2))]
_,A=cv2.findTransformECC(e[0],e[1],np.eye(2,3,dtype=np.float32),cv2.MOTION_AFFINE,(cv2.TERM_CRITERIA_EPS|cv2.TERM_CRITERIA_COUNT,100,1e-6));print('illesztes',A.round(4).tolist())
M=(np.vstack([M,[0,0,1]]));Ai=np.linalg.inv(np.vstack([A,[0,0,1]]));M=np.float32((Ai@M)[:2]);u0=up(F0);HF=still.astype(np.int16)-u0.astype(np.int16);print('elteres',abs(HF).mean())
HF=np.clip(HF,-60,60).astype(np.float32);out=np.lib.format.open_memmap('/tmp/utca_kesz.npy','w+',np.uint8,(R,H,W,3))
dis=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM);X,Y=np.meshgrid(np.arange(1280,dtype=np.float32),np.arange(720,dtype=np.float32));last=-1
for i in range(R):
    q=i*(len(O)-1)/(R-1);k=min(int(q),len(O)-2);r=q-k;a,b=O[k],O[k+1]
    if k!=last:G=dis.calc(cv2.cvtColor(a,6),cv2.cvtColor(b,6),None);last=k
    w=lambda x,m:cv2.remap(x,X+G[...,0]*m,Y+G[...,1]*m,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE);f=a if r<.03 else cv2.addWeighted(w(a,-r),1-r,w(b,1-r),r,0)
    u=up(f);d=cv2.GaussianBlur(cv2.absdiff(u,u0).max(2),(0,0),2).astype(np.float32);st=np.clip(1.6-d/11,0,1)[...,None]
    sharp=cv2.addWeighted(u,1.5,cv2.GaussianBlur(u,(0,0),1.6),-.5,0).astype(np.float32);out[i]=np.clip((u+HF)*st+sharp*(1-st),0,255)
out.flush();cv2.imwrite('s2.png',np.vstack([np.hstack([out[i][150:500] for i in p]) for p in((0,110),(220,335))]))
for i in range(R):   # a taxi sárga táblája a nő szájához ér: visszafogva
    b=out[i,245:335,850:985].astype(np.float32);y=np.clip((b[...,2]-b[...,0]-35)/30,0,1)*(b[...,1]>b[...,2]*.55);y=cv2.GaussianBlur(cv2.dilate(y.astype(np.float32),np.ones((3,3))),(0,0),1)[...,None];g=b.mean(2,keepdims=True)*.5
    out[i,245:335,850:985]=np.clip(b*(1-y)+g*y*np.float32([1.05,1,1]),0,255)
out.flush();cv2.imwrite('s2.png',np.hstack([cv2.resize(out[i][220:360,820:1010],None,fx=3,fy=3) for i in (0,100,250)]))
