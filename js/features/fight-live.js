// Live rooms for Medical Fight: two players, same five questions, at the same time.
// A room is one Firestore doc, fightRooms/{CODE}; each side writes its own answers
// (ah = host, ag = guest) and both listen with onSnapshot. Needs the fightRooms
// rule in docs/FIGHT_RULES.md. No server code.
import { getDb, getSdk } from '../core/firebase.js';

const ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const ref = (code) => { const s = getSdk().store; return s.doc(getDb(), 'fightRooms', code); };

export async function createRoom(user, me, qids) {
  const s = getSdk().store;
  for (let tries = 0; tries < 5; tries++) {
    const code = Array.from({ length: 4 }, () => ABC[Math.floor(Math.random() * ABC.length)]).join('');
    const r = ref(code);
    const snap = await s.getDoc(r);
    if (snap.exists()) continue;
    await s.setDoc(r, { host: { uid: user.uid, nick: me.nick, country: me.country }, guest: null, qids, state: 'wait', ah: {}, ag: {}, createdAt: s.serverTimestamp() });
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
