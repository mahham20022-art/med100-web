# shot.py out.png W H Q  "stage me opp scene:key... @t,t,t" ...
import sys,json,base64,subprocess,time,threading,http.server,functools,os
from playwright.sync_api import sync_playwright
R='/home/claude/med100-web'
class Hd(http.server.SimpleHTTPRequestHandler):
    def translate_path(s,p): p=p.split('?')[0]; return '/tmp/a3/t.html' if p=='/t.html' else R+p
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),Hd);threading.Thread(target=srv.serve_forever,daemon=True).start()
out,W,H,Q=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]);jobs=[json.loads(a) for a in sys.argv[5:]]
import cv2,numpy as np
ims=[]
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);p=b.new_page(viewport={'width':1000,'height':900})
    p.on('console',lambda m:print('C',m.text[:600]) if m.type in('error','warning') and 'GPU stall' not in m.text else 0);p.on('pageerror',lambda e:print('E',e,str(e.stack)[:500]))
    p.goto(f'http://127.0.0.1:{srv.server_port}/t.html');p.wait_for_function('window.ok',timeout=15000)
    p.evaluate("""async([w,h,q])=>{const a=await createArena({quality:q});window.a=a;a.manual();document.getElementById('h').append(a.canvas);a.canvas.style.cssText='width:100%;height:100%';}""",[W,H,Q])
    for j in jobs:
        t0=time.time()
        r=p.evaluate("""async([j,W,H])=>{await a.setFighters(j.me||'red',j.op||'cobalt');a.setStage(j.stage|0);if(j.js)eval(j.js);a.resize(W,H);window.n=(window.n||0)+1;
          const go=(t)=>{for(let s=0;s<t;s+=1/60)a.step(1/60)};
          if(j.pre){a.show({...j.pre,key:'p'+n});go(j.preT||2);} a.show({key:'k'+n,...j.show});if(j.shot)a.shotTo(j.shot);
          const o=[];let c=0;for(const t of j.at){go(t-c);c=t;a.render();a.render();const cv=document.createElement('canvas');cv.width=a.canvas.width;cv.height=a.canvas.height;a.render();cv.getContext('2d').drawImage(a.canvas,0,0);o.push(cv.toDataURL('image/jpeg',.93));}return [o,a.stats()]}""",[j,W,H])
        print(j.get('stage'),j['show'],r[1],round(time.time()-t0,1),'s')
        ims.append([cv2.imdecode(np.frombuffer(base64.b64decode(x.split(',')[1]),np.uint8),1) for x in r[0]])
    b.close()
n=max(map(len,ims));rows=[np.hstack(r+[np.zeros_like(r[0])]*(n-len(r))) for r in ims];cv2.imwrite(out,np.vstack(rows))
