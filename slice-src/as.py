import numpy as np,cv2,subprocess,os
fl=open('n/flames.txt').read().strip().rstrip(',')
def tm(f,w,h,o,al,e,nl=0):
    subprocess.run(['python3','tm.py',f,str(w),str(h),o,str(al),str(e)]+([str(nl)] if nl else []),check=True)
if os.path.exists('n/a.raw'): tm('n/a.raw',1080,2400,'n/a.png',0,.78,6)
a=cv2.imread('n/a.png').astype(np.float32)
y,x=np.mgrid[0:2400,0:1080].astype(np.float32)
v=1-.62*np.clip(((x-540)/760)**2+((y-1230)/1500)**2,0,1);v*=np.where(y<640,np.clip(.30+.70*(y/640),0,1),1)
v*=np.where((y>1640),1-.28*np.clip((y-1640)/160,0,1),1)
cv2.imwrite('site/slice3_bg.jpg',(a*v[...,None]).clip(0,255).astype(np.uint8),[cv2.IMWRITE_JPEG_QUALITY,87])
for k in (1,2):
    tm(f'n/k{k}.raw',1080,2400,f'n/k{k}.png',1,.8);i=cv2.imread(f'n/k{k}.png',-1);i[...,:3]=cv2.bilateralFilter(i[...,:3].copy(),5,18,3)
    ys,xs=np.where(i[...,3]>8);x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1;print(k,'anchor',540-x0,1253-y0);cv2.imwrite(f'site/slice3_k{k}.webp',i[y0:y1,x0:x1],[cv2.IMWRITE_WEBP_QUALITY,92])
T=[]
for k in range(11):
    tm(f'n/t{k}.raw',480,480,f'n/t{k}.png',0,.5,4);t=cv2.imread(f'n/t{k}.png')
    if k==3:
        f=t.astype(np.float32);yy,xx=np.mgrid[0:480,0:480].astype(np.float32);d=np.hypot(xx-240,yy-112)
        f+=np.dstack([40*np.exp(-d/60),110*np.exp(-d/70),190*np.exp(-d/80)]);u=(yy-112)/40;w=np.sqrt(np.clip(1-u*u,0,1))*(13+9*u);m=np.clip((w-np.abs(xx-240))/5,0,1)[...,None];f=f*(1-m)+np.array([170,232,255])*m;t=f.clip(0,255).astype(np.uint8)
    T.append(t)
cv2.imwrite('site/slice3_things.jpg',np.hstack(T),[cv2.IMWRITE_JPEG_QUALITY,88]);cv2.imwrite('n/things.png',cv2.resize(np.hstack(T),None,fx=.4,fy=.4))
open('site/slice3.html','w').write(open('slice3.tpl').read().replace('__FLAMES__','['+fl+']'))
