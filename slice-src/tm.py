import sys,numpy as np,cv2
i,w,h,o,al=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4],int(sys.argv[5])
a=np.fromfile(i,np.float32).reshape(h,w,4);A=a[...,3:4].clip(0,1);c=a[...,:3]/np.maximum(A,1e-3)*float(sys.argv[6])
c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=(c.clip(0,1)**(1/2.2)*255).astype(np.uint8)[...,::-1]
if len(sys.argv)>7:c=cv2.fastNlMeansDenoisingColored(c.copy(),None,float(sys.argv[7]),float(sys.argv[7])*1.6,5,15)
if al:c=np.dstack([c,(A*255).astype(np.uint8)])
cv2.imwrite(o,c)
