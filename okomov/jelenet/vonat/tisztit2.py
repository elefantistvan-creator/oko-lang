"""Figurák és sorompó kivétele: tiszta felülnézeti talajtérkép + kézzel mért dobozok + a mozdony álló részeinek védelme."""
import tisztit as T;from tisztit import *
B=np.load('nyers.npy').astype('f4');I=lambda s:int(round((s-222)/.05));O=lambda o:int(round((o+3)/.05));rn=np.random.default_rng(3)
def masol(s0,s1,o0,o1,forras,puha=6):
    i0,i1,j0,j1=I(s0),I(s1),O(o0),O(o1);h,w=i1-i0,j1-j0;a=np.zeros((h,w),'f4');a[2:-2,2:-2]=1;a=cv2.GaussianBlur(a,(0,0),2.2)[...,None];a=np.clip(a*1.6-.3,0,1);B[i0:i1,j0:j1]=B[i0:i1,j0:j1]*(1-a)+forras[:h,:w]*a
R0=B.copy();ds=lambda s0,s1,o0,o1,d:R0[I(s0)+int(d/.05):I(s1)+int(d/.05),O(o0):O(o1)]
alap=np.median(R0[I(243.5):I(249),O(1.0):O(2.8)].reshape(-1,3),0)                      # beton: szín + finom szemcse + lágy foltok
z1=cv2.GaussianBlur(rn.normal(size=(400,120)).astype('f4'),(0,0),1.0);z2=cv2.GaussianBlur(rn.normal(size=(400,120)).astype('f4'),(0,0),14);ut=(alap+(z1/z1.std()*4.5+z2/z2.std()*4)[...,None]).astype('f4')
masol(238.0,242.4,.72,3.0,ds(238.0,242.4,.72,3.0,-6));masol(242.35,249.98,.95,3.1,ut);masol(249.9,252.2,.72,2.5,ds(249.9,252.2,.72,2.5,3))
masol(236.0,242.4,5.95,8.4,ds(236.0,242.4,5.95,8.4,-7.6));masol(242.35,249.98,6.05,8.4,ut);masol(249.9,253,6.05,8.0,ds(249.9,253,6.05,8.0,3.5))
SZ_=[0,1.5,3,6,12,24];B=np.clip(B,0,255);print('fekete',(B[I(236):I(254),O(.5):O(8.5)].max(2)<12).sum());BL=[B if q==0 else cv2.GaussianBlur(B,(0,0),sigmaX=max(.4,q*.22),sigmaY=q) for q in SZ_]
cv2.imwrite('o2.jpg',cv2.resize(np.rot90(B[60:760]),None,fx=2,fy=2))
KD={'lila':{84:(303,598,322,630),92:(293,600,315,648),98:(280,620,301,678),103:(265,643,292,707),108:(246,668,274,743),112:(223,695,258,782),116:(193,730,233,833),119:(165,766,210,876),122:(126,818,177,935),125:(82,880,128,1010),128:(25,960,80,1110)},
'kek':{84:(324,572,338,608),92:(318,586,340,630),98:(309,598,330,642),103:(300,608,324,655),108:(286,625,310,697),112:(270,646,300,722),116:(248,672,281,756),119:(230,696,266,787),122:(206,728,245,825),125:(180,758,223,872),128:(145,812,186,940),131:(106,874,150,1010),134:(56,950,106,1100)},
'piros':{92:(328,572,345,602),98:(319,586,339,626),103:(312,602,333,642),108:(300,611,323,652),112:(286,623,311,667),116:(271,644,296,704),119:(256,662,283,724),122:(240,678,269,746),125:(221,702,252,776),128:(199,729,232,812),131:(171,762,213,860),134:(134,808,184,910),137:(90,872,134,985),140:(38,935,90,1070)},
'oszlop':{76:(386,556,418,622),84:(400,566,430,640),92:(411,582,450,672),98:(414,600,468,698),103:(423,613,476,734),108:(426,627,489,775),112:(434,646,506,830),116:(439,666,512,890),119:(449,684,520,920),122:(453,702,535,960),125:(459,726,548,1000),128:(470,758,560,1050),131:(480,793,575,1100),134:(494,845,595,1150),137:(512,895,620,1200),140:(535,960,650,1250)}}
def doboz(n):
    m=np.zeros((1280,720),'u1')
    for d in KD.values():
        k=sorted(d)
        if n<k[0]-8 or n>k[-1]:continue
        b=np.array([np.interp(n,k,[d[q][c] for q in k]) for c in range(4)]);w=3+.07*(b[2]-b[0]);cv2.rectangle(m,(int(b[0]-w),int(b[1]-w)),(int(b[2]+w),int(b[3]+w)),1,-1)
    return m
