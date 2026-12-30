// Fighters in 3D. Bodies: Microsoft Rocketbox avatars (MIT). Motion: CMU Motion Capture Database
// (mocap.cs.cmu.edu), retargeted offline by scripts/art/arena3d/. Robots are built here from code.
import * as T from '../../vendor/three.js';
import { robotParts } from './robots.js';

const DIR = 'img/fight3d/';
const cache = new Map();
const once = (k, f) => { if (!cache.has(k)) cache.set(k, f().catch((e) => { cache.delete(k); throw e; })); return cache.get(k); };
async function bin(name) {
  const r = await fetch(DIR + name); if (!r.ok) throw new Error(`${name} ${r.status}`);
  const b = await r.arrayBuffer(), n = new DataView(b).getUint32(0, true);
  return { h: JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), b, o: 4 + n };
}
const tex = (name, srgb) => once(name, async () => {
  const im = new Image(); im.src = DIR + name; await im.decode();
  const t = new T.Texture(im); t.colorSpace = srgb ? T.SRGBColorSpace : T.NoColorSpace; t.anisotropy = 4; t.flipY = true; t.needsUpdate = true; return t;
});

export const FPS = 30;
export const loadClips = () => once('clips3.bin', async () => {
  const { h, b, o } = await bin('clips3.bin'), S = 5 + h.bones.length * 4, a = new Int16Array(b, o), clips = {};
  let at = 0; for (const [k, n] of h.clips) { clips[k] = { n, len: (n - 1) / FPS, d: a.subarray(at, at + n * S) }; at += n * S; }
  return { bones: h.bones, clips, S };
});
const loadGeo = (k) => once(k + '.bin', async () => {
  const { h, b, o } = await bin(k + '.bin'); let p = o;
  const parts = h.parts.map((m) => {
    const g = new T.BufferGeometry(), v = m.v, q = new Int16Array(b, p, v * 4), pos = new Float32Array(v * 3); p += v * 8;
    for (let i = 0; i < v; i++) for (let c = 0; c < 3; c++) pos[i * 3 + c] = q[i * 4 + c] / 32767 * 2.5;
    g.setAttribute('position', new T.BufferAttribute(pos, 3));
    g.setAttribute('normal', new T.BufferAttribute(new Int8Array(b, p, v * 4), 4, true)); p += v * 4;
    g.setAttribute('uv', new T.BufferAttribute(new Float32Array(b, p, v * 2), 2)); p += v * 8;
    g.setAttribute('skinIndex', new T.BufferAttribute(new Uint8Array(b, p, v * 4), 4)); p += v * 4;
    g.setAttribute('skinWeight', new T.BufferAttribute(new Uint8Array(b, p, v * 4), 4, true)); p += v * 4;
    g.setIndex(new T.BufferAttribute(new Uint16Array(b, p, m.i), 1)); p += m.i * 2 + (m.i * 2) % 4;
    return { name: m.m, g };
  });
  return { bones: h.bones, parts };
});

// Who is who. Players are always the first doctor; rivals keep the names used in stage.js.
export const CAST = {
  red: { body: 'm1', coat: true, skip: 'opacity', glove: 0xc3121f, rim: 0xff4a3a },
  cobalt: { body: 'm3', coat: true, glove: 0x1448c8, rim: 0x4a8dff, extra: { stetoskop: { rough: 0.35, metal: 0.1 } } },
  green: { body: 'm4', glove: 0x0f7a45, rim: 0x3fe08e },
  violet: { body: 'f2', coat: true, glove: 0x6a22b8, rim: 0xb070ff },
  pixel: { robot: 'pixel', glove: 0x12b8b0, rim: 0x5ff3ff, scale: 0.94 },
  cortex: { robot: 'cortex', glove: 0x5a1fb5, rim: 0xb25cff, scale: 1.0 },
  omega: { robot: 'omega', glove: 0x3a0505, rim: 0xff3a1c, scale: 1.1 },
};

