// ---------- WebGL ----------
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const GC=$('g'),gl=GC.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance'});
const COM=`#version 300 es
precision highp float;precision highp sampler2DShadow;uniform mat4 VP,SM;uniform vec3 eye;uniform float time;uniform sampler2D ENV;uniform sampler2DShadow SH;uniform vec4 glow;uniform float focus;
float pw(float x,float y){return pow(max(x,1e-5),y);}vec3 pw(vec3 x,vec3 y){return pow(max(x,1e-5),y);}
`,LIB=`const float PI=3.14159265;out vec4 o;
float h2(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec4 a=vec4(0,157,113,270);vec4 k=fract(sin(dot(i,vec3(1,157,113))+a)*43758.5453),l=fract(sin(dot(i,vec3(1,157,113))+a+1.)*43758.5453);k=mix(k,l,f.x);vec2 q=mix(k.xz,k.yw,f.y);return mix(q.x,q.y,f.z);}
vec3 lin(vec3 c){return c*c*(c*.305306011+.682171111)+c*.012522878;}
vec3 sky(vec3 d,float l){float a=atan(d.x,-d.z),e=asin(clamp(d.y,-1.,1.));vec3 c=lin(textureLod(ENV,vec2(clamp(.5+a/PI*1.75,.002,.998),.415-e/PI*2.9),l).rgb);return c*c*2.2+c*.42;}
// what a surface mirrors: the room plus two big soft lamps nobody sees
vec3 env(vec3 d,float r){vec3 c=sky(d,1.5+r*7.)*1.25;float w=.05+r*.45;
 c+=vec3(2.0,1.75,1.5)*smoothstep(.84-w,.84+w*.5,dot(d,normalize(vec3(-.62,.78,.42))));c+=vec3(.85,.9,1.)*smoothstep(.90-w,.90+w*.5,dot(d,normalize(vec3(.75,.62,.36))));
 c+=vec3(.05,.55,.75)*smoothstep(.72-w,.98,dot(d,normalize(vec3(-.95,.22,-.5))))+vec3(.75,.15,.75)*smoothstep(.72-w,.98,dot(d,normalize(vec3(.95,.22,-.5))));return c;}
const vec3 KL=vec3(-.424,.782,.457);
float shadow(vec3 p,vec3 n){vec4 q=SM*vec4(p+n*.03,1.);vec3 s=q.xyz*.5+.5;if(s.x<.0||s.x>1.||s.y<0.||s.y>1.)return 1.;float a=h2(gl_FragCoord.xy)*6.283,r=0.;for(int i=0;i<8;i++){float t=(float(i)+.5)/8.,g=a+float(i)*2.4;r+=texture(SH,vec3(s.xy+vec2(cos(g),sin(g))*sqrt(t)*.0042,s.z-.0012));}return r/8.;}
float D(float nh,float r){float a=r*r;a*=a;float d=nh*nh*(a-1.)+1.;return a/(PI*d*d);}
vec3 lit(vec3 al,vec3 n,vec3 p,float r,float m,float ao,vec3 em){vec3 v=normalize(eye-p),f0=mix(vec3(.04),al,m),h=normalize(v+KL);float nl=max(dot(n,KL),0.),nv=max(dot(n,v),.001),s=shadow(p,n);
 vec3 dif=al*(1.-m),c=dif*(vec3(1.42,1.27,1.10)*nl*s+(vec3(.17,.20,.28)*(.55+.45*n.y)+vec3(.13,.10,.08)*(.5-.5*n.y)+vec3(.55,.56,.6)*max(dot(n,normalize(vec3(.7,.55,.45))),0.)*.7)*ao);
 c+=dif*(vec3(.02,.42,.55)*pw(max(dot(n,normalize(vec3(-.85,.25,-.55))),0.),1.5)+vec3(.55,.10,.55)*pw(max(dot(n,normalize(vec3(.85,.25,-.55))),0.),1.5));
 vec3 F=f0+(max(vec3(1.-r),f0)-f0)*pw(1.-nv,5.);c+=env(reflect(-v,n),r)*F*ao*mix(.55,1.,s);c+=f0*min(D(max(dot(n,h),0.),max(r,.12)),12.)*nl*s*.55;return c+em;}
vec3 tone(vec3 c){c*=.92;c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);return pw(clamp(c,0.,1.),vec3(1./2.2));}
float coc(vec3 p){float d=distance(p,eye);return clamp(abs(1./d-1./focus)*focus*.55-.05,0.,1.);}
`;
const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x)+s.split('\n').map((l,i)=>i+1+' '+l).filter(l=>gl.getShaderInfoLog(x).includes(':'+l.split(' ')[0]+':')).join('\n'));return x};
const prog=(vs,fs,at)=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,vs));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,fs));at?.forEach((a,i)=>gl.bindAttribLocation(p,i,a));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const u=gl.getActiveUniform(p,i).name.replace('[0]','');p[u]=gl.getUniformLocation(p,u)}return p};
const DEPTH=`#version 300 es
precision mediump float;void main(){}`;
// ---- the set: table, mat, pad, board, stands ----
const VS_S=COM+`in vec3 p,n;in vec3 col;in vec4 mt;in vec2 uv;out vec3 P,N,C;out vec4 Q;out vec2 U;uniform float dp;void main(){P=p;N=n;C=col;Q=mt;U=uv;gl_Position=(dp>.5?SM:VP)*vec4(p,1.);}`;
const FS_S=COM+LIB+`in vec3 P,N,C;in vec4 Q;in vec2 U;uniform sampler2D ATL,DIG,AO;uniform vec4 lamp;uniform vec3 pads;
void main(){vec3 n=normalize(N),c=C,em=vec3(0);float r=Q.x,m=Q.y,k=Q.w,ao=1.;em=c*Q.z;
 if(k>.5&&k<1.5){ // wood planks
  float pl=floor(P.z/.62),off=h2(vec2(pl,3.))*9.;vec3 q=vec3(P.x*.55+off,P.y,P.z*7.+pl*5.);float g=n3(q*vec3(1.,1.,1.))*.5+n3(q*vec3(2.2,1.,3.1))*.3+n3(q*vec3(5.,1.,9.))*.2;float ring=.5+.5*sin((P.z*3.+n3(vec3(P.x*.7+off,0.,P.z*1.6))*3.4)*9.);
  c=mix(vec3(.085,.030,.014),vec3(.30,.125,.052),g*.75+ring*.22)*(.75+.5*h2(vec2(pl,1.)));float e=abs(fract(P.z/.62)-.5);float gap=smoothstep(.488,.497,e);c*=1.-.8*gap;r=.32+.25*g;n=normalize(n+vec3(0.,0.,(g-.5)*.10));ao=texture(AO,(P.xz-vec2(-6,-13))/vec2(12)).r;}
 else if(k>1.5&&k<2.5){ // desk mat: woven cloth with a stitched edge
  vec2 w=P.xz*62.;float fade=clamp(1.-length(fwidth(w))*1.2,0.,1.);float t=(sin(w.x*3.14)*sin(w.y*3.14))*fade;c=vec3(.0135,.0155,.021)*(1.+.35*t)*(0.8+.4*n3(vec3(P.xz*3.,1.)));r=.82;n=normalize(n+vec3(cos(w.x*3.14),0.,cos(w.y*3.14))*.10*fade);
  vec2 e=vec2(3.02,3.32)-abs(P.xz-vec2(0,-6.1));float ed=min(e.x,e.y),s=e.x<e.y?P.z:P.x;float aa=fwidth(ed)+.004;float ln=(1.-smoothstep(.018,.018+aa,abs(ed-.10)))*step(fract(s*4.6),.62);c=mix(c,vec3(.02,.42,.48),ln);em+=vec3(.01,.30,.36)*ln*.55;if(ed<.035)c*=.4;
  vec2 lu=(P.xz-vec2(-1.75,-7.42))/vec2(3.5,.92);if(lu.x>0.&&lu.x<1.&&lu.y>0.&&lu.y<1.&&n.y>.4){float a=texture(ATL,vec2(lu.x,.5+lu.y*.25)).r;c=mix(c,vec3(.80,.78,.72)*(.9+.2*t),a);}
  ao=texture(AO,(P.xz-vec2(-6,-13))/vec2(12)).r;}
 else if(k>2.5&&k<3.5){vec3 a=texture(ATL,U).rgb;em=lin(a)*Q.z;c=lin(a)*.5;} // lit sign
 else if(k>3.5&&k<4.5){vec2 g=texture(DIG,U).rg;em=vec3(1.,.95,.84)*(g.r*2.1+g.g*.035);c=vec3(.004);} // board digits
 else if(k>4.5&&k<5.5){float g=texture(DIG,U).r,g2=texture(DIG,U+vec2(-.012,-.03)).r;c=mix(vec3(.36,.47,.38),vec3(.03,.05,.04),max(g,g2*.18));em=c*.34;r=.25;} // display of the pad
 else if(k>5.5&&k<6.5){vec4 a=texture(ATL,U);float x=max(a.r,0.);em=pads*x*1.5;c=mix(vec3(.022,.024,.032),pads*.3,x);r=.42;} // touch fields
 else if(k>6.5&&k<7.5)em=c*lamp.x;else if(k>7.5&&k<8.5)em=c*lamp.y;
 else if(k>8.5&&k<9.5){vec2 q=floor(P.xy*36.);r=.55;c*=.9+.2*n3(P*50.);}
 vec3 x=lit(c,n,P,r,m,ao,em);x+=glow.rgb*c*glow.w*3.*exp(-dot(P-vec3(0,.6,-5),P-vec3(0,.6,-5))*.35);o=vec4(tone(x),coc(P));}`;
