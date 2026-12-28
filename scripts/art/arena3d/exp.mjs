// FBX -> raw json dumps: bind matrices, geometry, cheer animation
globalThis.window=globalThis;globalThis.self=globalThis;globalThis.document={createElementNS:()=>({addEventListener(){},removeEventListener(){},set src(v){}})};
const THREE=await import('/tmp/g3/three.js/build/three.module.js');
import fs from 'node:fs';
const {FBXLoader}=await import('/tmp/g3/three.js/examples/jsm/loaders/FBXLoader.js');
const {mergeVertices}=await import('/tmp/g3/three.js/examples/jsm/utils/BufferGeometryUtils.js');
const load=f=>{const b=fs.readFileSync(f);return new FBXLoader().parse(b.buffer.slice(b.byteOffset,b.byteOffset+b.length),'')};
const P='/tmp/g3/rocketbox/Assets/';fs.mkdirSync('/tmp/g3/out',{recursive:true});
for(const [k,n] of Object.entries({m1:'Medical_Male_01',m2:'Medical_Male_02',m3:'Medical_Male_03',m4:'Medical_Male_04',f2:'Medical_Female_02'})){
 const o=load(`${P}Avatars/Professions/${n}/Export/${n}.fbx`);o.updateMatrixWorld(true);let m;o.traverse(x=>{if(x.isSkinnedMesh)m=x});
 const bones=m.skeleton.bones.map((b,i)=>({n:b.name,p:m.skeleton.bones.indexOf(b.parent),m:m.skeleton.boneInverses[i].clone().invert().toArray()}));
 const g=m.geometry.clone();g.applyMatrix4(m.matrixWorld);
 const mats=[].concat(m.material).map(x=>x.name.replace(/^.*?_/,''));const parts=[];
 mats.forEach((mn,mi)=>{const idx=[];for(const r of g.groups)if(r.materialIndex==mi)for(let i=r.start;i<r.start+r.count;i++)idx.push(i);
  const s=new THREE.BufferGeometry();for(const a of ['position','normal','uv','skinIndex','skinWeight']){const A=g.attributes[a],z=A.itemSize,d=new Float32Array(idx.length*z);idx.forEach((v,i)=>{for(let c=0;c<z;c++)d[i*z+c]=A.array[v*z+c]});s.setAttribute(a,new THREE.BufferAttribute(d,z))}
  const w=mergeVertices(s,1e-3);parts.push({mat:mn,index:[...w.index.array],...Object.fromEntries(['position','normal','uv','skinIndex','skinWeight'].map(a=>[a,[...w.attributes[a].array].map(v=>+v.toFixed(5))]))});console.log(k,mn,idx.length/3,'tris',w.attributes.position.count,'v')});
 fs.writeFileSync(`/tmp/g3/out/${k}.json`,JSON.stringify({bones,parts}));
}
for(const c of ['m_cheer_01','m_cheer_03','m_idle_angry_01']){const o=load(`${P}Animations/all_animations_max_motextr_static/${c}.max.fbx`);const mx=new THREE.AnimationMixer(o);const a=o.animations[0];mx.clipAction(a).play();const names=[];o.traverse(n=>{if(n.isBone&&!/Nub/.test(n.name))names.push(n)});const fr=[];for(let t=0;t<a.duration;t+=1/30){mx.setTime(t);o.updateMatrixWorld(true);fr.push(names.map(n=>{const q=new THREE.Quaternion(),p=new THREE.Vector3(),s=new THREE.Vector3();n.matrixWorld.decompose(p,q,s);return [...q.toArray(),...p.toArray()].map(v=>+v.toFixed(4))}))}
 fs.writeFileSync(`/tmp/g3/out/${c}.json`,JSON.stringify({names:names.map(n=>n.name),fr}));console.log(c,fr.length)}
