// The Mortal Rounds arena in real-time 3D. One canvas lives for the whole visit and is moved into
// whichever cabinet is on screen; fight.js keeps drawing the HUD and the questions around it.
import * as T from '../../vendor/three.js';
import { makeFighter, CAST } from './rig.js';
import { makeStage } from './stages3d.js';
import { makePost } from './post.js';
import { makeFinishers } from './finish.js';

const REST = 0.84; // each fighter's distance from the centre
const MOVES = { // clip, contact second(s), striking limb, power, speed
  combo: { hits: [[0.2, 'L', 0.45], [0.533, 'R', 0.85]], from: 0, rate: 1 },
  heavy: { hits: [[0.6, 'R', 1.15]], from: 0.12, rate: 1.05 },
  side: { hits: [[0.545, 'R_Foot', 1.05]], from: 0.1, rate: 1.1, body: true },
  high: { hits: [[0.4, 'R_Foot', 1.15]], from: 0.05, rate: 1.05 },
  round: { hits: [[0.5, 'R_Foot', 1.3]], from: 0.06, rate: 1.05 },
};
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const ease = (t) => t * t * (3 - 2 * t), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

function floorMaterial(mood, refl, quality) {
  const f = mood.floor, m = new T.MeshStandardMaterial({ map: f.map, color: 0xbfc4c8, roughness: f.rough, metalness: 0.05, envMapIntensity: quality ? 0.35 : 0.9 });
  if (!quality) return m;
  const U = { rT: { value: refl.rt.texture }, rM: { value: refl.mat }, wet: { value: f.wet }, tm: { value: 0 }, rip: { value: f.ripple ? 1 : 0 } }; m.userData.U = U;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform mat4 rM;varying vec4 rP;varying vec3 wP;').replace('#include <project_vertex>', '#include <project_vertex>\nvec4 wq=modelMatrix*vec4(transformed,1.);wP=wq.xyz;rP=rM*wq;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      uniform sampler2D rT;uniform float wet,tm,rip;varying vec4 rP;varying vec3 wP;
      float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float nn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}
      vec2 drops(vec2 p){vec2 r=vec2(0.);for(int k=0;k<2;k++){vec2 g=floor(p*2.6+float(k)*7.3),f=fract(p*2.6+float(k)*7.3)-.5;float h=hh(g+float(k)*3.1),t=fract(tm*1.3+h);vec2 c=f-(vec2(hh(g+5.),hh(g+9.))-.5)*.5;float d=length(c),w=sin((d-t*.45)*70.)*smoothstep(.06,0.,abs(d-t*.45))*(1.-t);r+=c/max(d,.01)*w;}return r;}`)
      .replace('#include <opaque_fragment>', `
      vec2 ruv=rP.xy/rP.w;vec2 j=vec2(nn(wP.xz*5.)-.5,nn(wP.xz*5.+9.)-.5)*.016+(vec2(nn(wP.xz*46.)-.5,nn(wP.xz*46.+3.)-.5))*.011;if(rip>.5)j+=drops(wP.xz)*.012;
      vec3 rr=vec3(0.);float ww=0.;for(int k=-2;k<=2;k++){float fk=float(k);vec2 o=vec2(fk*.0022,fk*.0065)*(1.6-wet);float w=1.-abs(fk)*.22;rr+=texture2D(rT,ruv+j+o).rgb*w;ww+=w;}rr/=ww;
      float vf=1.-clamp(dot(normalize(vViewPosition),normal),0.,1.);float fr=.06+.94*pow(vf,3.2);float pud=mix(.55,1.,smoothstep(.35,.62,nn(wP.xz*.9+4.)));
      outgoingLight=mix(outgoingLight,min(rr,vec3(6.)),clamp(fr*wet*pud*1.15,0.,.85));
      #include <opaque_fragment>`);
  };
  return m;
}