// ---- cubes ----
const VS_C=COM+`in vec3 p,n;in vec3 home;in vec4 r0,r1,r2;uniform mat4 M;uniform float N,dp;out vec3 L,ln,wn,wp,hm;void main(){L=p;ln=n;hm=home;vec4 q=vec4(p/N,1.);vec3 c=vec3(dot(r0,q),dot(r1,q),dot(r2,q)),m=vec3(dot(r0.xyz,n),dot(r1.xyz,n),dot(r2.xyz,n));vec4 w=M*vec4(c,1.);wp=w.xyz;wn=mat3(M)*m;gl_Position=(dp>.5?SM:VP)*w;}`;
const FS_C=COM+LIB+`in vec3 L,ln,wn,wp,hm;uniform sampler2D T;uniform float N,kind,solid,lift,NN;uniform vec3 edge;
void main(){vec3 n=normalize(wn),v=normalize(eye-wp),a=abs(ln),dx,dy;vec2 u,t;float outer=1.;vec3 h=solid>.5?L+.5:(hm+L/NN)+.5;float lim=.5-.5/NN,S;
 if(a.x>a.y&&a.x>a.z){S=sign(ln.x);u=vec2(-S*L.z,L.y);t=vec2(ln.x>0.?1.-h.z:h.z,h.y);outer=step(lim-.01,hm.x*S);}else if(a.y>a.z){S=sign(ln.y);u=vec2(L.x,-S*L.z);t=vec2(h.x,ln.y>0.?1.-h.z:h.z);outer=step(lim-.01,hm.y*S);}else{S=sign(ln.z);u=vec2(S*L.x,L.y);t=vec2(ln.z>0.?h.x:1.-h.x,h.y);outer=step(lim-.01,hm.z*S);}
 if(solid>.5){vec2 g=t*NN;u=fract(g)-.5;outer=1.;}
 float hs=NN<2.5?.462:NN<3.5?.458:NN<5.5?.448:.438;vec2 q=abs(u)-vec2(hs-.085);float d=length(max(q,0.))+min(max(q.x,q.y),0.)-.085,w=fwidth(d)*.8;float st=(1.-smoothstep(-w,w,d))*outer;
 // the tile stands out a little: tilt the light at its rim
 vec3 X=dFdx(wp),Y=dFdy(wp);vec2 gu=vec2(dFdx(d),dFdy(d));vec3 gn=normalize(n);vec3 r1=cross(Y,gn),r2=cross(gn,X);float det=dot(X,r1);vec3 gr=sign(det)*(gu.x*r1+gu.y*r2)/max(abs(det),1e-7);float gln=length(gr);float vis=clamp(1.-w*9.,0.,1.);float rim=smoothstep(-.07,-.005,d)*step(d,.012)*outer*vis;n=normalize(n+gr/max(gln,1e-5)*rim*.75);
 vec3 pic=lin(textureGrad(T,vec2(t.x,1.-t.y),dFdx(t)*vec2(1,-1)*.8,dFdy(t)*vec2(1,-1)*.8).rgb)*.70,al=mix(edge,pic,st);float gro=smoothstep(.0,.05,abs(d))*.35+.65;gro=mix(1.,gro,outer);
 float ao=.62+.38*clamp(wn.y*.5+.8,0.,1.);float A=1.;vec3 c,rf=reflect(-v,n);float fr=pw(1.-max(dot(n,v),0.),5.);
 if(kind>.5&&kind<1.5){ // glass
  vec3 e=env(rf,.03),rr=refract(-v,n,.72);vec3 b=env(rr,.12);float tw=pw(max(0.,sin(dot(floor((solid>.5?vec3(t,1.):hm+.5)*NN+.5),vec3(12.7,31.1,7.3))+time*2.6)),30.);
  vec3 tile=lit(pic,n,wp,.10,0.,1.,pic*.42),gl2=edge*(.10+b*.42)+e*.45;c=mix(gl2,tile,st*.90)+e*(.05+.9*fr)+vec3(.9,1.,1.15)*tw*.8*st*(.3+pic);A=mix(.60,.86,st);}
 else if(kind>1.5&&kind<2.5)c=mix(lit(vec3(1.,.60,.17),n,wp,.20,1.,1.,vec3(.10,.05,.008)),lit(pic,n,wp,.20,0.,ao,pic*lift),st);
 else if(kind>2.5&&kind<3.5){float z=.5+.5*sin(time*2.4+(t.x+t.y*1.3)*7.);vec3 hu=mix(vec3(.05,.75,1.),vec3(1.,.08,.75),z);c=mix(hu*2.1,lit(pic,n,wp,.18,0.,ao,pic*lift),st)+hu*.13*exp(-abs(d)*20.)*st;}
 else c=mix(lit(edge,n,wp,.28,0.,ao,edge*.06),lit(pic,n,wp,.17,0.,ao,pic*lift),st)*gro;
 o=vec4(tone(c)*A,A<1.?1.:coc(wp));if(A<1.)o.a=A;}`;
