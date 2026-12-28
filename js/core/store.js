// Med100 accounts without Firebase. Each person has a private 128-bit key, made in the browser.
// Progress lives in this browser first (works offline) and syncs to The Tract's server
// (thetract repo, _src/med100/store.js: one Durable Object per key, addressed by its hash).
// To continue on another device, open your key link once. Lose the key and the progress is
// unreachable, so the app asks people to save it.

const KEY = 'med100_key', UID = 'med100_uid', DATA = 'med100_data', QUEUE = 'med100_queue', SAVED = 'med100_key_saved';
const API = (typeof window !== 'undefined' && window.MED100_API) || (location.hostname === 'med100.thetract.org' ? '' : 'https://med100.thetract.org');
const COLLS = ['notes', 'flashcardSchedule', 'quizAttempts', 'teachingSessions'];

const ls = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch { /* private mode or full */ } },
  del(k) { try { localStorage.removeItem(k); } catch { /* private mode */ } },
};
const empty = () => ({ progress: {}, profile: {}, notes: [], flashcardSchedule: [], quizAttempts: [], teachingSessions: [] });
let data = empty(), queue = [], subs = new Set(), flushTimer = null, flushing = false, pulled = false;

// ---- identity ----------------------------------------------------------------
export const isKey = (k) => typeof k === 'string' && /^[a-f0-9]{32}$/.test(k);
export function getKey() { const k = ls.get(KEY); return isKey(k) ? k : null; }
export function keyLink(k = getKey()) { return k ? `https://med100.thetract.org/#key=${k}` : ''; }
export function keySaved() { return ls.get(SAVED) === '1'; }
export function markKeySaved() { ls.set(SAVED, '1'); emit(); }
async function uidFor(k) {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('uid:' + k));
  return 'u_' + [...new Uint8Array(d)].slice(0, 10).map((b) => b.toString(16).padStart(2, '0')).join('');
}
export function currentUser() {
  const k = getKey(), uid = ls.get(UID);
  if (!k || !uid) return null;
  return { uid, isAnonymous: false, email: null, displayName: (data.profile && data.profile.displayName) || '' };
}
export async function createAccount() {
  const k = [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, '0')).join('');
  return useKey(k, { fresh: true });
}
// Switch this browser to a key (new or restored). Local data of a previous key is kept aside.
export async function useKey(k, { fresh = false } = {}) {
  if (!isKey(k)) throw new Error('That is not a Med100 key.');
  const prev = getKey();
  if (prev && prev !== k) { ls.set('med100_prev_' + prev.slice(0, 6), JSON.stringify({ key: prev, data, queue })); }
  ls.set(KEY, k); ls.set(UID, await uidFor(k));
  if (prev !== k) { data = empty(); queue = []; pulled = false; save(); }
  if (fresh) ls.del(SAVED); else ls.set(SAVED, '1');
  return currentUser();
}
export function forgetKey() { [KEY, UID, DATA, QUEUE, SAVED, 'med100_email'].forEach(ls.del); data = empty(); queue = []; pulled = false; }
// "#key=…" links restore an account on a new device.
export function takeKeyFromLink() {
  const m = /[#&]key=([a-f0-9]{32})/.exec(location.hash);
  if (!m) return null;
  history.replaceState(null, '', location.pathname + location.search + '#/dashboard');
  return m[1];
}

// ---- local cache + subscribers -------------------------------------------------
function save() { ls.set(DATA, JSON.stringify(data)); ls.set(QUEUE, JSON.stringify(queue)); }
function load() {
  try { data = { ...empty(), ...JSON.parse(ls.get(DATA) || '{}') }; } catch { data = empty(); }
  try { queue = JSON.parse(ls.get(QUEUE) || '[]'); if (!Array.isArray(queue)) queue = []; } catch { queue = []; }
}
function emit() { for (const fn of subs) { try { fn(data); } catch (e) { console.error('[store] subscriber failed', e); } } }
export function onData(fn) { subs.add(fn); fn(data); return () => subs.delete(fn); }
export function snapshot() { return data; }

function applyLocal(op) {
  if (op.coll === 'progress' || op.coll === 'profile') {
    const doc = data[op.coll] || {};
    if (op.op === 'set') data[op.coll] = op.merge ? { ...doc, ...op.body } : { ...op.body };
    else if (op.op === 'union') { const cur = Array.isArray(doc[op.field]) ? doc[op.field] : []; data[op.coll] = { ...doc, [op.field]: [...cur, ...op.values.filter((v) => !cur.includes(v))] }; }
    return;
  }
  const list = data[op.coll] || (data[op.coll] = []);
  const i = list.findIndex((d) => d.id === op.id);
  if (op.op === 'del') { if (i >= 0) list.splice(i, 1); return; }
  if (op.op === 'set') {
    const doc = { id: op.id, ...(op.merge && i >= 0 ? list[i] : {}), ...op.body };
    if (i >= 0) list[i] = doc; else list.push(doc);
  }
}
export function write(ops) {
  for (const op of ops) { applyLocal(op); queue.push(op); }
  save(); emit(); scheduleFlush();
}
export const newId = (p = 'd') => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

// ---- server sync ---------------------------------------------------------------
async function api(path, opts = {}) {
  const k = getKey(); if (!k) throw new Error('no key');
  const r = await fetch(API + '/med-api' + path, { ...opts, headers: { 'content-type': 'application/json', 'x-med-key': k, ...(opts.headers || {}) }, cache: 'no-store' });
  if (!r.ok) throw new Error('server ' + r.status);
  return r.json();
}
/** Send anonymous counts (see features/learn.js). */
export const report = (path, body) => api(path, { method: 'POST', body: JSON.stringify(body) });
function scheduleFlush(ms = 1200) { clearTimeout(flushTimer); flushTimer = setTimeout(flush, ms); }
export async function flush() {
  if (flushing || !queue.length || !getKey()) return;
  flushing = true;
  const batch = queue.slice(0, 500);
  try {
    await api('/ops', { method: 'POST', body: JSON.stringify({ ops: batch }) });
    queue.splice(0, batch.length); save();
    if (queue.length) scheduleFlush(50);
  } catch (e) { console.warn('[store] sync later:', e.message); scheduleFlush(20000); }
  finally { flushing = false; }
}
// Start: show the local copy at once, then take the server copy and replay unsent changes on top.
export async function startStore() {
  load(); emit();
  if (!getKey()) return;
  try {
    const remote = await api('/data');
    data = { ...empty(), ...remote };
    for (const op of queue) applyLocal(op);
    pulled = true; save(); emit();
  } catch (e) { console.warn('[store] working offline:', e.message); }
  flush();
}
export const isSynced = () => pulled && !queue.length;

// Change this account's key (if the old link may have been seen by someone else): every
// document is copied to a new key on the server, the email sign-in (if any) is pointed at the
// new key, and only then is the old key's copy wiped. The old link stops working.
export async function rotateKey(rekeyEmail) {
  const old = getKey(); if (!old) throw new Error('No account on this device yet.');
  await flush(); if (queue.length) throw new Error('Still saving your progress. Try again in a moment.');
  const remote = await api('/data');
  const ops = [];
  if (remote.progress && Object.keys(remote.progress).length) ops.push({ op: 'set', coll: 'progress', id: 'state', body: remote.progress });
  if (remote.profile && Object.keys(remote.profile).length) ops.push({ op: 'set', coll: 'profile', id: 'me', body: remote.profile });
  for (const c of ['notes', 'flashcardSchedule', 'quizAttempts', 'teachingSessions']) for (const { id, ...body } of remote[c] || []) ops.push({ op: 'set', coll: c, id, body });
  const k = [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, '0')).join('');
  for (let n = 0; n < ops.length; n += 300) {
    const r = await fetch(API + '/med-api/ops', { method: 'POST', headers: { 'content-type': 'application/json', 'x-med-key': k }, body: JSON.stringify({ ops: ops.slice(n, n + 300) }), cache: 'no-store' });
    if (!r.ok) throw new Error('Could not copy your progress (' + r.status + '). Nothing was changed.');
  }
  if (rekeyEmail) await rekeyEmail(k);
  await api('/wipe', { method: 'POST', body: '{}' });
  ls.set(KEY, k); ls.set(UID, await uidFor(k)); ls.del(SAVED);
  data = { ...empty(), ...remote }; save(); emit();
  return currentUser();
}
if (typeof window !== 'undefined') {
  window.addEventListener('online', () => flush());
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flush(); });
}
export { COLLS };
