import sys,glob,json;sys.path.insert(0,'/tmp/g3/w')
from bvh import *
from scipy.spatial.transform import Slerp
M=json.load(open('/tmp/g3/out/m1.json'));B={b['n']:np.array(b['m']).reshape(4,4).T for b in M['bones']}
S=['L','R']
BN=['Pelvis','Spine','Spine1','Spine2','Neck','Head']+[f'{s}_{x}' for s in S for x in('Clavicle','UpperArm','Forearm','Hand','Thigh','Calf','Foot','Toe0')]
SRC={'Pelvis':'Hips','Spine':'LowerBack','Spine1':'Spine','Spine2':'Spine1','Neck':'Neck1','Head':'Head'}
for s,l in(('L','Left'),('R','Right')):
    for a,b in(('Clavicle','Shoulder'),('UpperArm','Arm'),('Forearm','ForeArm'),('Hand','Hand'),('Thigh','UpLeg'),('Calf','Leg'),('Foot','Foot'),('Toe0','ToeBase')): SRC[f'{s}_{a}']=l+b
NEXT={'UpperArm':'Forearm','Forearm':'Hand','Thigh':'Calf','Calf':'Foot'}
SN={'Arm':'ForeArm','ForeArm':'Hand','UpLeg':'Leg','Leg':'Foot'}
u=lambda v:v/np.linalg.norm(v)
def arc(a,b):
    a,b=u(a),u(b);c=np.cross(a,b);s=np.linalg.norm(c);return R.from_rotvec(u(c)*np.arctan2(s,a@b)) if s>1e-6 else R.identity()
bp=lambda n:B['Bip01_'+n][:3,3]
from scipy.ndimage import gaussian_filter1d as gf, median_filter
CT={}   # id(pos) -> foot contacts, filled as clips are built
def contacts(P,ix,fr,sc):
    out=[]
    for s in('Left','Right'):
        t=P[:,ix[s+'ToeBase']]*sc;a=P[:,ix[s+'Foot']]*sc
        y=t[:,1]-np.percentile(t[1:,1],8);v=np.linalg.norm(np.gradient(gf(t,1,axis=0),axis=0),axis=1)*30
        c=((v<.55)&(y<.05)).astype(int);out.append(median_filter(c,5))
    return np.stack(out,1)[fr]
def take(c,s,e):
    # a long, continuous performance: slow drift and slow turning are removed, everything quick is kept
    p,Q=bvhclip(c,s,e,keep=True);ct=CT[id(p)]
    h=R.from_quat(Q[:,5]).apply([0,0,1])+R.from_quat(Q[:,3]).apply([0,0,1]);y=gf(np.unwrap(np.arctan2(h[:,0],h[:,2])),26,mode='nearest')
    r=R.from_euler('y',(-y)[:,None]);xz=p*[1,0,1];p=p-gf(xz,34,axis=0,mode='nearest');p=r.apply(p)
    Q=np.stack([(r*R.from_quat(Q[:,b])).as_quat() for b in range(22)],1);CT[id(p)]=ct;KEEP.append(p);return p,Q
