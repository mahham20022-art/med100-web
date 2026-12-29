import { track } from '../core/track.js';
// Puts the 3D arena into the cabinet on screen, or says it cannot (then stage.js shows the pixel art).
let failed = false, plain = false, arena = null, loading = null, job = 0, ok = null, sound = null;
export function can3d() {
  if (failed) return false;
  if (ok === null) { try { const c = document.createElement('canvas'), g = c.getContext('webgl2'); ok = !!g; const x = g && g.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } catch { ok = false; } }
  return ok;
}
const calm = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
function get(onFail) {
  if (arena) return Promise.resolve(arena);
  if (!loading) loading = (async () => {
    const m = await import('./arena/engine.js'), weak = (navigator.deviceMemory && navigator.deviceMemory < 4) || (navigator.hardwareConcurrency || 8) < 5;
    const a = await m.createArena({ quality: plain ? 0 : weak ? 1 : 2, calm: calm(), onPace: (n) => track('fight/fps-' + (n >= 52 ? '60' : n >= 38 ? '45' : n >= 25 ? '30' : 'under-25')), onLost: () => { drop(); failed = true; onFail && onFail(); } });
    a.setSound((p, kind) => sound && sound(p, kind)); arena = a; loading = null; return a;
  })().catch((e) => { loading = null; failed = true; console.warn('[arena] 3D not available', e && e.message); throw e; });
  return loading;
}
/** view: { me, foe, stage, key, scene, a, b, win }. Safe to call on every redraw. */
export async function mount(cb, view, onFail) {
  if (!cb || !view || !can3d()) return;
  const n = ++job, on = (a) => { const slot = cb.querySelector('.cb-3d'); if (slot && a.canvas.parentNode !== slot) slot.append(a.canvas); a.resize(cb.clientWidth, cb.clientHeight); a.kick(); };
  if (arena && arena.holds(view)) { on(arena); cb.classList.add('on3d'); arena.show(view); return; }
  try {
    const a = await get(onFail); if (n !== job) return;
    await a.setFighters(view.me || 'red', view.foe); if (n !== job) return;
    a.setStage(view.stage); on(a); a.show(view); a.first((lit) => {
      if (lit) { cb.classList.add('on3d'); return; }
      drop(); if (plain) { failed = true; if (onFail) onFail(); } else { plain = true; mount(cb, view, onFail); } // once more, without the extras
    });
  } catch (e) { console.warn('[arena]', e && e.message); if (n === job) { failed = true; drop(); onFail && onFail(); } }
}
export const onHit = (f) => { sound = f; };
export const snap = (w, h) => (arena && arena.ready() ? arena.snap(w, h) : null);
export function drop() { job++; const a = arena; arena = null; if (a) a.dispose(); }
