// The last blow, told as a short film. Seven finishers, one for each fighter: our own moves, names and
// staging, on recorded acrobatics (CMU) and a few hand-written poses. No blood and no injury: the
// deciding hit is shown as a radiograph of two healthy skeletons. At most one soft flash per film,
// because some of the people watching have photosensitive epilepsy.
import * as T from '../../vendor/three.js';
import { makeXray } from './xray.js';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = (t) => t * t * (3 - 2 * t), R = Math.random;

export function makeFinishers(X) {
  const { scene, cam } = X; let live = [], xr = null, dimNow = 0, dimTo = 0;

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
    if (!xr) xr = makeXray(scene); X.slow(0.012, true); xr.show(A, B); X.sfx('xray', 1); X.trail(false); X.xray(1);
    orbit(at, r, a0, a1, y, y + 0.12, dur * 1.1, 38, A.dir);
    X.real(dur, () => { xr.hide(); X.xray(0); });
  }
  const land = (B, color = 0x6d7a88) => { X.shake(0.05); X.sfx('land', 1); for (let n = 0; n < 34; n++) { const a = R() * 6.28; X.spark(V(B.x + Math.cos(a) * 0.4, 0.05, Math.sin(a) * 0.4), V(Math.cos(a) * (0.6 + R() * 1.4), 0.3 + R() * 0.8, Math.sin(a) * 1.2), color, 0.8 + R() * 0.6, 0.05, 0.6, 3); } };
  const fall = (B, vx, vy, { speed = 1, from = 0.32, clip = 'ko', done } = {}) => { B.play(clip, { from, speed, fade: 0.12, hold: true }); B.ko = true; B.stiff = 0; B.vx = vx; B.vy = vy; B.air = true; B.land = () => { land(B); done && done(); }; };
  function pose(A, B) { // the winner, with the loser left on the floor behind
    X.slow(1); dimTo = 0.35; A.turnTo = 0.95; A.energy = 1; A.play('win', { fade: 0.4, loop: true }); X.end();
    film((t) => { const e = ease(clamp(t / 5)), k = tall(); return [V(A.x + A.dir * (1.7 - e * 0.9), 0.5 + e * 0.42, (2.75 + e * 0.3) * k), V(A.x + A.dir * 0.36 * k, 0.98, 0), 40]; }, 0.9);
  }
  const enter = (A, B) => { dimTo = 1; B.play('dazed', { loop: true, fade: 0.35 }); B.energy = 0.4; A.turnTo = 0.25; B.turnTo = 0.25; X.sfx('charge0', 0.7); };
  const dash = (A, x, d) => { A.tw = { a: A.x, t: 0, d }; A.tx = x; A.stiff = 12; };

  const ACTS = {
    // Code Red: the gloves charge like a defibrillator, everyone stands clear, one push.
    red(A, B) {
      const d = A.dir; enter(A, B); film((t) => { const e = ease(clamp(t / 1.3)), k = tall(); return [V(A.x + d * (1.35 - e * 0.3), 0.62 + e * 0.3, (1.75 - e * 0.35) * k), V(A.x + d * 0.12, 1.16, 0), 36]; });
      A.play('shove', { to: 0.74, hold: true, fade: 0.2, speed: 1.1 }); let n = 0;
      const arc = () => { if (n++ > 13) return; bolt(() => A.pos('L', V()), () => A.pos('R', V()), { color: 0xffb06a, life: 0.12, width: 0.03 + n * 0.0016, wild: 0.1 + n * 0.006 }); if (n % 3 === 0) embers(A.pos('R', V()), 5, 0xffb46a, 0.9, 0.8, 0.014); A.charge = n / 13 * 1.6; X.at(0.075, arc); };
      X.at(0.35, () => { arc(); X.sfx('charge', 1); });
      X.at(0.8, () => film((t) => { const g = A.pos('R', V()).lerp(A.pos('L', V()), 0.5); return [g.clone().add(V(d * (0.62 - t * 0.08), 0.05, 0.78 * Math.sqrt(tall()))), g.add(V(-d * 0.1, 0.12, 0)), 38]; }));
      X.at(1.42, () => { X.say('Clear!'); dash(A, B.x - d * 0.95, 0.16); film((t) => [V((A.x + B.x) / 2 - d * 0.5, 0.95, 2.35 * tall()), V((A.x + B.x) / 2 + d * 0.15, 1.1, 0), 40]); });
      X.at(1.5, () => A.play('shove', { from: 0.74, speed: 1, fade: 0.04, out: 0.4 }));
      X.at(1.63, () => {
        const p = B.pos('Spine2', V()); X.hit(p, 1.7, B, d); X.flash(0.28); film0(A, B, () => V((A.x + B.x) / 2 + d * 0.1, 1.1, 0));
        for (let i = 0; i < 5; i++) bolt(() => p, () => B.pos(J[i * 2 % J.length], V()), { color: 0xffc98a, life: 1.1, width: 0.03, wild: 0.2 });
        X.real(0.87, () => { X.slow(0.3, true); fall(B, d * 1.7, 2.8, { speed: 0.85 }); B.knock(1.1); crawl(B, 1.0, 0xffb878); ripple(B.x, 0xff8a4a, 5, 0.7); X.sfx('zap', 1); film((t) => { const k = tall(); return [V(A.x - d * 0.25, 0.5, 2.5 * k), V((A.x + B.x) / 2 + d * 0.25, 1.05 - t * 0.12, 0), 40]; }); X.real(0.75, () => X.slow(1)); });
      });
      X.at(2.8, () => { A.charge = 0; pose(A, B); });
    },
    // Butterfly Needle: two jabs to open the way, then a butterfly kick, and a back flip for the gallery.
    violet(A, B) {
      const d = A.dir; enter(A, B); film((t) => { const k = tall(); return [V(A.x - d * 0.95, 1.5 - t * 0.12, 1.65 * k), V(B.x - d * 0.35, 1.18, 0), 36]; });
      X.at(0.35, () => { A.play('combo', { fade: 0.08, out: 0.15, speed: 1.1 }); dash(A, B.x - d * 0.88, 0.2); });
      X.at(0.54, () => { X.hit(B.pos('Head', V()), 0.45, B, d); B.knock(0.6, -0.8); }); X.at(0.84, () => { X.hit(B.pos('Head', V()), 0.8, B, d); B.knock(1, 0.8); B.play('dazed', { loop: true, from: 0.6, fade: 0.2 }); });
      X.at(1.2, () => { dash(A, B.x - d * 0.84, 0.45); A.play('butter', { from: 0.12, speed: 1.05, fade: 0.14, out: 0.35 }); A.turnTo = 0.1; X.sfx('whoosh', 1); film((t) => { const k = tall(); return [V((A.x + B.x) / 2 - d * (0.9 - t * 0.35), 0.34 + t * 0.25, 2.6 * k), V((A.x + B.x) / 2, 1.12, 0), 40]; }); X.trail(A, 'L_Foot', 0.75, 0.1); });
      X.at(1.55, () => X.slow(0.38)); // the turn in the air, slowly
      X.at(1.755, () => {
        const p = A.pos('L_Foot', V()).lerp(B.pos('Head', V()), 0.5); X.hit(p, 1.5, B, d); film0(A, B, () => V((A.x + B.x) / 2 - d * 0.12, 1.12, 0), 0.9, 0.6, -0.55, 1.0);
        X.real(0.92, () => { X.slow(0.35, true); fall(B, d * 1.5, 3.0, { speed: 0.9 }); B.knock(1.2, 0.8); X.trail(A, 'L_Foot', 0.3, 0.09); film((t) => { const k = tall(); return [V(B.x + d * 1.3, 0.45, 2.3 * k), V((A.x + B.x * 1.4) / 2.4, 1.05 - t * 0.1, 0), 40]; }); X.real(0.6, () => X.slow(1)); });
      });
      X.at(2.75, () => { A.play('flipk', { fade: 0.16, out: 0.3, speed: 0.95 }); A.turnTo = 0.5; dash(A, A.x - d * 0.35, 0.8); X.sfx('whoosh', 0.7); film((t) => { const k = tall(); return [V(A.x + d * (0.8 - t * 0.3), 0.36, 2.5 * k), V(A.x + d * 0.2, 1.12, 0), 40]; }); X.at(0.3, () => X.slow(0.55)); X.at(0.62, () => X.slow(1)); });
      X.at(3.75, () => { X.sfx('land', 0.5); pose(A, B); });
    },
    // Final Cut: the surgeon walks through. Nothing seems to happen. Then every cut arrives at once.
    green(A, B) {
      const d = A.dir; enter(A, B); A.turnTo = 0.15; film((t) => { const h = A.pos('Head', V()); return [h.clone().add(V(d * (0.75 - t * 0.12), -0.02, 0.62 * tall())), h.add(V(0, -0.04, 0)), 34]; });
      X.at(0.8, () => { film((t) => { const k = tall(); return [V(B.x + d * 0.2, 0.42, 3.0 * k), V(B.x - d * 0.1, 1.05, 0), 38]; }); });
      X.at(0.98, () => { A.play('heavy', { from: 0.34, speed: 1.1, fade: 0.06, out: 0.5 }); A.z = 0; A.zt = 0.42; dash(A, B.x + d * 1.3, 0.24); A.charge = 1.4; X.trail(A, 'R', 0.34, 0.12); X.sfx('slash', 1); X.ca(0.05); });
      X.at(1.06, () => X.slow(0.12)); X.at(1.11, () => { slash(0, B.pos('Spine2', V()).add(V(0, 0, 0.25)), 0.5 * d, 1.1); X.slow(1); });
      X.at(1.3, () => { A.charge = 0; A.turnTo = 1.2; A.clear(0.4); A.play('hips', { fade: 0.35, loop: true }); B.energy = 0; cuts[0].userData.off = 1; X.sfx('hush', 1); film((t) => { const k = tall(); return [V(A.x + d * (0.6 - t * 0.12), 1.0, 2.25 * k), V((A.x + B.x) / 2, 1.1, 0), 35]; }, 0); });
      X.at(2.15, () => { // the film: five lines, drawn one after another over the still picture
        const c = B.pos('Spine2', V()).add(V(0, 0, 0.24)); film0(A, B, () => V((B.x * 3 + A.x) / 4, 1.12, 0), 1.0, -0.3, 0.12, 1.12);
        [[0.6, 0.16, 0], [-0.7, 0.02, 0.06], [2.6, -0.16, -0.05], [0.1, -0.3, 0], [-1.15, 0.2, 0.02]].forEach(([r, y, x], i) => X.real(0.12 + i * 0.14, () => { slash(i + 1, c.clone().add(V(x, y, 0)), r, 1.05); X.sfx('slash', 0.55); }));
        X.real(1.02, () => { for (const m of cuts) m.userData.off = 1; X.slow(0.45, true); X.hit(B.pos('Spine2', V()), 1.05, B, -d, 1); B.knock(-0.5, 0.6); fall(B, -d * 1.9, 2.0, { from: 0.2, speed: 1.0 }); embers(B.pos('Spine2', V()), 40, 0x7dffc4, 1.6, 2.2, 0.018, 2); film((t) => { const k = tall(); return [V(A.x + d * 0.2, 0.72, 2.5 * k), V((A.x + B.x) / 2 - d * 0.1, 0.95, 0), 38]; }); X.real(0.6, () => X.slow(1)); });
      });
      X.at(3.1, () => { A.zt = 0.3; pose(A, B); });
    },
    // Old School: lifted off the floor, met again in the air.
    cobalt(A, B) {
      const d = A.dir; enter(A, B); film((t) => { const k = tall(); return [V(A.x + d * (1.5 - t * 0.2), 0.4, 2.0 * k), V(A.x + d * 0.3, 1.2, 0), 38]; });
      X.at(0.5, () => { dash(A, B.x - d * 0.82, 0.3); A.play('heavy', { from: 0.1, speed: 0.95, fade: 0.14, out: 0.2 }); A.charge = 1.2; X.trail(A, 'R', 0.62, 0.1); film((t) => { const k = tall(); return [V((A.x + B.x) / 2 - d * 0.35, 0.32, 2.35 * k), V((A.x + B.x) / 2, 1.2 + clamp(t - 0.4) * 0.5, 0), 42]; }); X.sfx('whoosh', 0.9); });
      X.at(1.03, () => { const p = B.pos('Head', V()); X.hit(p, 1.2, B, d); X.ca(0.05); X.slow(0.3); B.play('ko', { from: 0.12, speed: 0.42, fade: 0.1, hold: true }); B.ko = true; B.knock(1.2); B.stiff = 0; B.vx = d * 0.25; B.vy = 3.75; B.air = true; B.land = null; A.charge = 0; X.real(0.4, () => X.slow(0.62)); });
      X.at(1.12, () => { A.play('jkick', { from: 0.34, speed: 1.0, fade: 0.12, out: 0.4 }); A.turnTo = 0.1; X.trail(A, 'L_Foot', 0.7, 0.11); film((t) => { const k = tall(); return [V((A.x + B.x) / 2 - d * (1.0 - t * 0.5), 0.55 + t * 0.2, 2.6 * k), V((A.x + B.x) / 2, 1.35, 0), 42]; }); });
      X.at(1.68, () => {
        B.air = false; const p = A.pos('L_Foot', V()).lerp(B.pos('Spine2', V()), 0.55); X.hit(p, 1.7, B, d); film0(A, B, () => V((A.x + B.x) / 2 + d * 0.1, 1.2, 0), 0.9, -0.65, 0.5, 0.95);
        X.real(0.92, () => { X.slow(0.4, true); B.air = true; B.vx = d * 2.5; B.vy = 1.9; B.stiff = 0; B.layers.forEach((l) => { l.speed = 1.3; }); B.land = () => land(B); film((t) => { const k = tall(); return [V(A.x - d * 0.7, 1.25, 1.9 * k), V((A.x + B.x * 1.6) / 2.6, 0.95, 0), 40]; }); X.real(0.55, () => X.slow(1)); });
      });
      X.at(2.62, () => pose(A, B));
    },
    // Hard Reset: a flip that switches the other side off and on again. Mostly off.
    pixel(A, B) {
      const d = A.dir; enter(A, B); film((t) => { const k = tall(); return [V(A.x + d * (1.2 - t * 0.15), 1.35 - t * 0.2, 1.75 * k), V(A.x + d * 0.15, 1.12, 0), 36]; });
      X.at(0.55, () => { dash(A, B.x - d * 0.8, 0.3); A.play('flipk', { from: 0.1, speed: 0.95, fade: 0.12, out: 0.35 }); A.turnTo = 0.08; X.sfx('whoosh', 1); X.trail(A, 'R_Foot', 0.85, 0.1); film((t) => { const k = tall(); return [V((A.x + B.x) / 2 + d * 0.3, 0.3, 2.4 * k), V((A.x + B.x) / 2, 1.18, 0), 42]; }); });
      X.at(0.97, () => {
        const p = B.pos('Head', V()); X.hit(p, 1.4, B, d); X.glitch(1); film0(A, B, () => V((A.x + B.x) / 2, 1.2, 0), 0.9, 0.55, -0.45, 0.9);
        X.real(0.92, () => { X.slow(0.35, true); fall(B, d * 1.5, 3.7, { speed: 0.75 }); X.glitch(0.6); let n = 0; const bits = () => { if (n++ > 14) return; const j = B.pos(J[R() * J.length | 0], V()); for (let i = 0; i < 5; i++) X.spark(j, V((R() - 0.5) * 1.6, R() * 1.8, (R() - 0.5) * 1.6), R() < 0.5 ? 0x35f2e4 : 0xffffff, 0.5 + R() * 0.5, 0.03 + R() * 0.03, 0.4, 2, 1); X.at(0.05, bits); }; bits(); film((t) => { const k = tall(); return [V((A.x + B.x) / 2 - d * 0.6, 0.5, 2.7 * k), V((A.x + B.x) / 2, 1.15, 0), 42]; }); X.real(0.7, () => { X.slow(1); X.glitch(0); }); });
      });
      X.at(2.15, () => pose(A, B));
    },
    // Action Potential: up slowly to threshold, then all or nothing.
    cortex(A, B) {
      const d = A.dir, C = 0xa95cff; enter(A, B); A.play('lift', { to: 1.5, hold: true, fade: 0.3, speed: 0.8 }); A.charge = 1.5; X.sfx('charge', 1);
      film((t) => { const k = tall(); return [V(A.x - d * 0.75, 1.62 - t * 0.1, 1.45 * k), V(B.x - d * 0.3, 1.2 + t * 0.12, 0), 38]; });
      let n = 0; const hold = () => { if (n++ > 21) return; bolt(() => A.pos('R', V()), () => B.pos(n % 2 ? 'Spine2' : 'Head', V()), { color: C, life: 0.13, width: 0.034, wild: 0.2 }); if (n % 2) bolt(() => B.pos(J[R() * J.length | 0], V()), () => B.pos('Spine2', V()), { color: C, life: 0.12, width: 0.02 }); embers(V(B.x, 0.1, 0), 3, C, 1.8, 0.8, 0.018, -0.6); X.at(0.08, hold); };
      X.at(0.42, () => { hold(); B.lift = 0.78; ripple(B.x, C, 3, 1.2); }); X.at(1.0, () => orbit(() => V(B.x - d * 0.25, 1.45, 0), 2.35, -0.55, 0.35, 0.5, 0.7, 1.4, 40, d));
      X.at(1.95, () => { A.play('lift', { from: 1.5, speed: 1, fade: 0.04, out: 0.4 }); B.lift = null; B.vy = -9; B.vx = 0; B.air = true; B.stiff = 0; B.play('ko', { from: 0.35, speed: 1.4, fade: 0.08, hold: true }); B.ko = true; X.sfx('whoosh', 1); film((t) => { const k = tall(); return [V((A.x + B.x) / 2, 0.42, 2.7 * k), V((A.x + B.x) / 2 + d * 0.2, 0.95, 0), 42]; }); });
      X.at(2.08, () => {
        const p = V(B.x, 0.4, 0.1); B.air = false; B.y = 0; B.land = null; X.hit(p, 1.7, B, d); X.flash(0.22); for (let i = 0; i < 6; i++) bolt(() => p, () => V(B.x + Math.cos(i) * 1.3, 0.05, Math.sin(i) * 1.1), { color: C, life: 1.0, width: 0.03, wild: 0.25 });
        film0(A, B, () => V((A.x + B.x) / 2 + d * 0.5, 0.78, 0), 0.9, -0.2, 0.5, 1.45, 2.5);
        X.real(0.92, () => { X.slow(0.45, true); ripple(B.x, C, 6, 0.9, 0.3); land(B, 0x8f6fc0); crawl(B, 0.9, C); X.sfx('zap', 1); A.charge = 0; film((t) => { const k = tall(); return [V((A.x + B.x) / 2 + d * 0.6, 1.5, 2.8 * k), V((A.x + B.x) / 2 + d * 0.4, 0.8, 0), 40]; }); X.real(0.6, () => X.slow(1)); });
      });
      X.at(3.1, () => pose(A, B));
    },
    // Meltdown: both fists into the floor, and the floor does the rest.
    omega(A, B) {
      const d = A.dir, C = 0xff5a1c; enter(A, B); A.play('slam', { to: 0.8, hold: true, fade: 0.25, speed: 0.62 }); X.sfx('charge', 1);
      film((t) => { const k = tall(); return [V(A.x + d * (1.35 - t * 0.1), 0.26, 1.9 * k), V(A.x + d * 0.1, 1.42, 0), 42]; }); let n = 0;
      const heat = () => { if (n++ > 11) return; A.charge = n / 6; for (const h of ['L', 'R']) embers(A.pos(h, V()), 4, n % 2 ? 0xff7a2a : 0xffc06a, 1.1, 0.7, 0.022, -0.5); X.shake(0.008 + n * 0.0012); X.at(0.1, heat); }; X.at(0.35, heat);
      X.at(1.6, () => { A.play('slam', { from: 0.8, speed: 0.9, fade: 0.03, out: 0.4 }); film((t) => { const k = tall(); return [V((A.x + B.x) / 2 - d * 0.1, 0.3, 2.75 * k), V((A.x + B.x) / 2, 0.95, 0), 42]; }); });
      X.at(1.74, () => { X.hit(V(A.x + d * 0.6, 0.12, 0.15), 1.6, A, d, 1); X.shake(0.09); ripple(A.x + d * 0.6, C, 7.5, 1.0, 1); embers(V(A.x + d * 0.6, 0.1, 0), 40, 0xff8a3a, 3, 1.8, 0.03, 3); X.sfx('land', 1.4); X.slow(0.5); A.charge = 0.4; });
      X.at(1.92, () => {
        embers(V(B.x, 0.08, 0), 60, 0xff8a3a, 4.6, 0.9, 0.034, 3); X.hit(V(B.x, 0.45, 0.2), 1.5, B, d, 1); B.play('ko', { from: 0.1, speed: 0.6, fade: 0.1, hold: true }); B.ko = true; B.knock(1.3); B.y = 0.3; film0(A, B, () => V((A.x + B.x) / 2 + d * 0.15, 1.05, 0), 0.9, -0.6, 0.45, 0.6);
        X.real(0.92, () => { X.slow(0.42, true); B.stiff = 0; B.vx = d * 0.75; B.vy = 4.3; B.air = true; B.layers.forEach((l) => { l.speed = 0.95; }); B.land = () => { land(B); ripple(B.x, C, 4, 0.7); }; embers(V(B.x, 0.08, 0), 40, 0xffb05a, 5, 1.2, 0.03, 4); film((t) => { const k = tall(); return [V((A.x + B.x) / 2 - d * 0.1, 0.34, 3.15 * k), V((A.x + B.x) / 2 + d * 0.35, 1.2 - t * 0.12, 0), 42]; }); X.real(0.6, () => X.slow(1)); });
      });
      X.at(3.35, () => pose(A, B));
    },
  };

  return {
    /** Build and compile everything ahead of time, so the film does not stutter on its first frame. */
    warm(A, B, compile) { if (!xr) xr = makeXray(scene); xr.show(A, B); compile(); xr.hide(); compile(); },
    play(A, B) { live = [A, B]; (ACTS[A.who] || ACTS.red)(A, B); },
    /** Every frame. dt: game time, real: wall time. Returns how dark the room should be. */
    tick(dt, real) {
      drawBolts(real); dimNow += (dimTo - dimNow) * Math.min(1, real * 4);
      if (wv) { wv.t += dt / wv.dur; wave.material.uniforms.t.value = wv.t; if (wv.t > 1.9) { wv = null; wave.visible = false; } }
      for (const m of cuts) if (m.visible) { const u = m.userData, s = m.material.uniforms; u.t += real * 9; s.t.value = u.t * 1.1; if (u.off) u.off += real * 5; s.k.value = Math.max(0, 1 - Math.max(0, u.off - 1)); m.quaternion.copy(cam.quaternion); m.rotateZ(u.rot); if (s.k.value <= 0) m.visible = false; }
      if (xr) xr.tick(real); return dimNow;
    },
    /** Put everything back at once (skip, next fight). */
    stop() { dimTo = 0; for (const b of bolts) b.o.visible = false; for (const m of cuts) m.visible = false; wave.visible = false; wv = null; if (xr) xr.hide(); live = []; },
    dark: (v) => { dimNow = dimTo = v; },
    hidden: () => [wave, ...cuts, ...bolts.map((b) => b.o)],
    dispose() { if (xr) xr.dispose(); for (const o of [wave, ...cuts, ...bolts.map((b) => b.o)]) { o.removeFromParent(); o.geometry.dispose(); o.material.dispose(); } },
  };
}
