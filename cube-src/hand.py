# Builds the skinned right hand: a smooth shape is defined by distance, turned into a mesh and given bones.
# Rest pose: palm down (-y), fingers toward -z, thumb toward -x, wrist at the origin. Unit: one cube side.
import numpy as np, json, base64
from skimage import measure
D=np.float32
def nrm(v): v=np.asarray(v,float); return v/np.linalg.norm(v)
S=.90
MCP=np.array([[-.42,.05,-1.42],[-.12,.09,-1.50],[.17,.06,-1.43],[.42,-.02,-1.27]])
LEN=np.array([[.70,.43,.30],[.78,.49,.32],[.72,.46,.31],[.55,.34,.27]])
R=np.array([.158,.163,.153,.132]); FAN=np.radians([-7,-1,5,13]); FL=np.radians([8,10,8])
J=[];N=[]
for i in range(4):
    p=MCP[i].copy();js=[p.copy()];a=0
    side=np.array([np.sin(FAN[i]),0,-np.cos(FAN[i])])
    for k in range(3):
        a+=FL[k];d=side*np.cos(a)+np.array([0,-np.sin(a),0]);p=p+d*LEN[i][k];js.append(p.copy())
    J.append(js);N.append([0,1,0])
td=nrm([-.66,-.20,-.72]);td2=nrm([-.50,-.17,-.85]);td3=nrm([-.40,-.17,-.90])
c=np.array([-.27,-.10,-.38]);T=[c,c+td*.66,c+td*.66+td2*.50,c+td*.66+td2*.50+td3*.36]
J.append(T);N.append(nrm([-.62,.74,.25]))
J=np.array(J)*S;R=np.append(R,.176)*S;N=np.array(N,float);MC=MCP*S
def smin(a,b,k):
    h=np.clip(.5+.5*(b-a)/k,0,1);return b*(1-h)+a*h-k*h*(1-h)
def cap(p,a,b,r1,r2):
    ba=b-a;pa=p-a;t=np.clip(pa@ba/(ba@ba),0,1);return np.linalg.norm(pa-t[:,None]*ba,axis=1)-(r1+(r2-r1)*t)
def ell(p,c,r,fw=None):
    q=(p-c)/r;l=np.linalg.norm(q,axis=1);g=np.linalg.norm(q/r,axis=1);return l*(l-1)/np.maximum(g,1e-6)
def hsh(i):
    n=(i[:,0]*374761393+i[:,1]*668265263+i[:,2]*1274126177)&0xffffffff;n=((n^(n>>13))*1274126177)&0xffffffff;return ((n^(n>>16))&0xffffff)/16777216.
def noise(p):
    i=np.floor(p).astype(np.int64);f=p-i;f=f*f*(3-2*f);o=0
    for x in(0,1):
        for y in(0,1):
            for z in(0,1):o=o+hsh(i+[x,y,z])*np.where(x,f[:,0],1-f[:,0])*np.where(y,f[:,1],1-f[:,1])*np.where(z,f[:,2],1-f[:,2])
    return o
def finger(p,j,r,n,thumb):
    d=None
    for i in range(3):
        a=r*(1-.07*i);b=r*(1-.07*(i+1))
        if i==2:b=r*.78
        if thumb and i==0:a=r*1.25
        q=cap(p,j[i],j[i+1],a,b);d=q if d is None else smin(d,q,.035)
    ax=nrm(j[3]-j[2]);nn=nrm(n-ax*(n@ax))
    # soft pad on the inner side of the last segment, and flesh between the joints
    d=smin(d,np.linalg.norm(p-(j[3]-ax*r*.55-nn*r*.20),axis=1)-r*.80,.07)
    for i in range(0 if not thumb else 1,2):
        m=(j[i]+j[i+1])/2;d=smin(d,np.linalg.norm(p-(m-nn*r*.30),axis=1)-r*.80,.10)
    for i in(1,2):
        x=nrm(j[i+1]-j[i-1]);q=p-j[i];al=q@x;l=np.linalg.norm(q,axis=1);near=l<r*2.2
        side=q@nrm(n-x*(n@x))
        d=d-near*r*.050*np.exp(-al**2/(r*r*.32))
        cr=0
        for k in(-1.1,0,1.1):
            u=al-k*r*.26+.02*np.sin((q@np.cross(x,nn))*9+k);cr=cr+np.exp(-u*u/(r*r*.0050))*(1 if k==0 else .7)
        d=d+near*r*.036*cr*np.clip((side/r-.1)/.6,0,1)
        u=al;d=d+near*r*.045*np.exp(-u*u/(r*r*.006))*np.clip((-side/r-.1)/.6,0,1) # fold on the inside
    s=np.cross(ax,nn);q=p-(j[3]-ax*r*.02+nn*r*.40)
    a,b,c3=(q@s)/(r*.61),(q@nn)/(r*.475),(q@ax)/(r*.84)
    k0=np.cbrt(np.abs(a)**3+np.abs(b)**3+np.abs(c3)**3);nd=(k0-1)*r*.42
    nail=nd<d;d=np.where(nail,nd,d+np.where(np.abs(nd)<.022,.004*(1-np.abs(nd)/.022),0))
    return d,nail,(q@ax)/(r*.84)
