import sys,json,base64,subprocess,threading,http.server,os,time
from playwright.sync_api import sync_playwright
R='/home/claude/med100-web'
SH=[ # start,end,stage,foe,pre-seconds idle,view,shot
 (0,1.7,1,'cobalt',.5,dict(scene='idle'),'portraitMe'),(1.7,2.4,0,'violet',.5,dict(scene='idle'),'portraitOp'),(2.4,3.1,3,'green',.5,dict(scene='idle'),'portraitOp'),(3.1,4.2,4,'omega',.5,dict(scene='idle'),'portraitOp'),
 (4.2,6.4,1,'cobalt',.6,dict(scene='hero'),'hero'),(6.4,9.8,1,'cobalt',1.2,dict(scene='trade',a='combo'),None),(9.8,12.3,3,'violet',1.2,dict(scene='trade',b='high'),None),
 (12.3,15,2,'cortex',1.2,dict(scene='trade',a='side'),None),(15,24,4,'omega',1.2,dict(scene='end',win=True),None)]
DELAY={5:1.5,6:.45,7:.5,8:.35} # seconds of guard before the move plays
JS=r"""
window.setup=async()=>{let sd=11;Math.random=()=>(sd=(sd*16807)%2147483647)/2147483647;const f=new FontFace('Arena','url(/fonts/BarlowCondensed-ExtraBoldItalic.woff)');await f.load();document.fonts.add(f);const g=new FontFace('Inter','url(/fonts/Inter-latin.woff2)',{weight:'100 900'});await g.load();document.fonts.add(g);
 window.a=await createArena({quality:2});a.manual();a.setTight(.66);document.getElementById('h').append(a.canvas);window.c2=document.createElement('canvas');c2.width=720;c2.height=1280;window.X=c2.getContext('2d');window.hits=[];a.setSound(p=>hits.push([T,p]));window.T=0;};
const E=(t,a,b)=>Math.min(1,Math.max(0,(t-a)/(b-a))),pop=(t,a)=>{const k=E(t,a,a+.22);return k<=0?0:1+Math.pow(1-k,3)*1.1};
window.word=(s,y,size,t,a,o={})=>{const k=pop(t,a);if(!k||(o.end&&t>o.end))return;X.save();X.globalAlpha=E(t,a,a+.12)*(o.end?1-E(t,o.end-.15,o.end):1);X.translate(360,y);X.scale(k,k);X.font=`800 ${size}px Arena`;X.textAlign='center';let w=X.measureText(s.toUpperCase()).width;if(w>670){size*=670/w;X.font=`800 ${size}px Arena`;}X.shadowColor='rgba(0,0,0,.85)';X.shadowBlur=26;X.shadowOffsetY=6;const g=X.createLinearGradient(0,-size*.72,0,0);if(o.white){g.addColorStop(0,'#fff');g.addColorStop(1,'#dfe9f7')}else{g.addColorStop(0,'#fff');g.addColorStop(.45,'#ffe1a1');g.addColorStop(.55,'#ff9a3a');g.addColorStop(1,'#ffd27a')}X.fillStyle=g;X.fillText(s.toUpperCase(),0,0);X.restore();};
window.card=(t,t0,pick)=>{const q=['A','B','C','D'],o=['Severe diarrhoea','Methanol poisoning','Lactic acidosis','Diabetic ketoacidosis'];const k=E(t,t0,t0+.3),e=1-Math.pow(1-k,3);if(!k)return;X.save();X.globalAlpha=e*(1-E(t,9.55,9.8));X.translate(0,(1-e)*80);X.shadowColor='rgba(0,0,0,.6)';X.shadowBlur=40;X.fillStyle='#fffdf8';X.beginPath();X.roundRect(44,838,632,394,28);X.fill();X.shadowBlur=0;X.fillStyle='#141b2a';X.font='650 29px Inter';X.fillText('Which condition causes a normal',76,894);X.fillText('anion gap metabolic acidosis?',76,932);for(let i=0;i<4;i++){const y=962+i*64,on=t>pick&&i===0;X.fillStyle=on?'#d9f2e4':'#fff';X.strokeStyle=on?'#1c8a57':'#d9d5cc';X.lineWidth=on?3:1.6;X.globalAlpha=e*(1-E(t,9.55,9.8))*(t>pick&&!on?.45:1);X.beginPath();X.roundRect(72,y,576,54,14);X.fill();X.stroke();X.fillStyle='#141b2a';X.beginPath();X.roundRect(84,y+11,32,32,8);X.fill();X.fillStyle='#fff';X.font='700 18px Inter';X.textAlign='center';X.fillText(q[i],100,y+34);X.textAlign='left';X.fillStyle=on?'#0f6b41':'#141b2a';X.font=(on?'700':'500')+' 24px Inter';X.fillText(o[i],134,y+36);}X.restore();};
window.over=(t)=>{
 if(t<4.2){const g=X.createLinearGradient(0,760,0,1280);g.addColorStop(0,'rgba(3,6,14,0)');g.addColorStop(1,'rgba(3,6,14,.9)');X.fillStyle=g;X.fillRect(0,760,720,520);}
 word('You know medicine.',1130,112,t,.35,{end:1.7});word('Prove it.',1130,190,t,3.2,{end:4.2});
 if(t>=1.7&&t<2.4){};if(t>=1.7&&t<3.1)word('So do they.',1130,150,t,1.75,{end:3.1});
 word('Mortal',235,215,t,4.55,{end:6.4});word('Rounds',415,215,t,4.8,{end:6.4});word('Medical quiz duels',1120,78,t,5.2,{end:6.4,white:1});
 if(t>=6.4&&t<9.8){word('Same 5 questions',150,92,t,6.5,{end:9.8,white:1});word('for both of you',238,92,t,6.75,{end:9.8,white:1});card(t,6.5,7.75);}
 if(t>=9.8&&t<12.3){word('They answer right,',1070,84,t,9.95,{end:12.3,white:1});word('you get hit',1190,128,t,10.3,{end:12.3});}
 if(t>=12.3&&t<15){word('Answer faster,',1070,92,t,12.4,{end:15,white:1});word('hit harder',1190,140,t,12.8,{end:15});}
 word('K.O.',420,300,t,window.KO||17,{end:19.7});
 if(t>19.7){const k=E(t,19.7,20.2);X.fillStyle=`rgba(3,6,14,${.62*k})`;X.fillRect(0,0,720,1280);word('Mortal',400,220,t,19.9);word('Rounds',590,220,t,20.1);word('Fight a doctor who is online now,',820,60,t,20.6,{white:1});word('a friend, or a bot',890,60,t,20.75,{white:1});word('Free. No sign-up.',1010,82,t,21.2);word('med100.thetract.org',1130,84,t,21.6,{white:1});}
};
window.frame=(t,dt,flash)=>{T=t;a.step(dt);a.render();X.setTransform(1,0,0,1,0,0);X.globalAlpha=1;X.drawImage(a.canvas,0,0,720,1280);if(flash>0){X.fillStyle=`rgba(255,255,255,${flash})`;X.fillRect(0,0,720,1280)}over(t);return c2.toDataURL('image/jpeg',.92)};
"""
class Hd(http.server.SimpleHTTPRequestHandler):
    def translate_path(s,p): p=p.split('?')[0]; return '/tmp/a3/t.html' if p=='/t.html' else R+p
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),Hd);threading.Thread(target=srv.serve_forever,daemon=True).start()
mode=sys.argv[1];sel=[int(x) for x in sys.argv[2].split(',')];hits={}
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);p=b.new_page(viewport={'width':800,'height':1300})
    p.on('pageerror',lambda e:print('E',e));p.goto(f'http://127.0.0.1:{srv.server_port}/t.html');p.wait_for_function('window.ok');p.evaluate("()=>{const s=document.createElement('script');s.textContent="+json.dumps(JS)+";document.body.append(s)}");p.evaluate('setup()')
    for i in sel:
        t0,t1,st,foe,pre,view,shot=SH[i]
        p.evaluate("""async([st,foe,pre,shot,view,i,delay])=>{await a.setFighters('red',foe);a.setStage(st);a.resize(720,1280);hits=[];if(!shot&&view.scene!=='enter'){a.show({key:'i'+i,scene:'idle'});for(let s=0;s<pre;s+=1/60)a.step(1/60);}else{a.show({key:'v'+i,...view});if(shot){a.shotTo(shot);for(let s=0;s<pre;s+=1/60)a.step(1/60);}}a.render();}""",[st,foe,pre,shot,view,i,DELAY.get(i)])
        n0,n1=round(t0*30),round(t1*30);shown=i not in DELAY
        ff=None
        if mode=='r': ff=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-c:v','mjpeg','-framerate','30','-i','-','-c:v','libx264','-crf','20','-preset','medium','-pix_fmt','yuv420p','-r','30',f'/tmp/a3/v{i}.tmp.mp4'],stdin=subprocess.PIPE)
        ts=time.time()
        for n in range(n0,n1):
            t=n/30
            if not shown and t>=t0+DELAY[i]: p.evaluate("([v,i])=>a.show({key:'v'+i,...v})",[view,i]);shown=True
            keep=mode=='r' or (n-n0)%int(sys.argv[3])==0
            if keep:
                u=p.evaluate('([t,f])=>frame(t,1/30,f)',[t,max(0,.7-(t-t0)*6) if i else 0]);j=base64.b64decode(u.split(',')[1])
                if ff: ff.stdin.write(j)
                else: open(f'/tmp/a3/p_{i}_{n:04d}.jpg','wb').write(j)
            else: p.evaluate('t=>{T=t;a.step(1/30)}',t)
        hits[i]=p.evaluate('hits');print(i,'frames',n1-n0,round(time.time()-ts,1),'s hits',hits[i],flush=True)
        if ff: ff.stdin.close();ff.wait();os.replace(f'/tmp/a3/v{i}.tmp.mp4',f'/tmp/a3/v{i}.mp4')
    b.close()
