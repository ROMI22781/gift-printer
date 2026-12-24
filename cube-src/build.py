import json,subprocess
s=open('old.html').read()
def cut(a,b):
    i=s.index(a);j=s.index(b,i);return s[i:j]
head=s[:s.index('// ---------- camera: the same')]
def h(a,b):
    global head
    assert head.count(a)==1,a;head=head.replace(a,b)
h('<canvas id="c" width="1080" height="2400" role="img" aria-label="Two hands solving a puzzle cube made from a picture"></canvas>','<canvas id="g" width="1080" height="2400" role="img" aria-label="Two hands solving a puzzle cube made from a picture"></canvas><canvas id="c" width="1080" height="2400"></canvas>')
h('#c{position','#g,#c{position');h('<script>\n{','<script src="cube_hand.js"></script>\n<script>\n{')
cubefn=cut('// each small cube: home place','function draw3(');pics=cut('// ---------- pictures','// ---------- who is next')
nxt=cut('// ---------- who is next','// ---------- particles');part=cut('// ---------- particles','// ---------- 2D helpers');two=cut('// ---------- 2D helpers','// ---------- hands: right hand');tail=s[s.index('function frame(now)'):]
i=nxt.index('const STAND=');j=nxt.index('const tierOf')
nxt=nxt[:i]+"const PSZ=.56,ROWS=[5,4,3],SLOTS=[],stands=[null,null,null,null];let standN=0;ROWS.forEach((n,r)=>{for(let i=0;i<n;i++)SLOTS.push([(i-(n-1)/2)*PSZ*1.025,.02+PSZ*(r+.5),-8.15]);const e=SLOTS.splice(-n);SLOTS.push(...e.sort((a,b)=>Math.abs(a[0])-Math.abs(b[0])))});\n"+nxt[j:]
out=head+"const PI=Math.PI;\n"+open('eng.js').read()+"const P="+open('poses.json').read()+";\n"+open('gfx.js').read()+cubefn+pics+nxt+part+two+open('main.js').read()+tail
def q(a,b):
    global out
    assert out.count(a)==1,(out.count(a),a);out=out.replace(a,b)
q("cv.style.width=W*s+'px';cv.style.height=H*s+'px'","for(const e of[cv,GC]){e.style.width=W*s+'px';e.style.height=H*s+'px'}")
q("if(cur&&!fly&&!busy){gl.deleteTexture(cur.tex);cur=null}","if(cur&&cur.ph!=='put'&&!busy){gl.deleteTexture(cur.tex);cur=null;for(const h of HANDS)h.go('pad','pad',.3)}")
q("ph:'ready',b:0,","ph:'ready',b:0,d0:0,done:0,to:null,hd:null,")
i=out.index("window.__s={");j=out.index("</script></body>")
out=out[:i]+"""window.__s={tick,event,get cur(){return cur},queue,start,get pile(){return pile},stands,force(c){dbg=c},HANDS};
if(!gl)$('tap').textContent='This phone cannot draw 3D';else{GC.addEventListener('webglcontextlost',()=>setTimeout(()=>location.reload(),500));
Promise.all([load('cube_bg.jpg'),document.fonts.load('40px AB')]).then(a=>{glInit();TX.env=texOf(a[0]);ready=true;if(!window.__MAN)requestAnimationFrame(frame)}).catch(e=>{console.error(e);$('tap').textContent='Loading failed, please reload'})}
}
"""+out[j:]
open('cube.html','w').write(out);open('site/index.html','w').write(out)