def hand(p):
    w=np.zeros(3);q=p*np.array([1,1.32,1]);arm=cap(q,np.array([0,0,.05]),np.array([0,0,1.35]),.335*S,.40*S)/1.15
    pl=arm
    for i in range(4):
        m=MC[i];pl=smin(pl,cap(p,m*np.array([.55,.5,.10]),m,.235*S,R[i]*1.15),.13)
        for f in(.55,.8):pl=smin(pl,np.linalg.norm(p-(m*np.array([.9,1,f])-[0,.07*S,0]),axis=1)-.20*S,.12)
    pl=smin(pl,ell(p,np.array([-.34,-.17,-.62])*S,np.array([.25,.21,.40])*S),.12)   # thumb mound
    pl=smin(pl,ell(p,np.array([.36,-.14,-.62])*S,np.array([.17,.19,.46])*S),.12)    # little finger mound
    pl=smin(pl,cap(p,J[4][0],J[4][1],.235*S,.195*S),.12)
    pl=smin(pl,cap(p,J[4][0]*.45+J[4][1]*.55,MC[0]*.8+J[4][0]*.2,.125*S,.17*S),.16)   # web
    for i in range(4):
        q=p-(MC[i]+[0,R[i]*.62,0]);l=(q*[1,1,.75]);l=(l*l).sum(1);pl=pl-.034*S*np.exp(-l*48)
        # tendons on the back of the hand
        a=MC[i]*np.array([.35,.5,.25]);b=MC[i];ba=b-a;t=np.clip((p-a)@ba/(ba@ba),0,1);e=(p-a-t[:,None]*ba)[:,0];pl=pl-.013*S*np.exp(-(e/.05)**2)*(p[:,1]>0)*np.sin(np.pi*np.clip(t*.9+.1,0,1))
    v=np.abs(p[:,0]-.10*np.sin(p[:,2]*5+.4)-.07);pl=pl-.011*np.exp(-(v/.032)**2)*(p[:,1]>.05)*(p[:,2]>-1.15*S)*(p[:,2]<.5)
    for z0 in(-.02,.07):
        pl=pl+.012*np.exp(-((p[:,2]-z0-.05*p[:,0]**2)/.018)**2)*(p[:,1]<-.05)            # wrist folds
    for a,b in(((-.42,-1.12),(.42,-1.02)),((-.40,-.98),(.26,-.62)),((-.30,-1.0),(-.04,-.22))):       # palm lines
        a=np.array(a)*S;b=np.array(b)*S;ba=b-a;pp=p[:,[0,2]]-a;t=np.clip(pp@ba/(ba@ba),0,1);l=np.linalg.norm(pp-t[:,None]*ba-(np.sin(np.pi*t)*.07)[:,None]*nrm([-ba[1],ba[0]]),axis=1);pl=pl+.013*np.exp(-(l/.019)**2)*(p[:,1]<-.1)
    d=pl;nail=np.zeros(len(p),bool);na=np.zeros(len(p))
    for i in range(5):
        f,n,al=finger(p,J[i],R[i],N[i],i==4);t=n&(f<d);nail=np.where(t,True,nail&~(f<d));na=np.where(t,al,na);d=np.where(t,f,smin(d,f,.055))
    return np.maximum(d,p[:,2]-1.2),nail,na
h=.026
lo=np.array([-1.35,-.62,-3.0]);hi=np.array([.80,.45,1.25]);n=((hi-lo)/h).astype(int)
G=np.stack(np.meshgrid(*[lo[k]+np.arange(n[k])*h for k in range(3)],indexing='ij'),-1).reshape(-1,3)
F=np.concatenate([hand(G[i:i+200000])[0] for i in range(0,len(G),200000)]).reshape(n)
V,I,_,_=measure.marching_cubes(F,0,spacing=(h,)*3);V=V+lo
def grad(p,e=.004):
    return np.stack([hand(p+np.eye(3)[k]*e)[0]-hand(p-np.eye(3)[k]*e)[0] for k in range(3)],1)/(2*e)
for it in range(4): # even out the triangles, then pull the points back onto the shape
    A=np.zeros_like(V);c=np.zeros(len(V))
    for a,b in((0,1),(1,2),(2,0)):
        np.add.at(A,I[:,a],V[I[:,b]]);np.add.at(A,I[:,b],V[I[:,a]]);np.add.at(c,I[:,a],1);np.add.at(c,I[:,b],1)
    V=V*.55+.45*A/c[:,None]
    for _ in range(2):
        g=grad(V);d=hand(V)[0];l2=(g*g).sum(1);V=V-g*(np.clip(d/np.maximum(l2,.3),-.02,.02))[:,None]