// ---- hands ----
const VS_H=COM+`in vec3 p;in vec3 n;in vec3 at;in vec4 bi,bw;uniform vec4 B[51];uniform mat4 M;uniform float dp;out vec3 P,N,R0;out vec3 K;
void main(){vec4 q=vec4(p*3.2,1.);vec4 a=vec4(0),b=vec4(0),c=vec4(0);float s=0.;for(int i=0;i<4;i++){int j=int(bi[i]+.5)*3;a+=B[j]*bw[i];b+=B[j+1]*bw[i];c+=B[j+2]*bw[i];s+=bw[i];}a/=s;b/=s;c/=s;vec4 w=M*vec4(dot(a,q),dot(b,q),dot(c,q),1.);P=w.xyz;N=mat3(M)*vec3(dot(a.xyz,n),dot(b.xyz,n),dot(c.xyz,n));R0=q.xyz;K=at;gl_Position=(dp>.5?SM:VP)*w;}`;
const FS_H=COM+LIB+`in vec3 P,N,R0,K;uniform sampler2D ATL;uniform float side;uniform vec4 NP[5];uniform vec3 NX[5],NS[5];
void main(){vec3 n=normalize(N),v=normalize(eye-P);float ao=K.x,nail=0.,na=0.,red=K.z,gv=0.;for(int i=0;i<5;i++){vec3 q=R0-NP[i].xyz;float r=NP[i].w;if(dot(q,q)<r*r*2.6){float a=dot(q,NS[i])/(r*.61),c=dot(q,NX[i])/(r*.84),k=pw(abs(a*a*a)+abs(c*c*c),.3333);if(dot(q,cross(NS[i],NX[i]))<0.)continue;float w=fwidth(k)+.02;nail=1.-smoothstep(1.-w,1.+w,k);gv=1.-smoothstep(.0,.13,abs(k-1.03));na=c*.5+.5;}}
 float a=n3(R0*4.),b=n3(R0*19.),pore=n3(R0*95.);vec3 bn=vec3(n3(R0*70.+3.),n3(R0*70.+7.),n3(R0*70.+11.))-.5;vec3 bm=vec3(n3(R0*24.+3.),n3(R0*24.+7.),n3(R0*24.+11.))-.5;float dist=distance(eye,P);n=normalize(n+(1.-nail)*(bn*.16+bm*.10)*clamp(5./dist,.3,1.));
 vec3 al=mix(vec3(.56,.245,.135),vec3(.68,.335,.205),a*.6+b*.4);al=mix(al,vec3(.72,.235,.165),red*.50);al*=.93+.14*pore;float r=.46-.08*b;
 // a small tattoo on the back of the thumb side
 vec2 tu=vec2((-R0.z-.24)/.80,(R0.x+.33)/.29);if(tu.x>0.&&tu.x<1.&&tu.y>0.&&tu.y<1.&&R0.y>-.05){float k=texture(ATL,vec2(side>0.?tu.x:1.-tu.x,.75+tu.y*.125)).r;al=mix(al,vec3(.055,.05,.06),k*.80);}
 vec3 nc=mix(vec3(.80,.44,.35),vec3(.90,.72,.62),smoothstep(.80,.86,na));nc=mix(nc,vec3(.88,.62,.54),(1.-smoothstep(.10,.20,na))*.6);al=mix(al,nc,nail);al*=1.-.50*gv*vec3(.6,.9,1.);r=mix(r,.16,nail);
 float s=shadow(P,n),nl=dot(n,KL),nv=max(dot(n,v),.001);
 // light soaks into skin: the edge of the shadow turns red
 vec3 wr=vec3(.42,.16,.09),df=clamp((nl+wr)/(1.+wr),0.,1.);vec3 ss=mix(vec3(s),vec3(1.),vec3(.20,.045,.02));
 vec3 c=al*(vec3(1.02,.92,.82)*df*ss+(vec3(.15,.17,.23)*(.55+.45*n.y)+vec3(.13,.08,.06)*(.5-.5*n.y)+vec3(.34,.34,.36)*max(dot(n,normalize(vec3(.7,.55,.45)))*.8+.2,0.)*.6)*mix(vec3(ao),vec3(1.),vec3(.30,.10,.06)));
 c+=al*(vec3(.02,.42,.55)*pw(max(dot(n,normalize(vec3(-.85,.25,-.55))),0.),1.5)+vec3(.30,.06,.30)*pw(max(dot(n,normalize(vec3(.85,.25,-.55))),0.),1.5));
 vec3 h=normalize(v+KL);float F=.035+.55*pw(1.-nv,5.);c+=env(reflect(-v,n),r)*F*ao*mix(.5,1.,s);c+=.035*min(D(max(dot(n,h),0.),r),8.)*max(nl,0.)*s*1.3;
 o=vec4(tone(c),coc(P));}`;
