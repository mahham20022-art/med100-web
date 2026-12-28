import { currentUser, createAccount, useKey, takeKeyFromLink, signOutUser, isKey } from './core/auth.js';
import { startStore } from './core/store.js';
import { hasLegacySession, exportLegacy } from './core/legacy.js';
import {
  subscribeChallengeProgress,
  subscribeNotes,
  subscribeFlashcardSchedule,
  subscribeQuizAttempts,
  subscribeTeachingSessions,
  addActiveDate,
} from './core/sync.js';
import { setActivitySync } from './core/activity.js';
setActivitySync(addActiveDate);
import { state, setState } from './state.js';
import { route, notFound, startRouter, navigate, currentRoutePath } from './router.js';

import { renderDashboard } from './features/dashboard.js';
import { renderChallenge } from './features/challenge.js';
import { renderTopics, renderTopicDetail } from './features/topics.js';
import { renderMastery } from './features/mastery.js';
import { renderTeaching } from './features/teaching.js';
import { renderReviews } from './features/reviews.js';
import { renderNotes } from './features/notes.js';
import { renderProgress } from './features/analytics.js';
import { renderAbout } from './features/about.js';
import { renderProfile } from './features/profile.js';
import { ON_OLD_HOST, moveFromOldHost, takeIncomingMove, finishIncomingMove } from './core/move.js';
import { toast } from './features/guest-link.js';
import { track } from './core/track.js';
import { loadBanks } from './data/questions.js';

// Heavy screens load their code (and the question banks) only when opened.
// If the reader moves on while it loads, the stale screen is not drawn.
const lazy = (load) => async (...args) => { const at = location.hash; const [fn] = await Promise.all([load(), loadBanks()]); if (location.hash !== at) return; return fn(...args); };
const renderMockExam = lazy(async () => (await import('./features/mock-exam.js')).renderMockExam);
const renderIcu = lazy(async () => (await import('./features/icu.js')).renderIcu);
const renderFight = lazy(async () => (await import('./features/fight.js')).renderFight);
const renderBoard = lazy(async () => (await import('./features/board.js')).renderBoard);
const renderDaily = lazy(async () => (await import('./features/daily.js')).renderDaily);
const withBanks = (fn) => lazy(async () => fn);

const $ = (id) => document.getElementById(id);

// The splash (splash.js, loaded before this file) is the loading screen. It stays at least as long as
// its opening needs, a tap cuts it short, and then today's bead opens onto the screen drawn below it.
const splash = window.med100Splash;
const SPLASH_T0 = splash ? splash.start : performance.now();
let splashGone = false, splashThen = null;
function leaveSplash(then) {
  if (splashGone) { then(); return; }
  const waiting = splashThen; splashThen = then; if (waiting) return; // the newest screen wins
  const go = () => {
    if (splashGone) return; splashGone = true; splashThen();
    const el = $('loading-screen');
    if (splash) { requestAnimationFrame(() => splash.leave()); return; }
    el.classList.add('is-leaving'); setTimeout(() => el.classList.add('hidden'), 600);
  };
  window.addEventListener('med100-skip', go, { once: true });
  setTimeout(go, Math.max(0, (splash ? splash.min : 300) - (performance.now() - SPLASH_T0)));
}

function showLoading() {
  $('auth-screen').classList.add('hidden');
  $('app-shell').classList.remove('active');
}
function showAuth() {
  leaveSplash(() => {
    $('auth-screen').classList.remove('hidden');
    $('app-shell').classList.remove('active');
  });
}
function showApp() {
  leaveSplash(() => {
    $('auth-screen').classList.add('hidden');
    $('app-shell').classList.add('active');
  });
}

function authErrorBanner(message) {
  const el = $('auth-error');
  el.textContent = message;
  el.className = 'error-banner';
}
function clearAuthError() {
  $('auth-error').className = 'hidden';
}

let unsubProgress = null;
let unsubNotes = null;
let unsubFlashcards = null;
let unsubQuizAttempts = null;
let unsubTeachingSessions = null;
let routerStarted = false;

function teardownSubscriptions() {
  if (unsubProgress) unsubProgress();
  if (unsubNotes) unsubNotes();
  if (unsubFlashcards) unsubFlashcards();
  if (unsubQuizAttempts) unsubQuizAttempts();
  if (unsubTeachingSessions) unsubTeachingSessions();
  unsubProgress = unsubNotes = unsubFlashcards = unsubQuizAttempts = unsubTeachingSessions = null;
}

