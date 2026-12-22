// Med100 sign-in without Firebase: an account is a private key kept in this browser
// (see core/store.js). "Signing out" forgets the key on this device; the progress stays
// on the server and comes back with the key link.
export { currentUser, createAccount, useKey, forgetKey, getKey, keyLink, keySaved, markKeySaved, takeKeyFromLink, isKey } from './store.js';
import { forgetKey } from './store.js';
export async function signOutUser() { forgetKey(); location.replace(location.pathname + '#/'); location.reload(); }