export async function createArena({ quality = 2, onLost, onPace = null, calm = false } = {}) {
  const canvas = document.createElement('canvas'); canvas.className = 'cb-gl'; canvas.setAttribute('aria-hidden', 'true');
  const r = new T.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance', stencil: false });
  r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.toneMapping = T.NoToneMapping; r.info.autoReset = false;
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); if (dead) return; dead = true; onLost && onLost(); });
  let dead = false, q = quality, ratio = 1;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(32, 1.6, 0.1, 120), post = makePost(r, quality);
  scene.fog = new T.FogExp2(0x0, 0.02); scene.background = new T.Color(0x05070b);
  const key = new T.SpotLight(0xffffff, 40, 0, 0.62, 0.7, 1.6), hemi = new T.HemisphereLight(0xffffff, 0x222222, 0.6), rimL = new T.SpotLight(0xffffff, 20, 0, 0.7, 0.8, 1.5), rimR = new T.SpotLight(0xffffff, 20, 0, 0.7, 0.8, 1.5), boom = new T.PointLight(0xffd9a0, 0, 5, 1.8), face = new T.DirectionalLight(0xfff1e4, 0.5);
  key.castShadow = true; key.shadow.mapSize.setScalar(q > 1 && matchMedia('(min-width:900px)').matches ? 2048 : 1024); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.018; key.shadow.radius = 3; key.shadow.camera.near = 2; key.shadow.camera.far = 11;
  rimL.position.set(-3.4, 2.9, -3); rimR.position.set(3.4, 2.9, -3); face.position.set(0.6, 2.4, 6);
  for (const l of [key, rimL, rimR]) { l.target.position.set(0, 0.9, 0); scene.add(l, l.target); } scene.add(hemi, boom, face);

  // mirrored view for the floor
  const refl = { rt: new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: 0 }), mat: new T.Matrix4(), cam: new T.PerspectiveCamera() }; refl.cam.matrixAutoUpdate = false;
  const BIAS = new T.Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1), FLIP = new T.Matrix4().makeScale(1, -1, 1);
  let stage = null, stageN = -1, floor = null, env = null;
  const pm = new T.PMREMGenerator(r);

  function setStage(n) {
    if (n === stageN) return; stageN = n;
    if (stage) { scene.remove(stage.group, floor); stage.dispose(); floor.geometry.dispose(); floor.material.dispose(); env && env.dispose(); }
    stage = makeStage(n); const m = stage.mood; scene.add(stage.group);
    const s = m.floor.size || 22; floor = new T.Mesh(new T.PlaneGeometry(s, s).rotateX(-Math.PI / 2), floorMaterial(m, refl, q)); floor.position.set(0, 0, m.floor.size ? 0 : -1); floor.receiveShadow = true; scene.add(floor);
    key.color.set(m.key[0]); key.intensity = m.key[1] * 1.9; key.position.set(...m.key[2]); rimL.color.set(m.rimL[0]); rimL.intensity = m.rimL[1] * 2.1; rimR.color.set(m.rimR[0]); rimR.intensity = m.rimR[1] * 2.1; hemi.color.set(m.hemi[0]); hemi.groundColor.set(m.hemi[1]); hemi.intensity = m.hemi[2] * 0.7;
    scene.fog.color.set(m.fog[0]); scene.fog.density = m.fog[1]; scene.background.set(m.fog[0]); post.U.grade.value.set(...m.grade); post.U.exp.value = m.exposure * 1.08;
    // reflections come from the room itself
    const vis = [me, op].filter(Boolean); vis.forEach((f) => { f.root.visible = false; }); scene.environment = null; floor.visible = false; stage.tick(0.4);
    const hold = scene.fog; scene.fog = null; env = pm.fromScene(scene, 0.03, 0.1, 100, { position: V(0, 1.3, 0.4) }); scene.fog = hold; scene.environment = env.texture; scene.environmentIntensity = 0.55; floor.visible = true; vis.forEach((f) => { f.root.visible = true; });
  }

  // ---- fighters ----
  let last = '', me = null, op = null, names = ['', ''], blobs = [];
  const blobTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, 'rgba(0,0,0,.72)'); g.addColorStop(0.5, 'rgba(0,0,0,.3)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new T.CanvasTexture(c); })();
  async function setFighters(a, b) {
    if (names[0] === a && names[1] === b && me && op) return;
    const want = [a, b]; names = want;
    const [A, B] = await Promise.all([me && me.who === a ? me : makeFighter(a, 'me', q), op && op.who === b ? op : makeFighter(b, 'opp', q)]);
    if (names !== want) { if (A !== me) A.dispose(); if (B !== op) B.dispose(); return; }
    if (me && me !== A) me.dispose(); if (op && op !== B) op.dispose(); me = A; op = B; scene.add(me.root, op.root);
    while (blobs.length < 4) { const m = new T.Mesh(new T.PlaneGeometry(0.42, 0.42).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); m.renderOrder = 1; blobs.push(m); scene.add(m); }
    for (const f of [me, op]) { f.x = f.tx = f === me ? -REST : REST; f.vx = 0; f.dir = f === me ? 1 : -1; f.root.position.x = f.x; f.root.traverse((o) => { if (o.isMesh) { o.castShadow = true; } }); }
    last = ''; frames = 0;
  }

  // ---- particles, shockwave, glove trails ----
  const N = 260, pp = new Float32Array(N * 3), pc = new Float32Array(N * 4), ps = new Float32Array(N), P = Array.from({ length: N }, () => ({ l: 0 })); let pi = 0;
  // each spark is a streak: a quad stretched along its own movement
  const pv = new Float32Array(N * 3), pg = new T.BufferGeometry(), quad4 = [];
  { const co = new Float32Array(N * 12), ix = []; for (let i = 0; i < N; i++) { co.set([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0], i * 12); const b = i * 4; ix.push(b, b + 1, b + 2, b, b + 2, b + 3); } pg.setAttribute('position', new T.BufferAttribute(co, 3)); pg.setIndex(ix); }
  for (const [n, a, k] of [['o', pp, 3], ['v', pv, 3], ['c', pc, 4], ['s', ps, 1]]) { const A4 = new Float32Array(N * 4 * k), at4 = new T.BufferAttribute(A4, k); pg.setAttribute(n, at4); quad4.push(() => { for (let i = 0; i < N; i++) for (let q = 0; q < 4; q++) for (let c = 0; c < k; c++) A4[(i * 4 + q) * k + c] = a[i * k + c]; at4.needsUpdate = true; }); }
  const pmat = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, uniforms: { h: { value: 500 } },
    vertexShader: 'attribute vec3 o,v;attribute vec4 c;attribute float s;varying vec4 k;varying vec2 q;void main(){k=c;q=position.xy+.5;vec4 a=modelViewMatrix*vec4(o,1.),b=modelViewMatrix*vec4(o-v*.03,1.);vec2 d=a.xy-b.xy;float l=length(d);d=l>.0005?d/l:vec2(1.,0.);vec4 p=mix(b,a,q.x);p.xy+=d*(q.x-.5)*s+vec2(-d.y,d.x)*position.y*s;gl_Position=projectionMatrix*p;if(s<=0.)gl_Position=vec4(2.,2.,2.,1.);}',
    fragmentShader: 'varying vec4 k;varying vec2 q;void main(){float y=1.-abs(q.y-.5)*2.;float a=y*y*smoothstep(0.,.85,q.x)*smoothstep(1.,.9,q.x);gl_FragColor=vec4(k.rgb*k.a*a,1.);}' });
  const pts = new T.Mesh(pg, pmat); pts.frustumCulled = false; scene.add(pts);
  const spark = (p, v, col, life, size, grav = 9, drag = 2) => { const o = P[pi]; pi = (pi + 1) % N; Object.assign(o, { p: p.clone().addScaledVector(v, 0.02), v, col: new T.Color(col), l: life, L: life, size, grav, drag }); };
  const ringM = new T.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { t: { value: 1 }, rr: { value: 0 }, c: { value: new T.Color(1, 0.8, 0.5) } }, vertexShader: 'varying vec2 u;void main(){u=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;uniform float t,rr;uniform vec3 c;float hs(float x){return fract(sin(x*91.7+rr*13.)*4375.5);}void main(){float d=length(u)*2.,a=atan(u.y,u.x)+rr;float e=1.-t;float r=smoothstep(.05*e+.006,0.,abs(d-pow(t,.42)*.94))*e*e*.55;float z=a/6.2832*13.,id=floor(z),f=abs(fract(z)-.5)*2.;float L=(.28+.72*hs(id))*min(1.,.35+t*5.);float w=mix(.05,.42,smoothstep(L,0.,d));float s=smoothstep(w,0.,f)*smoothstep(L,L*.25,d)*max(0.,1.-t*2.7);float core=exp(-d*d*190.)*max(0.,1.-t*5.)*.8;gl_FragColor=vec4(c*(r+s*1.8+core),1.);}' });
  const ring = new T.Mesh(new T.PlaneGeometry(1.7, 1.7), ringM); ring.visible = false; ring.renderOrder = 9; scene.add(ring); let ringT = 9;
  const TR = 16, trailG = new T.BufferGeometry(), tv = new Float32Array(TR * 6), ta = new Float32Array(TR * 2), ti = []; for (let i = 0; i < TR - 1; i++) ti.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); trailG.setIndex(ti); trailG.setAttribute('position', new T.BufferAttribute(tv, 3)); trailG.setAttribute('a', new T.BufferAttribute(ta, 1));
  const trailM = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { c: { value: new T.Color() } }, vertexShader: 'attribute float a;varying float k;void main(){k=a;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying float k;uniform vec3 c;void main(){gl_FragColor=vec4(c*k*k*1.5,1.);}' });
  const trail = new T.Mesh(trailG, trailM); trail.frustumCulled = false; scene.add(trail); let tq = [], tOwner = null, tLimb = 'R', tUntil = 0;

  function impact(p, power, who, dir) {
    const col = who.cast.robot ? 0x9fd8ff : 0xffc27a, n = Math.round(26 + power * 34);
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, e = (Math.random() - 0.35) * 2.2, s = (1.5 + Math.random() * 5.5) * (0.6 + power * 0.5); spark(p, V(dir * s * (0.35 + Math.random() * 0.8), Math.sin(a) * s * 0.55 + e, Math.cos(a) * s * 0.5), i % 4 ? col : 0xffffff, 0.22 + Math.random() * 0.5, 0.012 + Math.random() * 0.022, 9, 2.2); }
    if (!who.cast.robot) for (let i = 0; i < 16; i++) spark(p, V(dir * (0.6 + Math.random() * 2.4), 0.6 + Math.random() * 2.2, (Math.random() - 0.5) * 2), 0x9fc4d8, 0.5 + Math.random() * 0.4, 0.012, 7, 1); // sweat
    ring.position.copy(p); ring.visible = true; ringT = 0; ringM.uniforms.rr.value = Math.random() * 6.28; ringM.uniforms.c.value.set(who.cast.robot ? 0x9fd8ff : 0xffcf8a); ring.scale.setScalar(0.62 + power * 0.45);
    boom.position.copy(p); boom.position.z += 0.5; boom.intensity = (who.cast.robot ? 1.3 : 2.2) * power; boom.color.set(col);
    if (!calm) { shake = Math.max(shake, 0.05 * power + 0.02); stop = 0.06 + power * 0.065; ca = 0.04 * power; } hurt = who; hurtP = power; const h = p.clone().project(cam); post.U.hit.value.set(h.x * 0.5 + 0.5, h.y * 0.5 + 0.5);
  }

  // ---- choreography ----
  let hurt = null, hurtP = 0, now = 0, q0 = [], shake = 0, stop = 0, ca = 0, slow = 1, slowT = 1, flash = 0, bar = 0, barT = 0, shot = null, shotAt = 0, dust = 0;
  let rt = 0, rq = [], fin = null, cine = null, cineAt = 0, ended = false, hooks = {}, xrOn = false, gl = 0, tWide = 0.055, room = false, crtTo = 0, cuts2 = [null, null];
  const real = (d, f) => { rq.push({ t: rt + d, f }); rq.sort((a, b) => a.t - b.t); };
  let inSpar = false; const at = (d, f) => { q0.push({ t: now + d, f, play: inSpar }); q0.sort((a, b) => a.t - b.t); };
  const reachMemo = new Map();
  const scuff = (B, dir, pw) => { for (let i = 0; i < 12 * pw; i++) spark(V(B.x + (Math.random() - 0.5) * 0.4, 0.03, (Math.random() - 0.5) * 0.5), V(-dir * Math.random() * 0.8, 0.3 + Math.random() * 0.7, (Math.random() - 0.5) * 0.9), 0x12161a, 0.35 + Math.random() * 0.3, 0.03, 1.5, 3); }; // scuffed dust
  function strike(A, B, name, { ko = false, delay = 0 } = {}) {
    const M = MOVES[name], main = M.hits[M.hits.length - 1], k = `${A.who}|${A.side}|${name}`;
    if (!reachMemo.has(k)) { A.clear(0.001); reachMemo.set(k, M.hits.map(([t, l]) => A.reach(name, t, l))); }
    const rc = reachMemo.get(k)[M.hits.length - 1], first = M.hits[0][0];
    const len = A.clipLen(name) - M.from;
    at(delay, () => {
      if (B.busy() && !ko) B.clear(0.09); // nobody ducks under a hit that lands
      A.aims = M.body ? null : M.hits.map(([t, l]) => ({ limb: l, t: now + (t - M.from) / M.rate, B })).filter((x) => x.limb.length === 1);
      A.play(name, { from: M.from, speed: M.rate, fade: 0.09, out: 0.26 }); A.energy = 1;
      // stand where the limb lands on the head or chest
      const hd = M.body ? 0 : clamp((B.pos('Head', V()).x - B.x) * B.dir - 0.04, 0, 0.45) * 0.9, bx = B.tx - A.dir * hd, gap = rc.x + (M.body ? 0.10 : 0.07) * B.scale; A.tx = bx - A.dir * Math.max(M.body ? 0.72 : 0.8, gap); A.stiff = 46; A.tw = { a: A.x, t: 0, d: (first - M.from) / M.rate };
      tOwner = A; tLimb = main[1]; tUntil = now + (main[0] - M.from) / M.rate + 0.12; tWide = 0.055; tq = []; trailM.uniforms.c.value.set(A.cast.rim); A.leather.emissiveIntensity = 0.0; A.charge = 1; A.turnTo = 0.08; B.turnTo = 0.16;
      if (ko) shotTo('ko', 0);
    });
    M.hits.forEach(([t, limb, pw], i) => at(delay + (t - M.from) / M.rate, () => {
      const p = A.pos(limb, V()), last = i === M.hits.length - 1, head = B.pos(M.body ? 'Spine2' : 'Head', V()); if (!M.body) head.y += 0.06;
      p.lerp(head, 0.45); p.z = Math.max(p.z, head.z) + 0.1; p.x -= A.dir * 0.05;
      impact(p, pw * (ko && last ? 1.35 : 1), B, A.dir); sound && sound(pw);
      if (ko && last) { B.play(name === 'high' ? 'fall2' : 'ko', { from: 0.1, speed: name === 'high' ? 1.35 : 1.0, fade: 0.1, hold: true }); B.ko = true; B.knock(0.5); B.tx = B.x + A.dir * 0.35; B.stiff = 5; slow = 0.16; slowT = 0.16; flash = calm ? 0 : 0.3; at(0.1, () => { slowT = 0.3; }); shotTo('koOver', 0); at(0.3, () => shotTo('ko', 0)); at(0.42, () => { slowT = 1; }); at(0.62, () => { dust = 1; shake = Math.max(shake, 0.05); for (let n = 0; n < 40; n++) { const a = Math.random() * 6.28; spark(V(B.x + A.dir * 0.5 + Math.cos(a) * 0.3, 0.05, Math.sin(a) * 0.35), V(Math.cos(a) * (0.6 + Math.random() * 1.3), 0.3 + Math.random() * 0.7, Math.sin(a) * 1.1), 0x5d6a78, 0.8 + Math.random() * 0.6, 0.05, 0.6, 3); } }); }
      else { if (!M.body && pw >= 0.8) at(0.05, () => B.play('reel', { from: 0.06, speed: 1.1, fade: 0.06, out: 0.34 })); if (pw > 1 && shot === 'hit') { shotTo('low', 0); at(0.75, () => { if (shot === 'low') shotTo('base', 0); }); } B.knock((M.body ? 1.1 : 1.5) * pw * (M.body ? -0.6 : 1), (limb[0] === 'L' ? -1 : 1) * 0.8); if (last) { B.tx = B.x + A.dir * 0.36 * pw; B.stiff = 22; scuff(B, A.dir, pw); } }
    }));
    const end = delay + len / M.rate - 0.1; at(end, () => { if (!A.ko) { A.tx = -A.dir * REST; A.stiff = 9; } if (!B.ko) { B.tx = -B.dir * REST; B.stiff = 9; } A.charge = 0; A.turnTo = B.turnTo = 0.3; });
    return end;
  }
  fin = makeFinishers({ scene, cam, at, real, spark,
    slow: (v, snap) => { slowT = v; if (snap) slow = v; }, film: (f, blend) => { cine = f; cineAt = rt; shot = 'film'; cut = blend ? blend : 'snap'; },
    hit: (p, pw, who, dir, quiet) => { impact(p, pw, who, dir); stop = Math.min(stop, 0.05); if (!quiet || pw > 1) sound && sound(pw); }, sfx: (k, p) => sound && sound(p, k),
    flash: (v) => { flash = calm ? 0 : v; }, ca: (v) => { ca = v; }, shake: (v) => { if (!calm) shake = Math.max(shake, v); }, glitch: (v) => { gl = v; }, now: () => now, cut: (i, v) => { cuts2[i] = v; }, crt: (v) => { crtTo = v; }, room: (on) => { room = on; stage.group.visible = !on; floor.visible = !on; }, xray: (v) => { xrOn = !!v; },
    trail: (who, limb, dur, wide) => { if (!who) { tOwner = null; tq = []; return; } tOwner = who; tLimb = limb; tUntil = now + dur; tWide = wide; tq = []; trailM.uniforms.c.value.set(who.cast.rim); },
    say: (t) => hooks.say && hooks.say(t), end: () => { barT = 0; ended = true; hooks.done && hooks.done(); } });
  function reset() { q0 = []; rq = []; fin.stop(); xrOn = false; gl = 0; crtTo = 0; cuts2 = [null, null]; post.U.crt.value = 0; room = false; if (stage) { stage.group.visible = true; floor.visible = true; } for (const f of [me, op]) if (f) Object.assign(f, { y: 0, vy: 0, vx: 0, z: 0, zt: 0, air: false, lift: null, land: null }); slow = slowT = 1; stop = 0; flash = 0; for (const f of [me, op]) if (f) { f.frozen = false; f.ko = false; f.aims = null; f.tw = null; f.clear(0.25); f.tx = -f.dir * REST; f.stiff = 9; f.energy = 1; f.charge = 0; f.turnTo = 0.3; } }

  // ---- camera: named shots, eased between ----
  const lookAt = V(0, 1, 0), camP = V(0, 1.3, 5), camL = V(0, 1, 0); let cut = true, fovNow = 32, tight = 1;
  function shotTo(name, blend = 0.6) { if (shot === name) return; shot = name; shotAt = now; cut = blend === 0 ? 'snap' : blend; }
  function wanted() {
    const asp = cam.aspect, t = now - shotAt, tall = me && op ? Math.max(0, me.scale - 1, op.scale - 1) * 1.5 : 0, mid = me && op ? (me.x + op.x) / 2 : 0, wide = Math.max(1, 1.62 / asp) * tight, near = Math.max(1, 1.34 / asp) * tight * (me && op ? Math.max(1, 0.35 + 0.68 * Math.max(me.scale, op.scale)) : 1);
    const base = { p: V(mid * 0.5 + Math.sin(now * 0.23) * 0.2, 0.86 + Math.sin(now * 0.31) * 0.05, 3.4 * near), l: V(mid * 0.6, 1.05 + tall, 0), f: 38 };
    if (!me) return base;
    if (shot === 'film' && cine) return cine(rt - cineAt);
    if (shot === 'enter') { const e = ease(clamp(t / 1.35)); return { p: V(-2.3 + e * 2.9, 0.42 + e * 0.7, 3.0 + e * 1.4 * wide), l: V(-0.55 + e * 0.6, 1.22 - e * 0.15, 0), f: 34 }; }
    if (shot === 'versus') { const e = ease(clamp(t / 1.0)); return { p: V(0.5 - e * 0.5, 0.8 + e * 0.1, (2.9 + e * 0.5) * near), l: V(0, 1.05, 0), f: 38 }; }
    if (shot === 'hit') return { p: V(mid + 0.45, 1.0, 2.75 * near), l: V(mid, 1.15 + tall, 0), f: 38 };
    if (shot === 'low') return { p: V(mid - 0.75, 0.5, 2.35 * wide), l: V(mid + 0.1, 1.24, 0), f: 44 };
    if (shot === 'koOver') { const L = me.ko ? me : op, W = me.ko ? op : me; return { p: V(W.x - W.dir * 0.75, 1.72, 1.75 * Math.sqrt(wide)), l: V(L.x, 1.32, 0), f: 40 }; }
    if (shot === 'ko') { const L = me.ko ? me : op, W = me.ko ? op : me, e = ease(clamp(t / 3.2)); return { p: V(mid + W.dir * (-0.6 + e * 1.0), 0.66 + e * 0.3, (3.35 + e * 0.8) * wide), l: V(mid + W.dir * 0.3, 1.04 - e * 0.2, 0), f: 38 }; }
    if (shot === 'win') { const W = me.ko ? op : me, e = ease(clamp(t / 6)); return { p: V(W.x + W.dir * (1.9 - e * 1.1), 0.62 + e * 0.45, (3.1 + e * 0.5) * wide), l: V(W.x + W.dir * 0.8, 0.96, 0), f: 38 }; }
    if (shot === 'hero') { const a = Math.sin(now * 0.22) * 0.42; return { p: V(Math.sin(a) * 3.5, 0.8 + Math.sin(now * 0.21) * 0.12, Math.cos(a) * 3.35 * near), l: V(0, 1.2, 0), f: 37 }; }
    if (shot === 'portraitMe' || shot === 'portraitOp') { const F = shot === 'portraitMe' ? me : op; F.turn = F.turnTo = 0.95; if (!F.posed) { F.posed = 1; F.play('hips', { fade: 0.001, loop: true }); F.update(0.01); } const h = F.pos('Head', V()); return { p: h.clone().add(V(F.dir * 0.34, 0.02, 1.32)), l: h.clone().add(V(F.dir * 0.02, 0.05, 0)), f: 27 }; }
    return base;
  }

  // ---- state from the game ----
  let sound = null; const warmed = new Set();
  /** Show a moment of the fight. key must change for a new action to play. */
  // ---- between answers the fighters keep working: feints, slips, a step in or out ----
  let spar = false, sparT = 1, sparN = 0;
  const R = Math.random, any = (l) => l[R() * l.length | 0];
  function sparring(dt) {
    if (!spar || q0.length || me.busy() || op.busy()) return; sparT -= dt; if (sparT > 0) return;
    sparT = 0.5 + R() * 1.5; sparN++; const A = R() < 0.5 ? me : op, B = A === me ? op : me, r = R();
    if (shot === 'hero' && sparN % 3 === 0) { strike(A, B, any(['combo', 'heavy', 'side', 'high', 'round'])); return; }
    if (r < 0.45) { A.stiff = 7; A.tx = -A.dir * (REST - 0.2); at(0.7, () => { A.tx = -A.dir * REST; }); if (R() < 0.65) at(0.1, () => B.play(any(['slip', 'duck']), { speed: 1.2, fade: 0.14 })); }
    else if (r < 0.72) A.play(any(['slip', 'duck']), { speed: 1.1, fade: 0.16 });
    else { const d = (R() - 0.5) * 0.5; me.stiff = op.stiff = 4; me.tx = -REST + d; op.tx = REST + d; at(0.9, () => { me.tx = -REST; op.tx = REST; }); }
  }
  function show({ key: k, scene: s, a = null, b = null, win = true, say = null, done = null }) {
    if (!me || !op || k === last) return; const prev = last; last = k; spar = s === 'hero' || s === 'idle';
    if (s === 'hero') { reset(); shotTo('hero', prev ? 0.8 : 0); return; }
    if (s === 'finish') { reset(); hooks = { say, done }; ended = false; barT = 1; me.x = me.tx; op.x = op.tx; const W = win ? me : op, L = win ? op : me; fin.play(W, L); return; }
    if (s === 'after') { // the film has ended, or was skipped
      hooks = {}; barT = 0; if (ended) { ended = false; return; }
      const W = win ? me : op, L = win ? op : me; reset(); fin.dark(0.45); me.clear(0.001); op.clear(0.001); W.x = W.tx = -W.dir * REST * 0.6; L.x = L.tx = W.dir * 1.0; L.play('ko', { from: 1.55, hold: true, fade: 0.001 }); L.ko = true; W.play('win', { fade: 0.001, loop: true }); W.turn = W.turnTo = 0.95; shotTo('win', 0); cut = 'snap'; return;
    }
    if (s === 'enter') { if (!warmed.has(me.who + op.who)) { warmed.add(me.who + op.who); try { fin.warm(me, op, () => { r.setRenderTarget(post.main); r.compile(scene, cam); r.setRenderTarget(null); }); } catch (e) { console.warn('[arena] warm', e && e.message); } } reset(); me.clear(0.01); op.clear(0.01); for (const f of [me, op]) { f.x = -f.dir * 2.2; f.tw = { a: f.x, t: 0, d: 1.2 }; f.play('walk', { speed: 1.2, fade: 0.01, loop: true, from: f === me ? 0 : 0.5, out: 0.35 }); f.turnTo = 0.3; } at(0.9, () => { me.clear(0.4); op.clear(0.4); me.turnTo = op.turnTo = 0.3; }); shotTo('enter', 0); cut = 'snap'; barT = 1; return; }
    if (s === 'versus') { shotTo('versus', 0.4); barT = 0; spar = true; sparT = 0.15; return; }
    if (s === 'idle') { reset(); shotTo('base', 0.7); barT = 0; return; }
    if (s === 'trade') { // a: my move, b: theirs
      let d = 0.02; q0 = q0.filter((x) => !x.play); shotTo('hit', 0.28); if (a) d = strike(me, op, a, { delay: d }) - 0.12; if (b) d = strike(op, me, b, { delay: a ? d : 0.02 });
      if (!a && !b) { me.play('combo', { from: 0, speed: 1.1 }); op.play('combo', { from: 0.1, speed: 1.05 }); at(0.1, () => { me.tx = -REST - 0.25; op.tx = REST + 0.25; }); d = 1.2; at(1.0, () => { me.tx = -REST; op.tx = REST; }); }
      at(d + 0.35, () => { shotTo('base', shot === 'low' ? 0 : 1.1); spar = true; }); return;
    }
    if (s === 'end') {
      reset(); barT = 1; const W = win ? me : op, L = win ? op : me, mv = win ? 'round' : 'high'; me.x = me.tx; op.x = op.tx; const e = strike(W, L, mv, { ko: true, delay: 0.05 });
      at(e + 0.75, () => { shotTo('win', 1.6); W.tx = W.x; barT = 0; W.turnTo = 0.95; W.play('win', { fade: 0.4, loop: true }); });
    }
  }

  function snap(w, h) { // a still of the moment, for the result card
    const a = W, b = H, asp = cam.aspect; r.setSize(w, h, false); post.size(w, h); cam.aspect = w / h; W = H = 0; barT = bar = 0; step(0.0001); post.U.ca.value = 0; post.U.flash.value = 0; render();
    const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(canvas, 0, 0); cam.aspect = asp; r.setSize(a, b, false); post.size(a, b); W = a; H = b; cam.updateProjectionMatrix(); render(); return c;
  }

  // ---- frame ----
  let W = 0, H = 0, frames = 0, still = false;
  function resize(w, h) { if (!w || !h) return; const dpr = Math.min(window.devicePixelRatio || 1, q > 1 ? 2.25 : 1.5) * ratio, a = Math.round(w * dpr), b = Math.round(h * dpr); if (a === W && b === H) return; W = a; H = b; r.setPixelRatio(1); r.setSize(a, b, false); post.size(a, b); refl.rt.setSize(Math.max(2, a / 2.5 | 0), Math.max(2, b / 2.5 | 0)); cam.aspect = w / h; cam.updateProjectionMatrix(); pmat.uniforms.h.value = b * 1.7; }
  function step(raw) {
    const dt0 = Math.min(raw, 0.1); slow += (slowT - slow) * Math.min(1, dt0 * 9); let dt = dt0 * slow; if (stop > 0) { stop -= dt0; dt *= 0.04; }
    rt += dt0; while (rq.length && rq[0].t <= rt) rq.shift().f(); now += dt; while (q0.length && q0[0].t <= now) q0.shift().f(); if (me && op) { inSpar = true; sparring(dt); inSpar = false; }
    if (me && op) {
      for (const f of [me, op]) { const K = f.stiff || 12; if (f.air) { f.tw = null; f.x += f.vx * dt; f.vy -= 9.8 * dt; f.y += f.vy * dt; f.tx = f.x; if (f.y <= 0 && f.vy < 0) { f.y = 0; f.air = false; f.tx = f.x + f.vx * 0.12; f.stiff = 8; const g = f.land; f.land = null; g && g(); } } else if (f.lift !== null) f.y += (f.lift + Math.sin(now * 3) * 0.03 - f.y) * Math.min(1, dt * 2.6);
        f.z += (f.zt - f.z) * Math.min(1, dt * 9); f.root.position.y = f.y; f.root.position.z = f.z;
        if (f.tw) { const w = f.tw; w.t += dt; f.x = w.a + (f.tx - w.a) * ease(clamp(w.t / w.d)); if (w.t >= w.d) f.tw = null; } else f.x += (f.tx - f.x) * Math.min(1, dt * K * 0.55); f.root.position.x = f.x;
        if (f.frozen) { f.root.updateMatrixWorld(true); continue; }
        f.aim = null; if (f.aims) for (const a of f.aims) { const d = now - a.t, w = clamp(d < 0 ? 1 + d / 0.13 : 1 - (d - 0.03) / 0.13); if (w > 0 && (!f.aim || w > f.aim.w)) { const h = a.B.pos('Head', V()); h.y += 0.075 * a.B.scale; h.x -= f.dir * 0.1 * a.B.scale; f.aim = { limb: a.limb, to: h, w: ease(w) }; } }
        f.update(dt); if (stop > 0 && f === hurt) f.root.position.x += Math.sin(rt * 95) * 0.014 * hurtP; const g = f.charge ? 0.16 : 0; f.leather.emissiveIntensity += (g - f.leather.emissiveIntensity) * Math.min(1, dt0 * 10); }
      let bi = 0; for (const f of [me, op]) for (const s of ['L_Foot', 'R_Foot']) { const p = f.pos(s), b = blobs[bi++]; b.position.set(p.x + f.dir * 0.07, 0.006, p.z); b.material.opacity = clamp(1 - (p.y - 0.1) * 3) * 0.85; b.visible = b.material.opacity > 0.02; }
    }
    // trail
    if (tOwner && now < tUntil) { const p = tOwner.pos(tLimb, V()); tq.unshift(p); if (tq.length > TR) tq.length = TR; } else if (tq.length) tq.length = Math.max(0, tq.length - 2);
    for (let i = 0; i < TR; i++) { const p = tq[Math.min(i, tq.length - 1)], w = tWide * (1 - i / TR); if (!p) { tv.fill(0); ta.fill(0); break; } tv.set([p.x, p.y + w, p.z, p.x, p.y - w, p.z], i * 6); ta[i * 2] = ta[i * 2 + 1] = i < tq.length ? 1 - i / Math.max(2, tq.length) : 0; } trailG.attributes.position.needsUpdate = trailG.attributes.a.needsUpdate = true;
    // particles
    for (let i = 0; i < N; i++) { const o = P[i]; if (o.l > 0) { o.l -= dt; const d = Math.exp(-o.drag * dt); o.v.multiplyScalar(d); o.v.y -= o.grav * dt; o.p.addScaledVector(o.v, dt); if (o.p.y < 0.01) { o.p.y = 0.01; o.v.y *= -0.35; } const k = clamp(o.l / o.L); pp.set([o.p.x, o.p.y, o.p.z], i * 3); pv.set([o.v.x, o.v.y, o.v.z], i * 3); pc.set([o.col.r * 5, o.col.g * 5, o.col.b * 5, k * k], i * 4); ps[i] = o.size * (0.5 + k); } else ps[i] = 0; } for (const g of quad4) g();
    if (ring.visible) { ringT += dt0 * (stop > 0 ? 0.6 : 2.6); ringM.uniforms.t.value = Math.min(1, ringT); ring.quaternion.copy(cam.quaternion); if (ringT >= 1) ring.visible = false; }
    boom.intensity *= Math.exp(-dt0 * 9); ca *= Math.exp(-dt0 * 6); shake *= Math.exp(-dt0 * 6.5); flash *= Math.exp(-dt0 * 9); bar += (barT - bar) * Math.min(1, dt0 * 6);
    // camera
    const w = wanted(); if (cut === 'snap') { camP.copy(w.p); camL.copy(w.l); fovNow = w.f; cut = shot === 'film' ? 0.1 : 0.5; } else { const k = 1 - Math.exp(-dt0 * 3.2 / Math.max(0.12, cut)); camP.lerp(w.p, k); camL.lerp(w.l, k); fovNow += (w.f - fovNow) * k; }
    const n = performance.now() / 1000; cam.position.copy(camP).add(V(calm ? 0 : Math.sin(n * 0.9) * 0.02 + Math.sin(n * 2.3) * 0.006, calm ? 0 : Math.sin(n * 1.3) * 0.012, 0)).add(V((Math.sin(n * 61) + Math.sin(n * 37)) * shake * 0.5, (Math.sin(n * 53) + Math.cos(n * 41)) * shake * 0.5, 0)); cam.fov = fovNow; cam.lookAt(lookAt.copy(camL)); cam.rotateZ(Math.sin(n * 47) * shake * 0.25); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    stage && stage.tick(now); const dk = fin.tick(dt, dt0); if (stage) { const m = stage.mood; key.intensity = m.key[1] * 1.9 * (1 + dk * 0.25); hemi.intensity = m.hemi[2] * 0.7 * (1 - dk * 0.7); rimL.intensity = m.rimL[1] * 2.1 * (1 + dk * 0.5); rimR.intensity = m.rimR[1] * 2.1 * (1 + dk * 0.5); scene.environmentIntensity = 0.55 * (1 - dk * 0.5); } post.U.dim.value = room ? 0 : Math.max(dk, 0.42); post.U.fx.value = fin.busy() ? 1 : 0; post.U.crt.value += clamp(crtTo - post.U.crt.value, -dt0 * 3.2, dt0 * 3.2); [post.U.ct1, post.U.ct2].forEach((c, i) => { const v = cuts2[i]; if (v) c.value.set(v[0], v[1], v[2], c.value.w + (v[3] - c.value.w) * Math.min(1, dt0 * 14)); else c.value.w *= Math.exp(-dt0 * 9); }); post.U.gl.value += (gl - post.U.gl.value) * Math.min(1, dt0 * 10); post.U.xr.value = xrOn ? 1 : 0;
    post.U.time.value = (n * 7) % 10; post.U.ca.value = ca; post.U.flash.value = Math.min(0.6, flash); post.U.bar.value = bar; post.U.focus.value = room ? 60 : camP.z; post.U.near.value = cam.near; post.U.far.value = cam.far;
  }
  let mirrorN = 0;
  const NIGHT = new T.Color(0x01040a);
  function render(out = null) {
    r.info.reset();
    if (xrOn && stage) { // the radiograph: two bodies on a dark film, nothing else in the room
      const hid = [stage.group, floor, pts, trail, ring, fin.hidden()[0], ...blobs].map((o) => [o, o.visible]), bg = scene.background, fg = scene.fog; hid.forEach(([o]) => { o.visible = false; }); scene.background = NIGHT; scene.fog = null; r.shadowMap.autoUpdate = false;
      r.setRenderTarget(post.main); r.clear(); r.render(scene, cam); hid.forEach(([o, v]) => { o.visible = v; }); scene.background = bg; scene.fog = fg; r.shadowMap.autoUpdate = true; post.draw(out); return;
    }
    if (q > 0 && floor && !room && (still || (mirrorN = 1 - mirrorN))) { // mirror pass, every other frame
      floor.visible = false; const hid = [pts, trail, ring, ...blobs, ...fin.hidden()].map((o) => [o, o.visible]); hid.forEach(([o]) => { o.visible = false; });
      const c = refl.cam; c.projectionMatrix.copy(cam.projectionMatrix); c.projectionMatrixInverse.copy(cam.projectionMatrixInverse);
      // reflect about y = 0, then flip the image so triangle winding stays right
      const vm = cam.matrixWorldInverse.clone().multiply(FLIP); c.matrixWorldInverse.copy(FLIP).multiply(vm); c.matrixWorld.copy(c.matrixWorldInverse).invert(); c.matrixWorldAutoUpdate = false;
      refl.mat.copy(BIAS).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
      const au = r.shadowMap.autoUpdate; r.setRenderTarget(refl.rt); r.clear(); r.render(scene, c); r.shadowMap.autoUpdate = false; floor.visible = true; hid.forEach(([o, v]) => { o.visible = v; });
      const U = floor.material.userData.U; if (U) U.tm.value = now % 100;
      r.setRenderTarget(post.main); r.clear(); r.render(scene, cam); r.shadowMap.autoUpdate = au;
    } else { r.setRenderTarget(post.main); r.clear(); r.render(scene, cam); }
    post.draw(out);
  }
  // some phone GPUs accept the frame buffers and then draw nothing: look at the picture itself
  function lit() { const g = r.getContext(), px = new Uint8Array(4); r.setRenderTarget(null); let n = 0; for (let i = 1; i < 8; i++) for (let j = 1; j < 6; j++) { g.readPixels(Math.floor(W * i / 8), Math.floor(H * j / 6), 1, 1, g.RGBA, g.UNSIGNED_BYTE, px); n += px[0] + px[1] + px[2]; } return n > 300; }
  let raf = 0, prevT = 0, seen = true, firstCb = null;
  const io = 'IntersectionObserver' in window ? new IntersectionObserver((e) => { seen = e[e.length - 1].isIntersecting; if (seen) kick(); }) : null; io && io.observe(canvas);
  const ro = 'ResizeObserver' in window ? new ResizeObserver(() => { resize(canvas.clientWidth, canvas.clientHeight); if (still && me) render(); }) : null; ro && ro.observe(canvas);
  function loop(t) {
    raf = 0; if (dead || still || !canvas.isConnected || !seen || document.hidden) { prevT = 0; return; }
    const raw = prevT ? (t - prevT) / 1000 : 1 / 60; prevT = t; if (!W) resize(canvas.clientWidth, canvas.clientHeight);
    if (W && me && op && stage) { step(raw); render(); if (firstCb) { const f = firstCb; firstCb = null; f(lit()); } frames++; pace(raw); }
    raf = requestAnimationFrame(loop);
  }
  // Aim for 60 frames a second: fewer pixels first, then the plain picture. If fewer pixels do not
  // help, the phone itself is holding the rate (battery saver), so give the sharp picture back.
  let acc = 0, cnt = 0, was = 0, noGain = 0, settled = false, total = 0, shown = 0;
  function pace(raw) {
    if (frames < 25 || raw > 1) return; total += raw; shown++;
    if (onPace && total > 12) { const f = onPace; onPace = null; f(shown / total); }
    if (settled) return; acc += raw; cnt++; if (cnt < 45 && acc < 2.5) return; // 45 frames, or 2.5 s when it is really slow
    const avg = acc / cnt; acc = cnt = 0; if (avg < 0.0195) { was = 0; return; }
    if (was && avg > was * 0.93) noGain++; was = avg;
    if (noGain >= 2) { settled = true; ratio = 1; W = 0; return; }
    if (ratio > 0.6) { ratio *= 0.84; W = 0; } else { settled = true; if (q > 0 && avg > 0.024) { q = 0; post.U.dofAmt.value = 0; const n = stageN; stageN = -1; setStage(n); } }
  }
  function kick() { if (!raf && !dead && !still) { prevT = 0; raf = requestAnimationFrame(loop); } }
  document.addEventListener('visibilitychange', kick);
  return {
    canvas, setStage, setFighters, show, resize, kick, stats: () => ({ calls: r.info.render.calls, tris: r.info.render.triangles, ratio, q }),
    setTight: (k) => { tight = k; }, setSound: (f) => { sound = f; }, ready: () => !!(me && op && stage),
    /** For stills and tests: stop the loop and step by hand. */
    manual(on = true) { still = on; if (!on) kick(); }, step: (dt) => step(dt), render, shotTo: (n) => { shotTo(n, 0); cut = 'snap'; },
    snap, first: (f) => { firstCb = f; }, holds: (v) => !!(me && op && names[0] === (v.me || 'red') && op.who === v.foe && names[1] === v.foe && stageN === v.stage),
    get me() { return me; }, get op() { return op; },
    dispose() { dead = true; if (raf) cancelAnimationFrame(raf); io && io.disconnect(); ro && ro.disconnect(); document.removeEventListener('visibilitychange', kick); fin.dispose(); me && me.dispose(); op && op.dispose(); stage && stage.dispose(); post.dispose(); pm.dispose(); refl.rt.dispose(); r.dispose(); r.forceContextLoss(); canvas.remove(); },
  };
}
export { CAST };
