<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Romi Slice</title>
<meta name="claude:search" content="A candlelit livestream scene. On a black stone slab a steel knife glides through a portrait, turning it into finer and finer squares until it dissolves into the real picture. Viewers join by commenting or sending a gift. Includes a practice panel for trying it with your own photo.">
<style>
@font-face{font-family:LS;src:url(slice3_font.woff) format('woff');font-style:normal;font-weight:400 700}
@font-face{font-family:LS;src:url(slice3_font_i.woff) format('woff');font-style:italic;font-weight:400 700}
*{box-sizing:border-box}html,body{margin:0;height:100%;background:#140906;overflow:hidden;-webkit-user-select:none;user-select:none;color:#f6e9d2;font:15px/1.35 system-ui,Roboto,sans-serif}
#c{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);display:block}
#tap{position:fixed;left:50%;top:53%;transform:translate(-50%,-50%);border:1px solid #d9ab62;border-radius:30px;padding:14px 28px;font:italic 20px LS,Georgia,serif;background:rgba(20,9,6,.82);color:#f6e9d2;white-space:nowrap}
#st{position:fixed;left:8px;top:8px;width:9px;height:9px;border-radius:50%;background:#e0641c}#st.ok{background:#35e06c}
#panel{position:fixed;left:8px;right:8px;bottom:calc(8px + env(safe-area-inset-bottom));max-width:520px;margin:auto;background:rgba(20,9,6,.94);border:1px solid rgba(217,171,98,.4);border-radius:14px;padding:10px;display:grid;gap:8px}
#panel div{display:flex;gap:8px}#panel input[type=text]{flex:1;min-width:0;height:44px;font-size:16px;border:0;border-radius:9px;padding:0 12px;background:#f6e9d2;color:#24100a}
#panel button,#panel label{flex:1;min-height:44px;border:0;border-radius:9px;background:#4a2415;color:#f6e9d2;font:600 14px/1.15 system-ui,Roboto,sans-serif;display:grid;place-items:center;text-align:center;padding:4px 8px;cursor:pointer}
#gs{gap:5px!important}#gs button{padding:4px 2px}#panel #hide{flex:0 0 44px}#panel :focus-visible,#panel label:focus-within{outline:3px solid #ffd27a}
#file{position:absolute;opacity:0;width:1px;height:1px}[hidden]{display:none!important}
</style></head><body><canvas id="c" width="1080" height="2400" role="img" aria-label="A knife cutting a portrait on a black stone slab by candlelight"></canvas>
<button id="tap">Tap to start</button><i id="st" hidden></i>
<div id="panel" hidden><div><input type="text" id="nm" maxlength="30" value="Kinga" aria-label="Néző neve"><label>Saját kép<input type="file" id="file" accept="image/*"></label><button id="hide" aria-label="Panel elrejtése">✕</button></div>
<div id="gs"></div><div><button id="me">„Me” komment</button><button id="guess">Jó tipp a chatben</button></div></div>
<audio id="mu" src="slice3_music.mp3" loop preload="none"></audio>
<script>
{
const $=i=>document.getElementById(i),cv=$('c'),g=cv.getContext('2d'),LIVE=!!window.SLICE_LIVE,W=1080,H=2400,FONT='LS,"Noto Serif",Georgia,serif';
// ---------- settings ----------
const TIERS=[[32,1,'🌹'],[64,5,'🫰'],[80,10,'🧸'],[96,20,'🌈'],[128,30,'💎'],[160,100,'👑'],[200,199,'🚀']],HOLD=4300,FEW=4,MAXQ=300;
const LIST=!/list=0/.test(location.search); // /slice?list=0 hides the size row at the bottom
// Waiting time is filled with still-life pictures to guess: [name, accepted answers], in the order of slice3_things.jpg
const THINGS=[['Lemon','lemon citrom lamaie limon zitrone'],['Tomato','tomato paradicsom rosie tomate'],['Chili','chili chilli paprika pepper ardei pimiento'],['Candle','candle gyertya lumanare vela kerze'],['Christmas ball','ball christmas gomb karacsonyfadisz disz glob bola kugel ornament bauble'],['Donut','donut doughnut fank gogoasa'],['Dice','dice die kocka dobokocka zar dado wurfel'],['Mushroom','mushroom gomba ciuperca seta hongo pilz'],['Heart','heart sziv inima corazon herz love'],['Ring','ring gyuru inel anillo'],['Apple','apple alma mar manzana apfel']];
const ME=/(^|[^\p{L}])(me+|én|en|eu+|yo|ich|moi|io|ja|я|меня|mich|mir)(?![\p{L}])/iu,MAXFREE=15;
// one free 32x32 picture for each viewer, remembered on this phone until the next day
const DAY='slice_free_'+new Date().toDateString();let had=new Set;try{if(LIVE)had=new Set(JSON.parse(localStorage.getItem(DAY)||'[]'))}catch(_){}
function freeTurn(o){if(!o.user||had.has(o.user)||!ME.test(o.text)||o.text.trim().split(/\s+/).length>3||queue.filter(q=>q.free).length>=MAXFREE)return;had.add(o.user);
 if(LIVE)try{for(const k of Object.keys(localStorage))if(k.startsWith('slice_free_')&&k!==DAY)localStorage.removeItem(k);localStorage.setItem(DAY,JSON.stringify([...had].slice(-5000)))}catch(_){}
 queue.push({user:o.user,nick:o.nick,pic:o.pic,img:o.img,free:true,tier:0,count:1});say('@'+cut(o.nick)+' is next in line');skipThing()}
const strip=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
// ---------- camera: the same numbers the background was rendered with ----------
const D=3.6,S6=Math.sin(Math.PI*70/180),C6=Math.cos(Math.PI*70/180),K=540*3.6/1.87,CY=1253;
const pj=(x,y,z)=>{const d=D-(y*S6+z*C6);return[540+x/d*K,CY-(y*C6-z*S6)/d*K]};
const B=1.0,Y=.16,edge=z=>{const a=pj(-B,Y,z),b=pj(B,Y,z);return[a[0],b[0],a[1]]};
const yToZ=y=>{let a=-B,b=B;for(let i=0;i<18;i++){const m=(a+b)/2;pj(0,Y,m)[1]<y?a=m:b=m}return(a+b)/2};
const top=edge(-B),bot=edge(B),ROWS=[];for(let y=Math.round(top[2]);y<bot[2];y+=2){const z=yToZ(y+1),e=edge(z);ROWS.push([y,e[0],e[1]-e[0],(z+B)/(2*B)])}
const PLX=[180,360,540,720,900],PLY=462;
// ---------- pictures ----------
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const load=s=>new Promise((ok,no)=>{const i=new Image;setTimeout(no,7000);i.onload=()=>ok(i);i.onerror=no;i.src=s});
const hue=s=>{let h=7;for(const c of s)h=(h*31+c.codePointAt(0))%360;return h};
function square(im){const c=mk(400,400),x=c.getContext('2d'),w=im.width,h=im.height,m=Math.min(w,h);x.imageSmoothingQuality='high';x.drawImage(im,(w-m)/2,(h-m)/3,m,m,0,0,400,400);return c}
const still=i=>{const c=mk(480,480);c.getContext('2d').drawImage(things,i*480,0,480,480,0,0,480,480);return c};
function drawn(txt,key){const c=mk(400,400),x=c.getContext('2d'),h=hue(key),G=x.createRadialGradient(150,120,20,200,200,300);G.addColorStop(0,`hsl(${h} 38% 46%)`);G.addColorStop(1,`hsl(${(h+25)%360} 45% 16%)`);x.fillStyle=G;x.fillRect(0,0,400,400);
 x.textAlign='center';x.textBaseline='middle';const e=/\p{Extended_Pictographic}/u.test(txt);x.font=e?'270px "Noto Color Emoji","Apple Color Emoji",sans-serif':'italic 230px '+FONT;x.shadowColor='#0005';x.shadowBlur=22;x.shadowOffsetY=12;x.fillStyle='#f3dcae';x.fillText(txt,200,e?218:210);return c}
async function picture(o){if(o.img)return o.img;if(o.pic)try{return square(await load(o.pic.startsWith('http')&&LIVE?'/api/pic?u='+encodeURIComponent(o.pic):o.pic))}catch(_){}
 return drawn((String(o.nick).match(/[\p{L}\p{N}]/u)||['★'])[0].toUpperCase(),o.nick)}
// ---------- cutting: all columns are halved, then all rows, until N x N ----------
const steps=N=>{const r=[1];while(r.at(-1)*2<N)r.push(r.at(-1)*2);r.push(N);return r};
const tex=mk(640,640),tg=tex.getContext('2d'),warp=mk(W,Math.ceil(bot[2]-top[2])+30),wg=warp.getContext('2d'),WY=Math.round(top[2]);
let cur=null,mips=new Map;
function mip(c,r){const k=c+'_'+r;let m=mips.get(k);if(m)return m;m=mk(c,r);const x=m.getContext('2d');x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';
 // halve step by step so every square gets the true average colour
 let s=cur.src,w=s.width,h=s.height;while(w>c*2||h>r*2){const nw=Math.max(c,w>>1),nh=Math.max(r,h>>1),t=mk(nw,nh),q=t.getContext('2d');q.drawImage(s,0,0,w,h,0,0,nw,nh);s=t;w=nw;h=nh}
 x.drawImage(s,0,0,w,h,0,0,c,r);mips.set(k,m);return m}
function paint(){const{c,r,c2,r2,p}=cur,T=640,show=cur.phase==='show',k=show?sm(Math.max(0,Math.min(1,(cur.t-.15)/1.5))):0,la=1-k;tg.globalAlpha=1;tg.imageSmoothingEnabled=false;
 tg.drawImage(mip(c,r),0,0,c,r,0,0,T,T);
 if(p>0){if(c2>c)tg.drawImage(mip(c2,r),0,0,c2*p,r,0,0,T*p,T);else if(r2>r)tg.drawImage(mip(c,r2),0,0,c,r2*p,0,0,T,T*p)}
 if(k&&!cur.free){tg.globalAlpha=k;tg.imageSmoothingEnabled=true;tg.imageSmoothingQuality='high';tg.drawImage(cur.src,0,0,T,T);tg.globalAlpha=1} // the squares melt into the real picture
 const lines=(n,vert,from,to)=>{const s=T/n,w=Math.max(.7,Math.min(2.4,s*.05)),a=Math.min(.7,.12+s*.010)*la;if(a<.01)return;for(let i=Math.ceil(from*n-1e-6);i<=to*n+1e-6;i++){if(!i||i===n)continue;const q=i*s;tg.fillStyle=`rgba(14,8,6,${a})`;vert?tg.fillRect(q-w/2,0,w,T):tg.fillRect(0,q-w/2,T,w);if(s>6){tg.fillStyle=`rgba(255,226,180,${.2*la})`;vert?tg.fillRect(q+w/2,0,1.1,T):tg.fillRect(0,q+w/2,T,1.1)}}};
 if(c2>c){lines(c2,1,0,p);lines(c,1,p,1);lines(r,0,0,1)}else if(r2>r){lines(r2,0,0,p);lines(r,0,p,1);lines(c,1,0,1)}else{lines(c,1,0,1);lines(r,0,0,1)}
 if(cur.phase==='cut'&&cur.last){ // warm light that follows the blade
  const q=cur.n<=FEW?(cur.last*2-1)/(cur.vert?c2:r2)*T:p*T,b=90,G=cur.vert?tg.createLinearGradient(q-b,0,q,0):tg.createLinearGradient(0,q-b,0,q);G.addColorStop(0,'rgba(255,190,96,0)');G.addColorStop(1,'rgba(255,206,130,.5)');tg.globalCompositeOperation='lighter';tg.fillStyle=G;cur.vert?tg.fillRect(q-b,0,b,T):tg.fillRect(0,q-b,T,b);tg.globalCompositeOperation='source-over'}
 if(show&&cur.t<2){const q=(cur.t/1.7-.25)*T*2,G=tg.createLinearGradient(q-170,0,q+60,120);G.addColorStop(0,'rgba(255,220,160,0)');G.addColorStop(.6,'rgba(255,236,200,.38)');G.addColorStop(1,'rgba(255,220,160,0)');tg.globalCompositeOperation='lighter';tg.fillStyle=G;tg.fillRect(0,0,T,T);tg.globalCompositeOperation='source-over'}
 wg.clearRect(0,0,W,warp.height);for(const[y,x,w,v]of ROWS)wg.drawImage(tex,0,Math.min(637,v*T),T,2,x,y-WY,w,2.4);
 const y=bot[2]-WY-1;wg.drawImage(tex,0,630,T,8,bot[0],y,bot[1]-bot[0],22);const G=wg.createLinearGradient(0,y,0,y+20);G.addColorStop(0,'rgba(10,6,4,.45)');G.addColorStop(1,'rgba(10,6,4,.85)');wg.fillStyle=G;wg.fillRect(bot[0],y,bot[1]-bot[0],20)}
const sm=x=>x*x*(3-2*x),glide=f=>f*.45+sm(f)*.55;
function begin(o){cur=Object.assign({c:1,r:1,c2:1,r2:1,p:0,cuts:0,t:0,phase:'drop',vert:true,si:0,last:0},o);{const q=mk(512,512),x=q.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(o.src,0,0,512,512);cur.src=q}cur.S=steps(o.N);mips=new Map;paint();sfx.drop()}
const dur=n=>(n<=FEW?.14+n*.19:.95+n/75)*(queue.length>3?.62:1);
const TURN=.24;
function nextPass(){const S=cur.S;if(cur.vert){if(cur.si+1>=S.length)return reveal();cur.c2=S[cur.si+1]}else cur.r2=S[cur.si+1];cur.p=0;cur.t=-TURN;if((cur.vert?cur.c2-cur.c:cur.r2-cur.r)>FEW)cur.snd=0;cur.last=0;cur.n=cur.vert?cur.c2-cur.c:cur.r2-cur.r;cur.d=dur(cur.vert?cur.c:cur.r)}
function endPass(){if(cur.vert){cur.c=cur.c2;cur.vert=false}else{cur.r=cur.r2;cur.vert=true;cur.si++}cur.p=0;nextPass()}
function reveal(){cur.phase='show';cur.t=0;paint();sfx.win();burst(34)}
// ---------- who is next: every gift is one picture ----------
const queue=[];let plates=[],bag=[],busy=false,toast=null,solved=null,paused=false;
const tierOf=c=>{let i=0;TIERS.forEach((t,k)=>{if(c>=t[1])i=k});return i};
function order(o){if(queue.length>=MAXQ)return;const i=queue.findIndex(q=>q.free);i<0?queue.push(o):queue.splice(i,0,o);skipThing()}
// a waiting viewer never has to sit through a guess picture
function skipThing(){if(cur&&cur.thing&&!busy&&(cur.phase==='cut'||cur.phase==='drop')){cur.phase='gone';nextOne()}} // gifts go before free turns
async function nextOne(){if(busy)return;busy=true;try{solved=null;const q=queue.shift();
 if(q)begin({...q,src:await picture(q),N:TIERS[q.tier][0]});
 else{if(!bag.length)bag=THINGS.map((_,i)=>i).sort(()=>Math.random()-.5);const t=THINGS[bag.pop()],tier=2+(Math.random()*2|0);begin({user:'',nick:t[0],thing:t,tier,src:still(THINGS.indexOf(t)),N:TIERS[tier][0]})}}finally{busy=false}}
function say(t){toast={t,at:performance.now()}}
function chat(o){if(cur&&cur.thing&&cur.phase!=='show'&&!solved){const ws=strip(o.text).split(/[^a-z0-9]+/);if(cur.thing[1].split(' ').some(a=>ws.includes(a))){solved=o.nick;say('@'+cut(o.nick)+' got it');burst(22);sfx.ding()}}}
function event(d){if(d.type==='status'){$('st').className=d.state==='connected'?'ok':'';return}
 const nick=String(d.nick||d.user||'').slice(0,40);
 if(d.type==='sl'&&d.k==='chat'){const o={user:d.user,nick,pic:d.pic,img:d.img,text:String(d.text||'')};chat(o);return freeTurn(o)};
 if(d.type==='bt'&&d.k==='gift'){const count=Math.max(1,+d.count||1);order({user:d.user,nick,pic:d.pic,img:d.img,count,tier:tierOf(+d.coins||1)});sfx.ding()}}
// ---------- particles ----------
let parts=[];const R=(a,b)=>a+Math.random()*(b-a);
// gold dust: every speck is one small soft light
function spark(x,y,vx,vy,s,l,gr){parts.push({x,y,vx,vy,s,l,L:l,g:gr,w:R(0,6)})}
function burst(n){for(let i=0;i<n;i++)spark(R(250,830),R(1000,1560),R(-60,60),R(-190,-40),R(8,26),R(1.6,3.4),-18)}
function crumbs(x,y){for(let i=0;i<2;i++)spark(x+R(-6,6),y,R(-70,70),R(-130,-30),R(5,12),R(.4,.9),120)}
const motes=Array.from({length:30},()=>({x:R(0,W),y:R(300,H),s:R(5,15),v:R(8,26),w:R(0,6),a:R(.15,.55)}));
// ---------- sound (made in the browser) ----------
let ac=null,out;const sfx={on(){if(ac)return ac.resume();ac=new(window.AudioContext||webkitAudioContext);out=ac.createGain();out.gain.value=.5;out.connect(ac.destination)},
 noise(t,d,f,v,q=1){const n=ac.createBufferSource(),b=ac.createBuffer(1,ac.sampleRate*d,ac.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*(1-i/a.length)**3;n.buffer=b;const k=ac.createBiquadFilter(),h=ac.createGain();k.type='bandpass';k.frequency.value=f;k.Q.value=q;h.gain.value=v;n.connect(k);k.connect(h);h.connect(out);n.start(t)},
 tone(t,f,d,v,ty='sine',f2){const o=ac.createOscillator(),h=ac.createGain();o.type=ty;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);h.gain.setValueAtTime(v,t);h.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(h);h.connect(out);o.start(t);o.stop(t+d)},
 slide(d){if(!ac)return;const t=ac.currentTime,n=ac.createBufferSource(),b=ac.createBuffer(1,ac.sampleRate*d|0,ac.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*Math.sin(Math.PI*i/a.length);n.buffer=b;const k=ac.createBiquadFilter(),h=ac.createGain();k.type='bandpass';k.Q.value=2.2;k.frequency.setValueAtTime(3200,t);k.frequency.linearRampToValueAtTime(6800,t+d);h.gain.value=.20;n.connect(k);k.connect(h);h.connect(out);n.start(t)},
 chop(big){if(!ac)return;const t=ac.currentTime;if(big){this.noise(t,.10,2300,.6);this.tone(t,150,.14,.5,'sine',70);this.tone(t,3400,.16,.05,'triangle')}else{this.noise(t,.045,R(2300,3400),.55);this.tone(t,R(170,220),.05,.25,'sine',100)}},
 salt(){if(ac)for(let i=0;i<5;i++)this.noise(ac.currentTime+i*.17,.08,6500,.22,.8)},drop(){if(ac)this.tone(ac.currentTime,130,.2,.8,'sine',55)},ding(){if(ac)[880,1318.5].forEach((f,i)=>this.tone(ac.currentTime+i*.12,f,1.1,.11))},
 win(){if(ac)[440,523.3,659.3,880].forEach((f,i)=>{this.tone(ac.currentTime+i*.16,f,1.9,.13);this.tone(ac.currentTime+i*.16,f*2,1.2,.035)})}};
// ---------- drawing ----------
let bg,k1,k2,things;const ease=t=>1-(1-t)**3;
// words are drawn once with a soft shadow and then reused
const labels=new Map;
function text(s,x,y,size,o={}){const key=[s,size,o.c,o.i,o.sp,o.max].join('|');let L=labels.get(key);if(!L){const f=z=>(o.i?'italic ':'')+(o.w||500)+' '+z+'px '+FONT;g.font=f(size);g.letterSpacing=(o.sp||0)+'px';let w=g.measureText(s).width,z=size;const m=o.max||940;if(w>m){z=size*m/w;w=m}g.letterSpacing='0px';L=mk(Math.ceil(w+60),Math.ceil(z*1.7+40));const q=L.getContext('2d');q.font=f(z);q.letterSpacing=(o.sp||0)*z/size+'px';q.textAlign='center';q.textBaseline='middle';q.fillStyle=o.c||'#f6e9d2';q.shadowColor='rgba(0,0,0,.85)';q.shadowBlur=14;q.shadowOffsetY=3;const X=L.width/2+(o.sp||0)/2,Yy=L.height/2;q.fillText(s,X,Yy);q.shadowBlur=3;q.fillText(s,X,Yy);if(labels.size>90)labels.delete(labels.keys().next().value);labels.set(key,L)}
 g.drawImage(L,x-L.width/2,y-L.height/2)}
function pill(x,y,w,h,c){g.fillStyle=c;g.beginPath();g.roundRect(x-w/2,y-h/2,w,h,h/2);g.fill()}
const cut=s=>{const a=[...s];return a.length>11?a.slice(0,10).join('')+'…':s};
const A1=[444,89],A2=[8,335];
function spr(im,sh,A,x,y,an,z,lift,sx,al=1){for(const s of al<1?[0]:[1,0]){g.save();g.translate(x+(s?sx+lift*.5:0),y+(s?24+lift*.35:-lift));g.rotate(an);g.scale(z,z);g.globalAlpha=s?.38:al;g.drawImage(s?sh:im,-A[0],-A[1]);g.restore()}}
function knife(){const v=cur.vert,few=cur.n<=FEW,old=v?cur.c:cur.r;let p=cur.p,lift;
 if(cur.t<0){const u=sm(1+cur.t/TURN),e=v?1-u:u,mid=(top[2]+bot[2])/2; // a slow turn between the two directions
  const a=v?(cur.si?[540,bot[2]-20]:[900,620]):[840,mid],b=v?[bot[0]+40,mid]:[540,top[2]+20];
  return spr(k1,k1s,A1,a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,-Math.PI/2*(1-e),.95,70*Math.sin(u*Math.PI)+8,16)}
 if(few){const f=cur.t/cur.d*cur.n,i=Math.min(cur.n-1,Math.floor(f)),u=f-i,at=k=>(k*2+1)/(old*2),a=at(i),b=i+1<cur.n?at(i+1):a;p=u<.45?a:a+(b-a)*sm((u-.45)/.55);lift=u<.45?0:Math.sin((u-.45)/.55*Math.PI)*58}
 else{p=glide(Math.min(1,cur.t/cur.d));lift=3+Math.sin(cur.t*5)*2}
 const at=(p,al)=>{const q=-B+2*B*Math.max(0,Math.min(1,p));
  if(v){const a=pj(q,Y,-B),b=pj(q,Y,B),m=pj(q,Y,0);spr(k2,k2s,A2,m[0],m[1],Math.atan2(a[0]-b[0],b[1]-a[1]),1,lift,20,al)}
  else{const m=pj(0,Y,q),e=edge(q),e0=edge(0);spr(k1,k1s,A1,540,m[1],0,(e[1]-e[0])/(e0[1]-e0[0]),lift,12,al)}};
 if(!few){at(p-.035,.10);at(p-.018,.2)}at(p)}
// ---------- candles ----------
const FL=__FLAMES__,glow=mk(128,128),flame=mk(60,120);{const x=glow.getContext('2d'),G=x.createRadialGradient(64,64,0,64,64,64);G.addColorStop(0,'rgba(255,214,140,1)');G.addColorStop(.12,'rgba(255,190,100,.55)');G.addColorStop(.4,'rgba(255,140,50,.14)');G.addColorStop(1,'rgba(255,120,30,0)');x.fillStyle=G;x.fillRect(0,0,128,128);
 const q=flame.getContext('2d'),F=(w,h,c)=>{q.fillStyle=c;q.beginPath();q.moveTo(30,116-h);q.bezierCurveTo(30+w*.3,116-h*.6,30+w,116-h*.35,30+w*.72,116-h*.1);q.quadraticCurveTo(30,118,30-w*.72,116-h*.1);q.bezierCurveTo(30-w,116-h*.35,30-w*.3,116-h*.6,30,116-h);q.fill()};q.filter='blur(2px)';F(19,108,'rgba(255,138,36,.75)');F(14,90,'rgba(255,196,84,.95)');F(8.5,62,'rgba(255,246,214,1)')}
const fk=(t,i)=>.5+.22*Math.sin(t*7.1+i*2)+.16*Math.sin(t*11.7+i*5)+.12*Math.sin(t*2.3+i);
function candles(t){g.globalCompositeOperation='lighter';FL.forEach(([x,y],i)=>{const k=fk(t,i),s=430+70*k;g.globalAlpha=.34+.22*k;g.drawImage(glow,x-s/2,y-s/2,s,s);g.globalAlpha=1;g.save();g.translate(x,y+20);g.transform(1,0,.10*Math.sin(t*1.9+i*3),1,0,0);const h=64+16*k,w=34;g.drawImage(flame,-w/2,-h,w,h);g.restore()});
 g.globalAlpha=.05+.05*fk(t,9);g.drawImage(glow,-700,200,1500,1500);g.globalAlpha=.04+.05*fk(t,4);g.drawImage(glow,400,300,1400,1400);
 for(const m of motes){const y=300+((m.y-300-m.v*t)%2100+2100)%2100,x=m.x+26*Math.sin(t*.5+m.w);g.globalAlpha=m.a*(.55+.45*Math.sin(t*1.3+m.w));g.drawImage(glow,x-m.s,y-m.s,m.s*2,m.s*2)}
 g.globalAlpha=1;g.globalCompositeOperation='source-over'}
let k1s,k2s;const shade=im=>{const c=mk(im.width,im.height),x=c.getContext('2d');x.drawImage(im,0,0);x.globalCompositeOperation='source-in';x.fillStyle='#000';x.fillRect(0,0,c.width,c.height);return c};
let lastT=0,fly=null;
function print(im,x,y,w,h,an=0){g.save();g.translate(x,y);g.rotate(an);g.fillStyle='rgba(0,0,0,.45)';g.fillRect(-w/2+4,-h/2+9,w+6,h+6);g.fillStyle='#efe2c8';g.fillRect(-w/2-5,-h/2-5,w+10,h+10);g.drawImage(im,-w/2,-h/2,w,h);g.restore()}
const PAN=[-.035,.025,-.015,.03,-.03];
function icon(k,x,y){g.fillStyle='rgba(20,9,6,.75)';g.beginPath();g.arc(x,y,36,0,7);g.fill();g.strokeStyle=g.fillStyle='#f3dcae';g.lineWidth=5;g.lineCap='round';g.beginPath();
 if(k==='gear'){g.arc(x,y,10,0,7);g.stroke();for(let i=0;i<8;i++){const a=i*Math.PI/4;g.beginPath();g.moveTo(x+Math.cos(a)*13,y+Math.sin(a)*13);g.lineTo(x+Math.cos(a)*16,y+Math.sin(a)*16);g.stroke()}}
 else if(k==='sound'){g.moveTo(x-17,y-6);g.lineTo(x-9,y-6);g.lineTo(x,y-15);g.lineTo(x,y+15);g.lineTo(x-9,y+6);g.lineTo(x-17,y+6);g.fill();g.beginPath();if(muted){g.moveTo(x+8,y-7);g.lineTo(x+20,y+7);g.moveTo(x+20,y-7);g.lineTo(x+8,y+7)}else{g.arc(x+2,y,9,-.8,.8);g.moveTo(x+14,y-12);g.arc(x+2,y,17,-.8,.8)}g.stroke()}
 else if(k==='pause'){if(paused){g.moveTo(x-8,y-14);g.lineTo(x+14,y);g.lineTo(x-8,y+14);g.fill()}else{g.fillRect(x-11,y-14,7,28);g.fillRect(x+4,y-14,7,28)}}
 else{for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]]){g.moveTo(x+a*14,y+b*5);g.lineTo(x+a*14,y+b*14);g.lineTo(x+a*5,y+b*14)}g.stroke()}}
