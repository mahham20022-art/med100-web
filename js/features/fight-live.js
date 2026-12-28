// Live play for Medical Fight, without Firebase. One WebSocket to The Tract's edge server
// (Durable Object "FightHub", source in thetract repo _src/fight/hub.js), deployed from GitHub.
// Same API the fight screen used with Firestore: rooms, who's online, invites, recorded runs.
// Players are anonymous browser ids (or the signed-in uid); only nickname + flag are shared.

const HOST = (typeof window !== 'undefined' && window.MED100_FIGHT_HOST) || 'https://med100.thetract.org'; // override only for local tests
const WS_URL = HOST.replace(/^http/, 'ws') + '/fight-api/ws';
const PID_KEY = 'med100_fight_pid';

export function playerId(user) {
  if (user && user.uid) return user.uid;
  let id = '';
  try { id = localStorage.getItem(PID_KEY) || ''; } catch { /* private mode */ }
  if (id.length < 8) {
    id = 'p_' + Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => b.toString(16).padStart(2, '0')).join('');
    try { localStorage.setItem(PID_KEY, id); } catch { /* private mode */ }
  }
  return id;
}

let ws = null, ready = null, hello = null, retry = 0, retryTimer = null;
const reqs = new Map(), roomSubs = new Map(), onlineSubs = new Set(), inviteSubs = new Set();
let lastOnline = null, lastInvites = [];
const wanted = () => hello || roomSubs.size || onlineSubs.size || inviteSubs.size;

function connect() {
  if (ws && ws.readyState <= 1) return ready;
  ready = new Promise((ok, bad) => {
    let opened = false;
    let sock; try { sock = ws = new WebSocket(WS_URL); } catch (e) { bad(e); return; }
    // Phones can leave a socket hanging: give up on one that has not opened in 8 s.
    const slow = setTimeout(() => { if (!opened) { try { sock.close(); } catch { /* closed */ } } }, 8000);
    sock.onopen = () => {
      if (ws !== sock) { sock.close(); return; }
      clearTimeout(slow); opened = true; retry = 0;
      if (hello) ws.send(JSON.stringify(hello));
      for (const code of roomSubs.keys()) ws.send(JSON.stringify({ t: 'watch', code }));
      ok();
    };
    sock.onmessage = (ev) => {
      if (ws !== sock) return;
      let m; try { m = JSON.parse(ev.data); } catch { return; }
      if ((m.t === 'ok' || m.t === 'err') && reqs.has(m.req)) {
        const p = reqs.get(m.req); reqs.delete(m.req);
        m.t === 'ok' ? p.ok(m.data) : p.bad(new Error(m.error || 'server error'));
      } else if (m.t === 'room') { const subs = roomSubs.get(m.code); if (subs) subs.forEach((cb) => cb(m.room)); }
      else if (m.t === 'online') { lastOnline = m.list || []; onlineSubs.forEach((cb) => cb(lastOnline)); }
      else if (m.t === 'invites') { lastInvites = m.list || []; inviteSubs.forEach((cb) => cb(lastInvites)); }
    };
    sock.onerror = () => { if (!opened) bad(new Error('Live play server unreachable')); };
    sock.onclose = () => {
      clearTimeout(slow);
      if (!opened) bad(new Error('Live play server unreachable'));
      if (ws !== sock) return; // already replaced by a newer connection
      for (const [, p] of reqs) p.bad(new Error('connection closed'));
      reqs.clear();
      ws = null;
      if (wanted() && !retryTimer) retryTimer = setTimeout(() => { retryTimer = null; connect().catch(() => {}); }, Math.min(15000, 1000 * 2 ** retry++));
    };
  });
  return ready;
}

// Drop the current connection and open a new one now (after the phone was locked or the network
// changed the old one can look open but be dead). Identity and rooms are sent again on opening.
export function reconnect() {
  const old = ws; ws = null; retry = 0;
  if (retryTimer) { clearTimeout(retryTimer); retryTimer = null; }
  for (const [, p] of reqs) p.bad(new Error('connection replaced'));
  reqs.clear();
  if (old) { try { old.close(); } catch { /* closed */ } }
  return wanted() ? connect() : Promise.resolve();
}

async function call(msg) {
  await connect();
  const req = Math.random().toString(36).slice(2, 10);
  return new Promise((ok, bad) => {
    reqs.set(req, { ok, bad });
    ws.send(JSON.stringify({ ...msg, req }));
    setTimeout(() => { if (reqs.delete(req)) bad(new Error('timeout')); }, 8000);
  });
}

