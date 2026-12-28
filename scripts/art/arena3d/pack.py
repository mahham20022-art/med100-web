import json,struct,numpy as np,cv2,sys
from PIL import Image
P='/tmp/g3/rocketbox/Assets/Avatars/Professions/';O='/tmp/g3/out/pk/'
import os;os.makedirs(O,exist_ok=True)
MODELS={'m1':('Medical_Male_01','m152'),'m3':('Medical_Male_03','m153'),'m4':('Medical_Male_04','m162'),'f2':('Medical_Female_02','f153')}
def sv(im,n,q,sz): im=im.resize((sz,sz),Image.LANCZOS);im.save(O+n,quality=q,method=6);return os.path.getsize(O+n)//1024
for k,(n,pf) in MODELS.items():
    J=json.load(open(f'/tmp/g3/out/{k}.json'));hd={'bones':[[b['n'],b['p'],[round(x,4) for x in b['m']]] for b in J['bones']],'parts':[]};buf=b''
    for p in J['parts']:
        pos=np.array(p['position']).reshape(-1,3);nr=np.array(p['normal']).reshape(-1,3);uv=np.array(p['uv']).reshape(-1,2)
        si=np.array(p['skinIndex']).reshape(-1,4).astype('u1');sw=np.array(p['skinWeight']).reshape(-1,4);sw=sw/np.maximum(sw.sum(1,keepdims=True),1e-6)
        w=np.round(sw*255).astype(int);w[np.arange(len(w)),w.argmax(1)]+=255-w.sum(1);w=w.astype('u1')
        ps=np.round(pos/250*32767).astype('<i2');ps=np.concatenate([ps,np.zeros((len(ps),1),'<i2')],1)
        nn=np.concatenate([np.round(nr*127),np.zeros((len(nr),1))],1).astype('i1')
        ib=np.array(p['index'],'<u2');pad=b'\0'*(-ib.nbytes%4)
        hd['parts'].append({'m':p['mat'],'v':len(pos),'i':len(ib),'uvr':[float(uv.min()),float(uv.max())]})
        buf+=ps.tobytes()+nn.tobytes()+uv.astype('<f4').tobytes()+si.tobytes()+w.tobytes()+ib.tobytes()+pad
    h=json.dumps(hd,separators=(',',':')).encode();h+=b' '*(-len(h)%4);open(O+f'{k}.bin','wb').write(struct.pack('<I',len(h))+h+buf)
    T=P+n+'/Textures/'+pf+'_';sz=[len(h+buf)//1024]
    I=lambda s:Image.open(T+s+'.tga')
    sz.append(sv(I('body_color').convert('RGB'),k+'-body.webp',80,1024));sz.append(sv(I('head_color').convert('RGB'),k+'-head.webp',84,1024))
    sz.append(sv(I('body_normal').convert('RGB'),k+'-bodyn.webp',74,1024));sz.append(sv(I('head_normal').convert('RGB'),k+'-headn.webp',74,512))
    sz.append(sv(Image.fromarray(np.clip(235-np.asarray(I('head_specular').convert('L')).astype(float)*.95,95,235).astype('u1')).convert('RGB'),k+'-heads.webp',70,512))
    for x in('opacity','stetoskop','protection'):
        if os.path.exists(T+x+'_color.tga'): im=I(x+'_color');print(x,im.mode,im.size);sz.append(sv(im.convert('RGBA'),f'{k}-{x}.webp',80,512))
    print(k,sz,sum(sz),[ (p['m'],p['uvr']) for p in hd['parts']])
