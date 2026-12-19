import base64,subprocess,sys,glob
E=sys.argv[1]
subprocess.run([E,'main.js','--bundle','--minify','--format=esm','--outfile=b.js','--log-level=warning'],check=True)
b=lambda p:base64.b64encode(open(p,'rb').read()).decode()
an=glob.glob('anton.woff*')[0]; ge=glob.glob('gel.woff*')[0]
js=open('b.js').read().replace('</script','<\\/script')
h='''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>Romi Cola Factory</title><meta name="claude:search" content="A 3D animated cola can factory for a livestream overlay. Cans travel on conveyor belts while a laser engraves a typed name on each one. Type a name, pick a colour and watch the can being made."><style>
@font-face{font-family:Anton;src:url(data:font/woff;base64,%s)}@font-face{font-family:Gelasio;font-style:italic;font-weight:700;src:url(data:font/woff;base64,%s)}
*{box-sizing:border-box;margin:0}html,body{height:100%%;overflow:hidden;background:#0b0e12;color:#fff;font-family:system-ui,Roboto,sans-serif;-webkit-user-select:none;user-select:none}
#c{position:fixed;inset:0;width:100%%;height:100%%;display:block}#v{position:fixed;inset:0;pointer-events:none;background:none}
#tl{position:fixed;left:3.5vw;top:11.5vh;width:52vw;max-width:330px;display:flex;flex-direction:column;gap:7px;align-items:flex-start;pointer-events:none}
.ai{font-size:11px;font-weight:600;background:rgba(235,240,244,.85);color:#15191d;padding:3px 7px;border-radius:4px}
.cta{background:rgba(8,14,19,.72);border-radius:10px;padding:8px 11px;font-size:13px;line-height:1.3}.cta{transition:background .4s}.cta.hot{background:#c4161f}.cta b{overflow-wrap:anywhere;display:block;font-size:17px;line-height:1.15}#dots{display:flex;gap:4px;margin-top:6px}#dots i{width:13px;height:13px;border-radius:50%%;border:1px solid rgba(255,255,255,.55)}
#next{display:flex;flex-wrap:wrap;gap:4px}#next span{background:rgba(8,14,19,.72);border-radius:20px;padding:3px 9px 3px 6px;font-size:12px;display:flex;align-items:center;gap:5px}#next i{width:9px;height:9px;border-radius:50%%;border:1px solid #fff8}
#host{position:fixed;right:3vw;top:11.5vh;width:36vw;max-width:210px;aspect-ratio:1.14;border-radius:8px;overflow:hidden;background:#1b1020;pointer-events:none}#host img{width:100%%;height:100%%;object-fit:cover;display:block;transform-origin:50%% 60%%;animation:br 9s ease-in-out infinite alternate}@keyframes br{0%%{transform:scale(1.03) translate(-.6%%,.4%%)}50%%{transform:scale(1.06) translate(.5%%,-.4%%) rotate(.35deg)}100%%{transform:scale(1.04) translate(.9%%,.5%%) rotate(-.3deg)}}#host em{position:absolute;inset:0;background:radial-gradient(circle at 11%% 29%%,rgba(255,40,40,.5),transparent 34%%);mix-blend-mode:screen;animation:ne 3.2s ease-in-out infinite alternate}@keyframes ne{from{opacity:.25}to{opacity:1}}#host div{position:absolute;left:0;right:0;bottom:0;font-size:11px;padding:3px 7px;background:rgba(0,0,0,.55);display:flex;justify-content:space-between}
#st{position:absolute;right:6px;top:6px;width:8px;height:8px;border-radius:50%%;background:#e0641c}#st.ok{background:#35e06c}
#toast{position:fixed;left:50%%;top:47vh;transform:translate(-50%%,10px);background:rgba(8,14,19,.85);border-radius:24px;padding:9px 18px;font-size:16px;opacity:0;transition:.3s;pointer-events:none;max-width:88vw;text-align:center}#toast.on{opacity:1;transform:translate(-50%%,0)}
#tap{position:fixed;left:50%%;top:60vh;transform:translateX(-50%%);background:#fff;color:#111;border-radius:30px;padding:11px 20px;font-weight:700;font-size:15px;pointer-events:none;white-space:nowrap}#tap.off{display:none}#load{position:fixed;inset:0;display:grid;place-items:center;background:#0b0e12;font-size:15px}
#panel{position:fixed;left:10px;right:10px;bottom:calc(10px + env(safe-area-inset-bottom));max-width:520px;margin:auto;background:rgba(10,16,21,.92);border-radius:14px;padding:11px}#panel .r{display:flex;gap:8px}#panel input{flex:1;min-width:0;font-size:16px;padding:11px;border-radius:9px;border:0;background:#fff;color:#111}#go{font-size:15px;font-weight:700;border:0;border-radius:9px;padding:0 15px;background:#39e6d2;color:#06201d}#hide{border:0;border-radius:9px;width:42px;background:#26323a;color:#fff;font-size:17px}#cols{display:flex;gap:5px;margin-top:9px}#cols button{flex:1;height:34px;border-radius:8px;border:2px solid transparent}#cols .s{border-color:#fff}
[hidden]{display:none!important}</style></head><body><canvas id="c"></canvas><div id="v"></div>
<div id="tl"><span class="ai">AI-generated 3D animation</span><div class="cta" id="cta"><div id="msg"><b>Comment a colour</b>and the laser engraves your name on a can</div><div id="dots"></div></div><div id="next"></div></div>
<div id="host"><img src="cans_host.jpg" alt=""><em></em><div><span>Viki · AI</span><span>cans: <b id="cnt">0</b></span></div><i id="st"></i></div>
<div id="toast"></div><div id="tap">Tap for sound</div>
<div id="panel" hidden><div class="r"><input id="nm" maxlength="30" placeholder="Name" aria-label="Name" value="Kinga"><button id="go">Make can</button><button id="hide" aria-label="Hide panel">✕</button></div><div id="cols"></div></div>
<audio id="mu" src="music.mp3" loop preload="none"></audio><div id="load">Starting the factory…</div>
<script type="module">'''%(b(an),b(ge))+js+'</script></body></html>'
open('index.html','w').write(h);print(len(h))