let muted=false;const setMute=m=>{muted=m;if(out)out.gain.value=m?0:.5;$('mu').muted=m};
function frame(now){requestAnimationFrame(frame);tick(now)}
function tick(now){const dt=Math.min(.05,(now-lastT)/1000||0);lastT=now;if(!bg)return;
 if(paused)return;
 if(cur){cur.t+=dt;
  if(cur.phase==='drop'){if(cur.t>.85){cur.phase='cut';nextPass()}}
  else if(cur.phase==='cut'){if(cur.t>=0){const f0=Math.min(1,cur.t/cur.d),f=cur.n<=FEW?f0:glide(f0),done=cur.n<=FEW?Math.min(cur.n,Math.floor(f*cur.n+.999)):Math.floor(f*cur.n);
   const base=cur.vert?cur.c:cur.r,nn=cur.vert?cur.c2:cur.r2;if(done!==cur.last){const few=cur.n<=FEW;cur.cuts+=done-cur.last;cur.last=done;if(!few&&!cur.snd){cur.snd=1;sfx.slide(cur.d)}cur.p=f>=1?1:few?done/base:Math.min(1,Math.floor(f*nn)/nn);if(cur.p>1)cur.p=1;paint();
    if(few||now-(cur.cr||0)>70){cur.cr=now;if(few)sfx.chop(few);if(few){const q=-B+2*B*Math.min(1,(done*2-1)/(nn)),e=cur.vert?pj(q,Y,B*.3):pj(0,Y,q);crumbs(e[0],e[1])}else{const q=-B+2*B*cur.p,e=cur.vert?pj(q,Y,R(-B,B)):pj(R(-B,B),Y,q);crumbs(e[0],e[1])}}}
   if(f0>=1)endPass()}}
  else if(cur.phase==='show'&&cur.t*1000<=HOLD){if(cur.t<2.1)paint()}
  else if(cur.phase==='show'){const im=mk(150,150);im.getContext('2d').drawImage(tex,0,0,150,150);fly={im,nick:cur.thing?cur.nick:'@'+cur.nick,t:0,w:warp};cur.phase='gone';sfx.ding();nextOne()}}
 else if(!busy&&started)nextOne();
 if(fly){fly.t+=dt/1.1;if(fly.t>=1){plates.unshift({im:fly.im,nick:fly.nick});plates.length=Math.min(5,plates.length);fly=null}}
 // scene
 g.drawImage(bg,0,0,W,H);
candles(now/1000);
 text('Romi Slice',540,300,46,{i:1,c:'#e9bd74',sp:2});g.fillStyle='rgba(233,189,116,.55)';g.fillRect(250,300,130,1.5);g.fillRect(700,300,130,1.5);
 // the last five portraits
 const slide=fly?sm(Math.min(1,fly.t)):0;plates.forEach((p,i)=>{g.globalAlpha=fly&&i===4?1-slide:1;const x=PLX[i]+(fly?180*slide:0);print(p.im,x,PLY-34,126,126,PAN[i]+(PAN[(i+1)%5]-PAN[i])*slide);text(cut(p.nick),x,PLY+60,25,{i:1,max:168});g.globalAlpha=1});
 // sizes and coins, under the portraits
 if(LIST){g.fillStyle='rgba(20,9,6,.74)';g.beginPath();g.roundRect(50,552,980,86,18);g.fill();TIERS.forEach((t,i)=>{const x=120+i*140,on=cur&&!cur.free&&!cur.thing&&cur.tier===i&&cur.phase!=='gone';if(i){g.fillStyle='rgba(233,189,116,.22)';g.fillRect(x-70,568,1.5,54)}text(t[0]+' × '+t[0],x,577,24,{c:on?'#ffd99a':'#d9c7a6',max:118});g.fillStyle='#d9a64f';g.beginPath();g.arc(x-(t[1]>99?32:24),612,8,0,7);g.fill();text(String(t[1]),x+10,612,28,{c:on?'#ffd99a':'#f6e9d2'});if(on){g.fillStyle='#ffd99a';g.fillRect(x-50,633,100,3)}})}
 // the slab
 if(cur&&cur.phase!=='gone'){const u=cur.phase==='drop'?sm(Math.min(1,cur.t/.8)):1,up=(1-u)*130;g.save();g.globalAlpha=.5*u;g.fillStyle='#000';g.beginPath();g.moveTo(top[0]+6,top[2]+18);g.lineTo(top[1]+18,top[2]+18);g.lineTo(bot[1]+20,bot[2]+36);g.lineTo(bot[0]+10,bot[2]+36);g.fill();g.globalAlpha=u;g.drawImage(warp,0,WY-up);g.restore();if(cur.phase==='cut')knife()}
 // words
 if(cur&&cur.phase!=='gone'){const show=cur.phase==='show',a=show?sm(Math.min(1,cur.t/.9)):cur.phase==='drop'?sm(Math.min(1,cur.t/.8)):1;
  if(show&&a<1){g.globalAlpha=1-a;text(cur.thing?'What is this?':'Who is this?',540,788-14*a,80,{i:1,max:560})}
  g.globalAlpha=a;text(show?(cur.thing?cur.nick:'@'+cur.nick):cur.thing?'What is this?':'Who is this?',540,788+(show?18*(1-a):0),80,{i:1,max:show?660:560,c:show?'#ffd99a':'#f6e9d2'});
  text(show?(cur.thing?(solved?'@'+cut(solved)+' got it':'Guess the next one'):cur.free?'Thanks for joining':cur.count>1?'Thank you  ×'+cur.count:'Thank you'):cur.N+' × '+cur.N,540,876,33,{c:'#e9bd74',sp:2});g.globalAlpha=1;
  const l=cur.phase==='cut'?cur.last:0,px=cur.vert?(cur.c+l)*cur.r:cur.c*(cur.r+l);g.textAlign='center';g.textBaseline='middle';g.font='500 46px '+FONT;const ps=px.toLocaleString('en-US')+(px===1?' piece':' pieces');g.fillStyle='rgba(0,0,0,.6)';g.fillText(ps,542,1699);g.fillStyle='#f6e9d2';g.fillText(ps,540,1696)}
 if(fly){const t=sm(Math.min(1,fly.t)),w=590+(126-590)*t,h=545+(126-545)*t;print(fly.im,540+(PLX[0]-540)*t+90*Math.sin(t*Math.PI),1268+(PLY-34-1268)*t,w,h,PAN[0]*t-.10*Math.sin(t*Math.PI))}
 // how to join
 g.globalAlpha=.86+.14*Math.sin(now/900);g.strokeStyle='#d9ab62';g.lineWidth=2;g.fillStyle='rgba(20,9,6,.62)';g.beginPath();g.roundRect(262,1764,556,76,38);g.fill();g.stroke();text('Write “me” in the chat',540,1803,41,{i:1,max:500});g.globalAlpha=1;
 g.globalCompositeOperation='lighter';for(const p of parts){p.l-=dt;p.vy+=p.g*dt;p.x+=(p.vx+18*Math.sin(now/500+p.w))*dt;p.y+=p.vy*dt;g.globalAlpha=Math.max(0,Math.min(1,p.l/p.L*1.6));g.drawImage(glow,p.x-p.s,p.y-p.s,p.s*2,p.s*2)}parts=parts.filter(p=>p.l>0).slice(-160);g.globalAlpha=1;g.globalCompositeOperation='source-over';
 const ui=Math.min(1,(uiT-now)/500);if(ui>0){g.globalAlpha=ui;['gear','sound','pause','full'].forEach((k,i)=>icon(k,747+i*88,331));g.globalAlpha=1}
 if(toast){const a=(now-toast.at)/1000,L=2.6;if(a>L)toast=null;else{g.globalAlpha=Math.min(1,a*3,(L-a)*2);g.font='italic 500 42px '+FONT;const w=Math.min(900,g.measureText(toast.t).width+100);g.fillStyle='rgba(20,9,6,.88)';g.strokeStyle='#d9ab62';g.lineWidth=2;g.beginPath();g.roundRect(540-w/2,650,w,84,42);g.fill();g.stroke();text(toast.t,540,693,42,{i:1,max:w-60,c:'#ffd99a'});g.globalAlpha=1}}
}
function fit(){const w=innerWidth,h=innerHeight,s=w/h>.6?h/H*1.18:Math.max(w/W,h/H);cv.style.width=W*s+'px';cv.style.height=H*s+'px'}addEventListener('resize',fit);fit();
let uiT=0;let started=false;async function start(){if(started)return;started=true;$('tap').hidden=true;sfx.on();const m=$('mu');m.volume=.38;m.play().catch(()=>{});if(!LIVE||/test=1/.test(location.search))$('panel').hidden=false;try{await navigator.wakeLock?.request('screen')}catch(_){}}
$('tap').onclick=start;cv.onclick=e=>{if(!started)return start();sfx.on();$('mu').play().catch(()=>{});const b=cv.getBoundingClientRect(),x=(e.clientX-b.left)/b.width*W,y=(e.clientY-b.top)/b.height*H;const was=uiT>performance.now();uiT=performance.now()+5000;if(!was||Math.abs(y-331)>60||x<700)return;const i=Math.round((x-747)/88);
 if(i===0)$('panel').hidden=!$('panel').hidden;if(i===1)setMute(!muted);if(i===2){paused=!paused;if(paused){g.globalAlpha=1;icon('pause',923,331)}}if(i===3)document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.().catch(()=>{})};
