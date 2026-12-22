import { state, subscribe, setState } from '../state.js';
import { esc } from '../core/dom.js';
import { track } from '../core/track.js';

import { keyLink, keySaved } from '../core/auth.js';
import { isSynced, write, markKeySaved, rotateKey } from '../core/store.js';
import { linkedEmail, addEmail, changePassword, signInWithEmail, rekeyEmail, removeEmail } from '../core/email-auth.js';
import { useKey, isKey } from '../core/auth.js';

export function renderProfile(root, { onSignOut }) {
  const paint = () => {
    const user = state.user;
    const saved = keySaved();
    root.innerHTML = `
      <div class="page-heading">
        <span class="page-eyebrow">ACCOUNT</span>
        <h2>Your profile</h2>
      </div>
      <div class="card">
        <div class="profile-row"><span>Name</span><span><input id="pf-name" class="pf-name" maxlength="40" placeholder="Optional" value="${esc(user?.displayName || '')}"></span></div>
        <div class="profile-row"><span>Days done</span><span>${state.completedDays.length} / 100</span></div>
        <div class="profile-row"><span>Your notes</span><a href="#/notes">Open notes</a></div>
        <div class="profile-row"><span>About Med100</span><a href="#/about">What it is, and is not</a></div>
        <div class="profile-row" style="border-bottom:none"><span>Published by</span><a href="https://thetract.org" target="_blank" rel="noopener">The Tract</a></div>
      </div>
      <div class="card acct" data-email>
        <strong>Your account</strong>
        <p class="acct-state ${linkedEmail() || saved ? 'is-ok' : 'is-warn'}">${linkedEmail() ? `Signed in as <b>${esc(linkedEmail())}</b>. Backed up on the server.` : saved ? 'Saved with your key link. Backed up on the server.' : 'Backed up on the server, but only this browser holds the key. Save it below, or clearing this browser loses your progress.'}${!isSynced() ? ' Syncing…' : ''}</p>
        ${linkedEmail() ? '' : `<details${saved ? '' : ' open'}><summary>Save it with an email and password</summary>
          <p class="fx-small">Sign in on any device. We never send emails, so if you forget the password, your key link is the way back.</p>
          <form id="pf-em" class="auth-restore"><input id="pf-email" type="email" autocomplete="username" placeholder="you@example.com"><input id="pf-pass" type="password" autocomplete="new-password" placeholder="Password (8+ characters)"><button class="btn btn-primary btn-sm">Save with email</button></form></details>`}
        <details><summary>Your key link</summary>
          <p class="fx-small">This link is your account. Open it on another device to continue there. Anyone who has it can open your progress, so keep it private.</p>
          <div class="keybox">${esc(keyLink())}</div>
          <div class="keyrow"><button class="btn btn-outline btn-sm" id="pf-copy">Copy key link</button>${navigator.share ? '<button class="btn btn-outline btn-sm" id="pf-share">Share</button>' : ''}</div>
          <p class="fx-small" style="margin-top:12px">Shared it by mistake? Make a new key: your progress moves to it and the old link stops working.</p>
          <form id="pf-rot" class="auth-restore">${linkedEmail() ? '<input id="pf-rot-pass" type="password" autocomplete="current-password" placeholder="Your password">' : ''}<button class="btn btn-outline btn-sm">Make a new key</button></form></details>
        ${linkedEmail() ? `<details><summary>Password and email</summary>
          <form id="pf-pw" class="auth-restore"><input id="pf-old" type="password" autocomplete="current-password" placeholder="Current password"><input id="pf-new" type="password" autocomplete="new-password" placeholder="New password (8+ characters)"><button class="btn btn-outline btn-sm">Change password</button></form>
          <form id="pf-rm" class="auth-restore"><input id="pf-rm-pass" type="password" autocomplete="current-password" placeholder="Password"><button class="btn btn-outline btn-sm">Remove email from this account</button></form></details>` : ''}
        <details><summary>Open a different account</summary>
          <p class="fx-small">${state.completedDays.length ? `The ${state.completedDays.length} day${state.completedDays.length === 1 ? '' : 's'} on this device stay${state.completedDays.length === 1 ? 's' : ''} with the current account${saved || linkedEmail() ? '' : ', so save it first if you want to keep them'}.` : 'Use the email or key link of an account you made before.'}</p>
          <form id="pf-si" class="auth-restore"><input id="pf-si-email" type="email" autocomplete="username" placeholder="you@example.com"><input id="pf-si-pass" type="password" autocomplete="current-password" placeholder="Password"><button class="btn btn-primary btn-sm">Sign in with email</button></form>
          <form id="pf-key" class="auth-restore"><input id="pf-key-in" autocomplete="off" placeholder="…or paste a key link"><button class="btn btn-outline btn-sm">Open</button></form></details>
        <p class="keep-msg" data-emsg hidden></p>
        <p class="keep-msg" data-hmsg hidden></p>
      </div>
      ${window.TractInstall && !matchMedia('(display-mode: standalone)').matches && !navigator.standalone ? `<div class="card"><strong>Put Med100 on your home screen</strong><p class="fx-small">Opens full screen in one tap, like an app. Your streak and Mortal Rounds stay one tap away.</p><button class="btn btn-outline btn-sm" id="pf-install">Add to home screen</button></div>` : ''}
      <div data-out>
        <button id="btn-signout" class="btn btn-outline">Sign out of this device</button>
      </div>`;
    const name = root.querySelector('#pf-name');
    name.addEventListener('change', () => { const v = name.value.trim().slice(0, 40); write([{ op: 'set', coll: 'profile', id: 'me', body: { displayName: v }, merge: true }]); setState({ user: { ...state.user, displayName: v } }); });
    root.querySelector('#pf-copy')?.addEventListener('click', async (e) => { try { await navigator.clipboard.writeText(keyLink()); e.target.textContent = 'Copied'; markKeySaved(); track('account/key-copied'); } catch { /* select by hand */ } });
    root.querySelector('#pf-share')?.addEventListener('click', async () => { try { await navigator.share({ title: 'My Med100 key', text: keyLink() }); markKeySaved(); } catch { /* cancelled */ } });
    root.querySelector('#pf-rot')?.addEventListener('submit', async (ev) => {
      ev.preventDefault(); const b = ev.target.querySelector('button'); const pw = root.querySelector('#pf-rot-pass');
      if (pw && pw.value.length < 8) { say('Enter your password to move the email sign-in to the new key.', true); return; }
      b.disabled = true; b.textContent = 'Moving your progress…';
      try { await rotateKey(linkedEmail() ? (k) => rekeyEmail(pw.value, k) : null); track('account/key-rotated'); location.reload(); }
      catch (e) { say(e.message, true); b.disabled = false; b.textContent = 'Make a new key'; }
    });
    root.querySelector('#pf-rm')?.addEventListener('submit', async (ev) => {
      ev.preventDefault(); const b = ev.target.querySelector('button'); b.disabled = true;
      try { await removeEmail(root.querySelector('#pf-rm-pass').value); track('account/email-removed'); paint(); }
      catch (e) { say(e.message, true); b.disabled = false; }
    });
    const emsg = root.querySelector('[data-emsg]');
    const say = (t, bad) => { emsg.hidden = false; emsg.className = 'keep-msg' + (bad ? ' is-bad' : ''); emsg.textContent = t; };
    root.querySelector('#pf-em')?.addEventListener('submit', async (ev) => {
      ev.preventDefault(); const b = ev.target.querySelector('button'); b.disabled = true; b.textContent = 'Saving…';
      try { await addEmail(root.querySelector('#pf-email').value, root.querySelector('#pf-pass').value); markKeySaved(); track('account/email-added'); paint(); }
      catch (e) { say(e.message, true); b.disabled = false; b.textContent = 'Save with email'; }
    });
    const hmsg = root.querySelector('[data-hmsg]');
    const hsay = (t) => { hmsg.hidden = false; hmsg.className = 'keep-msg is-bad'; hmsg.textContent = t; };
    root.querySelector('#pf-si')?.addEventListener('submit', async (ev) => {
      ev.preventDefault(); const b = ev.target.querySelector('button'); b.disabled = true; b.textContent = 'Signing in…';
      try { await signInWithEmail(root.querySelector('#pf-si-email').value, root.querySelector('#pf-si-pass').value); track('account/email-signin'); location.reload(); }
      catch (e) { hsay(e.message); b.disabled = false; b.textContent = 'Sign in with email'; }
    });
    root.querySelector('#pf-key')?.addEventListener('submit', async (ev) => {
      ev.preventDefault();
      const m = /([a-f0-9]{32})/i.exec(root.querySelector('#pf-key-in').value.trim()); const k = m ? m[1].toLowerCase() : '';
      if (!isKey(k)) { hsay('That does not look like a Med100 key. Paste the whole key link you saved.'); return; }
      try { await useKey(k); track('account/restore'); location.reload(); } catch (e) { hsay(e.message); }
    });
    root.querySelector('#pf-install')?.addEventListener('click', () => { try { window.TractInstall.show(); track('install/profile'); } catch { /* not ready */ } });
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
  return subscribe(() => { if (document.activeElement && root.contains(document.activeElement) && document.activeElement.tagName === 'INPUT') return; if (root.querySelector('[data-emsg]:not([hidden]),[data-hmsg]:not([hidden])')) return; if (!root.querySelector('[data-out] .error-banner') && !root.querySelector('[data-msg]:not([hidden])')) paint(); });
}
