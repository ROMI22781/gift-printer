# Blurred night arena behind the table: beams, screens, crowd lights. Covers 180 degrees wide, 90 high.
import numpy as np,cv2
rng=np.random.default_rng(5);W,H=2048,1024
y,x=np.mgrid[0:H,0:W].astype(np.float32);u=x/W;v=y/H
c=np.zeros((H,W,3),np.float32) # linear RGB
top=np.array([.010,.030,.055]);mid=np.array([.018,.050,.085]);bot=np.array([.030,.018,.020])
a=np.clip(v/.5,0,1)[...,None];b=np.clip((v-.5)/.12,0,1)[...,None];c+=(top*(1-a)+mid*a)*(1-b)+bot*b
def glow(cx,cy,sx,sy,col,p=1):
    global c;c+=(np.exp(-(((u-cx)/sx)**2+((v-cy)/sy)**2)**p)[...,None]*np.array(col)).astype(np.float32)
glow(.5,.45,.20,.14,(.03,.10,.15));glow(.33,.40,.09,.12,(.01,.12,.17));glow(.68,.42,.09,.13,(.16,.03,.22));glow(.5,.56,.35,.035,(.24,.10,.035))
# beams from the roof
L=np.zeros((H,W,3),np.float32)
for i in range(15):
    x0=rng.uniform(.18,.82);x1=x0+rng.uniform(-.13,.13);w=rng.uniform(4,16);col=np.array([(.1,.6,.9),(.6,.18,.85),(1,.62,.3),(.2,.8,.8)][i%4])*rng.uniform(.10,.24)
    t=np.clip((v-.10)/.42,0,1);cx=(x0+(x1-x0)*t)*W;ww=w*(1+5*t);L+=(np.exp(-((x-cx)/ww)**2)*(1-t)**1.2*(v>.10))[...,None]*col
c+=cv2.GaussianBlur(L,(0,0),5)
# big screens, out of focus
S=np.zeros((H,W,3),np.float32)
for x0,y0,w,h,col in((560,372,170,92,(.05,.42,.55)),(1290,366,180,96,(.45,.10,.55)),(800,340,120,64,(.35,.20,.06)),(1120,342,120,64,(.06,.22,.40))):
    cv2.rectangle(S,(x0,y0),(x0+w,y0+h),tuple(map(float,col)),-1)
    for k in range(9):
        q=(int(rng.integers(x0,x0+w)),int(rng.integers(y0,y0+h)));cv2.circle(S,q,int(rng.integers(8,26)),tuple(float(z*rng.uniform(.3,1.9)) for z in col),-1)
c+=cv2.GaussianBlur(S,(0,0),13)*.62
# lights as soft discs with a brighter rim
B=np.zeros((H,W,3),np.float32);pal=[(1,.50,.16),(1,.62,.28),(1,.34,.10),(.10,.75,.85),(.75,.18,.85),(1,.78,.5)]
def disc(cx,cy,r,col,k):
    x0,x1,y0,y1=int(cx-r-3),int(cx+r+4),int(cy-r-3),int(cy+r+4)
    if x0<0 or y0<0 or x1>W or y1>H:return
    d=np.hypot(x[y0:y1,x0:x1]-cx,y[y0:y1,x0:x1]-cy);m=np.clip((r-d)/1.6,0,1)*(.62+.55*np.clip(d/r,0,1)**5);B[y0:y1,x0:x1]+=m[...,None]*np.array(col)*k
for i in range(150):disc(rng.uniform(100,W-100),rng.normal(560,18),rng.uniform(5,13),pal[rng.integers(0,3) if rng.random()<.7 else rng.integers(0,6)],rng.uniform(.12,.6))
for i in range(64):disc(rng.uniform(250,W-250),rng.uniform(300,560),rng.uniform(7,20),pal[rng.integers(0,6)],rng.uniform(.06,.32))
for i in range(22):disc(W*(.2+.6*i/21)+rng.uniform(-5,5),232+26*np.sin(i*.9),rng.uniform(9,13),pal[i%2],rng.uniform(.35,.7))
c+=cv2.GaussianBlur(B,(0,0),1.1)+cv2.GaussianBlur(B,(0,0),26)*.35
c*=(1-.55*np.clip(np.abs(u-.5)/.5,0,1)**2)[...,None]
c=c/(1+c*.45);o=(np.clip(c,0,1)**(1/2.2)*255+rng.uniform(-.8,.8,(H,W,1))).clip(0,255).astype(np.uint8)
cv2.imwrite('site/cube_bg.jpg',o[...,::-1],[cv2.IMWRITE_JPEG_QUALITY,90])
cv2.imwrite('n/bgv.jpg',cv2.resize(o[...,::-1],(1000,500)))
