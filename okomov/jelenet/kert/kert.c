#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
#include <omp.h>
typedef struct{char t;float c[3],m[3],r,e[3];int n;float p[8][4];}G;static G g[700];static int n;static const float S[3]={-.42,.58,.70};
static int metsz(const float*o,const float*d,float*T,float*N,const int*L,int k,int arny){int id=-1;float best=*T;
 for(int q=0;q<k;q++){const G*x=g+L[q];float a=x->m[0]-o[0],b=x->m[1]-o[1],c=x->m[2]-o[2],h=a*d[0]+b*d[1]+c*d[2],l=a*a+b*b+c*c;if(l-h*h>x->r*x->r||h+x->r<0||h-x->r>best)continue;
  if(x->t=='E'){float O[3]={-a/x->e[0],-b/x->e[1],-c/x->e[2]},D[3]={d[0]/x->e[0],d[1]/x->e[1],d[2]/x->e[2]};float A=D[0]*D[0]+D[1]*D[1]+D[2]*D[2],Bq=O[0]*D[0]+O[1]*D[1]+O[2]*D[2],C=O[0]*O[0]+O[1]*O[1]+O[2]*O[2]-1,E=Bq*Bq-A*C;if(E<0)continue;float t=(-Bq-sqrtf(E))/A;if(t<1e-3||t>=best)continue;best=t;id=L[q];if(arny)return id;
   for(int i=0;i<3;i++)N[i]=(O[i]+D[i]*t)/x->e[i];float s=1/sqrtf(N[0]*N[0]+N[1]*N[1]+N[2]*N[2]);for(int i=0;i<3;i++)N[i]*=s;}
  else{float t0=1e-3,t1=best;int w=-1;for(int i=0;i<x->n;i++){const float*p=x->p[i];float dn=d[0]*p[0]+d[1]*p[1]+d[2]*p[2],dd=p[3]-(o[0]*p[0]+o[1]*p[1]+o[2]*p[2]);if(fabsf(dn)<1e-9f){if(dd<0){t1=-1;break;}continue;}float t=dd/dn;if(dn<0){if(t>t0){t0=t;w=i;}}else if(t<t1)t1=t;if(t0>=t1)break;}
   if(w>=0&&t0<t1){best=t0;id=L[q];if(arny)return id;memcpy(N,x->p[w],12);}}}
 *T=best;return id;}
static float h2(int a,int b){unsigned u=a*374761393u+b*668265263u;u=(u^(u>>13))*1274126177u;return((u^(u>>16))&1023)/1023.f;}
static float za(float x,float y){int a=floorf(x),b=floorf(y);x-=a;y-=b;x=x*x*(3-2*x);y=y*y*(3-2*y);return(h2(a,b)*(1-x)+h2(a+1,b)*x)*(1-y)+(h2(a,b+1)*(1-x)+h2(a+1,b+1)*x)*y;}
static void fold(float X,float Y,float*c){float x=X*29.6f+500,y=Y*29.6f+245;
#define C(r,g_,b_) {c[0]=r;c[1]=g_;c[2]=b_;}
 float z=za(X*2,Y*2)*.6f+za(X*9,Y*9)*.4f;
 if(x>718&&x<1170&&y>805&&y<948){C(82,84,88);for(int i=0;i<3;i++)c[i]*=.92f+.16f*z;}
 else if(x>939&&x<972&&y>516&&y<=806){C(78,80,85);float u=fmodf(x,16.5f),v=fmodf(y,14);if(u<.6f||v<.6f)for(int i=0;i<3;i++)c[i]*=.75f;}
 else if(((x>925&&x<=939)||(x>=972&&x<986))&&y>516&&y<784){C(236,234,228);for(int i=0;i<3;i++)c[i]*=.86f+.14f*h2((int)(X*40),(int)(Y*40));}
 else if((x>925&&x<986)&&y>=784&&y<=806)C(200,198,192)
 else{C(118,154,66);for(int i=0;i<3;i++)c[i]*=.84f+.32f*z;}}
