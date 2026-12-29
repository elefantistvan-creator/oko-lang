// gcc -O3 -march=native -ffast-math -shared -fPIC raj.c -o raj.so -lm
#include <math.h>
#include <string.h>
typedef float F;
// additív, élsimított vonal gauss-keresztmetszettel; seg: x0 y0 x1 y1 w r0 g0 b0 r1 g1 b1 z0(mélység) ; tak: takarási mélység
void vonal(F*im,int W,int H,const F*s,int n,const F*tak){
 for(int i=0;i<n;i++,s+=12){F x0=s[0],y0=s[1],x1=s[2],y1=s[3],w=s[4];F dx=x1-x0,dy=y1-y0,l=sqrtf(dx*dx+dy*dy)+1e-4f;
  // egységnyi energia hosszonként: gyors szikra halványabb
  F R=w*2.6f+1;int a=fmaxf(0,floorf(fminf(x0,x1)-R)),b=fminf(W-1,ceilf(fmaxf(x0,x1)+R)),c=fmaxf(0,floorf(fminf(y0,y1)-R)),d=fminf(H-1,ceilf(fmaxf(y0,y1)+R));
  F iw=1/(2*w*w);
  for(int y=c;y<=d;y++)for(int x=a;x<=b;x++){F u=((x-x0)*dx+(y-y0)*dy)/(l*l);u=u<0?0:u>1?1:u;F ex=x-x0-u*dx,ey=y-y0-u*dy,q=(ex*ex+ey*ey)*iw;if(q>6)continue;
   int k=y*W+x;if(tak[k]<s[11])continue;F e=expf(-q);F*p=im+3*k;p[0]+=e*(s[5]+(s[8]-s[5])*u);p[1]+=e*(s[6]+(s[9]-s[6])*u);p[2]+=e*(s[7]+(s[10]-s[7])*u);}
 }}
// konfetti: négyszögek (8 koord), szín 3, fedettség 1, mélység 1 -> premultiplikált réteg; 3x3 almintás élsimítás
void lapok(F*rgb,F*al,int W,int H,const F*s,int n,const F*tak){
 for(int i=0;i<n;i++,s+=13){F mx=1e9,Mx=-1e9,my=1e9,My=-1e9;for(int k=0;k<4;k++){mx=fminf(mx,s[2*k]);Mx=fmaxf(Mx,s[2*k]);my=fminf(my,s[2*k+1]);My=fmaxf(My,s[2*k+1]);}
  int a=fmaxf(0,floorf(mx)),b=fminf(W-1,ceilf(Mx)),c=fmaxf(0,floorf(my)),d=fminf(H-1,ceilf(My));
  for(int y=c;y<=d;y++)for(int x=a;x<=b;x++){if(tak[y*W+x]<s[12])continue;int t=0;
   for(int v=0;v<4;v++)for(int u=0;u<4;u++){F px=x+(u+.5f)/4-.5f,py=y+(v+.5f)/4-.5f;int po=0,ne=0;for(int k=0;k<4;k++){int j=(k+1)&3;F e=(s[2*j]-s[2*k])*(py-s[2*k+1])-(s[2*j+1]-s[2*k+1])*(px-s[2*k]);if(e>0)po++;else ne++;}if(!po||!ne)t++;}
   if(!t)continue;F f=t/16.f*s[11];int k=y*W+x;rgb[3*k]=rgb[3*k]*(1-f)+s[8]*f;rgb[3*k+1]=rgb[3*k+1]*(1-f)+s[9]*f;rgb[3*k+2]=rgb[3*k+2]*(1-f)+s[10]*f;al[k]=al[k]*(1-f)+f;}
 }}