MIN=K[140][775:872,300:428].copy()
def vedo(n):                                             # a mozdony a képben kicsit leng: a sárgaréz szelepekhez igazítva
    k=K0[n][765:882,268:460];q=cv2.matchTemplate(k,MIN,cv2.TM_CCOEFF_NORMED);dx=cv2.minMaxLoc(q)[3][0]-32;dy=cv2.minMaxLoc(q)[3][1]-10;m=np.zeros((1280,720),'u1');f=lambda p:np.array(p)+[dx,dy]
    cv2.fillPoly(m,[f([(300,628),(418,628),(424,770),(447,795),(462,840),(468,885),(472,932),(525,936),(674,1290),(46,1290),(152,936),(220,932),(226,882),(238,835),(260,792),(296,770)])],1)
    for p,w in(([(229,783),(195,870),(170,936)],5),([(186,797),(186,838)],8),([(185,835),(165,895),(150,940)],8),([(459,783),(495,885),(514,936)],5),([(498,797),(499,840)],8),([(500,835),(515,895),(527,940)],8)):cv2.polylines(m,[f(p)],False,1,w)
    return cv2.GaussianBlur(m.astype('f4'),(0,0),1.0)
K0=[k.copy() for k in K]
for n in range(70,146):
    m=doboz(n)
    if not m.any():continue
    x,y,z=suru(n);VED=vedo(n);ys,xs=np.nonzero(cv2.dilate(m,np.ones((25,25))));y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1
    ok=(z>.99)&(x>x0-60)&(x<x1+60)&(y>y0-60)&(y<y1+60);ok[985:]=0;ok[:,:6]=0;ok[:,-6:]=0;ok[:max(0,I(32.25+17*(6.51+n/24)+4.5))]=0;rcs=np.zeros_like(ok);rcs[::3,::4]=1;ii,jj=np.nonzero(ok&rcs);gy,gx=np.mgrid[y0:y1,x0:x1]
    M=griddata(np.c_[x[ii,jj],y[ii,jj]],np.c_[ii,jj].astype('f4'),(gx,gy),'linear').astype('f4');jo=np.isfinite(M[...,0]);M=np.nan_to_num(M,nan=-9);fp=np.abs(np.gradient(M[...,0],axis=0));fp=np.where(jo,fp,0);yl=np.array([np.median(q[q>0]) if (q>0).any() else 1 for q in fp])*.5;lv=np.clip(np.interp(yl,SZ_,range(len(SZ_))),0,len(SZ_)-1.001);uj=np.zeros(M.shape[:2]+(3,),'f4');rt=[cv2.remap(b,M[...,1],M[...,0],cv2.INTER_LINEAR) for b in BL];l0=lv.astype(int);fr=(lv-l0)[:,None,None];uj=np.stack([rt[l0[q]][q]*(1-fr[q])+rt[l0[q]+1][q]*fr[q] for q in range(len(l0))]).astype('f4')
    mm=m[y0:y1,x0:x1];r=K[n][y0:y1,x0:x1].astype('f4');cimke,lab=cv2.connectedComponents(cv2.dilate(mm,np.ones((3,3))))
    ki_=uj.copy()
    for c in range(1,cimke):
        t_=(lab==c).astype('u1');gy_=(cv2.dilate(t_,np.ones((17,17)))>0)&(mm==0)&jo&(VED[y0:y1,x0:x1]<.05)
        if gy_.sum()>80:g0=np.median(r[gy_].mean(1))/max(np.median(uj[gy_].mean(1)),1);g_=np.clip(g0,.75,1.22);ki_[cv2.dilate(t_,np.ones((9,9)))>0]*=g_
    e=np.abs(cv2.GaussianBlur(r,(0,0),2.5)-cv2.GaussianBlur(ki_,(0,0),2.5)).max(2);e=((e>15)&(mm>0)&jo).astype('u1');e=cv2.morphologyEx(e,cv2.MORPH_CLOSE,np.ones((13,13)));e=cv2.dilate(e,np.ones((9,9)));a=cv2.GaussianBlur((e*mm).astype('f4'),(0,0),3)*jo*(1-VED[y0:y1,x0:x1]);a=np.clip(a*1.25,0,1)
    if n==112:np.savez('d.npz',uj=uj,M=M,a=a,y0=y0,x0=x0,r=r)
    K[n][y0:y1,x0:x1]=np.clip(r*(1-a[...,None])+ki_*a[...,None],0,255).astype('u1')
ki(K,'t2.mp4');R=[]
for n in(80,88,95,100,104,108,112,116,119,122,125,128,131,134,137,140):
    c=K[n][580:900,60:600].copy();cv2.putText(c,'n%d'%n,(240,312),0,.6,(0,0,255),2);R.append(c)
cv2.imwrite('o.jpg',np.vstack([np.hstack(R[i:i+4]) for i in(0,4,8,12)]))
