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
enum{M_POT=40,M_JAR,M_T=1,M_B,M_SH,M_PL,M_TO,M_ST,M_LE,M_LH,M_LF,M_BOWL,M_CH,M_BL,M_HA,M_BR,M_SALT,M_WALL};
typedef struct{int t;V c;float s,a,b;}O;
static O ob[80];static int NO=0;
static float EL=70,CD=3.6f,HW=1.87f,CX=540,CY=1253;
static V gp(float sx,float sy,float y0){float a=EL*M_PI/180,S=sinf(a),C=cosf(a),k=540*CD/HW;V cp=v(0,CD*S,CD*C),f=v(0,-S,-C),U=v(0,C,-S);V d=add(f,add(mul(v(1,0,0),(sx-CX)/k),mul(U,-(sy-CY)/k)));return add(cp,mul(d,(y0-cp.y)/d.y));}
static void put(int t,V c,float s,float a,float b){ob[NO++]=(O){t,c,s,a,b};}
static void leaf(V b,float s,float a,float bend){put(M_LF,add(b,v(cosf(a)*s*.92f,0,-sinf(a)*s*.92f)),s,a,bend);}
static void sprig(float x,float y,float s,float a){V b=gp(x,y,.05f);for(int i=0;i<3;i++)leaf(b,s*(i==1?1.1f:.92f),a+i*2.1f,.25f);}
static void props(void){
 put(M_TO,gp(200,735,0),.20f,.3f,0);put(M_TO,gp(293,722,0),.18f,1.3f,0);
 for(int i=0;i<13;i++){float a=-1.5f+i*.47f;V b=gp(20,830-(i%3)*8,.25f+.16f*(i%3));leaf(b,.25f+.06f*(i%2),a,.35f);}
 put(M_POT,gp(0,925,0),.30f,0,0);
 sprig(165,775,.17f,.3f);sprig(925,868,.17f,-.4f);sprig(1003,1630,.17f,.6f);sprig(135,1700,.18f,-.1f);
 put(M_BOWL,gp(1082,925,0),.50f,0,0);V q=gp(1082,925,0);put(M_LE,add(q,v(-.17f,.26f,-.17f)),.20f,.2f,1);put(M_LE,add(q,v(-.12f,.26f,.16f)),.20f,2.6f,0);put(M_LE,add(q,v(.14f,.30f,0)),.2f,1.1f,0);
 put(M_JAR,gp(912,745,0),.26f,0,0);put(M_POT,gp(1060,700,0),.25f,0,0);
 sprig(40,2180,.20f,.9f);put(M_TO,gp(1010,2170,0),.2f,.4f,0);put(M_LE,gp(130,130,0),.3f,.4f,0);put(M_TO,gp(930,140,0),.3f,.9f,0);}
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
 // tiles
 {float T=.80f;float x=p.x+.52f,z=p.z+.18f;float fx=fabsf(x-T*roundf(x/T)),fz=fabsf(z-T*roundf(z/T));float e=T*.5f-fmaxf(fx,fz);float g=e<.018f?.010f*(1-ss(.004f,.018f,e)):0;d=(p.y+g)*.9f;m=M_T;}
 {V q=v(p.x,p.y-.065f,p.z);float b=rbox(q,v(1.215f,.065f,1.215f),.03f);if(b<.2f){float e=fmaxf(fabsf(p.x),fabsf(p.z));float gr=fabsf(e-1.145f);if(p.y>.08f)b+=.008f*(1-ss(0,.012f,gr));b*=.85f;}if(b<d){d=b;m=M_B;}}
 for(int i=0;i<NO;i++){float bd=len(sub(p,add(ob[i].c,v(0,ob[i].s*.6f,0))))-ob[i].s*1.55f;if(bd>.12f){if(bd<d){d=bd;m=ob[i].t;*oi=i;}continue;}float b=obj(&ob[i],p);if(b<d){d=b;m=ob[i].t;*oi=i;}}
 *id=m;return d;}
