// The radiograph: both bodies turn to film, with a skeleton inside that follows the same bones.
// Built from primitives; a sketch of healthy anatomy, nothing broken.
import * as T from '../../vendor/three.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), UP = V(0, 1, 0);
const film = (color, base, edge, power, skin) => {
  const m = new T.MeshBasicMaterial({ color, transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending, side: skin ? T.FrontSide : T.DoubleSide, fog: false });
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 xn,xv;').replace('#include <project_vertex>', `#include <project_vertex>\n vec3 on=normal;\n#ifdef USE_SKINNING\n mat4 sm=bindMatrixInverse*(skinWeight.x*boneMatX+skinWeight.y*boneMatY+skinWeight.z*boneMatZ+skinWeight.w*boneMatW)*bindMatrix;on=(sm*vec4(normal,0.)).xyz;\n#endif\n xn=normalize(normalMatrix*on);xv=normalize(-mvPosition.xyz);`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 xn,xv;').replace('#include <opaque_fragment>', `float f=1.-abs(dot(normalize(xn),normalize(xv)));outgoingLight=diffuseColor.rgb*(${base.toFixed(3)}+${edge.toFixed(3)}*pow(f,${power.toFixed(1)}));\n#include <opaque_fragment>`);
  }; return m;
};

export function makeXray(scene) {
  const flesh = film(0x2f7fd0, 0.028, 0.5, 2.6, true), bone = film(0xd8f0ff, 0.20, 0.95, 1.5, false), kit = new Map(); let shown = [], hid = [];
  // one long bone: a shaft that widens at both joints
  function long(a, b, r, off = V()) {
    const p = a.clone().add(off), q = b.clone().add(off), L = p.distanceTo(q), g = new T.LatheGeometry([[0, 0.2], [0.012, 1.25], [0.05, 1.5], [0.11, 1.05], [0.22, 0.62], [0.5, 0.52], [0.78, 0.62], [0.89, 1.1], [0.95, 1.55], [0.988, 1.25], [1, 0.2]].map(([t, w]) => new T.Vector2(w * r, t * L)), 14);
    return g.applyQuaternion(new T.Quaternion().setFromUnitVectors(UP, q.sub(p).normalize())).translate(p.x, p.y, p.z);
  }
  function build(f) {
    const J = (n) => f.bindAt(n), by = {}, put = (b, g) => { const x = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(x.attributes)) if (k !== 'position' && k !== 'normal') x.deleteAttribute(k); (by[b] ||= []).push(x); };
    if (f.cast.robot) return machine(f, J, put, by);
    const pel = J('Pelvis'), neck = J('Neck'), head = J('Head'), top = J('Spine2');
    // spine: a stack of vertebrae following the four spine joints
    const line = new T.CatmullRomCurve3([pel.clone().add(V(0, -0.02, -0.03)), J('Spine').add(V(0, 0, -0.045)), J('Spine1').add(V(0, 0, -0.05)), top.clone().add(V(0, 0, -0.055)), neck.clone().add(V(0, 0, -0.03)), head.clone().add(V(0, 0.01, -0.01))]);
    for (let i = 0; i < 22; i++) { const t = i / 21, p = line.getPoint(t), w = 0.027 - t * 0.011, b = p.y < J('Spine').y ? 'Pelvis' : p.y < J('Spine1').y ? 'Spine' : p.y < top.y ? 'Spine1' : p.y < neck.y ? 'Spine2' : 'Neck'; put(b, new T.CylinderGeometry(w, w, 0.017, 12).translate(p.x, p.y, p.z)); put(b, new T.SphereGeometry(w * 0.45, 8, 6).translate(p.x, p.y, p.z - w * 1.4)); }
    // ribs, sternum, collar bones
    const y1 = neck.y - 0.045, y0 = J('Spine1').y - 0.01, w = Math.abs(J('L_UpperArm').x) * 0.86;
    for (let i = 0; i < 10; i++) { const t = i / 9, y = y1 + (y0 - y1) * t, rx = w * (0.55 + 0.5 * Math.sin(0.55 + t * 1.7)), rz = 0.098 * (0.7 + 0.42 * Math.sin(0.5 + t * 1.8)), z = line.getPoint(0.72 - t * 0.38).z, drop = 0.045 + t * 0.05, end = i < 7 ? 0.93 : 0.8 - (i - 7) * 0.12; for (const s of [1, -1]) { const pts = []; for (let k = 0; k <= 12; k++) { const a = k / 12 * Math.PI * end; pts.push(V(s * Math.sin(a) * rx, y - drop * Math.sin(k / 12 * 1.9), z + rz - Math.cos(a) * rz)); } put(i < 6 ? 'Spine2' : 'Spine1', new T.TubeGeometry(new T.CatmullRomCurve3(pts), 22, 0.0068, 7)); } }
    put('Spine2', new T.BoxGeometry(0.03, 0.15, 0.012, 1, 4, 1).translate(0, y1 - 0.12, line.getPoint(0.6).z + 0.185));
    for (const s of ['L', 'R']) {
      const x = s === 'L' ? 1 : -1, sh = J(s + '_UpperArm'), el = J(s + '_Forearm'), wr = J(s + '_Hand'), hp = J(s + '_Thigh'), kn = J(s + '_Calf'), an = J(s + '_Foot'), to = J(s + '_Toe0');
      put(s + '_Clavicle', long(V(x * 0.02, y1, 0.05), sh.clone().add(V(-x * 0.01, 0.025, 0)), 0.0105)); put(s + '_Clavicle', new T.CircleGeometry(0.062, 3).scale(0.8, 1.25, 1).rotateZ(x * 0.35).translate(sh.x - x * 0.075, sh.y - 0.075, -0.085));
      put(s + '_UpperArm', long(sh, el, 0.0175)); put(s + '_UpperArm', new T.SphereGeometry(0.026, 14, 10).translate(sh.x - x * 0.006, sh.y, sh.z)); put(s + '_Forearm', long(el, wr, 0.0115, V(0, 0.011, 0.008))); put(s + '_Forearm', long(el, wr, 0.0105, V(0, -0.012, -0.008)));
      const h = wr.clone().sub(el).normalize(); for (let k = 0; k < 4; k++) { const o = V(0, 0.027 - k * 0.018, 0.016 - k * 0.011); let a = wr.clone().addScaledVector(h, 0.03).add(o); for (const L of [0.055, 0.032, 0.02]) { const b = a.clone().addScaledVector(h, L); put(s + '_Hand', long(a, b.clone(), 0.0052)); a = b.addScaledVector(h, 0.004); } }
      put(s + '_Thigh', long(hp.clone().add(V(x * 0.03, -0.03, 0)), kn, 0.0245)); put(s + '_Thigh', new T.SphereGeometry(0.026, 14, 10).translate(hp.x - x * 0.012, hp.y, hp.z)); put(s + '_Thigh', long(hp, hp.clone().add(V(x * 0.034, -0.035, 0)), 0.013)); put(s + '_Calf', new T.SphereGeometry(0.022, 12, 8).scale(1, 1.1, 0.6).translate(kn.x, kn.y + 0.005, kn.z + 0.045));
      put(s + '_Calf', long(kn, an, 0.0205, V(-x * 0.006, 0, 0.004))); put(s + '_Calf', long(kn.clone().add(V(0, -0.03, 0)), an, 0.0095, V(x * 0.032, 0, -0.012)));
      put(s + '_Foot', new T.SphereGeometry(0.03, 12, 8).scale(0.8, 0.8, 1.2).translate(an.x, 0.045, an.z - 0.035)); for (let k = 0; k < 5; k++) { const q = x * (k - 2) * 0.014; put(s + '_Foot', long(V(an.x + q * 0.6, 0.05, an.z + 0.03), V(to.x + q * 1.2, 0.024, to.z), 0.0062)); put(s + '_Toe0', long(V(to.x + q * 1.2, 0.022, to.z + 0.005), V(to.x + q * 1.4, 0.016, to.z + 0.055), 0.0055)); }
      put('Pelvis', new T.TorusGeometry(0.062, 0.017, 8, 22, 4.4).scale(0.85, 1.15, 0.7).rotateY(x * 0.75).rotateZ(x * 0.3).translate(hp.x * 0.72, hp.y + 0.065, pel.z - 0.005)); put('Pelvis', new T.TorusGeometry(0.03, 0.0095, 8, 18).scale(0.9, 1.1, 1).translate(hp.x * 0.42, hp.y - 0.035, pel.z + 0.03));
    }
    put('Pelvis', new T.ConeGeometry(0.036, 0.085, 5).rotateX(Math.PI).translate(0, pel.y + 0.005, -0.05));
    // skull
    const c = head.clone().add(V(0, 0.105, 0.022)), sk = (g) => put('Head', g);
    sk(new T.SphereGeometry(0.083, 28, 20).scale(0.88, 1, 1.12).translate(c.x, c.y, c.z)); for (const x of [1, -1]) { sk(new T.TorusGeometry(0.0195, 0.0052, 8, 20).scale(1.1, 0.95, 1).rotateY(x * 0.3).translate(x * 0.031, c.y - 0.022, c.z + 0.081)); sk(new T.TubeGeometry(new T.CatmullRomCurve3([V(x * 0.066, c.y - 0.04, c.z - 0.012), V(x * 0.06, c.y - 0.083, c.z + 0.004), V(x * 0.036, c.y - 0.106, c.z + 0.055), V(0, c.y - 0.112, c.z + 0.078)]), 18, 0.0085, 8)); sk(new T.TubeGeometry(new T.CatmullRomCurve3([V(x * 0.05, c.y - 0.036, c.z + 0.07), V(x * 0.069, c.y - 0.036, c.z + 0.035), V(x * 0.071, c.y - 0.03, c.z)]), 10, 0.0048, 6)); }
    sk(new T.ConeGeometry(0.0125, 0.03, 3, 1, true).translate(0, c.y - 0.047, c.z + 0.086)); for (const [y, n] of [[-0.071, 8], [-0.086, 8]]) for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) * 0.2; sk(new T.BoxGeometry(0.0065, 0.0115, 0.005).rotateY(a).translate(Math.sin(a) * 0.042, c.y + y, c.z + 0.042 + Math.cos(a) * 0.038)); }
    return hang(f, by);
  }
  function hang(f, by) {
    const out = []; for (const [b, l] of Object.entries(by)) { const m = new T.Mesh(T.mergeGeometries(l), bone); m.renderOrder = 7; m.frustumCulled = false; m.visible = false; f.attach(b, m); out.push(m); } return out;
  }
  // a bot under the same rays: rods, bearings, a board and a core
  function machine(f, J, put, by) {
    const rod = (b, a, c, r) => { const L = a.distanceTo(c), q = new T.Quaternion().setFromUnitVectors(UP, c.clone().sub(a).normalize()), m = a.clone().lerp(c, 0.5); put(b, new T.CylinderGeometry(r, r, L * 0.94, 12, 1, true).applyQuaternion(q).translate(m.x, m.y, m.z)); for (let i = 0; i < 9; i++) { const p = a.clone().lerp(c, 0.22 + i * 0.045); put(b, new T.TorusGeometry(r * 1.9, 0.0028, 6, 16).rotateX(Math.PI / 2).applyQuaternion(q).translate(p.x, p.y, p.z)); } };
    const bearing = (b, p, r) => { for (const [s, w] of [[1, 0.005], [0.62, 0.004]]) put(b, new T.TorusGeometry(r * s, w, 8, 24).rotateY(Math.PI / 2).translate(p.x, p.y, p.z)); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; put(b, new T.SphereGeometry(r * 0.15, 8, 6).translate(p.x, p.y + Math.cos(a) * r * 0.81, p.z + Math.sin(a) * r * 0.81)); } };
    const pel = J('Pelvis'), s1 = J('Spine1'), s2 = J('Spine2'), nk = J('Neck'), hd = J('Head');
    for (const s of ['L', 'R']) { const sh = J(s + '_UpperArm'), el = J(s + '_Forearm'), wr = J(s + '_Hand'), hp = J(s + '_Thigh'), kn = J(s + '_Calf'), an = J(s + '_Foot'); rod(s + '_UpperArm', sh, el, 0.012); rod(s + '_Forearm', el, wr, 0.011); rod(s + '_Thigh', hp, kn, 0.016); rod(s + '_Calf', kn, an, 0.014); bearing(s + '_UpperArm', sh, 0.042); bearing(s + '_Forearm', el, 0.03); bearing(s + '_Thigh', hp, 0.055); bearing(s + '_Calf', kn, 0.042); bearing(s + '_Foot', an, 0.03); put(s + '_Hand', new T.BoxGeometry(0.05, 0.05, 0.05, 2, 2, 2).translate(wr.x + (s === 'L' ? 0.07 : -0.07), wr.y, wr.z)); }
    for (let i = 0; i < 13; i++) { const t = i / 12, y = pel.y + (s2.y - pel.y) * t; put(t < 0.4 ? 'Pelvis' : t < 0.75 ? 'Spine' : 'Spine1', new T.CylinderGeometry(0.034, 0.034, 0.009, 18).translate(0, y, -0.02)); } rod('Neck', nk, hd, 0.014);
    const c = s2.clone().lerp(nk, 0.35).add(V(0, 0, 0.02)); put('Spine2', new T.SphereGeometry(0.045, 24, 16).translate(c.x, c.y, c.z)); for (const [r, a] of [[0.075, 0], [0.09, 1.05], [0.09, -1.05]]) put('Spine2', new T.TorusGeometry(r, 0.0045, 8, 36).rotateX(a).translate(c.x, c.y, c.z)); for (const x of [-1, 1]) for (let i = 0; i < 4; i++) put('Spine2', new T.BoxGeometry(0.05, 0.012, 0.09).translate(x * 0.11, c.y + 0.05 - i * 0.032, c.z - 0.02));
    const h = hd.clone().add(V(0, 0.1, 0.02)); put('Head', new T.BoxGeometry(0.12, 0.09, 0.006).translate(h.x, h.y, h.z - 0.03)); put('Head', new T.BoxGeometry(0.045, 0.045, 0.012).translate(h.x, h.y, h.z - 0.02)); for (let i = 0; i < 7; i++) for (const y of [-1, 1]) put('Head', new T.BoxGeometry(0.004, 0.02, 0.004).translate(h.x - 0.02 + i * 0.0066, h.y + y * 0.034, h.z - 0.018)); for (const x of [-1, 1]) put('Head', new T.TorusGeometry(0.02, 0.005, 8, 20).translate(h.x + x * 0.038, h.y + 0.005, h.z + 0.06));
    return hang(f, by);
  }
  let k = 0;
  return {
    show(...fs) {
      this.hide(); k = 0; shown = fs;
      for (const f of fs) {
        if (!kit.has(f)) kit.set(f, build(f)); const bones = kit.get(f);
        f.root.traverse((o) => { if (!o.isMesh || bones.includes(o)) return; hid.push([o, o.material, o.renderOrder]); o.material = flesh; o.renderOrder = 6; });
        for (const m of bones) m.visible = true;
      }
    },
    tick(dt) { if (shown.length) { k = Math.min(1, k + dt * 9); } },
    hide() { for (const [o, m, r] of hid) { o.material = m; o.renderOrder = r; } hid = []; for (const f of shown) for (const m of kit.get(f) || []) m.visible = false; shown = []; },
    dispose() { this.hide(); for (const l of kit.values()) for (const m of l) { m.geometry.dispose(); m.removeFromParent(); } flesh.dispose(); bone.dispose(); },
  };
}
