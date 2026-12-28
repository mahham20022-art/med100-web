// Five arenas, modelled in code. Units are metres; the fight is on z = 0, the camera looks along −Z.
import * as T from '../../vendor/three.js';

const V = (x, y, z) => new T.Vector3(x, y, z);
const canvas = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
const texOf = (c, srgb = true, rep = null) => { const t = new T.CanvasTexture(c); t.colorSpace = srgb ? T.SRGBColorSpace : T.NoColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(...rep); } return t; };
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const speck = (x, w, h, n, a, dark = true) => { for (let i = 0; i < n; i++) { x.fillStyle = `rgba(${dark ? '0,0,0' : '255,255,255'},${rnd() * a})`; const r = rnd() * 2.2 + 0.3; x.fillRect(rnd() * w, rnd() * h, r, r); } };

class Kit {
  constructor() { this.g = new T.Group(); this.m = new Map(); this.tick = []; this.own = []; }
  mat(c, r = 0.6, m = 0, o = {}) { const x = new T.MeshStandardMaterial({ color: c, roughness: r, metalness: m, ...o }); this.own.push(x); return x; }
  glow(c, i = 2) { const x = new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), fog: false }); this.own.push(x); return x; }
  add(geo, mat, p, r, s) { // collected per material, merged once at the end
    const M = new T.Matrix4().compose(p || V(0, 0, 0), new T.Quaternion().setFromEuler(new T.Euler(...(r || [0, 0, 0]))), V(...(s || [1, 1, 1])));
    let g = geo.index ? geo.toNonIndexed() : geo.clone(); g.applyMatrix4(M); for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    if (!this.m.has(mat)) this.m.set(mat, []); this.m.get(mat).push(g); return this;
  }
  box(mat, w, h, d, x, y, z, r, b = 0.02) { const m = Math.min(w, h, d); return this.add(b && m > 0.03 ? new T.RoundedBoxGeometry(w, h, d, 2, Math.min(b, m / 2.2)) : new T.BoxGeometry(w, h, d), mat, V(x, y, z), r); }
  cyl(mat, r0, r1, h, x, y, z, r, n = 24) { return this.add(new T.CylinderGeometry(r0, r1, h, n), mat, V(x, y, z), r); }
  tube(mat, pts, r, seg = 40) { return this.add(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((p) => V(...p))), seg, r, 10), mat); }
  plane(mat, w, h, x, y, z, r) { return this.add(new T.PlaneGeometry(w, h), mat, V(x, y, z), r); }
  live(o) { this.g.add(o); return o; }
  done(cast = true) { for (const [mat, list] of this.m) { const me = new T.Mesh(T.mergeGeometries(list), mat); me.receiveShadow = !mat.isMeshBasicMaterial; me.castShadow = false; this.g.add(me); } this.m.clear(); return this; }
  dispose() { this.g.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); for (const m of this.own) { for (const k of ['map', 'emissiveMap', 'normalMap', 'roughnessMap']) if (m[k]) m[k].dispose(); m.dispose(); } }
}
const screen = (k, c, w, h, x, y, z, r, i = 1.6) => { const t = texOf(c), m = new T.MeshBasicMaterial({ map: t, fog: false }); m.color.setScalar(i); k.own.push(m); k.plane(m, w, h, x, y, z, r); return t; };
// a soft light shaft
function shaft(k, x, y, z, r0, r1, h, col, a) {
  const g = new T.CylinderGeometry(r0, r1, h, 40, 1, true); g.translate(0, -h / 2, 0);
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, uniforms: { c: { value: new T.Color(col) }, a: { value: a } },
    vertexShader: 'varying float vY;varying vec3 vN,vP;void main(){vY=uv.y;vec4 p=modelViewMatrix*vec4(position,1.);vP=p.xyz;vN=normalMatrix*normal;gl_Position=projectionMatrix*p;}',
    fragmentShader: 'varying float vY;varying vec3 vN,vP;uniform vec3 c;uniform float a;void main(){float f=pow(abs(dot(normalize(vN),normalize(vP))),2.2);gl_FragColor=vec4(c*a*f*vY*vY,1.);}' });
  k.own.push(m); const o = new T.Mesh(g, m); o.position.set(x, y, z); k.live(o); return o;
}
const ecg = (x, t) => { const p = (t % 1 + 1) % 1; return Math.exp(-((p - 0.18) ** 2) / 0.0012) * 0.13 - Math.exp(-((p - 0.31) ** 2) / 0.00012) * 0.16 + Math.exp(-((p - 0.34) ** 2) / 0.00016) * 1 - Math.exp(-((p - 0.375) ** 2) / 0.0002) * 0.28 + Math.exp(-((p - 0.58) ** 2) / 0.004) * 0.24; };
function monitorTex(k, w = 256, h = 192) {
  const c = canvas(w, h, () => {}), x = c.getContext('2d'); let last = -1; const t = texOf(c);
  const paint = (s) => { const n = Math.floor(s * 12); if (n === last) return; last = n; x.fillStyle = '#04080c'; x.fillRect(0, 0, w, h); const rows = [['#38ff7a', 0.24, 1.25, ecg], ['#ff5a5a', 0.52, 1.25, (a, p) => { const q = (p % 1 + 1) % 1; return q < 0.35 ? Math.sin(q / 0.35 * Math.PI) * 0.7 : Math.exp(-(q - 0.35) * 5) * 0.25; }], ['#4fd8ff', 0.8, 1.25, (a, p) => Math.max(0, Math.sin(p * 6.28)) * 0.5]];
    for (const [col, y, rate, f] of rows) { x.strokeStyle = col; x.lineWidth = 2.4; x.beginPath(); for (let i = 0; i < w * 0.68; i += 1.5) { const p = i / (w * 0.68) * 3 + s * rate, Y = h * y - f(i, p) * h * 0.17; i ? x.lineTo(i, Y) : x.moveTo(i, Y); } x.stroke(); }
    x.textAlign = 'right'; x.font = `700 ${h * 0.2}px Inter,Arial`; for (const [s2, col, y] of [['128', '#38ff7a', 0.27], ['94', '#ff5a5a', 0.55], ['97', '#4fd8ff', 0.83]]) { x.fillStyle = col; x.fillText(s2, w - 8, h * y); } t.needsUpdate = true; };
  paint(0); k.tick.push(paint); return t;
}
function monitor(k, x, y, z, ry, s = 1, tex = monitorTex(k)) {
  const shell = k.shell || (k.shell = k.mat(0x20262e, 0.45, 0.2)); k.box(shell, 0.46 * s, 0.36 * s, 0.07 * s, x, y, z, [0, ry, 0]);
  const m = new T.MeshBasicMaterial({ map: tex }); m.color.setScalar(1.7); k.own.push(m); k.plane(m, 0.41 * s, 0.31 * s, x + Math.sin(ry) * 0.037 * s, y, z + Math.cos(ry) * 0.037 * s, [0, ry, 0]);
}
const tiles = (w, h, n, base, line, vary = 10) => canvas(w, h, (x) => { const s = w / n; for (let i = 0; i < n; i++) for (let j = 0; j < h / s; j++) { const d = (rnd() - 0.5) * vary; x.fillStyle = `rgb(${base.map((b) => b + d).join(',')})`; x.fillRect(i * s, j * s, s, s); } speck(x, w, h, 5000, 0.05); speck(x, w, h, 2500, 0.05, false); x.strokeStyle = line; x.lineWidth = 2; for (let i = 0; i <= n; i++) { x.beginPath(); x.moveTo(i * s, 0); x.lineTo(i * s, h); x.moveTo(0, i * s); x.lineTo(w, i * s); x.stroke(); } });
const sign = (text, w, h, bg, fg, font = 0.62) => canvas(w, h, (x) => { x.fillStyle = bg; x.fillRect(0, 0, w, h); x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `800 ${h * font}px Inter,Arial`; x.fillText(text, w / 2, h * 0.54); });

