from energia import *
c=cv2.VideoCapture('/home/claude/okomov/kuld/Poko_film.mp4');K=[]
while 1:
    o,k=c.read()
    if not o:break
    K.append(k)
T=[9.35,9.55,9.62,9.72,9.85,9.96,10.05,10.2,10.4,10.7,11.6,12.4,13.6,16.6,18.2,18.5,18.60,18.65,18.75,18.88];L=[]
for t in T:
    i=213+int(round((t-7.6)*24));t=7.6+(i-213)/24;k=energia(K[i].astype('f4'),t);x,y=kep(POZ[int(t/DT)]['p']);x=int(np.clip(x,300,780));y=int(np.clip(y,280,1640));L.append(cv2.putText(cv2.resize(k[y-280:y+280,x-300:x+300],(420,392)).astype('u1').copy(),f'{t:.2f} {ero(t):.1f}',(8,28),0,.8,(255,255,255),2))
cv2.imwrite('c.jpg',np.vstack([np.hstack(L[j:j+5]) for j in range(0,20,5)]))
