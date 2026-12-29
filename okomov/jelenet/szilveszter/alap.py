"""2. változat: 3-2-1 javítása (egy ujj elvétele), mérges pillantás kivágása, pördülésbe rejtett vágás, a szájból jövő fény eltüntetése, lassabb vége."""
import cv2,numpy as np,os
os.makedirs('alap',exist_ok=True)
A=[cv2.imread(f'a/{i:03d}.png') for i in range(1,97)];B=[cv2.imread(f'b/{i:03d}.png') for i in range(1,265)];PL=cv2.imread('plate.png').astype('f4')
PT={20:(52,83,65,115),21:(53,68,65,106),22:(53,53,63,101),23:(51,52,62,99),24:(49,52,60,100),25:(47,53,59,102),26:(49,57,59,106),27:(48,66,61,112)}
def egy(f,p):
    tx,ty,rx,ry=p;tx+=610;rx+=610;ty+=440;ry+=440;f=f.astype('f4');S=4
    m=np.zeros((1280,720),'u1');bx=rx-18;P=np.array([[tx-10,ty-7],[tx+11,ty-7],[tx+14,ty+5],[bx+12,ry-6],[bx+9,ry+4],[bx-9,ry+4],[bx-11,ry-8],[tx-13,ty+6]]);cv2.fillPoly(m,[np.int32(P*16)],255,cv2.LINE_AA,4);m=cv2.GaussianBlur(m,(0,0),.9).astype('f4')[...,None]/255
    o=f*(1-m)+PL*m
    e=np.zeros((1280,720),'u1');cv2.ellipse(e,(int((rx-18)*16),int((ry-1)*16)),(10*16,13*16),0,0,360,255,-1,cv2.LINE_AA,4);e=cv2.GaussianBlur(e,(0,0),.9).astype('f4')[...,None]/255
    k=cv2.warpAffine(f,np.float32([[1,0,-18],[0,1,-1]]),(720,1280));return (o*(1-e)+k*e).clip(0,255).astype('u1')
for n,p in PT.items():A[n]=egy(A[n],p)
cv2.imwrite('u.jpg',np.hstack([cv2.resize(A[n][440:600,600:720],(240,320),interpolation=cv2.INTER_CUBIC) for n in range(19,29)]))
X,Y=np.meshgrid(np.arange(720,dtype='f4'),np.arange(1280,dtype='f4'))
def maszk(cx,cy,rx,ry):return cv2.GaussianBlur(np.clip(np.clip(1-np.hypot((X-cx)/rx,(Y-cy)/ry),0,1)*2.4,0,1),(0,0),14)[...,None]
def forg(f,cx,cy,kv):e=cv2.blur(f.astype('f4'),(kv,3));o=maszk(cx,cy,230,230);return f*(1-o)+e*o
# a fénykúp eltüntetése Oko alól (a padló kék foltja marad: ott gyullad ki a szám)
HAT=np.minimum(B[0],B[250]).astype('f4');HAT=cv2.GaussianBlur(HAT,(0,0),.8)
from kovet_b import KB
BAL=[(75,62),(73,85),(62,118),(60,155),(55,177),(45,188),(40,190),(38,192),(36,185),(37,175),(30,160),(30,148),(28,130),(28,113)];JOBB=[(200,60),(202,85),(208,122),(210,157),(210,178),(207,193),(207,198),(203,197),(200,190),(195,180),(193,165),(192,150),(193,135),(190,117)]
for i in range(168,212):
    x,y,r=KB[i];w=np.clip((i-168)/4,0,1)*np.clip((211-i)/5,0,1);f=B[i].astype('f4')
    al=np.clip((np.hypot(X-x,Y-y)-r-1)/3,0,1)*np.clip((Y-(y+r*.45))/14,0,1)*np.clip((925-Y)/45,0,1)*np.clip((1-np.abs(X-x+20)/175)*5,0,1)
    # a kezek maradnak: élénk kék, nem áttetsző
    kez=np.zeros((1280,720),'f4')
    for H_ in(BAL,JOBB):
        hx,hy=[np.interp((i-168)/3,range(14),[p[c] for p in H_])*4/3+o for c,o in((0,360),(1,560))];e=np.hypot((X-hx)/50,(Y-hy)/47);km=((f[...,0]-f[...,2]>48)&(f[...,0]>f[...,2]*1.7)&(e<1)).astype('u1')
        if H_ is BAL and i>=179:
            x0,y0=int(hx-70),int(hy-66);cr=B[i][y0:y0+132,x0:x0+140].copy();ra=f[y0:y0+132,x0:x0+140,2]/np.maximum(f[y0:y0+132,x0:x0+140,0],1);ec=e[y0:y0+132,x0:x0+140];g=np.full(ra.shape,cv2.GC_PR_BGD,'u1');g[(ra<.40)&(ec<.9)]=cv2.GC_PR_FGD;g[(ra<.27)&(ec<.75)]=cv2.GC_FGD;g[(ec>1.02)|(ra>.60)]=cv2.GC_BGD
            cv2.grabCut(cr,g,None,np.zeros((1,65)),np.zeros((1,65)),4,cv2.GC_INIT_WITH_MASK);km=np.zeros((1280,720),'u1');km[y0:y0+132,x0:x0+140]=np.isin(g,(1,3));c_,l_,st_,_=cv2.connectedComponentsWithStats(km)
            if c_>1:km=(l_==1+st_[1:,4].argmax()).astype('u1')
        km=cv2.morphologyEx(cv2.morphologyEx(km,cv2.MORPH_OPEN,np.ones((5,5),'u1')),cv2.MORPH_CLOSE,np.ones((7,7),'u1'));kez=np.maximum(kez,cv2.GaussianBlur(cv2.dilate(km,np.ones((3,3))).astype('f4'),(0,0),1.3))
    m=(al*w*(1-kez))[...,None];B[i]=(f*(1-m)+np.minimum(f,HAT*1.08)*m).clip(0,255).astype('u1')
