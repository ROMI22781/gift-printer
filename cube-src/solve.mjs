// Works out the hand poses once and writes them down: node solve.mjs
import fs from 'fs';globalThis.window=globalThis;new Function(fs.readFileSync('site/cube_hand.js','utf8'))();
const src='const HAND=window.HAND,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,lerp=(a,b,t)=>a+(b-a)*t;'+fs.readFileSync('eng.js','utf8')+fs.readFileSync('poses.js','utf8')+';return P';
const P=new Function(src)();for(const k in P)console.log(k,'err',P[k].E?.toFixed(3),P[k].w.p.map(z=>z.toFixed(2)).join(' '),P[k].a.map(z=>z.toFixed(1)).join(' '));
const r=z=>+z.toFixed(4);fs.writeFileSync('poses.json',JSON.stringify(Object.fromEntries(Object.entries(P).map(([k,v])=>[k,{w:{p:v.w.p.map(r),q:v.w.q.map(r),s:1},a:v.a.map(r)}]))));
