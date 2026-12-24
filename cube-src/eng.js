// ---------- small math kit: matrices are column major, a pose is {p, q, s} ----------
const v3={add:(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul:(a,k)=>[a[0]*k,a[1]*k,a[2]*k],dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],crs:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nrm:a=>{const l=Math.hypot(...a)||1;return[a[0]/l,a[1]/l,a[2]/l]},mix:(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)]};
const mul=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o};
const qax=(a,t)=>{const s=Math.sin(t/2);return[a[0]*s,a[1]*s,a[2]*s,Math.cos(t/2)]},qmul=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]];
const qinv=q=>[-q[0],-q[1],-q[2],q[3]],qrot=(q,v)=>{const t=v3.mul(v3.crs(q,v),2);return v3.add(v3.add(v,v3.mul(t,q[3])),v3.crs(q,t))};
const slerp=(a,b,t)=>{let d=a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[3]*b[3],s=d<0?-1:1;d=Math.min(1,Math.abs(d));const w=Math.acos(d);if(w<1e-3)return s<0?b.map(x=>-x):b;const x=Math.sin((1-t)*w)/Math.sin(w),y=Math.sin(t*w)/Math.sin(w)*s;return[0,1,2,3].map(i=>a[i]*x+b[i]*y)};
const qeul=(x,y,z)=>qmul(qax([0,0,1],z),qmul(qax([0,1,0],y),qax([1,0,0],x)));
const mat=({p,q,s=1})=>{const[x,y,z,w]=q;return new Float32Array([(1-2*(y*y+z*z))*s,2*(x*y+w*z)*s,2*(x*z-w*y)*s,0,2*(x*y-w*z)*s,(1-2*(x*x+z*z))*s,2*(y*z+w*x)*s,0,2*(x*z+w*y)*s,2*(y*z-w*x)*s,(1-2*(x*x+y*y))*s,0,p[0],p[1],p[2],1])};
const on=(A,B)=>({p:v3.add(A.p,v3.mul(qrot(A.q,B.p),A.s||1)),q:qmul(A.q,B.q),s:(A.s||1)*(B.s||1)}); // B lives in A
const blend=(A,B,t)=>({p:v3.mix(A.p,B.p,t),q:slerp(A.q,B.q,t),s:lerp(A.s||1,B.s||1,t)}),flipX=A=>({p:[-A.p[0],A.p[1],A.p[2]],q:[A.q[0],-A.q[1],-A.q[2],A.q[3]],s:A.s});
const tp=(m,v)=>[m[0]*v[0]+m[4]*v[1]+m[8]*v[2]+m[12],m[1]*v[0]+m[5]*v[1]+m[9]*v[2]+m[13],m[2]*v[0]+m[6]*v[1]+m[10]*v[2]+m[14]],td=(m,v)=>[m[0]*v[0]+m[4]*v[1]+m[8]*v[2],m[1]*v[0]+m[5]*v[1]+m[9]*v[2],m[2]*v[0]+m[6]*v[1]+m[10]*v[2]];
// ---------- the hand: joints, bones and poses ----------
// a pose is [w: wrist pose inside its parent, a: 21 angles: 4 fingers x (spread, base, middle, tip), thumb x (bend, spread, roll, middle, tip)]
const HJ=HAND.J,HR=HAND.R,HN=HAND.N,AX=HJ.map((j,f)=>{const d0=v3.nrm(v3.sub(j[1],j[0])),n=HN[f];return{d:d0,n,b:v3.nrm(v3.crs(n,d0))}});AX.forEach(a=>{a.b=v3.mul(a.b,-1);if(v3.dot(v3.crs(a.b,a.d),a.n)>0)a.b=v3.mul(a.b,-1)}); // bending turns the finger toward the palm
const spin=(o,q)=>{const m=mat({p:[0,0,0],q}),r=td(m,o);m[12]=o[0]-r[0];m[13]=o[1]-r[1];m[14]=o[2]-r[2];return m};
function bones(a){const B=[mat({p:[0,0,0],q:[0,0,0,1]})];for(let f=0;f<5;f++){const X=AX[f],j=HJ[f],k=f*4;let q0,p,t;if(f<4){q0=qmul(qax(X.n,a[k]),qax(X.b,a[k+1]));p=a[k+2];t=a[k+3]}else{q0=qmul(qmul(qax(X.n,a[17]),qax(X.b,a[16])),qax(X.d,a[18]));p=a[19];t=a[20]}const m0=spin(j[0],q0),m1=mul(m0,spin(j[1],qax(X.b,p))),m2=mul(m1,spin(j[2],qax(X.b,t)));B.push(m0,m1,m2)}return B}
const REST=[0,.35,.45,.3,0,.4,.5,.3,0,.45,.5,.3,.05,.45,.45,.3,.1,.1,0,.2,.2];
// Finds the angles that put the finger pads where they should be, without the fingers going through the cube
function solve(w,T,o={}){const x=[...w.p,0,0,0,...(o.a||REST)],q0=w.q,x0=[...x],lock=o.lock||[];
 const res=x=>{const W=mat({p:x.slice(0,3),q:qmul(q0,qeul(x[3],x[4],x[5]))}),B=bones(x.slice(6)),r=[];
  for(let f=0;f<5;f++){const M=mul(W,B[3+f*3]),j=HJ[f],a=v3.nrm(v3.sub(j[3],j[2])),n=v3.nrm(v3.sub(HN[f],v3.mul(a,v3.dot(HN[f],a)))),c=T[f];if(c){const pad=tp(M,v3.sub(v3.add(j[3],v3.mul(a,HR[f]*.1)),v3.mul(n,HR[f]*.84))),d=td(M,n);for(let i=0;i<3;i++)r.push((pad[i]-c[i])*7*(c[6]||1),(d[i]+c[3+i])*.8*(c[7]??1))}
   for(let b=0;b<3;b++){const Q=mul(W,B[1+f*3+b]);for(const u of[.25,.65,1]){if(b===2&&u>.8&&c)continue;const p=tp(Q,v3.mix(j[b],j[b+1],u)),R=HR[f]*(1-.06*b);let g;if(o.plane!=null)g=p[1]-o.plane-R*.9;else{const e=p.map(z=>Math.abs(z)-.5);g=Math.hypot(...e.map(z=>Math.max(z,0)))+Math.min(Math.max(...e),0)-R*.97}r.push(Math.min(0,g)*9)}}}
  if(o.plane==null)for(const p0 of[[-.1,-.2,-.7],[.15,-.2,-.9],[-.25,-.15,-1.1],[.1,-.12,-1.2],[-.3,-.25,-.55]]){const p=tp(W,p0),e=p.map(z=>Math.abs(z)-.5);r.push(Math.min(0,Math.hypot(...e.map(z=>Math.max(z,0)))+Math.min(Math.max(...e),0)-.05)*8)}
  for(let i=0;i<27;i++){let k=i<3?.7:i<6?.55:.16;if(i>=6&&i<22&&(i-6)%4===0)k=.5;if(i===24)k=.4;r.push((x[i]-x0[i])*k);if(i>=6&&i<22&&(i-6)%4){const lo=(i-6)%4===1?-.35:-.05;r.push(Math.min(0,x[i]-lo)*4,Math.max(0,x[i]-1.75)*4)}else if(i>=22)r.push(Math.min(0,x[i]+.6)*4,Math.max(0,x[i]-1.0)*4)}return r};
 let L=.01,r=res(x),E=r.reduce((s,z)=>s+z*z,0);const free=x.map((_,i)=>i).filter(i=>!lock.includes(i)),n=free.length;
 for(let it=0;it<70;it++){const J=free.map(i=>{const h=1e-4,y=[...x];y[i]+=h;const q=res(y);return q.map((z,k)=>(z-r[k])/h)}),A=J.map(a=>J.map(b=>a.reduce((s,z,k)=>s+z*b[k],0))),g=J.map(a=>a.reduce((s,z,k)=>s+z*r[k],0));let ok=0;
  for(let tr=0;tr<6;tr++){const M=A.map((a,i)=>[...a.map((z,j)=>i===j?z*(1+L)+1e-6:z),-g[i]]);for(let i=0;i<n;i++){let p=i;for(let k=i+1;k<n;k++)if(Math.abs(M[k][i])>Math.abs(M[p][i]))p=k;[M[i],M[p]]=[M[p],M[i]];for(let k=i+1;k<n;k++){const f=M[k][i]/M[i][i];for(let j=i;j<=n;j++)M[k][j]-=f*M[i][j]}}const s=Array(n);for(let i=n-1;i>=0;i--){let z=M[i][n];for(let j=i+1;j<n;j++)z-=M[i][j]*s[j];s[i]=z/M[i][i]}
   const y=[...x];free.forEach((i,k)=>y[i]+=cl(s[k],-.4,.4));const q=res(y),e=q.reduce((s,z)=>s+z*z,0);if(e<E){ok=E-e>1e-6;E=e;r=q;free.forEach(i=>x[i]=y[i]);L*=.4;break}L*=4}if(!ok)break}
 return{w:{p:x.slice(0,3),q:qmul(q0,qeul(x[3],x[4],x[5])),s:1},a:x.slice(6),E}}
