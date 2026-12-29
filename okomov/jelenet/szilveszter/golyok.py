"""41 zászlós golyó: kigurulnak a takaró alól, szétszaladnak, a végén kirakják a padlón: 2027 (világkoordináta: x, z; padló y=1)"""
import numpy as np
from scipy.optimize import linear_sum_assignment
F,HZ=1700.,960.;RW=.0412;SP=.100;DTG=1/120;TG=10.86;GYUJT=9.16
BETU={'2':["110","001","010","100","111"],'0':["111","101","101","101","111"],'7':["111","001","010","010","010"]}
KET=["111","..1","111","1..","111"];BETU['2']=KET;BETU['7']=["111","..1","..1","..1","..1"]
CEL=[];x0=0;RAC=[]
for ch in "2027":
    for r,sor in enumerate(BETU[ch]):
        for c,v in enumerate(sor):
            if v=='1':
                dx=dy=0
                if ch=='0' and r in(0,4) and c!=1:dx=.10*(1-c);dy=.10*(1 if r==0 else -1)      # lekerekített sarkok
                if ch=='7' and r>1:dx=(-.24,-.48,-.72)[r-2]
                CEL.append(((x0+c+dx),4-r-dy));RAC.append((round(x0*10),r,c))
    x0+=2+1.55
CEL=np.array(CEL);CEL-=(CEL.max(0)+CEL.min(0))/2
# a padlódeszkák iránya a képből mérve: a szám álló szárai a deszkákkal futnak, az alapvonala jobbra, felénk lejt
import os,cv2
RW=.0405;SAR=np.float32([float(q) for q in os.environ.get('SZAM','175,1452,985,1555,75,1642,900,1812').split(',')]).reshape(4,2)   # bal-fent, jobb-fent, bal-lent, jobb-lent a képen
m_=CEL.max(0);HM=cv2.getPerspectiveTransform(np.float32([[-m_[0],m_[1]],[m_[0],m_[1]],[-m_[0],-m_[1]],[m_[0],-m_[1]]]),SAR);q_=cv2.perspectiveTransform(CEL[None].astype('f4'),HM)[0]
CEL=np.c_[(q_[:,0]-540)/(q_[:,1]-HZ),F/(q_[:,1]-HZ)]          # képpont -> padlópont
NG=len(CEL);EL=[(a,b) for a in range(NG) for b in range(a+1,NG) if RAC[a][0]==RAC[b][0] and abs(RAC[a][1]-RAC[b][1])+abs(RAC[a][2]-RAC[b][2])==1 or (RAC[a][0]==RAC[-1][0]==RAC[b][0] and (RAC[a][1:],RAC[b][1:])==((1,2),(2,1)))]
r=np.random.default_rng(12);T0=np.r_[1.58,np.sort(4.46+3.6*r.random(NG-1)**1.25)];M=int(17.0/DTG)
NEV=[('hu','it','de','gb','fr','es','ro')[k%7] for k in range(NG)];NEV[0]='it'
KIL=[0]          # melyik golyó lövi ki a k. rakétát
def szim():
    p=np.c_[r.uniform(-.52,-.02,NG),np.full(NG,4.05)];p[0,0]=-.36;an=r.uniform(-1.05,1.15,NG);an[0]=.62;v0=r.uniform(1.0,2.3,NG);v0[0]=1.35;v=np.zeros((NG,2));el=np.zeros(NG,bool);GX=np.zeros((M,NG));GZ=np.zeros((M,NG));R=np.stack([np.linalg.qr(r.normal(size=(3,3)))[0] for _ in range(NG)]);R[np.linalg.det(R)<0,:,0]*=-1;GM=np.zeros((M,NG,3,3),'f4');cel=None;ti=GYUJT+r.uniform(-.5,.35,NG)
    for i in range(M):
        t=i*DTG;uj=(~el)&(t>=T0);el|=uj;v[uj]=np.c_[np.sin(an)*v0,-np.maximum(np.cos(an),.35)*v0][uj]
        bent=el&(p[:,1]>3.78);v[bent,1]=np.minimum(v[bent,1],-.9);v[bent,0]*=.97
        if cel is None and t>=GYUJT-.5:
            D=((p[:,None]-CEL[None])**2).sum(2);cel=CEL[linear_sum_assignment(D)[1]]
        v*=np.exp(-.55*DTG)
        if cel is not None:
            g=(t>=ti)&el;w=5.2;h=np.clip((t-ti)/.35,0,1)[:,None];a=(w*w*(cel-p)-2*.92*w*v);an_=np.linalg.norm(a,axis=1,keepdims=True);a*=np.minimum(1,9/np.maximum(an_,1e-6));v=np.where(g[:,None],v+a*h*DTG,v)
        p0=p.copy();p=p+v*DTG*el[:,None]
        for _ in range(3):                    # ütközések
            d=p[:,None]-p[None];l=np.sqrt((d**2).sum(2))+np.eye(NG)*9;ok=el[:,None]&el[None]&(p[:,None,1]<3.8)&(p[None,:,1]<3.8);mi=2*RW*(1-(0 if t<TG-.65 else .5*min(1,(t-TG+.65)/.3)));o=np.where(ok&(l<mi),mi-l,0);n=d/l[...,None];dp=(n*o[...,None]).sum(1)*.5;p=p+dp
            rel=((v[:,None]-v[None])*n).sum(2);im=np.where((o>0)&(rel<0),-rel*.82,0);v=v+(n*im[...,None]).sum(1)*(1/3 if _ else .6)
        lim=.295*p[:,1]-RW;ki=np.abs(p[:,0])>lim;be=el&(p[:,1]<3.8);k=ki&be;v[k,0]=-np.sign(p[k,0])*np.abs(v[k,0])*.7;p[k,0]=np.sign(p[k,0])*lim[k]
        k=be&(p[:,1]<1.93);v[k,1]=np.abs(v[k,1])*.7;p[k,1]=1.93;k=be&(p[:,1]>3.62)&(v[:,1]>0);v[k,1]*=-.6
        if cel is not None and t>TG-.55:q=1-np.exp(-DTG/.07);p=np.where(el[:,None],p+(cel-p)*q,p);v*=.9
        # gördülés: tengely merőleges az útra
        s=p-p0;L=np.linalg.norm(s,axis=1);th=L/RW
        if cel is not None and t>TG-.45:th=th*0
        ax=np.zeros((NG,3));m=L>1e-7;ax[m,0]=s[m,1]/L[m];ax[m,2]=-s[m,0]/L[m]        # x jobbra, y le, z befelé
        K=np.zeros((NG,3,3));K[:,0,1]=-ax[:,2];K[:,0,2]=ax[:,1];K[:,1,0]=ax[:,2];K[:,1,2]=-ax[:,0];K[:,2,0]=-ax[:,1];K[:,2,1]=ax[:,0]
        Q=np.eye(3)+np.sin(th)[:,None,None]*K+(1-np.cos(th))[:,None,None]*(K@K);R=Q@R
        GX[i],GZ[i],GM[i]=p[:,0],p[:,1],R
    return GX,GZ,GM,cel
