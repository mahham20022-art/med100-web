// Med100 moved from mahham20022-art.github.io/med100-web to
// med100.thetract.org. Browser storage belongs to one address, so on the
// old address we read any earlier progress (old Firebase session, via the
// one-time legacy module) and carry it in the URL fragment (never sent to
// a server); the new address picks it up into the visitor's account.
import { importUserData } from './sync.js';
import { hasLegacySession, exportLegacy } from './legacy.js';

export const NEW_ORIGIN = 'https://med100.thetract.org';
export const ON_OLD_HOST = /\.github\.io$/.test(location.hostname);
const KEY = 'med100_move';
const MAX = 400000;

const b64url = (s) => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64url = (s) => decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/'))));

function notice() {
  const el = document.createElement('div');
  el.setAttribute('role', 'status');
  el.style.cssText = 'position:fixed;inset:0;z-index:9999;display:grid;place-items:center;background:#FAF6EF;color:#161A22;font:500 16px/1.5 Inter,system-ui,sans-serif;text-align:center;padding:24px';
  el.innerHTML = '<div><div style="font:700 22px Inter,system-ui,sans-serif;margin-bottom:6px">Med100 has a new home</div>Moving you to <b>med100.thetract.org</b> with your progress…</div>';
  document.body.appendChild(el);
}

// Old host: never returns if it redirects.
export async function moveFromOldHost() {
  const go = (frag) => location.replace(NEW_ORIGIN + '/' + (frag || location.hash || ''));
  notice();
  let data = null;
  try { if (await hasLegacySession()) { const r = await exportLegacy(); data = r && r.data; } } catch (e) { console.warn('export failed', e); }
  const has = data && ((data.progress.completedDays || []).length || data.notes.length || data.quizAttempts.length || data.teachingSessions.length || data.flashcardSchedule.length);
  if (!has) return go();
  const enc = b64url(JSON.stringify(data));
  return go(enc.length < MAX ? '#move=' + enc : '');
}

// New host: call before the router starts. Returns true when a move is pending.
export function takeIncomingMove() {
  if (location.hash.startsWith('#move=')) {
    try { sessionStorage.setItem(KEY, location.hash.slice(6)); } catch { /* private mode */ }
    history.replaceState(null, '', location.pathname + location.search + '#/dashboard');
  }
  try { return !!sessionStorage.getItem(KEY); } catch { return false; }
}

export async function finishIncomingMove(uid) {
  let raw = null;
  try { raw = sessionStorage.getItem(KEY); sessionStorage.removeItem(KEY); } catch { return null; }
  if (!raw) return null;
  try { return await importUserData(uid, JSON.parse(unb64url(raw))); } catch (e) { console.warn('move import failed', e); return { ok: 0, failed: 1 }; }
}