let gloveGeo = null;
function gloveGeometry() {
  if (gloveGeo) return gloveGeo;
  // a boxing glove: padded fist, thumb and cuff. Long axis +Z (away from the wrist), palm −Y.
  const bulge = (g, f) => { const p = g.attributes.position, v = new T.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); f(v); p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); return g; };
  const fist = bulge(new T.SphereGeometry(0.085, 28, 20), (v) => { v.z *= 1.18; v.x *= 0.98; v.y *= 0.92; if (v.z > 0.03) v.y += (v.z - 0.03) * 0.25; if (v.y < -0.045) v.y = -0.045 + (v.y + 0.045) * 0.35; v.z += 0.075; });
  const thumb = bulge(new T.CapsuleGeometry(0.03, 0.055, 6, 14), (v) => { const y = v.y; v.y = v.z * 0.95 - 0.018; v.z = y + 0.075; v.x += 0.078 - y * y * 4; });
  const cuff = new T.CylinderGeometry(0.056, 0.05, 0.085, 28, 1, false); cuff.rotateX(Math.PI / 2); cuff.translate(0, 0, -0.022);
  const lip = new T.TorusGeometry(0.051, 0.0085, 10, 28); lip.translate(0, 0, -0.064);
  const strap = new T.CylinderGeometry(0.0575, 0.0555, 0.032, 28); strap.rotateX(Math.PI / 2); strap.translate(0, 0, -0.018);
  gloveGeo = { leather: T.mergeGeometries([fist, thumb, cuff].map((g) => g.toNonIndexed ? g : g)), trim: T.mergeGeometries([lip, strap]) };
  return gloveGeo;
}

const q0 = new T.Quaternion(), q1 = new T.Quaternion(), v0 = new T.Vector3(), v1 = new T.Vector3();
const MIRROR = [0, 1, 2, 3, 4, 5, 14, 15, 16, 17, 18, 19, 20, 21, 6, 7, 8, 9, 10, 11, 12, 13];
const TAKES = ['takeA', 'takeB', 'takeC'], FALLS = { ko: 1, fall2: 1 };
const N = 22, UP = new T.Vector3(0, 1, 0);

