// What this browser knows about the Daily Round, small enough for the first screen.
export const LS = 'med100_daily';
const LR = 'med100_daily_run';
/** Today's Daily Round for this browser: its number, the result if it was played, and the run of days. */
export function dailyState() {
  const day = Math.floor(Date.now() / 864e5), get = (k) => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } };
  const d = get(LS), r = get(LR), done = d && d.day === day ? d : null;
  return { number: day - 20810, done, marks: done ? squares(done.marks) : '', run: r && r.day >= day - 1 ? r.run | 0 : 0 };
}
export const keepRun = (day, r) => { if (typeof r.run !== 'number') return; try { localStorage.setItem(LR, JSON.stringify({ day: r.me ? day : day - 1, run: r.run })); } catch { /* private mode */ } };
export const squares = (marks) => [...(marks || '')].map((c) => (c === '1' ? '🟩' : '🟥')).join('');
