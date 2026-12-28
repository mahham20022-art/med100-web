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
    pos=P[fr,ix['Hips']]*sc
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
        pos=np.stack([np.interp(t,np.arange(len(fr)),pos[:,c]) for c in range(3)],1)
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
        a=np.concatenate([np.round(p*4096),np.round(Q.reshape(len(Q),-1)*32767)],1).astype('<i2')
        hd.append([k,len(Q)]);buf+=a.tobytes()
    h=json.dumps({'bones':BN,'clips':hd}).encode();h+=b' '*(-len(h)%4)
    open(sys.argv[1],'wb').write(struct.pack('<I',len(h))+h+buf);print(hd,len(buf))