// ---- sleeves ----
const VS_A=COM+`in vec3 p,n;uniform mat4 M;uniform float dp;out vec3 P,N,L;void main(){vec4 w=M*vec4(p,1.);P=w.xyz;N=mat3(M)*n;L=p;gl_Position=(dp>.5?SM:VP)*w;}`;
const FS_A=COM+LIB+`in vec3 P,N,L;void main(){vec3 n=normalize(N);float an=atan(L.y,L.x);float rib=L.z<.80?sin(an*46.):0.;float w=sin((L.z*70.+an*20.))*sin((L.z*70.-an*20.));float f=clamp(3.5/distance(eye,P)-.25,0.,1.);n=normalize(n+vec3(w,-w,rib*2.)*.05*f+vec3(-L.y,L.x,0.)*rib*.5);
 vec3 c=vec3(.017,.022,.046)*(1.+.25*w*f+.25*rib)*(.75+.5*n3(L*5.));vec3 v=normalize(eye-P);vec3 x=lit(c,n,P,.85,0.,1.,vec3(0))+vec3(.03,.045,.09)*pw(1.-max(dot(n,v),0.),3.);o=vec4(tone(x),coc(P));}`;
// ---- room and picture finish ----
const VS_Q=`#version 300 es
in vec2 p;out vec2 u;void main(){u=p*.5+.5;gl_Position=vec4(p,.99999,1.);}`;
const FS_B=COM+LIB+`in vec2 u;uniform vec3 cr,cu,cf;void main(){vec3 d=normalize(cf+(u.x*2.-1.)*cr+(u.y*2.-1.)*cu);vec3 c=sky(d,0.)*1.35;o=vec4(tone(c),.16);}`;
const FS_G=COM+`in vec2 u;out vec4 o;uniform vec4 gc;uniform vec2 pq;void main(){vec2 q=u*2.-1.;float a=pw(max(0.,1.-length(q)),pq.x);o=vec4(gc.rgb*a,a*gc.a);}`; // soft spot (shadow or halo)
const VS_G=COM+`in vec2 p;uniform vec3 gp,gx,gy;out vec2 u;void main(){u=p*.5+.5;gl_Position=VP*vec4(gp+gx*p.x+gy*p.y,1.);}`;
const FS_D=`#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform sampler2D A;uniform vec2 px;uniform float br;void main(){vec4 s=vec4(0);for(int i=0;i<4;i++)s+=texture(A,u+(vec2(i&1,i>>1)*2.-1.)*px);s*=.25;if(br>.5){float l=max(s.r,max(s.g,s.b));o=vec4(s.rgb,s.a);}else o=s;}`;
const FS_W=`#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform sampler2D A;uniform vec2 px;uniform float md;void main(){vec4 s=vec4(0);float w=0.;for(int i=-5;i<=5;i++){float g=exp(-float(i*i)/11.);vec4 c=texture(A,u+px*float(i));if(md>.5){float l=max(c.r,max(c.g,c.b));c.rgb*=smoothstep(.80,1.,l);}s+=c*g;w+=g;}o=s/w;}`;
const FS_P=`#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform sampler2D A,BL,GLW;uniform float t,fl;void main(){vec4 a=texture(A,u),b=texture(BL,u);vec3 c=mix(a.rgb,b.rgb,smoothstep(.12,.55,min(a.a,mix(b.a,a.a,.6))));c+=texture(GLW,u).rgb*.62;vec2 q=u-vec2(.5,.52);c*=1.-.62*smoothstep(.25,.85,length(q*vec2(1.05,.95)));
 float l=dot(c,vec3(.3,.6,.1));c=mix(vec3(l),c,1.10);c=mix(c,c*c*(3.-2.*c),.22);c+=fl*vec3(1.,.95,.85)*.5;c+=(fract(sin(dot(gl_FragCoord.xy+t,vec2(12.9898,78.233)))*43758.5453)-.5)*.018;o=vec4(c,1.);}`;
