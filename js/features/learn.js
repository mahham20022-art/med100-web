// Does a Mortal Rounds question stay learned? One question per bot fight is one the player first
// met at least a week ago, at the same level. We compare the first answer with the later one.
// What leaves the device is counts only: right or wrong, difficulty, level, how long the gap was.
// Never which question, never who. Totals: med100.thetract.org/med-api/stats (key "learning").
import { snapshot, write, report } from '../core/store.js';

const LS = 'med100_learn', OUT = 'med100_learn_out', GAP = 7, CAP = 300;
const today = () => Math.floor(Date.now() / 864e5);
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch { return d; } };
const keep = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } };
// qid → [day first met, right then (1/0), level, done]; done: 1 asked again, 2 met again too early
function records() {
  const a = read(LS, {}), r = ((snapshot().profile || {}).learn) || {}, o = { ...r };
  for (const [k, v] of Object.entries(a)) { const w = o[k]; o[k] = !w || v[0] < w[0] ? [v[0], v[1], v[2], Math.max(v[3], w ? w[3] : 0)] : [w[0], w[1], w[2], Math.max(v[3], w[3])]; }
  return o;
}
function saveRecords(o) {
  const kept = Object.fromEntries(Object.entries(o).sort((a, b) => b[1][0] - a[1][0]).slice(0, CAP));
  keep(LS, kept); try { write([{ op: 'set', coll: 'profile', id: 'me', body: { learn: kept }, merge: true }]); } catch { /* offline: kept locally */ }
}
/** Swap one of the drawn questions for one due to be asked again (bot fights only). */
export function withRetest(qs, pool, lv, key) {
  const o = records(), t = today(), have = new Set(qs.map(key));
  const due = pool.filter((q) => { const r = o[key(q)]; return r && !r[3] && r[2] === lv && t - r[0] >= GAP && !have.has(key(q)); });
  if (!due.length) return qs;
  const out = [...qs]; out[Math.floor(Math.random() * out.length)] = due[Math.floor(Math.random() * due.length)]; return out;
}
/** For the note under an answer: { days, right } if this question is a planned repeat. */
export function metBefore(qid) { const r = records()[qid], d = r ? today() - r[0] : 0; return r && !r[3] && d >= GAP ? { days: d, right: !!r[1] } : null; }
/** After a fight. seenBefore: questions met before this fight, whether or not we have a record. */
export function logFight(items, lv, seenBefore) {
  const o = records(), t = today(), ev = [], old = Object.values(o).some((r) => t - r[0] >= GAP) ? 1 : 0;
  for (const { qid, d, c } of items) {
    const r = o[qid];
    if (r) { if (r[3]) continue; if (t - r[0] >= GAP && r[2] === lv) { ev.push({ k: 'again', d, lv, g: t - r[0], f: r[1], c }); r[3] = 1; } else r[3] = 2; } // too soon or another level: not a fair repeat
    else if (!seenBefore.has(qid)) { o[qid] = [t, c, lv, 0]; ev.push({ k: 'first', d, lv, e: old, c }); }
  }
  saveRecords(o);
  keep(OUT, [...read(OUT, []), ...ev].slice(-200)); send();
}
let busy = false;
export async function send() {
  const ev = read(OUT, []); if (busy || !ev.length) return; busy = true;
  try { const n = Math.min(ev.length, 50); await report('/learn', { ev: ev.slice(0, n) }); keep(OUT, read(OUT, []).slice(n)); } catch { /* sent with the next fight */ }
  busy = false;
}
