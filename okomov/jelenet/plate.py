import cv2,numpy as np
c=cv2.VideoCapture('../muse/utca_nyers.mp4');F=[]
while 1:
    ok,f=c.read()
    if not ok:break
    F.append(f)
F=np.array(F);np.save('/tmp/utca.npy',F)
idx=[*range(0,80,4),*range(140,240,4)];P=np.median(F[idx][:,:],0).astype(np.uint8);cv2.imwrite('plate.png',P)
def sh(fr,n,cols):
    L=[cv2.putText(F[k][300:480,820:1280].copy(),str(k),(5,20),0,.7,(0,255,255),2) for k in fr];cv2.imwrite(n,np.vstack([np.hstack(L[i:i+cols]) for i in range(0,len(L),cols)]))
sh(range(80,116,2),'s1.png',3);
L=[cv2.putText(cv2.resize(F[k][340:420,700:860],None,fx=3,fy=3),str(k),(5,20),0,.7,(0,0,255),2) for k in range(114,138,2)];cv2.imwrite('s2.png',np.vstack([np.hstack(L[i:i+4]) for i in range(0,12,4)]))
