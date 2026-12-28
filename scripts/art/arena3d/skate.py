exec(open('/tmp/a3/shot.py').read().split("with sync_playwright() as pw:")[0].replace("jobs=[json.loads(a) for a in sys.argv[5:]]","jobs=[]"))
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);p=b.new_page()
    p.on('pageerror',lambda e:print('E',e));p.goto(f'http://127.0.0.1:{srv.server_port}/t.html');p.wait_for_function('window.ok')
    r=p.evaluate("""async()=>{let sd=7;Math.random=()=>(sd=(sd*16807)%2147483647)/2147483647;const a=await createArena({quality:0});a.manual();await a.setFighters('red','cobalt');a.setStage(0);a.resize(64,48);const out={};
     a.show({key:'x',scene:'idle'});const L={};const st={};
     const seg=['L_Toe0','R_Toe0','L_Foot','R_Foot','Pelvis','Spine2','Head','L','R','L_Calf','R_Calf'];const H={};
     for(let t=0;t<40;t+=1/60){a.step(1/60);const f=a.me;(H.on=H.on||[]).push([+(f.feet[0].on),+(f.feet[1].on),f.feet[0].step<1?1:0,f.feet[1].step<1?1:0,f.sink]);for(const k of seg){const q=f.pos(k);(H[k]=H[k]||[]).push([q.x,q.y,q.z]);}}
     return H}""")
    import numpy as np
    H={k:np.array(v) for k,v in r.items()}
    on=H['on'];print('steps',int((np.diff(on[:,2:4],axis=0)>0).sum()),'in 40 s; sink max cm',100*on[:,4].max())
    for i,s in enumerate('LR'):
        an=H[f'{s}_Foot'];m=(on[1:,i]>0)&(on[:-1,i]>0);vv=np.linalg.norm(np.diff(an[:,[0,2]],axis=0),axis=1)*60;print(s,'locked %.0f%%'%(100*m.mean()),'slide while locked %.3f m/s p99 %.3f'%(vv[m].mean(),np.percentile(vv[m],99)))
    for s in 'LR':
        t=H[f'{s}_Toe0'];v=np.linalg.norm(np.gradient(t[:,[0,2]],axis=0),axis=1)*60;low=t[:,1]<np.percentile(t[:,1],25)+.015
        print(s,'toe: planted %.0f%%'%(100*low.mean()),'slide while planted m/s mean %.2f p90 %.2f'%(v[low].mean(),np.percentile(v[low],90)),'height range cm',(100*np.ptp(t[:,1])).round(1))
    for k in('Pelvis','Spine2','Head','L','R'): q=H[k];print(k,'range cm x/y/z',(100*(np.percentile(q,97,axis=0)-np.percentile(q,3,axis=0))).round(1),'mean speed',round(float(np.linalg.norm(np.diff(q,axis=0),axis=1).mean()*60),2))
    tw=H['Spine2']-H['Pelvis'];hd=H['Head']-H['Spine2'];ang=lambda a:np.degrees(np.arccos(np.clip((a/np.linalg.norm(a,axis=1)[:,None])@(a.mean(0)/np.linalg.norm(a.mean(0))),-1,1)));print('torso bend deg p90',np.percentile(ang(tw),90).round(1),'neck',np.percentile(ang(hd),90).round(1))
    b.close()