cv.ondblclick=e=>{const b=cv.getBoundingClientRect();if((e.clientY-b.top)/b.height*H<700)return;if(cur&&cur.phase!=='gone'&&!busy){cur.phase='gone';nextOne()}}; // double tap skips a picture
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&started)navigator.wakeLock?.request('screen').catch(()=>{})});
let own=null;const who=()=>$('nm').value.trim()||'Kinga',gift=c=>event({type:'bt',k:'gift',user:who(),nick:who(),img:own,count:1,coins:c});
$('gs').innerHTML=TIERS.map(t=>`<button data-c="${t[1]}">${t[2]}<br>${t[1]}</button>`).join('');$('gs').onclick=e=>{const b=e.target.closest('button');if(b)gift(+b.dataset.c)};
let mn=0;$('me').onclick=()=>event({type:'sl',k:'chat',user:who()+(++mn),nick:who(),img:own,text:'me'});
$('guess').onclick=()=>cur&&cur.thing&&chat({nick:who(),text:cur.thing[1].split(' ')[0]});$('hide').onclick=()=>{$('panel').hidden=true};
$('file').onchange=async e=>{const f=e.target.files[0];if(!f)return;const u=URL.createObjectURL(f);try{own=square(await load(u));gift(30)}catch(_){say('Cannot open this picture')}URL.revokeObjectURL(u);e.target.value=''};
if(LIVE){$('st').hidden=!/test=1/.test(location.search);
 // Keeps the line to the server open: reconnects by itself and asks for the gifts it missed
 let es,seq=0,beat=Date.now();const connect=()=>{try{es?.close()}catch(_){}beat=Date.now();es=new EventSource('/events?v=2'+(started?'&since='+seq:''));
  es.onmessage=e=>{beat=Date.now();let d;try{d=JSON.parse(e.data)}catch(_){return}if(d.type==='hello'){if(!seq)seq=d.seq;return}if(d.type==='beat')return;if(d.seq){if(d.seq<=seq)return;seq=d.seq}if(started||d.type==='status')event(d)}};
 connect();setInterval(()=>{if(es.readyState===2||Date.now()-beat>35000)connect()},3000);document.addEventListener('visibilitychange',()=>{if(!document.hidden&&(es.readyState===2||Date.now()-beat>20000))connect()})}
window.__s={tick,event,get cur(){return cur},queue,start};
Promise.all([load('slice3_bg.jpg'),load('slice3_k1.webp'),load('slice3_k2.webp'),load('slice3_things.jpg'),document.fonts.load('500 40px LS'),document.fonts.load('italic 500 40px LS')]).then(a=>{[bg,k1,k2,things]=a;k1s=shade(k1);k2s=shade(k2);if(!window.__MAN)requestAnimationFrame(frame)});
}
</script></body></html>
