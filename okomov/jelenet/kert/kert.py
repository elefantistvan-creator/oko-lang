# A kert dobozmodellje István HomeByMe-felülnézetéből. 29,6 képpont = 1 m. X jobbra, Y lefelé (dél), Z fel. Kimenet: kert.txt, ut.txt
import math,sys,numpy as np
from scipy.interpolate import PchipInterpolator
K=29.6;X=lambda x:(x-500)/K;Y=lambda y:(y-245)/K
G=[]  # félterek / ellipszoidok
def konv(pl,c,mid,r): G.append(('P',c,mid,r,pl))
def b(x0,y0,x1,y1,z0,z1,c,rot=0,m=False):
    if not m:x0,x1,y0,y1=X(x0),X(x1),Y(y0),Y(y1)
    cx,cy,cz=(x0+x1)/2,(y0+y1)/2,(z0+z1)/2;hx,hy,hz=(x1-x0)/2,(y1-y0)/2,(z1-z0)/2;a=math.radians(rot);u=(math.cos(a),math.sin(a));v=(-u[1],u[0])
    pl=[]
    for (nx,ny,h) in((u[0],u[1],hx),(v[0],v[1],hy)):
        for s in(1,-1):pl.append((s*nx,s*ny,0,s*(nx*cx+ny*cy)+h))
    pl+= [(0,0,1,z1),(0,0,-1,-z0)];konv(pl,c,(cx,cy,cz),math.sqrt(hx*hx+hy*hy+hz*hz))
def teto(x0,y0,x1,y1,z0,z1,c,konty=False):
    """x irányú gerinc; konty: mind a négy oldal lejt"""
    x0,x1,y0,y1=X(x0),X(x1),Y(y0),Y(y1);cy=(y0+y1)/2;cx=(x0+x1)/2;w=(y1-y0)/2;h=z1-z0;l=math.hypot(w,h);pl=[(0,0,-1,-z0)]
    for s in(1,-1):n=(0,s*h/l,w/l);pl.append((*n,n[1]*(cy)+n[2]*z1))
    w2=(x1-x0)/2;l2=math.hypot(w2,h)
    for s in(1,-1):pl.append((s*h/l2,0,w2/l2,s*h/l2*cx+w2/l2*z1) if konty else (s,0,0,x1 if s>0 else -x0))
    konv(pl,c,(cx,cy,(z0+z1)/2),math.sqrt(w2*w2+w*w+h*h))
def e(x,y,z,rx,ry,rz,c): G.append(('E',c,(X(x),Y(y),z),max(rx,ry,rz),(rx,ry,rz)))
rng=np.random.default_rng(3)
FAL=(226,220,210);SOT=(52,54,58);FA=(178,128,80);CSEREP=(214,104,52);ZOLD=(74,112,52);VILZ=(112,142,74);VOR=(150,76,48);LILA=(120,92,180);KO=(168,166,160);UVEG=(64,78,88);FEH=(246,246,244);SOV=(62,96,44)
# ház
b(612,240,1255,388,0,2.65,FAL);teto(600,226,1267,402,2.6,4.5,CSEREP);b(600,398,930,403,2.5,2.65,SOT);b(1027,398,1267,403,2.5,2.65,SOT)
b(668,387,712,389.5,.9,2.1,SOT);b(671,388,709,390,.95,2.05,UVEG);b(1065,387,1098,389.5,.95,2.05,FEH);b(1068,388,1095,390,1,2,UVEG)
# előtér: fehér ajtó, ablak, cseréptető, két oszlop
b(931,388,1026,470,0,2.6,FAL);teto(924,372,1033,522,2.6,3.55,CSEREP,True)
b(945,469,974,471.5,.12,2.15,FEH);b(950,470,969,472,1.15,2,UVEG);b(983,469,1016,471.5,.95,2.1,SOT);b(986,470,1013,472,1,2.05,UVEG);b(969,471,972,473.5,1,1.06,SOT)
b(930,508,939,517,0,2.6,FAL);b(1018,508,1027,517,0,2.6,FAL);b(931,388,1026,517,0,.12,(92,94,98))
# terasz
b(770,391,931,497,0,.12,(92,94,98));b(768,391,931,499,2.45,2.58,(240,240,238));b(768,495,931,500,2.38,2.62,SOT);b(768,391,772,500,2.38,2.62,SOT)
b(770,491,775,496,.12,2.4,SOT);b(923,491,928,496,.12,2.4,SOT)
b(800,387,846,389.5,.9,2.1,SOT);b(803,388,843,390,.95,2.05,UVEG);b(900,387,922,389.5,.9,2,SOT);b(902.5,388,919.5,390,.95,1.95,UVEG)
for x in(786,857):b(x,388,x+4,392,1.5,1.95,SOT)
for x in(873,914):e(x,393,1.75,.2,.16,.42,ZOLD)
b(788,428,836,456,.8,.86,FA)
for x,y in((790,430),(834,430),(790,454),(834,454)):b(x-1,y-1,x+1,y+1,.12,.8,SOT)
for x,y,s in((800,420,-1),(822,420,-1),(800,464,1),(822,464,1)):b(x-6,y-6,x+6,y+6,.5,.56,SOT);b(x-6,y+s*6-.7,x+6,y+s*6+.7,.56,1,SOT);[b(x+u-.6,y+v-.6,x+u+.6,y+v+.6,.12,.5,SOT) for u in(-5,5) for v in(-5,5)]
RAT=(184,146,98);PARN=(74,76,82)
b(850,394,924,418,.12,.45,RAT);b(850,394,924,400,.45,.85,RAT);b(904,418,926,462,.12,.45,RAT);b(920,394,926,462,.45,.85,RAT);b(852,399,919,417,.45,.58,PARN);b(905,417,919,460,.45,.58,PARN);b(852,399,919,403,.58,.95,PARN);b(915,403,919,460,.58,.95,PARN)
for x in(860,884):b(x,402,x+11,406,.58,.9,(228,220,204))
b(862,430,894,448,.42,.47,FA)
for x,y in((864,432),(892,432),(864,446),(892,446)):b(x-1,y-1,x+1,y+1,.12,.42,FA)
b(778,498,794,512,0,.5,SOT);e(786,505,.68,.3,.3,.3,VILZ);b(1031,500,1043,512,0,.5,SOT);e(1037,506,.68,.26,.26,.28,VILZ)
def szegely(x0,y0,x1,y1,h,v=3.2):
    b(x0,y0,x1,y0+v,0,h,KO);b(x0,y1-v,x1,y1,0,h,KO);b(x0,y0,x0+v,y1,0,h,KO);b(x1-v,y0,x1,y1,0,h,KO)