let PS,PC,PH,PA,PB,PG,PD,PW,PP,PSd,PCd,PHd,PAd;
const vao=(b,at,ix)=>{const a=gl.createVertexArray();gl.bindVertexArray(a);for(const[buf,l]of at){gl.bindBuffer(gl.ARRAY_BUFFER,buf);for(const[i,n,t,nr,st,of,dv]of l){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,t,nr,st,of);if(dv)gl.vertexAttribDivisor(i,dv)}}if(ix)gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ix);gl.bindVertexArray(null);return a},buf=(d,t=gl.ARRAY_BUFFER,u=gl.STATIC_DRAW)=>{const b=gl.createBuffer();gl.bindVertexArray(null);gl.bindBuffer(t,b);gl.bufferData(t,d,u);return b};
// a box with rounded edges
function rbox(sx,sy,sz,r,cb){const G=h=>{const b=h-r;return[-h,-b-r*.5,-b,b,b+r*.5,h]},H3=[sx,sy,sz];for(let ax=0;ax<3;ax++)for(const s of[-1,1]){const A=G(H3[(ax+1)%3]),B=G(H3[(ax+2)%3]);for(let i=0;i<5;i++)for(let j=0;j<5;j++){const c=[[i,j],[i+1,j],[i+1,j+1],[i,j],[i+1,j+1],[i,j+1]];if(s<0)c.reverse();for(const[a,e]of c){const p=[0,0,0];p[ax]=s*H3[ax];p[(ax+1)%3]=A[a];p[(ax+2)%3]=B[e];const k=p.map((x,q)=>cl(x,-H3[q]+r,H3[q]-r)),d=v3.nrm(p.map((x,q)=>x-k[q]));cb(k.map((x,q)=>x+d[q]*r),d)}}}}
let VSET,nSet,VCUB,nCub,VSOL,VHAND,nHand,VARM,nArm,VQ,ibuf,TX={};const inst=new Float32Array(15*400);
// ---- where things are ----
const PADY=.19,PADC=[0,PADY,-5.0],SBOARD=[0,2.92,-10.35],STANDS=[[-2.02,1.02,-8.75,.80],[2.02,1.02,-8.75,.80],[-2.55,.40,-7.05,.72],[2.55,.40,-7.05,.72]];
function buildSet(){const v=[];const add=(c,h,r,col,mt,rot)=>rbox(...h,r,(p,n)=>{if(rot){p=qrot(rot,p);n=qrot(rot,n)}v.push(p[0]+c[0],p[1]+c[1],p[2]+c[2],...n,...col,...mt,0,0)});
 const plane=(c,hx,hy,q,uv,col,mt)=>{const n=qrot(q,[0,0,1]);for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){const p=v3.add(c,qrot(q,[a*hx,b*hy,0]));v.push(...p,...n,...col,...mt,uv[0]+(a+1)/2*uv[2],uv[1]+(1-b)/2*uv[3])}};
 const flat=qax([1,0,0],-PI/2),tilt=qax([1,0,0],-.10),I=[0,0,0,1],blk=[.016,.018,.025],gold=[1,.62,.20],teal=[.03,.62,.80],mag=[.85,.12,.85];
 add([0,-.55,-6.3],[7.5,.52,5.0],.05,[0,0,0],[.4,0,0,1]);add([0,-.035,-6.1],[3.05,.055,3.35],.03,[0,0,0],[.8,0,0,2]);
 // pad
 add([0,.08,-5],[1.66,.10,.68],.075,[.020,.022,.030],[.42,0,0,9]);add([0,.03,-5],[1.70,.045,.72],.04,[.010,.010,.014],[.3,0,0,0]);
 plane([-1.02,.182,-5],.5,.5,flat,[0,0,.25,.5],[0,0,0],[.4,0,0,6]);plane([1.02,.182,-5],.5,.5,flat,[.25,0,-.25,.5],[0,0,0],[.4,0,0,6]);
 add([0,.185,-5.02],[.47,.03,.27],.028,[.03,.032,.04],[.25,0,0,0]);plane([0,.217,-5.02],.415,.205,flat,[0,0,1,1],[0,0,0],[.2,0,0,5]);
 add([-.30,.19,-5.44],[.055,.035,.055],.03,[1,.04,.03],[.2,0,1,7]);add([.30,.19,-5.44],[.055,.035,.055],.03,[.05,1,.18],[.2,0,1,8]);
 add([-.14,.19,-4.52],[.09,.025,.04],.02,[.35,.36,.40],[.3,1,0,0]);add([.14,.19,-4.52],[.09,.025,.04],.02,[.55,.03,.03],[.3,0,.1,0]);
 // score board
 const B=SBOARD,at=(x,y,z)=>v3.add(B,qrot(tilt,[x,y,z]));
 add(B,[2.62,.66,.16],.12,[.014,.016,.022],[.32,0,0,0],tilt);for(const s of[-1,1]){add(at(0,s*.60,.13),[2.50,.022,.03],.02,teal,[.3,0,2.4,0],tilt);add(at(s*2.52,0,.13),[.022,.58,.03],.02,teal,[.3,0,2.4,0],tilt);add([s*1.55,1.1,-10.55],[.06,1.5,.06],.03,[.05,.055,.07],[.25,1,0,0]);add([s*1.55,.03,-10.55],[.30,.05,.24],.04,[.03,.03,.04],[.3,1,0,0])}
 plane(at(-1.72,0,.17),.68,.44,tilt,[.5,0,.25,.25],[0,0,0],[.2,0,1.6,3]);plane(at(.02,-.01,.171),1.02,.46,tilt,[0,0,1,1],[0,0,0],[.2,0,0,4]);plane(at(1.78,0,.17),.66,.46,tilt,[.75,0,.25,.25],[0,0,0],[.2,0,1.5,3]);
 // name plate
 const np=at(0,-1.02,.22);add(np,[1.86,.27,.07],.05,gold,[.22,1,.02,0],tilt);plane(v3.add(np,[0,.008,.078]),1.80,.215,tilt,[.5,.25,.5,.1171875],[0,0,0],[.3,0,1.2,3]);
 // trophy stands
 STANDS.forEach(([x,y,z,s],i)=>{const c=i<2?(i?mag:gold):(i>2?teal:mag),w=i<2?.52:.47,ed=i===0?[1,.62,.20]:c,h=y-.07;add([x,h/2-.02,z],[w-.05,h/2,w-.05],.035,blk,[.22,0,0,0]);add([x,y-.045,z],[w,.045,w],.03,i?[.10,.10,.13]:gold,[.2,1,0,0]);add([x,y-.105,z],[w+.012,.014,w+.012],.012,ed,[.3,0,i?1.7:1.0,0]);add([x,.03,z],[w+.04,.035,w+.04],.025,i?[.12,.12,.15]:gold,[.24,1,0,0]);add([x,y+.012,z],[w-.13,.02,w-.13],.015,[.5,.55,.62],[.05,1,0,0]);
  const ty=i<2?y-.31:y-.225;plane([x,ty,z+w-.045],w-.09,i<2?.115:.088,I,[.25*(i%4),.25*0+.5*0+.875,.25,.0625],[0,0,0],[.4,0,1.15,3])});
 // light bar behind the mat
 add([0,.02,-9.62],[3.0,.03,.03],.02,teal,[.3,0,1.3,0]);
 const f=new Float32Array(v);nSet=v.length/15;VSET=vao(0,[[buf(f),[[0,3,gl.FLOAT,false,60,0],[1,3,gl.FLOAT,false,60,12],[2,3,gl.FLOAT,false,60,24],[3,4,gl.FLOAT,false,60,36],[4,2,gl.FLOAT,false,60,52]]]])}
const b64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
function texOf(c,mip=true,size){const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);if(mip)gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);const x=gl.getExtension('EXT_texture_filter_anisotropic');if(x&&mip)gl.texParameterf(gl.TEXTURE_2D,x.TEXTURE_MAX_ANISOTROPY_EXT,4);return t}
let FB={},SHF,SHT,RW=0,RH=0;const SHN=1536;
function target(w,h){if(FB.w===w&&FB.h===h)return;for(const k in FB)if(FB[k]?.t){gl.deleteFramebuffer(FB[k].f);gl.deleteTexture(FB[k].t)}if(FB.ms){gl.deleteFramebuffer(FB.ms);FB.rb.forEach(r=>gl.deleteRenderbuffer(r))}
 const T=(w,h)=>{const t=gl.createTexture(),f=gl.createFramebuffer();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,w,h);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return{t,f,w,h}};
 const q=[Math.ceil(w/4),Math.ceil(h/4)],e=[Math.ceil(w/8),Math.ceil(h/8)];FB={w,h,main:T(w,h),a:T(...q),b:T(...q),c:T(...e),d:T(...e)};const ms=gl.createFramebuffer(),r1=gl.createRenderbuffer(),r2=gl.createRenderbuffer(),S=Math.min(4,gl.getParameter(gl.MAX_SAMPLES));gl.bindFramebuffer(gl.FRAMEBUFFER,ms);gl.bindRenderbuffer(gl.RENDERBUFFER,r1);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,S,gl.RGBA8,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,r1);gl.bindRenderbuffer(gl.RENDERBUFFER,r2);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,S,gl.DEPTH_COMPONENT24,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,r2);FB.ms=ms;FB.rb=[r1,r2]}