// ---- rooms ----
export function createRoom(user, me, qids, to = null, lvl = 0) { return call({ t: 'create', qids, to, lvl }); }
export function peekRoom(code) { return call({ t: 'peek', code }); }
export function joinRoom(code) { return call({ t: 'join', code }); }
export function startRoom(code) { return call({ t: 'start', code }); }
// An answer is sent again until the server confirms it (up to 90 s); the server keeps the first.
export async function sendAnswer(code, role, i, a) {
  const until = Date.now() + 90000;
  for (let n = 0; ; n++) {
    try { return await answerOnce(code, role, i, a); }
    catch (e) {
      if (Date.now() > until || !hello) throw e;
      if (/timeout/.test(e.message)) reconnect().catch(() => {});
      else if (/not yours/.test(e.message) && ws && ws.readyState === 1) ws.send(JSON.stringify(hello));
      await new Promise((ok) => setTimeout(ok, Math.min(4000, 500 * 2 ** n)));
    }
  }
}
function answerOnce(code, role, i, a) { return call({ t: 'answer', code, role, i, a: { c: !!a.c, t: Math.round(a.t), h: String(a.h || '').slice(0, 16) } }); }
export function cancelRoom(code) { return call({ t: 'cancel', code }); }
export function declineRoom(code) { return call({ t: 'decline', code }); }
export function watchRoom(code, cb, onErr) {
  if (!roomSubs.has(code)) roomSubs.set(code, new Set());
  roomSubs.get(code).add(cb);
  connect().then(() => ws && ws.send(JSON.stringify({ t: 'watch', code }))).catch((e) => onErr && onErr(e));
  return () => {
    const s = roomSubs.get(code); if (!s) return;
    s.delete(cb);
    if (!s.size) { roomSubs.delete(code); if (ws && ws.readyState === 1) ws.send(JSON.stringify({ t: 'unwatch', code })); }
    idleClose();
  };
}

// ---- who's online + invites (pushed by the server; the 20 s heartbeat just refreshes "busy") ----
export async function heartbeat(user, me, rank, busy = false) {
  hello = { t: 'hello', pid: playerId(user), nick: me.nick, country: me.country, rank, busy, st: me.st || null, f: me.f || '' };
  await connect();
  ws.send(JSON.stringify(hello));
}
export async function goOffline() {
  hello = null;
  if (ws && ws.readyState === 1) ws.send(JSON.stringify({ t: 'bye' }));
  idleClose();
}
export function watchOnline(myUid, cb) {
  const f = (list) => cb(list.filter((p) => p.uid !== myUid));
  onlineSubs.add(f);
  if (lastOnline) f(lastOnline);
  return () => { onlineSubs.delete(f); idleClose(); };
}
export function watchInvites(myUid, cb) {
  inviteSubs.add(cb);
  if (lastInvites.length) cb(lastInvites);
  return () => { inviteSubs.delete(cb); idleClose(); };
}
function idleClose() { if (!wanted() && ws) { try { ws.close(); } catch { /* closed */ } ws = null; lastOnline = null; lastInvites = []; } }

// ---- recorded runs (HTTP) ----
export async function fetchRunsLive(tier) {
  const r = await fetch(`${HOST}/fight-api/runs?tier=${tier}`, { cache: 'no-store' });
  if (!r.ok) throw new Error('runs ' + r.status);
  return r.json();
}
export async function saveRunLive(run) {
  const r = await fetch(`${HOST}/fight-api/runs`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(run) });
  if (!r.ok) throw new Error('save ' + r.status);
  return true;
}

// Leaderboard: best score this week (or all time), live wins, countries. Scores are judged on the server.
export async function fetchBoard(period, me) {
  const r = await fetch(`${HOST}/fight-api/board?period=${period === 'all' ? 'all' : 'week'}&me=${encodeURIComponent(me || '')}`, { cache: 'no-store' });
  if (!r.ok) throw new Error('board ' + r.status);
  return r.json();
}

// Daily Round: today's five question ids, the day's board, and one judged try.
export async function fetchDaily(me) {
  const r = await fetch(`${HOST}/fight-api/daily?me=${encodeURIComponent(me || '')}`, { cache: 'no-store' });
  if (!r.ok) throw new Error('daily ' + r.status);
  return r.json();
}
export async function postDaily(body) {
  const r = await fetch(`${HOST}/fight-api/daily`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), cache: 'no-store' });
  if (!r.ok) throw new Error('daily ' + r.status);
  return r.json();
}