cv2.imwrite('q.jpg',np.vstack([np.hstack([cv2.resize(B[i][560:1000,360:720],(270,330)) for i in r]) for r in(range(168,189,3),range(189,210,3))]))
U=list(A[:72])
U+=[(forg(A[72],560,555,40)*.6+forg(A[83],560,555,60)*.4).clip(0,255).astype('u1'),(forg(A[73],560,555,60)*.25+forg(A[84],560,555,40)*.75).clip(0,255).astype('u1')]
U+=A[85:92];N0=len(U);ut=A[92:96]
for j,(w,kv) in enumerate(((.92,130),(.72,96),(.46,64),(.22,34),(.07,16),(0,5))):
    g=forg(B[j],565,565,kv);U.append((g*(1-w)+ut[min(j,3)].astype('f4')*w).clip(0,255).astype('u1'))
U+=B[6:];k0=N0+224;V=U[:k0];R=U[k0:];d=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM);G=[cv2.cvtColor(f,cv2.COLOR_BGR2GRAY) for f in R];m=0
while True:
    x=m/1.6;q=int(x);u=x-q
    if q+1>=len(R):break
    if u<.02:V.append(R[q])
    else:
        a=d.calc(G[q],G[q+1],None);b=d.calc(G[q+1],G[q],None);p=cv2.remap(R[q],X-a[...,0]*u,Y-a[...,1]*u,cv2.INTER_LINEAR);r=cv2.remap(R[q+1],X-b[...,0]*(1-u),Y-b[...,1]*(1-u),cv2.INTER_LINEAR);V.append((p*(1-u)+r*u).astype('u1'))
    m+=1
for i,f in enumerate(V):cv2.imwrite(f'alap/{i:03d}.png',f)
print('N0',N0,'dt',N0/24,'kockák',len(V),len(V)/24)
cv2.imwrite('v.jpg',np.hstack([cv2.resize(V[i][330:800,330:720],(195,235)) for i in(70,71,72,73,74,76,78,80,81,82,83,84,86)]))