KEEP=[]
def bvhclip(c,s,e,keep=False,speed=1,fwd=None,yaw=None):
    n,p,W,P=load(glob.glob(f'/tmp/g3/cmu/data/*/{c}.bvh')[0]);ix={k:i for i,k in enumerate(n)}
    P0=P[0];h0=P0[ix['Hips'],1]-min(P0[ix['LeftToeBase'],1],P0[ix['LeftFoot'],1]);sc=.895/h0*1.0
    fr=np.arange(1+s,1+e+1);Q=np.zeros((len(fr),22,4))
    for bi,b in enumerate(BN):
        j=ix[SRC[b]];D=R.from_quat(W[fr,j])*R.from_quat(W[0,j]).inv();A=R.identity()
        k=b[2:]
        if k in NEXT:
            sj=SRC[b];l=sj[:4] if sj[0]=='L' else sj[:5];ch=l+SN[sj[len(l):]]
            A=arc(bp(b[:2]+NEXT[k])-bp(b),P0[ix[ch]]-P0[j])
        elif k=='Hand': A=arc(bp(b[:2]+'Finger2')-bp(b),np.array([1. if b[0]=='L' else -1.,0,0]))
        Q[:,bi]=(D*A).as_quat()
    pos=P[fr,ix['Hips']]*sc;ct=contacts(P,ix,fr,sc)
    fl=np.percentile(np.minimum(P[1:,ix['LeftToeBase'],1],P[1:,ix['RightToeBase'],1]),5)*sc
    pos[:,1]-=fl
    # yaw to +Z: use fwd limb direction at frame, else hips
    if fwd: j,f=fwd;d=P[1+f,ix[j]]-P[1+s,ix['Hips']]
    else:
        sd=P[1+s,ix['LeftUpLeg']]-P[1+s,ix['RightUpLeg']];d=np.cross(sd,[0,1,0])
    y=np.arctan2(d[0],d[2]);r=R.from_euler('y',-y);pos-=pos[0]*[1,0,1]
    pos=r.apply(pos);Q=(r*R.from_quat(Q.reshape(-1,4))).as_quat().reshape(Q.shape)
    if not keep:
        t=np.linspace(0,1,len(pos))[:,None];pos-=t*(pos[-1]*[1,0,1])
    if speed!=1:
        m=int(round((len(fr)-1)/speed))+1;t=np.linspace(0,len(fr)-1,m)
        Q=np.stack([Slerp(np.arange(len(fr)),R.from_quat(Q[:,b]))(t).as_quat() for b in range(22)],1)
        pos=np.stack([np.interp(t,np.arange(len(fr)),pos[:,c]) for c in range(3)],1);ct=ct[np.round(t).astype(int)]
    CT[id(pos)]=ct;KEEP.append(pos);return pos,Q
def trim(c,a,b): return c[0][a:b].copy(),c[1][a:b].copy()
def loopclip(c,s,e,k=9,face=None):
    # the tail is blended into the frames that lead up to the start, so the loop has no seam
    p,Q=bvhclip(c,s-k,e,keep=True);
    # face the way the head looks on average, then settle on the spot
    h=R.from_quat(Q[:,5]).apply([0,0,1]).mean(0) if face is None else face
    r=R.from_euler('y',-np.arctan2(h[0],h[2]));p=r.apply(p);Q=(r*R.from_quat(Q.reshape(-1,4))).as_quat().reshape(Q.shape)
    n=len(p)-k;P2=p[k:].copy();Q2=Q[k:].copy();d=(P2[-1]-p[k-1])*[1,0,1]
    P2-=np.linspace(0,1,n)[:,None]*d
    pre=p[:k]+(P2[0]-p[k])*0
    for i in range(k):
        w=(i+1)/k;w=w*w*(3-2*w);j=n-k+i
        P2[j]=P2[j]*(1-w)+pre[i]*w
        for b in range(22): Q2[j,b]=Slerp([0,1],R.from_quat([Q2[j,b],Q[i,b]]))(w).as_quat()
    P2=np.concatenate([P2,P2[:1]]);Q2=np.concatenate([Q2,Q2[:1]]);P2-=P2.mean(0)*[1,0,1];return P2,Q2
def qclip(name,t0=0,t1=None,keep=False):
    import qg
    ts,F=qg.clip(name,t0,t1);G=lambda f,b:f(qg.IX[qg.M[b]]);Q=np.zeros((len(F),22,4));pos=[]
    for bi,b in enumerate(BN):
        k=b[2:];A=R.identity()
        if k in NEXT: A=arc(bp(b[:2]+NEXT[k])-bp(b),G(qg.rest,b[:2]+NEXT[k])[1]-G(qg.rest,b)[1])
        elif k=='Hand': A=arc(bp(b[:2]+'Finger2')-bp(b),np.array([1. if b[0]=='L' else -1.,0,0]))
        r0=G(qg.rest,b)[0].inv()
        for i,f in enumerate(F): Q[i,bi]=(G(f,b)[0]*r0*A).as_quat()
    pos=np.array([G(f,'Pelvis')[1] for f in F])*.895/.92;pos-=pos[0]*[1,0,1]
    return pos,Q
def rbclip(name,s,e):
    J=json.load(open(f'/tmp/g3/out/{name}.json'));ix={k:i for i,k in enumerate(J['names'])};F=np.array(J['fr'])[s:e]
    Q=np.stack([(R.from_quat(F[:,ix['Bip01_'+b],:4])*R.from_matrix(B['Bip01_'+b][:3,:3]).inv()).as_quat() for b in BN],1)
    pos=F[:,ix['Bip01_Pelvis'],4:]/100;pos=pos-pos[0]*[1,0,1];return pos,Q