function city(k, z, warm, y0 = 0) { // skyline with lit windows
  for (let layer = 0; layer < 2; layer++) for (let i = 0; i < 16; i++) {
    const w = 3 + rnd() * 4, h = 4 + rnd() * (layer ? 15 : 9), x = -44 + i * 5.8 + rnd() * 3, zz = z - layer * 9;
    const m = i % 3 === 0 ? (k['w' + (i % 2) + layer] ||= (() => { const c = canvas(64, 128, (q) => { q.fillStyle = warm ? '#2a1c26' : '#080c16'; q.fillRect(0, 0, 64, 128); for (let a = 0; a < 8; a++) for (let b = 0; b < 16; b++) if (rnd() > 0.52) { q.fillStyle = rnd() > 0.4 ? '#ffcf86' : '#a9d2ff'; q.globalAlpha = 0.35 + rnd() * 0.65; q.fillRect(a * 8 + 2, b * 8 + 2, 4, 4); } q.globalAlpha = 1; }); const mm = new T.MeshBasicMaterial({ map: texOf(c) }); mm.color.setScalar(warm ? 1.1 : 1.3); k.own.push(mm); return mm; })()) : (k['w1' + layer] || k['w0' + layer]);
    k.add(new T.BoxGeometry(w, h, 3), m, V(x, y0 + h / 2, zz));
  }
}
const sky = (k, stops, sun) => { const c = canvas(1024, 512, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); stops.forEach(([o, col]) => g.addColorStop(o, col)); x.fillStyle = g; x.fillRect(0, 0, w, h); if (sun) sun(x, w, h); }); const m = new T.MeshBasicMaterial({ map: texOf(c), fog: false, depthWrite: false }); k.own.push(m); const g = new T.CylinderGeometry(62, 62, 56, 48, 1, true, Math.PI * 0.42, Math.PI * 1.16); g.scale(-1, 1, 1); const o = new T.Mesh(g, m); m.side = T.DoubleSide; o.position.set(0, 19, 3); o.renderOrder = -5; k.live(o); return m; };

