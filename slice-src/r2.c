// Small path tracer that bakes the kitchen scene and the knife. usage: r mode W H spp out.raw   mode 0 scene, 1 knife across, 2 knife along
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
typedef struct{float x,y,z;}V;
static inline V v(float x,float y,float z){return (V){x,y,z};}
static inline V add(V a,V b){return v(a.x+b.x,a.y+b.y,a.z+b.z);}
static inline V sub(V a,V b){return v(a.x-b.x,a.y-b.y,a.z-b.z);}
static inline V mul(V a,float s){return v(a.x*s,a.y*s,a.z*s);}
static inline V mm(V a,V b){return v(a.x*b.x,a.y*b.y,a.z*b.z);}
static inline float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}
static inline float len(V a){return sqrtf(dot(a,a));}
static inline V nrm(V a){return mul(a,1/len(a));}
static inline V crs(V a,V b){return v(a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x);}
static inline V mix(V a,V b,float t){return add(mul(a,1-t),mul(b,t));}
static inline float cl(float x,float a,float b){return x<a?a:x>b?b:x;}
static inline float ss(float a,float b,float x){x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x);}
static __thread unsigned long long rs;
static inline float rnd(){rs^=rs<<13;rs^=rs>>7;rs^=rs<<17;return (rs>>40)/16777216.f;}
static inline float hs(int x,int y,int z){unsigned h=x*374761393u+y*668265263u+z*2147483647u*3u;h=(h^(h>>13))*1274126177u;return ((h^(h>>16))&0xffffff)/16777216.f;}
static float ns(float x,float y,float z){int a=floorf(x),b=floorf(y),c=floorf(z);x-=a;y-=b;z-=c;x=x*x*(3-2*x);y=y*y*(3-2*y);z=z*z*(3-2*z);
#define L(p,q,t) ((p)+((q)-(p))*(t))
 return L(L(L(hs(a,b,c),hs(a+1,b,c),x),L(hs(a,b+1,c),hs(a+1,b+1,c),x),y),L(L(hs(a,b,c+1),hs(a+1,b,c+1),x),L(hs(a,b+1,c+1),hs(a+1,b+1,c+1),x),y),z);}
static float fb(float x,float y,float z){return ns(x,y,z)*.55f+ns(x*2.1f,y*2.1f,z*2.1f)*.28f+ns(x*4.3f,y*4.3f,z*4.3f)*.17f;}
static float rbox(V p,V b,float r){float x=fabsf(p.x)-b.x+r,y=fabsf(p.y)-b.y+r,z=fabsf(p.z)-b.z+r;float o=len(v(fmaxf(x,0),fmaxf(y,0),fmaxf(z,0)));return o+fminf(fmaxf(x,fmaxf(y,z)),0)-r;}
static float ell(V p,V r){float k0=len(v(p.x/r.x,p.y/r.y,p.z/r.z)),k1=len(v(p.x/(r.x*r.x),p.y/(r.y*r.y),p.z/(r.z*r.z)));return k1<1e-6?-fminf(r.x,r.y):k0*(k0-1)/k1;}
static V ry(V p,float a){float c=cosf(a),s=sinf(a);return v(c*p.x-s*p.z,p.y,s*p.x+c*p.z);}
static V rx(V p,float a){float c=cosf(a),s=sinf(a);return v(p.x,c*p.y-s*p.z,s*p.y+c*p.z);}
static V rz(V p,float a){float c=cosf(a),s=sinf(a);return v(c*p.x-s*p.y,s*p.x+c*p.y,p.z);}
enum{M_POT=40,M_JAR,M_T=1,M_B,M_SH,M_PL,M_TO,M_ST,M_LE,M_LH,M_LF,M_BOWL,M_CH,M_BL,M_HA,M_BR,M_SALT,M_WALL,M_CAN,M_PT,M_DN,M_XB,M_DI,M_MU,M_HE,M_RG,M_AP,M_GND};
typedef struct{int t;V c;float s,a,b;}O;
static O ob[80];static int NO=0;
static float EL=70,CD=3.6f,HW=1.87f,CX=540,CY=1253;
static V gp(float sx,float sy,float y0){float a=EL*M_PI/180,S=sinf(a),C=cosf(a),k=540*CD/HW;V cp=v(0,CD*S,CD*C),f=v(0,-S,-C),U=v(0,C,-S);V d=add(f,add(mul(v(1,0,0),(sx-CX)/k),mul(U,-(sy-CY)/k)));return add(cp,mul(d,(y0-cp.y)/d.y));}
static void put(int t,V c,float s,float a,float b){ob[NO++]=(O){t,c,s,a,b};}
static void leaf(V b,float s,float a,float bend){put(M_LF,add(b,v(cosf(a)*s*.92f,0,-sinf(a)*s*.92f)),s,a,bend);}
static void sprig(float x,float y,float s,float a){V b=gp(x,y,.05f);for(int i=0;i<3;i++)leaf(b,s*(i==1?1.1f:.92f),a+i*2.1f,.25f);}
static V CL[8];static int NC=0;static float CLI=.25f;
static void candle(float x,float y,float s,float h){V c=gp(x,y,0);put(M_CAN,c,s,0,h);CL[NC++]=add(c,v(0,h+.13f,0));}
static void sprg2(float x,float y,float s,float a){V b=gp(x,y,.03f);for(int i=0;i<5;i++){V q=add(b,v(cosf(a)*s*.62f*i,0,-sinf(a)*s*.62f*i));leaf(q,s*(1-.1f*i),a+(i%2?.85f:-.85f),.15f);}leaf(add(b,v(cosf(a)*s*3.1f,0,-sinf(a)*s*3.1f)),s*.6f,a,.15f);}
static void petal(float x,float y,float s,float a){put(M_PT,gp(x,y,.035f),s,a,.5f);}
static void props(void){
 candle(118,800,.17f,.42f);candle(232,735,.125f,.22f);candle(968,790,.17f,.34f);candle(985,1760,.15f,.26f);candle(92,1800,.15f,.20f);
 sprg2(20,960,.13f,1.05f);sprg2(1010,930,.13f,-1.25f);sprg2(890,745,.12f,2.6f);sprg2(200,1700,.13f,-.5f);sprg2(830,1800,.13f,3.5f);sprg2(40,2150,.15f,.5f);sprg2(1010,2190,.15f,2.5f);
 petal(330,760,.075f,.4f);petal(85,1120,.07f,2.1f);petal(1020,1180,.08f,1.2f);petal(1000,1420,.065f,4.0f);petal(70,1480,.075f,5.1f);petal(250,1800,.07f,.9f);petal(800,1700,.07f,2.7f);petal(770,770,.06f,5.5f);petal(330,2090,.075f,3.3f);petal(745,2130,.075f,.2f);}
