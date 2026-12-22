// Every metric here is computed from data the student actually owns
// (completedDays, flashcardSchedule) — no vanity counters, and nothing
// written to Firestore's server-computed `progress`/`streaks`/`mastery`
// paths (those are hard-denied to clients; see core/sync.js header).
import { state, subscribe } from '../state.js';
import { computeStreaks } from '../core/streaks.js';
import { dailyStreak } from '../core/activity.js';

const TOTAL_DAYS = 100;

export function renderProgress(root) {
  const paint = () => {
    root.innerHTML = template();
  };
  paint();
  return subscribe(paint);
}

function template() {
  const { total } = computeStreaks(state.completedDays);
  const { current, best: longest } = dailyStreak();
  const mastered = state.flashcardSchedule.filter((s) => s.stage === 'mastered').length;
  const dueNow = state.flashcardSchedule.filter((s) => s.dueDate <= Date.now()).length;

  if (!total && !state.quizAttempts.length && !state.flashcardSchedule.length) {
    let f = {}; try { f = JSON.parse(localStorage.getItem('med100_fight') || '{}'); } catch { /* private mode */ }
    return `
    <div class="page-heading">
      <span class="page-eyebrow">YOUR PROGRESS</span>
      <h2>Nothing to count yet</h2>
      <p>Your numbers start with the first dose. Three steps get you going:</p>
    </div>
    <ol class="first-steps">
      <li class="${total ? 'done' : ''}"><a href="#/topic/1"><b>Take dose 1</b><span>Today’s topic, about 15 minutes</span></a></li>
      <li class="${(f.fights | 0) ? 'done' : ''}"><a href="#/fight"><b>Win your first round</b><span>Five questions against another doctor</span></a></li>
      <li><a href="#/dashboard"><b>Come back tomorrow</b><span>Day 2 starts your streak</span></a></li>
    </ol>`;
  }
  return `
    <div class="page-heading">
      <span class="page-eyebrow">YOUR LEARNING DATA</span>
      <h2>Progress & insight</h2>
      <p>A clear view of consistency, retention and completed work.</p>
    </div>
    <div class="stat-grid">
      <div class="stat-tile"><div class="value">${total}</div><div class="label">Days completed</div></div>
      <div class="stat-tile"><div class="value">${TOTAL_DAYS - total}</div><div class="label">Days remaining</div></div>
      <div class="stat-tile"><div class="value">${current}</div><div class="label">Current streak</div></div>
      <div class="stat-tile"><div class="value">${longest}</div><div class="label">Longest streak</div></div>
      <div class="stat-tile"><div class="value">${mastered}</div><div class="label">Cards mastered</div></div>
      <div class="stat-tile"><div class="value">${dueNow}</div><div class="label">Cards due now</div></div>
    </div>
    <div class="card" style="margin-top:var(--sp-4);">
      <div class="card-title">Your streak</div>
      <p style="color:var(--color-text-secondary);font-size:var(--fs-sm);">
        You have completed ${total} study days. Your current daily streak is ${current} day${current === 1 ? '' : 's'},
        and your longest is ${longest}.
      </p>
    </div>
  `;
}