def novenyek(x0,y0,x1,y1,n,h0,h1,z=0):
    for _ in range(n):
        x,y=rng.uniform(x0,x1),rng.uniform(y0,y1);h=rng.uniform(h0,h1);e(x,y,z+h*.45,h*.55,h*.55,h*.6,[ZOLD,VILZ,(150,160,120),VOR,ZOLD,LILA][rng.integers(6)])
b(608,391,770,497,0,.06,(84,64,48));szegely(608,391,770,497,.2);novenyek(622,402,758,484,24,.4,1.1)
b(1028,391,1168,497,0,.06,(84,64,48));szegely(1028,391,1168,497,.2);novenyek(1042,402,1156,484,20,.4,1.0)
# út szélén bokrok, felváltva zöld és vörös
for i,y in enumerate((526,556,595,630,667,702,736,768)):
    for x,k in((932,0),(978.5,1)):e(x,y,.2,.19,.19,.24,ZOLD if (i+k)%2==0 else VOR)
# virágágyás a kocsibeálló mentén, kőszegéllyel
for x0,x1,n in((682,924,24),(987,1166,18)):
    b(x0,783,x1,806,0,.08,(84,64,48));b(x0,803,x1,807,0,.25,KO);b(x0,782,x1,785,0,.12,KO);b(x1-3,783,x1,806,0,.25,KO) if x1<950 else b(x0,783,x0+3,806,0,.25,KO)
    for k in range(n):
        x=x0+8+(x1-x0-16)*(k+.5)/n;h=rng.uniform(.4,.75);e(x,794+rng.uniform(-4,4),h*.45,h*.5,h*.45,h*.6,[ZOLD,VILZ,VOR,LILA,ZOLD][rng.integers(5)])
# fa a kőágyásban
b(777,665,858,746,0,.3,(84,64,48));szegely(777,665,858,746,.42,5);novenyek(790,678,846,735,14,.35,.8,.25);b(812,700,817,705,.3,2.4,(120,104,86))
for dx,dy,z,r in((0,0,3.3,1.0),(-22,8,2.9,.75),(20,-10,3.0,.75),(6,18,2.8,.7),(-6,-16,3.7,.75),(4,4,4.3,.65)):e(814+dx,702+dy,z,r,r,r*.95,(104,138,62))
# garázs és a grillező fedett rész
b(532,807,717,915,0,2.75,(112,114,116));b(528,803,721,919,2.75,2.95,SOT);b(716,822,719,900,.02,2.25,(44,48,54));b(716,811,719.5,814,1.5,1.9,SOT)
b(532,732,680,807,0,2.6,FAL);b(679,697,681.5,807,0,2.6,(150,78,58));b(528,692,686,810,2.55,2.7,(228,228,224));b(528,692,686,696,2.5,2.75,SOT);b(676,694,680,698,0,2.55,SOT);b(532,697,680,732,0,.08,(120,118,114))
b(543,730,567,733,.08,2.1,FEH);b(546,729.5,549,731,1.02,1.08,SOT)
b(584,714,610,728,.25,.85,(34,35,38));b(588,715,606,727,.85,1.2,(24,25,28));b(578,716,616,726,.82,.87,(44,45,48))
b(636,717,662,729,.8,.86,FA);[b(x,y,x+2,y+2,.08,.8,FA) for x in(637,659) for y in(718,726)];b(640,719,646,726,.86,1.15,SOT)
e(672,722,.55,.28,.28,.4,ZOLD);b(666,716,678,728,.08,.4,SOT)
b(646,730,651,732.5,1.8,2.15,SOT);b(600,730,605,732.5,1.8,2.15,SOT)
for y in(712,740,768):e(690,y,.4,.3,.35,.45,ZOLD)
# autó
AUT=(196,200,204);b(1187,842,1327,898,.35,.95,AUT);b(1212,846,1310,894,.95,1.55,(58,64,70));b(1216,848,1306,892,1.5,1.62,AUT)
for x in(1212,1300):
    for y in(843,897):e(x,y,.34,.34,.12,.34,(26,26,28))