static int TH=0;static V BGC={.10f,.12f,.16f};
static void thing(int k){TH=k;int t[]={M_LE,M_TO,M_CH,M_CAN,M_XB,M_DN,M_DI,M_MU,M_HE,M_RG,M_AP};float z[]={.62f,.72f,.95f,.36f,.72f,.80f,.60f,.80f,.80f,.75f,.75f};float an[]={.5f,.4f,.6f,0,0,.3f,.65f,0,0,.5f,.4f};
 V bg[]={{.10f,.22f,.42f},{.16f,.30f,.14f},{.62f,.50f,.30f},{.16f,.09f,.20f},{.06f,.22f,.14f},{.20f,.42f,.48f},{.04f,.30f,.16f},{.16f,.26f,.10f},{.62f,.42f,.42f},{.25f,.04f,.08f},{.28f,.40f,.55f}};BGC=bg[k];
 put(t[k],v(0,k==2?.12f:0,0),z[k],an[k],k==3?.95f:0);if(k==3){CL[NC++]=v(0,1.12f,0);CLI=.5f;}EL=34;CD=6;HW=k==3?1.15f:1.18f;CX=540;CY=k==3?760:k==2?560:690;CX=k==2?590:540;}
static int mode;
static float knife(V p,int*m){ // blade along x, edge on y=0, spine up. tip +x
 float x=p.x,y=p.y,z=p.z;
 float edge=x>.55f?.20f*powf((x-.55f)/.68f,2.4f):0, spine=.27f-(x>.7f?.07f*powf((x-.7f)/.53f,2):0);
 float d2=fmaxf(fmaxf(edge-y,y-spine),fmaxf(-1.06f-x,x-1.23f));
 float th=.004f+.016f*cl((y-edge)/.2f,0,1);
 float bl=fmaxf(d2*.8f,fabsf(z)-th)*.7f;
 V q=sub(p,v(-1.085f,.135f,0));float br=rbox(q,v(.035f,.125f,.034f),.018f);
 q=sub(p,v(-1.31f,.15f+.02f*sinf((x+1.3f)*9),0));float ha=rbox(q,v(.20f,.085f-.014f*cosf((x+1.31f)*14),.042f),.038f);
 float rv=1e9;for(int i=-1;i<=1;i++){V k=sub(p,v(-1.31f+i*.115f,.15f,0));float r=fmaxf(hypotf(k.x,k.y)-.021f,fabsf(k.z)-.046f);rv=fminf(rv,r);}
 float d=bl;*m=M_BL;if(br<d){d=br;*m=M_BR;}if(ha<d){d=ha;*m=M_HA;}if(rv<d){d=rv;*m=M_BR;}return d;}