# merge tiny triangles left by the grid
g=grad(V,.006);g2=grad(V,.022);k=np.clip(1-np.min([np.linalg.norm(V-J[f][3]-N[f]*R[f]*.4,axis=1)/R[f] for f in range(5)],0)/1.7,0,1)[:,None];k=np.minimum(1,k*3);g=g*(1-k)+g2*k;NV=g/np.linalg.norm(g,axis=1,keepdims=True)
fn=np.cross(V[I[:,1]]-V[I[:,0]],V[I[:,2]]-V[I[:,0]])
if (fn*NV[I[:,0]]).sum()<0:I=I[:,::-1]
_,nail,na=hand(V-NV*.002)
# light that reaches each point (ambient)
rng=np.random.default_rng(2);ao=np.zeros(len(V))
for s in(.05,.10,.18,.28):
    dd=0
    for k in range(6):
        r=rng.normal(size=(len(V),3));r/=np.linalg.norm(r,axis=1,keepdims=True);r=NV+r*.8;r/=np.linalg.norm(r,axis=1,keepdims=True);dd=dd+np.clip(hand(V+r*s)[0]/s,0,1)
    ao+=dd/6/4
ao=np.clip((ao-.25)/.6,0,1)
# bones: 0 palm, 1..15 five fingers of three, 16 forearm
seg=[(1+f*3+k,J[f][k],J[f][k+1]) for f in range(5) for k in range(3)]
dist=np.stack([cap(V,a,b,R[(i-1)//3],R[(i-1)//3]) for i,a,b in seg],1);own=dist.reshape(-1,5,3)
palm=np.minimum.reduce([cap(V,np.array([0,0,0.]),MC[i],.2,.2) for i in range(4)])
fid=own.min(2).argmin(1)
W=np.zeros((len(V),17))
sm=lambda x:np.clip(x,0,1)**2*(3-2*np.clip(x,0,1))
for f in range(5):
    m=np.where(fid==f)[0];p=V[m];j=J[f];r=R[f]
    def al(k,w0,w1):
        a=nrm(j[k+1]-j[k]);b=nrm(j[k]-j[k-1]) if k else a;x=nrm(a+b);return sm(((p-j[k])@x+w0)/(w0+w1))
    t0=al(0,r*(1.0 if f<4 else 1.7),r*(1.3 if f<4 else 1.4));t1=al(1,r*.62,r*.62);t2=al(2,r*.55,r*.55)
    if f==4: t0=t0*sm((.10-(palm[m]-own[m,4].min(1))*-1+.10)/.28)
    W[m,0]=1-t0;W[m,1+f*3]=t0*(1-t1);W[m,2+f*3]=t0*t1*(1-t2);W[m,3+f*3]=t0*t1*t2
wr=sm((V[:,2]+.10)/.36);W*= (1-wr)[:,None];W[:,16]+=wr
for _ in range(11): # soften the weights a little over the surface
    A=np.zeros_like(W);c=np.zeros(len(V))
    for a,b in((0,1),(1,2),(2,0)):
        np.add.at(A,I[:,a],W[I[:,b]]);np.add.at(A,I[:,b],W[I[:,a]]);np.add.at(c,I[:,a],1);np.add.at(c,I[:,b],1)
    W=np.where(nail[:,None],W,W*.5+.5*A/c[:,None])
o=np.argsort(-W,1)[:,:4];w=np.take_along_axis(W,o,1);w/=w.sum(1,keepdims=True)
q=lambda a,s,t:np.round(np.clip(a*s,-s,s)).astype(t)
mat=np.where(nail,np.clip((na+1)/2*200+55,55,255),0)
red=np.zeros(len(V))
for f in range(5):
    for k,s in((1,.5),(2,.55),(3,1)):red=np.maximum(red,s*np.exp(-((V-J[f][k])**2).sum(1)*(38 if k<3 else 26)))
for i in range(4):red=np.maximum(red,.7*np.exp(-((V-MC[i]-[0,.12,0])**2).sum(1)*34))
red=np.maximum(red,.45*(NV[:,1]<-.3)*(V[:,2]<0))
ATT=np.concatenate([np.round(V/3.2*32767).astype('<i2').view(np.uint8).reshape(-1,6),q(NV,127,np.int8).view(np.uint8),(ao*255).astype(np.uint8)[:,None],mat.astype(np.uint8)[:,None],(red*255).astype(np.uint8)[:,None],o.astype(np.uint8),np.round(w*255).astype(np.uint8)],1)
print(len(V),len(I),ATT.shape,int(nail.sum()))
b=lambda a:base64.b64encode(a.tobytes()).decode()
open('site/cube_hand.js','w').write('// The skinned hand, made by cube-src/hand.py\nwindow.HAND='+json.dumps({'n':len(V),'stride':ATT.shape[1],'J':np.round(J,4).tolist(),'R':np.round(R,4).tolist(),'N':np.round(N,4).tolist()})+';HAND.v="'+b(ATT)+'";HAND.i="'+b(I.astype('<u2'))+'";\n')
