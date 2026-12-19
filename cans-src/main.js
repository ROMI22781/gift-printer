import * as T from './three.module.js';
const LIVE=!!window.CANS_LIVE, Q=new URLSearchParams(location.search), TEST=!LIVE||Q.has('test');
const $=id=>document.getElementById(id), clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)), lerp=(a,b,t)=>a+(b-a)*t;
const ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)}, R=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a);
const pick=a=>a[Math.random()*a.length|0], V=(x,y,z)=>new T.Vector3(x,y,z), PI=Math.PI;
await Promise.allSettled([document.fonts.load('40px Anton','AŐș'),document.fonts.load('italic 700 40px Gelasio','Romi')]);

/* ---------- flavours ---------- */
const FL=[
 {k:'red',   n:'CLASSIC',  c:'#b3121c',d:'#7d0810',ink:'#fff3e6',p:'heart', w:['red','piros','voros','rosu','rot','rojo','rouge','cherry','classic']},
 {k:'ice',   n:'FROST',    c:'#a9dbe6',d:'#eef8fa',ink:'#12343f',p:'flake', w:['ice','frost','jeg','cyan','vilagoskek','turquoise','turkiz']},
 {k:'silver',n:'ZERO',     c:'#aeb2b5',d:'#7f8589',ink:'#1d2226',p:'dot',   w:['silver','ezust','argintiu','grey','gray','szurke','gri']},
 {k:'peach', n:'PEACH',    c:'#d9795a',d:'#b4502f',ink:'#fff3e8',p:'dot',   w:['peach','orange','narancs','barack','portocaliu','naranja']},
 {k:'pink',  n:'BERRY',    c:'#e04b86',d:'#a81f58',ink:'#fff0f6',p:'heart', w:['pink','rozsaszin','roz','rosa','rose']},
 {k:'black', n:'NIGHT',    c:'#17171a',d:'#050506',ink:'#e3b45a',p:'star',  w:['black','fekete','negru','schwarz','negro','noir']},
 {k:'gold',  n:'GOLD',     c:'#c98d22',d:'#8d5a0c',ink:'#2a1602',p:'star',  w:['gold','arany','auriu','yellow','sarga','galben','oro','gelb']},
 {k:'purple',n:'GRAPE',    c:'#5a2bb5',d:'#331070',ink:'#f5d9ff',p:'star',  w:['purple','lila','mov','violet','lilla','morado']},
 {k:'green', n:'LIME',     c:'#1d8a47',d:'#0b5527',ink:'#f2ffe6',p:'flake', w:['green','zold','verde','grun','vert','lime']},
 {k:'blue',  n:'OCEAN',    c:'#164a96',d:'#0a2858',ink:'#e6f3ff',p:'flake', w:['blue','kek','albastru','blau','azul','bleu']},
 {k:'g24',   n:'24K GOLD', c:'#ffc23d',d:'#d98a08',ink:'#3a1d00',p:'star',  w:[]},
 {k:'holo',  n:'DIAMOND',  c:'#dfe9f5',d:'#b9c8e6',ink:'#1b2350',p:'star',  w:[]},
 {k:'royal', n:'LEGEND',   c:'#6a1fd0',d:'#2a0a6e',ink:'#ffd257',p:'star',  w:[]},
];
const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
function findFlavour(t){const w=norm(t).split(/[^a-z]+/);for(let i=0;i<FL.length;i++)if(FL[i].w.some(x=>w.includes(x)))return i;return -1}

/* ---------- renderer ---------- */
const cv=$('c'), rd=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});
rd.toneMapping=T.ACESFilmicToneMapping; rd.toneMappingExposure=1.28; rd.shadowMap.enabled=true; rd.shadowMap.type=T.PCFShadowMap;
let dpr=Math.min(devicePixelRatio||1,+Q.get('q')||1.75);
const sc=new T.Scene(); sc.background=new T.Color('#0b0e12'); sc.fog=new T.Fog('#11161b',11,24);
const cam=new T.PerspectiveCamera(42,9/16,.1,60);
function size(){rd.setPixelRatio(dpr);rd.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.fov=cam.aspect>.75?36:43;cam.updateProjectionMatrix()}
addEventListener('resize',size); size();

// studio-like reflections: strip lights on a dark hall
{const e=new T.Scene();const bx=(c,i,w,h,d,x,y,z)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i)}));m.position.set(x,y,z);e.add(m)};
 const room=new T.Mesh(new T.BoxGeometry(20,12,20),new T.MeshBasicMaterial({color:'#252b31',side:T.BackSide}));e.add(room);
 bx('#ffffff',9,1.3,7,.2,-6,2,7);bx('#dff0ff',7,1,7,.2,7,2,5);bx('#ffffff',6,9,.2,1.4,0,5.8,2);bx('#ffffff',5,9,.2,1.2,0,5.8,-4);bx('#ffe2c0',4,.2,5,2,9,1,-3);bx('#cfe6ff',2.4,12,4,.2,0,3,-9.5);bx('#0c0e10',1,20,.2,20,0,-5.9,0);
 const pm=new T.PMREMGenerator(rd);sc.environment=pm.fromScene(e,.02).texture;sc.environmentIntensity=1.0}
const sun=new T.DirectionalLight('#ffeeda',3.1);sun.position.set(-5,10.5,6);sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);
Object.assign(sun.shadow.camera,{left:-6.5,right:6.5,top:7.5,bottom:-7.5,near:2,far:26});sun.shadow.bias=-.0006;sun.shadow.normalBias=.025;sun.target.position.set(0,0,0);sc.add(sun,sun.target);
sc.add(new T.HemisphereLight('#cfe0f5','#33312e',.55));
const key=new T.SpotLight('#fff6ea',60,12,.5,.8,1.8);key.position.set(1.2,6.2,3.6);key.target.position.set(0,1.4,.3);sc.add(key,key.target);const rim=new T.PointLight('#8fc4ff',14,9,1.8);rim.position.set(3.6,4,-1.5);sc.add(rim);
const spark=new T.PointLight('#ff9a4a',0,5,1.6);sc.add(spark);

/* ---------- canvas textures ---------- */
function tex(w,h,f,rep){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;if(rep){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(...rep)}return t}
const beltT=tex(64,64,(g,w,h)=>{g.fillStyle='#3a4148';g.fillRect(0,0,w,h);for(let y=0;y<64;y+=16){g.fillStyle='#1b1f23';g.fillRect(0,y,64,4);g.fillStyle='#59626b';g.fillRect(0,y+4,64,2)}g.fillStyle='#22272c';for(let x=0;x<64;x+=16)g.fillRect(x,0,1,64)});
const floorT=tex(512,512,(g)=>{g.fillStyle='#343a40';g.fillRect(0,0,512,512);for(let i=0;i<2600;i++){g.fillStyle=`rgba(${Math.random()<.5?'255,255,255':'0,0,0'},${R(.05)})`;g.fillRect(R(512),R(512),R(1,9),R(1,4))}g.strokeStyle='#1c2024';g.lineWidth=3;g.strokeRect(0,0,512,512)},[.24,.24]);
const raw=(w,h,f,rx,ry)=>{const t=tex(w,h,f,[rx,ry]);t.colorSpace=T.NoColorSpace;return t};
// worn surface: smudges and fine scratches drive roughness and a light bump
const wear=raw(512,512,g=>{g.fillStyle='#9c9c9c';g.fillRect(0,0,512,512);for(let i=0;i<90;i++){const x=R(512),y=R(512),q=R(20,95),l=Math.random()<.5?255:30;for(const ox of[-512,0,512])for(const oy of[-512,0,512]){const d=g.createRadialGradient(x+ox,y+oy,0,x+ox,y+oy,q);d.addColorStop(0,`rgba(${l},${l},${l},.2)`);d.addColorStop(1,`rgba(${l},${l},${l},0)`);g.fillStyle=d;g.fillRect(x+ox-q,y+oy-q,q*2,q*2)}}for(let i=0;i<420;i++){g.strokeStyle=`rgba(${Math.random()<.6?'255,255,255':'0,0,0'},${R(.04,.22)})`;g.lineWidth=R(.4,1.3);const x=R(512),y=R(512),a=R(PI*2),l=R(5,60);g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke()}for(let i=0;i<9000;i++){const v=Math.random()<.5?255:0;g.fillStyle=`rgba(${v},${v},${v},.09)`;g.fillRect(R(512),R(512),1.4,1.4)}},.55,.55);
const brush=raw(512,512,g=>{g.fillStyle='#909090';g.fillRect(0,0,512,512);for(let i=0;i<5200;i++){const v=Math.random()<.5?255:0;g.fillStyle=`rgba(${v},${v},${v},${R(.02,.13)})`;g.fillRect(R(-80,512),R(512),R(40,420),1)}},.9,.9);
// cold drops on the cans, as a height map
const dropsT=raw(1024,448,(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);const d=(x,y,q,e)=>{for(const o of[-w,0,w]){g.save();g.translate(x+o,y);g.scale(1,e);const z=g.createRadialGradient(0,0,0,0,0,q);z.addColorStop(0,'#fff');z.addColorStop(.55,'#d8d8d8');z.addColorStop(.85,'#777');z.addColorStop(1,'rgba(60,60,60,0)');g.fillStyle=z;g.beginPath();g.arc(0,0,q,0,7);g.fill();g.restore()}};for(let i=0;i<1500;i++)d(R(w),R(h),R(.8,2),1);for(let i=0;i<230;i++)d(R(w),R(h),R(2,4.2),R(1,1.2));for(let i=0;i<26;i++){const x=R(w),y=R(h*.8),q=R(3,4.6);d(x,y,q,1.4);for(let k=1;k<9;k++)d(x+R(-.8,.8),y-k*q*1.5,q*(1-k*.09)*.45,1.2)}},1,1);
const M=(c,m,r,o={})=>new T.MeshStandardMaterial({color:c,metalness:m,roughness:r,...o});
const W=(c,m,r,b=.6,t=wear)=>M(c,m,r*1.5,{roughnessMap:t,bumpMap:t,bumpScale:b});
const mat={dark:W('#2b3036',.5,.5),black:W('#15171a',.35,.5),mid:W('#555c63',.85,.4),steel:W('#c3c8cc',1,.26,.5,brush),white:W('#cfd3d5',.1,.42),blue:M('#1766c9',.1,.4),orange:W('#d25a18',.05,.42),yellow:W('#c99519',.05,.55),rubber:W('#17181a',0,.72),tank:W('#8b9492',1,.34,.7,brush),floor:M('#ffffff',.05,.78,{map:floorT,roughnessMap:wear,bumpMap:wear,bumpScale:.8}),glow:new T.MeshBasicMaterial({color:new T.Color('#eaf6ff').multiplyScalar(3.2)}),cyan:new T.MeshBasicMaterial({color:new T.Color('#39e6d2').multiplyScalar(1.5)}),green:new T.MeshBasicMaterial({color:new T.Color('#35e06c').multiplyScalar(2.2)}),pane:new T.MeshBasicMaterial({color:new T.Color('#93a9b8').multiplyScalar(1.25)})};

