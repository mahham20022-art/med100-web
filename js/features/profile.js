import { state, subscribe, setState } from '../state.js';
import { esc } from '../core/dom.js';
import { guestLinkCard, wireGuestLink } from './guest-link.js';

import { keyLink, keySaved } from '../core/auth.js';
import { isSynced, write } from '../core/store.js';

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
      <div data-out>
        <button id="btn-signout" class="btn btn-outline">Sign out of this device</button>
      </div>`;
    wireGuestLink(root);
    const name = root.querySelector('#pf-name');
    name.addEventListener('change', () => { const v = name.value.trim().slice(0, 40); write([{ op: 'set', coll: 'profile', id: 'me', body: { displayName: v }, merge: true }]); setState({ user: { ...state.user, displayName: v } }); });
    root.querySelector('#pf-copy')?.addEventListener('click', async (e) => { try { await navigator.clipboard.writeText(keyLink()); e.target.textContent = 'Copied'; } catch { /* select by hand */ } });
    root.querySelector('#btn-signout').addEventListener('click', () => {
      root.querySelector('[data-out]').innerHTML = `
        <div class="error-banner" role="alert"><strong>${saved ? 'You will need your key link to come back.' : 'You have not saved your key link.'}</strong> Signing out removes the key from this device. Without the link, this progress cannot be opened again.</div>
        <button id="btn-signout-sure" class="btn btn-outline">Sign out of this device</button>`;
      root.querySelector('#btn-signout-sure').addEventListener('click', onSignOut);
    });
  };
  paint();
  return subscribe(() => { if (document.activeElement && document.activeElement.id === 'pf-name') return; if (!root.querySelector('[data-out] .error-banner') && !root.querySelector('[data-msg]:not([hidden])')) paint(); });
}
