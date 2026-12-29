"""Banán: a tábla szövege és zászlói krétával, a gömbön az angol zászló, holdfény a leplen."""
import cv2,numpy as np
from PIL import Image,ImageDraw,ImageFont
S=1;TW,TH=1760,1400
SOROK=[('it','banana'),('de','Banane'),('fr','banane'),('pl','banan'),('ro','banană'),('ua','банан'),('hu','banán'),('gb','?')]
C=lambda *a:tuple(a)
def zaszlo(k,w,h):
    im=Image.new('RGB',(w,h),(240,240,238));d=ImageDraw.Draw(im);fug=lambda c:[d.rectangle([i*w/3,0,(i+1)*w/3,h],fill=x) for i,x in enumerate(c)];viz=lambda c:[d.rectangle([0,i*h/len(c),w,(i+1)*h/len(c)],fill=x) for i,x in enumerate(c)]
    F=(240,240,238)
    if k=='it':fug([(0,140,69),F,(205,33,42)])
    if k=='fr':fug([(0,55,160),F,(225,30,45)])
    if k=='ro':fug([(0,50,140),(252,209,22),(206,17,38)])
    if k=='de':viz([(18,18,18),(215,20,20),(255,206,0)])
    if k=='pl':viz([F,(215,20,60)])
    if k=='ua':viz([(0,87,184),(255,215,0)])
    if k=='hu':viz([(205,42,62),F,(67,111,77)])
    if k=='gb':
        s=8;W,H=60*s,30*s;im=Image.new('RGB',(W,H),(1,33,105));d=ImageDraw.Draw(im);R=(200,16,46)
        def sav(a,b,v,c):
            a,b=np.array(a,float),np.array(b,float);n=np.array([-(b-a)[1],(b-a)[0]]);n/=np.linalg.norm(n);d.polygon([tuple(x*s) for x in(a+n*v[0],b+n*v[0],b+n*v[1],a+n*v[1])],fill=c)
        for a,b in(((0,0),(60,30)),((60,0),(0,30))):sav(a,b,(-3,3),F)
        c=(30,15)                               # az eltolt vörös átlók, a szabályos rajz szerint
        for a in((0,0),(60,30)):sav(a,c,(0,2) if True else 0,R)
        for a in((60,0),(0,30)):sav(a,c,(0,2),R)
        d.rectangle([25*s,0,35*s,H],fill=F);d.rectangle([0,10*s,W,20*s],fill=F);d.rectangle([27*s,0,33*s,H],fill=R);d.rectangle([0,12*s,W,18*s],fill=R);im=im.resize((w,h),Image.LANCZOS)
    return im
FO={}
def fo(m,s):
    k=(m,s);FO.setdefault(k,ImageFont.truetype(f'cav-{m}.ttf',s));return FO[k]
from fontTools.ttLib import TTFont
CM={m:set(TTFont(f'cav-{m}.ttf').getBestCmap()) for m in('latin','latin-ext','cyrillic')}
def iras(d,x,y,t,s,fill=255):
    for c in t:
        m=next(m for m in CM if ord(c) in CM[m]);f=fo(m,s);d.text((x,y),c,font=f,fill=fill,anchor='ls');x+=f.getlength(c)
    return x
r=np.random.default_rng(6)
def zaj(sh,s,k,m):z=cv2.GaussianBlur(r.random(sh).astype('f4'),(0,0),s);return np.clip((z-z.mean())/z.std()*k+m,0,1)
def tabla_kep(lista=SOROK,hany=8):
    """-> szín (f4 0..1), takarás a tábla síkjában"""
    sz=np.zeros((TH,TW,3),'f4');a=np.zeros((TH,TW),'f4');L=Image.new('L',(TW,TH),0);d=ImageDraw.Draw(L);sorh=TH*.170
    for i,(k,t) in enumerate(lista[:hany]):
        o,s=i//4,i%4;x0=int(TW*(.045+.495*o));yb=int(TH*.165+s*sorh);w,h=(178,118);yz=yb-h+4
        f=np.asarray(zaszlo(k,w,h)).astype('f4')/255;sz[yz:yz+h,x0:x0+w]=f;a[yz:yz+h,x0:x0+w]=.93
        if t=='?':iras(d,x0+w+170,yb+22,t,290)
        else:iras(d,x0+w+44,yb,t,200)
    m=np.asarray(L).astype('f4')/255;g=zaj((TH,TW),1.3,.20,.86)*zaj((TH,TW),9,.10,.94);zg=zaj((TH,TW),1.6,.07,.90)
    ker=cv2.GaussianBlur(a,(0,0),1.2);sz=np.where(m[...,None]>0,np.float32([.95,.94,.90]),sz);por=cv2.GaussianBlur(m,(0,0),9)*.07
    return cv2.GaussianBlur(sz,(0,0),.8),np.clip(np.maximum(ker*zg,m*g*.96),0,1),por