/* ---------- static geometry, merged per material ---------- */
function wuv(g){const p=g.attributes.position.array,n=g.attributes.normal.array,u=g.attributes.uv.array;for(let i=0;i<p.length/9;i++){const k=i*9,a=Math.abs(n[k]+n[k+3]+n[k+6]),b=Math.abs(n[k+1]+n[k+4]+n[k+7]),c=Math.abs(n[k+2]+n[k+5]+n[k+8]);for(let j=0;j<3;j++){const q=k+j*3,o=i*6+j*2;if(b>=a&&b>=c){u[o]=p[q];u[o+1]=p[q+2]}else if(a>=c){u[o]=p[q+2];u[o+1]=p[q+1]}else{u[o]=p[q];u[o+1]=p[q+1]}}}return g}
// box with a machined edge that catches the light
function bev(w,h,d,e){const m=Math.min(w,h,d);e=Math.min(e||.018,m*.28);if(m<.03)return new T.BoxGeometry(w,h,d);const g=new T.BoxGeometry(w,h,d,3,3,3),p=g.attributes.position,n=g.attributes.normal,H=[w/2,h/2,d/2];for(let i=0;i<p.count;i++){const v=[p.getX(i),p.getY(i),p.getZ(i)],q=[0,0,0];let c=0;for(let a=0;a<3;a++){const on=Math.abs(Math.abs(v[a])-H[a])<1e-5,s=Math.sign(v[a]);if(on){q[a]=s;c++}else v[a]=s*(H[a]-e)}
  if(c>1){const f=c===2?.29:.42;for(let a=0;a<3;a++)if(q[a])v[a]=q[a]*(H[a]-e*f);const l=Math.hypot(...q);n.setXYZ(i,q[0]/l,q[1]/l,q[2]/l)}p.setXYZ(i,...v)}return g}
const bag=new Map(), mx=new T.Matrix4(), qt=new T.Quaternion(), eu=new T.Euler();
function put(g,m,x,y,z,rx=0,ry=0,rz=0){mx.compose(V(x,y,z),qt.setFromEuler(eu.set(rx,ry,rz)),V(1,1,1));g=g.index?g.toNonIndexed():g;g.applyMatrix4(mx);wuv(g);(bag.get(m)||bag.set(m,[]).get(m)).push(g)}
const box=(m,w,h,d,x,y,z,rx,ry,rz)=>put(m.isMeshBasicMaterial?new T.BoxGeometry(w,h,d):bev(w,h,d),m,x,y,z,rx,ry,rz);
const cyl=(m,r,h,x,y,z,ax='y',r2=r,n=20)=>put(new T.CylinderGeometry(r2,r,h,n),m,x,y,z,ax==='z'?PI/2:0,0,ax==='x'?PI/2:0);
const tube=(m,r,pts)=>put(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>V(...p))),28,r,7),m,0,0,0);
function merged(gs){const o=new T.BufferGeometry();for(const[k,n]of[['position',3],['normal',3],['uv',2]]){const L=gs.reduce((a,g)=>a+g.attributes[k].array.length,0),A=new Float32Array(L);let i=0;for(const g of gs){A.set(g.attributes[k].array,i);i+=g.attributes[k].array.length}o.setAttribute(k,new T.BufferAttribute(A,n))}return o}

put(new T.PlaneGeometry(30,30),mat.floor,0,0,0,-PI/2);
for(const x of[-3.15,3.35])box(mat.yellow,.07,.01,13,x,.006,.5);
// back wall, windows, light bars, pipes
box(mat.dark,22,9,.3,0,4.5,-6.6);
for(let i=-5;i<=5;i++)for(let j=0;j<3;j++)box(mat.pane,1.5,.72,.05,i*1.7,5.3+j*.86,-6.42);
for(let i=-5;i<=6;i++)box(mat.black,.1,2.8,.12,i*1.7-.85,6.1,-6.38);
box(mat.mid,14,.16,.5,0,4.72,-5.5);box(mat.glow,11.5,.05,.1,0,4.6,-5.3);
for(const y of[4.95,5.15])cyl(mat.steel,.06,15,0,y,-5.95,'x');
// big tanks
for(const[x,z,r,h]of[[5.9,-3.6,1.35,5.4],[7.4,-.6,1.4,5.8],[-5.9,-3.4,1.25,5.2],[-7.3,-.3,1.4,5.6],[5.6,3.2,1.1,4.4]]){cyl(mat.tank,r,h,x,h/2+.4,z,'y',r,40);put(new T.SphereGeometry(r,36,10,0,PI*2,0,PI/2),mat.tank,x,h+.4,z);for(const q of[.22,.5,.8])cyl(mat.steel,r+.03,.07,x,h*q+.4,z,'y',r+.03,40);cyl(mat.black,r*.7,.5,x,.2,z)}
// supply rack
box(mat.mid,10.6,.14,1.5,0,1.93,-4.5);box(mat.dark,10.6,1.5,1.1,0,1.1,-4.75);box(mat.steel,10.6,.05,.05,0,2.16,-3.8);box(mat.black,10.6,.5,.2,0,3.72,-5.25);box(mat.glow,10.4,.035,.05,0,3.45,-5.13);
for(let i=0;i<10;i++){const x=(i-4.5)*.95;cyl(mat.steel,.05,.3,x,3.36,-4.95);cyl(mat.steel,.04,.2,x,1.75,-4.14,'z');box(mat.steel,.16,.04,.05,x,1.8,-4.05);box(i%3?mat.green:mat.cyan,.05,.05,.03,x+.3,3.62,-5.13);if(i)box(mat.steel,.025,.25,1.2,x-.475,2.1,-4.5)}
// gantry rail above the rack
for(const z of[-3.55,-3.15])box(mat.steel,11,.08,.08,0,4.55,z);
for(const x of[-5.3,5.3])box(mat.dark,.22,4.6,.5,x,2.3,-3.35);
// belts
const belts=[];
function belt(x,z0,z1){const L=z1-z0,z=(z0+z1)/2;const t=beltT.clone();t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(2,L*2.2);t.needsUpdate=true;
 const m=new T.Mesh(new T.PlaneGeometry(.92,L),M('#ffffff',.35,.5,{map:t}));m.rotation.x=-PI/2;m.position.set(x,1.001,z);m.receiveShadow=true;sc.add(m);belts.push({t,s:0});
 box(mat.black,.9,.16,L,x,.91,z);for(const s of[-1,1]){box(mat.mid,.09,.24,L,x+s*.52,.92,z);cyl(mat.steel,.026,L,x+s*.5,1.34,z,'z');cyl(mat.steel,.02,L,x+s*.5,1.2,z,'z');for(let q=z0+.25;q<z1;q+=.8){box(mat.dark,.05,.4,.05,x+s*.55,1.17,q)}}
 for(const q of[z0,z1]){cyl(mat.steel,.09,1.06,x,.91,q,'x')}
 for(let q=z0+.3;q<=z1;q+=Math.max(1,(L-.6)/2))for(const s of[-1,1]){box(mat.mid,.1,.85,.1,x+s*.45,.42,q);cyl(mat.black,.1,.04,x+s*.45,.02,q)}
 cyl(mat.black,.17,.5,x-.8,.84,z0+.35,'x');cyl(mat.steel,.18,.06,x-.62,.84,z0+.35,'x');box(mat.blue,.12,.12,.2,x-.9,1.02,z0+.35)}