static V kp(V p){float a=mode==2?.42f:1.0f;if(mode==2)p=v(-p.z,p.y,p.x); /* handle toward viewer */ float c=cosf(a),s=sinf(a);/* lean back */ if(mode==2)return v(p.x,c*p.y+s*p.z,-s*p.y+c*p.z);return v(p.x,c*p.y-s*p.z,s*p.y+c*p.z);}
static float obj(const O*o,V p){V q=sub(p,o->c);float s=o->s;
 switch(o->t){
 case M_TO:{q=ry(q,o->a);q.y-=s*.80f;float a=atan2f(q.z,q.x),r=hypotf(q.x,q.z);float lob=1+.035f*cosf(a*5)*ss(0,.8,r/s);float d=ell(v(q.x/lob,q.y+.0f,q.z/lob),v(s,s*.82f,s));d+=.10f*s*expf(-(r*r)/(s*s*.05f))*(q.y>0);
   return d*.8f;}
 case M_CAN:{float r=hypotf(q.x,q.z),h=o->b;h-=.05f*s*cosf(3*atan2f(q.z,q.x))*ss(.5f*s,s,r)-.25f*s*(1-ss(0,.9f*s,r))*-1;float dx=r-s+.02f,dy=fabsf(q.y-h*.5f)-h*.5f+.02f;float d=fminf(fmaxf(dx,dy),0)+hypotf(fmaxf(dx,0),fmaxf(dy,0))-.02f;float w=fmaxf(r-.010f,fabsf(q.y-h-.03f)-.05f);return fminf(d,w)*.75f;}
 case M_PT:{q=ry(q,o->a);q.y-=.55f*(q.x*q.x+q.z*q.z)/s;float w=hypotf(q.x*.85f,q.z)-s*(.8f+.12f*cosf(2*atan2f(q.z,q.x)));return fmaxf(w*.6f,fabsf(q.y)-.005f)*.6f;}
 case M_DN:{q=ry(q,o->a);q.y-=s*.36f;float r=hypotf(q.x,q.z),a=atan2f(q.z,q.x);float R0=s*.37f;if(q.y>s*(.02f+.05f*sinf(a*5)+.03f*sinf(a*11)))R0+=.022f;return (hypotf(r-s*.62f,q.y)-R0)*.8f;}
 case M_XB:{q.y-=s*.8f;float d=len(q)-s*.8f;V k=rz(q,-.5f);float c=fmaxf(hypotf(k.x,k.z)-s*.15f,fabsf(k.y-s*.84f)-s*.09f);float t=hypotf(hypotf(k.x,k.y-s*1.02f)-s*.09f,k.z)-s*.018f;return fminf(d,fminf(c,t))*.9f;}
 case M_DI:{q=ry(q,o->a);q.y-=s*.6f;return rbox(q,v(s*.6f,s*.6f,s*.6f),s*.13f);}
 case M_MU:{float r=hypotf(q.x,q.z);float st=s*(.20f+.10f*expf(-q.y/(s*.2f)));float d=fmaxf(r-st,fabsf(q.y-s*.42f)-s*.42f)-.02f;V k=v(q.x,q.y-s*.72f,q.z);float c=ell(k,v(s*.78f,s*.58f,s*.78f));c=fmaxf(c,-k.y-s*.03f+0.10f*r*r/s)-.01f;return fminf(d,c)*.7f;}
 case M_HE:{q=rx(q,.55f);q.y-=s*.80f;float x=fabsf(q.x)/s*.9f,y=q.y/s*.9f+.55f;float d;if(x+y>1){d=hypotf(x-.25f,y-.75f)-.35355f;}else{float k=fmaxf(x+y,0)*.5f;float a=x*x+(y-1)*(y-1),b=(x-k)*(x-k)+(y-k)*(y-k);d=sqrtf(fminf(a,b))*(x-y>0?1:-1);}d*=s/.9f;float th=s*.30f;float u=d+th*.9f;return (hypotf(fmaxf(u,0),q.z)+fminf(u,0)-th*.9f)*.7f;}
 case M_RG:{q=ry(q,o->a);q=rx(q,.25f);q.y-=s*.72f;float d=hypotf(hypotf(q.x,q.y)-s*.60f,q.z*.8f)-s*.065f;V k=v(q.x,q.y-s*.80f,q.z);float r=hypotf(k.x,k.z),a=atan2f(k.z,k.x);r*=cosf(fmodf(a+6.2832f,.7854f)-.3927f);float g=fmaxf(fmaxf(r*.72f+k.y*.69f-s*.19f,r*.66f-k.y*.75f-s*.135f),k.y-s*.11f);return fminf(d,g)*.8f;}
 case M_AP:{q=ry(q,o->a);q.y-=s*.66f;float r=hypotf(q.x,q.z);float k=1+.10f*q.y/s;float d=hypotf(r/k-s*.30f,q.y*.97f)-s*.52f;if(r<s*.30f)d=fmaxf(d,0)*1+fminf(d,0);V t=v(q.x-.10f*(q.y-s*.4f),q.y-s*.55f,q.z);float w=fmaxf(hypotf(t.x,t.z)-s*.03f,fabsf(t.y)-s*.24f);return fminf(d,w)*.75f;}
 case M_LE:{q=ry(q,o->a);q.y-=s*.8f;float d=ell(q,v(s*1.12f,s*.82f,s*.82f));float e=len(sub(v(fabsf(q.x),q.y,q.z),v(s*1.12f,0,0)))-s*.12f;float k=s*.35f,h=cl(.5f+.5f*(e-d)/k,0,1);d=L(e,d,h)-k*h*(1-h);return d*.85f;}
 case M_LH:{q=ry(q,o->a);q=rx(q,-.35f);q.y-=s*.55f;float d=ell(q,v(s,s*.95f,s));return fmaxf(d,q.y)-.006f;}
 case M_LF:{q=ry(q,o->a);q.y-=.10f*s*0+o->b*s*(1-q.x*q.x/(s*s))*.6f;q.y-=.35f*fabsf(q.z)*.7f;float w=s*.50f*powf(cl(1-powf(fabsf(q.x)/s,2.0f),0,1),.8f)*(1-.25f*q.x/s);float d=fmaxf(fabsf(q.z)-w,fabsf(q.x)-s);d=fmaxf(d*.6f,fabsf(q.y)-.014f*(1-fabsf(q.z)/(w+.01f)*.6f))-.004f;return d*.55f;}
 case M_BOWL:{float r=hypotf(q.x,q.z);float d=fabsf(len(sub(q,v(0,s*1.02f,0)))-s)-.014f;d=fmaxf(d,q.y-s*.72f);return fminf(d,hypotf(r-s*.955f,q.y-s*.72f)-.022f)*.8f;}
 case M_POT:case M_JAR:{float h=o->t==M_JAR?s*1.25f:s*.95f,r=hypotf(q.x,q.z),R=s*(o->t==M_JAR?.86f:.66f+.24f*q.y/h);float dx=r-R,dy=fabsf(q.y-h*.5f)-h*.5f;float d=fminf(fmaxf(dx,dy),0)+hypotf(fmaxf(dx,0),fmaxf(dy,0))-.02f;dx=r-s*(o->t==M_JAR?.80f:1.0f);dy=fabsf(q.y-h)-(o->t==M_JAR?s*.10f:s*.12f);float e=fminf(fmaxf(dx,dy),0)+hypotf(fmaxf(dx,0),fmaxf(dy,0))-.015f;return fminf(d,e)*.85f;}
 case M_CH:{q=ry(q,o->a);float t=cl((q.x/s+1)*.5f,0,1);float yy=.09f*s*sinf(t*3.1f);float r=s*.11f*(1-powf(t,2.5f)*.93f);V c=v(cl(q.x,-s,s),0,yy*2.2f);float d=len(sub(q,c))-r;float st=len(sub(q,v(cl(q.x,-s*1.3f,-s),.01f,0)))-s*.028f;return fminf(d,st)*.75f;}
 }return 1e9;}
