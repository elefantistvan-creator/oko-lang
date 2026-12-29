import sys,cv2,numpy as np
from film import *
T=[float(v) for v in sys.argv[1:]]
with Pool(2) as p:K=p.map(kocka,[int(t*24) for t in T])
L=[]
for t,k in zip(T,K):
    x,y=kep(POZ[min(int(int(t*24)/24/DT),len(POZ)-1)]['p']);x=int(np.clip(x,190,890));y=int(np.clip(y,150,1700));L.append(cv2.resize(k[y-150:y+150,x-190:x+190,::-1],None,fx=1.35,fy=1.35))
cv2.imwrite('c.jpg',np.vstack([np.hstack(L[j:j+4]) for j in range(0,len(L),4)]))
