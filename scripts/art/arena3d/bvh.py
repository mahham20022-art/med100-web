import numpy as np
from scipy.spatial.transform import Rotation as R
def load(path, step=4):
    L=open(path).read().split('\n'); names=[];par=[];off=[];ch=[];st=[];i=0;end=False
    while True:
        s=L[i].strip().split(); i+=1
        if not s: continue
        if s[0] in('ROOT','JOINT'): names.append(s[1]);par.append(st[-1] if st else -1);off.append([0,0,0]);ch.append(0);cur=len(names)-1;end=False
        elif s[0]=='End': end=True
        elif s[0]=='{': st.append(-2 if end else cur)
        elif s[0]=='}': st.pop(); end=False
        elif s[0]=='OFFSET' and not end: off[cur]=[float(x) for x in s[1:]]
        elif s[0]=='CHANNELS': ch[cur]=int(s[1])
        elif s[0]=='MOTION': break
    n=int(L[i].split(':')[1]); D=np.array([np.fromstring(l,sep=' ') for l in L[i+2:i+2+n]])
    rest=D[0]; D=np.concatenate([D[:1],D[1::step]])
    F=len(D);J=len(names);W=np.zeros((F,J,4));P=np.zeros((F,J,3));off=np.array(off);c=0
    for j in range(J):
        if ch[j]==6: pos=D[:,c:c+3];c+=3
        r=R.from_euler('ZYX',D[:,c:c+3],degrees=True);c+=3
        if par[j]<0: W[:,j]=r.as_quat();P[:,j]=pos+off[j]
        else:
            pr=R.from_quat(W[:,par[j]]);W[:,j]=(pr*r).as_quat();P[:,j]=P[:,par[j]]+pr.apply(off[j])
    return names,par,W,P   # frame 0 = T pose