export async function makeFighter(who, side, quality) {
  const cast = CAST[who] || CAST.cobalt, src = cast.body || 'm1';
  const [clips, geo] = await Promise.all([loadClips(), loadGeo(src)]);
  const root = new T.Group(), k = cast.scale || 1;
  // skeleton in metres, from the bind pose
  const bind = geo.bones.map(([, , m]) => { const M = new T.Matrix4().fromArray(m); M.elements[12] /= 100; M.elements[13] /= 100; M.elements[14] /= 100; return M; });
  const bones = geo.bones.map(([n]) => { const b = new T.Bone(); b.name = n; return b; });
  geo.bones.forEach(([, p], i) => {
    const L = p >= 0 ? bind[p].clone().invert().multiply(bind[i]) : bind[i].clone();
    L.decompose(bones[i].position, bones[i].quaternion, bones[i].scale);
    (p >= 0 ? bones[p] : root).add(bones[i]);
  });
  const sk = new T.Skeleton(bones, bind.map((m) => m.clone().invert()));
  const idx = clips.bones.map((n) => geo.bones.findIndex((b) => b[0] === 'Bip01_' + n));
  const bindQ = idx.map((i) => new T.Quaternion().setFromRotationMatrix(bind[i]));
  const at = (n) => new T.Vector3().setFromMatrixPosition(bind[geo.bones.findIndex((b) => b[0] === 'Bip01_' + n)]);
  const mirror = side === 'opp';
  const hipY = bind[idx[0]].elements[13], mats = [];
  const uS = { value: new T.Vector4() };
  root.updateMatrixWorld(true);

  if (cast.robot) robotParts(cast.robot, { root, bone: (n) => bones[geo.bones.findIndex((b) => b[0] === 'Bip01_' + n)], at, mats });
  else {
    const T2 = (s, c) => tex(`${src}-${s}.webp`, c);
    const [bc, bn, hc, hn, hs] = await Promise.all([T2('fit', 1), T2('bodyn'), T2('head', 1), T2('headn'), T2('heads')]);
    for (const p of geo.parts) {
      if (p.name === cast.skip) continue; // his hair is already modelled; the loose strands only add clutter
      let m;
      if (p.name === 'body') m = new T.MeshStandardMaterial({ map: bc, normalMap: bn, roughness: 0.82, metalness: 0, envMapIntensity: 0.75 });
      else if (p.name === 'head') m = skin(new T.MeshStandardMaterial({ map: hc, normalMap: hn, normalScale: new T.Vector2(0.55, 0.55), roughnessMap: hs, roughness: 1, metalness: 0, envMapIntensity: 0.8 }));
      else {
        const x = (cast.extra || {})[p.name] || {}, t = await T2(p.name, 1);
        m = new T.MeshStandardMaterial({ map: t, roughness: x.rough ?? 0.7, metalness: x.metal ?? 0, side: T.DoubleSide, envMapIntensity: 0.7 });
        if (p.name === 'opacity') { m.alphaTest = 0.35; m.alphaToCoverage = quality > 0; }
      }
      if (p.name === 'body' && cast.coat) cloth(p.g, m, at, uS);
      mats.push(m);
      const mesh = new T.SkinnedMesh(p.g, m); mesh.frustumCulled = false; mesh.castShadow = true; mesh.receiveShadow = true;
      root.add(mesh); mesh.bind(sk, new T.Matrix4());
    }
  }
  // gloves on both hands; the fingers fold away inside
  const leather = new T.MeshPhysicalMaterial({ color: cast.glove, roughness: cast.robot ? 0.28 : 0.38, metalness: cast.robot ? 0.85 : 0, clearcoat: 0.7, clearcoatRoughness: 0.28, emissive: cast.rim, emissiveIntensity: 0 });
  const trim = new T.MeshStandardMaterial({ color: cast.robot ? 0x20242c : 0xf2efe8, roughness: 0.5, metalness: cast.robot ? 0.8 : 0 });
  mats.push(leather, trim);
  const gloves = {}, gg = gloveGeometry();
  for (const s of ['L', 'R']) {
    const hand = bones[geo.bones.findIndex((b) => b[0] === `Bip01_${s}_Hand`)], w = at(`${s}_Hand`), f = at(`${s}_Finger2`), th = at(`${s}_Finger0`);
    const z = f.clone().sub(w).normalize(), side2 = th.clone().sub(w); side2.addScaledVector(z, -side2.dot(z)).normalize();
    const y = z.clone().cross(side2).normalize(), g = new T.Group();
    g.matrix.makeBasis(side2, y, z).setPosition(w); 
    const flip = s === 'R' ? 1 : -1; // thumb side is +X on both; keep the back of the hand up
    const a = new T.Mesh(gg.leather, leather), b = new T.Mesh(gg.trim, trim); a.castShadow = true; a.scale.set(1, flip, 1); b.scale.copy(a.scale);
    if (flip < 0) { a.material = leather; }
    g.add(a, b); g.matrix.decompose(g.position, g.quaternion, g.scale); g.scale.setScalar(cast.robot === 'omega' ? 1.35 : 1.12);
    root.add(g); hand.attach(g); gloves[s] = g;
    for (const bn2 of bones) if (new RegExp(`^Bip01_${s}_Finger\\d$`).test(bn2.name)) bn2.scale.setScalar(0.02);
  }
  root.scale.setScalar(k);

  // ---- pose: clip deltas in body space, blended, then pushed to the bones ----
  const W = Array.from({ length: N }, () => new T.Quaternion()), P = new T.Vector3();
  const A = { q: Array.from({ length: N }, () => new T.Quaternion()), p: new T.Vector3(), c: [1, 1] }, B = { q: Array.from({ length: N }, () => new T.Quaternion()), p: new T.Vector3(), c: [1, 1] };
  function sample(name, t, out) {
    const c = clips.clips[name], S = clips.S, d = c.d, f = Math.min(Math.max(t * FPS, 0), c.n - 1), i = Math.min(Math.floor(f), c.n - 2), u = f - i, o0 = i * S, o1 = o0 + S;
    out.p.set(d[o0] + (d[o1] - d[o0]) * u, d[o0 + 1] + (d[o1 + 1] - d[o0 + 1]) * u, d[o0 + 2] + (d[o1 + 2] - d[o0 + 2]) * u).multiplyScalar(1 / 4096);
    for (let b = 0; b < N; b++) {
      const s = mirror ? MIRROR[b] : b, a = o0 + 3 + s * 4, e = o1 + 3 + s * 4;
      const x = d[a] + (d[e] - d[a]) * u, y = d[a + 1] + (d[e + 1] - d[a + 1]) * u, z = d[a + 2] + (d[e + 2] - d[a + 2]) * u, w = d[a + 3] + (d[e + 3] - d[a + 3]) * u;
      if (mirror) out.q[b].set(x, -y, -z, w); else out.q[b].set(x, y, z, w);
      out.q[b].normalize();
    }
    if (mirror) out.p.x *= -1;
    out.p.y += yoff[name] || 0; const q = o0 + 3 + N * 4 + (u > 0.5 ? S : 0); out.c[mirror ? 1 : 0] = d[q] > 0 ? 1 : 0; out.c[mirror ? 0 : 1] = d[q + 1] > 0 ? 1 : 0;
    return out;
  }
  const yoff = {};
  const mix = (a, b, w) => { a.p.lerp(b.p, w); for (const i of [0, 1]) a.c[i] += (b.c[i] - a.c[i]) * w; for (let i = 0; i < N; i++) a.q[i].slerp(b.q[i], w); };
  // the guard is a long, continuous recorded bout; each fighter runs a different one from a random moment
  const pick = (not) => { const l = TAKES.filter((n) => n !== not); return l[Math.random() * l.length | 0]; };
  const base = { name: pick(), t: 0, w: 1, old: null, ot: 0 }, ease = (x) => x * x * (3 - 2 * x); base.t = Math.random() * clips.clips[base.name].len * 0.8;
  const layers = []; // { name, t, speed, w, fade, hold }
  let lastP = null; const so = new T.Vector3(), sv = new T.Vector3();
  // faces: blinking, a fighter's brow, and a wince when hit
  let face = null;
  if (!cast.robot) {
    const fb = (n) => { const i = geo.bones.findIndex((b) => b[0] === 'Bip01_' + n); return { b: bones[i], p: bones[i].position.clone(), q: bones[i].quaternion.clone() }; };
    const hq = new T.Quaternion().setFromRotationMatrix(bind[geo.bones.findIndex((b) => b[0] === 'Bip01_Head')]), hi = hq.clone().invert(), off = new T.Vector3();
    const J = fb('MJaw'), F = Object.fromEntries(['LEyeBlinkTop', 'REyeBlinkTop', 'LEyeBlinkBottom', 'REyeBlinkBottom', 'LInnerEyebrow', 'RInnerEyebrow', 'MMiddleEyebrow', 'LMouthCorner', 'RMouthCorner'].map((n) => [n, fb(n)]));
    const move = (n, x, y, z) => { const o = F[n]; o.b.position.copy(o.p).add(off.set(x, y, z).multiplyScalar(0.01).applyQuaternion(hi)); };
    face = (dt) => {
      f.blink -= dt; f.pain *= Math.exp(-dt * 2.6); if (f.blink < -0.16) f.blink = 1.4 + Math.random() * 3.2;
      const c = Math.max(f.blink < 0 ? Math.sin(Math.min(1, -f.blink / 0.16) * Math.PI) : 0, Math.min(1, f.pain * 1.5), f.ko ? 1 : 0), br = 0.35 + f.pain * 0.5;
      for (const s of ['L', 'R']) { const x = s === 'L' ? 1 : -1; move(`${s}EyeBlinkTop`, 0, -1.15 * c, 0.12 * c); move(`${s}EyeBlinkBottom`, 0, 0.28 * c, 0.05 * c); move(`${s}InnerEyebrow`, -0.12 * x * br, -0.75 * br, 0.1); move(`${s}MouthCorner`, 0.35 * x * f.pain, -0.2 * f.pain, 0); }
      move('MMiddleEyebrow', 0, -0.55 * br, 0.1);
      q0.setFromAxisAngle(off.set(1, 0, 0), 0.05 + Math.min(0.42, f.pain * 0.5 + (f.ko ? 0.2 : 0))); J.b.quaternion.copy(hi).multiply(q0).multiply(hq).multiply(J.q);
    };
  }
  // ---- feet: a planted foot stays where it landed. The hips move over it; when it is left too far
  // behind it takes a step. Legs are bent to reach (two-bone IK), so weight goes into the floor.
  const feet = [0, 1].map(() => ({ on: false, at: new T.Vector3(), off: new T.Vector3(), from: new T.Vector3(), step: 1 }));
  const H = new T.Vector3(), K = new T.Vector3(), F = new T.Vector3(), G = new T.Vector3(), D0 = new T.Vector3(), D1 = new T.Vector3(), PO = new T.Vector3(), NK = new T.Vector3(), jp = (b, o) => o.setFromMatrixPosition(bones[idx[b]].matrixWorld);
  function plant(dt) {
    const tg = [];
    for (const i of [0, 1]) {
      const ft = feet[i], b = 12 + i * 8, o = feet[1 - i], c = A.c[i] > 0.5; jp(b, F); jp(b + 1, G);
      const sole = Math.min(F.y - 0.098 * k, G.y - 0.012 * k) - root.position.y; let lift = 0;
      if (ft.step < 1) {
        ft.step = Math.min(1, ft.step + dt / 0.17); ft.off.copy(ft.from).multiplyScalar(1 - ease(ft.step)); lift = Math.sin(Math.PI * ft.step) * Math.min(0.075, 0.02 + ft.from.length() * 0.16);
        if (ft.step === 1) ft.on = false;
      } else if (c) {
        if (!ft.on) { ft.on = true; ft.at.copy(F).add(ft.off); }
        ft.off.copy(ft.at).sub(F); ft.off.y = 0; const n = ft.off.length();
        if (n > 0.8) { ft.off.set(0, 0, 0); ft.at.copy(F); } else if ((n > 0.17 && o.step >= 1 && o.on) || n > 0.34) { ft.from.copy(ft.off); ft.step = 0; ft.on = false; }
      } else { ft.on = false; ft.off.multiplyScalar(Math.exp(-dt * 11)); }
      const y = c || ft.step < 1 ? -sole * (ft.step < 1 ? 1 : f.soles[b]) : Math.max(0, -sole);
      ft.y = (ft.y ?? y) + (y - (ft.y ?? y)) * (dt ? Math.min(1, dt * 26) : 1); if (sole + ft.y < 0) ft.y = -sole;
      tg.push(new T.Vector3(F.x + ft.off.x, F.y + ft.y + lift, F.z + ft.off.z));
    }
    // sink the hips a little when a leg cannot reach
    let sink = 0; for (const i of [0, 1]) { const b = 10 + i * 8; jp(b, H); jp(b + 1, K); jp(b + 2, F); const L = (H.distanceTo(K) + K.distanceTo(F)) * 0.992, h = Math.hypot(tg[i].x - H.x, tg[i].z - H.z), m = h < L ? H.y - tg[i].y - Math.sqrt(L * L - h * h) : 0; if (A.c[i] > 0.5) sink = Math.max(sink, Math.min(0.12, m)); }
    f.sink += (sink - f.sink) * (dt ? Math.min(1, dt * 14) : 1); pb0.position.y -= f.sink / k; root.updateMatrixWorld(true);
    const qi = q1b.copy(root.quaternion).invert();
    for (const i of [0, 1]) {
      const b = 10 + i * 8; jp(b, H); jp(b + 1, K); jp(b + 2, F); const l1 = H.distanceTo(K), l2 = K.distanceTo(F);
      D1.copy(tg[i]).sub(H); const d = Math.min(Math.max(D1.length(), Math.abs(l1 - l2) + 0.02), (l1 + l2) * 0.998); D1.normalize(); D0.copy(F).sub(H).normalize();
      PO.copy(K).sub(H); PO.addScaledVector(D0, -PO.dot(D0)); if (PO.length() < 0.02) PO.addScaledVector(v0.set(0, 0, 1).applyQuaternion(root.quaternion), 0.03); PO.addScaledVector(D1, -PO.dot(D1)).normalize();
      const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d); NK.copy(H).addScaledVector(D1, a).addScaledVector(PO, Math.sqrt(Math.max(0, l1 * l1 - a * a)));
      const turn = (from, to, w) => { v0.copy(from).applyQuaternion(qi).normalize(); v1.copy(to).applyQuaternion(qi).normalize(); W[w].premultiply(q0.setFromUnitVectors(v0, v1)); };
      turn(D0.copy(K).sub(H), PO.copy(NK).sub(H), b); turn(D0.copy(F).sub(K), PO.copy(H).addScaledVector(D1, d).sub(NK), b + 1);
      for (const j of [b, b + 1, b + 2]) bones[idx[j]].quaternion.copy(q1.copy(W[par[j]]).invert()).multiply(W[j]);
    }
    root.updateMatrixWorld(true);
  }
  // ---- a punch lands where it is aimed: the arm bends to put the glove on the target
  function reachFor({ limb, to, w }) {
    const s = (limb === 'L') !== mirror ? 'L' : 'R', b = clips.bones.indexOf(`${s}_UpperArm`); if (b < 0) return;
    jp(b, H); jp(b + 1, K); jp(b + 2, F); const l1 = H.distanceTo(K), l2 = K.distanceTo(F), qi = q1b.copy(root.quaternion).invert();
    D1.copy(to).sub(H); D1.addScaledVector(v0.copy(D1).normalize(), -0.17 * k); D1.add(H).sub(F).multiplyScalar(w).add(F).sub(H); // wrist goal, eased in
    const d = Math.min(Math.max(D1.length(), Math.abs(l1 - l2) + 0.03), (l1 + l2) * 0.995); D1.normalize(); D0.copy(F).sub(H).normalize();
    PO.copy(K).sub(H); PO.addScaledVector(D0, -PO.dot(D0)); if (PO.length() < 0.015) PO.set(0, -0.03, 0); PO.addScaledVector(D1, -PO.dot(D1)).normalize();
    const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d); NK.copy(H).addScaledVector(D1, a).addScaledVector(PO, Math.sqrt(Math.max(0, l1 * l1 - a * a)));
    const turn = (from, to2, list) => { v0.copy(from).applyQuaternion(qi).normalize(); v1.copy(to2).applyQuaternion(qi).normalize(); q0.setFromUnitVectors(v0, v1); for (const x of list) W[x].premultiply(q0); };
    turn(D0.copy(K).sub(H), PO.copy(NK).sub(H), [b]); turn(D0.copy(F).sub(K), PO.copy(H).addScaledVector(D1, d).sub(NK), [b + 1, b + 2]);
    for (const j of [b, b + 1, b + 2]) bones[idx[j]].quaternion.copy(q1.copy(W[par[j]]).invert()).multiply(W[j]);
    root.updateMatrixWorld(true);
  }
  const pb0 = bones[idx[0]], q1b = new T.Quaternion();
  const f = {
    y: 0, vy: 0, vx: 0, z: 0, zt: 0, air: false, lift: null, land: null,
    /** Where a joint sits in the bind pose, and a way to hang something on it there. */
    bindAt: at, attach(n, m) { const i = geo.bones.findIndex((b) => b[0] === 'Bip01_' + n); m.applyMatrix4(sk.boneInverses[i]); bones[i].add(m); },
    aim: null, guard: 1, sink: 0, feet, soles: { 12: 0, 20: 0 }, base, layers, who, cast, root, gloves, mats, leather, side, scale: k, time: Math.random() * 3, energy: 1, hit: 0, hitV: 0, hd: 0, hdV: 0, pain: 0, blink: 2, hitYaw: 0, lean: 0, ko: false,
    clipLen: (n) => clips.clips[n].len,
    /** Play a clip once over the guard. from/to in clip seconds; hold keeps the last frame. */
    play(name, { speed = 1, from = 0, to = null, fade = 0.1, out = 0.22, hold = false, loop = false } = {}) {
      for (const l of layers) l.dying = true;
      layers.push({ name, t: from, speed, to: to ?? clips.clips[name].len, w: 0, fade, out, hold, loop, from });
    },
    clear(out = 0.3) { for (const l of layers) { l.dying = true; l.out = out; } },
    /** Knock the upper body back (power about 0.3–1.4). */
    knock(power, yaw = 0) { f.hitV += power * 9; f.hitYaw = yaw; f.pain = Math.min(1, f.pain + Math.abs(power) * 0.8); },
    busy: () => layers.some((l) => !l.dying),
    update(dt) {
      f.time += dt * f.energy; f.turn += (f.turnTo - f.turn) * Math.min(1, dt * 7); root.rotation.y = (Math.PI / 2 - f.turn) * (mirror ? -1 : 1);
      base.t += dt * f.energy; base.w = Math.min(1, base.w + dt / 0.4);
      if (base.t > clips.clips[base.name].len - 0.5 && base.w >= 1) { base.old = base.name; base.ot = base.t; base.name = pick(base.old); base.t = Math.random() * 3; base.w = 0; }
      sample(base.name, base.t, A); if (base.w < 1) { base.ot += dt * f.energy; sample(base.old, base.ot, B); mix(A, B, 1 - ease(base.w)); }
      let ground = 1;
      for (let i = layers.length - 1; i >= 0; i--) if (layers[i].w <= 0 && layers[i].dying) layers.splice(i, 1);
      for (const l of layers) {
        l.t += dt * l.speed;
        if (l.t >= l.to) { if (l.loop) l.t = l.from + (l.t - l.to); else { l.t = l.to; if (!l.hold) l.dying = true; } }
        l.w = Math.min(1, Math.max(0, l.w + (l.dying ? -dt / l.out : dt / l.fade)));
        if (!l.w) continue;
        const e = l.w * l.w * (3 - 2 * l.w);
        mix(A, sample(l.name, l.t, B), e); if (FALLS[l.name]) ground = Math.min(ground, 1 - e);
      }
      // body knock: a damped spring on the spine
      f.hitV += (-f.hit * 130 - f.hitV * 13) * dt; f.hit += f.hitV * dt; f.hdV += ((f.hit - f.hd) * 210 - f.hdV * 9) * dt; f.hd += f.hdV * dt;
      let act = 0; for (const l of layers) act = Math.max(act, l.w); f.guard = 1 - act; // how much of the plain guard shows
      const bend = f.hit * 0.9 + f.lean - 0.05 * f.guard;
      for (let b = 0; b < N; b++) W[b].copy(A.q[b]);
      if (Math.abs(bend) > 1e-3) {
        const yaw = f.hit * f.hitYaw * (mirror ? -1 : 1);
        const amt = [0.12, 0.35, 0.6, 0.85, 1.15, 1.55]; // pelvis … head
        for (let b = 0; b < N; b++) {
          const w = b < 6 ? amt[b] : (b >= 10 && b < 14) || b >= 18 ? 0 : 0.8, lag = b === 4 || b === 5 ? f.hd - f.hit : 0;
          if (!w) continue; q0.setFromEuler(eu.set(-(bend + lag * 1.1) * w * 0.6, (yaw + lag * f.hitYaw * (mirror ? -1 : 1)) * w * 0.7, yaw * w * 0.18)); W[b].premultiply(q0);
        }
      }
      // breathing
      q0.setFromEuler(eu.set(Math.sin(f.time * 1.9) * 0.018, 0, 0)); for (const b of [2, 3, 6, 14]) W[b].premultiply(q0);
      P.copy(A.p); P.multiplyScalar(hipY / 0.895);
      if (ground === 1 && !f.ko) P.y -= f.guard * (0.055 - Math.abs(Math.sin(f.time * 3.6)) * 0.016); // knees bent, light on the feet
      // planted feet lie flat on the floor
      for (const i of [0, 1]) { const b = 12 + i * 8, w = ground === 1 ? A.c[i] : 0; f.soles[b] += (w - f.soles[b]) * (dt ? Math.min(1, dt * 16) : 1); if (f.soles[b] > 0.01) { v0.set(0, 1, 0).applyQuaternion(W[b]); q0.setFromUnitVectors(v0, UP); q1.identity().slerp(q0, f.soles[b] * 0.8); W[b].premultiply(q1); W[b + 1].premultiply(q1); } }
      for (let b = 0; b < N; b++) W[b].multiply(bindQ[b]);
      if (face) face(dt);
      // write local rotations
      const spineIdx = idx[0], pb = bones[spineIdx];
      pb.quaternion.copy(W[0]); pb.position.copy(P);
      for (let b = 1; b < N; b++) {
        bones[idx[b]].quaternion.copy(q1.copy(W[par[b]]).invert()).multiply(W[b]);
      }
      root.updateMatrixWorld(true);
      if (ground < 1) { // going down: nothing below the floor
        let low = 0; for (const [b, h] of [[12, 0.098], [13, 0.012], [20, 0.098], [21, 0.012], [0, 0.1], [3, 0.1], [5, 0.1], [8, 0.1], [16, 0.1]]) low = Math.min(low, v0.setFromMatrixPosition(bones[idx[b]].matrixWorld).y - root.position.y - h * k);
        pb.position.y -= low / k; feet[0].on = feet[1].on = false; root.updateMatrixWorld(true);
      } else plant(dt);
      if (f.aim && f.aim.w > 0.001) reachFor(f.aim);
      // coat tails lag behind the hips
      v0.setFromMatrixPosition(pb.matrixWorld); if (dt > 0) {
        if (!lastP) { lastP = v0.clone(); }
        v1.copy(v0).sub(lastP).multiplyScalar(-0.055 / dt); v1.y *= 0.35; if (v1.length() > 0.13) v1.setLength(0.13); lastP.copy(v0);
        sv.addScaledVector(so.clone().sub(v1).multiplyScalar(-90).addScaledVector(sv, -9), dt); so.addScaledVector(sv, dt); if (so.length() > 0.17) so.setLength(0.17);
        v1.copy(so).applyAxisAngle(UP, -root.rotation.y).multiplyScalar(1 / k); uS.value.set(v1.x, v1.y, v1.z, f.time);
      }
    },
    /** World position of a glove centre or a joint. */
    pos(n, out = new T.Vector3()) { if (n === 'L' || n === 'R') return gloves[mirror ? (n === 'L' ? 'R' : 'L') : n].localToWorld(out.set(0, 0, 0.09)); const m = mirror && /^[LR]_/.test(n) ? (n[0] === 'L' ? 'R' : 'L') + n.slice(1) : n; return out.setFromMatrixPosition(bones[idx[clips.bones.indexOf(m)]].matrixWorld); },
    /** How far a limb reaches past the root, in facing direction, at a moment of a clip. */
    reach(name, t, limb) {
      const L = layers.splice(0); const keep = [f.hit, f.hitV, f.time, f.hd, f.hdV], tn = f.turn, fk = feet.map((x) => ({ on: x.on, at: x.at.clone(), off: x.off.clone(), from: x.from.clone(), step: x.step, y: x.y })); for (const x of feet) { x.on = false; x.step = 1; x.off.set(0, 0, 0); } f.hit = f.hitV = f.hd = f.hdV = 0; f.turn = f.turnTo = 0.08;
      layers.push({ name, t, speed: 0, to: 1e9, w: 1, fade: 1, out: 1, hold: true }); f.update(0);
      f.pos(limb, v1); const r = v1.sub(root.position), d = mirror ? -r.x : r.x, y = r.y; layers.splice(0); layers.push(...L); [f.hit, f.hitV, f.time, f.hd, f.hdV] = keep; f.turn = tn; f.turnTo = 0.3; feet.forEach((x, i) => Object.assign(x, fk[i])); f.update(0); return { x: d, y };
    },
    dispose() { root.removeFromParent(); for (const m of mats) m.dispose(); },
  };
  const eu = new T.Euler(), par = idx.map((i) => idx.indexOf(geo.bones[i][1])); // the pelvis is the root bone
  // each clip stands on the floor: measure the planted sole on this body and take the difference out
  { const at0 = (b) => new T.Vector3().setFromMatrixPosition(bind[idx[b]]), leg = [0, 1].map((i) => { const c = [13 + i * 8]; while (par[c[0]] >= 0) c.unshift(par[c[0]]); return c; });
    for (const n of Object.keys(clips.clips)) { const hs = [], c = clips.clips[n]; for (let t = 0; t <= c.len; t += Math.max(1 / FPS, c.len / 60)) { sample(n, t, A); for (const i of [0, 1]) { if (!A.c[i]) continue; const y = {}; const p = v0.copy(A.p).multiplyScalar(hipY / 0.895); y[0] = p.y; for (let j = 1; j < leg[i].length; j++) { p.add(v1.copy(at0(leg[i][j])).sub(at0(leg[i][j - 1])).applyQuaternion(A.q[leg[i][j - 1]])); y[leg[i][j]] = p.y; } hs.push(Math.min(y[12 + i * 8] - 0.098, y[13 + i * 8] - 0.012)); } }
      hs.sort((x, y) => x - y); if (hs.length) yoff[n] = -hs[hs.length >> 1] * 0.895 / hipY; } }
  f.turn = 0.3; f.turnTo = 0.3; root.rotation.y = 0; // f.turn: opened towards the camera
  f.update(0);
  return f;
}