static int march(V o,V d,float mx,float*t,int*id,int*oi){float s=.002f;for(int i=0;i<150&&s<mx;i++){float h=map(add(o,mul(d,s)),id,oi);if(h<.0006f*(1+s*.4f)){*t=s;return 1;}s+=h;if(d.y>0&&o.y+d.y*s>1.3f&&(!mode||mode==3))return 0;}return 0;}
static V grad(V p){float e=.0012f;int a,b;float x=map(v(p.x+e,p.y,p.z),&a,&b)-map(v(p.x-e,p.y,p.z),&a,&b),y=map(v(p.x,p.y+e,p.z),&a,&b)-map(v(p.x,p.y-e,p.z),&a,&b),z=map(v(p.x,p.y,p.z+e),&a,&b)-map(v(p.x,p.y,p.z-e),&a,&b);return nrm(v(x,y,z));}
static V sky(V d){float t=cl(d.y,0,1);V c=mix(v(.42,.36,.32),v(.50,.56,.66),t);
 float u=d.x/(d.y+.2f),w=d.z/(d.y+.2f); // window panes above
 if(d.y>.05f){float a=ss(.06,.0,fabsf(u+.55f)-.33f)*ss(.06,.0,fabsf(w+.55f)-.42f);float bar=ss(.015,.04,fabsf(u+.55f))*ss(.015,.04,fabsf(w+.55f));c=add(c,mul(v(3.6,3.4,3.1),a*bar));
  c=add(c,mul(v(1.2,.8,.5),ss(.3,0,fabsf(u-1.1f)-.1f)*ss(.4,0,fabsf(w-.2f)-.6f)));}
 if(mode==1||mode==2){float q=d.x*.7f+d.y*.9f-d.z*.8f;c=mul(c,.42f+1.5f*ss(.1,.95,sinf(q*5.5f+.6f)));}
 return c;}
static V wood(float x,float y,float z,V a,V b,float pl){float i=floorf(z/pl);float o=hs((int)i,3,7);float g=fb(x*.9f+o*30,y*8,z*9+o*9);float rg=.5f+.5f*sinf((g*7+z*7)*3.f);float f=ns(x*5+o*20,y*60,z*120);V c=mix(a,b,cl(rg*.45f+f*.38f+o*.28f,0,1));float e=fabsf(z/pl-roundf(z/pl))*pl;return mul(c,.5f+.5f*ss(.0,.008,e));}
static void mat(int id,int oi,V p,V*n,V*al,float*f0,float*ro,int*met){*met=0;*f0=.04f;*ro=.1f;V c=v(.5,.5,.5);const O*o=&ob[oi];V q=sub(p,o->c);float s=o->s;
 switch(id){
 case M_T:{float T=.80f;float x=p.x+.52f,z=p.z+.18f;int a=roundf(x/T),b=roundf(z/T);float fx=x-T*a,fz=z-T*b;float e=T*.5f-fmaxf(fabsf(fx),fabsf(fz));float h=hs(a,b,1);c=mix(v(.06,.30,.215),v(.08,.355,.255),h);float g=fb(p.x*3,p.z*3,h*9);c=mul(c,.75f+.5f*g);
   if(e<.006f){c=v(.035,.16,.115);*ro=.9f;*f0=.02f;}else{*ro=.12f;n->x+=(ns(p.x*5,p.z*5,h*20)-.5f)*.05f;n->z+=(ns(p.x*5+9,p.z*5,h*20)-.5f)*.05f;*n=nrm(*n);}break;}
 case M_B:{c=wood(p.x,p.y,p.z,v(.80,.40,.135),v(.60,.25,.07),9.f);float e=fmaxf(fabsf(p.x),fabsf(p.z));if(p.y>.08f)c=mul(c,1-.45f*(1-ss(.003,.014,fabsf(e-1.145f))));*ro=.35f;break;}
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
 case M_LF:{q=ry(q,o->a);float vn=fabsf(sinf((q.x/s*3.2f-fabsf(q.z)/s*2.6f)*6.f));c=mix(v(.055,.25,.03),v(.16,.44,.06),ss(0,.35,vn)*.6f+.4f*ns(p.x*9,1,p.z*9));if(fabsf(q.z)<.006f)c=v(.28,.48,.12);*ro=.28f;break;}
 case M_CH:{q=ry(q,o->a);c=q.x<-s*.97f?v(.12,.26,.03):v(.70,.02,.012);*ro=.06f;break;}
 case M_BL:{V k=kp(p);*met=1;c=v(.86,.88,.91);float g=ns(k.x*220,k.y*3,1)-.5f;n->x+=g*.035f;if(k.y<.08f){c=v(.97,.98,1.);}else{c=mul(c,k.y>.27f?.78f:.93f);}*n=nrm(*n);*ro=.10f;break;}
 case M_BR:*met=1;c=v(.95,.70,.32);*ro=.12f;break;
 case M_HA:{V k=kp(p);c=mix(v(.012,.075,.42),v(.008,.045,.28),fb(k.x*6,k.y*30,k.z*30));*ro=.07f;break;}
 }*al=c;}