belt(-2,-3.4,.85);belt(2,-.35,4.15);
// laser station
box(mat.dark,1.9,.75,1.5,0,.4,.2);box(mat.black,1.95,.06,1.55,0,.8,.2);box(mat.yellow,1.5,.05,.01,0,.66,.955);
for(const s of[-1,1])for(const z of[.06,.54]){box(mat.mid,.12,.36,.26,s*.93,.98,z)}
for(const s of[-1,1]){box(mat.mid,.2,2.3,.24,s*1.02,1.9,-.62);box(mat.glow,.03,1.4,.02,s*1.02,2.1,-.49)}
box(mat.mid,2.26,.24,.28,0,3.08,-.62);box(mat.steel,2,.05,.06,0,2.98,-.46);box(mat.rubber,1.8,1.5,.06,0,1.85,-.78);for(let i=0;i<12;i++)box(mat.dark,1.8,.03,.05,0,1.2+i*.12,-.73);
tube(mat.rubber,.045,[[.1,3.2,-.6],[.3,3.9,-.8],[.9,3.8,-1.2],[1.05,2.2,-1.3],[1.1,.3,-1.4]]);tube(mat.blue,.03,[[-.9,.7,.95],[-1.2,.35,1.15],[-1.25,.06,2],[-1.1,.04,4]]);tube(mat.blue,.03,[[1,.7,.9],[1.25,.3,1.1],[1.2,.05,2.3],[.9,.04,3.8]]);tube(mat.blue,.035,[[-3,.04,-4],[-2.95,.04,0],[-3,.04,4],[-2.9,.04,7]]);
box(mat.orange,.2,.14,.12,.78,.98,.96);cyl(mat.green,.03,.04,-.7,.98,.97,'z');
// gates
function gate(x,z,w,m,h){for(const s of[-1,1])box(m,.12,h-.2,.2,x+s*w,(h-.2)/2+.2,z);box(m,w*2+.3,.16,.42,x,h,z);box(mat.glow,.03,1.1,.04,x-w+.08,1.8,z+.1);box(mat.glow,.03,1.1,.04,x+w-.08,1.8,z+.1)}
gate(-2,-1.2,.72,mat.dark,2.66);gate(2,2.45,.72,mat.white,2.66);box(mat.black,.5,.04,.24,2,2.79,2.45);tube(mat.rubber,.03,[[2.7,2.7,2.4],[3.1,3,2.3],[3.2,2,2.2],[3.1,.1,2.1]]);
// turntable + collection line
cyl(mat.dark,.6,.86,2,.45,5.0,'y',.6,36);cyl(mat.steel,.82,.06,2,.93,5.0,'y',.82,48);
box(mat.dark,5.6,.14,1,-1.75,.9,5.0);for(const s of[-1,1])box(mat.mid,5.6,.2,.08,-1.75,.94,5.0+s*.52);for(let i=0;i<26;i++)cyl(mat.steel,.07,.94,-4.45+i*.215,.94,5.0,'z',.07,12);for(const x of[-4.2,-2,.4])for(const s of[-1,1])box(mat.mid,.1,.85,.1,x,.42,5+s*.42);
for(const s of[-1,1])cyl(mat.steel,.022,5.4,-1.8,1.3,5+s*.52,'x');
// bolts, hazard plates, hoses, emergency buttons
const bolt=(x,y,z,ax='z')=>{cyl(mat.steel,.022,.02,x,y,z,ax,.022,6);cyl(mat.steel,.034,.008,x,y,z,ax,.034,14)};
for(const s of[-1,1]){for(const y of[1,1.5,2.4,2.85])for(const q of[-.05,.05])bolt(s*1.02+q,y,-.495);for(const x of[-.8,-.4,0,.4,.8])bolt(x*s,.12,.957);for(const z of[-3,-2.2,-1.4,-.6,.2])for(const bx of[-2,2])bolt(bx+s*.567,.95,z+(bx>0?2.9:0),'x');for(const x of[-4,-3,-2,-1,0])bolt(x,.94,5.565)}
for(let i=0;i<9;i++)box(i%2?mat.black:mat.yellow,.1,.1,.012,-.78+i*.1,.28,.955,0,0,.0);
for(const[x,y,z]of[[-.72,.5,.97],[3.5,1.36,-.88]]){cyl(mat.yellow,.07,.03,x,y,z,'z');cyl(new T.MeshStandardMaterial({color:'#c01515',roughness:.35}),.045,.06,x,y,z+.03,'z')}
for(const[x,z]of[[-2.75,.2],[2.75,1.2]]){box(mat.mid,.3,.4,.16,x,.75,z);for(let i=0;i<3;i++)cyl(i?mat.green:mat.cyan,.016,.02,x-.08+i*.08,.86,z+.085,'z');tube(mat.rubber,.022,[[x,.55,z],[x+.05,.2,z+.1],[x-.1,.03,z+.5],[x-.15,.025,z+1.6]])}
for(const x of[-4.9,-2.45,2.45,4.9]){cyl(mat.steel,.05,2.2,x,4.2,-5.35);cyl(mat.orange,.1,.05,x,4,-5.22,'z')}
tube(mat.black,.06,[[-5,4.4,-5.6],[-2,4.25,-5.4],[1,4.35,-5.4],[5,4.2,-5.6]]);
// side cabinets
box(mat.dark,1,1.5,1.2,3.9,.75,-1.5);box(mat.mid,1.02,.06,1.22,3.9,1.52,-1.5);box(mat.cyan,.5,.3,.02,3.75,1.1,-.89);box(mat.orange,.06,1.1,.02,4.3,.8,-.89);box(mat.dark,.9,2.3,.8,-4,1.15,-.9);box(mat.green,.06,.06,.02,-3.8,2,-.49);for(let i=0;i<7;i++)box(mat.black,.6,.03,.02,-4,.6+i*.1,-.49);
for(const[m,g]of bag){const o=new T.Mesh(merged(g),m);o.receiveShadow=!m.isMeshBasicMaterial;o.castShadow=m!==mat.floor&&!m.isMeshBasicMaterial&&m!==mat.tank;o.matrixAutoUpdate=false;sc.add(o)}

/* ---------- moving machinery ---------- */
const mk=(g,m,p,x=0,y=0,z=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=!m.isMeshBasicMaterial;o.receiveShadow=true;p.add(o);return o};
const rollers=[.06,.54].map(z=>{const g=new T.CylinderGeometry(.16,.16,1.7,28);const o=mk(g,M('#23272b',.2,.5),sc,0,1.02,z);o.rotation.z=PI/2;for(const s of[-.8,.8])mk(new T.CylinderGeometry(.165,.165,.08,28),mat.steel,o,0,s,0);mk(wuv(bev(.03,1.5,.02).toNonIndexed()),mat.mid,o,0,0,.158);return o});
const head=new T.Group();sc.add(head);mk(wuv(bev(.62,.62,.6).toNonIndexed()),mat.black,head,0,.55,.1);mk(wuv(bev(.5,.16,.5).toNonIndexed()),mat.mid,head,0,.94,.1);mk(wuv(bev(.2,.2,.5).toNonIndexed()),mat.mid,head,0,.65,-.4);for(let i=0;i<5;i++)mk(wuv(bev(.64,.02,.62).toNonIndexed()),mat.dark,head,0,.35+i*.09,.1);mk(new T.CylinderGeometry(.07,.14,.22,20),mat.orange,head,0,.15,.1);mk(new T.CylinderGeometry(.045,.045,.1,16),mat.steel,head,0,0,.1);
const beam=new T.Group();sc.add(beam);const add=o=>new T.MeshBasicMaterial({transparent:true,blending:T.AdditiveBlending,depthWrite:false,...o});
mk(new T.CylinderGeometry(.008,.008,1,8),add({color:'#ffffff'}),beam,0,.5,0);const beamC=add({color:'#ff5a2a',opacity:.5});mk(new T.CylinderGeometry(.035,.022,1,12,1,true),beamC,beam,0,.5,0);beam.traverse(o=>o.castShadow=false);
const glowT=tex(128,128,(g)=>{const r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'#fff');r.addColorStop(.2,'rgba(255,190,110,.85)');r.addColorStop(.5,'rgba(255,90,20,.25)');r.addColorStop(1,'rgba(255,60,0,0)');g.fillStyle=r;g.fillRect(0,0,128,128)});
const flare=new T.Sprite(new T.SpriteMaterial({map:glowT,blending:T.AdditiveBlending,depthWrite:false,transparent:true}));sc.add(flare);
// sparks
const NS=90,sp={p:new Float32Array(NS*3),v:new Float32Array(NS*3),l:new Float32Array(NS),i:0};const sg=new T.BufferGeometry();sg.setAttribute('position',new T.BufferAttribute(sp.p,3));const sparks=new T.Points(sg,new T.PointsMaterial({size:.05,map:glowT,color:'#ffd9a0',blending:T.AdditiveBlending,depthWrite:false,transparent:true}));sparks.frustumCulled=false;sc.add(sparks);sp.p.fill(-50);
const smokeT=tex(64,64,(g)=>{const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(220,230,240,.5)');r.addColorStop(1,'rgba(220,230,240,0)');g.fillStyle=r;g.fillRect(0,0,64,64)});
const smoke=[...Array(10)].map(()=>{const s=new T.Sprite(new T.SpriteMaterial({map:smokeT,transparent:true,depthWrite:false,opacity:0}));s.l=0;sc.add(s);return s});let smI=0;
// overhead picker on the gantry and transfer clamp
function picker(){const g=new T.Group();sc.add(g);const rod=mk(wuv(bev(.1,1,.1).toNonIndexed()),mat.steel,g,0,.5,0);mk(wuv(bev(.46,.14,.3).toNonIndexed()),mat.dark,g,0,.06,0);const a=[-1,1].map(s=>{const j=mk(wuv(bev(.05,.46,.2).toNonIndexed()),mat.mid,g,s*.3,-.2,0);mk(wuv(bev(.04,.16,.22).toNonIndexed()),mat.orange,j,-s*.03,-.16,0);return j});return{g,rod,open(o){a[0].position.x=-.37-o*.14;a[1].position.x=.37+o*.14}}}
const P1=picker(),P2=picker();const truck=mk(wuv(bev(.6,.2,.62).toNonIndexed()),mat.mid,sc,0,4.64,-3.35);mk(wuv(bev(.3,.14,.02).toNonIndexed()),mat.cyan,truck,0,0,.32);
const bridge=mk(wuv(bev(.3,.16,.3).toNonIndexed()),mat.mid,sc,0,5.28,.3);const rail2=mk(wuv(bev(5.6,.1,.12).toNonIndexed()),mat.steel,sc,0,5.4,.3);for(const s of[-1,1])mk(wuv(bev(.14,5.4,.14).toNonIndexed()),mat.dark,rail2,s*2.8,-2.7,0);
// articulated arm
const arm=new T.Group();arm.position.set(3.75,0,.9);sc.add(arm);mk(new T.CylinderGeometry(.32,.4,1.3,28),mat.dark,arm,0,.65,0);const a1=new T.Group();a1.position.y=1.35;arm.add(a1);mk(new T.SphereGeometry(.28,24,16),mat.mid,a1);mk(new T.CylinderGeometry(.15,.2,1.5,20),mat.steel,a1,0,.75,0);const a2=new T.Group();a2.position.y=1.5;a1.add(a2);mk(new T.SphereGeometry(.22,24,16),mat.mid,a2);mk(new T.CylinderGeometry(.1,.14,1.2,20),mat.steel,a2,0,.6,0);const a3=new T.Group();a3.position.y=1.2;a2.add(a3);mk(new T.CylinderGeometry(.15,.15,.26,20),mat.black,a3);mk(new T.CylinderGeometry(.06,.1,.2,16),mat.orange,a3,0,.2,0);
const table=mk(new T.CylinderGeometry(.7,.7,.06,48),M('#ffffff',.5,.4,{map:tex(256,256,(g)=>{g.fillStyle='#20252a';g.fillRect(0,0,256,256);g.fillStyle='#4a535b';for(let i=0;i<256;i+=22)g.fillRect(0,i,256,9);g.strokeStyle='#dfe7ee';g.lineWidth=7;g.beginPath();g.arc(128,128,121,0,7);g.stroke()})}),sc,2,.975,5);
// scan sheets
const sheet=()=>{const m=mk(new T.PlaneGeometry(1.3,1.4),add({color:'#49ffe0',opacity:0,side:T.DoubleSide}),sc);m.castShadow=false;return m};const sh1=sheet(),sh2=sheet();sh1.position.set(-2,1.75,-1.2);sh2.position.set(2,1.75,2.45);

/* ---------- screens ---------- */
function screen(w,h,x,y,z,rx,label){const c=document.createElement('canvas');c.width=512;c.height=Math.round(512*h/w);const g=c.getContext('2d'),t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const b=mk(new T.BoxGeometry(w+.08,h+.08,.07),mat.black,sc,x,y,z);b.rotation.x=rx;const p=mk(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t}),b,0,0,.037);p.castShadow=false;let old='';
 return(big,small,pr=-1,col='#39e6d2')=>{const k=big+small+Math.round(pr*40);if(k===old)return;old=k;const H=c.height;g.fillStyle='#07121a';g.fillRect(0,0,512,H);g.fillStyle=col;g.font='600 '+H*.13+'px sans-serif';g.fillText('● '+label,26,H*.2);g.textAlign='right';g.fillStyle='#7fa3b0';g.fillText('ROMI',488,H*.2);g.textAlign='left';g.fillStyle='#fff';let s=H*.34;g.font='700 '+s+'px sans-serif';while(g.measureText(big).width>462&&s>10){s-=3;g.font='700 '+s+'px sans-serif'}g.fillText(big,26,H*.56);g.fillStyle='#9fc0cc';g.font='500 '+H*.15+'px sans-serif';g.fillText(small,26,H*.78);if(pr>=0){g.fillStyle='#16303a';g.fillRect(26,H*.87,460,H*.05);g.fillStyle=col;g.fillRect(26,H*.87,460*clamp(pr),H*.05)}t.needsUpdate=true}}