#define SY .16f
static float map(V p,int*id,int*oi){float d=1e9;int m=0;
 if(mode==1||mode==2){int k;V q=kp(p);q.y/=1.12f;d=knife(q,&k)*.8f;*id=k;return d;}
 if(mode==3){float b=rbox(v(p.x,p.y+.24f,p.z+.1f),v(4,.24f,.49f),.03f);if(b<d){d=b;m=M_SH;}b=rbox(v(p.x,p.y-.2f,p.z+.50f),v(4,.45f,.06f),.01f);if(b<d){d=b;m=M_WALL;}
  for(int i=-2;i<=2;i++){V q=v(p.x-i*.70f,p.y,p.z);float r=hypotf(q.x,q.z);if(r>.5f){if(r-.36f<d){d=r-.36f;m=M_PL;}continue;}float h=.03f+.04f*ss(.22f,.31f,r);b=(fmaxf(fabsf(q.y-h)-.012f,r-.318f)-.01f)*.75f;if(b<d){d=b;m=M_PL;}}*id=m;return d;}
 if(mode>=4){d=p.y*.95f;if(p.z<-1.6f)d=fminf(d,hypotf(0,p.y));m=M_GND;}else{
 {float pl=.74f,z=p.z+.2f;float e=fabsf(z/pl-roundf(z/pl))*pl;d=(p.y+.010f*(1-ss(0,.012f,e)))*.9f;m=M_T;}
 {V q=v(p.x,p.y-.065f,p.z);float b=rbox(q,v(1.215f,.065f,1.215f),.022f);if(b<d){d=b;m=M_B;}}}
 for(int i=0;i<NO;i++){float bd=len(sub(p,add(ob[i].c,v(0,ob[i].s*.6f,0))))-ob[i].s*1.55f-(ob[i].t==M_CAN?ob[i].b:0);if(bd>.12f){if(bd<d){d=bd;m=ob[i].t;*oi=i;}continue;}float b=obj(&ob[i],p);if(b<d){d=b;m=ob[i].t;*oi=i;}}
 *id=m;return d;}
