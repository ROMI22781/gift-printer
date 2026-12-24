// ---------- hands at work ----------
let ready=false,dbg=null;const CUBEP={p:[0,.5,-6.55],q:[0,0,0,1],s:1},PADP={p:[0,PADY+.01,-5],q:[0,0,0,1],s:1};
const lerpA=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t),hop=t=>4*t*(1-t);
class Hand{constructor(sd){this.sd=sd;this.pose='pad';this.par='pad';this.t=1;this.dur=1;this.arc=0;this.tw=[0,0,0];this.loose=0;this.fl=0;this.now={w:null,a:null}}
 go(pose,par,dur=.3,arc=.0){this.from={w:this.now.w,a:this.now.a};this.pose=pose;this.par=par;this.t=0;this.dur=dur;this.arc=arc}
 step(dt,turning){this.t+=dt;if(!turning){const k=Math.exp(-dt*15);this.tw=this.tw.map(x=>x*k);this.fl=this.fl>0?Math.max(0,this.fl-dt*7):0}
  const want=turning?0:cl(Math.hypot(...this.tw)/.45);this.loose+=(want-this.loose)*Math.min(1,dt*26);
  let par=this.par==='pad'?PADP:CUBEP,a=P[this.pose].a,w=P[this.pose].w;
  if(this.par==='cube'&&this.pose!=='pinch'){const[x,y,z]=this.tw;if(x||y||z)par=on(par,{p:[0,0,0],q:qeul(x,y,z),s:1});if(this.loose>.01){a=lerpA(a,P.open.a,this.loose);w=blend(w,P.open.w,this.loose)}if(this.fl>0){const f=this.fl;a=f<.3?lerpA(a,P.flickA.a,f/.3):lerpA(P.flickA.a,P.flickB.a,(f-.3)/.7)}
   const b=now0*2.1+this.sd;a=a.slice();a[13]+=.06*Math.sin(b*1.7);a[9]+=.03*Math.sin(b*2.3+1)}
  else if(this.pose==='pad'){a=a.slice();const b=now0*1.6+this.sd*2;for(let f=0;f<4;f++)a[f*4+1]-=.05*Math.max(0,Math.sin(b+f*.7))}
  if(this.sd<0)par=flipX(par);let W=on(par,w),t=cl(this.t/this.dur);if(t<1&&this.from?.w){const e=sm(t);W=blend(this.from.w,W,e);W.p[1]+=this.arc*hop(e);a=lerpA(this.from.a,a,sm(t*1.15));if(this.arc)a=a.map((x,i)=>i<16&&i%4?x-.25*hop(e)*(i%4===1?1:.4):x)}
  this.now={w:W,a}}
 draw(){const W=this.now.w,B=bones(this.now.a),el=[2.05,.05,-.35],u=v3.nrm(qrot(qinv(W.q),v3.sub(el,W.p))),ax=v3.crs([0,0,1],u),s=Math.hypot(...ax),an=Math.min(1.15,Math.atan2(s,u[2]));B.push(mat({p:[0,0,0],q:s>1e-4?qax(v3.mul(ax,1/s),an):[0,0,0,1]}));const M=mat(W);if(this.sd<0)for(const i of[0,4,8,12])M[i]*=-1;return{B,M,side:this.sd}}}