const S1=screen(2.3,.72,-1.2,4.12,-5.02,.05,'01 / SUPPLY'),S2=screen(1.36,.56,-2,3.02,-1.1,-.12,'02 / SURFACE'),S3=screen(1.15,.44,0,3.46,-.5,-.1,'03 / LASER'),S4=screen(1.36,.52,2,3.06,2.5,-.1,'04 / VISION');

/* ---------- cans ---------- */
const r0=.33;
function lathe(pr,n=48){const P=[],N=[],U=[],I=[];for(let j=0;j<pr.length;j++){const a=pr[Math.max(0,j-1)],b=pr[Math.min(pr.length-1,j+1)];let nx=b[1]-a[1],ny=-(b[0]-a[0]);const l=Math.hypot(nx,ny)||1;nx/=l;ny/=l;for(let i=0;i<=n;i++){const u=i/n,t=(u-.5)*2*PI;P.push(Math.sin(t)*pr[j][0],pr[j][1],Math.cos(t)*pr[j][0]);N.push(Math.sin(t)*nx,ny,Math.cos(t)*nx);U.push(u,pr[j][2]??0)}}
 for(let j=0;j<pr.length-1;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+1,c=a+n+1,d=c+1;I.push(a,b,d,a,d,c)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);return g}
const bodyG=lathe([[.245,-.565,0],[.285,-.525,.002],[.32,-.475,.004],[r0,-.44,.006],[r0,.4,.994],[.325,.43,.997],[.3,.49,.999],[.272,.545,1]]);
const metalG=(()=>{const L=[];const A=(g,x=0,y=0,z=0,rx=0,sx=1,sz=1)=>{g=g.index?g.toNonIndexed():g;g.applyMatrix4(new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,0,0)),V(sx,1,sz)));L.push(g)};
 A(lathe([[0,-.53],[.18,-.54],[.215,-.585],[.232,-.6],[.245,-.585],[.247,-.562]]));
 A(lathe([[.27,.54],[.278,.562],[.29,.575],[.29,.592],[.278,.6],[.262,.596],[.252,.565],[.243,.553],[.232,.56],[.1,.561],[0,.561]]));
 const t1=new T.TorusGeometry(.052,.013,8,24);t1.rotateX(PI/2);t1.scale(.95,.8,1.25);A(t1,0,.574,.085);const t2=new T.TorusGeometry(.045,.016,8,24);t2.rotateX(PI/2);t2.scale(1.1,.7,.9);A(t2,0,.574,-.012);A(new T.CylinderGeometry(.022,.028,.02,16),0,.575,0);A(new T.BoxGeometry(.06,.01,.05),0,.574,.03);
 const op=new T.TorusGeometry(.09,.005,6,30);op.rotateX(PI/2);op.scale(1,.8,.75);A(op,0,.562,-.11);return merged(L)})();
const canMetal=M('#d9dcde',1,.3,{roughnessMap:brush});
function icon(g,k,x,y,s){g.beginPath();if(k==='heart'){g.moveTo(x,y+s*.9);g.bezierCurveTo(x-s*1.5,y-s*.1,x-s*.8,y-s*1.15,x,y-s*.35);g.bezierCurveTo(x+s*.8,y-s*1.15,x+s*1.5,y-s*.1,x,y+s*.9);g.fill()}
 else if(k==='star'){for(let i=0;i<10;i++){const a=-PI/2+i*PI/5,r=i%2?s*.42:s;g.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r)}g.fill()}
 else if(k==='flake'){g.lineWidth=Math.max(1,s*.17);g.lineCap='round';for(let i=0;i<6;i++){const a=i*PI/3,c=Math.cos(a),n=Math.sin(a);g.moveTo(x,y);g.lineTo(x+c*s,y+n*s);for(const q of[-.5,.5]){g.moveTo(x+c*s*.55,y+n*s*.55);g.lineTo(x+c*s*.55+Math.cos(a+q*1.6)*s*.35,y+n*s*.55+Math.sin(a+q*1.6)*s*.35)}}g.stroke()}
 else{g.arc(x,y,s*.4,0,7);g.fill()}}
const LW=1536,LH=640;
function logo(g,x,y,s,ink){g.save();g.translate(x,y);g.rotate(-.09);g.fillStyle=ink;g.strokeStyle=ink;g.textAlign='center';g.font=`italic 700 ${s}px Gelasio, Georgia, serif`;g.fillText('Romi Cola',0,0);g.lineWidth=s*.06;g.lineCap='round';g.beginPath();g.moveTo(-s*1.9,s*.34);g.bezierCurveTo(-s*.6,s*.12,s*.7,s*.5,s*2.1,s*.12);g.stroke();icon(g,'star',s*.36,-s*.82,s*.15);g.restore()}
for(const f of FL){f.t=tex(LW,LH,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,f.c);q.addColorStop(.45,f.c);q.addColorStop(1,f.d);g.fillStyle=q;g.fillRect(0,0,w,h);g.fillStyle=g.strokeStyle=f.ink;let n=0;
  for(let i=0;i<150;i++){g.globalAlpha=.1+R(.22);icon(g,f.p,R(w),R(h),R(4,11))}g.globalAlpha=1;
  // front: small logo on top, free space for the name
  logo(g,w/2,h*.15,52,f.ink);g.textAlign='center';g.font='600 17px sans-serif';g.fillStyle=f.ink;g.fillText('330 ml  ·  '+f.n,w/2,h*.235);g.fillText('★  MADE LIVE  ★',w/2,h*.965);
  // back: large logo, drawn over the seam
  for(const x of[0,w]){logo(g,x,h*.5,112,f.ink);g.textAlign='center';g.font='700 30px sans-serif';g.fillText(f.n,x,h*.72);g.font='600 18px sans-serif';g.fillText('ORIGINAL SPARKLING COLA',x,h*.79)}
  g.save();g.translate(w*.76,h*.5);g.rotate(-PI/2);g.font='600 15px sans-serif';g.fillText('ROMI COLA  ·  330 ml  ·  '+f.n,0,0);g.restore();
 });f.t.wrapS=T.RepeatWrapping}
