// Live rooms for Medical Fight: two players, same five questions, at the same time.
// A room is one Firestore doc, fightRooms/{CODE}; each side writes its own answers
// (ah = host, ag = guest) and both listen with onSnapshot. Needs the fightRooms
// rule in docs/FIGHT_RULES.md. No server code.
import { getDb, getSdk } from '../core/firebase.js';

const ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const ref = (code) => { const s = getSdk().store; return s.doc(getDb(), 'fightRooms', code); };

export async function createRoom(user, me, qids, to = null, lvl = 0) {
  const s = getSdk().store;
  for (let tries = 0; tries < 5; tries++) {
    const code = Array.from({ length: 4 }, () => ABC[Math.floor(Math.random() * ABC.length)]).join('');
    const r = ref(code);
    const snap = await s.getDoc(r);
    if (snap.exists()) continue;
    await s.setDoc(r, { host: { uid: user.uid, nick: me.nick, country: me.country }, guest: null, to, qids, lvl, state: 'wait', ah: {}, ag: {}, createdAt: s.serverTimestamp() });
    return code;
  }
  throw new Error('no free room code');
}

export async function peekRoom(code) {
  const snap = await getSdk().store.getDoc(ref(code));
  return snap.exists() ? snap.data() : null;
}

export async function joinRoom(code, user, me) {
  await getSdk().store.updateDoc(ref(code), { guest: { uid: user.uid, nick: me.nick, country: me.country } });
}

export async function startRoom(code) {
  await getSdk().store.updateDoc(ref(code), { state: 'go' });
}

export async function sendAnswer(code, role, i, a) {
  await getSdk().store.updateDoc(ref(code), { [`${role}.${i}`]: { c: !!a.c, t: Math.round(a.t) } });
}

export function watchRoom(code, cb, onErr) {
  return getSdk().store.onSnapshot(ref(code), (snap) => cb(snap.exists() ? snap.data() : null), onErr);
}

// ---- who's online: fightLobby/{uid}, refreshed every 20 s while the fight screen is open ----
const ONLINE_MS = 60000;
export async function heartbeat(user, me, rank, busy = false) {
  const s = getSdk().store;
  await s.setDoc(s.doc(getDb(), 'fightLobby', user.uid), { nick: me.nick, country: me.country, rank, busy, seen: s.serverTimestamp() });
}
export async function goOffline(user) {
  const s = getSdk().store;
  await s.deleteDoc(s.doc(getDb(), 'fightLobby', user.uid));
}
export function watchOnline(myUid, cb, onErr) {
  const s = getSdk().store;
  const since = s.Timestamp.fromMillis(Date.now() - ONLINE_MS);
  const q = s.query(s.collection(getDb(), 'fightLobby'), s.where('seen', '>', since), s.limit(40));
  return s.onSnapshot(q, (snap) => {
    const now = Date.now();
    cb(snap.docs.filter((d) => d.id !== myUid).map((d) => ({ uid: d.id, ...d.data() }))
      .filter((p) => p.seen && typeof p.seen.toMillis === 'function' && now - p.seen.toMillis() < ONLINE_MS));
  }, onErr);
}
// ---- invites: a room created with `to`, waiting for that player to accept ----
export function watchInvites(myUid, cb, onErr) {
  const s = getSdk().store;
  const q = s.query(s.collection(getDb(), 'fightRooms'), s.where('to', '==', myUid), s.limit(10));
  return s.onSnapshot(q, (snap) => {
    const now = Date.now();
    cb(snap.docs.map((d) => ({ code: d.id, ...d.data() }))
      .filter((r) => r.state === 'wait' && !r.guest && r.createdAt && typeof r.createdAt.toMillis === 'function' && now - r.createdAt.toMillis() < 120000));
  }, onErr);
}
export async function declineRoom(code) {
  await getSdk().store.updateDoc(ref(code), { state: 'declined' });
}
