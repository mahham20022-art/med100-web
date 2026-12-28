exec(open('/tmp/a3/shot.py').read().split("with sync_playwright() as pw:")[0].replace("jobs=[json.loads(a) for a in sys.argv[5:]]","jobs=[]"))
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);p=b.new_page()
    p.on('pageerror',lambda e:print('E',e));p.goto(f'http://127.0.0.1:{srv.server_port}/t.html');p.wait_for_function('window.ok')
    for who,st,bg,h in(('pixel',2,0xff00ff,1.18),('cortex',2,0x00ff00,1.2),('omega',4,0x00ff00,1.28)):
        r=p.evaluate("""async([who,st,bg,h])=>{let sd=5;Math.random=()=>(sd=(sd*16807)%2147483647)/2147483647;if(window.a)window.a.dispose();const a=window.a=await createArena({quality:2});a.manual();document.getElementById('h').append(a.canvas);await a.setFighters('red',who);a.setStage(st);a.resize(1100,1100);
          a.show({key:who,scene:'idle'});a.op.base.name='takeB';a.op.base.t=6.2;a.op.base.w=1;a.op.turn=a.op.turnTo=0.75;for(let i=0;i<20;i++){a.step(1/60);a.op.turnTo=0.75}
          const S=a.me.root.parent;const op=a.op;for(const o of S.children)if(!o.isLight&&o!==op.root&&!o.isObject3D===false&&o.type!=='Object3D')o.visible=false;op.root.visible=true;S.background.setHex(bg);S.fog.density=0;
          return [S.children.map(c=>c.type).join()]}""",[who,st,bg,h])
        # a camera of our own on the live scene
        d=p.evaluate("""async([who,h])=>{const T=await import('/js/vendor/three.js');const S=a.op.root.parent,r=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});r.setSize(1600,1600,false);r.setClearColor(0,0);for(const o of S.children)if(o!==a.op.root&&!o.isLight&&o.type!=='Object3D')o.visible=false;S.background=null;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.25;
          const hd=a.op.pos('Head',new T.Vector3());const c=new T.PerspectiveCamera(19,1,.1,50);c.position.set(hd.x-.35,h+.12,3.1*(who==='omega'?1.3:1));c.lookAt(hd.x-.12,h+(who==='omega'?.2:.17),0);c.updateMatrixWorld();
          const pm=new T.PMREMGenerator(r),env=new T.Scene();env.background=new T.Color(0x06080d);const L=(col,i,x,y,z,w,hh)=>{const m=new T.Mesh(new T.PlaneGeometry(w,hh),new T.MeshBasicMaterial({color:new T.Color(col).multiplyScalar(i),side:2}));m.position.set(x,y,z);m.lookAt(0,1,0);env.add(m)};
          const rim={pixel:0x30f0e4,cortex:0xa04bff,omega:0xff3a14}[who];L(0xffffff,9,-3,3.5,3,1.6,3);L(0xffffff,3,0,5,1,4,1);L(rim,16,3.5,2,-2.4,1.4,4);L(rim,7,-3.6,1.6,-2.6,1,4);L(0x9fc4ff,1.6,2.5,1,4,1.5,3);S.environment=pm.fromScene(env,0.01).texture;S.environmentIntensity=1.35;
          r.render(S,c);r.render(S,c);return r.domElement.toDataURL('image/png')}""",[who,h])
        open(f'/tmp/vs/{who}.png','wb').write(base64.b64decode(d.split(',')[1]))
    b.close()
import numpy as np
pass;0 and cv2.imwrite('/tmp/ad/a1.png',np.hstack([cv2.resize(cv2.imread(f'/tmp/vs/{w}.png'),(640,640)) for w in('pixel','cortex','omega')]))
