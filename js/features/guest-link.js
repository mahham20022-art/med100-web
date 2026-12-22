// "Save your key": Med100 accounts are a private key (core/store.js). Until the person has
// saved their key link, the dashboard (dismissible) and the profile (always) show this card.
import { state } from '../state.js';
import { track } from '../core/track.js';
import { keyLink, keySaved, markKeySaved } from '../core/auth.js';
import { esc } from '../core/dom.js';

const DISMISS_KEY = 'med100_link_dismissed_at';
const WEEK = 7 * 24 * 3600 * 1000;

export function hasGuestProgress() {
  return !!(state.user && !keySaved() &&
    (state.completedDays.length || state.quizAttempts.length || state.notes.length || state.teachingSessions.length));
}

export function dashboardLinkDismissed() {
  try { return Date.now() - Number(localStorage.getItem(DISMISS_KEY) || 0) < WEEK; } catch { return false; }
}

function what() {
  const n = state.completedDays.length;
  return n ? `${n} ${n === 1 ? 'day' : 'days'} of work` : 'your progress';
}

export function guestLinkCard({ dismissible }) {
  return `<section class="keep" data-keep>
    <div class="keep-ic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="15" r="4"/><path d="M10.8 12.2 20 3M16 7l3 3M14 9l2 2"/></svg></div>
    <div class="keep-copy">
      <strong>Save your key to keep ${esc(what())}</strong>
      <span>Med100 has no passwords. This link is your account: open it on any device to continue. Keep it somewhere safe (notes, email to yourself). Anyone with it can see your progress.</span>
      <div class="keybox" data-keylink>${esc(keyLink())}</div>
      <div class="keep-actions">
        <button class="btn btn-primary btn-sm" data-copy>Copy key link</button>
        <button class="btn btn-ghost btn-sm" data-saved>I have saved it</button>
        ${dismissible ? '<button class="btn btn-ghost btn-sm" data-dismiss>Not now</button>' : ''}
      </div>
      <p class="keep-msg" data-msg hidden></p>
    </div>
  </section>`;
}

export function wireGuestLink(root) {
  const box = root.querySelector('[data-keep]'); if (!box) return;
  const msg = box.querySelector('[data-msg]');
  box.querySelector('[data-dismiss]')?.addEventListener('click', () => {
    try { localStorage.setItem(DISMISS_KEY, String(Date.now())); } catch { /* private mode */ }
    box.remove();
  });
  box.querySelector('[data-copy]').addEventListener('click', async () => {
    const link = keyLink();
    try {
      if (navigator.share && /Android|iPhone|iPad/i.test(navigator.userAgent)) await navigator.share({ title: 'My Med100 key', text: 'My Med100 key link (keep it private):', url: link });
      else await navigator.clipboard.writeText(link);
      msg.hidden = false; msg.className = 'keep-msg'; msg.textContent = 'Copied. Paste it somewhere safe, then tap "I have saved it".';
      track('account/key-copied');
    } catch (e) {
      if (e && e.name === 'AbortError') return;
      msg.hidden = false; msg.className = 'keep-msg'; msg.textContent = 'Select the link above and copy it by hand.';
    }
  });
  box.querySelector('[data-saved]').addEventListener('click', () => { markKeySaved(); track('account/key-saved'); box.remove(); toast('Key saved. Open that link on any device to continue.'); });
}

export function toast(text) {
  const t = document.createElement('div');
  t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = text;
  document.body.appendChild(t);
  requestAnimationFrame(() => t.classList.add('on'));
  setTimeout(() => { t.classList.remove('on'); setTimeout(() => t.remove(), 400); }, 6000);
}