const PA=2.5,A0=-.82,A1=.82; // engraved angle range on the front
const blank=tex(4,4,g=>g.fillRect(0,0,4,4));
function canMat(f){const m=new T.MeshPhysicalMaterial({map:FL[f].t,metalness:.62,roughness:.34,clearcoat:1,clearcoatRoughness:.09,bumpMap:dropsT,bumpScale:2.2,envMapIntensity:1.15});m.userData.u={eMap:{value:blank},eU:{value:2},eHot:{value:0},eC:{value:new T.Color(.93,.94,.95)},eK:{value:0}};
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,m.userData.u);s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D eMap;uniform float eU;uniform float eHot;uniform vec3 eC;uniform float eK;float eM;float eG;')
  .replace('#include <map_fragment>','#include <map_fragment>\n eM=texture2D(eMap,vMapUv).r*step(eU,vMapUv.x); eG=eM*exp(-clamp((vMapUv.x-eU)*70.,0.,60.))*eHot; diffuseColor.rgb=mix(diffuseColor.rgb,eC,eM);')
  .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n roughnessFactor=mix(roughnessFactor,.5+.45*eK,eM);')
  .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\n metalnessFactor=mix(metalnessFactor,.35*(1.-eK),eM);')
  .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\n material.clearcoat*=1.-eM*eK;material.specularColor*=1.-eM*eK;material.specularF90*=1.-eM*eK;')
  .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance+=vec3(5.,1.5,.25)*eG;')};return m}
function makeCan(f){const g=new T.Group(),b=mk(bodyG,canMat(f),g),m=mk(metalG,canMetal,g);g.u=b.material.userData.u;g.f=f;g.kill=()=>{sc.remove(g);b.material.dispose();if(g.u.eMap.value!==blank)g.u.eMap.value.dispose()};sc.add(g);return g}
// name artwork: runs up the can like on the original bottles
const clean=s=>{s=String(s||'').replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e\ufe0f]/g,'').replace(/[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}\u{E0000}-\u{E007F}]/gu,'').replace(/[_\s]+/g,' ').trim();return s};
function nameLines(n){const a=[...n];const w=n.split(' ');if(a.length<=7||(w.length<2&&a.length<=9))return[n];if(w.length>1){let best=1,d=99;for(let i=1;i<w.length;i++){const q=Math.abs(w.slice(0,i).join(' ').length-w.slice(i).join(' ').length);if(q<d){d=q;best=i}}return[w.slice(0,best).join(' '),w.slice(best).join(' ')].map(s=>[...s].slice(0,16).join(''))}return[a.slice(0,18).join('')]}
function engraveTex(name,ic){return tex(LW,LH,(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);g.fillStyle=g.strokeStyle='#fff';const ls=nameLines(name),W=(A1-A0)/(2*PI)*w-24,H=h*.66;g.translate(w/2,h*.94);g.rotate(-PI/2);g.textBaseline='alphabetic';g.textAlign='left';
  const cap=.73,gap=26,lh=(W-gap*(ls.length-1))/ls.length;const ics=ls.length>1?[ic,ic==='heart'?'star':'heart']:[ic];
  ls.forEach((l,i)=>{let s=Math.min(lh/cap,230);const F=()=>g.font=`${s}px Anton, Impact, "Arial Black", sans-serif`;F();const iw=()=>s*.62;while(g.measureText(l).width+iw()+14>H&&s>20){s-=3;F()}const tw=g.measureText(l).width,c=-W/2+lh/2+i*(lh+gap),x=(H-(tw+14+iw()))/2;g.fillText(l,x,c+s*cap/2+s*.06);icon(g,ics[i],x+tw+14+iw()/2,c,s*.33)})})}

const slotX=i=>(i-4.5)*.95, rack=FL.slice(0,10).map((f,i)=>{const c=makeCan(i);c.position.set(slotX(i),2.6,-4.2);c.rotation.y=PI+R(-.12,.12);c.born=-9;return c});
const done=[]; // finished cans on the roller line

/* ---------- big gift effects ---------- */
const NC=170,cf=new T.InstancedMesh(new T.PlaneGeometry(.085,.05),new T.MeshStandardMaterial({side:T.DoubleSide,metalness:.5,roughness:.3}),NC);cf.frustumCulled=false;cf.visible=false;sc.add(cf);
const cp_=[...Array(NC)].map(()=>({p:V(0,-9,0),v:V(0,0,0),r:R(6),w:R(3,9),l:0})),CO=new T.Object3D();let cfOn=0;
function confetti(n,cols,up=1){cf.visible=true;cfOn=1;for(let k=0,i=0;i<NC&&k<n;i++){const q=cp_[i];if(q.l>0)continue;k++;const s=k%2?1:-1;q.p.set(2+s*R(1.1,1.5),1.1,5+R(-.5,.4));q.v.set(-s*R(.4,2.1),R(3.2,5.6)*up,R(-.6,1.2));q.l=R(2.6,4.4);cf.setColorAt(i,new T.Color(pick(cols)))}cf.instanceColor.needsUpdate=true}
function stepConfetti(dt){if(!cfOn)return;let a=0;cp_.forEach((q,i)=>{if(q.l>0){a++;q.l-=dt;q.v.y-=4.2*dt;q.v.multiplyScalar(1-dt*(q.v.y<0?2.2:.5));q.p.addScaledVector(q.v,dt);if(q.p.y<.03){q.p.y=.03;q.v.set(0,0,0)}q.r+=q.w*dt;CO.position.copy(q.p);CO.rotation.set(q.r,q.r*.7,q.r*.4);CO.scale.setScalar(Math.min(1,q.l*2))}else CO.scale.setScalar(0);CO.updateMatrix();cf.setMatrixAt(i,CO.matrix)});cf.instanceMatrix.needsUpdate=true;if(!a){cfOn=0;cf.visible=false}}
// cola fountain
const NF=420,fp_=new Float32Array(NF*3).fill(-50),fv=new Float32Array(NF*3),fl=new Float32Array(NF),fg=new T.BufferGeometry();fg.setAttribute('position',new T.BufferAttribute(fp_,3));const foam=new T.Points(fg,new T.PointsMaterial({size:.2,map:tex(64,64,g=>{const q=g.createRadialGradient(28,26,2,32,32,31);q.addColorStop(0,'#fff');q.addColorStop(.45,'rgba(255,236,208,.95)');q.addColorStop(.8,'rgba(190,120,60,.5)');q.addColorStop(1,'rgba(120,60,20,0)');g.fillStyle=q;g.fillRect(0,0,64,64)}),color:'#ffffff',transparent:true,depthWrite:false}));foam.frustumCulled=false;foam.visible=false;sc.add(foam);let fi=0;
function fountain(dt,on){if(!on&&!foam.visible)return;foam.visible=true;let a=0;if(on)for(let k=0;k<9;k++){const j=fi=(fi+1)%NF;fp_.set([2+R(-.04,.04),2.2,5-.1+R(-.04,.04)],j*3);fv.set([R(-.62,.62),R(2.2,3.5),R(-.4,.8)],j*3);fl[j]=1.25}
 for(let j=0;j<NF;j++)if(fl[j]>0){a++;fl[j]-=dt;fv[j*3+1]-=6*dt;for(let q=0;q<3;q++)fp_[j*3+q]+=fv[j*3+q]*dt;if(fl[j]<=0)fp_[j*3+1]=-50}fg.attributes.position.needsUpdate=true;if(!a)foam.visible=false}