function glInit(){const as=['p','n','col','mt','uv'],ac=['p','n','home','r0','r1','r2'],ah=['p','n','at','bi','bw'];PS=prog(VS_S,FS_S,as);PC=prog(VS_C,FS_C,ac);PH=prog(VS_H,FS_H,ah);PA=prog(VS_A,FS_A,['p','n']);PSd=prog(VS_S,DEPTH,as);PCd=prog(VS_C,DEPTH,ac);PHd=prog(VS_H,DEPTH,ah);PAd=prog(VS_A,DEPTH,['p','n']);PB=prog(VS_Q,FS_B,['p']);PG=prog(VS_G,FS_G,['p']);PD=prog(VS_Q,FS_D,['p']);PW=prog(VS_Q,FS_W,['p']);PP=prog(VS_Q,FS_P,['p']);
 buildSet();
 const cu=(h,r)=>{const v=[];rbox(h,h,h,r,(p,n)=>v.push(...p,...n));return v},F=gl.FLOAT;ibuf=buf(inst.byteLength,gl.ARRAY_BUFFER,gl.DYNAMIC_DRAW);const I4=[[2,3,F,false,60,0,1],[3,4,F,false,60,12,1],[4,4,F,false,60,28,1],[5,4,F,false,60,44,1]];
 let v=cu(.496,.062);nCub=v.length/6;VCUB=vao(0,[[buf(new Float32Array(v)),[[0,3,F,false,24,0],[1,3,F,false,24,12]]],[ibuf,I4]]);v=cu(.499,.022);VSOL=vao(0,[[buf(new Float32Array(v)),[[0,3,F,false,24,0],[1,3,F,false,24,12]]],[ibuf,I4]]);
 const hv=b64(HAND.v),hi=b64(HAND.i);HAND.v=HAND.i=null;nHand=hi.length/2;const hb=buf(hv),ib=buf(hi,gl.ELEMENT_ARRAY_BUFFER);VHAND=vao(0,[[hb,[[0,3,gl.SHORT,true,20,0],[1,3,gl.BYTE,true,20,6],[2,3,gl.UNSIGNED_BYTE,true,20,9],[3,4,gl.UNSIGNED_BYTE,false,20,12],[4,4,gl.UNSIGNED_BYTE,true,20,16]]]],ib);
 // sleeve: along +z of the forearm, with folds
 {const A=36,Z=54,pt=(a,z)=>{const t=a/A*2*PI,L=z/(Z-1),zz=.50+L*L*2.0+L*3.4,cu=zz<.80,b=.375+.24*Math.min(1,Math.max(0,(zz-.80)*.9))**.6+.035*zz;const fold=cu?.012*Math.sin((zz-.5)/.30*PI):(.030*Math.sin(zz*9+1.7*Math.sin(t*2+zz)+Math.cos(t)*2.2)+.020*Math.sin(zz*17+3*Math.sin(t+1))+.018*Math.sin(t*3+zz*4))*Math.min(1,(zz-.8)*5);const r=(b+fold)*(z===0?.93:1);return[Math.cos(t)*r*1.04,Math.sin(t)*r*.93,zz]},v=[],ix=[];for(let z=0;z<Z;z++)for(let a=0;a<=A;a++){const p=pt(a,z),u=v3.sub(pt(a+.3,z),pt(a-.3,z)),w=v3.sub(pt(a,Math.min(z+.4,Z-1)),pt(a,Math.max(z-.4,0)));v.push(...p,...v3.nrm(v3.crs(u,w)));if(z<Z-1&&a<A){const i=z*(A+1)+a,j=i+A+1;ix.push(i,i+1,j,i+1,j+1,j)}}
  // inside of the cuff
  const o=v.length/6;for(let a=0;a<=A;a++){const p=pt(a,0);v.push(...p,0,0,-1,p[0]*.80,p[1]*.80,p[2]+.10,0,0,-1);if(a<A){const i=o+a*2;ix.push(i,i+1,i+2,i+1,i+3,i+2)}}nArm=ix.length;VARM=vao(0,[[buf(new Float32Array(v)),[[0,3,F,false,24,0],[1,3,F,false,24,12]]]],buf(new Uint16Array(ix),gl.ELEMENT_ARRAY_BUFFER))}
 VQ=vao(0,[[buf(new Float32Array([-1,-1,3,-1,-1,3])),[[0,2,F,false,0,0]]]]);TX.sq=vao(0,[[buf(new Float32Array([-1,-1,1,-1,1,1,-1,-1,1,1,-1,1])),[[0,2,F,false,0,0]]]]);
 SHT=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,SHT);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,SHN,SHN);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL]])gl.texParameteri(gl.TEXTURE_2D,a,b);SHF=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,SHF);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,SHT,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
 gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);
 // contact shade on the table
 const a=mk(512,512),x=a.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,512,512);const bx=(cx,cz,w,d,b,k)=>{x.filter=`blur(${b}px)`;x.fillStyle=`rgba(0,0,0,${k})`;const s=512/12;x.fillRect((cx-w+6)*s,(cz-d+13)*s,w*2*s,d*2*s)};bx(0,-5,1.7,.75,5,.75);STANDS.forEach(([X,,z],i)=>{bx(X,z,.56,.56,4,.85);bx(X,z,.6,.6,16,.6)});bx(0,-6.1,3.1,3.4,6,.25);TX.ao=texOf(a,false)}