const HANDS=[new Hand(1),new Hand(-1)],[HR_,HL_]=HANDS;
// ---------- the course of one cube ----------
const START=[0,.5,-6.75],HOLD=[0,1.22,-4.75],SHOWP=[0,1.72,-3.45],EYEL=[0,2.92,-.82],SHOWQ=qax([1,0,0],-Math.atan2(EYEL[1]-SHOWP[1],EYEL[2]-SHOWP[2]));
const CAMS={wide:[[0,3.95,1.15],[0,1.05,-7],1650,1185],near:[[0,3.35,.0],[0,1.18,-6],1650,1190],lens:[EYEL,SHOWP,1650,1240],place:[[0,3.35,-.9],[0,.95,-8.2],1700,1190]};
let lastT=0,sweep3=0,now0=0,cam=CAMS.wide.map(x=>Array.isArray(x)?[...x]:x),flash=0,SPD=1;
function nextUp(c){if(c.i<c.rep)queue.unshift({...c,i:c.i+1,src:c.src,to:null});if(pile.length>=SLOTS.length)sweep=.001;cur=null;if(!sweep)nextOne()}
function advance(dt){if(!cur){if(started&&!busy&&!sweep)nextOne();return}
 const c=cur;c.t+=dt;
 if(c.ph==='ready'){if(!c.d0){c.d0=1;sfx.drop()}if(!c.b&&c.t>.30){c.b=1;sfx.beep(1300)}if(c.t>.62){c.ph='grab';c.t=0;sfx.beep(2100);HR_.go('hold','cube',.24,.12);HL_.go('hold','cube',.24,.12)}}
 else if(c.ph==='grab'){c.clock+=dt;if(c.t>.36){c.ph='solve';c.t=0}}
 else if(c.ph==='solve'){const q=c.rush?2.6:1;c.t+=dt*(q-1);c.clock+=dt*q;while(c.k<c.mv.length&&c.t>=c.mv[c.k].t1){apply(c.c,c.mv[c.k]);c.k++;sfx.click()}if(c.k>=c.mv.length){c.ph='show';c.t=0;sfx.win();sfx.whoosh();made++;for(const h of HANDS)h.go('show','cube',.22);flash=c.T[8]?.5:.22;c.rec=!c.thing&&!c.free&&c.T[0]===3&&(!best||c.clock<best.t);if(c.rec){best={t:c.clock,nick:c.nick};if(made>3)sfx.best()}if(!c.thing)burst(c.T[8]?90:34,540,1150)}}
 else if(c.ph==='show'){const L=(c.thing?1.15:c.rep>3?.95:c.T[8]?2.5:1.6);if(c.t>L){c.ph='put';c.t=0;sfx.whoosh();let st=-1;if(c.T[8]&&!c.thing&&c.i===c.rep)st=standN++%4;
   if(st>=0){const s=STANDS[st],o=stands[st];if(o)gl.deleteTexture(o.tex);stands[st]=null;c.to={p:[s[0],s[1]+.045+s[3]/2,s[2]],q:[0,0,0,1],s:s[3]};c.st=st}else{const i=pile.length;c.to={p:SLOTS[i],q:qax([0,1,0],R(-.05,.05)),s:PSZ};c.slot=i;c.st=-1}
   c.hd=c.to.p[0]<-.35?HL_:HR_;const o=c.hd===HR_?HL_:HR_;c.hd.go('pinch','cube',.26);o.go('pad','pad',.42,.15)}}
 else if(c.ph==='put'){if(!c.done&&c.t>.80){c.done=1;const e={tex:c.tex,T:c.T,pose:c.to,nick:c.nick,solid:true,pop:0,lift:.04};if(c.st>=0){stands[c.st]=e;const p=project(c.to.p);burst(34,p[0],p[1],.6);sfx.ding()}else pile[c.slot]=e;sfx.drop();c.hd.go('pad','pad',.46,.30)}
  if(c.t>1.0)nextUp(c)}}
function cubeAt(c,t){const ph=c.ph,b=now0*2.3+c.seed;if(ph==='ready'){const u=cl(t/.26),y=u<1?2.6*(1-u*u):.20*Math.abs(Math.sin(cl((t-.26)/.18)*PI))*(1-cl((t-.26)/.18));return{p:[START[0],START[1]+y,START[2]],q:qmul(qax([0,1,0],.42+(1-out(t/.45))*1.6),qax([1,0,0],(1-u)*1.2)),s:1}}
 const wob={p:[.05*Math.sin(b*1.3),.035*Math.sin(b*1.7+1),0],q:qmul(qax([0,1,0],.17*Math.sin(b*.9+2)),qmul(qax([1,0,0],.10*Math.sin(b)),qax([0,0,1],.05*Math.sin(b*1.2)))),s:1},H0={p:v3.add(HOLD,wob.p),q:wob.q,s:1};
 if(ph==='grab'){const u=sm((t-.12)/.26);return blend({p:START,q:qax([0,1,0],.42*(1-sm(t/.2))),s:1},H0,u)}
 if(ph==='solve'){return H0}
 const tilt=qmul(qax([0,1,0],.085*Math.sin((c.ph==='show'?t:0)*3.4)),qax([1,0,0],.03*Math.sin(t*2.6))),SH={p:SHOWP,q:qmul(SHOWQ,tilt),s:1};
 if(ph==='show')return blend(H0,SH,sm(t/.34));
 const mid={p:[c.to.p[0]*.25,1.75,-5.4],q:[0,0,0,1],s:.92},abv={p:v3.add(c.to.p,[0,.30,.05]),q:c.to.q,s:c.to.s};if(t<.32)return blend({p:SHOWP,q:SHOWQ,s:1},mid,sm(t/.32));if(t<.66){const u=sm((t-.32)/.34),r=blend(mid,abv,u);r.p[1]+=.35*hop(u);return r}return blend(abv,c.to,sm((t-.66)/.13))}
