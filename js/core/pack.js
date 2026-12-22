// The 100-day plan drawn as a blister pack: taken doses are popped, today blinks,
// missed days fade, the rest wait. Used on the dashboard and the plan page.
export function packGrid({ completed = [], skipped = [], now = 0 }) {
  const done = new Set(completed), skip = new Set(skipped);
  const cells = Array.from({ length: 100 }, (_, k) => {
    const d = k + 1, cls = done.has(d) ? 'taken' : d === now ? 'now' : (skip.has(d) || d < now) ? 'missed' : '';
    return (done.has(d) || d === now) ? `<a href="#/topic/${d}" class="${cls}" aria-label="Day ${d}${done.has(d) ? ', taken' : ', today'}"></a>` : `<i class="${cls}"></i>`;
  }).join('');
  return `<div class="dz-mini pack" role="img" aria-label="${done.size} of 100 doses taken">${cells}</div>`;
}