static int march(V o,V d,float mx,float*t,int*id,int*oi){float s=.002f;for(int i=0;i<150&&s<mx;i++){float h=map(add(o,mul(d,s)),id,oi);if(h<.0006f*(1+s*.4f)){*t=s;return 1;}s+=h;if(d.y>0&&o.y+d.y*s>1.3f&&!mode)return 0;}return 0;}
static V grad(V p){float e=.0012f;int a,b;float x=map(v(p.x+e,p.y,p.z),&a,&b)-map(v(p.x-e,p.y,p.z),&a,&b),y=map(v(p.x,p.y+e,p.z),&a,&b)-map(v(p.x,p.y-e,p.z),&a,&b),z=map(v(p.x,p.y,p.z+e),&a,&b)-map(v(p.x,p.y,p.z-e),&a,&b);return nrm(v(x,y,z));}
static V sky(V d){float u=d.x/(d.y+.25f),w=d.z/(d.y+.25f);V c=mix(v(.030,.026,.030),v(.075,.075,.10),cl(d.y,0,1));
 if(mode>=4)c=v(.34,.33,.34);
 if(d.y>.02f){c=add(c,mul(v(1.9,1.25,.70),ss(.35,0,fabsf(u+1.0f)-.45f)*ss(.35,0,fabsf(w+.6f)-.7f)*(mode>=4?1.3f:1)));c=add(c,mul(v(.28,.36,.55),ss(.4,0,fabsf(u-1.1f)-.25f)*ss(.4,0,fabsf(w+.2f)-.8f)));}
 if(mode==1||mode==2){float q=d.x*.7f+d.y*.9f-d.z*.8f;float k=.35f+1.6f*ss(.1,.95,sinf(q*5.5f+.6f));c=add(mul(c,k),mul(v(.42,.36,.31),k));}
 return c;}
