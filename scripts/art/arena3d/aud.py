import numpy as np, wave
from scipy.signal import butter,sosfilt,fftconvolve
SR=44100;D=24.0;N=int(SR*D);dry=np.zeros((N+SR*3,2));wet=np.zeros_like(dry);rng=np.random.default_rng(5)
t_=lambda d:np.arange(int(SR*d))/SR
def filt(x,f,k='low',o=2): return sosfilt(butter(o,np.array(f)/(SR/2),k,output='sos'),x)
def add(t,x,g=1,pan=0,rev=.25):
    i=int(t*SR);L=np.stack([x*np.cos((pan+1)*np.pi/4),x*np.sin((pan+1)*np.pi/4)],1)*g*1.2;n=min(len(x),len(dry)-i);dry[i:i+n]+=L[:n];wet[i:i+n]+=L[:n]*rev
def kick(g=1): t=t_(.5);return np.sin(2*np.pi*(46*t+34*(1-np.exp(-t*32))/32*4))*np.exp(-t*8)*g
def taiko(f=78): t=t_(.7);return np.sin(2*np.pi*(f*t+f*.9*(1-np.exp(-t*26))/26))*np.exp(-t*6.5)+filt(rng.normal(size=len(t)),900)*np.exp(-t*55)*.7
def snare(): t=t_(.22);return filt(rng.normal(size=len(t)),[900,7000],'band')*np.exp(-t*20)+np.sin(2*np.pi*190*t)*np.exp(-t*26)*.5
def hat(): t=t_(.06);return filt(rng.normal(size=len(t)),7500,'high')*np.exp(-t*85)
def boom(): t=t_(2.4);return np.sin(2*np.pi*(33*t+52*(1-np.exp(-t*7))/7))*np.exp(-t*1.7)+filt(rng.normal(size=len(t)),260)*np.exp(-t*4)*1.5
def braam(f,d=1.5):
    t=t_(d);x=sum(np.sign(np.sin(2*np.pi*f*m*t*(1+dt)))/m for m in(1,2,3) for dt in(-.004,0,.0045));e=np.minimum(1,t/.02)*np.exp(-t*1.5);return filt(np.tanh(x*.7),1100)*e
def punch(p): t=t_(.35);return (filt(rng.normal(size=len(t)),[250,4200],'band')*np.exp(-t*34)*1.7+np.sin(2*np.pi*(62*t+90*(1-np.exp(-t*30))/30))*np.exp(-t*11)*1.5)*(.65+.35*p)
def whoosh(d=.35,up=True): t=t_(d);n=rng.normal(size=len(t));a=filt(n,[500,2600],'band');e=np.sin(np.pi*np.linspace(0,1,len(t))**(2.2 if up else .5));return a*e
def riser(d): t=t_(d);k=t/d;n=filt(rng.normal(size=len(t)),[700,9000],'band')*k**2.6;return n*.7+np.sin(2*np.pi*(110*t+330*t*t/d/2))*k**2*.25
def bass(f,d): t=t_(d);return filt(np.tanh((2*((t*f)%1)-1)*1.4+np.sin(2*np.pi*f*t)),420)*np.minimum(1,(d-t)/.02)*np.exp(-t*3)
m=lambda n:440*2**((n-69)/12)
# heartbeat into the title
for t in(.15,.95): add(t,kick(),.75);add(t+.24,kick(),.5)
for t in(1.7,2.4): add(t-.12,whoosh(.25),.45);add(t,taiko(),.95)
add(3.1-.1,whoosh(.25),.5);add(3.1,taiko(60),1.1);add(3.2,braam(m(26),1.1),.5)
add(3.2,riser(1.35),.5)
for t,f in((4.55,26),(4.8,26)): add(t,boom(),.6);add(t,braam(m(f),1.5),.62);add(t,taiko(55),.9)
# groove, 140 bpm from the first round to the last blow
b=60/140;t0=6.4;k=0
while t0+k*b/4<14.9:
    t=t0+k*b/4;s=k%16
    if s in(0,3,6,10): add(t,kick(),.85,rev=.05)
    if s in(4,12): add(t,snare(),.6)
    if k%2==0: add(t,hat(),.22 if s%4 else .34,.3,.05)
    if s in(14,15) and k//16%2: add(t,taiko(95),.5,-.3)
    root=[26,26,29,24][k//16%4]
    if s in(0,2,3,6,8,10,11,14): add(t,bass(m(root+(12 if s in(3,11) else 0)),b/4*1.5),.42,rev=.05)
    if s==0: add(t,braam(m(root+12),1.2),.2)
    if s%4==2: 
        q=t_(.3);add(t,np.sin(2*np.pi*m([62,65,69,68][k//4%4])*q+2.2*np.sin(2*np.pi*m(62)*q))*np.exp(-q*11),.13,-.4,.8)
    k+=1
tk=np.concatenate([np.sin(2*np.pi*1500*t_(.05))*np.exp(-t_(.05)*50),np.sin(2*np.pi*2250*t_(.25))*np.exp(-t_(.25)*14)]);add(7.75,tk,.35)
for t,p in((8.1,.45),(8.533,.85),(10.6,1.15),(13.2,1.05)): add(t-.16,whoosh(.2),.4);add(t,punch(p),.95);
for t in(9.8,12.3): add(t-.2,whoosh(.4),.5);add(t,boom(),.35)
add(14.2,riser(1.6),.7);add(15.833,punch(1.3),1.5);add(15.833,boom(),1.25);add(15.85,braam(m(21),2.2),.75);add(17.0,braam(m(26),1.6),.5);add(17.55,taiko(48),1.1);add(17.55,filt(rng.normal(size=int(SR*.6)),500)*np.exp(-t_(.6)*9),.6)
# crowd-like swell and final chord
c=t_(4.4)
for n in(50,57,62,65,69): 
    x=sum(np.sin(2*np.pi*m(n)*(1+d)*c+j) for j,d in enumerate((-.003,0,.003)))*np.minimum(1,c/.7)*np.exp(-np.maximum(0,c-1.8)*1.1);add(18.7,x,.06,(n-59)/20,.9)
for t in(19.9,20.1): add(t,taiko(55),1.0);add(t,boom(),.5)
add(20.1,braam(m(26),2.4),.5);add(21.6,taiko(70),.7)
ir=rng.normal(size=(int(SR*1.9),2))*np.exp(-np.arange(int(SR*1.9))/SR*3.2)[:,None];ir=filt(ir.T,5200).T;w=np.stack([fftconvolve(wet[:,i],ir[:,i])[:len(dry)] for i in(0,1)],1)*.035
x=(dry+w)[:N];x=np.stack([filt(x[:,i],28,'high') for i in(0,1)],1);x=np.tanh(x*1.05);x[-int(SR*.8):]*=np.linspace(1,0,int(SR*.8))[:,None];x*=.89/np.abs(x).max()
w=wave.open('/tmp/a3/a.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((x*32767).astype('<i2').tobytes());w.close();print('rms',20*np.log10(np.sqrt((x**2).mean())))