def winclip():
    p,Q=rbclip('m_idle_angry_01',0,31);n=64;ph=np.arange(n+1)/n*2*np.pi
    fr=np.round(15-15*np.cos(ph)).astype(int);p=p[fr].copy();Q=Q[fr].copy();p-=p[0]*[1,0,1]
    p[:,1]+=.018*np.sin(ph*2)
    for si,s in enumerate(S):
        x=1 if s=='L' else -1
        for i,t in enumerate(ph):
            k=.5+.5*np.sin(2*t+(0.5 if s=='L' else 0))
            up=u(np.array([x*(.62-.22*k),.72+.25*k,.10+.1*k]));fo=u(np.array([-x*(.12-.08*k),1,.28-.2*k]))
            b=BN.index(f'{s}_UpperArm')
            tw=R.from_rotvec(up*x*0.0)
            Q[i,b]=(tw*arc(bp(f'{s}_Forearm')-bp(f'{s}_UpperArm'),up)).as_quat()
            Q[i,b+1]=arc(bp(f'{s}_Hand')-bp(f'{s}_Forearm'),fo).as_quat();Q[i,b+2]=arc(bp(f'{s}_Finger2')-bp(f'{s}_Hand'),fo).as_quat()
            Q[i,b-1]=R.from_rotvec([0,0,x*.32]).as_quat()
        h=BN.index('Head');
    for i,t in enumerate(ph):
        for b,a in((4,-.08),(5,-.16)): Q[i,b]=(R.from_rotvec([a,0,0])*R.from_quat(Q[i,b])).as_quat()
    return p,Q
C={
 'guard':bvhclip('144_05',540,541),
 'low':bvhclip('14_01',702,703),
 'combo':bvhclip('14_02',434,468,fwd=('RightHand',450)),
 'heavy':bvhclip('14_02',1099,1130,fwd=('RightHand',1117)),
 'side':bvhclip('144_05',496,540,speed=1.1,fwd=('RightFoot',514)),
 'high':bvhclip('144_05',551,592,speed=1.1,fwd=('RightFoot',566)),
 'round':bvhclip('135_07',12,56,speed=1.1,fwd=('RightFoot',30)),
 'ko':bvhclip('90_18',13,62,keep=True),
 'takeA':take('13_17',8,770),'takeB':take('14_01',40,690),'takeC':take('13_18',150,560),
 'slip':bvhclip('13_18',142,174),'duck':bvhclip('17_10',178,197),'reel':bvhclip('13_18',189,212),
 'walk':(lambda c:(c[0]*[1,1,0],c[1]))(qclip('Walk_Loop')),'fall2':qclip('Death01',0,1.75),
 'win':winclip(),'hips':rbclip('m_idle_angry_01',400,520)}
if __name__=='__main__':
    import struct
    sel=sys.argv[2:] or list(C);hd=[];buf=b''
    for k in sel:
        p,Q=C[k]
        # continuity
        for b in range(22):
            for f in range(1,len(Q)):
                if Q[f,b]@Q[f-1,b]<0: Q[f,b]*=-1
        ct=CT.get(id(C[k][0]))
        if ct is None: ct=np.ones((len(p),2),int)
        if k=='walk':
            import qg;F=qg.clip('Walk_Loop')[1];z=np.array([[f(qg.IX[qg.M[x+'_Toe0']])[1] for x in S] for f in F]);v=np.gradient(z[:,:,2],axis=0);ct=((v<0)&(z[:,:,1]<z[:,:,1].min(0)+.05)).astype(int)
        print(k,len(p),'contact L/R %.2f %.2f'%tuple(ct.mean(0)),'both off %.2f'%(ct.sum(1)==0).mean())
        a=np.concatenate([np.round(p*4096),np.round(Q.reshape(len(Q),-1)*32767),ct*32767],1).astype('<i2')
        hd.append([k,len(Q)]);buf+=a.tobytes()
    h=json.dumps({'bones':BN,'clips':hd}).encode();h+=b' '*(-len(h)%4)
    open(sys.argv[1],'wb').write(struct.pack('<I',len(h))+h+buf);print(hd,len(buf))
