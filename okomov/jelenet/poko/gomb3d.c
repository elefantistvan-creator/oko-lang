// gcc -O3 -march=native -ffast-math -shared -fPIC gomb3d.c -o gomb3d.so -lm
#include <math.h>
typedef float F;
// s: x y (képpont) r z  cr cg cb  spec emis(r g b)  szor   -> 12 ; nézet: +z befelé. L: fények [dx dy dz r g b] (irány a felszíntől a fény felé), nl
void gombok(F*rgb,F*al,F*zb,int W,int H,const F*s,int n,const F*L,int nl,const F*amb){
 for(int i=0;i<n;i++,s+=12){F X=s[0],Y=s[1],R=s[2],Z=s[3];if(R<.05f)continue;int a=fmaxf(0,floorf(X-R)),b=fminf(W-1,ceilf(X+R)),c=fmaxf(0,floorf(Y-R)),d=fminf(H-1,ceilf(Y+R));F iR=1/R;
  for(int y=c;y<=d;y++)for(int x=a;x<=b;x++){F u=(x-X)*iR,v=(y-Y)*iR,q=u*u+v*v;if(q>1)continue;F w=sqrtf(1-q),zz=Z-w*s[11];int k=y*W+x;if(zz>=zb[k])continue;zb[k]=zz;al[k]=1;
   F nx=u,ny=v,nz=-w,r=amb[0]*(.6f-.4f*ny),g=amb[1]*(.6f-.4f*ny),B=amb[2]*(.6f-.4f*ny),sr=0,sg=0,sb=0;
   for(int l=0;l<nl;l++){const F*e=L+6*l;F t=nx*e[0]+ny*e[1]+nz*e[2];F t2=(t+.25f)/1.25f;if(t2>0){t2*=t2;r+=t2*e[3];g+=t2*e[4];B+=t2*e[5];}
    F hx=e[0],hy=e[1],hz=e[2]-1;F hl=1/sqrtf(hx*hx+hy*hy+hz*hz+1e-6f);F h=(nx*hx+ny*hy+nz*hz)*hl;if(h>0&&t>0){h*=h;h*=h;h*=h;h*=h;h*=h;sr+=h*e[3];sg+=h*e[4];sb+=h*e[5];}
    F f=(1-w);f=f*f*f;if(t>-.35f){F m=f*(t+.35f)*.55f;sr+=m*e[3]*.5f;sg+=m*e[4]*.5f;sb+=m*e[5]*.5f;}}
   F fr=(1-w)*(1-w);rgb[3*k]=s[4]*r+s[7]*sr+s[8]*(.42f+fr*fr*1.25f);rgb[3*k+1]=s[5]*g+s[7]*sg+s[9]*(.42f+fr*fr*1.25f);rgb[3*k+2]=s[6]*B+s[7]*sb+s[10]*(.42f+fr*fr*1.25f);}
 }}
