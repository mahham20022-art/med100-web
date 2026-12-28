import json,numpy as np,sys
sys.path.insert(0,'/tmp/g3/w')
from scipy.spatial.transform import Rotation as R, Slerp
D='/tmp/g3/gltf-universal-animation-library/glTF/AnimationLibrary_Godot_Standard'
J=json.load(open(D+'.gltf'));BUF=open(D+'.bin','rb').read();ND=J['nodes'];PAR={c:i for i,n in enumerate(ND) for c in n.get('children',[])};IX={n.get('name'):i for i,n in enumerate(ND)}
def acc(i):
    a=J['accessors'][i];v=J['bufferViews'][a['bufferView']];n={'SCALAR':1,'VEC3':3,'VEC4':4}[a['type']];t={5126:'<f4',5122:'<i2'}[a['componentType']]
    x=np.frombuffer(BUF,t,a['count']*n,v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(-1,n).astype(float);return x/32767 if t=='<i2' else x
def world(ch,t):
    W={};
    def g(i):
        if i in W: return W[i]
        n=ND[i];q=n.get('rotation',[0,0,0,1]);p=n.get('translation',[0,0,0])
        if (i,'rotation') in ch: T,V=ch[i,'rotation'];q=Slerp(T,R.from_quat(V))(np.clip(t,T[0],T[-1])).as_quat() if len(T)>1 else V[0]
        if (i,'translation') in ch: T,V=ch[i,'translation'];p=[np.interp(t,T,V[:,k]) for k in range(3)]
        q=R.from_quat(q);p=np.array(p,float)
        if i in PAR: a,b=g(PAR[i]);W[i]=(a*q,b+a.apply(p))
        else: W[i]=(q,p)
        return W[i]
    return g
M={'Pelvis':'DEF-hips','Spine':'DEF-spine.001','Spine1':'DEF-spine.002','Spine2':'DEF-spine.003','Neck':'DEF-neck','Head':'DEF-head'}
for s in 'LR':
    for a,b in(('Clavicle','shoulder'),('UpperArm','upper_arm'),('Forearm','forearm'),('Hand','hand'),('Thigh','thigh'),('Calf','shin'),('Foot','foot'),('Toe0','toe')): M[f'{s}_{a}']=f'DEF-{b}.{s}'
def clip(name,t0=0,t1=None,fps=30):
    a=[x for x in J['animations'] if x['name']==name][0];ch={}
    for c in a['channels']: s=a['samplers'][c['sampler']];ch[c['target']['node'],c['target']['path']]=(acc(s['input'])[:,0],acc(s['output']))
    T1=t1 or max(v[0][-1] for v in ch.values());ts=np.arange(t0,T1+1e-6,1/fps);return ts,[world(ch,t) for t in ts]
rest=world({},0)
