// Fight hour: one fixed hour a day when players agree to turn up, so live fights can happen.
// 18:00–19:00 UTC (21:00 in Riyadh), shown in the reader's own time. It is an appointment, not a
// claim that anyone is there: the online list stays the only word on that.
import { track } from '../core/track.js';
const START = 18 * 36e5, LONG = 36e5, DAY = 864e5;
export function hourNow(now = Date.now()) {
  const day = Math.floor(now / DAY) * DAY, at = day + START;
  if (now >= at && now < at + LONG) return { on: true, ms: at + LONG - now, at };
  const next = now < at ? at : at + DAY; return { on: false, ms: next - now, at: next };
}
const span = (ms) => { const m = Math.max(1, Math.ceil(ms / 6e4)); return m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}` : `${m} min`; };
const clock = (ms) => { try { return new Date(ms).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }); } catch { return '18:00 UTC'; } };
const apple = () => /iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent);
const GOOGLE = 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=Mortal%20Rounds%20fight%20hour&dates=20261229T180000Z/20261229T190000Z&recur=RRULE:FREQ%3DDAILY&details=Live%20five-question%20duels%3A%20https%3A%2F%2Fmed100.thetract.org%2F%23%2Ffight';
const words = () => { const h = hourNow(); return h.on ? `<b>Fight hour is on</b><span>Ends in ${span(h.ms)}. Come and find an opponent.</span>` : `<b>Fight hour · ${clock(h.at)}</b><span>Your time, every day, for live fights. Starts in ${span(h.ms)}.</span>`; };
export const hourCard = () => `<div class="fx-hour${hourNow().on ? ' on' : ''}" id="fx-hour"><div id="fx-hour-t">${words()}</div><a id="fx-hour-add" href="${apple() ? 'fight-hour.ics' : GOOGLE}"${apple() ? '' : ' target="_blank" rel="noopener"'}>Remind me</a></div>`;
/** One line for the home screen. */
export const hourLine = () => { const h = hourNow(); return h.on ? `Fight hour is on now, ${span(h.ms)} left` : `Fight hour, live duels: every day at ${clock(h.at)}`; };
export function tickHour(root) {
  const t = root.querySelector('#fx-hour-t'); if (!t) return;
  const html = words(); if (t.innerHTML !== html) t.innerHTML = html;
  t.parentNode.classList.toggle('on', hourNow().on);
}
export function wireHour(root) { const a = root.querySelector('#fx-hour-add'); if (a) a.addEventListener('click', () => track('fight/hour-reminder')); }