const DEMO=[],mystery=i=>{const c=mk(256,256),x=c.getContext('2d'),[a,b]=[['#ffcf5a','#7a3d00'],['#ff4fc3','#3a0d8a'],['#7fe9ff','#0b4f8f'],['#ffcf5a','#7a3d00']][i],G=x.createRadialGradient(128,110,10,128,128,190);G.addColorStop(0,a);G.addColorStop(1,b);x.fillStyle=G;x.fillRect(0,0,256,256);text('?',128,134,210,{g:x,c:'#fff'});return c};
function tick(now){const dt0=Math.min(.05,(now-lastT)/1000||0),dt=dt0;lastT=now;if(!ready||paused)return;now0=now/1000;
 advance(dt);if(sweep){sweep+=dt/.8;if(sweep>=1){sweep=0;pile.forEach(s=>gl.deleteTexture(s.tex));pile=[];sfx.whoosh()}}
 const c=cur,ph=c?c.ph:'idle',t=c?c.t:0;let mv=null,ang=0,e=0;if(ph==='solve'&&(mv=c.mv[c.k])){e=cl((c.t-mv.t0)/(mv.t1-mv.t0));ang=mv.q*PI/2*sm(e)}
 if(c&&!c.done){const p=cubeAt(c,t);Object.assign(CUBEP,p)}
 // which hand turns the layer, and how
 const act=[0,0];if(mv){const hi=mv.L[0]>=(mv.N-1)/2;if(mv.ax===0){const h=hi?HR_:HL_;h.tw=[ang*.86,0,0];act[hi?0:1]=1}else if(mv.ax===1){const h=mv.q>0?HL_:HR_;if(hi){h.fl=e<.95?.05+.95*e:1;act[h===HR_?0:1]=1}else{h.tw=[0,ang*.24,0];act[h===HR_?0:1]=1}}else{const h=HR_;h.tw=[0,0,ang*.55];act[0]=1}}
 HANDS.forEach((h,i)=>h.step(dt,act[i]));
 // camera: glides between places, with a little breath
 const C=ph==='show'?CAMS.lens:ph==='grab'||ph==='solve'?CAMS.near:ph==='put'&&t>.18&&!(c.st>=0)?CAMS.place:CAMS.wide,k=1-Math.exp(-dt*(ph==='show'?9:ph==='put'?5.5:4.6));cam=cam.map((x,i)=>Array.isArray(x)?v3.mix(x,C[i],k):lerp(x,C[i],k));
 const br=[.05*Math.sin(now0*.7),.03*Math.sin(now0*.9+1),0],push=ph==='solve'?.35*sm(t/Math.max(1,c.d)):0,kick=ph==='put'&&t>.80?.03*Math.exp(-(t-.80)*14)*Math.sin((t-.80)*70):0,E=v3.add(v3.add(cam[0],br),[0,kick-push*.3,-push]);if(dbg){setCam(...dbg)}else setCam(E,v3.add(cam[1],v3.mul(br,.5)),cam[2],cam[3]);
 const cubes=[],spots=[],flat=(p,r,k)=>spots.push({p,x:[r,0,0],y:[0,0,-r],c:[0,0,0,k],k:1.1});
 if(c&&!c.done){const lens=ph==='show'?sm(t/.3):ph==='put'?1-sm(t/.3):0;cubes.push({cube:c.c,T:c.T,tex:c.tex,pose:CUBEP,mv,ang,lift:.03+.02*lens,solid:false});if(CUBEP.p[1]<2.2&&CUBEP.p[2]>-7.6)flat([CUBEP.p[0],.025,CUBEP.p[2]],1.15,.75*cl(1.4-CUBEP.p[1])+.15)}
 pile.forEach((s,i)=>{if(!s)return;s.pop=Math.min(1,s.pop+dt*5);let p=s.pose;if(sweep){const u=cl(sweep*1.5-(i%5)*.05);p={p:[p.p[0]+u*u*7,p.p[1]+hop(cl(u))*.5,p.p[2]+u*.6],q:qax([0,0,1],-u*3),s:p.s}}else if(s.pop<1){const k=1+.10*hop(s.pop);p={...p,s:p.s*k}}cubes.push({...s,pose:p});if(i<5&&!sweep)flat([p.p[0],.026,p.p[2]+.05],.62,.8)});
 STANDS.forEach((S,i)=>{let s=stands[i];const y=S[1]+.045+S[3]/2,q=qax([0,1,0],now0*.45+i*1.3);if(!s){if(!DEMO[i])DEMO[i]={T:[TIERS[4],TIERS[5],TIERS[3],TIERS[4]][i],tex:texOf(mystery(i)),solid:true,pop:1};s=DEMO[i]}s.pop=Math.min(1,s.pop+dt*2.5);const rot=s.pose&&s!==DEMO[i]?slerp(s.pose.q,q,sm((s.pop-.6)/.4)):q;cubes.push({...s,pose:{p:[S[0],y+.05*hop(s.pop)+(s.pop>=1?.05+.035*Math.sin(now0*1.6+i):0),S[2]],q:rot,s:S[3]}});
  const h=s.T[5]===2?[1,.6,.15]:s.T[5]===3?[.8,.2,1]:[.2,.75,1];spots.push({p:[S[0],y,S[2]-.55],x:[1.25,0,0],y:[0,1.25,0],c:[...h.map(x=>x*.22),0],k:1.7,late:true})});
 if(c&&c.T[5]&&!c.done){const h=c.T[5]===2?[1,.6,.15]:c.T[5]===3?[.8,.2,1]:[.2,.75,1],k=.20+.10*(ph==='show');spots.push({p:v3.add(CUBEP.p,[0,.1,-.9]),x:[2.1,0,0],y:[0,2,-.7],c:[...h.map(x=>x*k),0],k:1.6,late:true})}
 flash*=Math.exp(-dt*6);const run=ph==='grab'||ph==='solve',on_=run||(ph==='ready'&&t>.3),hide=c&&c.thing&&ph!=='show'&&ph!=='put'&&!solved,nm=!c?'ROMI CUBE':c.thing?(hide?'WHAT IS IT?':solved?'@'+cut(solved,14):c.nick):'@'+cut(c.nick,15)+(c.rep>1?'  '+c.i+'/'+c.rep:''),T=c?c.T:TIERS[0],size=T[5]?T[3].split(' ')[0]:T[3],tags=stands.map(s=>s?'@'+cut(s.nick,12):'YOUR NAME');
 if(!window.__SKIP)render({cubes,hands:HANDS.map(h=>h.draw()),spots,time:now0,flash,focus:Math.max(1.5,v3.dot(v3.sub(CUBEP.p,CAMM.e),v3.nrm(v3.sub(cam[1],cam[0])))*(ph==='put'||ph==='idle'?1.1:1)),glow:[0,0,0,0],lamp:[on_?.12:2.4,on_?2.4:.12],pads:ph==='ready'?(t>.3?[.1,1,.3]:[1,.75,.2]):run?[.03,.45,.55]:ph==='put'&&t>.4?[1,.12,.08]:[.05,.65,.8],sign:{clock:c?c.clock:0,size,name:nm,av:c&&!c.thing?c.av:null,avk:c?.seed,best:best?.t,bestN:best?'@'+cut(best.nick,12):'',tags,key:[size,nm,c&&!c.thing?c.seed:0,best?.t,...tags].join('|')}});
 hud(now,dt,c,ph,t);if(!window.__MAN)pace(now)}