static V wood(float x,float y,float z,V a,V b,float pl){float i=floorf(z/pl);float o=hs((int)i,3,7);float g=fb(x*.9f+o*30,y*8,z*9+o*9);float rg=.5f+.5f*sinf((g*7+z*7)*3.f);float f=ns(x*5+o*20,y*60,z*120);V c=mix(a,b,cl(rg*.45f+f*.38f+o*.28f,0,1));float e=fabsf(z/pl-roundf(z/pl))*pl;return mul(c,.5f+.5f*ss(.0,.008,e));}
static void mat(int id,int oi,V p,V*n,V*al,float*f0,float*ro,int*met){*met=0;*f0=.04f;*ro=.1f;V c=v(.5,.5,.5);const O*o=&ob[oi];V q=sub(p,o->c);float s=o->s;
 switch(id){
 case M_T:{c=wood(p.x*.8f,0,p.z+.2f,v(.125,.058,.030),v(.050,.022,.012),.74f);*ro=.22f;*f0=.045f;n->x+=(fb(p.x*3,p.z*26,1)-.5f)*.05f;n->z+=(fb(p.x*3,p.z*26,7)-.5f)*.07f;*n=nrm(*n);break;}
 case M_GND:c=mul(BGC,.9f+.2f*fb(p.x*2,p.z*2,3));*ro=.5f;*f0=.02f;break;
 case M_B:{float e=fmaxf(fabsf(p.x),fabsf(p.z));float g=fb(p.x*2.2f,p.z*2.2f,3);float ve=ss(.035f,.0f,fabsf(fb(p.x*1.3f+g,p.z*1.3f-g,9)-.5f));c=mix(v(.016,.017,.020),v(.034,.034,.038),g);c=add(c,mul(v(.10,.09,.08),ve*.55f));*ro=.12f;*f0=.05f;if(p.y>.1f&&fabsf(e-1.12f)<.0065f){*met=1;c=v(.95,.66,.28);*ro=.25f;}break;}
 case M_CAN:{c=v(.80,.70,.54);if(hypotf(q.x,q.z)<.016f&&q.y>o->b-.25f*s+.02f)c=v(.03,.02,.02);*ro=.35f;break;}
 case M_PT:c=mix(v(.50,.012,.030),v(.30,.005,.016),ns(p.x*20,1,p.z*20));*ro=.4f;break;
 case M_DN:{V k=ry(q,o->a);k.y-=s*.36f;float a=atan2f(k.z,k.x),r=hypotf(k.x,k.z);if(k.y>s*(.02f+.05f*sinf(a*5)+.03f*sinf(a*11))){c=v(.82,.20,.36);*ro=.06f;float gx=k.x/(s*.13f),gz=k.z/(s*.13f);int ix=floorf(gx),iz=floorf(gz);float t=hs(ix,iz,5)*3.1f;float fx=gx-ix-.5f,fz=gz-iz-.5f;float l=cosf(t)*fx+sinf(t)*fz,w=-sinf(t)*fx+cosf(t)*fz;if(fabsf(l)<.30f&&fabsf(w)<.10f){float h=hs(ix,iz,9);c=h<.25f?v(.95,.8,.1):h<.5f?v(.1,.5,.85):h<.75f?v(.95,.95,.92):v(.2,.7,.3);}}else{c=mix(v(.72,.40,.15),v(.60,.30,.09),fb(p.x*9,p.y*9,p.z*9));*ro=.5f;}(void)r;break;}
 case M_XB:{V k=rz(v(q.x,q.y-s*.8f,q.z),-.5f);if(k.y>s*.755f){*met=1;c=v(.95,.72,.34);*ro=.2f;}else{*met=1;c=v(.78,.03,.04);*ro=.03f;float b=fabsf(k.y+s*.02f*sinf(atan2f(k.z,k.x)*8));if(b<s*.13f&&b>s*.085f){c=v(.96,.76,.38);*ro=.3f;}}break;}
 case M_DI:{V k=ry(q,o->a);k.y-=s*.6f;c=v(.86,.83,.76);*ro=.07f;float u,w;int f;float ax=fabsf(k.x),ay=fabsf(k.y),az=fabsf(k.z);if(ay>ax&&ay>az){u=k.x;w=k.z;f=5;}else if(ax>az){u=k.z;w=k.y;f=3;}else{u=k.x;w=k.y;f=6;}u/=s*.28f;w/=s*.28f;float m=9;
   #define PIP(X,Y) m=fminf(m,hypotf(u-(X),w-(Y)));
   if(f!=6){PIP(0,0)PIP(-1,-1)PIP(1,1)}if(f==5){PIP(-1,1)PIP(1,-1)}if(f==6)for(int i=-1;i<=1;i++){PIP(-.9f,i)PIP(.9f,i)}if(m<.36f)c=f==3?v(.5,.01,.02):v(.02,.02,.02);break;}
 case M_MU:{V k=v(q.x,q.y-s*.72f,q.z);if(k.y>-s*.02f+.10f*(q.x*q.x+q.z*q.z)/s&&ell(k,v(s*.78f,s*.58f,s*.78f))>-.03f){c=v(.66,.025,.018);*ro=.07f;float la=k.y/(s*.58f),a=atan2f(k.z,k.x);float gy=acosf(cl(la,-1,1))*3.1f;int iy=roundf(gy);float cnt=iy?iy*5:1;float ga=a/6.2832f*cnt+iy*.37f;int ia=roundf(ga);float da=(ga-ia)/cnt*6.2832f*hypotf(k.x,k.z)/(s*.25f);if(!iy)da=0;if(hypotf(da,gy-iy)<.22f+.12f*hs(ia,iy,4))c=v(.88,.86,.80);}else{c=v(.80,.76,.66);*ro=.5f;}break;}
 case M_HE:c=v(.70,.012,.035);*ro=.03f;*f0=.07f;break;
 case M_RG:{V k=ry(q,o->a);k=rx(k,.25f);k.y-=s*.72f;if(k.y>s*.655f&&hypotf(k.x,k.z)<s*.4f){*f0=.35f;*ro=.0f;c=v(.80,.88,.95);}else{*met=1;c=v(.98,.70,.28);*ro=.06f;}break;}
 case M_AP:{V k=ry(q,o->a);k.y-=s*.66f;float r=hypotf(k.x,k.z),a=atan2f(k.z,k.x);float f=fb(a*9,k.y*2,1);c=mix(v(.66,.03,.02),v(.80,.50,.06),ss(.45f,.8f,f)*.7f+.6f*ss(.35f*s,.05f*s,r));if(r<s*.09f&&k.y>s*.36f)c=v(.14,.07,.03);*ro=.06f;break;}
 case M_SH:c=wood(p.x,p.y,p.z+.1f,v(.74,.36,.13),v(.46,.185,.06),.31f);*ro=.3f;break;
 case M_WALL:c=wood(p.x,p.y,(p.x+9)*.5f,v(.22,.075,.03),v(.12,.038,.015),.42f);*ro=.5f;break;
 case M_BOWL:c=v(.85,.82,.74);if(q.y>s*.69f)c=v(.10,.22,.36);*ro=.06f;break;
 case M_POT:c=v(.50,.17,.075);if(q.y>s*.95f&&hypotf(q.x,q.z)<s*.9f)c=v(.06,.03,.015);*ro=.6f;break;
 case M_JAR:if(q.y>s*1.14f)c=wood(q.x*2,0,q.z*2,v(.45,.22,.09),v(.3,.13,.05),9);else c=v(.70,.69,.64);*ro=.15f;break;
 case M_PL:{float r=hypotf(p.x-.70f*roundf(p.x/.70f),p.z);c=v(.88,.85,.77);if(fabsf(r-.275f)<.006f)c=v(.05,.36,.33);*ro=.04f;break;}
 case M_TO:{q=ry(q,o->a);q.y-=s*.8f;float r=hypotf(q.x,q.z),a=atan2f(q.z,q.x);c=mix(v(.72,.035,.018),v(.80,.10,.02),fb(p.x*5,p.y*5,p.z*5));
   float st=s*(.16f+.34f*powf(fabsf(cosf(a*2.5f)),3));if(q.y>0&&r<st){c=v(.10,.24,.03);*ro=.6f;}else *ro=.04f;break;}
 case M_LE:case M_LH:{q=ry(q,o->a);if(id==M_LH)q=rx(q,-.35f);float b=90;n->x+=(ns(p.x*b,p.y*b,p.z*b)-.5f)*.22f;n->z+=(ns(p.x*b+7,p.y*b,p.z*b)-.5f)*.22f;*n=nrm(*n);c=mix(v(.90,.58,.02),v(.88,.66,.06),ns(p.x*4,p.y*4,p.z*4));if(o->b>0)c=mix(v(.22,.52,.03),v(.35,.62,.05),ns(p.x*4,p.y*4,p.z*4));*ro=.25f;
   if(id==M_LH&&q.y-s*.55f>-.012f){float r=hypotf(q.x,q.z)/s,a=atan2f(q.z,q.x);float g=fabsf(a/.6283f-roundf(a/.6283f));if(r>.90f||r<.06f||g*r<.055f)c=v(.93,.90,.70);else{c=mix(v(.93,.72,.10),v(.95,.82,.28),ns(a*14,r*5,1));}*ro=.08f;}break;}
 case M_LF:{q=ry(q,o->a);float vn=fabsf(sinf((q.x/s*3.2f-fabsf(q.z)/s*2.6f)*6.f));c=mix(v(.035,.11,.065),v(.10,.22,.13),ss(0,.35,vn)*.6f+.4f*ns(p.x*9,1,p.z*9));if(fabsf(q.z)<.006f)c=v(.16,.28,.17);*ro=.35f;break;}
 case M_CH:{q=ry(q,o->a);c=q.x<-s*.97f?v(.12,.26,.03):v(.70,.02,.012);*ro=.06f;break;}
 case M_BL:{V k=kp(p);*met=1;c=v(.86,.88,.91);float g=ns(k.x*220,k.y*3,1)-.5f;n->x+=g*.035f;if(k.y<.08f){c=v(.97,.98,1.);}else{c=mul(c,.74f+.13f*sinf(k.y*62+6*fb(k.x*4.5f,k.y*8,2)*3.2f));}*n=nrm(*n);*ro=.10f;break;}
 case M_BR:*met=1;c=v(.95,.70,.32);*ro=.12f;break;
 case M_HA:{V k=kp(p);c=mix(v(.085,.035,.018),v(.028,.012,.008),fb(k.x*6,k.y*30,k.z*30));*ro=.07f;break;}
 }*al=c;}