// ---- signs: one picture that is redrawn only when a word changes ----
const ATL=mk(1024,1024),ax2=ATL.getContext('2d'),DIG=mk(512,230),dx2=DIG.getContext('2d');let atKey='',dgKey='';
function atlas(sig){if(sig.key!==atKey){atKey=sig.key;const x=ax2;x.setTransform(1,0,0,1,0,0);x.shadowBlur=0;x.fillStyle='#000';x.fillRect(0,0,1024,1024);
  // touch field: ring and open hand
  x.strokeStyle='#f00';x.lineWidth=9;x.beginPath();x.arc(128,256,112,0,7);x.stroke();x.lineWidth=3;x.beginPath();x.arc(128,256,97,0,7);x.stroke();x.lineCap='round';x.save();x.translate(128,268);x.rotate(-.12);x.lineWidth=17;for(const[a,l]of[[-.42,66],[-.12,78],[.14,74],[.42,58]]){x.beginPath();x.moveTo(Math.sin(a)*22,-Math.cos(a)*16);x.lineTo(Math.sin(a)*l,-Math.cos(a)*l);x.stroke()}x.beginPath();x.moveTo(18,18);x.lineTo(56,-6);x.stroke();x.fillStyle='#f00';x.beginPath();x.ellipse(0,12,29,31,0,0,7);x.fill();x.restore();
  text('ROMI CUBE',512,644,180,{g:x,max:1000});x.save();x.translate(512,832);x.transform(1,0,-.22,1,0,0);text('ROMI LIVE',0,-6,92,{g:x,max:900});x.fillRect(-300,46,560,7);x.restore();
  // board left and right
  x.shadowColor='#4fdcff';x.shadowBlur=22;const sq=(cx,k,f)=>{x.save();x.translate(cx,0);x.scale(k,1);f();x.restore()};sq(640,.66,()=>text(sig.size,0,132,sig.size.length>3?96:150,{g:x,c:'#8fefff',max:340}));x.shadowBlur=0;
  sq(896,.7,()=>{text('BEST 3x3',0,48,52,{g:x,c:'#ffb52e',max:330});if(sig.best){clock(x,sig.best,132,86,50,74,'#ffd27a','');text(sig.bestN,0,216,44,{g:x,c:'#fff',max:340})}else text('– – –',0,128,60,{g:x,c:'#7a6330'})});
  // name plate
  {const y=316;x.fillStyle='#140d05';x.fillRect(512,256,512,120);x.font='62px '+FONT;x.save();x.translate(768,0);x.scale(.51,1);x.font='72px '+FONT;const n=sig.name,mw=sig.av?800:930,w=Math.min(mw,x.measureText(n).width),l=-w/2+(sig.av?44:0);if(sig.av){x.drawImage(sig.av,l-94,y-40,80,80);x.strokeStyle='#ffc24a';x.lineWidth=5;x.beginPath();x.arc(l-54,y,41,0,7);x.stroke()}text(n,l,y+3,72,{g:x,al:'left',c:'#ffe7b4',max:mw});x.restore()}
  sig.tags.forEach((t,i)=>{const cx=128+256*i;x.fillStyle='#0a0b10';x.fillRect(256*i,896,256,64);text(t,cx,930,42,{g:x,c:t[0]==='@'?'#fff':'#e8bd63',max:236})});
  gl.activeTexture(gl.TEXTURE0);if(TX.at)gl.deleteTexture(TX.at);TX.at=texOf(ATL)}
 const k=sig.clock.toFixed(2);if(k!==dgKey){dgKey=k;const x=dx2;x.fillStyle='#000';x.fillRect(0,0,512,230);clock(x,sig.clock,496,34,80,162,'#f00','#0f0');gl.activeTexture(gl.TEXTURE0);if(TX.dg){gl.bindTexture(gl.TEXTURE_2D,TX.dg);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,DIG)}else TX.dg=texOf(DIG,false)}}
// ---- drawing ----
const m43=(o,m,i)=>{for(let r=0;r<3;r++)for(let c=0;c<4;c++)o[i++]=m[c*4+r]};
const LV=(()=>{const f=v3.nrm([.424,-.782,-.457]),r=v3.nrm(v3.crs(f,[0,1,0])),u=v3.crs(r,f),c=[0,.2,-6.4],x=4.6,y=3.6,z=6;return new Float32Array([r[0]/x,u[0]/y,f[0]/z,0,r[1]/x,u[1]/y,f[1]/z,0,r[2]/x,u[2]/y,f[2]/z,0,-v3.dot(r,c)/x,-v3.dot(u,c)/y,-v3.dot(f,c)/z,1])})();
let CAMM=null;
function setCam(e,t,k,cy){const f=v3.nrm(v3.sub(t,e)),r=v3.nrm(v3.crs(f,[0,1,0])),u=v3.crs(r,f),n=.25,F=40,sx=k/540,sy=k/1200,oy=1-cy/1200,A=(F+n)/(F-n),B=-2*F*n/(F-n);const row=(a,b)=>[a[0],a[1],a[2],b],R=[v3.mul(r,sx),v3.add(v3.mul(u,sy),v3.mul(f,oy)),v3.mul(f,A),f],T=[0,0,B,0],m=new Float32Array(16);for(let i=0;i<4;i++){for(let j=0;j<3;j++)m[j*4+i]=R[i][j];m[12+i]=T[i]-v3.dot(R[i],e)}CAMM={m,e,f:v3.sub(f,v3.mul(u,oy/sy)),r:v3.mul(r,1/sx),u:v3.mul(u,1/sy)}}
const project=p=>{const m=CAMM.m,w=m[3]*p[0]+m[7]*p[1]+m[11]*p[2]+m[15];return[540+(m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12])/w*540,1200-(m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13])/w*1200,w]};
function base(p,S,dp){gl.useProgram(p);gl.uniformMatrix4fv(p.VP,false,CAMM.m);gl.uniformMatrix4fv(p.SM,false,LV);if(p.dp)gl.uniform1f(p.dp,dp);if(dp)return;gl.uniform3fv(p.eye,CAMM.e);gl.uniform1f(p.time,S.time);gl.uniform1f(p.focus,S.focus);gl.uniform4fv(p.glow,S.glow);gl.uniform1i(p.ENV,1);gl.uniform1i(p.SH,2)}
const IDN=[{h:[0,0,0],p:[0,0,0],r:[[1,0,0],[0,1,0],[0,0,1]]}];
function cubeGeo(c,dp,pass){const p=dp?PCd:PC,N=c.solid?1:c.T[0];let o=0;const co=Math.cos(c.ang||0),si=Math.sin(c.ang||0),mv=c.mv;
 for(const k of c.solid?IDN:c.cube){let rows=k.r,q=k.p;if(mv&&mv.L.includes(Math.round(q[mv.ax]+(N-1)/2))){const a=(mv.ax+1)%3,b=(mv.ax+2)%3,ro=v=>{const w=[...v];w[a]=v[a]*co-v[b]*si;w[b]=v[a]*si+v[b]*co;return w};q=ro(q);const C=[0,1,2].map(j=>ro([rows[0][j],rows[1][j],rows[2][j]]));rows=[0,1,2].map(i=>[C[0][i],C[1][i],C[2][i]])}
  inst[o++]=k.h[0]/N;inst[o++]=k.h[1]/N;inst[o++]=k.h[2]/N;for(let i=0;i<3;i++){inst[o++]=rows[i][0];inst[o++]=rows[i][1];inst[o++]=rows[i][2];inst[o++]=q[i]/N}}
 gl.bindBuffer(gl.ARRAY_BUFFER,ibuf);gl.bufferSubData(gl.ARRAY_BUFFER,0,inst.subarray(0,o));gl.uniformMatrix4fv(p.M,false,mat(c.pose));gl.uniform1f(p.N,N);gl.bindVertexArray(c.solid?VSOL:VCUB);const n=c.solid?1:c.cube.length;
 if(!dp){gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,c.tex);gl.uniform1i(p.T,0);gl.uniform1f(p.NN,c.T[0]);gl.uniform1f(p.kind,c.T[5]);gl.uniform1f(p.solid,c.solid?1:0);gl.uniform1f(p.lift,c.lift??.12);gl.uniform3f(p.edge,...c.T[4]);
  if(c.T[5]===1){gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.ONE,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE);gl.cullFace(gl.FRONT);gl.depthMask(false);gl.drawArraysInstanced(gl.TRIANGLES,0,nCub,n);gl.depthMask(true);gl.cullFace(gl.BACK)}}
 gl.drawArraysInstanced(gl.TRIANGLES,0,nCub,n);gl.disable(gl.BLEND)}