function setupSubscriptions(uid) {
  unsubProgress = subscribeChallengeProgress(
    uid,
    (data) => setState(data),
    (error) => console.error('[sync] challengeProgress listener failed:', error),
  );
  unsubNotes = subscribeNotes(
    uid,
    (notes) => setState({ notes }),
    (error) => console.error('[sync] notes listener failed:', error),
  );
  unsubFlashcards = subscribeFlashcardSchedule(
    uid,
    (flashcardSchedule) => setState({ flashcardSchedule }),
    (error) => console.error('[sync] flashcardSchedule listener failed:', error),
  );
  unsubQuizAttempts = subscribeQuizAttempts(
    uid,
    (quizAttempts) => setState({ quizAttempts }),
    (error) => console.error('[sync] quizAttempts listener failed:', error),
  );
  unsubTeachingSessions = subscribeTeachingSessions(
    uid,
    (teachingSessions) => setState({ teachingSessions }),
    (error) => console.error('[sync] teachingSessions listener failed:', error),
  );
}

function updateNavHighlight() {
  const path = currentRoutePath();
  window.scrollTo(0, 0);
  document.querySelectorAll('.nav-btn').forEach((btn) => {
    const match = path === btn.dataset.route || (btn.dataset.routePrefix && path.startsWith(btn.dataset.routePrefix));
    if (match) btn.setAttribute('aria-current', 'page');
    else btn.removeAttribute('aria-current');
  });
}

function registerRoutes() {
  const view = $('view-root');
  const title = $('header-title');

  route('/dashboard', () => {
    title.textContent = 'Today';
    updateNavHighlight();
    return renderDashboard(view);
  });
  route('/challenge', () => {
    title.textContent = 'Challenge';
    updateNavHighlight();
    return renderChallenge(view);
  });
  route('/topics', () => {
    title.textContent = 'Topics';
    updateNavHighlight();
    return renderTopics(view);
  });
  route('/topic/:day', ({ day }) => {
    title.textContent = 'Topic';
    updateNavHighlight();
    return renderTopicDetail(view, day);
  });
  route('/mock-exam', () => {
    title.textContent = 'Mock Examination';
    updateNavHighlight();
    return renderMockExam(view);
  });
  route('/mastery/:day', ({ day }) => {
    title.textContent = 'Question Practice';
    updateNavHighlight();
    return withBanks(renderMastery)(view, day);
  });
  route('/teaching/:day', ({ day }) => {
    title.textContent = 'Teaching Mode';
    updateNavHighlight();
    return renderTeaching(view, day);
  });
  route('/reviews', () => {
    title.textContent = 'Review Queue';
    updateNavHighlight();
    return withBanks(renderReviews)(view);
  });
  route('/notes', () => {
    title.textContent = 'Notes';
    updateNavHighlight();
    return renderNotes(view);
  });
  route('/progress', () => {
    title.textContent = 'Progress';
    updateNavHighlight();
    return renderProgress(view);
  });
  route('/profile', () => {
    title.textContent = 'Profile';
    updateNavHighlight();
    return renderProfile(view, { onSignOut: () => signOutUser() });
  });
  route('/icu', () => {
    title.textContent = 'ICU practice';
    updateNavHighlight();
    return renderIcu(view);
  });
  route('/icu/:topic', ({ topic }) => {
    title.textContent = 'ICU practice';
    updateNavHighlight();
    return renderIcu(view, { topic });
  });
  route('/daily', () => {
    title.textContent = 'Daily Round';
    updateNavHighlight();
    return renderDaily(view);
  });
  route('/board', () => {
    title.textContent = 'High scores';
    updateNavHighlight();
    return renderBoard(view);
  });
  route('/fight', () => {
    title.textContent = 'Mortal Rounds';
    updateNavHighlight();
    return renderFight(view);
  });
  route('/about', () => {
    title.textContent = 'About';
    updateNavHighlight();
    return renderAbout(view);
  });
  notFound(() => {
    title.textContent = 'Med100';
    view.innerHTML = '<div class="empty-state">Page not found.</div>';
  });
}

function wireNav() {
  document.querySelectorAll('.nav-btn').forEach((btn) => {
    btn.addEventListener('click', () => navigate(btn.dataset.route));
  });
  $('profile-btn').addEventListener('click', () => navigate('/profile'));
}

