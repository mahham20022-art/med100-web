// ONE-TIME MOVE OFF FIREBASE (Dec 2026). Med100 no longer uses Firebase. People who signed in
// before the switch still have a Firebase session in this browser; for them only, this module
// loads the Firebase SDK once, reads their old progress (their own data, allowed by the old
// rules), signs them out of Firebase, and hands the data to the new account. Nobody else ever
// downloads Firebase. Delete this file, its import in app.js/move.js and the sw.js entry after
// 31 March 2027.
const CDN = 'https://www.gstatic.com/firebasejs/11.9.1';
const CONFIG = {
  apiKey: 'AIzaSyCAUIrheK1hRTrgpbhCHZlkNuKFr118N60', authDomain: 'med100-production.firebaseapp.com', projectId: 'med100-production',
  storageBucket: 'med100-production.firebasestorage.app', messagingSenderId: '136449767934', appId: '1:136449767934:web:91ea2965e1288074d428af',
};
const DONE = 'med100_legacy_done';

// Look for a stored Firebase user without loading Firebase (and without creating the database).
export function hasLegacySession() {
  try { if (localStorage.getItem(DONE) === '1') return Promise.resolve(false); } catch { /* private mode */ }
  if (!('indexedDB' in window)) return Promise.resolve(false);
  return new Promise((resolve) => {
    let req;
    try { req = indexedDB.open('firebaseLocalStorageDb'); } catch { resolve(false); return; }
    req.onupgradeneeded = () => { try { req.transaction.abort(); } catch { /* none */ } resolve(false); };
    req.onerror = () => resolve(false);
    req.onsuccess = () => {
      const db = req.result;
      try {
        if (!db.objectStoreNames.contains('firebaseLocalStorage')) { db.close(); resolve(false); return; }
        const all = db.transaction('firebaseLocalStorage', 'readonly').objectStore('firebaseLocalStorage').getAll();
        all.onsuccess = () => { db.close(); resolve((all.result || []).some((r) => String(r.fbase_key || '').startsWith('firebase:authUser:'))); };
        all.onerror = () => { db.close(); resolve(false); };
      } catch { db.close(); resolve(false); }
    };
    setTimeout(() => resolve(false), 3000);
  });
}

const plain = (v) => (v && typeof v.toMillis === 'function') ? v.toMillis()
  : Array.isArray(v) ? v.map(plain)
  : (v && typeof v === 'object') ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, plain(x)])) : v;

// Returns { data, user } or null. Signs the browser out of Firebase when done.
export async function exportLegacy() {
  const [{ initializeApp }, A, S] = await Promise.all([import(`${CDN}/firebase-app.js`), import(`${CDN}/firebase-auth.js`), import(`${CDN}/firebase-firestore.js`)]);
  const app = initializeApp(CONFIG, 'legacy');
  const auth = A.getAuth(app), db = S.getFirestore(app);
  const user = await new Promise((res) => { const off = A.onAuthStateChanged(auth, (u) => { off(); res(u); }); setTimeout(() => res(null), 8000); });
  if (!user) return null;
  const uid = user.uid;
  const list = async (name) => { try { return (await S.getDocs(S.collection(db, 'users', uid, name))).docs.map((d) => ({ id: d.id, ...plain(d.data()) })); } catch { return []; } };
  let progress = {};
  try { const snap = await S.getDoc(S.doc(db, 'users', uid, 'challengeProgress', 'state')); progress = (snap.exists() && plain(snap.data())) || {}; } catch { /* none */ }
  const data = {
    progress,
    notes: await list('notes'),
    flashcardSchedule: await list('flashcardSchedule'),
    quizAttempts: await list('quizAttempts'),
    teachingSessions: await list('teachingSessions'),
    profile: { displayName: user.displayName || '' },
  };
  return { data, user: { isAnonymous: user.isAnonymous, email: user.email || null }, finish: async () => { try { await A.signOut(auth); } catch { /* fine */ } try { localStorage.setItem(DONE, '1'); } catch { /* private mode */ } } };
}