static V cosd(V n){float a=6.2831853f*rnd(),r=sqrtf(rnd());V t=fabsf(n.y)<.9f?nrm(crs(n,v(0,1,0))):v(1,0,0),b=crs(n,t);return nrm(add(add(mul(t,r*cosf(a)),mul(b,r*sinf(a))),mul(n,sqrtf(1-r*r))));}
static V trace(V o,V d,float*al){V T=v(1,1,1),C=v(0,0,0);*al=1;
 for(int b=0;b<4;b++){float t;int id=0,oi=0;if(!march(o,d,16,&t,&id,&oi)){if(!b&&(mode==1||mode==2)){*al=0;return C;}V s=sky(d);if(b>0)s=v(fminf(s.x,4),fminf(s.y,4),fminf(s.z,4));return add(C,mm(T,s));}
  V p=add(o,mul(d,t)),n=grad(p),a;float f0,ro;int met;if(dot(n,d)>0)n=mul(n,-1);V ng=n;mat(id,oi,p,&n,&a,&f0,&ro,&met);
  float c=cl(-dot(n,d),0,1),F=met?1:f0+(1-f0)*powf(1-c,5)*(1-ro);p=add(p,mul(ng,.003f));
  V r=sub(d,mul(n,2*dot(n,d)));
  if(met||rnd()<F){if(met)T=mm(T,a);V j=cosd(r);r=nrm(add(r,mul(j,ro*.55f)));if(dot(r,ng)<0)r=sub(r,mul(ng,2*dot(r,ng)));d=r;o=p;
    if(mode&&met){C=add(C,mm(T,mul(v(1,.95,.85),.0f)));}continue;}
   if(id==M_CAN){float h=ob[oi].b,y=p.y-ob[oi].c.y;C=add(C,mm(T,mul(v(1.25,.50,.13),(mode>=4?.9f:1.1f)*expf(-(h-y)/(mode>=4?.35f:.13f)))));}
  T=mm(T,a);V L0=nrm(v(-.62,.80,-.30));V l=nrm(add(L0,mul(v(rnd()-.5f,rnd()-.5f,rnd()-.5f),.45f)));float nl=dot(n,l),tt;int i1,i2=0;V sun=mode>=4?(TH==3?v(.25,.2,.2):v(2.5,2.1,1.7)):v(.80,.52,.30);
  if(nl>0&&!march(p,l,6,&tt,&i1,&i2))C=add(C,mul(mm(T,sun),nl));
  if(NC){int k=(int)(rnd()*NC)%NC;V e=add(CL[k],mul(v(rnd()-.5f,rnd()-.5f,rnd()-.5f),.06f));l=sub(e,p);float D2=dot(l,l),D1=sqrtf(D2);l=mul(l,1/D1);nl=dot(n,l);if(nl>0&&!march(p,l,D1-.03f,&tt,&i1,&i2))C=add(C,mul(mm(T,v(1,.52,.20)),nl*NC*CLI/(D2+.05f)));}
  o=p;d=cosd(n);
 }return C;}
