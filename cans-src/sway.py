import cv2,numpy as np,subprocess
im=cv2.imread('/mnt/user-data/uploads/6e1497bc-image.png')[:,:,:3]
H,W=im.shape[:2]; y0,ch=30,840; OW,OH=640,572; N=240; FPS=24
gx,gy=np.meshgrid(np.linspace(0,W-1,OW,dtype=np.float32),np.linspace(y0,y0+ch-1,OH,dtype=np.float32))
cx,cy=500.,470.           # head centre
def S(a,b,x):
    x=np.clip((x-a)/(b-a),0,1);return x*x*(3-2*x)
r=np.sqrt(((gx-cx)/330)**2+((gy-cy)/470)**2)
head=1-S(.78,1.28,r)                      # whole head with hair
head*=1-S(760,940,gy)*.85                 # neck is held by the shoulders
face=np.sqrt(np.clip(1-((gx-485)/230)**2-((gy-500)/300)**2,0,1))   # dome: centre moves more, reads as a turn
hair=head*(1-np.clip(face*1.6,0,1))
body=S(720,900,gy)
p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{OW}x{OH}','-r',str(FPS),'-i','-','-an','-c:v','libx264','-crf','21','-preset','slow','-pix_fmt','yuv420p','-movflags','+faststart','cans_host.mp4'],stdin=subprocess.PIPE)
s=lambda k,t,ph=0:np.sin(2*np.pi*(k*t+ph))
for i in range(N):
    t=i/N
    turn=.62*s(1,t)+.38*s(3,t,.15); nod=.6*s(2,t,.1)+.4*s(1,t,.55); roll=np.deg2rad(1.5*s(1,t,.2)+.6*s(2,t,.4)); br=s(3,t)
    lag=.62*s(1,t-.035)+.38*s(3,t-.035,.15)
    # inverse map: where each output pixel comes from
    px,py=gx-cx,gy-880                     # roll around the neck
    dx=head*(px*(np.cos(roll)-1)+py*np.sin(roll))+head*turn*-7+face*turn*-9+hair*(lag-turn)*-16*S(300,700,gy)
    dy=head*(-px*np.sin(roll)+py*(np.cos(roll)-1))+head*nod*-4+face*nod*-5+body*br*3.2+head*br*1.4
    p.stdin.write(cv2.remap(im,gx+dx.astype(np.float32),gy+dy.astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).tobytes())
p.stdin.close();p.wait()