int main(int a,char**v){FILE*f=fopen(v[1],"r");if(fscanf(f,"%d",&n)!=1)return 1;for(int i=0;i<n;i++){G*x=g+i;if(fscanf(f," %c%f%f%f%f%f%f%f",&x->t,x->c,x->c+1,x->c+2,x->m,x->m+1,x->m+2,&x->r)!=8)return 2;if(x->t=='E'){if(fscanf(f,"%f%f%f",x->e,x->e+1,x->e+2)!=3)return 3;}else{if(fscanf(f,"%d",&x->n)!=1)return 3;for(int k=0;k<x->n;k++)if(fscanf(f,"%f%f%f%f",x->p[k],x->p[k]+1,x->p[k]+2,x->p[k]+3)!=4)return 4;}}fclose(f);
 int W=atoi(v[3]),H=atoi(v[4]),lep=atoi(v[5]);float fov=atof(v[6])*M_PI/180,F=W/2./tan(fov/2);unsigned char*I=malloc(W*H*3);f=fopen(v[2],"r");float o[3],ya,bi;int fr=0;
 float fo;while(fscanf(f,"%f%f%f%f%f%f",o,o+1,o+2,&ya,&bi,&fo)==6){F=W/2./tan(fo*M_PI/360);if(fr++%lep)continue;ya*=M_PI/180;bi*=M_PI/180;float fw[3]={cosf(ya)*cosf(bi),sinf(ya)*cosf(bi),sinf(bi)},rt[3]={-sinf(ya),cosf(ya),0},up[3]={-cosf(ya)*sinf(bi),-sinf(ya)*sinf(bi),cosf(bi)};
  enum{TB=32};
  #pragma omp parallel for schedule(dynamic)
  for(int by=0;by<H;by+=TB){int L[700],A[700];for(int i=0;i<n;i++)A[i]=i;for(int bx=0;bx<W;bx+=TB){
   float px=bx+TB/2-W/2.f,py=by+TB/2-H/2.f,d[3];for(int i=0;i<3;i++)d[i]=fw[i]*F+rt[i]*px-up[i]*py;float l=sqrtf(d[0]*d[0]+d[1]*d[1]+d[2]*d[2]);for(int i=0;i<3;i++)d[i]/=l;float nyil=TB*.75f/F;int k=0;
   for(int i=0;i<n;i++){float q[3]={g[i].m[0]-o[0],g[i].m[1]-o[1],g[i].m[2]-o[2]},h=q[0]*d[0]+q[1]*d[1]+q[2]*d[2],D=sqrtf(fmaxf(0,q[0]*q[0]+q[1]*q[1]+q[2]*q[2]-h*h));if(h+g[i].r>0&&D<g[i].r*1.05f+nyil*(h+g[i].r)*1.05f)L[k++]=i;}
   for(int y=by;y<by+TB&&y<H;y++)for(int x=bx;x<bx+TB&&x<W;x++){float s[3]={0,0,0};for(int aa=0;aa<2;aa++){float px=x+.25f+.5f*aa-W/2.f,py=y+.25f+.5f*aa-H/2.f,d[3];for(int i=0;i<3;i++)d[i]=fw[i]*F+rt[i]*px-up[i]*py;float l=1/sqrtf(d[0]*d[0]+d[1]*d[1]+d[2]*d[2]);for(int i=0;i<3;i++)d[i]*=l;
     float t=1e6,N[3]={0,0,1},c[3];int id=metsz(o,d,&t,N,L,k,0);float tg=d[2]<0?-o[2]/d[2]:1e9;
     if(id<0&&tg>200){float u=fmaxf(0,d[2]);c[0]=196-90*u;c[1]=220-60*u;c[2]=242-14*u;}
     else{float p[3];if(tg<t){t=tg;N[0]=N[1]=0;N[2]=1;fold(o[0]+d[0]*t,o[1]+d[1]*t,c);id=-1;}else{memcpy(c,g[id].c,12);}
      for(int i=0;i<3;i++)p[i]=o[i]+d[i]*t+N[i]*.004f;if(id>=0&&g[id].t=='E'){float z=.8f+.4f*za((p[0]+p[2]*1.3f)*(g[id].r>1?3:12),(p[1]-p[2])*(g[id].r>1?3:12));for(int i=0;i<3;i++)c[i]*=z;}
      if(id>=0&&g[id].c[0]==214&&fabsf(N[2])<.99f){float z=fmodf(p[0]+50,.24f)<.06f||fmodf(p[1]+50,.36f)<.04f?.82f:1;for(int i=0;i<3;i++)c[i]*=z;}
      float nl=N[0]*S[0]+N[1]*S[1]+N[2]*S[2],T2=60,N2[3];if(nl>0&&metsz(p,S,&T2,N2,A,n,1)>=0)nl=0;float q=.58f+.12f*N[2]+(nl>0?.47f*nl:0);for(int i=0;i<3;i++)c[i]=c[i]*q*(i==2&&nl<=0?1.05f:1);}
     for(int i=0;i<3;i++)s[i]+=fminf(255,c[i])/2;}
    for(int i=0;i<3;i++)I[(y*W+x)*3+i]=s[i];}}}
  fwrite(I,3,W*H,stdout);}
 return 0;}
