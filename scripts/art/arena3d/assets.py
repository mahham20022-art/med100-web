import subprocess,json,cv2,numpy as np,sys
from PIL import Image
D='/home/claude/med100-web/img/fight3d/';F=[('cobalt',0),('green',3),('violet',0),('pixel',2),('cortex',2),('omega',4)]
def run(out,w,h,jobs): subprocess.run(['python3','/tmp/a3/shot.py',out,str(w),str(h),'2']+[json.dumps(j) for j in jobs],check=True)
def sv(im,n,s,q): Image.fromarray(im[...,::-1]).resize(s,Image.LANCZOS).save(D+n,quality=q,method=6)
if 'f' in sys.argv[1]:
    run('/tmp/a3/f.png',480,480,[dict(stage=s,op=o,show=dict(scene='idle'),shot='portraitOp',at=[.7]) for o,s in F]+[dict(stage=0,op='cobalt',show=dict(scene='idle'),shot='portraitMe',at=[.7])])
    im=cv2.imread('/tmp/a3/f.png')
    for k,(o,_) in enumerate(F+[('red',0)]): sv(im[k*480+40:k*480+440,40:440],f'face-{o}.webp',(200,200),84)
if 's' in sys.argv[1]:
    run('/tmp/a3/s.png',1500,1200,[dict(stage=k,op=o,show=dict(scene='idle'),shot='hero',at=[1.1]) for k,o in enumerate(['pixel','cobalt','green','cortex','omega'])])
    im=cv2.imread('/tmp/a3/s.png')
    for k in range(5): sv(im[k*1200:(k+1)*1200],f'still-{k+1}.webp',(1000,800),78)
