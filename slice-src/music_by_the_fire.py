# "By the fire" - an original slow loop in D minor, written for Romi Slice
import numpy as np, wave
from scipy.signal import lfilter, butter, fftconvolve
SR=44100; BPM=80; B=60/BPM; BARS=32; N=int(round(BARS*4*B*SR)); rng=np.random.default_rng(7)
bus={k:np.zeros((N,2)) for k in('piano','guitar','pad','bass','drum','lead','fire')}
f=lambda m:440*2**((m-69)/12)
def put(b,t,x,pan=0.,g=1.):           # everything wraps round, so the end flows into the start
    i=(int(t*SR)+np.arange(len(x)))%N; a=(pan+1)*np.pi/4; np.add.at(bus[b][:,0],i,x*g*np.cos(a)); np.add.at(bus[b][:,1],i,x*g*np.sin(a))
def lp(x,c,o=2): b,a=butter(o,min(c,SR*.45)/(SR/2)); return lfilter(b,a,x,axis=0)
def hp(x,c): b,a=butter(2,c/(SR/2),'high'); return lfilter(b,a,x,axis=0)
def piano(m,d,v):
    t=np.arange(int((d+2.2)*SR))/SR; F=f(m); x=0
    for k in range(1,11):
        fk=F*k*np.sqrt(1+.00038*k*k)
        if fk>9000: break
        x=x+np.sin(2*np.pi*fk*t+k)*(v**(k*.22))/k**1.25*np.exp(-t*(.75+.32*k)*(F/260)**.45)*(1+.25*np.sin(2*np.pi*.7*t+k))
    x*=np.minimum(1,t/.004)*np.where(t>d,np.exp(-(t-d)*3.2),1); x[:1200]+=lp(rng.normal(size=1200),900)*np.exp(-np.arange(1200)/250)*.10*v
    return x*v
def guitar(m,d,v):
    n=int(SR/f(m)); L=int((d+1.6)*SR); ex=lp(rng.uniform(-1,1,n),2600+2200*v); ex-=np.roll(ex,int(n*.17))*.8
    e=np.zeros(L); e[:n]=ex; a=np.zeros(n+2); a[0]=1; a[n]=-.4985; a[n+1]=-.4985   # plucked string
    x=lfilter([1],a,e); t=np.arange(L)/SR; return x*np.where(t>d,np.exp(-(t-d)*5),1)*v
def lead(m,d,v):                       # warm bowed voice
    t=np.arange(int((d+.5)*SR))/SR; vib=1+.0045*np.sin(2*np.pi*5.1*t)*np.clip((t-.25)/.5,0,1); ph=2*np.pi*np.cumsum(f(m)*vib)/SR
    x=sum(np.sin(k*ph)/k**1.35*(1+.2*np.sin(k)) for k in range(1,14)); e=np.clip(t/.14,0,1)**1.3*np.where(t>d,np.exp(-(t-d)*8),1); return lp(x*e,2400)*v
# harmony: Dm  Bb  F  C | Gm  Dm  Bb  A
CH=[(38,[62,65,69]),(34,[62,65,70]),(41,[60,65,69]),(36,[60,64,67]),(31,[58,62,67]),(38,[57,62,65]),(34,[58,62,65]),(33,[57,61,64])]
for bar in range(BARS):
    T=bar*4*B; root,ch=CH[bar%8]; sec=bar//8
    # pad
    L=int(4*B*SR*1.18); t=np.arange(L)/SR; e=np.clip(t/1.1,0,1)*np.clip((L/SR-t)/.9,0,1)
    for j,m in enumerate(ch+[root+12]):
        for dt,pn in((-.06,-.7),(.05,.7)):
            ph=(f(m+dt)*t+rng.random())%1; put('pad',T,lp((2*ph-1)*e,620 if sec else 480),pn,.05)
    # piano: open broken chord, a little human
    pat=[(0,root+12,.62),(0,ch[0],.5),(1,ch[1],.40),(1.5,ch[2],.45),(2.5,ch[1]+12 if sec%2 else ch[0]+12,.42),(3,ch[2],.36),(3.5,ch[1],.32)]
    for b,m,v in pat: put('piano',T+b*B+rng.uniform(0,.018),piano(m,1.5*B,v*rng.uniform(.9,1.08)),(m-62)/40,.30)
    # guitar arpeggio from the second part
    if sec>=1:
        seq=[ch[0]-12,ch[1]-12,ch[2]-12,ch[0],ch[1],ch[0],ch[2]-12,ch[1]-12]
        for i,m in enumerate(seq): put('guitar',T+(i*.5+(.045 if i%2 else 0))*B+rng.uniform(0,.010),guitar(m,.9*B,(.8 if i%4==0 else .55)*rng.uniform(.85,1.1)),.38,.34)
    # bass
    for b,d,m in((0,1.7,root),(2.5,1.3,root if bar%2 else root+7 if root<36 else root)):
        if sec==0 and bar<4: break
        t=np.arange(int((d*B+.12)*SR))/SR; e=np.clip(t/.012,0,1)*np.clip((d*B+.12-t)/.12,0,1)*np.exp(-t*.55); put('bass',T+b*B,(np.sin(2*np.pi*f(m)*t)+.28*np.sin(4*np.pi*f(m)*t)+.10*np.sin(6*np.pi*f(m)*t))*e,0,.22)
    # soft beat
    if sec>=1:
        for b in ([0,2.5] if bar%2==0 else [0,1.75,2.5]):
            t=np.arange(int(.32*SR))/SR; put('drum',T+b*B,np.sin(2*np.pi*(46*t+5.2*(1-np.exp(-t*30))))*np.exp(-t*11),0,.62)
        for b in (1,3):
            n=int(.22*SR); t=np.arange(n)/SR; s=hp(lp(rng.normal(size=n),5200),700)*np.exp(-t*24); s+=np.roll(s,420)*.6; put('drum',T+b*B+.008,s,-.1,.15)
        for i in range(8):
            n=int(.07*SR); t=np.arange(n)/SR; put('drum',T+(i*.5+(.045 if i%2 else 0))*B,hp(rng.normal(size=n),6500)*np.exp(-t*60),.35,.045 if i%2 else .028)
