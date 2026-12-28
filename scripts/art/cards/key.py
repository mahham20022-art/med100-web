import cv2,numpy as np
U='/mnt/user-data/uploads/'
S={'f2':('f131d20a','g'),'m3':('a549c2aa','m'),'m4':('72249263','g'),'m1':('a06b6f2f','g')}
for n,(f,t) in S.items():
    im=cv2.imread(U+f+'-image.png');im=cv2.resize(im,(1400,1400),interpolation=cv2.INTER_AREA)
    f=im.astype(np.float32)/255
    # local backdrop colour: smooth fit from sure-background pixels
    B,G,R=cv2.split(f)
    key=(G-np.maximum(R,B)) if t=='g' else (np.minimum(R,R*0+1)-G-0.35*np.abs(R-B-.38))
    ref=np.median(key[:200,:200]);print(n,ref,np.median(f[:200,:200],axis=(0,1)))
    k=key/ref
    al=1-np.clip((k-.12)/(.78-.12),0,1)
    # solid interior: anything well away from the open backdrop is opaque
    bgm=(k>.72).astype('u1');nn,lb,ss,_=cv2.connectedComponentsWithStats(bgm);bgm=np.isin(lb,[j for j in range(1,nn) if ss[j,4]>250]).astype('u1')
    d=cv2.distanceTransform(1-bgm,cv2.DIST_L2,5);R0={'f2':16,'m3':5,'m4':7,'m1':16}[n];al=np.maximum(al,np.clip((d-R0)/6,0,1))
    core=(al>.9).astype('u1');core=cv2.morphologyEx(core,cv2.MORPH_CLOSE,np.ones((5,5),'u1'))
    num,lab,st,_=cv2.connectedComponentsWithStats((al>.5).astype('u1'));big=lab==1+np.argmax(st[1:,4])
    keep=cv2.dilate(big.astype('u1'),np.ones((9,9),'u1'));al=al*keep
    if t=='g':
        lim=np.maximum(R,B) if n!='m1' else np.maximum(R,B)
        G2=np.minimum(G,lim);o=cv2.merge([B,G2,R])
    else:
        # magenta spill: only near the edge
        edge=cv2.GaussianBlur((al<.98).astype(np.float32),(0,0),5)
        edge=np.clip(edge*2.2,0,1);sp=np.clip(np.minimum(R,B*1.6+.02)-G,0,1)*0+np.clip(R-np.maximum(G,B*1.05),0,1)*(edge>0)*0
        bg=np.median(f[:200,:200],axis=(0,1));a3=np.clip(al,.15,1)[...,None]
        o=np.clip((f-(1-a3)*bg)/a3,0,1)
    if t=='g':
        bg=cv2.GaussianBlur(f,(0,0),1)*0+np.median(f[:200,:200],axis=(0,1));a3=np.clip(al,.2,1)[...,None]
        o2=np.clip((f-(1-a3)*bg)/a3,0,1);b,g,r=cv2.split(o2);g=np.minimum(g,np.maximum(r,b));o=cv2.merge([b,g,r])
    out=np.dstack([o,al]);cv2.imwrite(n+'.png',(np.clip(out,0,1)*255).astype('u1'))
# contact sheet on dark + mid colour
R=[]
for n in S:
    p=cv2.imread(n+'.png',-1).astype(np.float32)/255;a=p[...,3:]
    bgc=np.array([[60,30,25]],np.float32)/255;R.append(((p[...,:3]*a+bgc*(1-a))*255).astype('u1'))
import os
os.makedirs('out',exist_ok=True)
V={'f2':'violet','m3':'green','m4':'cobalt','m1':'red'}
for n in S:
    p=cv2.imread(n+'.png',-1);ys,xs=np.where(p[...,3]>90);p=p[ys.min():,max(0,xs.min()-4):xs.max()+4];h=900;p=cv2.resize(p,(round(p.shape[1]*h/p.shape[0]),h),interpolation=cv2.INTER_AREA);cv2.imwrite('out/'+V[n]+'.webp',p,[cv2.IMWRITE_WEBP_QUALITY,84]);print(V[n],p.shape,os.path.getsize('out/'+V[n]+'.webp'))
cv2.imwrite('sheet.jpg',np.hstack([cv2.resize(x,(700,700),interpolation=cv2.INTER_AREA) for x in R]))