// Coat tails: vertices that hang away from the legs trail behind the body and settle.
function cloth(g, m, at, uS) {
  if (!g.attributes.sway) {
    const p = g.attributes.position, a = new Float32Array(p.count), v = new T.Vector3(), c = new T.Vector3(), segs = ['L', 'R'].map((s) => [at(`${s}_Thigh`), at(`${s}_Calf`)]);
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i); if (v.y < 0.4 || v.y > 0.96) continue;
      let d = 9; for (const [h, k] of segs) { const t = Math.min(1, Math.max(0, (h.y - v.y) / (h.y - k.y))); c.copy(h).lerp(k, t); d = Math.min(d, Math.hypot(v.x - c.x, v.z - c.z)); }
      const w = Math.min(1, Math.max(0, (d - 0.088) / 0.035)), h = Math.min(1, (0.96 - v.y) / 0.42); a[i] = w * h * h;
    }
    g.setAttribute('sway', new T.BufferAttribute(a, 1));
  }
  m.onBeforeCompile = (s) => {
    s.uniforms.uS = uS;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float sway;uniform vec4 uS;')
      .replace('#include <skinning_vertex>', '#include <skinning_vertex>\ntransformed+=sway*(uS.xyz+vec3(sin(uS.w*5.+position.x*22.),0.,cos(uS.w*4.3+position.x*17.))*(.008+.12*length(uS.xz)));');
  };
}
// Skin: wrap the light a little and warm the shadow edge, so faces do not look like plastic.
function skin(m) {
  m.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      reflectedLight.directDiffuse += diffuseColor.rgb * vec3(.20,.055,.035) * smoothstep(0., .5, dot(reflectedLight.directDiffuse, vec3(.33))) * .55;`);
  };
  return m;
}