# melody: (bar, beat, length, note)
A=[(0,.5,1.5,69),(0,2,1,67),(0,3,1,65),(1,0,3,62),(2,.5,1.5,72),(2,2,1,69),(2,3,1,65),(3,0,2.5,67),(3,3,1,64),(4,0,1.5,65),(4,1.5,1.5,62),(4,3,1,58),(5,0,3,57),(6,.5,1.5,62),(6,2,2,65),(7,0,1.5,64),(7,1.5,2.2,61)]
C=[(0,0,1,74),(0,1,2,69),(0,3,1,72),(1,0,2,70),(1,2,2,65),(2,0,1,69),(2,1,2,72),(2,3,1,77),(3,0,3,76),(4,0,1.5,74),(4,1.5,1,70),(4,2.5,1.5,67),(5,0,2,69),(5,2,2,65),(6,0,1.5,62),(6,1.5,1,65),(6,2.5,1.5,70),(7,0,2,69),(7,2,1.8,61)]
for b,q,d,m in A: put('piano',((16+b)*4+q)*B,piano(m+12,d*B,.62),.12,.40); put('lead',((16+b)*4+q)*B,lead(m,d*B,.35),-.18,.075)
for b,q,d,m in C: put('lead',((24+b)*4+q)*B,lead(m,d*B,.6),-.12,.135); put('piano',((24+b)*4+q)*B,piano(m,d*B,.5),.2,.22)
for b,q,d,m in A[:9:2]: put('piano',((8+b)*4+q+.5)*B,piano(m+12,d*B,.34),.3,.26)
# fireside
for _ in range(330):
    n=int(rng.uniform(.002,.014)*SR); put('fire',rng.uniform(0,N/SR),hp(rng.normal(size=max(n,60)),1400)*np.exp(-np.arange(max(n,60))/(n*.3)),rng.uniform(-.8,.8),rng.uniform(.01,.05))
put('fire',0,lp(rng.normal(size=N),260),0,.035)
# room: circular, so the tail of the last bar sounds in the first
def room(x,sec_,wet):
    L=int(sec_*SR*1.6); t=np.arange(L)/SR; out=np.zeros_like(x)
    for c in(0,1):
        ir=lp(rng.normal(size=L),4200)*np.exp(-t*6.9/sec_); ir[:int(.018*SR)]=0; ir/=np.sqrt((ir**2).sum()); y=fftconvolve(np.concatenate([x[-L:,c],x[:,c]]),ir)[L:L+N]; out[:,c]=y
    return x+wet*out
mix=room(bus['piano'],2.4,.34)+room(bus['guitar'],2.0,.28)+room(bus['lead'],2.8,.45)+room(bus['pad'],2.5,.4)+bus['bass']+room(bus['drum'],.9,.13)+bus['fire']
for k,x in bus.items(): print(k,round(20*np.log10(np.sqrt((x**2).mean())+1e-9),1),end='  ')
pre=mix[-SR:]; mix=hp(np.concatenate([pre,mix]),32)[SR:]; mix=mix/np.abs(mix).max()*1.5; mix=np.tanh(mix); mix*=.89/np.abs(mix).max()
print('\npeak',np.abs(mix).max(),'rms',round(20*np.log10(np.sqrt((mix**2).mean())),1),'length',N/SR,'seam step',np.abs(mix[0]-mix[-1]).max(),'usual step',np.abs(np.diff(mix,axis=0)).mean())
for s in range(4): print('part',s+1,round(20*np.log10(np.sqrt((mix[s*N//4:(s+1)*N//4]**2).mean())),1),end=' ')
w=wave.open('m.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((mix*32767).astype('<i2').tobytes())
