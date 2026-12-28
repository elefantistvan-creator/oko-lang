#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
typedef struct{double a[3],b[3],c[3],r;}Box; Box B[400];int n;double R[3];
#define ABL(y,z) ((z)<200&&(((y)>150&&(y)<290&&(z)>5)||((y)>496&&(y)<572&&(z)>5)||((y)>610&&(y)<803&&(z)>85)))
static int hit(const double*o,const double*d,double*T,double*N,double*C){double best=1e9;int id=-1;
 for(int i=0;i<3;i++){double t;if(d[i]>1e-9)t=(R[i]-o[i])/d[i];else if(d[i]<-1e-9)t=-o[i]/d[i];else continue;if(t<best){best=t;id=1000+i*2+(d[i]>0);N[0]=N[1]=N[2]=0;N[i]=d[i]>0?-1:1;}}
 double p[3];for(int i=0;i<3;i++)p[i]=o[i]+d[i]*best;
 if(id>=1004){ if(id==1004){int k=((int)floor(p[0]/60)+(int)floor(p[1]/60))&1;double q=fmod(p[0],60),w=fmod(p[1],60);double s=(q<.8||w<.8)?.8:1;C[0]=226*s;C[1]=210*s;C[2]=184*s;}else{C[0]=250;C[1]=248;C[2]=244;}}
 else{C[0]=226;C[1]=216;C[2]=200; if(id==1000&&ABL(p[1],p[2])){C[0]=255;C[1]=252;C[2]=235;}}
 for(int k=0;k<n;k++){Box*x=B+k;double O[3]={o[0],o[1],o[2]},D[3]={d[0],d[1],d[2]};double c=1,s=0;if(x->r!=0){c=cos(x->r*M_PI/180);s=sin(x->r*M_PI/180);double mx=(x->a[0]+x->b[0])/2,my=(x->a[1]+x->b[1])/2,u=o[0]-mx,v=o[1]-my;O[0]=c*u+s*v+mx;O[1]=-s*u+c*v+my;D[0]=c*d[0]+s*d[1];D[1]=-s*d[0]+c*d[1];}
  double t0=1e-4,t1=best;int ax=-1;for(int i=0;i<3&&t0<t1;i++){if(fabs(D[i])<1e-12){if(O[i]<x->a[i]||O[i]>x->b[i])t1=-1;continue;}double u=(x->a[i]-O[i])/D[i],v=(x->b[i]-O[i])/D[i];if(u>v){double q=u;u=v;v=q;}if(u>t0){t0=u;ax=i;}if(v<t1)t1=v;}
  if(ax>=0&&t0<t1&&t0<best){best=t0;id=k;double M[3]={0,0,0};M[ax]=D[ax]>0?-1:1;N[0]=c*M[0]-s*M[1];N[1]=s*M[0]+c*M[1];N[2]=M[2];memcpy(C,x->c,24);}}
 *T=best;return id;}
int main(int c,char**v){/*ter cx cy cz irany fov w h pano ki*/
 FILE*f=fopen(v[1],"r");if(fscanf(f,"%lf%lf%lf%d",R,R+1,R+2,&n)!=4)return 1;for(int i=0;i<n;i++)if(fscanf(f,"%lf%lf%lf%lf%lf%lf%lf%lf%lf%lf",B[i].a,B[i].a+1,B[i].a+2,B[i].b,B[i].b+1,B[i].b+2,B[i].c,B[i].c+1,B[i].c+2,&B[i].r)!=10)return 2;fclose(f);
 double o[3]={atof(v[2]),atof(v[3]),atof(v[4])},ya=atof(v[5])*M_PI/180,fov=atof(v[6])*M_PI/180;int w=atoi(v[7]),h=atoi(v[8]),pn=atoi(v[9]);unsigned char*I=malloc(w*h*3);
 double F=pn?w/fov:w/2./tan(fov/2);double L[3]={-.80,-.28,.53};
 for(int y=0;y<h;y++)for(int x=0;x<w;x++){double S[3]={0,0,0};for(int a=0;a<4;a++){double px=x+.25+.5*(a&1)-w/2.,py=y+.25+.5*(a>>1)-h*.43;double d[3];
  if(pn){double t=ya+px/F;d[0]=cos(t);d[1]=sin(t);}else{d[0]=cos(ya)-sin(ya)*px/F;d[1]=sin(ya)+cos(ya)*px/F;}d[2]=-py/F;double l=sqrt(d[0]*d[0]+d[1]*d[1]+d[2]*d[2]);for(int i=0;i<3;i++)d[i]/=l;
  double T,N[3],C[3];int id=hit(o,d,&T,N,C);double q=.62+.22*fabs(N[0])+.10*fabs(N[1])+.30*(N[2]>0?N[2]:0);if(id==1005)q=.95;
  double p[3];for(int i=0;i<3;i++)p[i]=o[i]+d[i]*T+N[i]*.05;double nl=N[0]*L[0]+N[1]*L[1]+N[2]*L[2];
  if(nl>0){double t2,N2[3],C2[3];int j=hit(p,L,&t2,N2,C2);if(j==1000){double yy=p[1]+L[1]*t2,zz=p[2]+L[2]*t2;if(ABL(yy,zz))q+=.33;}}
  for(int i=0;i<3;i++)S[i]+=fmin(255,C[i]*q)/4;}for(int i=0;i<3;i++)I[(y*w+x)*3+i]=S[i];}
 f=fopen(v[10],"wb");fprintf(f,"P6 %d %d 255\n",w,h);fwrite(I,3,w*h,f);fclose(f);return 0;}