async function main() {
  const moving = !ON_OLD_HOST && takeIncomingMove();
  registerRoutes();
  wireNav();
  if (ON_OLD_HOST) { await moveFromOldHost(); return; }

  async function begin(user, note) {
    teardownSubscriptions();
    setState({ user, authReady: true, completedDays: [], notes: [], flashcardSchedule: [], quizAttempts: [], teachingSessions: [] });
    startStore().then(() => { const u = currentUser(); if (u) setState({ user: u }); });
    setupSubscriptions(user.uid);
    showApp();
    if (!routerStarted) { routerStarted = true;
      // Reopened in the middle of a live fight (phone reloaded the page): go straight back to it.
      try { const f = JSON.parse(localStorage.getItem('med100_fight_live')); if (f && Date.now() - f.at < 240000 && !location.hash.startsWith('#/fight')) history.replaceState(null, '', '#/fight'); } catch (e) { /* private mode */ }
      startRouter('/dashboard'); }
    // Warm the question banks once the first screen is up; screens that count questions redraw once.
    const warm = () => loadBanks().then(() => { if (['/dashboard', '/progress'].includes(currentRoutePath())) navigate(currentRoutePath()); }).catch(() => {});
    (window.requestIdleCallback || ((f) => setTimeout(f, 1200)))(warm);
    if (note) toast(note);
  }

  // A key link (#key=...) restores an account on this device.
  const linked = takeKeyFromLink();
  if (linked) { try { await useKey(linked); track('account/restore-link'); } catch (e) { console.error(e); } }

  let user = currentUser(), note = linked ? 'Welcome back. Your progress is loading.' : '';
  if (!user && (moving || await hasLegacySession())) user = await createAccount();
  if (user && moving) {
    const r = await finishIncomingMove(user.uid);
    if (r) note = r.failed && !r.ok ? 'We could not bring your earlier progress over.' : 'Welcome to med100.thetract.org — your progress came with you.';
  }
  if (user && !moving && await hasLegacySession()) {
    // One-time move off Firebase for people who signed in before the switch.
    try {
      const old = await exportLegacy();
      if (old) {
        const { importUserData } = await import('./core/sync.js');
        await startStore();
        await importUserData(user.uid, old.data);
        await old.finish();
        note = 'Med100 no longer uses Google sign-in. Your progress moved to your private Med100 key. Save your key link from Profile.';
        track('account/legacy-moved');
      }
    } catch (e) { console.warn('[legacy] move failed', e); }
  }
  if (user) { begin(currentUser() || user, note); return; }
  // No welcome screen: new visitors get a private key silently and land on the dashboard.
  // Email sign-in and key links live in Profile. The old screen stays only as a fallback if this fails.
  try { const u = await createAccount(); track('account/new'); begin(u); return; }
  catch (error) { console.error(error); }
  showAuth();

  $('btn-google').addEventListener('click', async () => {
    clearAuthError();
    try { const u = await createAccount(); track('account/new'); begin(u); }
    catch (error) { console.error(error); authErrorBanner('Could not start: ' + error.message); }
  });

  $('btn-email').addEventListener('click', () => {
    clearAuthError();
    $('auth-email').classList.remove('hidden');
    $('em-email').focus();
  });
  $('auth-email').addEventListener('submit', async (ev) => {
    ev.preventDefault();
    clearAuthError();
    const btn = ev.target.querySelector('button'); btn.disabled = true; btn.textContent = 'Signing in…';
    try {
      const { signInWithEmail } = await import('./core/email-auth.js');
      const u = await signInWithEmail($('em-email').value, $('em-pass').value);
      track('account/email-signin'); begin(u, 'Signed in. Your progress is loading.');
    } catch (error) { authErrorBanner(error.message); btn.disabled = false; btn.textContent = 'Sign in'; }
  });

  $('btn-guest').addEventListener('click', () => {
    clearAuthError();
    const box = $('auth-restore');
    box.classList.remove('hidden');
    box.querySelector('input').focus();
  });
  $('auth-restore').addEventListener('submit', async (ev) => {
    ev.preventDefault();
    clearAuthError();
    const raw = ev.target.querySelector('input').value.trim();
    const m = /([a-f0-9]{32})/i.exec(raw);
    const k = m ? m[1].toLowerCase() : '';
    if (!isKey(k)) { authErrorBanner('That does not look like a Med100 key. Paste the whole key link you saved.'); return; }
    try { const u = await useKey(k); track('account/restore'); begin(u, 'Welcome back. Your progress is loading.'); }
    catch (error) { authErrorBanner(error.message); }
  });
}

main().catch((error) => {
  console.error('Fatal error:', error);
  document.getElementById('loading-screen').querySelector('.sp-stage').insertAdjacentHTML('beforeend', '<div class="sp-err"><p>Something went wrong.</p><p style="font-size:12px;opacity:0.8;margin-top:8px;">' +
    String(error.message).replace(/[<>&]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' }[c])) +
    '</p></div>');
});

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').then((reg) => reg.update().catch(() => {})).catch((error) => {
      console.error('Service worker registration failed:', error);
    });
  });
}
