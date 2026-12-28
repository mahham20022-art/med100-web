import re
s=open('/tmp/a3/shot.py').read().split("with sync_playwright() as pw:")[0]
exec(s.replace("jobs=[json.loads(a) for a in sys.argv[5:]]","jobs=[]"))
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);p=b.new_page()
    p.on('pageerror',lambda e:print('E',e));p.goto(f'http://127.0.0.1:{srv.server_port}/t.html');p.wait_for_function('window.ok')
    r=p.evaluate("""async()=>{const a=await createArena({quality:0});a.manual();await a.setFighters('red','cobalt');a.setStage(0);a.resize(64,48);const out=[];
     const names=['Head','L','R','L_Foot','R_Foot','Pelvis'];
     for(const [sc,T] of [['idle',40],['hero',60]]){a.show({key:sc,scene:sc});const last={},v={};let worst=[],still=0,n=0,spd=0,tilt=[];
      for(let t=0;t<T;t+=1/60){a.step(1/60);for(const w of ['me','op'])for(const k of names){const q=a[w].pos(k),id=w+k;const l=last[id];if(l){const s=q.distanceTo(l)*60;const dv=Math.abs(s-(v[id]||0));if(dv>3.2)worst.push([t.toFixed(2),id,dv.toFixed(1),q.clone().sub(l).toArray().map(x=>(x*100).toFixed(1)).join('/'),a[w].base.name+a[w].base.t.toFixed(2)+'w'+a[w].base.w.toFixed(2),a[w].layers.map(l=>l.name+l.t.toFixed(2)+'w'+l.w.toFixed(2)).join('+')].join(' '));v[id]=s;spd+=s;n++;if(s<.03)still++;}last[id]=q.clone();}}
      out.push([sc,'mean speed',(spd/n).toFixed(2),'still%',(100*still/n).toFixed(1),'pops',worst.length,worst.slice(0,34)])}return out}""")
    for x in r: print(x[:7]);print('\n'.join(x[7]))
    b.close()