// draws fewer dots when the phone cannot keep up
let fr=0,f0=0,scl=.8;const setRes=()=>{RW=Math.round(1080*scl/8)*8;RH=Math.round(2400*scl/8)*8;GC.width=RW;GC.height=RH};{const q=+Q.get('q');if(q)scl=cl(q/100,.3,1)}setRes();
function pace(now){if(Q.get('q'))return;if(!f0||now-f0>9000){f0=now;fr=0;return}fr++;if(now-f0>2500){const f=fr/(now-f0)*1000;f0=now;fr=0;if(f<40&&scl>.42){scl=Math.max(.42,scl*(f<25?.75:.87));setRes()}}}
// ---------- words over the picture ----------
function hud(now,dt,c,ph,t){g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,H);
 g.fillStyle='rgba(9,11,20,.86)';g.fillRect(0,272,W,113);g.fillStyle='#ffc24a';g.fillRect(0,382,W,3);
 g.save();g.translate(35,331);g.transform(1,0,-.2,1,0,0);text('ROMI',0,0,46,{al:'left',c:'#fff'});const lw=g.measureText('ROMI ').width;text('CUBE',lw,0,46,{al:'left',c:'#ffc24a'});g.restore();
 ['gear','sound','pause','full'].forEach((k,i)=>icon(k,747+i*88,331));
 if(LIST)TIERS.forEach((T,i)=>{const x=97+i*177.2,on=c&&!c.free&&!c.thing&&c.T===T;rr(x-83,400,166,104,20,on?'rgba(255,194,74,.95)':'rgba(10,13,24,.90)');g.strokeStyle=on?'#fff':'rgba(255,255,255,.22)';g.lineWidth=2.5;g.beginPath();g.roundRect(x-83,400,166,104,20);g.stroke();g.font='44px "Noto Color Emoji","Apple Color Emoji",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';g.fillText(T[2],x-46,436);text(String(T[1]),x+28,438,36,{c:on?'#241a05':'#ffd98a',max:88});text(T[3],x,482,27,{c:on?'#241a05':'#fff',max:150})});
 if(c&&ph==='show'){const a=sm((t-.1)/.2),s=1+.35*(1-out((t-.1)/.28)),line=c.thing?(solved?'@'+cut(solved)+' GOT IT!':c.nick+'!'):c.rec&&best?'NEW BEST  '+c.clock.toFixed(2):c.free?'SOLVED!  '+c.clock.toFixed(2):'THANK YOU!';g.save();g.globalAlpha=a;g.translate(540,1690);g.scale(s,s);text(c.thing?line:'@'+cut(c.nick,16),0,0,78,{st:'#0b0e16',c:'#fff',max:940});if(!c.thing)text(line,0,82,52,{st:'#0b0e16',c:'#ffc24a',max:800});g.restore()}
 else{const m=queue.length?queue.length+(queue.length===1?' CUBE':' CUBES')+' IN LINE':c&&c.thing?'GUESS IT IN THE CHAT':'';g.save();g.globalAlpha=.94;rr(265,1782,550,62,31,'rgba(10,13,24,.8)');text('COMMENT “ME” TO PLAY',540,1815,34,{c:'#ffc24a',max:500});g.restore();if(m)text(m,540,1880,28,{c:'#fff',st:'#0b0e16'})}
 for(const p of parts){p.l-=dt;p.vy+=p.g*dt;p.vx*=1-dt*.8;p.x+=p.vx*dt;p.y+=p.vy*dt;p.a+=p.va*dt;g.save();g.globalAlpha=cl(p.l*3);g.translate(p.x,p.y);g.rotate(p.a);g.scale(1,Math.cos(p.a*1.7));g.fillStyle=p.c;g.fillRect(-p.s/2,-p.s/2,p.s,p.s*.65);g.restore()}parts=parts.filter(p=>p.l>0);
 if(toast){const a=(now-toast.at)/1000,L=2.2;if(a>L||a<0)toast=null;else{g.globalAlpha=Math.min(1,a*6,(L-a)*4);g.font='42px '+FONT;const w=Math.min(960,g.measureText(toast.t).width+90);rr(540-w/2,1968,w,78,39,'#ffc24a');text(toast.t,540,2009,42,{c:'#241a05',max:w-60});g.globalAlpha=1}}}