// rays of light behind the can
const rays=new T.Sprite(new T.SpriteMaterial({map:tex(512,512,g=>{g.translate(256,256);for(let i=0;i<14;i++){const a=i*PI/7,q=g.createRadialGradient(0,0,20,0,0,250);q.addColorStop(0,'rgba(255,255,255,.75)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.beginPath();g.moveTo(0,0);g.arc(0,0,250,a-.1,a+.1);g.fill()}}),blending:T.AdditiveBlending,depthWrite:false,transparent:true,opacity:0}));rays.position.set(2,1.65,4.2);rays.visible=false;sc.add(rays);
const show=[-1,1].map(s=>{const l=new T.SpotLight('#fff',0,9,.42,.7,1.4);l.position.set(2+s*2,4.6,7);l.target.position.set(2,1.5,5);sc.add(l,l.target);return l});
function finish(c,t){const m=c.children[0].material;m.map=FL[9+t].t;m.metalness=[0,1,.75,.6][t];m.roughness=[0,.2,.18,.22][t];m.envMapIntensity=1.5;if(t===1){m.userData.u.eC.value.setRGB(.035,.012,.004);m.userData.u.eK.value=1}if(t>1){m.iridescence=t===2?1:.3;m.iridescenceIOR=t===2?1.9:1.6;m.iridescenceThicknessRange=[180,620]}m.needsUpdate=true}
const TC=[[],['#ffcf4a','#fff1b8','#e8930c'],['#7fe0ff','#ffffff','#ff9ae8','#b6a0ff'],['#ffd257','#c04bff','#ff3d6e','#39e6d2','#ffffff']];

/* ---------- sound ---------- */
let AC,MG,lz,hum,muted=false;
function audio(){if(AC){AC.resume();return}try{AC=new(window.AudioContext||webkitAudioContext)()}catch(e){return}MG=AC.createGain();MG.gain.value=.55;MG.connect(AC.destination);
 const nb=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;audio.nb=nb;
 const ns=(t,f,q)=>{const s=AC.createBufferSource();s.buffer=nb;s.loop=true;const b=AC.createBiquadFilter();b.type=t;b.frequency.value=f;b.Q.value=q;const g=AC.createGain();g.gain.value=0;s.connect(b).connect(g).connect(MG);s.start();return g};
 hum=ns('lowpass',190,.7);hum.gain.value=.16;lz=AC.createGain();lz.gain.value=0;lz.connect(MG);const o=AC.createOscillator();o.type='sawtooth';o.frequency.value=118;const f=AC.createBiquadFilter();f.type='bandpass';f.frequency.value=1700;f.Q.value=1.2;o.connect(f).connect(lz);o.start();const n=ns('highpass',4200,.6);n.gain.value=.22;n.disconnect();n.connect(lz);
 const mu=$('mu');mu.volume=.3;mu.play().catch(()=>{})}
function hit(fr=[620,1190,1870],v=.14,l=.3){if(!AC)return;const t=AC.currentTime;fr.forEach((f,i)=>{const o=AC.createOscillator(),g=AC.createGain();o.frequency.value=f*R(.98,1.02);g.gain.setValueAtTime(v/(i+1),t);g.gain.exponentialRampToValueAtTime(.0001,t+l/(1+i*.4));o.connect(g).connect(MG);o.start();o.stop(t+l)})}
function hiss(v=.16,l=.35,f=3200){if(!AC)return;const t=AC.currentTime,s=AC.createBufferSource();s.buffer=audio.nb;const b=AC.createBiquadFilter();b.type='bandpass';b.frequency.value=f;b.Q.value=.6;const g=AC.createGain();g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+l);s.connect(b).connect(g).connect(MG);s.start(t,R(1));s.stop(t+l)}
function fanfare(t){[[523,0],[523,150],[523,300],[698,450],[880,620],[1047,800]].slice(t>1?0:3).forEach(([f,d])=>setTimeout(()=>hit([f,f*1.5,f*2],.17,t>1?1.1:.8),d-(t>1?0:450)))}
function chime(){if(!AC)return;[523,659,784,1047].forEach((f,i)=>setTimeout(()=>hit([f,f*2],.12,.9),i*95))}

/* ---------- Viki's voice (served by the live server) ---------- */
const VQ=[];let speaking=0,lastSay=0,vn=0;
function say(k,n='',c=0,keep=0){if(!LIVE||!AC)return;if(VQ.length>=2){if(!keep)return;VQ.shift()}VQ.push({k,n,c,at:performance.now()});talk()}
function talk(){if(speaking)return;let q;while((q=VQ.shift())&&performance.now()-q.at>14000);if(!q)return;speaking=1;
 const a=new Audio('/api/viki?'+new URLSearchParams({k:q.k,n:q.n,c:q.c,v:q.k==='idle'?vn++:Math.random()*4|0})),mu=$('mu');let ended=0;
 const end=()=>{if(ended)return;ended=1;speaking=0;lastSay=performance.now();$('host').classList.remove('talk');mu.volume=.3;setTimeout(talk,900)};
 a.onplaying=()=>{$('host').classList.add('talk');mu.volume=.1};a.onended=a.onerror=end;a.play().catch(end);setTimeout(end,15000)}
setInterval(()=>{if(!queue.length&&!speaking&&performance.now()-lastSay>50000)say('idle')},5000);

/* ---------- orders ---------- */
const queue=[],cool=new Map();let made=0;
const IDLE=['Merry Xmas','Love','Hello','Good Vibes','Your Name','Happy 2027','Smile'];let idleI=0;
const tierOf=c=>c>=500?3:c>=100?2:c>=30?1:0;
function order(name,f,pri,uid,tier=0){name=clean(name);if(!name)return false;uid=uid||name;const now=performance.now();if(pri<9&&cool.has(uid)&&now-cool.get(uid)<45000)return false;const q=queue.find(x=>x.uid===uid);
 if(q){if(f>=0)q.f=f;ui();return false}if(queue.length>=(pri>=9?80:12)){const i=queue.findLastIndex(x=>x.pri<pri);if(i<0)return false;queue.splice(i,1)}
 cool.set(uid,now);if(cool.size>2000)cool.clear();let i=queue.findIndex(x=>x.pri<pri);if(i<0)i=queue.length;queue.splice(i,0,{name,f:f>=0?f:Math.random()*10|0,pri,uid,tier,ic:pick(['heart','star','flake'])});ui();return true}
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function ui(){$('next').innerHTML=queue.slice(0,3).map(q=>`<span><i style="background:${FL[q.tier?9+q.tier:q.f].c}"></i>${q.tier?'★ ':''}${esc([...q.name].slice(0,12).join(''))}</span>`).join('')+(queue.length>3?`<span>+${queue.length-3}</span>`:'')}
const CTA=$('msg').innerHTML;function cta(h,on){$('msg').innerHTML=h;$('cta').className='cta'+(on?' hot':'')}let toastT;function toast(h,big){const t=$('toast');t.innerHTML=h;t.className='on'+(big?' big':'');clearTimeout(toastT);toastT=setTimeout(()=>t.className='',4200)}
window.cans={tier:()=>job?.tier,order,queue,go(p,t){S.p=p;S.t=t},S:()=>S,step};

/* ---------- production line ---------- */
const D=[3.6,3.4,2.2,8.2,2.2,3.6,5.6,1.8];let S={p:-1,t:0},can=null,job=null;
function begin(){job=queue.shift();if(job)ui();else{job={name:IDLE[idleI++%IDLE.length],f:(idleI*3)%10,idle:true,ic:pick(['heart','star','flake'])}}
 job.tier=job.tier||0;beamC.color.set(['#ff5a2a','#ffc12e','#39c8ff','#c04bff'][job.tier]);spark.color.set(['#ff9a4a','#ffc860','#7fd8ff','#d78aff'][job.tier]);can=rack[job.f];can.rotation.y=PI;rack[job.f]=null;job.sx=slotX(job.f);const old=can.u.eMap.value;can.u.eMap.value=engraveTex(job.name,job.ic);can.u.eU.value=2;S.p=0;S.t=0}
const qA=new T.Quaternion(),qB=new T.Quaternion(),qX=new T.Quaternion(),X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1);
const lie=a=>qA.setFromAxisAngle(X,a).multiply(qB.setFromAxisAngle(Z,-PI/2));
const upQ=y=>qX.setFromAxisAngle(Y,y).clone();
const ANG=phi=>-PI/2-phi;
let flash=0,beltIn=0,beltOut=0,once={};
const first=(k,f)=>{if(!once[k]){once[k]=1;f()}};
const cp=V(-.6,4.8,3.4),ct=V(0,2,-3),wp=V(),wt=V();
function step(dt,now){
 if(S.p<0)begin();
 const gift=queue.some(q=>q.pri>=9),sp=job.idle&&gift?6:queue.length>12?2.2:queue.length>6?1.6:queue.length>2?1.22:1;S.t+=dt*sp;let p=S.p,k=clamp(S.t/(D[p]*(p===6?[1,1.3,1.7,2.4][job.tier]:1))),T_=job.tier;stepConfetti(dt);fountain(dt,p===6&&T_===3&&k>.12&&k<.8);const c=can.position;let laser=0;beltIn=beltOut=0;
 P2.open(1);let p2=V(0,3.6,.3);
 if(p===0){const a=ss(0,.22,k),b=ss(.24,.36,k),l=ss(.4,.54,k),m=ss(.5,.74,k),d=ss(.76,.95,k);const gx=k<.4?lerp(-2,job.sx,a):lerp(job.sx,-2,m);let top=3.9-b*.75+l*.75;const gz=lerp(-4.2,-3.05,m);if(k>.38){c.set(gx,2.6+l*.75,gz);c.y=lerp(c.y,1.6,d);top=c.y+.55}P1.g.position.set(gx,top,k<.4?-4.2:gz);P1.open(k<.37?1:0);if(k>.37)first('grab',()=>{hit([420,900],.1,.15);hiss(.08,.2)});if(k>.95)first('drop',()=>hit([300,710,1300],.12,.25));S1(job.idle?'Demo can':job.name,'order · '+FL[job.f].n,k);S2('Ready','awaiting can');S3('Ready','awaiting can');S4('Ready','awaiting can')}
 else if(p===1){P1.open(1);P1.g.position.y=lerp(P1.g.position.y,3.9,dt*3);const e=ss(0,1,k*.98+.01);c.set(-2,1.6,lerp(-3.05,.3,e));can.quaternion.copy(upQ(lerp(PI,PI*2,ss(.55,1,k))));beltIn=1;const on=clamp(1-Math.abs(c.z+1.2)/.55);sh1.material.opacity=on*.16;if(on>.5)first('scan',()=>hit([1500,2100],.05,.2));if(T_&&c.z>-1.25)first('gold',()=>{finish(can,T_);fanfare(1);flash=1});S1('Ready','awaiting order');S2(c.z>-1.2?(T_?'★ '+FL[9+T_].n:'Surface OK'):'Scanning','paint · '+FL[T_?9+T_:job.f].n,clamp((c.z+1.9)/1.4))}
 else if(p===2){sh1.material.opacity=0;const g=ss(0,.2,k),m=ss(.28,.78,k),d=ss(.78,.95,k);const h=Math.sin(ss(.2,.95,k)*PI)*.9;c.set(lerp(-2,0,m),lerp(1.6,1.447,m)+h,.3);const q0=upQ(0);can.quaternion.copy(q0).slerp(lie(ANG(A1)-.001),0);can.quaternion.slerpQuaternions(q0,lie(0).clone(),m);if(m>=1)can.quaternion.copy(lie(lerp(0,ANG(A1),d)));p2.set(c.x,c.y+lerp(.55,.42,m)+(1-g)*1.2+d*d*1.1*(k>.9?ss(.9,1,k):0),.3);P2.open(k<.18||k>.9?1:0);if(k>.18)first('g2',()=>{hiss(.14,.25);hit([380,820],.09,.15)});if(k>.9)first('l2',()=>hit([240,560,990],.14,.3));S3('Loading','rotary clamp',k)}
 else if(p===3){const w=ss(0,.1,k),e=clamp((k-.1)/.82),phi=lerp(A1,A0,e);c.set(0,1.447,.3);can.quaternion.copy(lie(ANG(phi)));rollers.forEach(r=>r.rotation.x=phi*2.06);laser=k>.1&&k<.92?1:0;can.u.eU.value=.5+phi/(2*PI);can.u.eHot.value=laser;if(k>=.92)can.u.eU.value=.5+(A0-.05)/(2*PI);
  const lx=-.02+Math.sin(now*21)*.3*(1-.2*Math.sin(now*3.1))-.1;head.lx=laser?lx:0;head.hy=2.28;if(k>.06)first('warm',()=>hit([880,1320],.05,.3));S3(k<.1?'Focus':k<.92?'Engraving':'Done',job.name,e,k<.92?'#ff8a3c':'#35e06c');S2('Ready','awaiting can')}
 else if(p===4){can.u.eHot.value=0;const g=ss(0,.16,k),m=ss(.25,.76,k),d=ss(.78,.94,k);c.set(lerp(0,2,m),lerp(1.447,1.6,m)+Math.sin(ss(.16,.94,k)*PI)*.95,.3);can.quaternion.slerpQuaternions(lie(ANG(A0)).clone(),upQ(0),m);p2.set(c.x,c.y+lerp(.42,.55,m)+(1-g)*1.2+ss(.94,1,k)*1.2,.3);P2.open(k<.14||k>.93?1:0);if(k>.14)first('g3',()=>{hiss(.14,.25);hit([380,820],.09,.15)});if(k>.92)first('l3',()=>hit([300,710,1300],.13,.28));S3('Ready','awaiting can')}
 else if(p===5){const e=ss(0,1,k*.98+.01);c.set(2,1.6,lerp(.3,5,e));can.quaternion.copy(upQ(Math.sin(e*PI)*-.35));beltOut=1;const on=clamp(1-Math.abs(c.z-2.45)/.6);sh2.material.opacity=on*.16;if(on>.5)first('v',()=>hit([1500,2100],.05,.2));S4(c.z>2.5?'PASS':'Checking',job.name,clamp((c.z-1.6)/1.6),c.z>2.5?'#35e06c':'#39e6d2')}
 else if(p===6){sh2.material.opacity=0;const a=Math.sin(k*PI*2)*.5*(1-k*.2);c.set(2,1.6,5);can.quaternion.copy(upQ(a));table.rotation.y=a;first('hero',()=>{T_?fanfare(2):chime();if(T_)confetti([0,50,90,130][T_],TC[T_],[0,.8,1,1.12][T_]);if(!job.idle)cta('<b>'+esc([...job.name].slice(0,22).join(''))+'</b>'+(T_?FL[9+T_].n+' can is ready!':'your can is ready!'),1);if(!job.idle){say('ready',job.name);made++;$('cnt').textContent=made}});if(T_>1&&k>.4)first('c2',()=>confetti(80,TC[T_]));if(T_>2&&k>.65)first('c3',()=>confetti(110,TC[T_],1.1));if(T_>2&&k>.1)first('open',()=>{hiss(.4,2.2,2600);hit([900,1500],.15,.2)});if(k>.92)first('cta',()=>cta(CTA))}
 else if(p===7){const e=ss(0,1,k);c.set(lerp(2,.55,e),1.64,5);can.quaternion.copy(upQ(R(0)));const sh=dt*sp/D[7];}
 // light show for the big ones
 const L=p===6?T_*ss(0,.08,k)*(1-ss(.9,1,k)):0;rays.visible=L>0;if(L){rays.material.opacity=.16*L;rays.material.rotation=now*.35;rays.scale.setScalar(3.4+L*.5);rays.material.color.set(T_===3?'hsl('+((now*70)%360|0)+',90%,65%)':TC[T_][0])}
 show.forEach((l,i)=>{l.intensity=L*26;if(L)l.color.set(T_===1?'#ffd27a':'hsl('+(((now*(T_===3?110:45))+i*150)%360|0)+',95%,62%)')});
 if(flash>0){flash=Math.max(0,flash-dt*1.6);flare.visible=true;flare.position.copy(c);flare.scale.setScalar(1+flash*3.4);flare.material.opacity=flash}else flare.material.opacity=1;
 // finished line moves up
 done.forEach((d,i)=>{const tx=.55-(done.length-1-i+(p===7?1:0))*.82-(p===7?0:0);d.position.x=lerp(d.position.x,tx,1-Math.exp(-dt*3.2));d.position.y=1.64});
 while(done.length>6)done.shift().kill();
 // rack refill
 rack.forEach((r,i)=>{if(!r&&(p>0||S.t>3)){const n=makeCan(i);n.rotation.y=PI;n.position.set(slotX(i),2.6,-5);rack[i]=n}else if(r&&r.position.z<-4.2)r.position.z=Math.min(-4.2,r.position.z+dt*.5)});
 truck.position.x=lerp(truck.position.x,P1.g.position.x,1-Math.exp(-dt*14));P1.rod.scale.y=Math.max(.1,4.6-P1.g.position.y);P1.rod.position.y=P1.rod.scale.y/2;
 P2.g.position.lerp(p2,p===2||p===4?(S.t<.15?.3:1):1-Math.exp(-dt*5));P2.rod.scale.y=Math.max(.1,5.28-P2.g.position.y);P2.rod.position.y=P2.rod.scale.y/2;bridge.position.x=P2.g.position.x;
 // laser head
 const hy=p===3?2.1:2.95;head.position.y=lerp(head.position.y||2.95,hy,1-Math.exp(-dt*5));head.position.z=.2;head.position.x=lerp(head.position.x,laser?head.lx*.55:0,1-Math.exp(-dt*18));
 beam.visible=!!laser;flare.visible=!!laser||flash>0;spark.intensity=laser?R(5,11):0;if(laser){const y=1.447+r0,bx=head.lx;beam.position.set(bx,y,.3);beam.scale.set(1,head.position.y-y,1);beam.rotation.z=(head.position.x-bx)*-.9;flare.position.set(bx,y+.01,.32);flare.scale.setScalar(R(.28,.5));spark.position.set(bx,y+.25,.5);
  for(let i=0;i<2;i++){const j=sp2();sp_.p.set([bx,y,.32],j*3);sp_.v.set([R(-1.3,1.3),R(.6,2.3),R(0,1.5)],j*3);sp_.l[j]=R(.3,.8)}if(Math.random()<dt*7){const s=smoke[smI++%10];s.l=1;s.position.set(bx,y+.05,.3)}}
 for(let j=0;j<NS;j++)if(sp_.l[j]>0){sp_.l[j]-=dt;sp_.v[j*3+1]-=6*dt;for(let q=0;q<3;q++)sp_.p[j*3+q]+=sp_.v[j*3+q]*dt;if(sp_.l[j]<=0)sp_.p[j*3+1]=-50}sg.attributes.position.needsUpdate=true;
 for(const s of smoke)if(s.l>0){s.l-=dt*.8;s.position.y+=dt*.5;s.scale.setScalar(.2+(1-s.l)*.6);s.material.opacity=Math.max(0,s.l*.35)}else s.material.opacity=0;
 if(lz)lz.gain.setTargetAtTime(laser?.2:0,AC.currentTime,.05);
 belts[0].s=lerp(belts[0].s,beltIn,dt*5);belts[1].s=lerp(belts[1].s,beltOut,dt*5);belts.forEach(b=>b.t.offset.y+=b.s*dt*2.4);
 // arm follows the can
 const ax=c.x-arm.position.x,az=c.z-arm.position.z;arm.rotation.y=lerp(arm.rotation.y,clamp(Math.atan2(ax,az),-2.6,.2),dt*1.2);a1.rotation.x=.25+Math.sin(now*.6)*.1;a2.rotation.x=1.15+Math.sin(now*.8+1)*.16;a3.rotation.x=.7+Math.sin(now*1.1)*.2;
 // camera
 if(p===0){wp.set(-.5+c.x*.12,5.7,4.6);wt.set(lerp(c.x*.6,-1.3,ss(.4,.9,k)),2.75,-3.8)}
 else if(p===1){wp.set(-.3,3.45,c.z+4.2);wt.set(-1.8,1.8,c.z)}
 else if(p===2){wp.set(.3,4.1,5.5);wt.set(-.6,1.95,.2)}
 else if(p===3){const o=ss(0,1,k);wp.set(lerp(-.75,.8,o),lerp(3.5,3.1,o),lerp(4.1,3.5,o));wt.set(0,1.5,.25)}
 else if(p===4){wp.set(-.35,4.0,5.3);wt.set(1.0,1.95,.2)}
 else if(p===5){wp.set(lerp(.3,1.1,k),3.1,c.z+lerp(4.4,3.9,k));wt.set(1.95,1.55,c.z)}
 else if(p===6){wp.set(lerp(1.45,2.2,k),2.4,lerp(8.9,8.5,k));wt.set(1.95,1.5,5)}
 else{wp.set(-.1,3.6,9.9);wt.set(.3,1.45,4.6)}
 const q=1-Math.exp(-dt*(p===6?2.4:2));cp.lerp(wp,q);ct.lerp(wt,1-Math.exp(-dt*2.8));cam.position.copy(cp);cam.position.x+=Math.sin(now*.9)*.014+Math.sin(now*2.3)*.005;cam.position.y+=Math.sin(now*1.2+1)*.012;cam.lookAt(ct);
 if(k>=1){if(p===7){done.push(can);can=null;S.p=-1;once={}}else{S.p++;S.t=0}}
}
const sp_=sp,sp2=()=>sp.i=(sp.i+1)%NS;

/* ---------- lens: contact shadow, depth of field, bloom, film grain ---------- */
const HF=T.HalfFloatType,rt=(o={})=>new T.WebGLRenderTarget(4,4,{type:HF,depthBuffer:false,...o});
const R0=rt({samples:4,depthBuffer:true,depthTexture:new T.DepthTexture(4,4,T.UnsignedIntType)}),RA=rt({type:T.UnsignedByteType}),R1=rt(),R2=rt(),R3=rt(),R4=rt();
const qs=new T.Scene(),qc=new T.OrthographicCamera(-1,1,1,-1,0,1),qm=new T.Mesh(new T.PlaneGeometry(2,2));qm.frustumCulled=false;qs.add(qm);
const fx=(u,f,tm=false)=>new T.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,toneMapped:tm,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 v;'+f});
const U=v=>({value:v}),LZ='uniform sampler2D tD;uniform vec2 nf;float lz(vec2 p){float d=texture2D(tD,p).x*2.-1.;return 2.*nf.x*nf.y/(nf.y+nf.x-d*(nf.y-nf.x));}';
const nf=new T.Vector2(.1,60),fAO=fx({tD:U(R0.depthTexture),nf:U(nf),pr:U(new T.Vector2()),px:U(new T.Vector2())},LZ+`uniform vec2 pr,px;
 vec3 vp(vec2 p){float z=lz(p);return vec3((p*2.-1.)*pr*z,-z);}
 void main(){vec3 P=vp(v);if(P.z<-22.){gl_FragColor=vec4(1.);return;}vec3 a=vp(v+vec2(px.x,0.))-P,b=P-vp(v-vec2(px.x,0.)),c=vp(v+vec2(0.,px.y))-P,d=P-vp(v-vec2(0.,px.y));
 vec3 N=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));vec2 I=floor(gl_FragCoord.xy);float n=fract(52.9829189*fract(dot(I,vec2(.06711056,.00583715))));float o=0.;
 for(int i=0;i<12;i++){float t=(float(i)+n)/12.,g=float(i)*2.39996+n*6.2832;vec2 s=vec2(cos(g),sin(g))*sqrt(t)*.34/(-P.z)/pr*.5;vec3 D=vp(v+s)-P;float l=length(D);o+=max(0.,dot(N,D)/(l+.001)-.12)*smoothstep(.55,.0,l);}
 gl_FragColor=vec4(vec3(clamp(1.-o/12.*3.1,0.,1.)),1.);}`);
const fD=fx({t:U(null),px:U(new T.Vector2()),th:U(0)},'uniform sampler2D t;uniform vec2 px;uniform float th;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i%2,i/2)*2.-1.;c+=min(texture2D(t,v+o*px).rgb,vec3(12.));}c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*(th>0.?smoothstep(th,th*2.2,l):1.),1.);}');
const fB=fx({t:U(null),d:U(new T.Vector2())},'uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,v).rgb*.227;c+=(texture2D(t,v+d*1.385).rgb+texture2D(t,v-d*1.385).rgb)*.316;c+=(texture2D(t,v+d*3.23).rgb+texture2D(t,v-d*3.23).rgb)*.0703;gl_FragColor=vec4(c,1.);}');
const fF=fx({t:U(R0.texture),b:U(R1.texture),g:U(R3.texture),ao:U(RA.texture),tD:U(R0.depthTexture),nf:U(nf),ap:U(new T.Vector2()),fo:U(5),T:U(0)},LZ+`uniform sampler2D t,b,g,ao;uniform vec2 ap;uniform float fo,T;
 void main(){float z=lz(v),k=0.;for(int x=-1;x<=2;x++)for(int y=-1;y<=2;y++)k+=texture2D(ao,v+(vec2(x,y)-.5)*ap).r;k/=16.;float c=smoothstep(.1,.62,abs(z-fo)/max(z,fo)*1.5);
 vec3 s=mix(texture2D(t,v).rgb,texture2D(b,v).rgb,c*.94);s*=mix(1.,k*k,.92);s+=texture2D(g,v).rgb*.3;vec2 q=v-.5;s*=1.-dot(q,q)*.55;
 gl_FragColor=vec4(s,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 float n=fract(sin(dot(gl_FragCoord.xy+T*61.,vec2(12.9898,78.233)))*43758.5453);gl_FragColor.rgb+=(n-.5)*.022;}`,true);
let fxOn=!Q.has('nofx'),aoOn=1,focus=5;
function sizeFx(){const w=Math.round(innerWidth*dpr),h=Math.round(innerHeight*dpr),S=(r,k)=>r.setSize(Math.max(2,w/k|0),Math.max(2,h/k|0));S(R0,1);S(RA,2);S(R1,4);S(R2,4);S(R3,10);S(R4,10)}
addEventListener('resize',sizeFx);sizeFx();
function pass(m,to){qm.material=m;rd.setRenderTarget(to);rd.render(qs,qc)}
const fp=new T.Vector3();
function draw(now){if(!fxOn){rd.setRenderTarget(null);rd.render(sc,cam);return}
 if(can){fp.copy(can.position).applyMatrix4(cam.matrixWorldInverse);focus=lerp(focus,Math.max(1.5,-fp.z-.25),.12)}
 rd.setRenderTarget(R0);rd.render(sc,cam);rd.shadowMap.autoUpdate=false;const ty=Math.tan(cam.fov*PI/360);
 if(aoOn){fAO.uniforms.pr.value.set(ty*cam.aspect,ty);fAO.uniforms.px.value.set(1/R0.width,1/R0.height);pass(fAO,RA)}
 const blur=(a,b,k)=>{fB.uniforms.t.value=a.texture;fB.uniforms.d.value.set(k/a.width,0);pass(fB,b);fB.uniforms.t.value=b.texture;fB.uniforms.d.value.set(0,k/a.height);pass(fB,a)};
 fD.uniforms.t.value=R0.texture;fD.uniforms.px.value.set(1/R0.width,1/R0.height);fD.uniforms.th.value=0;pass(fD,R1);
 fD.uniforms.t.value=R1.texture;fD.uniforms.px.value.set(1/R1.width,1/R1.height);fD.uniforms.th.value=1.35;pass(fD,R3);blur(R3,R4,1);blur(R3,R4,1.6);blur(R1,R2,.9);
 fF.uniforms.ap.value.set(1/RA.width,1/RA.height);fF.uniforms.fo.value=focus;fF.uniforms.T.value=now%7;pass(fF,null);rd.shadowMap.autoUpdate=true}

/* ---------- loop with automatic quality ---------- */
let last=performance.now(),fa=0,fn=0;
function frame(t){if(window.__stop)return;requestAnimationFrame(frame);const raw=(t-last)/1000;last=t;step(Math.min(raw,.05),t/1000);draw(t/1000);
 if(raw<.5){fa+=raw;fn++}if(fa>4){const f=fn/fa;fa=fn=0;if(f<26){if(dpr>1.15){dpr=Math.max(1.1,dpr*.82);size();sizeFx()}else if(fxOn){fxOn=false;rd.setRenderTarget(null)}else if(dpr>.8){dpr=Math.max(.8,dpr*.85);size()}}}}
window.cans.render=()=>{cam.updateMatrixWorld();for(let i=0;i<40;i++)if(can){fp.copy(can.position).applyMatrix4(cam.matrixWorldInverse);focus=lerp(focus,-fp.z-.25,.12)}draw(1)};
requestAnimationFrame(frame);$('load').remove();

/* ---------- start, sound, full screen ---------- */
document.addEventListener('pointerdown',e=>{audio();$('tap').className='off';if(e.target.closest('#panel'))return;if(LIVE&&!document.fullscreenElement)document.documentElement.requestFullscreen?.({navigationUI:'hide'}).catch(()=>{});navigator.wakeLock?.request('screen').catch(()=>{})});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)navigator.wakeLock?.request('screen').catch(()=>{})});

/* ---------- TikTok events ---------- */
// A gift makes a can with the sender's name. Joins, comments and follows get a spoken hello.
// ?chat=1 makes cans for comments too
const CHAT=Q.has('chat'),met=new Map();let gid=0,lastHi=-1e9;
function hello(id,n){const t=performance.now();if(t-lastHi<20000||(met.has(id)&&t-met.get(id)<9e5))return;met.set(id,t);if(met.size>2000)met.clear();lastHi=t;say('hi',n)}
function gift(n,coins,uid){const t=tierOf(coins);order(n,-1,9+t,uid+'|'+(++gid),t);say(['thanks','gold','diamond','legend'][t],n,0,1);toast(t?'<b class="t'+t+'">'+esc([...n].slice(0,18).join(''))+'</b>'+['','Golden can coming up!','Diamond can coming up!','LEGEND can coming up!'][t]:'Thank you, <b>'+esc(n)+'</b> ♥',t)}
if(LIVE){const es=new EventSource('/events');es.onmessage=m=>{let d;try{d=JSON.parse(m.data)}catch(_){return}const n=clean(d.nick)||d.user;
 if(d.type==='chat'){if(CHAT)order(n,-1,3,d.user);hello(d.user,n)}
 else if(d.type==='gift'&&d.gift==='member')hello(d.user,n);
 else if(d.type==='bt'&&d.k==='follow')say('follow',n);
 else if(d.type==='bt'&&d.k==='gift'){gift(n,d.coins,d.user)}
 else if(d.type==='status')$('st').className=d.state==='connected'?'ok':''}}
else $('st').style.display='none';
if(Q.get('list')==='0')$('pl').hidden=true;
if(TEST){$('panel').hidden=false;document.querySelectorAll('#tiers button').forEach(b=>b.onclick=()=>{const n=$('nm').value.trim();if(!n)return;$('nm').blur();gift(n,+b.dataset.c,n)});$('hide').onclick=()=>$('panel').hidden=true}