# sövények, háttérfák
b(500,245,519,966,0,1.8,SOV);b(505,949,1170,968,0,1.6,SOV)
dx,dy=X(1280)-X(1176),Y(245)-Y(798);L=math.hypot(dx,dy);cx,cy=(X(1280)+X(1176))/2,(Y(245)+Y(798))/2
b(cx-L/2,cy-.38,cx+L/2,cy+.38,0,1.7,SOV,math.degrees(math.atan2(dy,dx)),True)
def fasor(p,q,n,h0,h1):
    for i in range(n):
        t=(i+.5)/n;h=rng.uniform(h0,h1);e(p[0]+(q[0]-p[0])*t+rng.uniform(-12,12),p[1]+(q[1]-p[1])*t+rng.uniform(-15,15),h*.5,h*.27,h*.27,h*.52,[(70,100,50),(84,116,58),(58,88,48)][i%3])
fasor((380,120),(1500,120),17,6,8.5);fasor((430,200),(430,1050),12,5,7.5);fasor((420,1060),(1500,1060),16,5,8);fasor((1480,200),(1480,1020),11,5,8)
def ki(f):
    with open(f,'w') as o:
        o.write(f'{len(G)}\n')
        for t,c,m,r,p in G:
            o.write(f"{t} {c[0]} {c[1]} {c[2]} {m[0]} {m[1]} {m[2]} {r*1.001} ")
            o.write(' '.join(map(str,p)) if t=='E' else str(len(p))+' '+' '.join(str(v) for q in p for v in q));o.write('\n')
ki('kert.txt')
# --- séta
FPS=24;T=29.;N=int(FPS*T)
def bez(p,n=60):
    r=[]
    for k in range(1,n+1):
        t=k/n;q=list(p)
        while len(q)>1:q=[((1-t)*u[0]+t*v[0],(1-t)*u[1]+t*v[1]) for u,v in zip(q,q[1:])]
        r.append(q[0])
    return r
KEZD=(1142,900);KN=-132;FK=92;HK=1.9;BK=-9
ut=[KEZD,(1050,893)]+bez([(1050,893),(956,886),(956,810)])+[(956,600)]+bez([(956,600),(956,538),(890,538)])+[(625,538)]+bez([(625,538),(572,538),(572,492)])+[(572,452)]
ut=np.array(ut,float);s=np.r_[0,np.cumsum(np.hypot(*np.diff(ut,axis=0).T))]
def tav(x,y):return s[np.argmin(np.hypot(ut[:,0]-x,ut[:,1]-y))] if min(np.hypot(ut[:,0]-x,ut[:,1]-y))<2 else None
def dd(t):
    u=np.clip((t-1.0)/(T-1.0-1.3),0,1);r=.07;v=1/(1-r);a=v*u*u/(2*r) if u<r else (1-v*(1-u)**2/(2*r) if u>1-r else v*(u-r/2));return a*s[-1]
def hol(t):
    d=dd(t);return np.interp(d,s,ut[:,0]),np.interp(d,s,ut[:,1])
V=s[-1]
# irány a megtett út szerint (képpontban): kezdőkép -> út -> terasz -> garázs -> vissza a 2. pont felé
A=tav(956,810);B=tav(956,600);C=tav(890,538);D=C+(890-720);E=C+(890-625)
nez=PchipInterpolator([-1,25,A-20,A+60,B-15,C+5,C+70,C+92,D+62,D+82,V-22,V+1],[KN,KN,-94,-90,-91,-142,-136,-141,-234,-243,-334,-323])
bic=PchipInterpolator([-1,25,A,B,C,D,E,V+1],[BK,BK,-4,-2,-3,-3,-4,-6])
fov=PchipInterpolator([-1,25,A+40,V+1],[FK,FK,74,74]);mag=PchipInterpolator([-1,25,A,V+1],[HK,HK,1.62,1.62])
with open('ut.txt','w') as o:
    for i in range(N):
        t=i/FPS;x,y=hol(t);d=dd(t);lep=.012*math.sin(2*math.pi*1.75*t)*min(1,max(0,(t-1)/1.5),max(0,(T-1.5-t)));o.write(f'{X(x)} {Y(y)} {float(mag(d))+lep} {float(nez(d))} {float(bic(d))} {float(fov(d))}\n')
a=np.array([float(nez(dd(i/FPS))) for i in range(N)]);print(len(G),'elem',N,'kocka, út',round(s[-1]/K,1),'m, legnagyobb fordulás',round(np.abs(np.diff(a)).max()*FPS),'fok/s','sebesség',round(max(np.diff([dd(i/FPS) for i in range(N)]))*FPS/K,2))