const NAILS=(()=>{const o={p:[],x:[],s:[]};for(let f=0;f<5;f++){const j=HJ[f],r=HR[f],x=v3.nrm(v3.sub(j[3],j[2])),n=v3.nrm(v3.sub(HN[f],v3.mul(x,v3.dot(HN[f],x)))),s=v3.crs(x,n);o.p.push(...v3.add(v3.sub(j[3],v3.mul(x,r*.02)),v3.mul(n,r*.40)),r);o.x.push(...x);o.s.push(...s)}return o})();
const BU=new Float32Array(204);
function handGeo(h,dp){const p=dp?PHd:PH;gl.useProgram(p);h.B.forEach((m,i)=>m43(BU,m,i*12));gl.uniform4fv(p.B,BU);gl.uniformMatrix4fv(p.M,false,h.M);if(!dp){gl.uniform1f(p.side,h.side);gl.uniform4fv(p.NP,NAILS.p);gl.uniform3fv(p.NX,NAILS.x);gl.uniform3fv(p.NS,NAILS.s)}gl.frontFace(h.side<0?gl.CW:gl.CCW);gl.bindVertexArray(VHAND);gl.drawElements(gl.TRIANGLES,nHand,gl.UNSIGNED_SHORT,0);
 const q=dp?PAd:PA;gl.useProgram(q);gl.uniformMatrix4fv(q.M,false,mul(h.M,h.B[16]));gl.bindVertexArray(VARM);gl.disable(gl.CULL_FACE);gl.drawElements(gl.TRIANGLES,nArm,gl.UNSIGNED_SHORT,0);gl.enable(gl.CULL_FACE);gl.frontFace(gl.CCW)}
// S: {cubes, hands, spots, sign, lamp, pads, focus, glow, time, flash}
function render(S){target(RW,RH);atlas(S.sign);const T=(u,t)=>{gl.activeTexture(gl.TEXTURE0+u);gl.bindTexture(gl.TEXTURE_2D,t)};
 T(2,null);gl.bindFramebuffer(gl.FRAMEBUFFER,SHF);gl.viewport(0,0,SHN,SHN);gl.disable(gl.BLEND);gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,3);base(PSd,S,1);gl.bindVertexArray(VSET);gl.drawArrays(gl.TRIANGLES,0,nSet);base(PCd,S,1);for(const c of S.cubes)cubeGeo(c,1);base(PHd,S,1);base(PAd,S,1);for(const h of S.hands)handGeo(h,1);gl.disable(gl.POLYGON_OFFSET_FILL);
 gl.bindFramebuffer(gl.FRAMEBUFFER,FB.ms);gl.viewport(0,0,RW,RH);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);T(1,TX.env);T(2,SHT);
 base(PS,S);T(0,TX.at);T(3,TX.dg);T(4,TX.ao);gl.uniform1i(PS.ATL,0);gl.uniform1i(PS.DIG,3);gl.uniform1i(PS.AO,4);gl.uniform4f(PS.lamp,...S.lamp,0,0);gl.uniform3f(PS.pads,...S.pads);gl.bindVertexArray(VSET);gl.drawArrays(gl.TRIANGLES,0,nSet);
 const spot=s=>{gl.uniform3f(PG.gp,...s.p);gl.uniform3f(PG.gx,...s.x);gl.uniform3f(PG.gy,...s.y);gl.uniform4f(PG.gc,...s.c);gl.uniform2f(PG.pq,s.k||1.5,0);gl.drawArrays(gl.TRIANGLES,0,6)};
 base(PG,S);gl.bindVertexArray(TX.sq);gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.ONE,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE);gl.depthMask(false);gl.disable(gl.CULL_FACE);for(const s of S.spots)if(!s.late)spot(s);gl.depthMask(true);gl.enable(gl.CULL_FACE);gl.disable(gl.BLEND);
 base(PH,S);T(0,TX.at);gl.uniform1i(PH.ATL,0);base(PA,S);for(const h of S.hands){T(0,TX.at);handGeo(h,0)}
 base(PC,S);for(const c of S.cubes)if(c.T[5]!==1)cubeGeo(c,0);
 base(PB,S);gl.uniform3fv(PB.cr,CAMM.r);gl.uniform3fv(PB.cu,CAMM.u);gl.uniform3fv(PB.cf,CAMM.f);gl.depthFunc(gl.LEQUAL);gl.bindVertexArray(VQ);gl.drawArrays(gl.TRIANGLES,0,3);gl.depthFunc(gl.LESS);
 base(PC,S);for(const c of S.cubes)if(c.T[5]===1)cubeGeo(c,0);
 base(PG,S);gl.bindVertexArray(TX.sq);gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.ONE,gl.ONE,gl.ZERO,gl.ONE);gl.depthMask(false);gl.disable(gl.CULL_FACE);for(const s of S.spots)if(s.late)spot(s);gl.depthMask(true);gl.enable(gl.CULL_FACE);gl.disable(gl.BLEND);
 gl.bindFramebuffer(gl.READ_FRAMEBUFFER,FB.ms);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,FB.main.f);gl.blitFramebuffer(0,0,RW,RH,0,0,RW,RH,gl.COLOR_BUFFER_BIT,gl.NEAREST);
 // soft background and glow
 gl.disable(gl.DEPTH_TEST);gl.bindVertexArray(VQ);const q=(p,to,tex,f)=>{gl.useProgram(p);gl.bindFramebuffer(gl.FRAMEBUFFER,to?to.f:null);gl.viewport(0,0,to?to.w:RW,to?to.h:RH);T(0,tex);gl.uniform1i(p.A,0);f?.(p);gl.drawArrays(gl.TRIANGLES,0,3)};const{a,b,c,d}=FB;
 q(PD,a,FB.main.t,p=>gl.uniform2f(p.px,1/RW,1/RH));q(PW,c,a.t,p=>{gl.uniform2f(p.px,1.4/c.w,0);gl.uniform1f(p.md,1)});q(PW,d,c.t,p=>{gl.uniform2f(p.px,0,1.4/c.h);gl.uniform1f(p.md,0)});
 q(PW,b,a.t,p=>{gl.uniform2f(p.px,.8/a.w,0);gl.uniform1f(p.md,0)});q(PW,a,b.t,p=>gl.uniform2f(p.px,0,.8/a.h));
 q(PP,null,FB.main.t,p=>{T(5,a.t);T(6,d.t);gl.uniform1i(p.BL,5);gl.uniform1i(p.GLW,6);gl.uniform1f(p.t,S.time%7);gl.uniform1f(p.fl,S.flash||0)});gl.enable(gl.DEPTH_TEST)}