SAR=np.float32([[470,708],[1057,604],[1044,1195],[458,1152]])
Hm=cv2.getPerspectiveTransform(np.float32([[0,0],[TW,0],[TW,TH],[0,TH]]),SAR)
def takar(im):
    """ami a tábla előtt van: Oko, banán, gömb (a táblánál világosabb vagy kék)"""
    f=im.astype('f4');q=np.zeros(im.shape[:2],'u1');cv2.fillPoly(q,[SAR.astype('i4')],1);b=((f.max(2)>78)&(q>0)).astype('u1');b=cv2.morphologyEx(b,cv2.MORPH_OPEN,np.ones((5,5)));b=cv2.dilate(cv2.morphologyEx(b,cv2.MORPH_CLOSE,np.ones((25,25))),np.ones((5,5)));return cv2.GaussianBlur(b.astype('f4'),(0,0),1.2)
def rajzol(im,**k):
    sz,a,por=tabla_kep(**k);W=lambda x:cv2.warpPerspective(x,Hm,(1080,1920),flags=cv2.INTER_AREA);s,a,por=W(sz*a[...,None]),W(a),W(por);t=1-takar(im);yy,xx=np.mgrid[0:1920,0:1080].astype('f4');fe=.80+.10*np.clip((xx-470)/587,0,1);f=im.astype('f4')/255
    szin=s[...,::-1]*fe[...,None]*np.float32([.93,.95,1.0]);a=(a*t)[...,None];return (np.clip(f*(1-a)+szin*t[...,None]+(por*t)[...,None]*.8,0,1)*255)
def gomb(im,cx,cy,R,k='gb',lat=-8,lon=-14):
    z=np.asarray(zaszlo(k,1200,720)).astype('f4')[...,::-1]/255;f=im.astype('f4')/255;yy,xx=np.mgrid[0:1920,0:1080].astype('f4');x=(xx-cx)/R;y=(yy-cy)/R;rr=x*x+y*y;zt=np.sqrt(np.clip(1-rr,0,1));la,lo=np.radians(lat),np.radians(lon)
    y2=y*np.cos(la)-zt*np.sin(la);z2=y*np.sin(la)+zt*np.cos(la);x2=x*np.cos(lo)-z2*np.sin(lo);z3=x*np.sin(lo)+z2*np.cos(lo);U=np.arctan2(x2,z3)/np.pi*1.25+.5;Vv=np.arcsin(np.clip(y2,-1,1))/np.pi*1.25+.5
    t=cv2.remap(z,(np.clip(U,0,1)*1199).astype('f4'),(np.clip(Vv,0,1)*719).astype('f4'),cv2.INTER_AREA);lum=f.max(2);fe=np.clip(lum/.80,0,1.1);csil=np.clip((lum-.90)/.10,0,1)[...,None]
    o=t*fe[...,None]*.92;o=o*(1-csil)+f*csil;feher=np.clip((f[...,2]-f[...,0]*.55)*6-.6,0,1)                    # a kék ujjak előtte maradnak
    a=np.clip((1-np.sqrt(rr))*R/1.5,0,1)*cv2.GaussianBlur(feher,(0,0),.8);return (f*(1-a[...,None])+o*a[...,None])*255
def holdfeny(im):
    f=im.astype('f4')/255;B,G,R=f[...,0],f[...,1],f[...,2];yy,xx=np.mgrid[0:1920,0:1080].astype('f4');m=((R>1.7*B)&(R>1.9*G)&(xx<440)&(yy>850)&(yy<1330)&(xx>60)).astype('u1');m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((9,9)));n,l,s,_=cv2.connectedComponentsWithStats(m);m=(l==1+np.argmax(s[1:,4])).astype('f4');m=cv2.GaussianBlur(m,(0,0),2)
    m=m*np.clip((np.interp(yy,[850,870,900,1000,1200,1290,1320],[300,338,350,372,396,412,445])-xx)/3,0,1);kz=248+0*yy;sz=60+(yy-850)*.23;u=np.clip((xx-kz-sz*.10)/(sz*.95),0,1)**1.1*np.clip((yy-845)/40,.5,1);L=R*.9+.03;q=np.stack([L*1.25,L*.42,L*.62],2);k=(m*u*.80)[...,None];return (f*(1-k)+q*k)*255
if __name__=='__main__':
    im=cv2.imread('/tmp/b.png');o=holdfeny(im);o=rajzol(o);o=gomb(o,689,1205,48);cv2.imwrite('Banan_tabla.jpg',o.clip(0,255),[1,95]);cv2.imwrite('/tmp/c.jpg',o[540:1380,0:1080].clip(0,255))