/* Each stage returns lights and mood: key, rims, fog, floor, exposure, grade. */
const BUILD = [
  function ward(k) {
    const wall = k.mat(0x6f8793, 0.75), low = k.mat(0x2d6a72, 0.5), white = k.mat(0xdde6e8, 0.45), steel = k.mat(0xaab4bb, 0.28, 0.9), dark = k.mat(0x161b22, 0.5, 0.3), curtain = k.mat(0x2f8a90, 0.9), sheet = k.mat(0xcfe0ea, 0.85), blanket = k.mat(0x4a86b8, 0.95), rubber = k.mat(0x0d0f12, 0.8);
    k.box(wall, 18, 4, 0.2, 0, 2, -5.2, null, 0); k.box(low, 18, 1.05, 0.04, 0, 0.52, -5.08, null, 0); k.box(steel, 18, 0.12, 0.07, 0, 1.08, -5.05, null, 0.03);
    for (const s of [-1, 1]) { k.box(wall, 0.2, 4, 12, s * 7.2, 2, -1, null, 0); k.box(low, 0.04, 1.05, 12, s * 7.08, 0.52, -1, null, 0); k.box(steel, 0.07, 0.12, 12, s * 7.05, 1.08, -1, null, 0.03); }
    k.box(k.mat(0x3a464e, 0.9), 18, 0.1, 13, 0, 3.55, -1, null, 0);
    // window on a night city
    const night = sky(k, [[0, '#02040c'], [0.6, '#0a1630'], [1, '#25406a']], (x, w, h) => { for (let i = 0; i < 160; i++) { x.fillStyle = `rgba(255,255,255,${rnd()})`; x.fillRect(rnd() * w, rnd() * h * 0.7, 1.3, 1.3); } });
    const win = canvas(512, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#040a1c'); g.addColorStop(1, '#24477a'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = '#e8f0ff'; x.shadowColor = '#bcd4ff'; x.shadowBlur = 30; x.beginPath(); x.arc(392, 56, 18, 0, 7); x.fill(); x.shadowBlur = 0; for (let i = 0; i < 26; i++) { const bw = 14 + rnd() * 26, bh = 40 + rnd() * 110, bx = i * 20 - 6; x.fillStyle = '#060a14'; x.fillRect(bx, h - bh, bw, bh); for (let a = 3; a < bw - 4; a += 6) for (let b = 6; b < bh; b += 8) if (rnd() > 0.55) { x.fillStyle = rnd() > 0.4 ? '#ffd38a' : '#9cc9ff'; x.fillRect(bx + a, h - bh + b, 3, 4); } } });
    screen(k, win, 4.4, 1.7, 0, 2.15, -5.08, null, 1.1); for (const x of [-2.2, -0.73, 0.73, 2.2]) k.box(white, 0.07, 1.8, 0.1, x, 2.15, -5.04); for (const y of [1.28, 3.02]) k.box(white, 4.5, 0.08, 0.12, 0, y, -5.03);
    // beds, curtains, drips and monitors
    for (const s of [-1, 1]) {
      const x = s * 4.35, z = -3.4; k.box(steel, 1.0, 0.07, 2.1, x, 0.5, z); k.box(sheet, 0.96, 0.18, 2.05, x, 0.63, z, null, 0.07); k.box(blanket, 1.02, 0.12, 1.25, x, 0.7, z + 0.36, null, 0.05); k.box(sheet, 0.62, 0.15, 0.4, x, 0.79, z - 0.78, [0.3, 0, 0], 0.07);
      for (const zz of [z - 1.08, z + 1.08]) k.box(white, 1.02, zz < z ? 0.75 : 0.5, 0.05, x, zz < z ? 0.8 : 0.66, zz, null, 0.025); for (const a of [-0.42, 0.42]) for (const b of [-0.9, 0.9]) { k.cyl(steel, 0.02, 0.02, 0.4, x + a, 0.28, z + b, null, 10); k.cyl(rubber, 0.06, 0.06, 0.04, x + a, 0.06, z + b, [0, 0, 1.57], 16); }
      for (const a of [-0.55, 0.55]) { k.tube(steel, [[x + a, 0.62, z - 0.5], [x + a, 0.95, z - 0.45], [x + a, 0.95, z + 0.25], [x + a, 0.62, z + 0.3]], 0.014); }
      const dx = x - s * 0.85; k.cyl(steel, 0.014, 0.014, 2.0, dx, 1.0, z - 0.75, null, 10); k.cyl(steel, 0.2, 0.24, 0.05, dx, 0.05, z - 0.75); k.tube(steel, [[dx - 0.16, 1.93, z - 0.75], [dx, 2.02, z - 0.75], [dx + 0.16, 1.93, z - 0.75]], 0.008); k.box(k.mat(0xd9f3ff, 0.1, 0, { transparent: true, opacity: 0.6 }), 0.13, 0.24, 0.05, dx - 0.15, 1.78, z - 0.75, null, 0.02); k.box(dark, 0.17, 0.24, 0.12, dx, 1.25, z - 0.7);
      monitor(k, x + s * 0.2, 1.72, z - 1.45, -s * 0.22, 1.35); k.cyl(steel, 0.02, 0.02, 1.4, x + s * 0.2, 1.05, z - 1.52, null, 10);
      const pts = []; for (let i = 0; i <= 46; i++) pts.push(new T.Vector2(i / 46 * 1.9, Math.sin(i * 1.35) * 0.055)); // pleated curtain
      const cg = new T.PlaneGeometry(1.9, 2.4, 46, 1), p = cg.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin((p.getX(i) + 1) * 32) * 0.05); cg.computeVertexNormals(); curtain.side = T.DoubleSide; k.add(cg, curtain, V(s * 2.95, 1.75, -4.1), [0, s * 0.5, 0]); k.box(steel, 2.2, 0.03, 0.03, s * 2.95, 2.96, -4.1, [0, s * 0.5, 0], 0);
    }
    // crash cart
    const red = k.mat(0xb5202a, 0.35, 0.1, { }); k.box(red, 0.62, 0.8, 0.5, -1.9, 0.55, -4.4); for (let i = 0; i < 4; i++) { k.box(red, 0.56, 0.15, 0.04, -1.9, 0.28 + i * 0.18, -4.14, null, 0.01); k.box(steel, 0.26, 0.02, 0.03, -1.9, 0.29 + i * 0.18, -4.1, null, 0); } k.box(dark, 0.4, 0.22, 0.3, -1.9, 1.07, -4.4); 
    // ceiling panels
    const lamp = k.glow(0xd8f1ff, 3.2), flick = k.glow(0xd8f1ff, 3.2); for (const x of [-4.4, 0, 4.4]) for (const z of [-3.6, -0.6]) { k.box(x > 0 && z < -1 ? flick : lamp, 1.7, 0.03, 0.34, x, 3.48, z, null, 0); k.box(white, 1.84, 0.05, 0.48, x, 3.5, z, null, 0); }
    k.tick.push((t) => { flick.color.set(0xd8f1ff).multiplyScalar(Math.sin(t * 31) * Math.sin(t * 7.3) > 0.72 ? 0.5 : 3.2); });
    screen(k, sign('EXIT', 200, 80, '#062c16', '#4dff9a'), 0.6, 0.24, 5.9, 3.0, -5.05, null, 2.4); screen(k, sign('ICU  ·  NIGHT WARD', 640, 90, '#0d2f38', '#dff7ff', 0.5), 2.2, 0.31, 0, 3.22, -5.0, null, 1.1);
    for (const x of [-4.4, 0, 4.4]) shaft(k, x, 3.45, -3.2, 0.5, 1.3, 3.2, 0xa8dcff, 0.05);
    return { key: [0xe6f4ff, 46, [1.4, 5.4, 4.2]], rimL: [0x37c8ff, 24], rimR: [0x4d7dff, 24], hemi: [0x9fc6dc, 0x22323a, 0.75], fog: [0x0c1a24, 0.028], floor: { map: texOf(tiles(1024, 1024, 8, [84, 98, 106], 'rgba(12,20,26,.6)', 9), true, [3, 3]), rough: 0.22, wet: 0.5 }, grade: [0.94, 1.0, 1.08], exposure: 1.0 };
  },
  function bay(k) {
    const brick = k.mat(0xffffff, 0.92), conc = k.mat(0x4a4f57, 0.9), white = k.mat(0xe9edf0, 0.28, 0.1), dark = k.mat(0x0c0e12, 0.4, 0.4), glass = k.mat(0x0a1420, 0.05, 0.9), rubber = k.mat(0x08090b, 0.85), steel = k.mat(0x9aa4ad, 0.3, 0.9), redS = k.mat(0xc21825, 0.35), yel = k.mat(0xe0b21a, 0.5);
    brick.map = texOf(canvas(512, 512, (x, w, h) => { x.fillStyle = '#1c1a1f'; x.fillRect(0, 0, w, h); for (let j = 0; j < 16; j++) for (let i = -1; i < 8; i++) { const d = rnd() * 20; x.fillStyle = `rgb(${70 + d},${48 + d * 0.6},${48 + d * 0.6})`; x.fillRect(i * 64 + (j % 2) * 32 + 2, j * 32 + 2, 60, 28); } speck(x, w, h, 6000, 0.2); }), true, [5, 2]);
    k.box(brick, 22, 6.5, 0.3, 0, 3.25, -6.4, null, 0); k.box(conc, 9, 0.32, 3.8, 1.4, 3.7, -4.6, null, 0.03); for (const x of [-2.6, 5.4]) k.cyl(steel, 0.11, 0.11, 3.6, x, 1.8, -3.1);
    const doorL = canvas(256, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#dff4ff'); g.addColorStop(1, '#7fb4c9'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(20,50,66,.5)'; x.fillRect(150, 90, 40, 166); x.fillRect(40, 130, 70, 126); x.fillStyle = '#0d1a22'; x.fillRect(124, 0, 8, h); }); screen(k, doorL, 2.6, 2.5, 1.4, 1.3, -6.2, null, 1.5); for (const x of [0.05, 2.75]) k.box(steel, 0.1, 2.6, 0.14, x, 1.3, -6.18); 
    const em = sign('EMERGENCY', 720, 120, '#a30d16', '#ffffff', 0.7); screen(k, em, 4.2, 0.7, 1.4, 4.35, -2.92, null, 2.2); k.box(dark, 4.4, 0.86, 0.2, 1.4, 4.35, -3.04);
    // ambulance, three-quarter view
    const a = new Kit(); a.own = k.own; const g = a; const W = 2.1;
    g.box(white, 3.7, 2.0, W, 0.5, 1.55, 0, null, 0.12); g.box(white, 1.5, 1.15, W * 0.98, -2.0, 1.05, 0, null, 0.14); g.add(new T.RoundedBoxGeometry(1.3, 0.95, W * 0.93, 3, 0.16), white, V(-1.75, 1.85, 0), [0, 0, 0.0]);
    g.add(new T.BoxGeometry(0.04, 0.8, W * 0.82), glass, V(-2.32, 1.92, 0), [0, 0, -0.42]); for (const s of [-1, 1]) { g.box(glass, 0.8, 0.5, 0.03, -1.75, 1.95, s * W * 0.472, null, 0.01); g.box(redS, 5.3, 0.24, 0.02, -0.25, 1.05, s * (W / 2 + 0.005), null, 0); g.box(yel, 3.6, 0.1, 0.02, 0.5, 1.25, s * (W / 2 + 0.005), null, 0); g.box(glass, 0.8, 0.45, 0.03, 1.2, 2.05, s * (W / 2 + 0.005), null, 0.01); }
    for (const x of [-1.95, 1.45]) for (const s of [-1, 1]) { g.cyl(rubber, 0.39, 0.39, 0.26, x, 0.39, s * (W / 2 - 0.1), [1.57, 0, 0], 32); g.cyl(steel, 0.21, 0.21, 0.27, x, 0.39, s * (W / 2 - 0.09), [1.57, 0, 0], 20); }
    g.box(dark, 0.14, 0.32, W * 0.98, -2.76, 0.62, 0); g.box(dark, 5.0, 0.2, W * 0.9, -0.2, 0.42, 0);
    const star = canvas(256, 256, (x) => { x.clearRect(0, 0, 256, 256); x.fillStyle = '#e9edf0'; x.fillRect(0, 0, 256, 256); x.translate(128, 128); x.fillStyle = '#1550b8'; for (let i = 0; i < 3; i++) { x.rotate(Math.PI / 3); x.fillRect(-24, -104, 48, 208); } }); const sm = k.mat(0xffffff, 0.35); sm.map = texOf(star); g.plane(sm, 0.8, 0.8, 0.1, 1.95, W / 2 + 0.012); const am = k.mat(0xffffff, 0.35); am.map = texOf(sign('AMBULANCE', 512, 90, '#e9edf0', '#b5121f', 0.8)); g.plane(am, 1.5, 0.26, 1.15, 1.58, W / 2 + 0.012);
    const head = k.glow(0xfff0cf, 6); for (const s of [-0.7, 0.7]) g.add(new T.SphereGeometry(0.13, 16, 12), head, V(-2.74, 0.98, s), null, [0.4, 1, 1.3]);
    const rl = k.glow(0xff2030, 6), bl = k.glow(0x2a62ff, 6); g.box(dark, 0.3, 0.06, 1.7, -1.2, 2.42, 0); for (const s of [-1, 1]) g.box(s < 0 ? rl : bl, 0.24, 0.15, 0.72, -1.2, 2.5, s * 0.44, null, 0.05);
    g.done(); g.g.position.set(-4.35, 0, -3.9); g.g.rotation.y = -0.42 + Math.PI; g.g.scale.set(1, 1, 1); k.live(g.g);
    const L1 = new T.PointLight(0xff2030, 0, 14, 1.6), L2 = new T.PointLight(0x2a62ff, 0, 14, 1.6); L1.position.set(-3.4, 2.9, -2.4); L2.position.set(-2.6, 2.9, -2.2); k.live(L1); k.live(L2);
    k.tick.push((t) => { const s = Math.sin(t * 7), a2 = Math.max(0, s) ** 2, b = Math.max(0, -s) ** 2; rl.color.set(0xff2030).multiplyScalar(0.5 + a2 * 12); bl.color.set(0x2a62ff).multiplyScalar(0.5 + b * 12); L1.intensity = a2 * 60; L2.intensity = b * 60; });
    for (const x of [4.6, 6.2]) { k.cyl(yel, 0.09, 0.09, 1.0, x, 0.5, -2.4); k.cyl(dark, 0.092, 0.092, 0.14, x, 0.72, -2.4); }
    k.box(steel, 0.65, 0.06, 1.9, 4.6, 0.85, -4.2); k.box(k.mat(0xd8431c, 0.8), 0.6, 0.12, 1.85, 4.6, 0.93, -4.2, null, 0.05); for (const a2 of [-0.8, 0.8]) k.tube(steel, [[4.35, 0.82, -4.2 + a2], [4.6, 0.4, -4.2], [4.85, 0.1, -4.2 - a2]], 0.018);
    const lamp = k.glow(0xfff1d6, 4); for (const x of [-1, 1.4, 3.8]) { k.box(lamp, 0.9, 0.03, 0.2, x, 3.52, -3.6, null, 0); shaft(k, x, 3.5, -3.6, 0.35, 1.2, 3.4, 0xffe2b0, 0.07); }
    rain(k, 420);
    return { key: [0xffe9cf, 42, [2.2, 5.6, 3.6]], rimL: [0xff3140, 26], rimR: [0x3b78ff, 34], hemi: [0x46608c, 0x14161d, 0.55], fog: [0x070b14, 0.045], floor: { map: texOf(canvas(1024, 1024, (x, w, h) => { x.fillStyle = '#2a2d33'; x.fillRect(0, 0, w, h); speck(x, w, h, 26000, 0.35); speck(x, w, h, 12000, 0.14, false); }), true, [4, 4]), rough: 0.35, wet: 1.0, ripple: 1 }, grade: [1.0, 0.98, 1.08], exposure: 1.05 };
  },
  function cath(k) {
    const wall = k.mat(0x27323f, 0.6), panel = k.mat(0x3b4a5a, 0.4, 0.2), white = k.mat(0xe6ebef, 0.22, 0.05), steel = k.mat(0xaeb8c1, 0.22, 0.95), dark = k.mat(0x10141a, 0.4, 0.4), lead = k.mat(0x2d6fa8, 0.7), pad = k.mat(0x15212e, 0.7), led = k.glow(0x35b8ff, 3.5);
    k.box(wall, 18, 4.4, 0.2, 0, 2.2, -5.4, null, 0); for (const s of [-1, 1]) k.box(wall, 0.2, 4.4, 13, s * 7.2, 2.2, -1, null, 0); for (let i = -4; i <= 4; i++) k.box(panel, 1.86, 1.9, 0.05, i * 1.95, 1.1, -5.27, null, 0.02); k.box(dark, 18, 0.1, 13, 0, 4.0, -1, null, 0); k.box(led, 17, 0.035, 0.03, 0, 2.2, -5.24, null, 0); for (const x of [-2.6, 2.6]) k.box(led, 0.03, 0.03, 9, x, 3.93, -1.5, null, 0);
    // angiogram wall
    const angio = canvas(768, 432, (x, w, h) => { x.fillStyle = '#aab4bb'; x.fillRect(0, 0, w, h); const g = x.createRadialGradient(w * 0.45, h * 0.5, 30, w * 0.5, h * 0.5, w * 0.6); g.addColorStop(0, '#c9d1d6'); g.addColorStop(1, '#4b555d'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.lineCap = 'round'; const br = (a, b, ang, len, r) => { if (r < 0.8) return; let px = a, py = b; for (let i = 0; i < 14; i++) { x.strokeStyle = `rgba(16,18,22,${0.5 + r * 0.03})`; x.lineWidth = r; x.beginPath(); x.moveTo(px, py); ang += (rnd() - 0.5) * 0.34; px += Math.cos(ang) * len / 14; py += Math.sin(ang) * len / 14; x.lineTo(px, py); x.stroke(); r *= 0.968; if (rnd() > 0.8) br(px, py, ang + (rnd() > 0.5 ? 0.8 : -0.8), len * 0.55, r * 0.6); } }; br(250, 60, 0.6, 420, 13); br(262, 74, 1.5, 330, 11); br(240, 60, -0.1, 380, 10); });
    k.box(dark, 3.5, 1.72, 0.12, 0, 2.62, -3.9, [0.1, 0, 0]); screen(k, angio, 2.0, 1.5, -0.68, 2.63, -3.83, [0.1, 0, 0], 1.25); const mt = monitorTex(k, 320, 240); for (const y of [2.98, 2.24]) { const m = new T.MeshBasicMaterial({ map: mt }); m.color.setScalar(1.7); k.own.push(m); k.plane(m, 1.22, 0.7, 1.02, y + 0.03, -3.83 + (y - 2.6) * 0.1, [0.1, 0, 0]); } for (const x of [-1, 1]) k.cyl(steel, 0.035, 0.035, 0.7, x, 3.7, -4.0);
    // table + C-arm
    k.box(white, 0.5, 0.75, 0.6, 3.5, 0.38, -3.3, null, 0.08); k.box(white, 3.2, 0.08, 0.62, 3.1, 0.86, -3.0, null, 0.04); k.box(pad, 3.1, 0.07, 0.56, 3.1, 0.93, -3.0, null, 0.03);
    const arc = new T.TorusGeometry(1.12, 0.1, 18, 60, Math.PI * 1.12); k.add(arc, white, V(3.6, 1.42, -3.0), [0, 0.35, -1.75 + Math.PI]); k.add(new T.TorusGeometry(1.12, 0.03, 10, 60, Math.PI * 1.08), led, V(3.6, 1.42, -2.905), [0, 0.35, -1.7 + Math.PI]); k.cyl(white, 0.24, 0.28, 0.34, 3.45, 2.42, -2.96, null, 36); k.cyl(dark, 0.22, 0.22, 0.08, 3.45, 2.23, -2.96, null, 36); k.box(white, 0.42, 0.3, 0.42, 3.62, 0.42, -2.96, null, 0.08); k.box(white, 0.6, 2.4, 0.6, 5.1, 2.4, -3.7, null, 0.12); k.cyl(white, 0.3, 0.3, 0.7, 4.8, 1.5, -3.4, [1.2, 0, 0.5], 32);
    // lead aprons on a rack, contrast injector, shelves
    k.box(steel, 2.0, 0.04, 0.04, -4.8, 1.75, -4.8); for (const x of [-5.75, -3.85]) k.cyl(steel, 0.025, 0.025, 1.75, x, 0.88, -4.8, null, 10); for (let i = 0; i < 4; i++) { const m = [lead, k.mat(0x7a2442, 0.7), k.mat(0x2b7a5f, 0.7), k.mat(0x3a3f8a, 0.7)][i]; k.box(m, 0.42, 1.05, 0.12, -5.5 + i * 0.47, 1.18, -4.75, [0, 0.15, 0], 0.05); }
    monitor(k, -2.9, 1.45, -4.2, 0.4, 1.3, mt); k.cyl(steel, 0.025, 0.025, 1.25, -2.9, 0.65, -4.25, null, 12); k.box(dark, 0.5, 0.06, 0.5, -2.9, 0.06, -4.25);
    screen(k, sign('X-RAY ON', 320, 84, '#3a0205', '#ff5548', 0.6), 1.0, 0.26, -5.0, 3.0, -5.25, null, 3); for (const x of [-2.4, 2.4]) shaft(k, x, 3.95, -2.8, 0.1, 1.3, 3.9, 0x4bb8ff, 0.09);
    return { key: [0xeaf5ff, 44, [1.0, 5.6, 4.0]], rimL: [0x19c4ff, 32], rimR: [0x7a5cff, 32], hemi: [0x5b86ad, 0x141a24, 0.6], fog: [0x07111d, 0.035], floor: { map: texOf(canvas(1024, 1024, (x, w, h) => { x.fillStyle = '#3c4854'; x.fillRect(0, 0, w, h); speck(x, w, h, 16000, 0.2); speck(x, w, h, 9000, 0.12, false); x.strokeStyle = 'rgba(90,200,255,.35)'; x.lineWidth = 5; x.strokeRect(0, 0, w, h); }), true, [2, 2]), rough: 0.16, wet: 0.75 }, grade: [0.92, 1.0, 1.12], exposure: 1.02 };
  },
  function theatre(k) {
    const wall = k.mat(0x3f6f6b, 0.55), white = k.mat(0xeaf0f0, 0.22, 0.05), steel = k.mat(0xc2cacf, 0.18, 1), dark = k.mat(0x12181b, 0.45, 0.4), drape = k.mat(0x1e7f86, 0.95), drape2 = k.mat(0x166068, 0.95), lampM = k.glow(0xfff6e2, 7);
    wall.map = texOf(tiles(512, 512, 8, [214, 226, 224], 'rgba(30,60,60,.35)', 6), true, [9, 3]); k.box(wall, 18, 4.6, 0.2, 0, 2.3, -5.4, null, 0); for (const s of [-1, 1]) k.box(wall, 0.2, 4.6, 13, s * 7.2, 2.3, -1, null, 0); k.box(k.mat(0x1d2b2c, 0.9), 18, 0.1, 13, 0, 4.4, -1, null, 0);
    // surgical lights
    const heads = [[-1.15, 3.05, -2.0, 0.28], [1.25, 3.2, -2.3, -0.24]];
    for (const [x, y, z, t] of heads) { k.add(new T.CylinderGeometry(0.62, 0.7, 0.13, 48), white, V(x, y, z), [0.18, 0, t]); k.add(new T.TorusGeometry(0.69, 0.035, 12, 60).rotateX(Math.PI / 2), steel, V(x + Math.sin(t) * 0.06, y - 0.06, z), [0.18, 0, t]); const nrm = V(0, -1, 0).applyEuler(new T.Euler(0.18, 0, t)); for (let i = 0; i < 19; i++) { const r = i === 0 ? 0 : i < 7 ? 0.24 : 0.48, a = i < 7 ? i * 1.047 : i * 0.5236, p = V(Math.cos(a) * r, -0.071, Math.sin(a) * r).applyEuler(new T.Euler(0.18, 0, t)).add(V(x, y, z)); k.add(new T.CylinderGeometry(0.075, 0.075, 0.012, 18), lampM, p, [0.18, 0, t]); } k.tube(steel, [[x, y + 0.05, z], [x + 0.1, y + 0.45, z - 0.1], [x * 0.55, y + 0.7, z - 0.3], [x * 0.35, 4.4, z - 0.4]], 0.035); const s = shaft(k, x, y - 0.08, z, 0.55, 1.35, 3.1, 0xfff0d2, 0.17); s.rotation.set(0.18, 0, t); }
    // table with drapes
    k.box(steel, 0.5, 0.7, 0.45, 0, 0.35, -3.6, null, 0.05); k.box(drape, 2.4, 0.3, 0.85, 0, 0.98, -3.6, null, 0.13); { const g = new T.PlaneGeometry(2.5, 0.75, 60, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 17) * 0.03 * (p.getY(i) < 0 ? 1.7 : 0.5)); g.computeVertexNormals(); k.add(g, drape2, V(0, 0.62, -3.15)); }
    // instruments
    k.box(steel, 1.1, 0.03, 0.55, -3.0, 0.98, -3.2, [0, 0.35, 0], 0.01); k.box(drape, 1.06, 0.02, 0.52, -3.0, 1.0, -3.2, [0, 0.35, 0], 0); for (const [a, b] of [[-0.5, -0.05], [0.5, -0.35], [-0.42, 0.42], [0.42, 0.1]]) k.cyl(steel, 0.014, 0.014, 0.97, -3.0 + a, 0.49, -3.25 + b * 0.6, null, 10); for (let i = 0; i < 9; i++) k.cyl(steel, 0.007, 0.011, 0.3, -3.4 + i * 0.1, 1.025, -3.06 - i * 0.036, [1.57, 0, 0.35], 8);
    // anaesthesia machine
    k.box(white, 0.85, 1.05, 0.65, 3.5, 0.62, -3.9, null, 0.05); k.box(dark, 0.75, 0.05, 0.6, 3.5, 1.17, -3.8, null, 0.02); monitor(k, 3.35, 1.75, -4.0, -0.28, 1.45); monitor(k, 4.02, 1.55, -3.9, -0.5, 0.85); for (let i = 0; i < 3; i++) k.box(steel, 0.72, 0.2, 0.03, 3.5, 0.3 + i * 0.25, -3.56, null, 0.01); k.cyl(k.mat(0xdff4ff, 0.08, 0, { transparent: true, opacity: 0.4 }), 0.09, 0.09, 0.32, 3.12, 1.36, -3.6, null, 24); const bel = k.mat(0x1b1f24, 0.8), bm = new T.Mesh(new T.CylinderGeometry(0.075, 0.075, 0.26, 24), bel); bm.position.set(3.12, 1.32, -3.6); k.live(bm); k.tick.push((t) => { const s = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 1.6)); bm.scale.y = s; bm.position.y = 1.2 + 0.13 * s; });
    for (const o of [0, 0.12]) k.tube(dark, [[3.2 + o, 1.1, -3.55], [2.7 + o, 0.85, -3.1], [2.0, 1.15 + o, -3.3], [1.1, 1.18, -3.6]], 0.026); for (const x of [4.25, 4.5]) { k.cyl(k.mat(x < 4.3 ? 0xf0f3f5 : 0x2156b8, 0.35, 0.3), 0.1, 0.1, 0.95, x, 0.5, -4.4, null, 24); k.add(new T.SphereGeometry(0.1, 20, 12), steel, V(x, 0.98, -4.4)); }
    const clk = canvas(256, 256, (x) => { x.fillStyle = '#f4f7f7'; x.beginPath(); x.arc(128, 128, 126, 0, 7); x.fill(); x.strokeStyle = '#11181a'; x.lineWidth = 7; x.stroke(); for (let i = 0; i < 12; i++) { x.save(); x.translate(128, 128); x.rotate(i * Math.PI / 6); x.fillStyle = '#11181a'; x.fillRect(-4, -112, 8, 22); x.restore(); } x.lineCap = 'round'; x.lineWidth = 9; x.beginPath(); x.moveTo(128, 128); x.lineTo(86, 82); x.stroke(); x.lineWidth = 6; x.beginPath(); x.moveTo(128, 128); x.lineTo(166, 48); x.stroke(); }); { const m = k.mat(0xffffff, 0.4); m.map = texOf(clk); k.add(new T.CircleGeometry(0.3, 40), m, V(0, 3.35, -5.27)); }
    { const xr = canvas(256, 320, (x, w, h) => { x.fillStyle = '#0a1016'; x.fillRect(0, 0, w, h); x.filter = 'blur(3px)'; const g = (a, b, c, d, e) => { x.fillStyle = e; x.beginPath(); x.ellipse(a, b, c, d, 0, 0, 7); x.fill(); }; g(128, 165, 100, 140, '#5a6a76'); g(82, 160, 38, 92, '#141c23'); g(176, 160, 38, 92, '#141c23'); g(140, 200, 40, 46, '#a9b7c0'); x.strokeStyle = 'rgba(205,220,230,.35)'; x.lineWidth = 6; for (let i = 0; i < 8; i++) for (const s of [-1, 1]) { x.beginPath(); x.ellipse(128 + s * 44, 100 + i * 24, 50, 15, s * 0.35, 0, 7); x.stroke(); } x.fillStyle = '#c2ced6'; x.fillRect(120, 30, 16, 270); }); for (const x of [-5.4, -4.7]) screen(k, xr, 0.62, 0.8, x, 2.3, -5.26, null, 1.6); }
    return { key: [0xfff3df, 62, [0.4, 5.8, 3.4]], rimL: [0x35e0c8, 24], rimR: [0xffb45e, 22], hemi: [0x9fd6cf, 0x1c2a2a, 0.6], fog: [0x0a1a1a, 0.028], floor: { map: texOf(tiles(1024, 1024, 4, [70, 96, 94], 'rgba(12,30,30,.5)', 5), true, [3, 3]), rough: 0.2, wet: 0.6 }, grade: [1.02, 1.0, 0.97], exposure: 0.98 };
  },
  function helipad(k) {
    const dark = k.mat(0x15171d, 0.5, 0.5), red = k.mat(0xc8202c, 0.28, 0.2), white = k.mat(0xeef0f2, 0.28, 0.1), glass = k.mat(0x0c0f18, 0.04, 0.95), steel = k.mat(0x9aa2ab, 0.3, 0.9), org = k.mat(0xff6a1a, 0.8, 0, { side: T.DoubleSide });
    sky(k, [[0, '#1b1f52'], [0.3, '#5a2f77'], [0.52, '#c6476a'], [0.68, '#ff8a4a'], [0.8, '#ffd08a'], [1, '#ffd9a0']], (x, w, h) => { const sx = w * 0.56, sy = h * 0.645, g = x.createRadialGradient(sx, sy, 4, sx, sy, 210); g.addColorStop(0, 'rgba(255,255,235,1)'); g.addColorStop(0.09, 'rgba(255,240,190,1)'); g.addColorStop(0.13, 'rgba(255,205,130,.75)'); g.addColorStop(1, 'rgba(255,150,80,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.filter = 'blur(5px)'; for (let i = 0; i < 46; i++) { const y = h * (0.12 + rnd() * 0.5); x.fillStyle = rnd() > 0.5 ? 'rgba(255,170,130,.24)' : 'rgba(80,40,100,.26)'; x.beginPath(); x.ellipse(rnd() * w, y, 60 + rnd() * 130, 3 + rnd() * 9, 0, 0, 7); x.fill(); } });
    city(k, -30, true, -9);
    // helicopter
    const h = new Kit(); h.own = k.own; h.add(new T.SphereGeometry(1, 40, 28), red, V(0, 1.55, 0), null, [1.75, 0.98, 0.95]); h.add(new T.SphereGeometry(0.99, 36, 24), glass, V(-0.42, 1.6, 0), null, [1.52, 0.86, 0.98]); h.box(white, 2.6, 0.16, 1.86, 0.35, 1.3, 0, null, 0.07); h.add(new T.CylinderGeometry(0.16, 0.42, 3.6, 24), red, V(3.0, 1.85, 0), [0, 0, -1.5]); h.box(red, 0.7, 1.15, 0.08, 4.8, 2.35, 0, [0, 0, -0.35], 0.03); h.box(white, 0.9, 0.06, 1.1, 4.4, 1.98, 0); h.box(dark, 1.5, 0.42, 0.7, 0.35, 2.5, 0, null, 0.12); h.cyl(steel, 0.06, 0.08, 0.5, 0.2, 2.85, 0);
    for (const s of [-1, 1]) { h.tube(steel, [[-1.6, 0.22, s * 0.95], [-1.3, 0.07, s * 0.95], [1.5, 0.07, s * 0.95], [1.75, 0.12, s * 0.95]], 0.04); for (const x of [-0.8, 0.9]) h.tube(steel, [[x, 0.08, s * 0.95], [x, 0.5, s * 0.75], [x, 0.85, s * 0.45]], 0.032); }
    const cr = canvas(128, 128, (x) => { x.fillStyle = '#eef0f2'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#c8202c'; x.fillRect(50, 18, 28, 92); x.fillRect(18, 50, 92, 28); }), cm = k.mat(0xffffff, 0.4); cm.map = texOf(cr); h.plane(cm, 0.5, 0.5, 1.15, 1.72, 0.955, [0, 0.35, 0]);
    h.done(); const blades = new T.Group(); for (let i = 0; i < 4; i++) { const b = new T.Mesh(new T.BoxGeometry(4.6, 0.025, 0.24), dark); b.geometry.translate(2.3, 0, 0); b.rotation.y = i * Math.PI / 2; blades.add(b); } blades.position.set(0.2, 3.1, 0); h.g.add(blades); const disc = new T.Mesh(new T.CircleGeometry(4.6, 60).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: 0x1a1016, transparent: true, opacity: 0.16, side: T.DoubleSide, depthWrite: false })); disc.position.copy(blades.position); h.g.add(disc); k.own.push(disc.material);
    const tail = new T.Mesh(new T.BoxGeometry(1.1, 0.12, 0.02), dark); tail.position.set(4.95, 2.5, 0.12); h.g.add(tail); h.g.position.set(-3.6, 0, -6.2); h.g.rotation.y = 0.45; k.live(h.g); k.tick.push((t) => { blades.rotation.y = t * 11; tail.rotation.z = t * 24; });
    // edge, lamps, windsock
    k.box(dark, 26, 0.3, 0.3, 0, 0.12, -9.4, null, 0.05); for (let i = -6; i <= 6; i++) { k.cyl(steel, 0.02, 0.02, 0.9, i * 2, 0.6, -9.4, null, 8); } for (const y of [0.6, 1.0]) k.box(steel, 26, 0.03, 0.03, 0, y, -9.4, null, 0);
    const lamp = k.glow(0x5dff9a, 5), ra = k.glow(0xff3a2a, 5); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; if (Math.sin(a) > 0.5) continue; k.add(new T.SphereGeometry(0.07, 14, 10), lamp, V(Math.cos(a) * 5.6, 0.07, -1 + Math.sin(a) * 5.6)); } k.cyl(steel, 0.035, 0.05, 4.2, 5.6, 2.1, -6.4); k.add(new T.SphereGeometry(0.1, 14, 10), ra, V(5.6, 4.28, -6.4)); const sock = new T.Mesh(new T.CylinderGeometry(0.26, 0.13, 1.5, 20, 6, true).translate(0, -0.75, 0), org); sock.position.set(5.6, 3.95, -6.4); k.live(sock); k.tick.push((t) => { sock.rotation.set(0.12 * Math.sin(t * 2.1), 0, 1.25 + 0.12 * Math.sin(t * 3.1)); });
    const pad = canvas(1024, 1024, (x, w) => { x.fillStyle = '#2e2e38'; x.fillRect(0, 0, w, w); speck(x, w, w, 24000, 0.25); speck(x, w, w, 9000, 0.12, false); x.strokeStyle = '#b9b4ab'; x.lineWidth = 17; x.beginPath(); x.arc(512, 512, 330, 0, 7); x.stroke(); x.strokeStyle = '#e0a524'; x.lineWidth = 9; x.beginPath(); x.arc(512, 512, 365, 0, 7); x.stroke(); x.fillStyle = '#aaa59c'; x.fillRect(385, 340, 52, 344); x.fillRect(587, 340, 52, 344); x.fillRect(430, 486, 164, 52); speck(x, w, w, 16000, 0.2); });
    return { key: [0xffe0bc, 40, [3.4, 4.6, 3.6]], rimL: [0xff9a4c, 34], rimR: [0xff7f6a, 34], hemi: [0xffc4a4, 0x2b2440, 0.55], fog: [0x6a3a58, 0.006], floor: { map: texOf(pad), rough: 0.42, wet: 0.45, size: 16 }, grade: [1.03, 0.99, 1.0], exposure: 0.88 };
  },
];

function rain(k, n) {
  const g = new T.BufferGeometry(), p = new Float32Array(n * 6), s = new Float32Array(n * 2), o = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) { const x = (rnd() - 0.5) * 16, y = rnd() * 7, z = -5.5 + rnd() * 8.5, r = rnd(); p.set([x, y, z, x, y, z], i * 6); s.set([0, 1], i * 2); o.set([r, r], i * 2); }
  g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('e', new T.BufferAttribute(s, 1)); g.setAttribute('o', new T.BufferAttribute(o, 1));
  // two triangles per drop would cost more; thin quads via points stretched in the shader
  const q = new T.BufferGeometry(), pos = [], uv = [], off = []; for (let i = 0; i < n; i++) { const x = p[i * 6], y = p[i * 6 + 1], z = p[i * 6 + 2], r = o[i * 2]; for (const [a, b] of [[-1, 0], [1, 0], [1, 1], [-1, 0], [1, 1], [-1, 1]]) { pos.push(x, y, z); uv.push(a, b); off.push(r); } }
  q.setAttribute('position', new T.BufferAttribute(new Float32Array(pos), 3)); q.setAttribute('uv', new T.BufferAttribute(new Float32Array(uv), 2)); q.setAttribute('o', new T.BufferAttribute(new Float32Array(off), 1));
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { t: { value: 0 } },
    vertexShader: 'attribute float o;uniform float t;varying float a;void main(){vec3 p=position;p.y=mod(p.y-t*(8.+o*4.),7.);p.x+=uv.x*.0035+uv.y*.03;p.y+=uv.y*.36;a=uv.y*(.35+.65*o);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
    fragmentShader: 'varying float a;void main(){gl_FragColor=vec4(vec3(.55,.68,.9)*a*.26,1.);}' });
  k.own.push(m); const me = new T.Mesh(q, m); me.frustumCulled = false; k.live(me); k.tick.push((t) => { m.uniforms.t.value = t; });
}

export function makeStage(n) { seed = 7 + n * 131; const k = new Kit(), mood = BUILD[n](k); k.done(); return { group: k.g, mood, tick: (t) => { for (const f of k.tick) f(t); }, dispose: () => { k.dispose(); mood.floor.map.dispose(); } }; }
