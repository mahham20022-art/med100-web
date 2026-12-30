// The powers behind the final blows: fire and a serpent of fire, ice, light wings, nerve fibres, lava.
// Everything is generated here: no pictures and no models. The serpent is the one from the staff of
// Asclepius, which is why it has a skeleton of its own on the radiograph.
import * as T from '../../vendor/three.js';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), R = Math.random, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = (t) => t * t * (3 - 2 * t);
const NOISE = 'float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){return vn(p)*.6+vn(p*2.3+7.)*.28+vn(p*5.1+3.)*.12;}';
const glow = { transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide };

export function makeElements(scene, cam) {
  let time = 0; const all = [], put = (o) => { o.frustumCulled = false; o.visible = false; scene.add(o); all.push(o); return o; };

  // ---- fire and mist: soft sheets that burn away from the edge ----
  const N = 340, P = Array.from({ length: N }, () => ({ l: 0 })); let pi = 0, burning = 0;
  const fg = new T.BufferGeometry(), F = { position: [3, []], o: [3], a: [4], c: [4] };
  { const q = [[-1, -1], [1, -1], [1, 1], [-1, 1]], co = new Float32Array(N * 12), ix = []; for (let i = 0; i < N; i++) { q.forEach(([x, y], k) => co.set([x, y, 0], (i * 4 + k) * 3)); const b = i * 4; ix.push(b, b + 1, b + 2, b, b + 2, b + 3); } fg.setIndex(ix); fg.setAttribute('position', new T.BufferAttribute(co, 3)); for (const n of ['o', 'a', 'c']) fg.setAttribute(n, new T.BufferAttribute(new Float32Array(N * 4 * F[n][0]), F[n][0])); }
  const fm = new T.ShaderMaterial({ transparent: true, depthWrite: false, premultipliedAlpha: true, blending: T.NormalBlending, side: T.DoubleSide, uniforms: { tm: { value: 0 } },
    vertexShader: 'attribute vec3 o;attribute vec4 a,c;varying vec2 q;varying vec4 k;varying vec4 w;void main(){q=position.xy;k=c;w=a;float s=sin(a.z),e=cos(a.z);vec4 p=modelViewMatrix*vec4(o,1.);p.xy+=mat2(e,s,-s,e)*position.xy*a.y;gl_Position=a.x>=1.?vec4(2.,2.,2.,1.):projectionMatrix*p;}',
    fragmentShader: `varying vec2 q;varying vec4 k,w;uniform float tm;${NOISE}void main(){float r=length(q);if(r>1.)discard;float n=fb(q*1.5+vec2(w.w*31.,w.w*17.-tm*1.1));float b=1.-r*1.08+(n-.5)*1.25;float age=w.x;float a=smoothstep(age*.95,age*.95+.38,b)*smoothstep(0.,.08,age)*(1.-smoothstep(.75,1.,r));if(a<.004)discard;
      if(k.w<.5){float t=clamp(b*.98*(1.-age*.85)+.02,0.,1.);vec3 c=mix(vec3(.16,.01,.0),vec3(1.25,.2,.02),smoothstep(.05,.36,t));c=mix(c,vec3(3.1,1.15,.16),smoothstep(.34,.66,t));c=mix(c,vec3(4.6,3.2,1.5),smoothstep(.72,1.,t));gl_FragColor=vec4(c*a,a*.55);}
      else gl_FragColor=vec4(k.rgb*(.35+.9*clamp(b,0.,1.))*a*.5,a*.3);}` });
  const flames = put(new T.Mesh(fg, fm)); flames.renderOrder = 6;
  /** One sheet of fire (or of mist, when it has a colour). */
  function puff(p, v, { life = 0.6, size = 0.2, grow = 1.6, tint = null, drag = 1.5, rise = 1.6 } = {}) { const o = P[pi]; pi = (pi + 1) % N; Object.assign(o, { p: p.clone(), v, l: life, L: life, size, grow, tint: tint === null ? null : new T.Color(tint), drag, rise, rot: R() * 6.28, spin: (R() - 0.5) * 2.4, seed: R() }); flames.visible = true; burning = Math.max(burning, life); }
  function tickFire(dt) {
    if (!flames.visible) return; burning -= dt; if (burning <= -0.1) { flames.visible = false; return; } fm.uniforms.tm.value = time;
    const O = fg.attributes.o.array, A = fg.attributes.a.array, C = fg.attributes.c.array;
    for (let i = 0; i < N; i++) { const o = P[i]; let age = 1; if (o.l > 0) { o.l -= dt; o.v.multiplyScalar(Math.exp(-o.drag * dt)); o.v.y += o.rise * dt; o.p.addScaledVector(o.v, dt); o.rot += o.spin * dt; age = 1 - Math.max(0, o.l) / o.L; } for (let k = 0; k < 4; k++) { const j = i * 4 + k; if (age < 1) { O.set([o.p.x, o.p.y, o.p.z], j * 3); A.set([age, o.size * (1 + (o.grow - 1) * age), o.rot, o.seed], j * 4); C.set(o.tint ? [o.tint.r, o.tint.g, o.tint.b, 1] : [0, 0, 0, 0], j * 4); } else A[j * 4] = 1; } }
    for (const n of ['o', 'a', 'c']) fg.attributes[n].needsUpdate = true;
  }

  // ---- the serpent ----
  const S = 110, K = 14, LEN = 6.4, sg = new T.BufferGeometry(), sp = new Float32Array((S + 1) * (K + 1) * 3), sn = new Float32Array(sp.length), su = new Float32Array((S + 1) * (K + 1) * 2);
  { const ix = []; for (let i = 0; i <= S; i++) for (let j = 0; j <= K; j++) { su.set([j / K, i / S], (i * (K + 1) + j) * 2); if (i < S && j < K) { const a = i * (K + 1) + j, b = a + K + 1; ix.push(a, b, a + 1, b, b + 1, a + 1); } } sg.setIndex(ix); sg.setAttribute('position', new T.BufferAttribute(sp, 3)); sg.setAttribute('normal', new T.BufferAttribute(sn, 3)); sg.setAttribute('uv', new T.BufferAttribute(su, 2)); }
  const hot = { tm: { value: 0 }, k: { value: 1 }, xr: { value: 0 } };
  const skinFS = (scales) => `varying vec2 u;varying vec3 n,v;uniform float tm,k,xr;${NOISE}void main(){float f=1.-abs(dot(normalize(n),normalize(v)));if(xr>.5){gl_FragColor=vec4(vec3(.12,.4,.8)*(.03+.5*pow(f,2.4)),1.);return;}
    ${scales ? 'vec2 g=vec2(u.x*18.,u.y*150.);g.x+=.5*mod(floor(g.y),2.);vec2 c=fract(g)-.5;float d=max(abs(c.x)*1.15+abs(c.y)*.55,abs(c.y));float e=smoothstep(.36,.5,d);float belly=smoothstep(.16,.02,abs(u.x-.5));' : 'float e=smoothstep(.45,.75,fb(u*vec2(9.,7.)));float belly=0.;'}
    float h=fb(vec2(u.x*5.,u.y*26.-tm*2.2));vec3 c0=mix(vec3(.05,.004,.002),vec3(.34,.03,.006),h);float pt=smoothstep(.35,.65,vn(vec2(u.x*3.,u.y*17.)));vec3 col=c0*(1.-.6*pt)+vec3(1.35,.17,.01)*e*(.12+1.1*h*h)+vec3(1.5,.42,.05)*belly*(.25+h)+vec3(1.9,.34,.03)*pow(f,2.6);gl_FragColor=vec4(col*k,1.);}`;
  const skinVS = 'varying vec2 u;varying vec3 n,v;void main(){u=uv;n=normalMatrix*normal;vec4 p=modelViewMatrix*vec4(position,1.);v=-p.xyz;gl_Position=projectionMatrix*p;}';
  const bodyM = new T.ShaderMaterial({ uniforms: hot, vertexShader: skinVS, fragmentShader: skinFS(true), side: T.DoubleSide, transparent: true }), headM = new T.ShaderMaterial({ uniforms: hot, vertexShader: skinVS, fragmentShader: skinFS(false), side: T.DoubleSide, transparent: true });
  const body = put(new T.Mesh(sg, bodyM)), head = put(new T.Group()), jaw = new T.Group();
  { const G = (w, h, l, z, y, f) => { const g = new T.SphereGeometry(1, 28, 18), p = g.attributes.position; for (let i = 0; i < p.count; i++) { let x = p.getX(i), Y = p.getY(i), Z = p.getZ(i); const t = clamp((Z + 1) / 2); x *= w * (1 - 0.42 * t * t); Y *= h * (1 - 0.5 * t); if (f && Y < 0) Y *= 0.25; if (!f && Y > 0) Y *= 0.25; p.setXYZ(i, x, Y + y, Z * l + z); } g.computeVertexNormals(); return g; };
    const top = G(0.135, 0.12, 0.215, 0.14, 0.0, true), brow = [-1, 1].map((s) => new T.SphereGeometry(1, 14, 10).scale(0.034, 0.02, 0.07).rotateY(s * 0.25).translate(s * 0.082, 0.07, 0.17));
    head.add(new T.Mesh(T.mergeGeometries([top, ...brow]), headM)); jaw.add(new T.Mesh(G(0.12, 0.09, 0.195, 0.14, 0, false), headM)); jaw.position.set(0, -0.012, 0.0); head.add(jaw);
    const eye = new T.MeshBasicMaterial({ color: new T.Color(9, 7, 2.4) }), fang = new T.MeshBasicMaterial({ color: new T.Color(2.6, 2.2, 1.6) }); head.userData.mats = [eye, fang];
    for (const s of [-1, 1]) { const e = new T.Mesh(new T.SphereGeometry(0.021, 12, 10).scale(0.8, 0.75, 1.5), eye); e.position.set(s * 0.093, 0.048, 0.185); e.rotation.y = s * 0.3; head.add(e); const t = new T.Mesh(new T.ConeGeometry(0.0125, 0.085, 8).rotateX(Math.PI).translate(0, -0.04, 0), fang); t.position.set(s * 0.045, 0.0, 0.31); t.rotation.x = 0.25; head.add(t); } head.scale.set(1.0, 1.05, 1.15); }
  // its spine and ribs, for the radiograph
  const vert = (() => { const g = [new T.SphereGeometry(0.02, 8, 6).scale(1, 0.9, 1.3), new T.ConeGeometry(0.009, 0.045, 5).translate(0, 0.03, 0)]; for (const s of [-1, 1]) g.push(new T.TorusGeometry(0.058, 0.0052, 5, 12, 2.3).rotateZ(s > 0 ? -1.75 : 2.6).translate(0, -0.05, 0)); return T.mergeGeometries(g.map((x) => { x = x.index ? x.toNonIndexed() : x; x.deleteAttribute('uv'); return x; })); })();
  const boneM = new T.MeshBasicMaterial({ color: 0x7fa6c4, transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending, fog: false }), bones = put(new T.InstancedMesh(vert, boneM, S));
  const M = new T.Matrix4(), X = V(), Y = V(), Z = V(), C = V(), D = V(), prev = V(0, 1, 0); let snake = null;
  /** path: points; keys: [[second, the point of the path the head has reached], …]; mouth(t): how open it is. */
  function serpent(path, keys, { mouth = () => 0.25 } = {}) { const c = new T.CatmullRomCurve3(path, false, 'centripetal'); c.arcLengthDivisions = 500; const ls = c.getLengths(500); snake = { c, L: c.getLength(), keys: keys.map(([t, i, f]) => [t, ls[Math.round(clamp(i / (path.length - 1)) * 500)], f]), mouth, t: 0, h: 0, emit: 0 }; hot.k.value = 1; body.visible = head.visible = true; }
  const along = (s, m, out) => out.copy(s.c.getPointAt(clamp(m / s.L)));
  function tickSnake(dt) {
    if (!snake || !body.visible) return; const s = snake; s.t += dt; const k = s.keys; let i = 0; while (i < k.length - 2 && s.t > k[i + 1][0]) i++; const [t0, h0] = k[i], [t1, h1] = k[i + 1]; s.h = h0 + (h1 - h0) * (k[i + 1][2] === 'fast' ? clamp((s.t - t0) / (t1 - t0)) ** 2 : ease(clamp((s.t - t0) / (t1 - t0)))); hot.tm.value = time;
    prev.set(0, 1, 0); const inst = hot.xr.value > 0.5; bones.visible = inst;
    for (let r = 0; r <= S; r++) {
      const m = s.h - (r / S) * LEN, q = r / S; along(s, m, C); along(s, m + 0.05, D); Z.copy(D).sub(C); if (Z.lengthSq() < 1e-7) { along(s, m - 0.05, D); Z.copy(C).sub(D); } if (Z.lengthSq() < 1e-7) Z.set(0, 1, 0); Z.normalize();
      X.copy(prev).cross(Z); if (X.lengthSq() < 1e-4) X.set(1, 0, 0); X.normalize(); Y.copy(Z).cross(X).normalize(); prev.copy(Y);
      const hood = Math.exp(-(((q - 0.085) / 0.05) ** 2)), rad = m < 0 ? 0 : (0.062 + 0.05 * Math.sin(Math.min(1, q * 2.2) * Math.PI * 0.5)) * Math.min(1, (1 - q) * 3.2) * (q < 0.012 ? 0.8 : 1), wob = Math.sin(q * 30 - s.t * 9) * 0.012;
      C.addScaledVector(X, wob); const rx = rad * (1 + hood * 2.0), ry = rad * (1 - hood * 0.42);
      for (let j = 0; j <= K; j++) { const a = j / K * 6.2832 + 1.5708, x = Math.cos(a), y = Math.sin(a), n = (r * (K + 1) + j) * 3; sp[n] = C.x + X.x * x * rx + Y.x * y * ry; sp[n + 1] = C.y + X.y * x * rx + Y.y * y * ry; sp[n + 2] = C.z + X.z * x * rx + Y.z * y * ry; sn[n] = X.x * x / (1 + hood * 2) + Y.x * y; sn[n + 1] = X.y * x / (1 + hood * 2) + Y.y * y; sn[n + 2] = X.z * x / (1 + hood * 2) + Y.z * y; }
      if (inst && r < S) { const b = rad / 0.1; M.makeBasis(X.clone().multiplyScalar(b * (1 + hood)), Y.clone().multiplyScalar(b), Z.clone().multiplyScalar(Math.max(0.01, b))).setPosition(C); bones.setMatrixAt(r, M); }
      if (r === 0) { head.position.copy(C); M.makeBasis(X, Y, Z); head.quaternion.setFromRotationMatrix(M); }
    }
    if (inst) bones.instanceMatrix.needsUpdate = true; sg.attributes.position.needsUpdate = sg.attributes.normal.needsUpdate = true; const o = s.mouth(s.t); jaw.rotation.x = o; head.children[0].rotation.x = -o * 0.45;
    s.emit += dt * 120; while (s.emit > 1) { s.emit--; const m = s.h - R() * R() * LEN * 0.95; if (m < 0) continue; along(s, m, C); puff(C.add(V((R() - 0.5) * 0.14, 0.03 + R() * 0.06, (R() - 0.5) * 0.14)), V((R() - 0.5) * 0.4, 0.35 + R() * 0.5, (R() - 0.5) * 0.4), { life: 0.35 + R() * 0.35, size: 0.07 + R() * 0.09, grow: 1.35 }); }
  }
  /** The serpent goes up in flames. */
  function burst(out) { if (!snake) return; for (let i = 0; i < 90; i++) { along(snake, snake.h - R() * LEN * 0.8, C); const v = C.clone().sub(out).setY(0).normalize().multiplyScalar(0.8 + R() * 2.6); v.y = 0.6 + R() * 1.8; puff(C, v, { life: 0.5 + R() * 0.6, size: 0.16 + R() * 0.2, grow: 1.9 }); } body.visible = head.visible = bones.visible = false; snake = null; }

  // ---- ice ----
  const iceU = { lvl: { value: -1 }, crack: { value: 0 }, tm: { value: 0 } };
  const CELL = 'vec3 h3(vec3 p){p=vec3(dot(p,vec3(127.1,311.7,74.7)),dot(p,vec3(269.5,183.3,246.1)),dot(p,vec3(113.5,271.9,124.6)));return fract(sin(p)*43758.5453);}vec4 vor(vec3 x){vec3 b=floor(x-.5),id=vec3(0.);float d1=9.,d2=9.;for(int i=0;i<8;i++){vec3 g=b+vec3(float(i&1),float((i>>1)&1),float((i>>2)&1));vec3 r=g+.5+(h3(g)-.5)*.8-x;float d=dot(r,r);if(d<d1){d2=d1;d1=d;id=g;}else if(d<d2)d2=d;}return vec4(h3(id+3.),sqrt(d2)-sqrt(d1));}';
  const iceMat = (shell) => { const m = new T.MeshPhysicalMaterial({ color: 0x9fd4ff, roughness: 0.12, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.08, transparent: true, opacity: shell ? 0.8 : 0.86, envMapIntensity: 2.4, emissive: 0x0b4a86, emissiveIntensity: 0.35, flatShading: !shell });
    m.onBeforeCompile = (s) => { Object.assign(s.uniforms, iceU); if (shell) { s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 oP;varying float wY;${CELL}`).replace('#include <begin_vertex>', '#include <begin_vertex>\noP=position;transformed+=normal*(.012+.045*vor(position*9.).x);').replace('#include <project_vertex>', '#include <project_vertex>\nwY=(modelMatrix*vec4(transformed,1.)).y;'); }
      s.fragmentShader = s.fragmentShader.replace('#include <common>', shell ? `#include <common>\nvarying vec3 oP;varying float wY;uniform float lvl,crack;${CELL}` : '#include <common>\nuniform float crack;').replace('#include <normal_fragment_maps>', shell ? '#include <normal_fragment_maps>\nvec4 vc=vor(oP*8.);float edge=lvl+(vc.y-.5)*.34;if(wY>edge)discard;normal=normalize(normal+(vc.xyz-.5)*1.15);' : '#include <normal_fragment_maps>')
        .replace('#include <opaque_fragment>', `float fr=1.-abs(dot(normalize(vViewPosition),normal));outgoingLight=outgoingLight*vec3(.38,.52,.66)+vec3(.02,.12,.27)+vec3(.22,.55,1.05)*pow(fr,2.4)*.8;diffuseColor.a=min(1.,diffuseColor.a*(.42+.7*fr));${shell ? 'float ln=smoothstep(.075,.0,vc.w);outgoingLight+=vec3(.7,.95,1.2)*ln*(.10+crack*1.7);outgoingLight+=vec3(.6,1.1,1.6)*smoothstep(.12,0.,edge-wY)*1.6;diffuseColor.a=max(diffuseColor.a,ln*.9);' : ''}\n#include <opaque_fragment>`); }; return m; };
  const shellM = iceMat(true), cryM = iceMat(false); let shell = [], level = null;
  /** Ice climbs up the body from the feet; at the top the fighter stops moving. */
  function freeze(B, dur, done) {
    thaw(); const src = []; B.root.updateMatrixWorld(true); B.root.traverse((o) => { if (o.isMesh && o.visible && o.geometry && !o.userData.ice) src.push(o); });
    for (const o of src) { let t; if (o.isSkinnedMesh) { t = new T.SkinnedMesh(o.geometry, shellM); t.bind(o.skeleton, o.bindMatrix); t.position.copy(o.position); t.quaternion.copy(o.quaternion); t.scale.copy(o.scale); } else { t = new T.Mesh(o.geometry, shellM); t.position.copy(o.position); t.quaternion.copy(o.quaternion); t.scale.copy(o.scale); t.matrixAutoUpdate = o.matrixAutoUpdate; t.matrix.copy(o.matrix); } t.userData.ice = 1; t.frustumCulled = false; t.renderOrder = 3; o.parent.add(t); shell.push(t); }
    iceU.crack.value = 0; level = { t: 0, dur, top: 2.25 * B.scale, done, y: B.root.position.y };
  }
  function thaw() { for (const o of shell) o.removeFromParent(); shell = []; level = null; iceU.lvl.value = -1; }
  const spikeG = (() => { const a = new T.CylinderGeometry(0.72, 1, 0.62, 6, 1).translate(0, 0.31, 0), b = new T.CylinderGeometry(0, 0.72, 0.38, 6, 1).translate(0, 0.81, 0); return T.mergeGeometries([a, b]); })();
  const NC = 84, crystals = put(new T.InstancedMesh(spikeG, cryM, NC)), cry = Array.from({ length: NC }, () => ({ on: 0 })); let ci = 0; const qt = new T.Quaternion(), UP = V(0, 1, 0), O0 = V();
  function crystal(p, lean, h, w, delay = 0) { const c = cry[ci]; ci = (ci + 1) % NC; Object.assign(c, { on: 1, p: p.clone(), d: V(0, 1, 0).add(lean).normalize(), h, w, t: -delay, y: R() * 6 }); crystals.visible = true; }
  const NS = 190, chipG = (() => { const g = new T.IcosahedronGeometry(1, 0); g.scale(1, 0.34, 0.62); return g; })(), rockM = new T.MeshStandardMaterial({ color: 0x14100f, roughness: 0.75, metalness: 0.1, emissive: 0xff4a10, emissiveIntensity: 0.14, flatShading: true });
  const chips = put(new T.InstancedMesh(chipG, cryM, NS)), rocks = put(new T.InstancedMesh(new T.IcosahedronGeometry(1, 0), rockM, 60)), sh = Array.from({ length: NS }, () => ({ l: 0 })), rk = Array.from({ length: 60 }, () => ({ l: 0 })); let si = 0, ri = 0;
  const chunk = (list, k, p, v, s, l, g = 6) => Object.assign(list[k], { p: p.clone(), v, s, l, L: l, g, q: new T.Quaternion().setFromAxisAngle(V(R() - 0.5, R() - 0.5, R() - 0.5).normalize(), R() * 6), ax: V(R() - 0.5, R() - 0.5, R() - 0.5).normalize(), w: 3 + R() * 9 });
  /** The ice lets go: everything flies outwards, the fighter underneath is untouched. */
  function shatter(B, dir, power = 1) {
    const J = ['Head', 'Neck', 'Spine2', 'Spine1', 'Pelvis', 'L_UpperArm', 'R_UpperArm', 'L_Forearm', 'R_Forearm', 'L_Thigh', 'R_Thigh', 'L_Calf', 'R_Calf', 'L_Foot', 'R_Foot'];
    for (let i = 0; i < NS; i++) { const p = B.pos(J[i % J.length], V()).add(V((R() - 0.5) * 0.26, (R() - 0.5) * 0.3, (R() - 0.5) * 0.26)), v = V(p.x - B.x, 0, p.z).normalize().multiplyScalar(1 + R() * 2.6); v.x += dir * (0.4 + R() * 1.6); v.z += (R() - 0.25) * 2.2; v.y = 0.4 + R() * 2.8; chunk(sh, si, p, v.multiplyScalar(power), 0.022 + R() * R() * 0.085, 1.5 + R() * 1.3); si = (si + 1) % NS; }
    chips.visible = true; for (let i = 0; i < 26; i++) puff(V(B.x + (R() - 0.5) * 0.5, 0.2 + R() * 1.5, (R() - 0.5) * 0.5), V((R() - 0.5) * 3, 0.3 + R(), (R() - 0.5) * 3), { life: 0.7 + R() * 0.7, size: 0.28 + R() * 0.25, grow: 2.2, tint: 0x9fd8ff, rise: 0.1 }); thaw(); for (const c of cry) if (c.on === 1) c.on = 2;
  }
  function rock(p, v, s) { chunk(rk, ri, p, v, s, 1.4 + R(), 9); ri = (ri + 1) % 60; rocks.visible = true; }
  const flyers = (mesh, list, dt) => { if (!mesh.visible) return; let any = 0; list.forEach((c, i) => { if (c.l > 0) { any = 1; c.l -= dt; c.v.y -= c.g * dt; c.p.addScaledVector(c.v, dt); if (c.p.y < c.s * 0.4) { c.p.y = c.s * 0.4; c.v.y *= -0.32; c.v.x *= 0.6; c.v.z *= 0.6; c.w *= 0.5; } qt.setFromAxisAngle(c.ax, c.w * dt); c.q.premultiply(qt); const s = c.s * clamp(c.l * 4); M.compose(c.p, c.q, X.set(s, s, s)); } else M.makeScale(0, 0, 0); mesh.setMatrixAt(i, M); }); mesh.instanceMatrix.needsUpdate = true; if (!any) mesh.visible = false; };
  const frostM = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { r: { value: 0 }, k: { value: 1 } }, vertexShader: 'varying vec2 u;void main(){u=(uv-.5)*2.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 u;uniform float r,k;${NOISE}void main(){float d=length(u),a=atan(u.y,u.x);float n=fb(vec2(a*5.,d*3.))+.35*fb(u*9.);float e=r*(.62+.5*n);float m=smoothstep(e,e-.22,d)*smoothstep(1.,.82,d);float f=abs(vn(vec2(a*14.,d*7.+n*3.))-.5)*2.;float v=smoothstep(.34,0.,f)*.55+fb(u*34.)*.7;gl_FragColor=vec4(vec3(.50,.78,1.0)*(.2+v*.8),m*k*(.25+.55*v));}` });
  const frost = put(new T.Mesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), frostM)); frost.position.y = 0.01; frost.renderOrder = 1; let fr = null;
  const freezeFloor = (x, size, dur) => { frost.position.x = x; frost.scale.set(size, 1, size * 0.8); frostM.uniforms.k.value = 1; frost.visible = true; fr = { t: 0, dur }; };

  // ---- wings and butterflies ----
  const wingFS = `varying vec2 u;uniform vec3 c;uniform float k,tm,fine;void main(){vec2 p=u-vec2(.015,-.02);float r=length(p),a=atan(p.y,p.x),up=step(-.02,a);float m=up>.5?.80:-.92,w=up>.5?.86:.74;float q=(a-m)/w;if(abs(q)>1.)discard;
    float R=(up>.5?1.02:.74)*pow(max(0.,1.-q*q*q*q),.5)*(up>.5?(.80+.24*smoothstep(-.4,.7,q)):(.86+.30*smoothstep(-.35,-.8,q)));R*=1.-.028*abs(sin(a*15.));float d=r/max(R,.001);if(d>1.)discard;
    float vein=smoothstep(.085,.0,abs(fract(a*(up>.5?3.3:3.8)+.12*sin(d*5.))-.5)*(.35+d))*smoothstep(.12,.3,d);float cell=smoothstep(.03,.0,abs(d-.46-.05*cos(a*7.)))*step(.5,up);float rim=smoothstep(.90,.985,d),band=smoothstep(.70,.86,d);
    float dots=smoothstep(.085,.05,length(vec2((fract(a*4.4)-.5)*.42,(d-.865)*1.9)));vec3 deep=c*vec3(.35,.25,.8),lit=mix(deep,c*vec3(1.25,.75,1.),smoothstep(.1,.75,d));
    vec3 col=lit*(.34+.38*(1.-band))+c*.10;col+=(c*1.6+.25)*(vein*.55+cell*.4)*fine;col+=(c*2.1+.35)*rim;col+=vec3(1.5,1.35,1.7)*dots*fine;if(fine<.5)col=c*(.9+1.6*rim)+vec3(.5)*smoothstep(.5,0.,d);gl_FragColor=vec4(col*k*smoothstep(1.,.985,d),1.);}`;
  const wingM = new T.ShaderMaterial({ ...glow, uniforms: { c: { value: new T.Color(0xa050ff) }, k: { value: 0 }, tm: { value: 0 }, fine: { value: 1 } }, vertexShader: 'varying vec2 u;void main(){u=vec2(uv.x,uv.y*2.-1.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: wingFS });
  const wings = put(new T.Group()); for (const s of [1, -1]) { const w = new T.Mesh(new T.PlaneGeometry(1, 2).translate(0.5, 0, 0), wingM), h = new T.Group(); w.frustumCulled = false; h.scale.x = s; h.add(w); wings.add(h); } wings.renderOrder = 4; let wg = null;
  const NB = 110, bg = new T.BufferGeometry(), B3 = Array.from({ length: NB }, () => ({ p: V(), v: V(), s: R() })); { const co = [], us = [], sd = [], ix = []; for (let i = 0; i < NB; i++) for (const s of [1, -1]) { const b = co.length / 3; for (const [x, y] of [[0, -1], [1, -1], [1, 1], [0, 1]]) { co.push(x * s, y, 0); us.push(x, y); sd.push(R() * 0 + i / NB); } ix.push(b, b + 1, b + 2, b, b + 2, b + 3); } bg.setIndex(ix); bg.setAttribute('position', new T.BufferAttribute(new Float32Array(co), 3)); bg.setAttribute('w', new T.BufferAttribute(new Float32Array(us), 2)); bg.setAttribute('sd', new T.BufferAttribute(new Float32Array(sd), 1)); bg.setAttribute('o', new T.BufferAttribute(new Float32Array(NB * 8 * 4), 4)); }
  const flyM = new T.ShaderMaterial({ ...glow, uniforms: { c: { value: new T.Color(0xb060ff) }, k: { value: 1 }, tm: { value: 0 }, fine: { value: 0 } }, vertexShader: 'attribute vec2 w;attribute float sd;attribute vec4 o;uniform float tm;varying vec2 u;void main(){u=w;float f=cos(tm*(17.+sd*9.)+sd*40.);float a=sd*50.+tm*(sd-.5)*3.;vec3 q=vec3(position.x*(.25+.75*abs(f)),position.y,abs(position.x)*f*.6);q.xy=mat2(cos(a),sin(a),-sin(a),cos(a))*q.xy;vec4 p=modelViewMatrix*vec4(o.xyz,1.);p.xyz+=q*o.w;gl_Position=projectionMatrix*p;}', fragmentShader: wingFS });
  const flies = put(new T.Mesh(bg, flyM)); flies.renderOrder = 7; let swarm = null;
  /** goal(i, t) gives the point butterfly i is heading for. */
  const butterflies = (from, goal) => { for (const b of B3) { b.p.copy(from()).add(V((R() - 0.5) * 0.3, (R() - 0.5) * 0.6, (R() - 0.5) * 0.3)); b.v.set((R() - 0.5) * 2, R() * 1.5, (R() - 0.5) * 2); } swarm = { goal, t: 0, k: 1, off: false }; flies.visible = true; };

  // ---- nerve fibres: the impulse jumps from node to node, as it does along myelin ----
  const NA = 6, axG = (() => { const g = [], n = 90, k = 8, p = [], u = [], ix = []; for (let i = 0; i <= n; i++) for (let j = 0; j <= k; j++) { p.push(0, 0, 0); u.push(j / k, i / n); if (i < n && j < k) { const a = i * (k + 1) + j, b = a + k + 1; ix.push(a, b, a + 1, b, b + 1, a + 1); } } const q = new T.BufferGeometry(); q.setAttribute('position', new T.BufferAttribute(new Float32Array(p), 3)); q.setAttribute('uv', new T.BufferAttribute(new Float32Array(u), 2)); q.setIndex(ix); return q; })();
  const axons = Array.from({ length: NA }, () => put(new T.Mesh(axG, new T.ShaderMaterial({ side: T.DoubleSide, transparent: true, uniforms: { a: { value: V() }, b: { value: V() }, m: { value: V() }, grow: { value: 0 }, h: { value: -1 }, k: { value: 1 }, c: { value: new T.Color(0xa95cff) } },
    vertexShader: 'uniform vec3 a,b,m;uniform float grow;varying float s,q;varying vec3 n,v;void main(){s=uv.y*grow;float e=1.-s;vec3 p=a*e*e+m*2.*s*e+b*s*s;vec3 t=normalize(2.*e*(m-a)+2.*s*(b-m)+vec3(1e-4));vec3 x=normalize(cross(t,vec3(.13,.9,.31))),y=cross(t,x);float f=abs(fract(s*9.)-.5)*2.;q=smoothstep(.98,.80,f);float r=mix(.008,.03,sqrt(max(q,0.)))*smoothstep(1.,.96,uv.y);float g=uv.x*6.2832;n=x*cos(g)+y*sin(g);p+=n*r;vec4 w=viewMatrix*vec4(p,1.);v=-w.xyz;n=(viewMatrix*vec4(n,0.)).xyz;gl_Position=projectionMatrix*w;}',
    fragmentShader: 'varying float s,q;varying vec3 n,v;uniform vec3 c;uniform float h,k;void main(){float f=1.-abs(dot(normalize(n),normalize(v)));float nd=floor(h*9.)/9.+.5/9.;float at=exp(-pow((s-nd)*9.,2.)*1.1);vec3 col=mix(c*.9,vec3(.30,.26,.42),q)+c*f*f*1.3+(c*3.+vec3(1.6))*at*step(0.,h)*step(h,1.05);gl_FragColor=vec4(col*k,k);}' })))); let ax = null;
  const fibres = (from, to, dur = 0.6) => { ax = { from, to, t: 0, dur, h: -1, off: 0 }; for (const o of axons) o.visible = true; };

  // ---- a column of fire out of the floor ----
  const pilM = new T.ShaderMaterial({ transparent: true, depthWrite: false, premultipliedAlpha: true, side: T.DoubleSide, uniforms: { tm: { value: 0 }, k: { value: 0 } }, vertexShader: 'varying vec2 u;varying float f;void main(){u=uv;vec3 p=position;float w=1.+.35*sin(uv.y*7.)*.3+pow(uv.y,2.)*.9;p.xz*=w;vec4 q=modelViewMatrix*vec4(p,1.);f=abs(dot(normalize(normalMatrix*normal),normalize(q.xyz)));gl_Position=projectionMatrix*q;}',
    fragmentShader: `varying vec2 u;varying float f;uniform float tm,k;${NOISE}void main(){float n=fb(vec2(abs(u.x-.5)*11.+sin(u.y*5.+tm*2.)*.4,u.y*3.2-tm*3.4));float b=n*1.25+.18-u.y*.72-(1.-k)*1.1;float a=smoothstep(.12,.5,b)*smoothstep(.05,.5,f);float t=clamp((b-.12)*.92,0.,1.);vec3 c=mix(vec3(.10,.006,.0),vec3(.75,.10,.008),smoothstep(.05,.40,t));c=mix(c,vec3(1.7,.55,.05),smoothstep(.40,.74,t));c=mix(c,vec3(2.3,1.3,.45),smoothstep(.80,1.,t));gl_FragColor=vec4(c*a,a*.7);}` });
  const pil = put(new T.Mesh(new T.CylinderGeometry(0.62, 0.42, 4.4, 40, 12, true).translate(0, 2.2, 0), pilM)); pil.renderOrder = 5; let pl = null;
  const pillar = (x, dur) => { pil.position.set(x, 0, 0); pil.visible = true; pl = { t: 0, dur }; };

  // ---- the room falls away: speed, and a heartbeat ----
  const voidM = new T.ShaderMaterial({ depthWrite: false, depthTest: false, uniforms: { c: { value: new T.Color() }, tm: { value: 0 }, asp: { value: 1 }, in0: { value: 0 } }, vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=vec4(position.xy*2.,.9999,1.);}',
    fragmentShader: `varying vec2 u;uniform vec3 c;uniform float tm,asp,in0;${NOISE}float eg(float x){x=fract(x);return exp(-pow((x-.2)/.035,2.))*.13-exp(-pow((x-.33)/.011,2.))*.18+exp(-pow((x-.36)/.013,2.))-exp(-pow((x-.40)/.015,2.))*.3+exp(-pow((x-.6)/.06,2.))*.24;}
      void main(){vec2 p=vec2(u.x*asp,u.y);float r=length(p),a=atan(p.y,p.x);float s=vn(vec2(a*26.,tm*1.6-r*1.3))*vn(vec2(a*61.+9.,tm*2.4-r*2.2));float l=smoothstep(.30,.62,s)*smoothstep(.22,1.15,r);float ink=fb(p*1.5+vec2(tm*.35,-tm*.2));vec3 col=c*(.05+.28*ink*smoothstep(1.7,.1,r))+c*l*1.5+vec3(1.)*l*l*.35;
      float y=p.y-.05-eg(p.x*.42+tm*.55)*.62;float d=abs(y)/(1.+abs(dFdx(y)/max(dFdx(p.x),1e-4)));col+=(c*1.6+.5)*(smoothstep(.016,.0,d)+.22*smoothstep(.11,0.,d))*smoothstep(-1.4,.9,p.x*.6+.4);gl_FragColor=vec4(col*in0,1.);}` });
  const back = put(new T.Mesh(new T.PlaneGeometry(1, 1), voidM)); back.renderOrder = -20; let vd = 0;

  return {
    puff, serpent, burst, freeze, thaw, crystal, shatter, freezeFloor, rock, pillar, butterflies, fibres,
    crack: (v) => { iceU.crack.value = v; }, impulse: () => { if (ax) ax.h = 0; }, cutFibres: () => { if (ax) ax.off = 1; }, scatter: () => { if (swarm) { swarm.off = true; for (const b of B3) b.v.add(V((R() - 0.5) * 7, R() * 4, (R() - 0.5) * 7)); } },
    wings: (A, on) => { if (on) { wg = { A, k: wg ? wg.k : 0, on: 1 }; wings.visible = true; } else if (wg) wg.on = 0; },
    room: (color) => { back.visible = !!color; if (color) { voidM.uniforms.c.value.set(color); voidM.uniforms.in0.value = 0; } vd = color ? 1 : 0; }, inVoid: () => vd > 0,
    xr(on) { hot.xr.value = on ? 1 : 0; bodyM.blending = headM.blending = on ? T.AdditiveBlending : T.NormalBlending; bodyM.depthWrite = headM.depthWrite = !on; for (const o of [flames, frost, pil, wings, flies, crystals, chips, rocks, ...axons]) { if (on) { o.userData.was = o.visible; o.visible = false; } else if (o.userData.was) { o.visible = true; o.userData.was = false; } } for (const o of shell) o.visible = !on; if (!on) bones.visible = false; },
    /** Something bright is in the air: the room's dimmer must not swallow it. */
    busy: () => flames.visible || body.visible || pil.visible || flies.visible || axons[0].visible || wings.visible,
    head: () => head.position,
    tick(dt, real) {
      time += dt; tickSnake(dt); tickFire(dt);
      if (level) { level.t += dt; const e = clamp(level.t / level.dur); iceU.lvl.value = -0.2 + e * (level.top + 0.4); if (e >= 1 && level.done) { const f = level.done; level.done = null; f(); } }
      if (crystals.visible) { let any = 0; cry.forEach((c, i) => { let s = 0; if (c.on) { any = 1; c.t += dt; if (c.on === 1) { const e = clamp(c.t / 0.16); s = e <= 0 ? 0 : 1 + Math.sin(e * Math.PI) * 0.25 - (1 - e) ** 2; } else { c.f = (c.f ?? 1) - dt * 3; s = Math.max(0, c.f); if (!s) { c.on = 0; c.f = undefined; } } } qt.setFromUnitVectors(UP, c.d || UP); M.compose(c.p || O0, qt, X.set((c.w || 0) * s, (c.h || 0) * s, (c.w || 0) * s)); crystals.setMatrixAt(i, M); }); crystals.instanceMatrix.needsUpdate = true; if (!any) crystals.visible = false; }
      flyers(chips, sh, dt); flyers(rocks, rk, dt);
      if (fr) { fr.t += dt; frostM.uniforms.r.value = 1.25 * ease(clamp(fr.t / fr.dur)); }
      if (wg) { wg.k += ((wg.on ? 1 : 0) - wg.k) * Math.min(1, dt * 7); wingM.uniforms.k.value = wg.k * 0.95; if (!wg.on && wg.k < 0.02) { wg = null; wings.visible = false; } else { const p = wg.A.pos('Spine2', V()); wings.position.copy(p).add(V(0, 0.08, 0)); D.copy(cam.position).sub(p).setY(0).normalize(); wings.position.addScaledVector(D, -0.16); wings.quaternion.setFromUnitVectors(V(0, 0, 1), D); const f = 0.78 + 0.22 * Math.sin(time * 9), z = 1.5 * (0.5 + 0.5 * wg.k); wings.scale.setScalar(z); wings.children[0].scale.x = f; wings.children[1].scale.x = -f; } }
      if (swarm) { swarm.t += dt; flyM.uniforms.tm.value = time; if (swarm.off) swarm.k -= dt * 0.8; flyM.uniforms.k.value = Math.max(0, swarm.k); const a = bg.attributes.o.array; B3.forEach((b, i) => { if (!swarm.off) { const g = swarm.goal(i / NB, swarm.t, b.s); b.v.addScaledVector(D.copy(g).sub(b.p), dt * 34); b.v.multiplyScalar(Math.exp(-dt * 6.5)); } else b.v.multiplyScalar(Math.exp(-dt * 1.8)); b.p.addScaledVector(b.v, dt); for (let k = 0; k < 8; k++) a.set([b.p.x, b.p.y, b.p.z, 0.038 + b.s * 0.05], (i * 8 + k) * 4); }); bg.attributes.o.needsUpdate = true; if (swarm.k <= 0) { swarm = null; flies.visible = false; } }
      if (ax) { ax.t += dt; if (ax.h >= 0) ax.h += dt * 2.6; if (ax.off) ax.off += dt * 3; const A = ax.from(), B = ax.to(), g = clamp(ax.t / ax.dur); axons.forEach((o, i) => { const u = o.material.uniforms, a = i / NA * 6.2832; u.a.value.copy(A); u.b.value.copy(B).add(V(Math.cos(a) * 0.09, Math.sin(a) * 0.32, Math.sin(a) * 0.09)); u.m.value.copy(A).lerp(B, 0.5).add(V(0, Math.cos(a + time * 1.3) * 0.42 + 0.12, Math.sin(a + time * 1.3) * 0.5)); u.grow.value = ease(g); u.h.value = ax.h < 0 ? (ax.t * 1.6 + i * 0.17) % 1.6 : ax.h; u.k.value = clamp(2 - ax.off); }); if (ax.off > 2) { ax = null; for (const o of axons) o.visible = false; } }
      if (pl) { pl.t += dt; pilM.uniforms.tm.value = time; pilM.uniforms.k.value = Math.min(1, pl.t * 5) * clamp((pl.dur - pl.t) * 2.5); if (pl.t > pl.dur) { pl = null; pil.visible = false; } }
      if (back.visible) { voidM.uniforms.tm.value += real; voidM.uniforms.asp.value = cam.aspect; voidM.uniforms.in0.value = Math.min(1, voidM.uniforms.in0.value + real * 9); }
      iceU.tm.value = time;
    },
    /** For compiling ahead: show everything once, then hide it. */
    show(on) { for (const o of all) { if (on) { o.userData.v = o.visible; o.visible = true; } else o.visible = o.userData.v || false; } },
    stop() { thaw(); snake = level = fr = wg = swarm = ax = pl = null; vd = 0; burning = 0; for (const o of P) o.l = 0; for (const c of cry) c.on = 0; for (const c of [...sh, ...rk]) c.l = 0; this.xr(false); for (const o of all) { o.visible = false; o.userData.was = false; } },
    dispose() { thaw(); for (const o of all) { o.removeFromParent(); o.traverse((x) => { if (x.geometry) x.geometry.dispose(); if (x.material) x.material.dispose(); }); } shellM.dispose(); cryM.dispose(); },
  };
}
