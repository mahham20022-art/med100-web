import { state, subscribe, setState } from '../state.js';
import { esc } from '../core/dom.js';
import { track } from '../core/track.js';
import { guestLinkCard, wireGuestLink } from './guest-link.js';

import { keyLink, keySaved } from '../core/auth.js';
import { isSynced, write, markKeySaved } from '../core/store.js';
import { linkedEmail, addEmail, changePassword } from '../core/email-auth.js';

export function renderProfile(root, { onSignOut }) {
  const paint = () => {
    const user = state.user;
    const saved = keySaved();
    root.innerHTML = `
      <div class="page-heading">
        <span class="page-eyebrow">ACCOUNT</span>
        <h2>Your profile</h2>
      </div>
      ${saved ? '' : guestLinkCard({ dismissible: false })}
      <div class="card">
        <div class="profile-row"><span>Name</span><span><input id="pf-name" class="pf-name" maxlength="40" placeholder="Optional" value="${esc(user?.displayName || '')}"></span></div>
        <div class="profile-row"><span>Days written</span><span>${state.completedDays.length} / 100</span></div>
        <div class="profile-row"><span>Saved on server</span><span>${isSynced() ? 'Yes' : 'Syncing…'}</span></div>
        <div class="profile-row"><span>About Med100</span><a href="#/about">What it is, and is not</a></div>
        <div class="profile-row" style="border-bottom:none"><span>Published by</span><a href="https://thetract.org" target="_blank" rel="noopener">The Tract</a></div>
      </div>
      ${saved ? `<div class="card"><strong>Your Med100 key</strong><p class="fx-small">Open this link on another device to continue there. Keep it private.</p><div class="keybox">${esc(keyLink())}</div><div class="keyrow"><button class="btn btn-outline btn-sm" id="pf-copy">Copy key link</button></div></div>` : ''}
      <div class="card" data-email>
        <strong>Email sign-in</strong>
        ${linkedEmail() ? `<p class="fx-small">Signed in as <b>${esc(linkedEmail())}</b>. Use this email and password to open your progress on another device.</p>
          <details><summary class="fx-small">Change password</summary><form id="pf-pw" class="auth-restore"><input id="pf-old" type="password" autocomplete="current-password" placeholder="Current password"><input id="pf-new" type="password" autocomplete="new-password" placeholder="New password (8+ characters)"><button class="btn btn-outline btn-sm">Change password</button></form></details>`
        : `<p class="fx-small">Optional. Add an email and password to sign in on other devices. We never send emails, so if you forget the password, your key link is the way back.</p>
          <form id="pf-em" class="auth-restore"><input id="pf-email" type="email" autocomplete="username" placeholder="you@example.com"><input id="pf-pass" type="password" autocomplete="new-password" placeholder="Password (8+ characters)"><button class="btn btn-primary btn-sm">Add email</button></form>`}
        <p class="keep-msg" data-emsg hidden></p>
      </div>
      <div data-out>
        <button id="btn-signout" class="btn btn-outline">Sign out of this device</button>
      </div>`;
    wireGuestLink(root);
    const name = root.querySelector('#pf-name');
    name.addEventListener('change', () => { const v = name.value.trim().slice(0, 40); write([{ op: 'set', coll: 'profile', id: 'me', body: { displayName: v }, merge: true }]); setState({ user: { ...state.user, displayName: v } }); });
    root.querySelector('#pf-copy')?.addEventListener('click', async (e) => { try { await navigator.clipboard.writeText(keyLink()); e.target.textContent = 'Copied'; } catch { /* select by hand */ } });
    const emsg = root.querySelector('[data-emsg]');
    const say = (t, bad) => { emsg.hidden = false; emsg.className = 'keep-msg' + (bad ? ' is-bad' : ''); emsg.textContent = t; };
    root.querySelector('#pf-em')?.addEventListener('submit', async (ev) => {
      ev.preventDefault(); const b = ev.target.querySelector('button'); b.disabled = true; b.textContent = 'Saving…';
      try { await addEmail(root.querySelector('#pf-email').value, root.querySelector('#pf-pass').value); markKeySaved(); track('account/email-added'); paint(); }
      catch (e) { say(e.message, true); b.disabled = false; b.textContent = 'Add email'; }
    });
    root.querySelector('#pf-pw')?.addEventListener('submit', async (ev) => {
      ev.preventDefault(); const b = ev.target.querySelector('button'); b.disabled = true;
      try { await changePassword(root.querySelector('#pf-old').value, root.querySelector('#pf-new').value); say('Password changed.'); ev.target.reset(); }
      catch (e) { say(e.message, true); }
      b.disabled = false;
    });
    root.querySelector('#btn-signout').addEventListener('click', () => {
      root.querySelector('[data-out]').innerHTML = `
        <div class="error-banner" role="alert"><strong>${saved ? 'You will need your key link to come back.' : 'You have not saved your key link.'}</strong> Signing out removes the key from this device. Without the link, this progress cannot be opened again.</div>
        <button id="btn-signout-sure" class="btn btn-outline">Sign out of this device</button>`;
      root.querySelector('#btn-signout-sure').addEventListener('click', onSignOut);
    });
  };
  paint();
  return subscribe(() => { if (document.activeElement && root.contains(document.activeElement) && document.activeElement.tagName === 'INPUT') return; if (root.querySelector('[data-emsg]:not([hidden])')) return; if (!root.querySelector('[data-out] .error-banner') && !root.querySelector('[data-msg]:not([hidden])')) paint(); });
}
