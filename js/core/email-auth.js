// Optional email + password sign-in for Med100 (server: thetract repo _src/med100/accounts.js).
// It only recovers the account key on another device. Crypto happens here, in the browser:
// the server stores SHA-256(PBKDF2(password, saltV)) and the account key encrypted with
// AES-GCM under PBKDF2(password, saltK). It never sees the password or the key.
import { getKey, useKey } from './store.js';

const API = (typeof window !== 'undefined' && window.MED100_API) || (location.hostname === 'med100.thetract.org' ? '' : 'https://med100.thetract.org');
const ITER = 210000, EMAIL = 'med100_email';
const enc = new TextEncoder();
const hex = (u8) => [...u8].map((b) => b.toString(16).padStart(2, '0')).join('');
const unhex = (h) => new Uint8Array(h.match(/../g).map((x) => parseInt(x, 16)));
const b64 = (u8) => btoa(String.fromCharCode(...u8));
const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const randHex = (n) => hex(crypto.getRandomValues(new Uint8Array(n)));

async function pbkdf2(password, saltHex, usage) {
  const base = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits', 'deriveKey']);
  const params = { name: 'PBKDF2', salt: unhex(saltHex), iterations: ITER, hash: 'SHA-256' };
  if (usage === 'bits') return new Uint8Array(await crypto.subtle.deriveBits(params, base, 256));
  return crypto.subtle.deriveKey(params, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
async function seal(password, saltK, key) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await pbkdf2(password, saltK, 'key'), enc.encode(key)));
  return b64(iv) + '.' + b64(ct);
}
async function open(password, saltK, blob) {
  const [iv, ct] = blob.split('.').map(unb64);
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, await pbkdf2(password, saltK, 'key'), ct);
  return new TextDecoder().decode(pt);
}
async function post(path, body) {
  const r = await fetch(API + '/acct-api' + path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), cache: 'no-store' });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || 'Something went wrong (' + r.status + ').');
  return j;
}
const clean = (e) => String(e || '').trim().toLowerCase();
const check = (email, password) => {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(clean(email))) throw new Error('Enter a valid email address.');
  if (String(password || '').length < 8) throw new Error('Use a password of at least 8 characters.');
};

export const linkedEmail = () => { try { return localStorage.getItem(EMAIL) || ''; } catch { return ''; } };
const remember = (e) => { try { e ? localStorage.setItem(EMAIL, e) : localStorage.removeItem(EMAIL); } catch { /* private mode */ } };

// Attach email + password to the current account (keeps all progress).
export async function addEmail(email, password) {
  check(email, password);
  const key = getKey(); if (!key) throw new Error('No account on this device yet.');
  const saltV = randHex(16), saltK = randHex(16);
  const verifier = b64(await pbkdf2(password, saltV, 'bits'));
  await post('/register', { email: clean(email), saltV, saltK, iter: ITER, verifier, blob: await seal(password, saltK, key) });
  remember(clean(email));
}

// Sign in on this device: fetch the encrypted key, decrypt it, switch to that account.
export async function signInWithEmail(email, password) {
  check(email, password);
  const s = await post('/salts', { email: clean(email) });
  const verifier = b64(await pbkdf2(password, s.saltV, 'bits'));
  const { blob } = await post('/login', { email: clean(email), verifier });
  let key;
  try { key = await open(password, s.saltK, blob); } catch { throw new Error('Wrong email or password.'); }
  const user = await useKey(key);
  remember(clean(email));
  return user;
}

export async function changePassword(oldPassword, newPassword) {
  const email = linkedEmail(); if (!email) throw new Error('No email on this device.');
  check(email, newPassword);
  const s = await post('/salts', { email });
  const verifier = b64(await pbkdf2(oldPassword, s.saltV, 'bits'));
  const saltV = randHex(16), saltK = randHex(16);
  await post('/change', { email, verifier, saltV, saltK, newVerifier: b64(await pbkdf2(newPassword, saltV, 'bits')), blob: await seal(newPassword, saltK, getKey()) });
}
// After a key change: same password, the sealed key now opens the new key.
export async function rekeyEmail(password, newKey) {
  const email = linkedEmail(); if (!email) return;
  const s = await post('/salts', { email });
  const verifier = b64(await pbkdf2(password, s.saltV, 'bits'));
  const saltV = randHex(16), saltK = randHex(16);
  await post('/change', { email, verifier, saltV, saltK, newVerifier: b64(await pbkdf2(password, saltV, 'bits')), blob: await seal(password, saltK, newKey) });
}
// Take the email off this account (the key link keeps working).
export async function removeEmail(password) {
  const email = linkedEmail(); if (!email) return;
  const s = await post('/salts', { email });
  await post('/remove', { email, verifier: b64(await pbkdf2(password, s.saltV, 'bits')) });
  remember('');
}
export function forgetEmailLocally() { remember(''); }