static V cosd(V n){float a=6.2831853f*rnd(),r=sqrtf(rnd());V t=fabsf(n.y)<.9f?nrm(crs(n,v(0,1,0))):v(1,0,0),b=crs(n,t);return nrm(add(add(mul(t,r*cosf(a)),mul(b,r*sinf(a))),mul(n,sqrtf(1-r*r))));}
static V trace(V o,V d,float*al){V T=v(1,1,1),C=v(0,0,0);*al=1;
 for(int b=0;b<4;b++){float t;int id=0,oi=0;if(!march(o,d,16,&t,&id,&oi)){if(!b&&(mode==1||mode==2)){*al=0;return C;}V s=sky(d);if(b>0)s=v(fminf(s.x,4),fminf(s.y,4),fminf(s.z,4));return add(C,mm(T,s));}
  V p=add(o,mul(d,t)),n=grad(p),a;float f0,ro;int met;if(dot(n,d)>0)n=mul(n,-1);V ng=n;mat(id,oi,p,&n,&a,&f0,&ro,&met);
  float c=cl(-dot(n,d),0,1),F=met?1:f0+(1-f0)*powf(1-c,5)*(1-ro);p=add(p,mul(ng,.003f));
  V r=sub(d,mul(n,2*dot(n,d)));
  if(met||rnd()<F){if(met)T=mm(T,a);V j=cosd(r);r=nrm(add(r,mul(j,ro*.55f)));if(dot(r,ng)<0)r=sub(r,mul(ng,2*dot(r,ng)));d=r;o=p;
    if(mode&&met){C=add(C,mm(T,mul(v(1,.95,.85),.0f)));}continue;}
  T=mm(T,a);V L0=nrm(mode==3?v(-.35,.9,.55):v(-.50,.92,-.42));V l=nrm(add(L0,mul(cosd(L0),.10f)));l=nrm(add(mul(L0,.9f),mul(l,.1f)));
  {V j=v(rnd()-.5f,rnd()-.5f,rnd()-.5f);l=nrm(add(L0,mul(j,.16f)));}
  float nl=dot(n,l);float tt;int i1,i2=0;if(nl>0&&!march(p,l,6,&tt,&i1,&i2))C=add(C,mul(mm(T,v(2.5,2.15,1.65)),nl));
  o=p;d=cosd(n);
 }return C;}
int main(int c,char**a){mode=atoi(a[1]);int W=atoi(a[2]),H=atoi(a[3]),S=atoi(a[4]);float*im=calloc(W*H*4,4);
 if(mode==3){EL=62;CD=14;HW=2.1f;CY=H*1080.f/W*.5f-9;}
 if(!mode)props();float el=EL*M_PI/180,D=CD;V cp=v(0,D*sinf(el),D*cosf(el)),f=nrm(mul(cp,-1)),R=v(1,0,0),U=crs(R,f);float hw=HW/D;float px=1080.f/W;
 #pragma omp parallel for schedule(dynamic,4)
 for(int y=0;y<H;y++)for(int x=0;x<W;x++){rs=(y*(unsigned long long)W+x+1)*0x9E3779B97F4A7C15ull|1;for(int i=0;i<6;i++)rnd();float s[4]={0};
  for(int k=0;k<S;k++){float u=((x+rnd())*px-CX)/540*hw,w=-((y+rnd())*px-CY)/540*hw,al;V d=nrm(add(f,add(mul(R,u),mul(U,w))));V q=trace(cp,d,&al);float m=fmaxf(q.x,fmaxf(q.y,q.z));if(m>6)q=mul(q,6/m);s[0]+=q.x;s[1]+=q.y;s[2]+=q.z;s[3]+=al;}
  for(int k=0;k<4;k++)im[(y*W+x)*4+k]=s[k]/S;}
 FILE*o=fopen(a[5],"wb");fwrite(im,4,W*H*4,o);fclose(o);
}
