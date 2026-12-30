// The last blow, told as a short film. Seven finishers, one for each fighter: our own moves, names and
// staging, on recorded acrobatics (CMU) and a few hand-written poses. No blood and no injury: the
// deciding hit is shown as a radiograph of two healthy skeletons. At most one soft flash per film,
// because some of the people watching have photosensitive epilepsy.
import * as T from '../../vendor/three.js';
import { makeXray } from './xray.js';
import { makeElements } from './elements.js';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = (t) => t * t * (3 - 2 * t), R = Math.random;

export function makeFinishers(X) {
  const { scene, cam } = X, E = makeElements(scene, cam); let live = [], xr = null, dimNow = 0, dimTo = 0;

  // ---- light and matter ----
  const add = { transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide };
  // lightning: a jagged ribbon that is redrawn about twenty times a second and always faces the camera
  const SEG = 14, bolts = Array.from({ length: 9 }, () => {
    const g = new T.BufferGeometry(), p = new Float32Array((SEG + 1) * 6), e = new Float32Array((SEG + 1) * 2), ix = []; for (let i = 0; i < SEG; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); for (let i = 0; i <= SEG; i++) { e[i * 2] = -1; e[i * 2 + 1] = 1; }
    g.setIndex(ix); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('e', new T.BufferAttribute(e, 1));
    const m = new T.ShaderMaterial({ ...add, uniforms: { c: { value: new T.Color() }, k: { value: 1 } }, vertexShader: 'attribute float e;varying float v;void main(){v=e;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying float v;uniform vec3 c;uniform float k;void main(){float a=clamp(1.-abs(v),0.001,1.);gl_FragColor=vec4((c*a*a*1.1+vec3(1.)*pow(a,8.)*2.2)*k,1.);}' });
    const o = new T.Mesh(g, m); o.frustumCulled = false; o.visible = false; scene.add(o); return { o, p, m, a: V(), b: V(), t: 0, on: 0 };
  });
  let bi = 0; const view = V(), side = V(), P = V(), Q = V();
  function bolt(from, to, { color = 0x8fd0ff, life = 0.3, width = 0.035, wild = 0.13 } = {}) { const b = bolts[bi = (bi + 1) % bolts.length]; Object.assign(b, { from, to, on: life, L: life, width, wild, t: 9 }); b.m.uniforms.c.value.set(color); b.o.visible = true; return b; }
  function drawBolts(dt) {
    for (const b of bolts) {
      if (!b.o.visible) continue; b.on -= dt; if (b.on <= 0) { b.o.visible = false; continue; } b.m.uniforms.k.value = Math.min(1, b.on / b.L * 2); b.t += dt; if (b.t < 0.05) continue; b.t = 0;
      const A = b.from(), B = b.to(), n = B.clone().sub(A), len = n.length(); n.normalize(); let ox = 0, oy = 0; const u = V(-n.y, n.x, 0.2).normalize(), w = n.clone().cross(u);
      for (let i = 0; i <= SEG; i++) { const f = i / SEG, env = Math.sin(f * Math.PI); ox = ox * 0.5 + (R() - 0.5) * b.wild * 1.6; oy = oy * 0.5 + (R() - 0.5) * b.wild * 1.6; P.copy(A).addScaledVector(n, f * len).addScaledVector(u, ox * env).addScaledVector(w, oy * env); view.copy(cam.position).sub(P); side.copy(n).cross(view).normalize().multiplyScalar(b.width * (0.5 + 0.5 * env)); b.p.set([P.x + side.x, P.y + side.y, P.z + side.z, P.x - side.x, P.y - side.y, P.z - side.z], i * 6); }
      b.o.geometry.attributes.position.needsUpdate = true;
    }
  }
  // a wave that runs out over the floor
  const wave = new T.Mesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new T.ShaderMaterial({ ...add, uniforms: { t: { value: 1 }, c: { value: new T.Color() }, crack: { value: 0 } }, vertexShader: 'varying vec2 u;void main(){u=(uv-.5)*2.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 u;uniform float t,crack;uniform vec3 c;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    void main(){float d=length(u),a=atan(u.y,u.x),r=1.-pow(max(0.0001,1.-t),2.6);float w=smoothstep(.16,0.,abs(d-r*.96))*smoothstep(0.,.02,r-d+.12)*pow(max(0.0001,1.-t),1.3);float s=floor((a+3.1416)*2.55);float j=h(vec2(s,3.)),wob=sin(d*23.+s*9.)*.09+sin(d*51.+s)*.03,ca=abs(fract((a+3.1416)*2.55+wob*(1.-d))-.5);float k=smoothstep(.12*(1.1-d),0.,ca*d*1.2)*step(d,(.45+.5*j)*min(1.,r*1.25))*crack*clamp(1.6-t*.8,0.,1.);gl_FragColor=vec4(c*(w*2.4+k*3.)+vec3(1.,.8,.5)*k*k*1.4,1.);}` })); wave.position.y = 0.012; wave.visible = false; wave.renderOrder = 2; scene.add(wave); let wv = null;
  const ripple = (x, color, size = 6, dur = 0.8, crack = 0) => { wave.position.x = x; wave.scale.set(size, 1, size); wave.material.uniforms.c.value.set(color); wave.material.uniforms.crack.value = crack; wave.visible = true; wv = { t: 0, dur }; };
  // a cut: a long thin crescent of light that stays in the air
  const slashG = (() => { const n = 24, p = [], e = [], ix = []; for (let i = 0; i <= n; i++) { const f = i / n, a = (f - 0.5) * 1.5, w = Math.sin(f * Math.PI) * 0.035; p.push(Math.sin(a) * 1.05, Math.cos(a) * 1.05 - 0.9 + w, 0, Math.sin(a) * 1.05, Math.cos(a) * 1.05 - 0.9 - w, 0); e.push(f, 1, f, -1); if (i < n) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(p), 3)); g.setAttribute('e', new T.BufferAttribute(new Float32Array(e), 2)); g.setIndex(ix); return g; })();
  const cuts = Array.from({ length: 6 }, () => { const m = new T.Mesh(slashG, new T.ShaderMaterial({ ...add, depthTest: false, uniforms: { t: { value: 0 }, k: { value: 0 }, c: { value: new T.Color(0x7dffc4) } }, vertexShader: 'attribute vec2 e;varying vec2 v;void main(){v=e;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 v;uniform float t,k;uniform vec3 c;void main(){float a=clamp(1.-abs(v.y),0.001,1.);float on=smoothstep(t,t-.08,v.x);gl_FragColor=vec4((c*a*1.3+vec3(1.)*pow(a,4.)*2.4)*on*k,1.);}' })); m.visible = false; m.renderOrder = 8; m.frustumCulled = false; scene.add(m); return m; });
  const slash = (i, p, rot, size = 1) => { const m = cuts[i]; m.position.copy(p); m.userData = { rot, t: 0, off: 0 }; m.scale.setScalar(size); m.visible = true; };
  const embers = (p, n, color, up = 2, spread = 1, size = 0.02, grav = 1) => { for (let i = 0; i < n; i++) { const a = R() * 6.28; X.spark(p, V(Math.cos(a) * spread * R(), up * (0.3 + R()), Math.sin(a) * spread * R()), color, 0.5 + R() * 0.8, size * (0.5 + R()), grav, 1.2); } };

  // ---- camera: a film shot is a function of real seconds since the cut; it keeps moving while time stands still ----
  const tall = () => Math.max(1, 1.25 / cam.aspect);
  const film = (f, blend = 0) => X.film((t) => { const o = f(t); return { p: o[0], l: o[1], f: o[2] || 36 }; }, blend);
  // around a point: angle 0 is the front, positive turns towards the winner's back
  const orbit = (at, r, a0, a1, y0, y1, dur, fov, dir, blend = 0) => film((t) => { const e = ease(clamp(t / dur)), a = a0 + (a1 - a0) * e, c = at(), k = r * tall(); return [V(c.x - Math.sin(a) * k * dir, Math.max(0.16, y0 + (y1 - y0) * e), c.z + Math.cos(a) * k), c, fov]; }, blend);
  const mid = (A, B, y = 1.1) => () => V((A.x + B.x) / 2, y, 0), on = (F, n, dy = 0) => () => F.pos(n, V()).add(V(0, dy, 0));

  // ---- shared beats ----
  const J = ['Head', 'Spine2', 'L_Hand', 'R_Hand', 'L_Foot', 'R_Foot', 'L_Calf', 'R_Calf', 'Pelvis'];
  const crawl = (B, dur, color) => { let n = 0; const go = () => { if (n++ * 0.09 > dur) return; const a = J[R() * J.length | 0], b = J[R() * J.length | 0]; if (a !== b) bolt(() => B.pos(a, V()), () => B.pos(b, V()), { color, life: 0.16, width: 0.02, wild: 0.16 }); X.at(0.09, go); }; go(); };
  /** The deciding moment: time stops, the picture turns into a radiograph, the camera travels round it. */
  function film0(A, B, at, dur = 0.85, a0 = -0.5, a1 = 0.55, y = 1.1, r = 2.05) {
    if (!xr) xr = makeXray(scene); X.slow(0.012, true); xr.show(A, B); X.sfx('xray', 1); X.trail(false); E.xr(true); X.xray(1);
    orbit(at, r, a0, a1, y, y + 0.12, dur * 1.1, 38, A.dir);
    X.real(dur, () => { xr.hide(); E.xr(false); X.xray(0); });
  }
  const land = (B, color = 0x6d7a88) => { X.shake(0.05); X.sfx('land', 1); for (let n = 0; n < 34; n++) { const a = R() * 6.28; X.spark(V(B.x + Math.cos(a) * 0.4, 0.05, Math.sin(a) * 0.4), V(Math.cos(a) * (0.6 + R() * 1.4), 0.3 + R() * 0.8, Math.sin(a) * 1.2), color, 0.8 + R() * 0.6, 0.05, 0.6, 3); } };
  const fall = (B, vx, vy, { speed = 1, from = 0.32, clip = 'ko', done } = {}) => { B.play(clip, { from, speed, fade: 0.12, hold: true }); B.ko = true; B.stiff = 0; B.vx = vx; B.vy = vy; B.air = true; B.land = () => { land(B); done && done(); }; };
  function pose(A, B) { // the winner, with the loser left on the floor behind
    X.slow(1); dimTo = 0.35; A.turnTo = 0.95; A.energy = 1; A.play('win', { fade: 0.4, loop: true }); X.end();
    film((t) => { const e = ease(clamp(t / 5)), k = tall(); return [V(A.x + A.dir * (1.7 - e * 0.9), 0.5 + e * 0.42, (2.75 + e * 0.3) * k), V(A.x + A.dir * 0.36 * k, 0.98, 0), 40]; }, 0.9);
  }
  const enter = (A, B) => { dimTo = 1; B.play('dazed', { loop: true, fade: 0.35 }); B.energy = 0.4; A.turnTo = 0.25; B.turnTo = 0.25; X.sfx('charge0', 0.7); };
  // Every film opens the same way: the room falls away and the fighter gathers it in, close to the lens.
  function power(A, color, dur, { bone = 'Head', dy = -0.1, r = 1.25, y = -0.35 } = {}) {
    const d = A.dir; E.room(color); X.room(true); X.sfx('charge0', 0.9); X.sfx('charge', 1); A.turnTo = 0.62;
    film((t) => { const h = A.pos(bone, V()).add(V(0, dy, 0)), k = Math.sqrt(tall()), e = ease(clamp(t / dur)); return [h.clone().add(V(d * (0.75 - e * 0.3), y + e * 0.12, (r - e * 0.22) * k)), h.add(V(d * 0.06, 0, 0)), 40]; });
    X.at(dur, () => { E.room(null); X.room(false); A.turnTo = 0.25; });
  }
  const dash = (A, x, d) => { A.tw = { a: A.x, t: 0, d }; A.tx = x; A.stiff = 12; };

  const ACTS = {
    // Code Red is what a hospital calls when there is a fire. The serpent of Asclepius answers.
    red(A, B) {
      const d = A.dir, a = A.x, b = B.x; enter(A, B); power(A, 0xff3410, 0.85, { dy: -0.28 }); A.play('shove', { to: 0.74, hold: true, fade: 0.15, speed: 1.2 }); let n = 0;
      const warm = () => { if (n++ > 15) return; for (const h of ['L', 'R']) for (let i = 0; i < 2; i++) E.puff(A.pos(h, V()), V((R() - 0.5) * 0.5, 0.5, (R() - 0.5) * 0.5), { life: 0.35, size: 0.07 + n * 0.007 }); X.at(0.05, warm); }; X.at(0.1, warm);
      const P = [], put = (x, y, z) => P.push(V(x, y, z)), coil = (x, turns, r0, r1, y0, y1, a0, k) => { for (let i = 0; i <= k; i++) { const f = i / k, q = a0 + f * turns * 6.2832, r = r0 + (r1 - r0) * f; put(x + Math.cos(q) * r * d, y0 + (y1 - y0) * f, Math.sin(q) * r); } };
      put(a - d * 1.3, -0.7, -1.1); put(a - d * 1.0, 0.0, -0.8); coil(a, 1.15, 0.74, 0.66, 0.35, 1.7, 3.7, 9); const i1 = P.length - 1; put(a + d * 0.35, 2.2, 0.85); put((a + b) / 2, 1.75, 1.15); const i2 = P.length - 1; put(b - d * 0.55, 0.95, 0.95); coil(b, 1.9, 0.66, 0.5, 0.42, 1.36, 1.35, 14); const i3 = P.length - 1; put(b + d * 0.42, 1.75, -0.42); put(b + d * 0.02, 2.28, -0.12); put(b - d * 0.62, 2.22, 0.28); const i4 = P.length - 1; put(b - d * 0.5, 1.85, 0.26); put(b - d * 0.12, 1.42, 0.16);
      X.at(0.85, () => { A.play('lift', { to: 1.5, hold: true, fade: 0.2, speed: 1.2 }); E.serpent(P, [[0, 0], [0.95, i1], [1.4, i2], [2.2, i3], [2.62, i4], [2.86, i4 + 0.12], [2.98, P.length - 1, 'fast']], { mouth: (t) => (t > 2.3 ? Math.min(1.05, (t - 2.3) * 2.6) : 0.22 + 0.1 * Math.sin(t * 6)) }); X.sfx('fire', 1); ripple(a, 0xff5a1a, 4.5, 1.0); film((t) => { const k = tall(), e = ease(clamp(t / 1.2)); return [V(a + d * (1.5 - e * 0.5), 0.3 + e * 0.25, 3.0 * k), V(a + d * 0.25, 1.2, 0), 42]; }); });
      X.at(2.1, () => { X.sfx('fire', 1); film((t) => { const k = tall(), e = ease(clamp(t / 1.3)); return [V(b - d * (1.1 - e * 0.9), 0.55 + e * 0.35, 2.65 * k), V(b - d * 0.12, 1.15 + e * 0.18, 0), 42]; }, 0.25); B.play('dazed', { loop: true, from: 0.4, fade: 0.2 }); });
      X.at(3.35, () => { X.slow(0.5); film((t) => { const k = tall(), h = E.head(); return [V(b - d * 1.0, 1.5, 2.0 * k), V(b - d * 0.2, 1.62 - t * 0.1, 0.1).lerp(h, 0.25), 40]; }, 0.2); }); X.at(3.7, () => X.slow(1, true));
      X.at(3.84, () => {
        const p = B.pos('Spine2', V()).add(V(-d * 0.08, 0.08, 0.12)); X.hit(p, 1.5, B, d); X.flash(0.25); film0(A, B, () => V(b - d * 0.12, 1.2, 0), 1.15, -0.55, 0.6, 1.15, 2.2);
        X.real(1.17, () => { X.slow(0.32, true); E.burst(V(b, 1, 0)); X.sfx('fire', 1.4); X.sfx('land', 1); X.shake(0.07); fall(B, d * 1.5, 3.1, { speed: 0.85 }); B.knock(1.1); ripple(b, 0xff6a20, 7, 0.9); embers(V(b, 1, 0), 50, 0xffa04a, 2.2, 2.2, 0.018, 1); film((t) => { const k = tall(); return [V((a + b) / 2 - d * 0.3, 0.45, 3.0 * k), V((a + b) / 2 + d * 0.4, 1.15 - t * 0.1, 0), 42]; }); X.real(0.8, () => X.slow(1)); });
      });
      X.at(4.85, () => pose(A, B));
    },
    // Butterfly Needle: two jabs to open the way, then a butterfly kick, and a back flip for the gallery.
    violet(A, B) {
      const d = A.dir, b = B.x; enter(A, B); power(A, 0x8a2cff, 0.85, { dy: -0.18, r: 1.5 }); A.play('win', { fade: 0.25, speed: 0.9 }); E.wings(A, true);
      E.butterflies(() => A.pos('Spine2', V()), (i, t, s) => { if (t < 0.95) { const q = i * 40 + t * 5; return V(A.x + Math.cos(q) * (0.45 + s * 0.35), 0.5 + ((i * 7 + t * 0.9) % 1) * 1.6, Math.sin(q) * (0.45 + s * 0.35)); } const q = i * 60 + t * (6 + s * 3); return V(b + Math.cos(q) * (0.34 + s * 0.3), 0.25 + ((i * 11 + t * 0.6) % 1) * 1.65, Math.sin(q) * (0.34 + s * 0.3)); });
      X.at(0.85, () => { A.clear(0.2); X.sfx('whoosh', 0.8); film((t) => { const k = tall(); return [V(A.x - d * (0.9 - t * 0.3), 1.45 - t * 0.2, 2.3 * k), V(b - d * 0.45, 1.12, 0), 40]; }); });
      X.at(1.75, () => { dash(A, B.x - d * 0.84, 0.45); A.play('butter', { from: 0.12, speed: 1.05, fade: 0.14, out: 0.35 }); A.turnTo = 0.1; X.sfx('whoosh', 1); film((t) => { const k = tall(); return [V((A.x + B.x) / 2 - d * (0.9 - t * 0.35), 0.34 + t * 0.25, 2.6 * k), V((A.x + B.x) / 2, 1.12, 0), 40]; }); X.trail(A, 'L_Foot', 0.75, 0.1); });
      X.at(2.1, () => X.slow(0.38)); // the turn in the air, slowly
      X.at(2.305, () => {
        const p = A.pos('L_Foot', V()).lerp(B.pos('Head', V()), 0.5); X.hit(p, 1.5, B, d); film0(A, B, () => V((A.x + B.x) / 2 - d * 0.12, 1.12, 0), 0.9, 0.6, -0.55, 1.0);
        X.real(0.92, () => { X.slow(0.35, true); E.scatter(); fall(B, d * 1.5, 3.0, { speed: 0.9 }); B.knock(1.2, 0.8); X.trail(A, 'L_Foot', 0.3, 0.09); film((t) => { const k = tall(); return [V(B.x + d * 1.3, 0.45, 2.3 * k), V((A.x + B.x * 1.4) / 2.4, 1.05 - t * 0.1, 0), 40]; }); X.real(0.6, () => X.slow(1)); });
      });
      X.at(3.3, () => { A.play('flipk', { fade: 0.16, out: 0.3, speed: 0.95 }); A.turnTo = 0.5; dash(A, A.x - d * 0.35, 0.8); X.sfx('whoosh', 0.7); film((t) => { const k = tall(); return [V(A.x + d * (0.8 - t * 0.3), 0.36, 2.5 * k), V(A.x + d * 0.2, 1.12, 0), 40]; }); X.at(0.3, () => X.slow(0.55)); X.at(0.62, () => X.slow(1)); });
      X.at(4.3, () => { X.sfx('land', 0.5); pose(A, B); E.wings(A, false); });
    },
    // Final Cut: the surgeon walks through. Nothing seems to happen. Then every cut arrives at once.
    green(A, B) {
      const d = A.dir; enter(A, B); power(A, 0x12c47c, 0.8, { dy: -0.06, r: 1.1, y: -0.12 }); A.turnTo = 0.5; A.play('hips', { fade: 0.12, loop: true }); X.at(0.8, () => A.clear(0.12));
      X.at(0.8, () => { film((t) => { const k = tall(); return [V(B.x + d * 0.2, 0.42, 3.0 * k), V(B.x - d * 0.1, 1.05, 0), 38]; }); });
      X.at(0.98, () => { A.play('heavy', { from: 0.34, speed: 1.1, fade: 0.06, out: 0.5 }); A.z = 0; A.zt = 0.42; dash(A, B.x + d * 1.3, 0.24); A.charge = 1.4; X.trail(A, 'R', 0.34, 0.12); X.sfx('slash', 1); X.ca(0.05); });
      X.at(1.06, () => X.slow(0.12)); X.at(1.11, () => { slash(0, B.pos('Spine2', V()).add(V(0, 0, 0.25)), 0.5 * d, 1.1); X.slow(1); });
      X.at(1.3, () => { A.charge = 0; A.turnTo = 1.2; A.clear(0.4); A.play('hips', { fade: 0.35, loop: true }); B.energy = 0; cuts[0].userData.off = 1; X.sfx('hush', 1); film((t) => { const k = tall(); return [V(A.x + d * (0.6 - t * 0.12), 1.0, 2.25 * k), V((A.x + B.x) / 2, 1.1, 0), 35]; }, 0); });
      X.at(2.15, () => { // the film: five lines, drawn one after another over the still picture
        const c = B.pos('Spine2', V()).add(V(0, 0, 0.24)); film0(A, B, () => V((B.x * 3 + A.x) / 4, 1.12, 0), 1.0, -0.3, 0.12, 1.12);
        [[0.6, 0.16, 0], [-0.7, 0.02, 0.06], [2.6, -0.16, -0.05], [0.1, -0.3, 0], [-1.15, 0.2, 0.02]].forEach(([r, y, x], i) => X.real(0.12 + i * 0.14, () => { slash(i + 1, c.clone().add(V(x, y, 0)), r, 1.05); X.sfx('slash', 0.55); }));
        X.real(1.02, () => { for (const m of cuts) m.userData.off = 1; X.slow(0.12, true); X.cut(0, [0.55, 0.835, 0.05, 0.075]); X.cut(1, [-0.64, 0.77, -0.08, -0.06]); X.sfx('slash', 1.2); X.real(0.5, () => { X.cut(0, null); X.cut(1, null); X.slow(0.45, true); }); X.hit(B.pos('Spine2', V()), 1.05, B, -d, 1); B.knock(-0.5, 0.6); fall(B, -d * 1.9, 2.0, { from: 0.2, speed: 1.0 }); embers(B.pos('Spine2', V()), 40, 0x7dffc4, 1.6, 2.2, 0.018, 2); film((t) => { const k = tall(); return [V(A.x + d * 0.2, 0.72, 2.5 * k), V((A.x + B.x) / 2 - d * 0.1, 0.95, 0), 38]; }); X.real(0.6, () => X.slow(1)); });
      });
      X.at(3.1, () => { A.zt = 0.3; pose(A, B); });
    },
    // Code Blue: everything stops. Then one light tap, the way one tests a reflex.
    cobalt(A, B) {
      const d = A.dir, a = A.x, b = B.x, C = 0x8fd0ff; enter(A, B); power(A, 0x1a6cff, 0.8, { dy: -0.12 }); A.play('shove', { to: 0.74, hold: true, fade: 0.15, speed: 1.2 }); let n = 0;
      const chill = () => { if (n++ > 13) return; for (const h of ['L', 'R']) E.puff(A.pos(h, V()), V((R() - 0.5) * 0.3, -0.1, 0.2), { life: 0.5, size: 0.10, grow: 1.9, tint: C, rise: -0.3 }); E.puff(A.pos('Head', V()).add(V(d * 0.12, -0.02, 0.08)), V(d * 0.9, -0.1, 0.25), { life: 0.5, size: 0.05, grow: 4, tint: 0xcfeaff, rise: 0.1 }); X.at(0.055, chill); }; X.at(0.08, chill);
      X.at(0.8, () => { A.play('shove', { from: 0.70, speed: 0.8, fade: 0.05, out: 0.5 }); X.sfx('whoosh', 1); film((t) => { const k = tall(), e = ease(clamp(t / 0.9)); return [V(a + d * (0.1 + e * 0.7), 0.3 + e * 0.1, 2.7 * k), V(a + d * (0.55 + e * 0.6), 0.95, 0), 42]; }); });
      X.at(0.95, () => { X.sfx('ice', 1); E.freezeFloor((a + b) / 2 + d * 0.3, 4.6, 0.9); X.shake(0.03); for (let i = 0; i < 22; i++) { const f = i / 21, x = a + d * (0.55 + f * (Math.abs(b - a) - 0.85)); E.crystal(V(x, -0.04, (R() - 0.5) * 0.5), V(d * 0.5 + (R() - 0.5) * 0.5, 0, (R() - 0.5) * 0.7), 0.16 + f * 0.24 + R() * 0.16, 0.035 + R() * 0.045, f * 0.32); } let m = 0; const jet = () => { if (m++ > 12) return; const g = A.pos('L', V()).lerp(A.pos('R', V()), 0.5); for (let i = 0; i < 3; i++) E.puff(g, V(d * (4 + R() * 2), (R() - 0.6) * 0.8, (R() - 0.5) * 0.9), { life: 0.4, size: 0.10, grow: 3, tint: C, rise: 0, drag: 0.6 }); X.at(0.035, jet); }; jet(); });
      X.at(1.32, () => { E.freeze(B, 0.8, () => { B.frozen = true; }); B.layers.forEach((l) => { l.speed = 0.3; }); X.sfx('ice', 1.2); for (let i = 0; i < 30; i++) { const q = i / 30 * 6.2832 + R() * 0.2, r = 0.36 + R() * 0.32; E.crystal(V(b + Math.cos(q) * r, -0.05, Math.sin(q) * r), V(Math.cos(q) * 0.75, 0, Math.sin(q) * 0.75), 0.18 + R() * 0.34, 0.035 + R() * 0.05, R() * 0.45); } film((t) => { const k = tall(), e = ease(clamp(t / 0.95)); return [V(b - d * (0.95 - e * 0.45), 0.35 + e * 0.85, (2.05 - e * 0.1) * k), V(b, 0.45 + e * 0.85, 0), 40]; }); });
      X.at(2.25, () => { X.sfx('hush', 1); A.turnTo = 0.2; dash(A, b - d * 0.92, 0.5); film((t) => { const k = tall(); return [V((a + b) / 2 + d * (0.15 + t * 0.12), 0.8, 2.75 * k), V((a + b) / 2 + d * 0.35, 1.08, 0), 38]; }); });
      X.at(2.72, () => { A.play('combo', { from: 0, to: 0.36, speed: 0.55, fade: 0.2, out: 0.5 }); A.aims = [{ limb: 'L', t: X.now() + 0.38, B }]; X.at(0.12, () => film((t) => { const h = B.pos('Head', V()), k = Math.sqrt(tall()); return [h.clone().add(V(-d * (0.62 - t * 0.05), 0.08, 1.15 * k)), h.add(V(-d * 0.12, 0, 0)), 38]; })); });
      X.at(3.1, () => {
        X.sfx('tap', 1); X.slow(0.05, true); let c = 0; const split = () => { c += 0.11; E.crack(Math.min(1, c)); if (c < 1) X.real(0.055, split); }; X.real(0.18, () => { X.sfx('ice', 0.7); split(); });
        X.real(0.72, () => { E.crack(1); film0(A, B, () => V(b - d * 0.2, 1.12, 0), 0.95, -0.4, 0.5, 1.05, 2.2);
          X.real(0.97, () => { X.slow(0.16, true); B.frozen = false; E.shatter(B, d); X.sfx('shatter', 1); X.shake(0.06); X.hit(B.pos('Spine2', V()).add(V(-d * 0.2, 0, 0.2)), 0.9, B, d, 1); fall(B, d * 1.1, 1.7, { from: 0.2, speed: 0.9 }); film((t) => { const k = tall(), e = ease(clamp(t / 1.6)); return [V(b - d * (1.25 - e * 1.5), 0.75 + e * 0.25, 2.5 * k), V(b + d * 0.05, 1.05 - e * 0.25, 0), 42]; }); X.real(1.15, () => X.slow(1)); }); });
      });
      X.at(4.05, () => pose(A, B));
    },
    // Hard Reset: a flip that switches the other side off and on again. Mostly off.
    pixel(A, B) {
      const d = A.dir; enter(A, B); power(A, 0x10cfc6, 0.7, { dy: -0.05, r: 1.3 }); A.play('win', { fade: 0.2 });
      X.at(0.75, () => { dash(A, B.x - d * 0.8, 0.3); A.play('flipk', { from: 0.1, speed: 0.95, fade: 0.12, out: 0.35 }); A.turnTo = 0.08; X.sfx('whoosh', 1); X.trail(A, 'R_Foot', 0.85, 0.1); film((t) => { const k = tall(); return [V((A.x + B.x) / 2 + d * 0.3, 0.3, 2.4 * k), V((A.x + B.x) / 2, 1.18, 0), 42]; }); });
      X.at(1.17, () => {
        const p = B.pos('Head', V()); X.hit(p, 1.4, B, d); X.glitch(1); film0(A, B, () => V((A.x + B.x) / 2, 1.2, 0), 0.9, 0.55, -0.45, 0.9);
        X.real(0.92, () => { X.slow(0.35, true); fall(B, d * 1.5, 3.7, { speed: 0.75 }); X.glitch(0.6); let n = 0; const bits = () => { if (n++ > 14) return; const j = B.pos(J[R() * J.length | 0], V()); for (let i = 0; i < 5; i++) X.spark(j, V((R() - 0.5) * 1.6, R() * 1.8, (R() - 0.5) * 1.6), R() < 0.5 ? 0x35f2e4 : 0xffffff, 0.5 + R() * 0.5, 0.03 + R() * 0.03, 0.4, 2, 1); X.at(0.05, bits); }; bits(); film((t) => { const k = tall(); return [V((A.x + B.x) / 2 - d * 0.6, 0.5, 2.7 * k), V((A.x + B.x) / 2, 1.15, 0), 42]; }); X.real(0.7, () => { X.slow(1); X.sfx('off', 1); X.crt(1); X.real(0.85, () => { X.glitch(0.5); X.crt(0); X.sfx('tap', 1); X.real(0.35, () => X.glitch(0)); }); }); });
      });
      X.at(2.45, () => pose(A, B));
    },
    // Action Potential: up slowly to threshold, then all or nothing.
    cortex(A, B) {
      const d = A.dir, C = 0xa95cff, b = B.x; enter(A, B); power(A, 0x7a2cff, 0.8, { dy: -0.02, r: 1.15 }); A.play('lift', { to: 1.5, hold: true, fade: 0.3, speed: 1 }); A.charge = 1.5;
      X.at(0.8, () => { E.fibres(() => A.pos('R', V()), () => B.pos('Spine2', V()), 0.55); X.sfx('zap', 0.6); film((t) => { const k = tall(), e = ease(clamp(t / 1)); return [V(A.x + d * (0.2 + e * 0.55), 0.55 + e * 0.2, (2.75 + e * 0.15) * k), V((A.x + b) / 2 + d * 0.1, 1.22 + e * 0.12, 0), 42]; }); });
      X.at(1.3, () => { B.lift = 0.5; ripple(b, C, 3, 1.2); let n = 0; const hold = () => { if (n++ > 11) return; bolt(() => B.pos(J[R() * J.length | 0], V()), () => B.pos('Spine2', V()), { color: C, life: 0.12, width: 0.018 }); embers(V(b, 0.1, 0), 3, C, 1.8, 0.8, 0.014, -0.6); X.at(0.08, hold); }; hold(); });
      X.at(1.75, () => orbit(() => V((A.x + b) / 2 + d * 0.25, 1.35, 0), 2.75, -0.5, 0.25, 0.45, 0.8, 1.2, 42, d));
      X.at(2.3, () => { X.sfx('charge', 0.6); X.slow(0.55); E.impulse(); A.play('lift', { from: 1.5, speed: 0.9, fade: 0.04, out: 0.5 }); });
      X.at(2.68, () => {
        const p = B.pos('Spine2', V()); X.hit(p, 1.6, B, d); X.flash(0.22); X.sfx('zap', 1); for (let i = 0; i < 6; i++) bolt(() => p, () => B.pos(J[i], V()), { color: C, life: 1.0, width: 0.03, wild: 0.25 });
        film0(A, B, () => V((A.x + b * 2) / 3, 1.4, 0), 1.0, -0.5, 0.5, 1.15, 2.4);
        X.real(1.02, () => { X.slow(0.35, true); E.cutFibres(); B.lift = null; fall(B, d * 1.5, 2.2, { speed: 0.9 }); B.knock(1.1); crawl(B, 0.9, C); ripple(b, C, 6, 0.9, 0.3); A.charge = 0; film((t) => { const k = tall(); return [V((A.x + b) / 2 - d * 0.2, 0.6, 3.0 * k), V((A.x + b) / 2 + d * 0.4, 1.15 - t * 0.12, 0), 42]; }); X.real(0.7, () => X.slow(1)); });
      });
      X.at(3.75, () => pose(A, B));
    },
    // Meltdown: both fists into the floor, and the floor does the rest.
    omega(A, B) {
      const d = A.dir, C = 0xff5a1c; enter(A, B); power(A, 0xff3a08, 0.95, { dy: -0.05, r: 1.55, y: -0.5 }); A.play('slam', { to: 0.8, hold: true, fade: 0.25, speed: 0.62 }); X.at(0.95, () => film((t) => { const k = tall(); return [V(A.x + d * (1.35 - t * 0.1), 0.26, 2.3 * k), V(A.x + d * 0.25, 1.25, 0), 42]; })); let n = 0;
      const heat = () => { if (n++ > 11) return; A.charge = n / 6; for (const h of ['L', 'R']) { embers(A.pos(h, V()), 3, n % 2 ? 0xff7a2a : 0xffc06a, 1.1, 0.7, 0.016, -0.5); for (let i = 0; i < 2; i++) E.puff(A.pos(h, V()), V((R() - 0.5) * 0.4, 0.5, (R() - 0.5) * 0.4), { life: 0.5, size: 0.12 + n * 0.008 }); } X.shake(0.008 + n * 0.0012); X.at(0.1, heat); }; X.at(0.35, heat);
      X.at(1.6, () => { A.play('slam', { from: 0.8, speed: 0.9, fade: 0.03, out: 0.4 }); film((t) => { const k = tall(); return [V((A.x + B.x) / 2 - d * 0.1, 0.3, 2.75 * k), V((A.x + B.x) / 2, 0.95, 0), 42]; }); });
      X.at(1.74, () => { X.hit(V(A.x + d * 0.6, 0.12, 0.15), 1.6, A, d, 1); X.shake(0.09); ripple(A.x + d * 0.6, C, 7.5, 1.0, 1); embers(V(A.x + d * 0.6, 0.1, 0), 40, 0xff8a3a, 3, 1.8, 0.03, 3); X.sfx('land', 1.4); X.slow(0.5); A.charge = 0.4; });
      X.at(1.92, () => {
        embers(V(B.x, 0.08, 0), 60, 0xff8a3a, 4.6, 0.9, 0.034, 3); X.hit(V(B.x, 0.45, 0.2), 1.5, B, d, 1); E.pillar(B.x, 1.5); X.sfx('fire', 1.4); for (let i = 0; i < 34; i++) E.rock(V(B.x + (R() - 0.5) * 0.9, 0.05, (R() - 0.5) * 0.9), V((R() - 0.5) * 3.4, 3 + R() * 4.5, (R() - 0.3) * 3), 0.025 + R() * 0.075); for (let i = 0; i < 40; i++) { const q = R() * 6.28; E.puff(V(B.x + Math.cos(q) * 0.5, 0.05, Math.sin(q) * 0.5), V(Math.cos(q) * 1.4, 1.5 + R() * 2.5, Math.sin(q) * 1.4), { life: 0.6 + R() * 0.7, size: 0.2 + R() * 0.2, grow: 2 }); } B.play('ko', { from: 0.1, speed: 0.6, fade: 0.1, hold: true }); B.ko = true; B.knock(1.3); B.y = 0.3; film0(A, B, () => V((A.x + B.x) / 2 + d * 0.15, 1.05, 0), 0.9, -0.6, 0.45, 0.6);
        X.real(0.92, () => { X.slow(0.42, true); B.stiff = 0; B.vx = d * 0.75; B.vy = 4.3; B.air = true; B.layers.forEach((l) => { l.speed = 0.95; }); B.land = () => { land(B); ripple(B.x, C, 4, 0.7); }; embers(V(B.x, 0.08, 0), 40, 0xffb05a, 5, 1.2, 0.03, 4); film((t) => { const k = tall(); return [V((A.x + B.x) / 2 - d * 0.1, 0.34, 3.15 * k), V((A.x + B.x) / 2 + d * 0.35, 1.2 - t * 0.12, 0), 42]; }); X.real(0.6, () => X.slow(1)); });
      });
      X.at(3.35, () => pose(A, B));
    },
  };

  return {
    /** Build and compile everything ahead of time, so the film does not stutter on its first frame. */
    warm(A, B, compile) { if (!xr) xr = makeXray(scene); xr.show(A, B); E.freeze(B, 1); E.show(true); compile(); E.xr(true); compile(); E.xr(false); E.show(false); E.thaw(); xr.hide(); compile(); E.stop(); },
    play(A, B) { live = [A, B]; (ACTS[A.who] || ACTS.red)(A, B); },
    /** Every frame. dt: game time, real: wall time. Returns how dark the room should be. */
    tick(dt, real) {
      drawBolts(real); E.tick(dt, real); dimNow += (dimTo - dimNow) * Math.min(1, real * 4);
      if (wv) { wv.t += dt / wv.dur; wave.material.uniforms.t.value = wv.t; if (wv.t > 1.9) { wv = null; wave.visible = false; } }
      for (const m of cuts) if (m.visible) { const u = m.userData, s = m.material.uniforms; u.t += real * 9; s.t.value = u.t * 1.1; if (u.off) u.off += real * 5; s.k.value = Math.max(0, 1 - Math.max(0, u.off - 1)); m.quaternion.copy(cam.quaternion); m.rotateZ(u.rot); if (s.k.value <= 0) m.visible = false; }
      if (xr) xr.tick(real); return dimNow;
    },
    /** Put everything back at once (skip, next fight). */
    stop() { dimTo = 0; for (const b of bolts) b.o.visible = false; for (const m of cuts) m.visible = false; wave.visible = false; wv = null; if (xr) xr.hide(); E.stop(); live = []; },
    busy: () => E.busy() || E.inVoid(),
    dark: (v) => { dimNow = dimTo = v; },
    hidden: () => [wave, ...cuts, ...bolts.map((b) => b.o)],
    dispose() { E.dispose(); if (xr) xr.dispose(); for (const o of [wave, ...cuts, ...bolts.map((b) => b.o)]) { o.removeFromParent(); o.geometry.dispose(); o.material.dispose(); } },
  };
}
