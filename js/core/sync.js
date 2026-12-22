// Data layer for Med100's features, on top of core/store.js (local-first, synced to
// The Tract's server). Same function names and shapes the features used with Firestore,
// so feature code did not change; the `uid` argument is kept for that reason and ignored.
import { write, onData, newId, snapshot } from './store.js';
import { recordActivity } from './activity.js';

export function toMillis(value) {
  if (value == null) return null;
  if (typeof value === 'number') return value;
  if (typeof value.toMillis === 'function') return value.toMillis();
  return null;
}
const byDesc = (field) => (a, b) => (toMillis(b[field]) || 0) - (toMillis(a[field]) || 0);
const watch = (pick, onChange) => {
  let last;
  return onData((d) => { const v = pick(d); const s = JSON.stringify(v); if (s !== last) { last = s; onChange(v); } });
};

// --- Challenge progress ---------------------------------------------------------
export function subscribeChallengeProgress(uid, onChange) {
  return watch((d) => {
    const p = d.progress || {};
    return {
      completedDays: Array.isArray(p.completedDays) ? p.completedDays : [],
      skippedDays: Array.isArray(p.skippedDays) ? p.skippedDays : [],
      hasStartedAt: !!p.startedAt,
      lastActionDate: toMillis(p.lastActionDate),
      activeDates: Array.isArray(p.activeDates) ? p.activeDates : [],
    };
  }, onChange);
}
export async function markDayComplete(uid, nextDay, hasStartedAt) {
  recordActivity();
  const now = Date.now();
  const body = { lastActionDate: now, updatedAt: now };
  if (!hasStartedAt && !snapshot().progress.startedAt) body.startedAt = now;
  write([{ op: 'union', coll: 'progress', id: 'state', field: 'completedDays', values: [nextDay] }, { op: 'set', coll: 'progress', id: 'state', body, merge: true }]);
}
export async function addActiveDate(uid, key) {
  write([{ op: 'union', coll: 'progress', id: 'state', field: 'activeDates', values: [key] }]);
}

// --- Notes ------------------------------------------------------------------------
export function subscribeNotes(uid, onChange) { return watch((d) => [...d.notes].sort(byDesc('createdAt')), onChange); }
export async function addNote(uid, text) {
  recordActivity();
  write([{ op: 'set', coll: 'notes', id: newId('n'), body: { text, createdAt: Date.now() } }]);
}
export async function deleteNote(uid, noteId) { write([{ op: 'del', coll: 'notes', id: noteId }]); }

// --- Spaced repetition (fixed 7/30/90-day ladder) ------------------------------------
export function subscribeFlashcardSchedule(uid, onChange) { return watch((d) => d.flashcardSchedule, onChange); }
export async function upsertFlashcardSchedule(uid, flashcardId, body) {
  recordActivity();
  write([{ op: 'set', coll: 'flashcardSchedule', id: String(flashcardId).replace(/[^\w:.\-]/g, '_'), body, merge: true }]);
}

// --- Quiz attempts (append-only; dashboard reads the latest 200) ----------------------
export async function submitQuizAttempt(uid, attempt) {
  recordActivity();
  write([{ op: 'set', coll: 'quizAttempts', id: newId('q'), body: { ...attempt, answeredAt: Date.now() } }]);
}
export function subscribeQuizAttempts(uid, onChange) { return watch((d) => [...d.quizAttempts].sort(byDesc('answeredAt')).slice(0, 200), onChange); }

// --- Teaching sessions --------------------------------------------------------------
export async function submitTeachingSession(uid, session) {
  recordActivity();
  write([{ op: 'set', coll: 'teachingSessions', id: newId('t'), body: { ...session, completedAt: Date.now() } }]);
}
export function subscribeTeachingSessions(uid, onChange) { return watch((d) => [...d.teachingSessions].sort(byDesc('completedAt')).slice(0, 20), onChange); }

// --- Bring data in (old Firebase account, or the move from the old github.io address) -----
// `data` = { progress, notes[], flashcardSchedule[], quizAttempts[], teachingSessions[], profile? }
// with timestamps already plain ms numbers. Merges into the current account; the account's own
// flashcard schedule wins where both have the same card.
export async function importUserData(uid, data) {
  const ops = [], p = (data && data.progress) || {}, have = new Set(snapshot().flashcardSchedule.map((f) => f.id));
  const ms = (v) => toMillis(v) || Date.now();
  if (Array.isArray(p.completedDays) && p.completedDays.length) ops.push({ op: 'union', coll: 'progress', id: 'state', field: 'completedDays', values: p.completedDays });
  if (Array.isArray(p.skippedDays) && p.skippedDays.length) ops.push({ op: 'union', coll: 'progress', id: 'state', field: 'skippedDays', values: p.skippedDays });
  if (Array.isArray(p.activeDates) && p.activeDates.length) ops.push({ op: 'union', coll: 'progress', id: 'state', field: 'activeDates', values: p.activeDates });
  const stamps = {};
  if (p.startedAt && !snapshot().progress.startedAt) stamps.startedAt = ms(p.startedAt);
  if (p.lastActionDate) stamps.lastActionDate = ms(p.lastActionDate);
  if (Object.keys(stamps).length) ops.push({ op: 'set', coll: 'progress', id: 'state', body: stamps, merge: true });
  for (const n of data.notes || []) ops.push({ op: 'set', coll: 'notes', id: newId('n'), body: { text: n.text || '', createdAt: ms(n.createdAt) } });
  for (const f of data.flashcardSchedule || []) { const { id, ...rest } = f; const sid = String(id).replace(/[^\w:.\-]/g, '_'); if (!have.has(sid)) ops.push({ op: 'set', coll: 'flashcardSchedule', id: sid, body: rest }); }
  for (const a of data.quizAttempts || []) { const { id, ...rest } = a; ops.push({ op: 'set', coll: 'quizAttempts', id: newId('q'), body: { ...rest, answeredAt: ms(rest.answeredAt) } }); }
  for (const t of data.teachingSessions || []) { const { id, ...rest } = t; ops.push({ op: 'set', coll: 'teachingSessions', id: newId('t'), body: { ...rest, completedAt: ms(rest.completedAt) } }); }
  if (data.profile && data.profile.displayName && !snapshot().profile.displayName) ops.push({ op: 'set', coll: 'profile', id: 'me', body: { displayName: String(data.profile.displayName).slice(0, 60) }, merge: true });
  if (ops.length) write(ops);
  return { ok: ops.length, failed: 0 };
}
export function exportUserData() { return JSON.parse(JSON.stringify(snapshot())); }
