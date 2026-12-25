# A Muse-utca javítása: szellembusz (82-106), ezüst autó (122-) és elfoszló taxi (98-) — ingyen, a klip saját képkockáiból
import cv2,numpy as np
F=np.load('/tmp/utca.npy');N=len(F);O=F.copy()
P=np.median(F[112:240:3],0).astype(np.uint8)
def cut(k,b):   # tárgy kivágása GrabCuttal, négyszeres nagyításon
    x0,y0,x1,y1=b;m=8;c=cv2.resize(F[k][y0-m:y1+m,x0-m:x1+m],None,fx=4,fy=4,interpolation=cv2.INTER_CUBIC);g=np.zeros(c.shape[:2],np.uint8)
    cv2.grabCut(c,g,(m*4,m*4,(x1-x0)*4,(y1-y0)*4),np.zeros((1,65)),np.zeros((1,65)),6,cv2.GC_INIT_WITH_RECT)
    a=((g==1)|(g==3)).astype(np.uint8);a=cv2.morphologyEx(a,cv2.MORPH_CLOSE,np.ones((25,25)));a=cv2.morphologyEx(a,cv2.MORPH_OPEN,np.ones((9,9)));a=cv2.GaussianBlur(a.astype(np.float32),(0,0),3)
    return c.astype(np.float32),a,b,m
def put(im,T,l,r,bot):   # l,r: bal-jobb szél, bot: kerekek alja
    c,a,(x0,y0,x1,y1),m=T;s=(r-l)/(x1-x0)/4;M=np.float32([[s,0,l-m*4*s],[0,s,bot-(m+y1-y0)*4*s]])
    al=cv2.warpAffine(a,M,(1280,720),flags=cv2.INTER_AREA);sh=cv2.GaussianBlur(np.roll(al,2,0),(0,0),2.2);w=np.zeros_like(al);w[int(bot)-5:int(bot)+4]=.45;im=im*(1-(sh*cv2.GaussianBlur(w,(0,0),1.5))[...,None])
    fg=cv2.warpAffine(c,M,(1280,720),flags=cv2.INTER_AREA,borderMode=cv2.BORDER_REPLICATE);return im*(1-al[...,None])+fg*al[...,None]
auto=cut(86,(985,357,1063,397));furg=cut(96,(858,338,924,387));taxi=cut(70,(736,356,767,385))
q=lambda K,X,k:np.interp(k,K,X)
poly=lambda K,X:np.poly1d(np.polyfit(K,X,2))
aL=poly([80,82,84,86,88,104,106,108],[970,975,980,985,992,1050,1058,1067]);aR=poly([80,82,84,86,88,104,106,108],[1044,1049,1056,1063,1071,1149,1160,1172]);aB=poly([82,86,88,104,106,108],[395,397,398,403,404,405])
vL=poly([88,92,96,106,108,112],[850,855,858,887,891,899]);vR=poly([88,92,96,106,108,112],[910,917,924,962,968,980]);vL=lambda k:np.interp(k,[96,106],[858,887]);vR=lambda k:np.interp(k,[96,106],[924,962]);vB=lambda k:np.interp(k,[96,106],[387,391])
EK,EX=[80,82,84,86,88,90,92,94,96,98,100,102,104,108],[1290,1248,1175,1120,1070,1035,1000,972,947,923,903,885,862,850]
yy,xx=np.mgrid[0:720,0:1280].astype(np.float32);roof=205-(xx-913)*.47-30
for k in range(66,114):   # a szellembusz árnyéka és tükröződése: a talaj és a homlokzat végig az üres utcából
    e=q(EK,EX,k)+4 if k>=80 else 1040;t=q([66,72,108,113],[0,1,1,0],k);g=np.clip((xx-600)/80,0,1)*np.clip((yy-408)/12,0,1);h=np.clip((xx-830)/30,0,1)*np.clip((326-yy)/10,0,1)*np.clip((1052+(k-80)*3.4-14-xx)/6+(100 if k>92 else 0),0,1)   # az igazi busz teteje maradjon
    m=np.asarray(np.maximum(g,h)*(np.clip((e-xx)/20+.5,0,1) if k<100 else 1)*t);m=np.maximum(m,np.clip((xx-600)/80,0,1)*np.clip((yy-424)/12,0,1)*t);m=(m)[...,None];O[k]=np.clip(O[k]*(1-m)+P*m,0,255)
for k in range(80,108):   # szellembusz
    e=q(EK,EX,k)-26;m=np.clip((xx-e)/18+.5,0,1)*np.clip((yy-np.minimum(roof,240))/40+.5,0,1);w=q([80,82,104,107.5],[0,1,1,0],k);im=P.astype(np.float32)
    if k<=90:   # az igazi busz vége még látszik jobb oldalt
        r=1052+(k-80)*3.4
        if k<=84:keep=(xx>r-8)&(xx<q(EK,EX,k)-26)
    if k>=97:im=put(im,furg,vL(k),vR(k),vB(k))
    if k>=84:im=put(im,auto,aL(k),aR(k),aB(k))
    if k>=99:m=np.where((yy<395)&(xx<vL(k)-2),0,m)   # a furgon mögötti autó maradjon
    m=(m*w)[...,None];O[k]=np.clip(O[k]*(1-m)+im*m,0,255)
# ezüst autó és taxi
A=np.median(F[126:160],0);B=np.median(F[200:240],0);D=np.where((xx<733)[...,None],A,B).astype(np.float32)
box=lambda x0,y0,x1,y1,f:np.clip((xx-x0)/f+.5,0,1)*np.clip((x1-xx)/f+.5,0,1)*np.clip((yy-y0)/f+.5,0,1)*np.clip((y1-yy)/f+.5,0,1)
K=[70,98,125,150,180,239];C=[751,733.5,719,712,709,708];WW=[31,27,22,16,11,7];BB=[384,381.5,379.5,377,374,371]
post=((P[360:384].max(2).mean(0)<62)&(np.arange(1280)>728)&(np.arange(1280)<738)).astype(np.float32);print('oszlop',np.where(post)[0])
post=cv2.GaussianBlur(np.tile(post,(720,1)),(0,0),.5);bin_=box(690,370,707,402,2)
for k in range(97,N):
    im=O[k].astype(np.float32);m=box(700,348,752,388,6)*q([97,100],[0,1],k)
    if k>=121:m=np.maximum(m,box(733,340,833,414,4)*q([121,122,186,196],[0,1,1,0],k)*(xx>=733))
    if k>=160:m=np.maximum(m,box(700,348,752,388,6))
    new=D.copy();c,w,b=q(K,C,k),q(K,WW,k),q(K,BB,k);t=put(new,taxi,c-w/2,c+w/2,b);oc=np.maximum(post,bin_)[...,None];new=t*(1-oc)+D*oc
    im=im*(1-m[...,None])+new*m[...,None];O[k]=np.clip(im,0,255)
np.save('/tmp/utca_jav.npy',O)
L=[cv2.putText(O[k][225:480,690:1090].copy(),str(k),(5,20),0,.7,(0,255,255),2) for k in (80,83,86,89,92,95,98,101,103,105,107,110,120,124,128,134,150,170,190,230)]
cv2.imwrite('s1.png',np.vstack([np.hstack(L[i:i+4]) for i in range(0,20,4)]))
import utcakesz
