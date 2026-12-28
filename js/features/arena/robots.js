// The three practice bots, built from primitives on the doctors' skeleton.
import * as T from '../../vendor/three.js';

const KIT = {
  pixel: { shell: [0xeef3f4, 0.32, 0.05, 1], dark: [0x263038, 0.5, 0.6], joint: [0x0fa79f, 0.35, 0.4], glow: 0x35f2e4, fat: 1.0 },
  cortex: { shell: [0x2a2638, 0.24, 0.9, 0.6], dark: [0x0d0c14, 0.45, 0.9], joint: [0x8d86a8, 0.2, 1], glow: 0xa24bff, fat: 0.88 },
  omega: { shell: [0x101114, 0.3, 0.95, 0.5], dark: [0x050506, 0.5, 0.9], joint: [0xb07a2c, 0.26, 1], glow: 0xff2a12, fat: 1.22 },
};

export function robotParts(kind, { root, bone, at, mats }) {
  const K = KIT[kind], mk = ([c, r, m, cc = 0]) => { const x = new T.MeshPhysicalMaterial({ color: c, roughness: r, metalness: m, clearcoat: cc, clearcoatRoughness: 0.15 }); mats.push(x); return x; };
  const shell = mk(K.shell), dark = mk(K.dark), joint = mk(K.joint);
  const glow = new T.MeshStandardMaterial({ color: 0x000000, emissive: K.glow, emissiveIntensity: 3.2, roughness: 0.4 }); mats.push(glow);
  const Y = new T.Vector3(0, 1, 0), bag = new Map(), put = (b, m) => { m.castShadow = !m.material.transparent; m.updateMatrix(); const k = b + '|' + m.material.uuid; if (!bag.has(k)) bag.set(k, [b, m.material, []]); bag.get(k)[2].push(m); return m; };
  const mesh = (b, g, mat, p, q, s) => { const m = new T.Mesh(g, mat); if (p) m.position.copy(p); if (q) m.quaternion.copy(q); if (s) m.scale.set(...s); return put(b, m); };
  const between = (a, b) => new T.Quaternion().setFromUnitVectors(Y, b.clone().sub(a).normalize());
  const f = K.fat, V = (x, y, z) => new T.Vector3(x, y, z);
  // a turned limb: profile is [distance along 0–1, radius]
  const limb = (b, a, c, prof, mat, flat = 1) => {
    const L = a.distanceTo(c), g = new T.LatheGeometry(prof.map(([t, r]) => new T.Vector2(r * f, t * L)), 26);
    const m = mesh(b, g, mat, a, between(a, c)); m.scale.x *= flat; return m;
  };
  const ball = (b, p, r, mat = joint) => mesh(b, new T.SphereGeometry(r * f, 24, 16), mat, p);
  const ring = (b, a, c, t, r, w = 0.006, mat = glow) => { const g = new T.TorusGeometry(r * f, w, 10, 40); g.rotateX(Math.PI / 2); return mesh(b, g, mat, a.clone().lerp(c, t), between(a, c)); };
  for (const s of ['L', 'R']) {
    const sh = at(`${s}_UpperArm`), el = at(`${s}_Forearm`), wr = at(`${s}_Hand`), hp = at(`${s}_Thigh`), kn = at(`${s}_Calf`), an = at(`${s}_Foot`), to = at(`${s}_Toe0`), sx = s === 'L' ? 1 : -1;
    limb(`${s}_UpperArm`, sh, el, [[0.0, 0.034], [0.16, 0.05], [0.45, 0.056], [0.8, 0.044], [0.9, 0.03], [1, 0.026]], shell);
    limb(`${s}_Forearm`, el, wr, [[0, 0.026], [0.12, 0.034], [0.3, 0.054], [0.62, 0.05], [0.9, 0.036], [1, 0.03]], shell);
    ball(`${s}_Forearm`, el, 0.043); ring(`${s}_Forearm`, el, wr, 0.62, 0.0505); ring(`${s}_UpperArm`, sh, el, 0.3, 0.054, 0.004, dark);
    limb(`${s}_Thigh`, hp, kn, [[0.02, 0.05], [0.12, 0.078], [0.4, 0.084], [0.75, 0.064], [0.9, 0.046], [1, 0.04]], shell);
    limb(`${s}_Calf`, kn, an, [[0, 0.04], [0.1, 0.05], [0.3, 0.068], [0.6, 0.056], [0.92, 0.04], [1, 0.038]], shell);
    ball(`${s}_Calf`, kn, 0.056); ball(`${s}_Thigh`, hp, 0.076); ring(`${s}_Calf`, kn, an, 0.72, 0.0525);
    mesh(`${s}_Calf`, new T.SphereGeometry(0.052 * f, 20, 12, 0, 6.3, 0, 1.4), shell, kn.clone().add(V(0, -0.005, 0.022)), new T.Quaternion().setFromUnitVectors(Y, V(0, 0.1, 1).normalize()));
    // boot
    const boot = new T.RoundedBoxGeometry(0.1 * f, 0.085, 0.24, 4, 0.036); mesh(`${s}_Foot`, boot, dark, V(an.x + sx * 0.004, 0.045, an.z + 0.055));
    mesh(`${s}_Foot`, new T.RoundedBoxGeometry(0.105 * f, 0.022, 0.27, 2, 0.01), joint, V(an.x + sx * 0.004, 0.011, an.z + 0.06)); ball(`${s}_Foot`, an, 0.045);
    // shoulder
    if (kind === 'omega') {
      const p = sh.clone().add(V(sx * 0.035, 0.05, 0)), pad = mesh(`${s}_Clavicle`, new T.SphereGeometry(0.135, 32, 18, 0, 6.3, 0, 1.75), shell, p, new T.Quaternion().setFromUnitVectors(Y, V(sx * 0.55, 1, 0).normalize()), [1, 0.8, 1.1]); pad.castShadow = true;
      for (const [dx, dy, dz, h] of [[0.06, 0.1, 0, 0.17], [0.11, 0.06, 0.05, 0.12], [0.11, 0.06, -0.05, 0.12]]) { const d = V(sx * dx, dy, dz).normalize(); mesh(`${s}_Clavicle`, new T.ConeGeometry(0.026, h, 14), joint, p.clone().addScaledVector(d, 0.1 + h / 2 - 0.01), new T.Quaternion().setFromUnitVectors(Y, d)); }
      const r = new T.TorusGeometry(0.128, 0.007, 8, 44); mesh(`${s}_Clavicle`, r, glow, p.clone().add(V(-sx * 0.008, -0.018, 0)), new T.Quaternion().setFromUnitVectors(V(0, 0, 1), V(sx * 0.55, 1, 0).normalize()), [1.03, 1.1, 1]);
    } else { ball(`${s}_UpperArm`, sh, kind === 'pixel' ? 0.082 : 0.07, kind === 'pixel' ? joint : shell); if (kind === 'cortex') ring(`${s}_UpperArm`, sh, el, 0.1, 0.062, 0.005); }
  }
  // trunk
  const wa = at('Spine');
  const pe = at('Pelvis'), s1 = at('Spine1'), s2 = at('Spine2'), nk = at('Neck'), hd = at('Head');
  const oval = (b, prof, y0, mat, zf, xf = 1, z0 = 0) => mesh(b, new T.LatheGeometry(prof.map(([y, r]) => new T.Vector2(r, y)), 40), mat, V(0, y0, z0), null, [xf * f, 1, zf * f]);
  oval('Pelvis', [[-0.1, 0.02], [-0.085, 0.085], [-0.03, 0.142], [0.04, 0.138], [0.075, 0.115], [0.08, 0]], pe.y, dark, 0.78);
  oval('Spine1', [[-0.1, 0.1], [-0.06, 0.115], [0, 0.115], [0.08, 0.12], [0.12, 0.1]], s1.y, joint, 0.74);
  oval('Spine', [[-0.16, 0.08], [-0.1, 0.118], [0, 0.118], [0.1, 0.115], [0.16, 0.06]], wa.y + 0.02, joint, 0.72);
  for (let i = 0; i < 3; i++) oval('Spine', [[0, 0.118], [0.008, 0.128], [0.018, 0.128], [0.026, 0.118]], wa.y - 0.04 + i * 0.042, dark, 0.76);
  for (let i = 0; i < 4; i++) oval('Spine1', [[0, 0.118], [0.008, 0.127], [0.018, 0.127], [0.026, 0.118]], s1.y - 0.08 + i * 0.04, dark, 0.76);
  const cy = (s2.y + nk.y) / 2 + 0.0;
  const chest = oval('Spine2', [[-0.235, 0.05], [-0.225, 0.118], [-0.16, 0.142], [-0.05, 0.18], [0.045, 0.196], [0.11, 0.176], [0.155, 0.11], [0.17, 0.045]], cy, shell, 0.74, 1.06);
  chest.castShadow = true;
  // chest light
  const front = 0.74 * 0.193 * f, coreG = kind === 'omega' ? new T.TorusGeometry(0.046, 0.011, 12, 40) : new T.CylinderGeometry(0.04, 0.04, 0.02, 32).rotateX(Math.PI / 2);
  mesh('Spine2', new T.CylinderGeometry(0.066, 0.075, 0.03, 36).rotateX(Math.PI / 2), dark, V(0, cy + 0.035, front - 0.005)); mesh('Spine2', coreG, glow, V(0, cy + 0.035, front + 0.012));
  if (kind === 'omega') { mesh('Spine2', new T.SphereGeometry(0.02, 16, 12), glow, V(0, cy + 0.035, front + 0.008)); for (const x of [-1, 1]) mesh('Spine2', new T.RoundedBoxGeometry(0.15, 0.1, 0.05, 3, 0.02), shell, V(x * 0.095, cy + 0.06, front - 0.018), new T.Quaternion().setFromEuler(new T.Euler(-0.12, x * 0.42, x * 0.1))); mesh('Pelvis', new T.RoundedBoxGeometry(0.2, 0.06, 0.05, 3, 0.02), joint, V(0, pe.y + 0.035, 0.115 * f)); }
  if (kind === 'cortex') for (const x of [-1, 1]) for (let j = 0; j < 3; j++) mesh('Spine2', new T.CapsuleGeometry(0.0045, 0.05, 4, 8), glow, V(x * (0.1 + j * 0.012), cy - 0.02 - j * 0.035, front - 0.022 - j * 0.004), new T.Quaternion().setFromEuler(new T.Euler(0, 0, x * -0.9)));
  mesh('Neck', new T.CylinderGeometry(0.042 * f, 0.055 * f, 0.13, 24), joint, V(0, nk.y + 0.03, nk.z));

  // heads
  const hy = hd.y + 0.085, hz = hd.z + 0.01;
  if (kind === 'pixel') {
    mesh('Head', new T.RoundedBoxGeometry(0.31, 0.25, 0.25, 6, 0.06), shell, V(0, hy + 0.01, hz));
    mesh('Head', new T.RoundedBoxGeometry(0.262, 0.19, 0.03, 5, 0.014), dark, V(0, hy + 0.012, hz + 0.118));
    const c = document.createElement('canvas'); c.width = 128; c.height = 88; const x = c.getContext('2d'); x.fillStyle = '#04201f'; x.fillRect(0, 0, 128, 88); x.fillStyle = '#7dfff2';
    const P = (a, b, w = 1, h = 1) => x.fillRect(a * 8, b * 8, w * 8 - 1, h * 8 - 1); P(3, 3); P(4, 2); P(5, 3); P(10, 3); P(11, 2); P(12, 3); P(5, 6); P(6, 7); P(7, 7); P(8, 7); P(9, 7); P(10, 6);
    x.fillStyle = 'rgba(0,0,0,.28)'; for (let y = 0; y < 88; y += 4) x.fillRect(0, y, 128, 1);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const face = new T.MeshStandardMaterial({ color: 0, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 2.4, roughness: 0.1 }); mats.push(face);
    mesh('Head', new T.PlaneGeometry(0.236, 0.162), face, V(0, hy + 0.012, hz + 0.1345));
    for (const s of [-1, 1]) { mesh('Head', new T.CylinderGeometry(0.045, 0.05, 0.035, 28).rotateZ(Math.PI / 2), joint, V(s * 0.166, hy + 0.01, hz)); mesh('Head', new T.CylinderGeometry(0.005, 0.005, 0.1, 10), dark, V(s * 0.08, hy + 0.18, hz)); mesh('Head', new T.SphereGeometry(0.018, 18, 14), glow, V(s * 0.08, hy + 0.235, hz)); }
  } else if (kind === 'cortex') {
    mesh('Head', new T.SphereGeometry(0.115, 36, 24, 0, 6.3, 1.35, 1.8), shell, V(0, hy + 0.035, hz), null, [0.88, 1.12, 1]);
    // brain under glass: a sphere with folded ridges and a midline cleft
    const g = new T.IcosahedronGeometry(0.094, 24), p = g.attributes.position, v = V(0, 0, 0);
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = v.clone().normalize(), a = n.x * 9 + Math.sin(n.y * 7 + n.z * 4) * 1.7, b = n.z * 10 + Math.sin(n.x * 8) * 1.9; const r = 1 + 0.085 * (1 - Math.abs(Math.sin(a + Math.sin(b) * 1.1))) - 0.16 * Math.exp(-(n.x * n.x) / 0.004); v.multiplyScalar(r); p.setXYZ(i, v.x * 0.92, v.y * 0.86, v.z * 1.08); } g.computeVertexNormals();
    const brain = new T.MeshPhysicalMaterial({ color: 0xd58cff, emissive: 0x7a22e0, emissiveIntensity: 1.1, roughness: 0.35, clearcoat: 1 }); mats.push(brain); mesh('Head', g, brain, V(0, hy + 0.055, hz));
    const glass = new T.MeshPhysicalMaterial({ color: 0xcdb8ff, roughness: 0.03, metalness: 0, transparent: true, opacity: 0.17, clearcoat: 1, envMapIntensity: 2 }); mats.push(glass);
    mesh('Head', new T.SphereGeometry(0.122, 40, 24, 0, 6.3, 0, 1.55), glass, V(0, hy + 0.045, hz), null, [0.9, 1.1, 1.05]); { const r = new T.TorusGeometry(0.119, 0.008, 12, 48).rotateX(Math.PI / 2); mesh('Head', r, joint, V(0, hy + 0.042, hz), null, [0.91, 1, 1.05]); }
    for (const s of [-1, 1]) mesh('Head', new T.CapsuleGeometry(0.011, 0.034, 6, 12).rotateZ(Math.PI / 2), glow, V(s * 0.038, hy - 0.006, hz + 0.098), new T.Quaternion().setFromEuler(new T.Euler(0, s * 0.35, s * 0.28)));
    mesh('Head', new T.RoundedBoxGeometry(0.07, 0.045, 0.05, 4, 0.018), joint, V(0, hy - 0.07, hz + 0.07));
  } else {
    mesh('Head', new T.SphereGeometry(0.122, 36, 24), shell, V(0, hy + 0.03, hz), null, [0.86, 1.08, 1]);
    mesh('Head', new T.RoundedBoxGeometry(0.12, 0.1, 0.1, 5, 0.03), dark, V(0, hy - 0.058, hz + 0.052));
    for (const s of [-1, 1]) {
      mesh('Head', new T.RoundedBoxGeometry(0.078, 0.02, 0.022, 3, 0.008), glow, V(s * 0.042, hy + 0.022, hz + 0.105), new T.Quaternion().setFromEuler(new T.Euler(0, s * 0.38, s * 0.34)));
      const c = new T.CatmullRomCurve3([V(s * 0.085, hy + 0.09, hz), V(s * 0.17, hy + 0.13, hz + 0.01), V(s * 0.2, hy + 0.22, hz + 0.045), V(s * 0.17, hy + 0.31, hz + 0.09)]), g = new T.TubeGeometry(c, 28, 0.03, 14), p = g.attributes.position;
      for (let i = 0; i < p.count; i++) { const u = Math.floor(i / 15) / 28, o = c.getPointAt(Math.min(1, u)), v = V(p.getX(i), p.getY(i), p.getZ(i)).sub(o).multiplyScalar(1 - u * 0.96).add(o); p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); mesh('Head', g, joint);
      mesh('Head', new T.SphereGeometry(0.06, 24, 16), dark, V(s * 0.092, hy - 0.03, hz + 0.035), null, [0.45, 1, 0.8]);
    }
    mesh('Head', new T.RoundedBoxGeometry(0.022, 0.17, 0.17, 3, 0.01), joint, V(0, hy + 0.1, hz + 0.0)); for (let i = -2; i <= 2; i++) mesh('Head', new T.RoundedBoxGeometry(0.008, 0.05, 0.01, 2, 0.003), glow, V(i * 0.02, hy - 0.058, hz + 0.104));
  }
  // one mesh per bone and material keeps the draw calls low
  for (const [b, mat, list] of bag.values()) {
    const geos = list.map((m) => { m.updateMatrix(); const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone(); g.applyMatrix4(m.matrix); for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); m.geometry.dispose(); return g; });
    const m = new T.Mesh(geos.length > 1 ? T.mergeGeometries(geos) : geos[0], mat); m.castShadow = !mat.transparent; m.receiveShadow = true; root.add(m); m.updateMatrixWorld(true); bone(b).attach(m);
  }
}