int main(int c,char**a){mode=atoi(a[1]);int W=atoi(a[2]),H=atoi(a[3]),S=atoi(a[4]);float*im=calloc(W*H*4,4);
 if(mode==3){EL=62;CD=14;HW=2.1f;CY=H*1080.f/W*.5f-9;}
 if(!mode)props();if(mode>=4)thing(mode-4);float el=EL*M_PI/180,D=CD;V cp=v(0,D*sinf(el),D*cosf(el)),f=nrm(mul(cp,-1)),R=v(1,0,0),U=crs(R,f);float hw=HW/D;float px=1080.f/W;
 #pragma omp parallel for schedule(dynamic,4)
 for(int y=0;y<H;y++)for(int x=0;x<W;x++){rs=(y*(unsigned long long)W+x+1)*0x9E3779B97F4A7C15ull|1;for(int i=0;i<6;i++)rnd();float s[4]={0};
  for(int k=0;k<S;k++){float u=((x+rnd())*px-CX)/540*hw,w=-((y+rnd())*px-CY)/540*hw,al;V d=nrm(add(f,add(mul(R,u),mul(U,w))));V q=trace(cp,d,&al);float m=fmaxf(q.x,fmaxf(q.y,q.z));if(m>6)q=mul(q,6/m);s[0]+=q.x;s[1]+=q.y;s[2]+=q.z;s[3]+=al;}
  for(int k=0;k<4;k++)im[(y*W+x)*4+k]=s[k]/S;}
 if(!mode)for(int i=0;i<NC;i++){V q=sub(CL[i],cp);float z=dot(q,f);printf("[%.0f,%.0f],",540+dot(q,R)/z/hw*540,CY-dot(q,U)/z/hw*540);}
 FILE*o=fopen(a[5],"wb");fwrite(im,4,W*H*4,o);fclose(o);
}