GX,GZ,GM,cel=szim()
# a végén minden zászló szépen szembefordul
from scipy.spatial.transform import Rotation as Ro,Slerp
i0,i1=int((TG-.95)/DTG),int((TG+.1)/DTG);A=Ro.from_matrix(GM[i0]);B=Ro.from_euler('xyz',np.c_[np.full(NG,8.),r.uniform(-14,14,NG),r.uniform(-9,9,NG)],degrees=True).as_matrix()
B[...,2]*=1
for k in range(NG):
    if np.linalg.det(B[k])<0:B[k][:,2]*=-1
    sl=Slerp([0,1],Ro.from_matrix(np.stack([A[k].as_matrix(),B[k]])));u=np.clip((np.arange(i0,M)-i0)/(i1-i0),0,1);u=u*u*(3-2*u);GM[i0:,k]=sl(u).as_matrix()
if __name__=='__main__':
    for t in(TG-1,TG-.6,TG-.3,TG,TG+.4):i=int(t/DTG);print(t,np.abs(np.c_[GX[i],GZ[i]]-cel).max().round(3))
    i=int(15/DTG);print(NG,(GX[i]/GZ[i]*F+540).min(),(GX[i]/GZ[i]*F+540).max(),(HZ+F/GZ[i]).min(),(HZ+F/GZ[i]).max())
# minden rakétához olyan golyó, amelyik már kint gurul
IDOK=[5.72, 5.98, 6.34, 6.62, 7.0, 7.27, 7.7, 8.1, 8.45, 8.8, 9.18, 9.52]
for ts in[t-.40 for t in IDOK]:
    i=int(ts/DTG);j=[k for k in range(1,NG) if T0[k]<ts-.25 and k not in KIL and GZ[i,k]<3.6];KIL.append(j[int(r.integers(len(j)))] if j else KIL[-1])
