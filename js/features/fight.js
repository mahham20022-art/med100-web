// Mortal Rounds (formerly Medical Fight): five-question duels, live against someone online,
// or against the Med100 practice bot when no one is. (Recorded runs as opponents were removed
// on 23 Dec 2026: people mistook another player's saved run for the player.)
// Levels 1–5 with stars: win at your top level = +1 star, loss = −1 star (never below the level),
// 3 stars unlock the next level; past Level 5 stars keep counting. No real-world ranks.
// Nobody is live. Each finished fight is saved (questions, right/wrong,
// seconds per answer) and becomes an opponent for the next player at the
// same rank, replayed answer by answer. Win and you move up the ladder.
// Before real runs exist at a level, the opponent is the Med100 practice
// bot, and the screen says so. Runs, live rooms and who's online go through
// The Tract's edge server (fight-live.js; no Firebase). If it is unreachable,
// the fight still works against the bot and nothing is saved.
import { state } from '../state.js';
import { recordActivity } from '../core/activity.js';
import { esc } from '../core/dom.js';
import { track } from '../core/track.js';
import { getQuestionBank } from '../data/questions.js';
import { ICU_QUESTIONS } from '../data/icu/questions.js';
import { snapshot, write } from '../core/store.js';
import { createRoom, peekRoom, joinRoom, startRoom, sendAnswer, watchRoom, heartbeat, goOffline, watchOnline, watchInvites, declineRoom, playerId, reconnect, fetchRunsLive, saveRunLive } from './fight-live.js';

import { BOTS, STAGES, CELL, LOBBY_FOE, rivalOf, sheet, face, stageSrc, scene, big, hpBar, warm } from './stage.js';
import { withRetest, metBefore, logFight } from './learn.js';
import { can3d, mount, onHit, snap, drop } from './arena3d.js';

const ROUNDS = 5; // questions per fight
const RANKS = ['Level 1', 'Level 2', 'Level 3', 'Level 4', 'Level 5'];
// Stars needed to open the next level: two at Levels 1 and 2, three after. No star is lost at Level 1.
const UP = [2, 2, 3, 3, 3];
const STARS_UP = 3;
const TOP = RANKS.length - 1;
const starLine = (n, of = STARS_UP) => '★'.repeat(Math.min(n, of)) + '☆'.repeat(Math.max(0, of - n));
// Each level sets the question difficulty and the seconds per question.
const LEVELS = [
  { diff: ['Foundational'], secs: 20, blurb: 'Core facts' },
  { diff: ['Foundational', 'Intermediate'], secs: 15, blurb: 'Core + applied' },
  { diff: ['Intermediate'], secs: 12, blurb: 'Applied reasoning' },
  { diff: ['Intermediate', 'Advanced'], secs: 10, blurb: 'Harder cases' },
  { diff: ['Advanced'], secs: 8, blurb: 'Hardest, fastest' },
];
let STAGE = 0; // arena for the fight in progress: one per level
let LIMIT = 15; // seconds for the fight in progress (set from its level)
// ICU questions (audited Dec 2026) join the harder levels. Their explanations are HTML: keep the
// first ("Why") paragraph as plain text, and link the source to PubMed when an ID is given.
const ICU_DIFF = { easy: 'Intermediate', medium: 'Advanced', hard: 'Advanced' };
const plain = (h) => { const d = document.createElement('div'); d.innerHTML = String(h).split('<br><br>')[0]; return d.textContent.replace(/^Why[^:]*:\s*/, ''); };
let ICU_POOL = null;
const icuPool = () => ICU_POOL || (ICU_POOL = ICU_QUESTIONS.map((q) => {
  const pm = /PubMed (\d+)/.exec(q.ref || '');
  return { id: q.id, topicId: 'icu:' + q.topicSlug, topicTitle: 'ICU · ' + q.topic, system: 'ICU', stem: q.stem, options: q.options, correct: q.correct,
    difficulty: ICU_DIFF[q.difficulty] || 'Advanced', explanation: plain(q.explanation),
    src: q.ref ? { label: q.ref, url: pm ? `https://pubmed.ncbi.nlm.nih.gov/${pm[1]}/` : `https://pubmed.ncbi.nlm.nih.gov/?term=${encodeURIComponent(q.ref)}` } : null };
}));
const poolFor = (lv) => { const d = LEVELS[lv].diff; const p = bank().filter((q) => d.includes(q.difficulty)); return p.length >= 5 ? p : bank(); };
const LS = 'med100_fight';
const COUNTRIES = 'SA SD EG AE KW QA BH OM JO LB SY IQ YE LY TN DZ MA PS IN PK BD LK NP AF IR TR NG GH KE ET TZ UG ZA SO ER DJ GB IE US CA AU NZ DE FR IT ES PT NL BE CH AT SE NO DK FI PL RO GR UA RU MY ID SG PH CN JP KR BR MX AR CO CL PE'.split(' ');

const bank = () => [...getQuestionBank(), ...icuPool()];
// Who am I in live play: the signed-in uid, or an anonymous id kept in this browser.
const PLAYER = () => ({ uid: playerId(state.user) });
// Friend challenges travel in the link itself: no server needed.
const b64 = (o) => btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64 = (x) => JSON.parse(decodeURIComponent(escape(atob(x.replace(/-/g, '+').replace(/_/g, '/')))));
function readChallenge() {
  try {
    const m = location.hash.match(/[?&]c=([A-Za-z0-9_-]+)/); if (!m) return null;
    const o = unb64(m[1]), ok = new Set(bank().map((q) => `${q.topicId}:${q.id}`));
    if (!Array.isArray(o.q) || o.q.length !== 5 || !o.q.every((k) => ok.has(k)) || !Array.isArray(o.a) || o.a.length !== 5) return null;
    const answers = o.a.map(([c, t]) => ({ c: !!c, t: Math.min(15000, Math.max(300, t | 0)) }));
    return { friend: true, nick: String(o.n || 'A friend').slice(0, 18), country: /^[A-Z]{2}$/.test(o.c) ? o.c : '', tier: o.t | 0, qids: o.q, answers, score: answers.reduce((n, a) => n + (a.c ? 100 + Math.round(Math.max(0, 15000 - a.t) / 15000 * 100) : 0), 0) };
  } catch { return null; }
}
const qKey = (q) => `${q.topicId}:${q.id}`;
// Shared with the Daily Round screen.
export { bank, qKey, ansHash, flag, load as loadFighter, save as saveFighter, markSeen };
const flag = (cc) => cc === 'BOT' ? '🤖' : cc && cc.length === 2 ? String.fromCodePoint(...[...cc.toUpperCase()].map((c) => 127397 + c.charCodeAt(0))) : '🌍';
let regionNames = null;
const countryName = (cc) => { try { regionNames = regionNames || new Intl.DisplayNames(['en'], { type: 'region' }); return regionNames.of(cc); } catch { return cc; } };

function load() {
  let p = {}; try { p = JSON.parse(localStorage.getItem(LS) || '{}'); } catch { /* private mode */ }
  const remote = (snapshot().profile || {}).fight;
  if (remote && ((remote.tier | 0) > (p.tier | 0) || ((remote.tier | 0) === (p.tier | 0) && (remote.stars | 0) > (p.stars | 0)))) p = { ...p, ...remote };
  // No form before the first fight: a fighter name and a country guessed from the time zone,
  // both editable in the lobby.
  if (!p.nick) { p.nick = 'Dr ' + (1000 + Math.floor(Math.random() * 9000)); p.autoNick = true; }
  if (!p.country) p.country = tzCountry();
  return p;
}
const TZ = { 'Asia/Riyadh': 'SA', 'Africa/Khartoum': 'SD', 'Africa/Cairo': 'EG', 'Asia/Dubai': 'AE', 'Asia/Kuwait': 'KW', 'Asia/Qatar': 'QA', 'Asia/Bahrain': 'BH', 'Asia/Muscat': 'OM',
  'Asia/Amman': 'JO', 'Asia/Beirut': 'LB', 'Asia/Damascus': 'SY', 'Asia/Baghdad': 'IQ', 'Asia/Aden': 'YE', 'Africa/Tripoli': 'LY', 'Africa/Tunis': 'TN', 'Africa/Algiers': 'DZ',
  'Africa/Casablanca': 'MA', 'Asia/Gaza': 'PS', 'Asia/Hebron': 'PS', 'Asia/Kolkata': 'IN', 'Asia/Calcutta': 'IN', 'Asia/Karachi': 'PK', 'Asia/Dhaka': 'BD', 'Asia/Colombo': 'LK',
  'Asia/Kathmandu': 'NP', 'Asia/Kabul': 'AF', 'Asia/Tehran': 'IR', 'Europe/Istanbul': 'TR', 'Africa/Lagos': 'NG', 'Africa/Accra': 'GH', 'Africa/Nairobi': 'KE', 'Africa/Addis_Ababa': 'ET',
  'Africa/Dar_es_Salaam': 'TZ', 'Africa/Kampala': 'UG', 'Africa/Johannesburg': 'ZA', 'Africa/Mogadishu': 'SO', 'Europe/London': 'GB', 'Europe/Dublin': 'IE', 'Europe/Berlin': 'DE',
  'Europe/Paris': 'FR', 'Europe/Rome': 'IT', 'Europe/Madrid': 'ES', 'Europe/Amsterdam': 'NL', 'Asia/Kuala_Lumpur': 'MY', 'Asia/Jakarta': 'ID', 'Asia/Singapore': 'SG', 'Asia/Manila': 'PH',
  'America/New_York': 'US', 'America/Chicago': 'US', 'America/Denver': 'US', 'America/Los_Angeles': 'US', 'America/Toronto': 'CA', 'Australia/Sydney': 'AU' };
function tzCountry() { try { return TZ[Intl.DateTimeFormat().resolvedOptions().timeZone] || ''; } catch { return ''; } }
// The server marks answers right or wrong: it gets a hash of the option picked, not "I was right".
const enc = new TextEncoder();
async function ansHash(qid, text) {
  try { const d = new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode('med100:' + qid + '|' + text))); return [...d.slice(0, 6)].map((b) => b.toString(16).padStart(2, '0')).join(''); } catch { return ''; }
}
function save(p) {
  try { localStorage.setItem(LS, JSON.stringify(p)); } catch { /* private mode */ }
  const { nick, country, tier, stars, wins, fights, pick, muted, autoNick, board } = p;
  try { write([{ op: 'set', coll: 'profile', id: 'me', body: { fight: { nick, country, tier, stars, wins, fights, pick, muted, autoNick: !!autoNick, board: board !== false } }, merge: true }]); } catch { /* no account yet */ }
}

function shuffle(a) { return a.map((x) => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map((x) => x[1]); }

// ---- sound: a synthesised hit, a gong, and the call -----------------------
let ac = null;
function audio() { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); return ac; } catch { return null; } }
function boom(muted) {
  const a = !muted && audio(); if (!a) return;
  const t = a.currentTime, o = a.createOscillator(), g = a.createGain();
  o.type = 'sine'; o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(38, t + 0.5);
  g.gain.setValueAtTime(0.9, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.7);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + 0.75);
  [220, 331, 467].forEach((f, i) => {
    const o2 = a.createOscillator(), g2 = a.createGain();
    o2.type = 'triangle'; o2.frequency.value = f;
    g2.gain.setValueAtTime(0.0001, t + 0.05); g2.gain.exponentialRampToValueAtTime(0.18 / (i + 1), t + 0.09); g2.gain.exponentialRampToValueAtTime(0.0001, t + 1.8);
    o2.connect(g2).connect(a.destination); o2.start(t + 0.05); o2.stop(t + 1.9);
  });
}
/** A glove landing: a short burst of filtered noise over a low thump. */
function thud(muted, power = 1) {
  const a = !muted && audio(); if (!a) return;
  const t = a.currentTime, n = a.createBufferSource(), b = a.createBuffer(1, a.sampleRate * 0.16, a.sampleRate), d = b.getChannelData(0); for (let k = 0; k < d.length; k++) d[k] = (Math.random() * 2 - 1) * Math.exp(-k / (a.sampleRate * 0.022));
  const f = a.createBiquadFilter(), g = a.createGain(), o = a.createOscillator(), g2 = a.createGain(); n.buffer = b; f.type = 'lowpass'; f.frequency.value = 1500 + power * 900; g.gain.value = 0.42 * power;
  n.connect(f).connect(g).connect(a.destination); n.start(t); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(46, t + 0.13); g2.gain.setValueAtTime(0.75 * power, t); g2.gain.exponentialRampToValueAtTime(0.001, t + 0.24); o.connect(g2).connect(a.destination); o.start(t); o.stop(t + 0.26);
  try { if (navigator.vibrate) navigator.vibrate(Math.round(14 + power * 16)); } catch { /* none */ }
}
function tick(muted, good) {
  const a = !muted && audio(); if (!a) return;
  const t = a.currentTime, o = a.createOscillator(), g = a.createGain();
  o.type = 'square'; o.frequency.value = good ? 880 : 160;
  g.gain.setValueAtTime(0.08, t); g.gain.exponentialRampToValueAtTime(0.001, t + (good ? 0.12 : 0.3));
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + 0.35);
}
function call(text, muted) {
  if (muted || !('speechSynthesis' in window)) return;
  try {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-GB'; u.rate = 0.78; u.pitch = 0.2; u.volume = 1;
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  } catch { /* no voice */ }
}

// ---- runs ------------------------------------------------------------------
async function fetchRuns(tier) {
  try {
    const runs = await fetchRunsLive(tier);
    const me = PLAYER().uid;
    const ok = new Set(bank().map(qKey));
    return runs.filter((r) => r.uid !== me && Array.isArray(r.qids) && r.qids.length === ROUNDS && r.qids.every((k) => ok.has(k)) && Array.isArray(r.answers));
  } catch (e) { console.warn('[fight] runs not readable', e && e.message); return null; }
}
async function saveRun(run) {
  try { return await saveRunLive(run); } catch (e) { console.warn('[fight] run not saved', e && e.message); return false; }
}
// Questions you have already met in Mortal Rounds (last 400) are kept out of new fights
// until you have seen the whole pool for your level.
// The list travels with the account (profile.me.fightSeen), so a second phone or browser signed
// in to the same account does not meet the same five questions again.
const SEEN_K = 'med100_fight_seen';
const seenList = () => {
  let a = []; try { a = JSON.parse(localStorage.getItem(SEEN_K) || '[]'); } catch { /* private mode */ }
  const r = ((snapshot().profile || {}).fightSeen) || [];
  return [...new Set([...r, ...a])].slice(-400);
};
const seenSet = () => new Set(seenList());
function markSeen(qids) {
  const a = [...new Set([...seenList(), ...qids])].slice(-400);
  try { localStorage.setItem(SEEN_K, JSON.stringify(a)); } catch { /* private mode */ }
  try { write([{ op: 'set', coll: 'profile', id: 'me', body: { fightSeen: a }, merge: true }]); } catch { /* offline: kept locally */ }
}
function drawQs(lv) {
  const pool = poolFor(lv), seen = seenSet(), fresh = pool.filter((q) => !seen.has(qKey(q)));
  return shuffle(fresh.length >= ROUNDS ? fresh : pool).slice(0, ROUNDS);
}
// A recorded run is worth facing only if you have not already met its questions,
// and runs that share one question set count once.
function freshRuns(runs) {
  const seen = seenSet(), sets = new Set();
  return runs.filter((r) => {
    const k = [...r.qids].sort().join('|'); if (sets.has(k)) return false; sets.add(k);
    return r.qids.filter((q) => seen.has(q)).length <= 1;
  });
}
function botRun(tier, bot) {
  const qs = withRetest(drawQs(tier), poolFor(tier), tier, qKey); // one question from a week or more ago, if one is due
  const sec = LEVELS[tier].secs;
  const answers = qs.map(() => ({ c: Math.random() < bot.acc, t: Math.round(sec * (bot.pace[0] + Math.random() * (bot.pace[1] - bot.pace[0])) * 1000) }));
  return { bot: bot.id, nick: bot.name, country: 'BOT', tier, qids: qs.map(qKey), answers, score: scoreOf(answers) };
}
const pts = (a) => a && a.c ? 100 + Math.round(Math.max(0, LIMIT * 1000 - a.t) / (LIMIT * 1000) * 100) : 0;
const scoreOf = (answers) => answers.reduce((n, a) => n + pts(a), 0);
const ROOM_RE = /[?&]room=([A-Z0-9]{4})/;
// Recorded runs must never look live. (createdAt is a number since the Firebase move; the old
// Firestore check returned '' and the label vanished.)
const ago = (ts) => {
  const ms = typeof ts === 'number' ? ts : ts && typeof ts.toMillis === 'function' ? ts.toMillis() : 0;
  if (!ms) return 'recorded run, not live';
  const d = Math.floor((Date.now() - ms) / 86400000);
  return `recorded run from ${d <= 0 ? 'today' : d === 1 ? 'yesterday' : d + ' days ago'}, not live`;
};


// ---- result card: a 1080×1350 image for WhatsApp / Instagram ---------------
function loadImg(src) { return new Promise((ok, bad) => { const im = new Image(); im.onload = () => ok(im); im.onerror = bad; im.src = src; }); }
async function resultCard({ win, me, opp, a, b }) {
  const W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
  x.fillStyle = '#0b0d16'; x.fillRect(0, 0, W, H);
  const sy = 190, sh = 675, k = W / 320, still = snap(W, sh);
  try { await document.fonts.load('80px "Arena"'); } catch { /* falls back */ }
  const word = (t, y, size, a, b) => { x.save(); x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.font = `italic 800 ${size}px Arena, Impact, sans-serif`; x.shadowColor = 'rgba(0,0,0,.8)'; x.shadowBlur = 24; x.shadowOffsetY = 6; const g = x.createLinearGradient(0, y - size * 0.75, 0, y); g.addColorStop(0, a); g.addColorStop(1, b); x.fillStyle = g; x.fillText(t, W / 2, y); x.restore(); };
  word('MORTAL ROUNDS', 150, 132, '#ffffff', '#ffb14a');
  const [bg, sMe, sOpp] = still ? [] : await Promise.all([loadImg(stageSrc(STAGE)), loadImg(sheet('red')), loadImg(sheet(opp.bot || rivalOf(opp.nick)))]);
  if (still) x.drawImage(still, 0, sy); else x.drawImage(bg, 0, 0, 320, 200, 0, sy, W, sh);
  const frame = (img, col, row, side) => {
    const w = CELL.w * k, h = CELL.h * k, dx = 34 * k, dy = sy + 76 * k;
    x.save(); if (side === 'opp') { x.translate(W, 0); x.scale(-1, 1); }
    x.drawImage(img, col * CELL.w, row * CELL.h, CELL.w, CELL.h, dx, dy, w, h); x.restore();
  };
  // the loser is drawn first, so the winner stands in front
  if (still) { /* the 3D still has both fighters */ } else if (win) { frame(sOpp, 5, 4, 'opp'); frame(sMe, 2, 5, 'me'); } else { frame(sMe, 5, 4, 'me'); frame(sOpp, 2, 5, 'opp'); }
  word(win ? 'K.O.' : 'DEFEAT', sy + sh - 36, 170, win ? '#fff3c4' : '#e6ebf2', win ? '#ff7a2e' : '#8593a8');
  const row = (y, name, cc, pts, lead) => {
    x.fillStyle = lead ? '#1d2640' : '#121828'; x.fillRect(60, y, W - 120, 120);
    x.fillStyle = lead ? '#ffd25a' : '#3a4462'; x.fillRect(60, y, 10, 120);
    x.font = '700 54px system-ui,-apple-system,Segoe UI,sans-serif'; x.fillStyle = '#ffffff'; x.textBaseline = 'middle';
    x.fillText(`${flag(cc)}  ${name}`, 100, y + 60);
    x.font = '800 64px ui-monospace,Menlo,monospace'; x.fillStyle = lead ? '#ffd25a' : '#c8d2e4'; x.textAlign = 'right';
    x.fillText(String(pts), W - 100, y + 62); x.textAlign = 'left';
  };
  row(890, me.nick, me.country, a, a >= b); row(1025, opp.nick, opp.country, b, b > a);
  x.font = '600 44px system-ui,-apple-system,Segoe UI,sans-serif'; x.fillStyle = '#e8ecf4'; x.textAlign = 'center';
  x.fillText('Same 5 questions. Can you beat me?', W / 2, 1212);
  x.font = '600 34px ui-monospace,Menlo,monospace'; x.fillStyle = '#7d8aa0';
  x.fillText('med100.thetract.org  ·  free, from The Tract', W / 2, 1290);
  return new Promise((ok) => c.toBlob((bl) => ok(bl), 'image/png'));
}

// A live fight survives a reload or a closed app: it is kept here and picked up again.
const LIVE_KEY = 'med100_fight_live', LIVE_FOR = 4 * 60 * 1000, READ_SECS = 15, GONE_MS = 30000;
export function liveFight() { try { const s = JSON.parse(localStorage.getItem(LIVE_KEY)); return s && Date.now() - s.at < LIVE_FOR ? s : null; } catch { return null; } }
const keepLive = (s) => { try { s ? localStorage.setItem(LIVE_KEY, JSON.stringify({ ...s, at: Date.now() })) : localStorage.removeItem(LIVE_KEY); } catch { /* private mode */ } };

// ---- screen ----------------------------------------------------------------
export function renderFight(root) {
  let prof = load();
  prof.tier = Math.min(Math.max(prof.tier | 0, 0), RANKS.length - 1);
  let rank = Number.isInteger(prof.pick) ? Math.min(Math.max(prof.pick, 0), prof.tier) : prof.tier;
  const challenge = readChallenge();
  let shareMsg = '', draftNick = '', draftCc = '';
  const roomCode = (location.hash.match(ROOM_RE) || [])[1] || null;
  let room = null, roomHost = null, roomErr = '';
  let online = null, invites = [], presenceErr = '', unsubOnline = null, unsubInv = null, hb = null;
  function startPresence() {
    if (hb || !prof.nick || !prof.country) return;
    const beat = () => heartbeat(PLAYER(), me(), rank, phase !== 'lobby' && phase !== 'result').catch((e) => { if (inLive()) return; presenceErr = 'Live play server unreachable. The bots still work.'; online = online || []; paintOnline(); stopPresence(); });
    beat(); hb = setInterval(beat, 20000);
    try {
      unsubOnline = watchOnline(PLAYER().uid, (list) => { online = list; paintOnline(); }, () => { presenceErr = presenceErr || 'Could not load who is online.'; online = online || []; paintOnline(); });
      unsubInv = watchInvites(PLAYER().uid, (list) => { invites = list; paintInvites(); }, () => {});
    } catch { presenceErr = 'Online play is not available right now.'; }
  }
  // A hidden tab or a locked phone leaves the online list at once and comes back when shown.
  // In a live room or fight the player keeps their place: the connection is renewed on return.
  const inLive = () => !!room && (phase === 'room' || phase === 'intro' || phase === 'intro2' || phase === 'fight');
  const onVis = () => {
    if (inLive()) { if (!document.hidden) { reconnect().catch(() => {}); if (!hb) startPresence(); } return; }
    if (document.hidden) { stopPresence(); goOffline().catch(() => {}); } else if (phase === 'lobby' || phase === 'result') { startPresence(); }
  };
  const onNet = () => { if (inLive()) reconnect().catch(() => {}); };
  window.addEventListener('online', onNet);
  document.addEventListener('visibilitychange', onVis);
  function stopPresence() {
    if (hb) { clearInterval(hb); hb = null; }
    if (unsubOnline) { unsubOnline(); unsubOnline = null; }
    if (unsubInv) { unsubInv(); unsubInv = null; }
  }
  function onlineHtml() {
    if (!prof.nick || !prof.country) return '<p class="fx-small">Pick a fighter name and country to see who is online.</p>';
    if (online === null) return '<p class="fx-small">Looking for players online…</p>';
    const list = online.length ? `<ul class="fx-online">${online.map((p) => `<li><span class="fx-flag">${flag(p.country)}</span><div><b>${esc(p.nick)}</b><small>${RANKS[p.rank | 0] || ''}${p.busy ? ' · in a fight' : ' · online'}</small></div>
      <button class="btn btn-signal btn-sm" data-invite="${esc(p.uid)}" data-nick="${esc(p.nick)}" ${p.busy ? 'disabled' : ''}>Fight</button></li>`).join('')}</ul>` :
      '<p class="fx-small">No one else is online right now. Fight a bot below, or send a friend a live link.</p>';
    return list + (presenceErr ? `<p class="fx-small">${esc(presenceErr)}</p>` : '');
  }
  function paintOnline() { const el = root.querySelector('#fx-onl'); if (el) el.innerHTML = onlineHtml(); }
  function invitesHtml() {
    return invites.map((r) => `<div class="fx-invite"><span class="fx-flag">${flag(r.host.country)}</span><div><strong>${esc(r.host.nick)} wants to fight you</strong><small>Live · 5 questions</small></div>
      <button class="btn btn-signal btn-sm" data-accept="${r.code}">Accept</button><button class="btn btn-ghost btn-sm" data-decline="${r.code}">No</button></div>`).join('');
  }
  function paintInvites() {
    const el = root.querySelector('#fx-inv'); if (el) el.innerHTML = invitesHtml();
    if (invites.length && (phase === 'lobby' || phase === 'result')) { tick(muted, true); try { navigator.vibrate && navigator.vibrate(120); } catch { /* none */ } }
  }   // room: { code, role: 'ah'|'ag', unsub, data }
  if (roomCode) peekRoom(roomCode).then((d) => { roomHost = d ? d.host : false; if (phase === 'lobby') draw(); }).catch(() => { roomHost = false; roomErr = 'Live play server unreachable right now.'; if (phase === 'lobby') draw(); });
  let pending = [], starNote = '', tierBefore = 0, muted = !!prof.muted, timer = null, phase = 'lobby', opp = null, qs = [], i = 0, mine = [], picked = null, t0 = 0, oppShown = false, saved = null, finishCalled = false;
  let roundAt = 0, oppHere = true, goneAt = 0, waitFrom = 0, nextAt = 0, liveTick = null;

  // What a reload needs to carry on: the room, the shuffled options, the answers so far, the clock.
  function remember() {
    if (!room) return;
    const base = { code: room.code, role: room.role, to: room.to || null, toNick: room.toNick || '' };
    if (phase === 'room') keepLive({ ...base, step: 'room' });
    else if (opp && opp.live && phase !== 'result') keepLive({ ...base, step: 'fight', opp: { ...opp, answers: opp.answers }, order, i, mine, picked, roundAt });
  }
  let order = [];
  // Live rounds stay together: when both have answered, the next round starts by itself. An opponent
  // who loses the connection has 30 s to come back before the round is called.
  function liveClock() {
    if (liveTick) return;
    liveTick = setInterval(() => {
      if (phase !== 'fight' || !opp || !opp.live) return;
      const now = Date.now(), st = root.querySelector('#fx-oppst'), btn = root.querySelector('#fx-next'), oa = opp.answers[i];
      if (!oa && !oppHere && st && now - goneAt > 2500) st.textContent = `${opp.nick} lost the connection… ${Math.max(0, Math.ceil((GONE_MS - (now - goneAt)) / 1000))}s`;
      if (picked === null) return;
      if (!oa) {
        const late = now - waitFrom > (LIMIT + READ_SECS + 12) * 1000, gone = !oppHere && now - goneAt > GONE_MS && now - waitFrom > 2000;
        if (late || gone) { opp.answers[i] = { c: false, t: LIMIT * 1000, guess: true }; draw(); }
        return;
      }
      if (!nextAt) nextAt = now + READ_SECS * 1000;
      if (btn) btn.textContent = `${i === ROUNDS - 1 ? 'See the result' : 'Next round'} · ${Math.max(0, Math.ceil((nextAt - now) / 1000))}`;
      if (now >= nextAt) goNext();
    }, 250);
  }
  function goNext() {
    nextAt = 0;
    if (picked === null || phase !== 'fight') return;
    if (i >= ROUNDS - 1) { finish(); return; }
    i++; picked = null; draw(); startClock(); remember();
    if (i === ROUNDS - 1 && !finishCalled) {
      finishCalled = true;
      const ahead = scoreOf(mine) > scoreOf(opp.answers.slice(0, i));
      boom(muted); call(ahead ? 'Final blow!' : 'Last chance.', muted);
    }
  }
  function resume(v) {
    room = { code: v.code, role: v.role, to: v.to, toNick: v.toNick, data: null };
    if (v.step === 'fight') {
      opp = v.opp; order = v.order; i = v.i; mine = v.mine; picked = v.picked; seenAtStart = seenSet(); saved = null; finishCalled = i === ROUNDS - 1;
      STAGE = Math.min(Math.max(opp.lvl | 0, 0), 4); LIMIT = LEVELS[STAGE].secs; warm(foe(), STAGE);
      qs = arrange(opp.qids, order); pending = [];
      mine.forEach((a, k) => { if (a.h) sendAnswer(room.code, room.role, k, a).catch(() => {}); });
      waitFrom = Date.now(); fightNo++; phase = 'fight'; draw();
      if (picked === null) startClock(v.roundAt);
      liveClock(); track('fight/live-resume');
    } else { phase = 'room'; draw(); }
    startPresence();
    room.unsub = watchRoom(room.code, onRoom, () => {});
  }
  const arrange = (qids, ord) => { const byKey = new Map(bank().map((q) => [qKey(q), q])); return qids.map((k, n) => { const q = byKey.get(k), o = ord[n]; return { ...q, options: o.map((x) => q.options[x]), correct: o.indexOf(q.correct) }; }); };

  const stop = () => { if (timer) { clearInterval(timer); timer = null; } };
  const me = () => ({ nick: prof.nick || 'You', country: prof.country || '' });

  function ladder() {
    return `<div class="fx-levels" role="radiogroup" aria-label="Choose your level">${RANKS.map((r, k) => {
      const locked = k > prof.tier, top = k === prof.tier;
      return `<button class="fx-lv${k === rank ? ' now' : ''}${k < prof.tier ? ' done' : ''}${locked ? ' locked' : ''}" data-rank="${k}" role="radio" aria-checked="${k === rank}" ${locked ? 'aria-disabled="true"' : ''}>
      <span class="lv-n">LV${k + 1}</span><span class="lv-t"><b>${r}</b><small>${LEVELS[k].blurb} · ${LEVELS[k].secs}s</small></span>
      ${locked ? '<span class="lv-lock" aria-label="Locked">🔒</span>' : top ? `<span class="lv-stars" aria-label="${prof.stars | 0} stars">${k === TOP ? `★ ${prof.stars | 0}` : starLine(prof.stars | 0, UP[prof.tier])}</span>` : '<span class="lv-ok">✓</span>'}</button>`;
    }).join('')}</div>`;
  }

  function lobby() {
    const need = !prof.nick || !prof.country;
    const hero = `<div class="cb x3 fx-hero">${scene(rank, LOBBY_FOE[rank])}
      <div class="cb-stage">${STAGES[rank]}</div>
      <div class="cb-text">${big('Mortal Rounds', 'logo')}</div></div>`;
    view = { foe: LOBBY_FOE[rank], stage: rank, scene: 'hero', key: 'hero' + rank };
    return `<div id="fx-inv">${invitesHtml()}</div>${hero}<div class="page-heading"><span class="page-eyebrow">Mortal Rounds · medical quiz duels</span><h2>Challenge doctors and medical students worldwide.</h2>
      <p>Five questions, one opponent. Pick someone who is online and fight live, or fight one of the three bots. Same questions for both of you. Win at your top level to earn a star: two open Level 2 and Level 3, three after that. You never lose a star at Level 1.</p></div>
      ${ladder()}
      <section class="panel fx-card fx-onl-card"><div class="panel-head"><h3><i class="fx-dot"></i>Online now</h3></div><div id="fx-onl">${onlineHtml()}</div></section>
      <section class="panel fx-card">
        ${need ? `<div class="fx-form">
          <label>Fighter name<input id="fx-nick" maxlength="18" placeholder="e.g. Dr Sara" value="${esc(prof.nick || draftNick)}"></label>
          <label>Country<select id="fx-cc"><option value="">Choose…</option>${COUNTRIES.map((c) => `<option value="${c}"${(prof.country || draftCc) === c ? ' selected' : ''}>${flag(c)} ${esc(countryName(c))}</option>`).join('')}</select></label>
          <p class="fx-small">Other players see this name and flag, never your email.</p></div>` :
          `<div class="fx-me"><span class="fx-flag">${flag(prof.country)}</span><div><strong>${esc(prof.nick)}</strong><small>${RANKS[prof.tier]} · ${prof.tier === TOP ? '★ ' + (prof.stars | 0) : starLine(prof.stars | 0, UP[prof.tier])} · ${prof.wins | 0} wins</small></div><button class="btn btn-ghost btn-sm" id="fx-edit">Edit</button></div>`}
        ${roomCode ? (roomHost ? `<div class="fx-chal"><span class="fx-flag">${flag(roomHost.country)}</span><div><strong>${esc(roomHost.nick)} is waiting in room ${roomCode}</strong><small>Live: you both play the same 5 questions now.</small></div></div>
        <button class="btn btn-signal" id="fx-join">Join the live fight</button>` : roomHost === false ? `<p class="fx-small">Room ${roomCode} was not found or has closed. ${esc(roomErr)}</p>` : `<p class="fx-small">Opening room ${roomCode}…</p>`) : ''}
        ${challenge ? `<div class="fx-chal"><span class="fx-flag">${flag(challenge.country)}</span><div><strong>${esc(challenge.nick)} challenged you</strong><small>Their score: ${challenge.score}. Same 5 questions.</small></div></div>
        <button class="btn btn-signal" id="fx-accept">Accept the challenge</button>` : ''}
        <button class="btn btn-primary" id="fx-live">Play a friend live</button>
        <h3 class="fx-bots-h">Or fight a bot · Level ${rank + 1}</h3>
        <div class="fx-bots">${BOTS.map((b) => `<button class="fx-bot ${b.id}" data-bot="${b.id}"><img src="${face(b.id)}" alt=""><span><b>${b.name}</b><small>${b.line}</small></span><em>${b.level}</em></button>`).join('')}</div>
        ${prof.tier > 0 && rank === prof.tier ? '<p class="fx-small">Beating Pixel earns no star after Level 1. Cortex and Omega do.</p>' : ''}
        ${roomErr ? `<p class="fx-small fx-err">${esc(roomErr)}</p>` : ''}
        <button class="fx-mute" id="fx-mute">${muted ? 'Sound off' : 'Sound on'}</button>
      </section>
      <a class="panel fx-card fx-daily-card" href="#/daily"><b>📅 Daily Round #${Math.floor(Date.now() / 864e5) - 20810}</b><span>Same 5 questions for every doctor today. One try, then see where you rank.</span></a>
      <section class="panel fx-card fx-hs-card"><div class="panel-head"><h3>🏆 High scores</h3><a href="#/board">See the board</a></div>
        <p class="fx-small">Your best round this week, against everyone. Countries too.</p>
        <label class="fx-toggle"><input type="checkbox" id="fx-board" ${prof.board === false ? '' : 'checked'}> Show my name and flag on the board</label></section>
      <p class="fx-small">Want to play a friend? Finish a fight, then tap "Challenge a friend". They get the same five questions against your run.</p>
      <p class="fx-small">${ROUNDS} questions. A right answer scores 100, plus up to 100 for speed. Only live players are people. With no one online, you can fight Pixel, Cortex or Omega. They are bots, and marked as bots.</p><p class="fx-small" style="opacity:.6">Rounds v42</p>`;
  }

  // ---- the cabinet: HUD + stage + overlay text ----
  function hp(points) { return Math.max(0, 100 - Math.round(points / 10)); }
  const botPick = () => BOTS.find((b) => b.id === prof.bot) || BOTS[0];
  const foe = () => opp.bot || rivalOf(opp.nick);
  function cabinet({ myPts, oppPts, poseMe = 'idle', poseOpp = 'idle', text = '', fx = '', clock = '', extra = '', wasMy = myPts, wasOpp = oppPts }) {
    const hits = `${/spark-opp/.test(fx) ? '<div class="cb-hit at-opp"></div>' : ''}${/spark-me/.test(fx) ? `<div class="cb-hit at-me${/spark-opp/.test(fx) ? ' late' : ''}"></div>` : ''}`;
    return `<div class="cb x3 ${can3d() ? 'gl' : ''} ${fx}" id="cb">${scene(STAGE, foe(), `p-${poseMe}`, `p-${poseOpp}`, hits)}
      <div class="cb-hud">
        <div class="cb-side me"><img class="cb-face" src="${face('red')}" alt=""><div class="cb-name">${flag(me().country)} <b>${esc(me().nick)}</b></div>${hpBar('me', hp(oppPts), hp(wasOpp))}</div>
        <div class="cb-clock" id="fx-clock">${clock}</div>
        <div class="cb-side opp"><img class="cb-face" src="${face(foe())}" alt=""><div class="cb-name">${!opp.live && !opp.bot ? '<small class="cb-rec">REPLAY</small> ' : ''}<b>${esc(opp.nick)}</b>${opp.bot ? ' <small class="cb-rec">BOT</small>' : ` ${flag(opp.country)}`}</div>${hpBar('opp', hp(myPts), hp(wasMy))}</div>
      </div>
      ${extra}
      <div class="cb-text" id="cb-text">${text ? big(text) : ''}</div>
      <div class="cb-score"><span>${myPts}</span><span>${oppPts}</span></div>
    </div>`;
  }

  function arena() {
    const q = qs[i];
    const myPts = scoreOf(mine), oppPts = scoreOf(opp.answers.slice(0, i + (picked !== null ? 1 : 0)));
    const oa = opp.answers[i], last = i === ROUNDS - 1;
    let poseMe = 'idle', poseOpp = 'idle', text = '', fx = '';
    if (picked !== null) {
      const mc = mine[i].c;
      const crit = mc && mine[i].t < 4000, swing = i % 2 ? 'kick' : 'punch';
      if (mc) {
        // a fast answer is a kick; if they were right too, they hit back
        poseMe = crit ? 'kick' : 'punch'; poseOpp = 'hit'; text = crit ? 'Critical hit' : 'Hit'; fx = 'shake spark-opp';
        if (oa && oa.c) { poseMe += '-hit'; poseOpp = `hit-${swing}`; fx += ' spark-me'; }
      } else if (oa && oa.c) { poseMe = 'hit'; poseOpp = swing; text = 'Hit taken'; fx = 'shake spark-me'; }
      else if (oa) text = 'Both miss';
    } else if (last) {
      text = myPts > scoreOf(opp.answers.slice(0, i)) ? 'Final blow' : 'Last chance';
      fx = 'flash';
    }
    let extra = '';
    if (picked !== null) {
      if (mine[i].c) extra += `<div class="cb-dmg at-opp">-${pts(mine[i])}</div>`;
      if (oa && oa.c) extra += `<div class="cb-dmg at-me${mine[i].c ? ' late' : ''}">-${pts(oa)}</div>`;
      let combo = 0; for (let k = i; k >= 0 && mine[k] && mine[k].c; k--) combo++;
      if (combo >= 2) extra += `<div class="cb-combo">${big(`${combo} hit combo`, 'ice')}</div>`;
    }
    // what the 3D fighters do: my move at once, theirs when their answer is in
    const mine3 = picked !== null && mine[i].c ? (mine[i].t < 4000 ? ['high', 'side', 'round'][i % 3] : ['combo', 'heavy'][i % 2]) : null, theirs3 = picked !== null && oa && oa.c ? ['combo', 'side', 'heavy', 'high', 'combo'][i] : null;
    if (picked === null) { view = { scene: 'idle', key: `f${fightNo}q${i}` }; acted = ''; }
    else if (!oa) { if (mine3) { view = { scene: 'trade', a: mine3, key: `f${fightNo}a${i}` }; acted = 'a'; } }
    else if (acted === 'a') { if (theirs3) view = { scene: 'trade', b: theirs3, key: `f${fightNo}b${i}` }; }
    else view = { scene: 'trade', a: mine3, b: theirs3, key: `f${fightNo}t${i}` };
    Object.assign(view, { foe: foe(), stage: STAGE });
    return `${cabinet({ myPts, oppPts, poseMe, poseOpp, text, fx: fx + (picked === null ? ' live' : ''), clock: picked !== null ? '' : LIMIT, extra, wasMy: scoreOf(mine.slice(0, i)), wasOpp: scoreOf(opp.answers.slice(0, i)) })}
      <div class="fx-meta"><span>ROUND ${i + 1}/${ROUNDS}</span><span id="fx-oppst">${picked !== null ? (!oa ? `waiting for ${esc(opp.nick)}…` : oa.c ? `${esc(opp.nick)} ✓ ${(oa.t / 1000).toFixed(1)}s` : `${esc(opp.nick)} ✗`) : (opp.live && oa ? `${esc(opp.nick)} answered` : '')}</span></div>
      <section class="panel fx-q"><p class="fx-stem">${esc(q.stem)}</p>
        <div class="fx-opts">${q.options.map((o, k) => {
          let cls = '';
          if (picked !== null) cls = k === q.correct ? ' right' : k === picked ? ' wrong' : ' dim';
          return `<button class="fx-opt${cls}" data-k="${k}" ${picked !== null ? 'disabled' : ''}><span class="fx-key">${'ABCD'[k]}</span>${esc(o)}</button>`;
        }).join('')}</div>
        ${picked !== null ? `${again(q)}<p class="fx-expl">${esc(q.explanation || '')}</p>${q.src ? `<p class="q-src">Source: <a href="${esc(q.src.url)}" target="_blank" rel="noopener">${esc(q.src.label)}</a></p>` : ''}<button class="btn btn-primary" id="fx-next" ${oa ? '' : 'disabled'}>${!oa ? `Waiting for ${esc(opp.nick)}…` : last ? 'See the result' : 'Next round'}</button>` : ''}
      </section>
      <button class="fx-quit" id="fx-quit">Leave the fight</button>`;
  }

  function again(q) { // a planned repeat: tell them how they did last time, only after they answer
    const m = metBefore(qKey(q)); if (!m) return '';
    const now = mine[i].c; return `<p class="fx-again-note ${now ? 'up' : ''}">You met this ${m.days} days ago and got it ${m.right ? 'right' : 'wrong'}. ${now ? (m.right ? 'Still yours.' : 'Now you have it.') : (m.right ? 'It slipped: read it once more.' : 'Read this one again.')}</p>`;
  }

  function result() {
    const a = scoreOf(mine), b = scoreOf(opp.answers);
    const ta = mine.reduce((n, x) => n + x.t, 0), tb = opp.answers.reduce((n, x) => n + x.t, 0);
    const win = a > b || (a === b && ta < tb);
    view = { foe: foe(), stage: STAGE, scene: 'end', win, key: `f${fightNo}end` };
    return `${cabinet({ myPts: a, oppPts: b, poseMe: win ? 'win' : 'ko', poseOpp: win ? 'ko' : 'win', text: win ? 'K.O.' : 'Defeat', fx: win ? 'end shake flash ko' : 'end lost', extra: win ? `<div class="cb-confetti">${'<i></i>'.repeat(28)}</div>` : '' })}
      <div id="fx-inv">${invitesHtml()}</div>
      <section class="panel fx-res ${win ? 'win' : 'lose'}"><div class="fx-big">${win ? 'You win' : 'You lose'}</div>
      <div class="fx-line">${a} – ${b}</div>
      <p>${opp.live ? (win ? `You beat ${esc(opp.nick)} live.` : `${esc(opp.nick)} wins this one. Rematch?`) : opp.friend ? (win ? `You beat ${esc(opp.nick)}'s run.` : `${esc(opp.nick)} wins this one.`) : (starNote || (win ? 'Nice fight.' : 'Missed questions are the ones to read up on.'))}</p>${!opp.friend && !opp.live && starNote && !win ? '<p class="fx-small">Missed questions are the ones to read up on.</p>' : ''}
      <button class="btn btn-primary" id="fx-share">Share your result · challenge a friend</button>
      <p class="fx-small" id="fx-sharemsg" aria-live="polite">${esc(shareMsg)}</p>
      <p class="fx-small">${saved === true ? 'Your score counts on the high-score board.' : saved === false ? 'Your score could not be saved this time.' : ''} <a href="#/board">High scores</a></p>
      <button class="btn btn-signal" id="fx-again">${opp.live ? 'Back to who’s online' : `Fight ${esc(opp.nick)} again`}</button>
      <button class="btn btn-ghost" id="fx-lobby">Back</button></section>`;
  }

  let seenAtStart = new Set();
  let view = null, acted = '', fightNo = 0;
  function draw() {
    // No bottom bar during a fight: it sat over the Next button and one stray tap ended the match.
    document.body.classList.toggle('in-fight', phase === 'intro' || phase === 'intro2' || phase === 'fight');
    if (phase === 'lobby' && !hb) setTimeout(startPresence, 0);
    root.innerHTML = `<div class="fx">${phase === 'lobby' ? lobby() : phase === 'room' ? roomScreen() : phase === 'search' ? `${ladder()}<div class="fx-search"><div class="fx-pulse"></div>${botPick().name} is getting ready · ${RANKS[rank]}…</div>` : phase === 'intro' ? intro(1) : phase === 'intro2' ? intro(2) : phase === 'fight' ? arena() : result()}</div>`;
    wire();
    const cb = root.querySelector('.cb'); if (cb && view) mount(cb, view, () => { if (phase !== 'gone') draw(); });
  }

  function roomScreen() {
    const d = room && room.data, link = `${location.origin}${location.pathname}#/fight?room=${room.code}`;
    const other = d && (room.role === 'ah' ? d.guest : d.host);
    return `<section class="panel fx-room"><span class="page-eyebrow">Live room</span>
      <div class="fx-code">${room.code.split('').map((ch) => `<b>${ch}</b>`).join('')}</div>
      ${other ? `<p><b>${flag(other.country)} ${esc(other.nick)}</b> is in. Starting…</p>` : room.to ? `<div class="fx-search"><div class="fx-pulse"></div>Waiting for ${esc(room.toNick)} to accept…</div>` : room.role === 'ah' ? `<p>Send this to your friend. The fight starts the moment they join.</p>
      <button class="btn btn-signal" id="fx-roomshare">Send the room link</button><p class="fx-small" id="fx-roommsg" aria-live="polite"></p>
      <div class="fx-search"><div class="fx-pulse"></div>Waiting for your friend…</div>` : '<div class="fx-search"><div class="fx-pulse"></div>Joining…</div>'}
      <button class="btn btn-ghost" id="fx-leave">Cancel</button></section>`;
  }

  function onRoom(d) {
    if (!room) return;
    room.data = d;
    if (!d) { roomErr = 'The room closed.'; endRoom(); phase = 'lobby'; draw(); return; }
    if (d.state === 'declined') { roomErr = `${room.toNick || 'They'} said no this time.`; endRoom(); phase = 'lobby'; draw(); return; }
    const other = room.role === 'ah' ? d.guest : d.host;
    if (phase === 'room') {
      draw();
      if (room.role === 'ah' && d.guest && d.state === 'wait') startRoom(room.code).catch(() => {});
      if (d.state === 'go' && other) begin({ live: true, friend: true, nick: other.nick, country: other.country, qids: d.qids, lvl: d.lvl | 0, answers: [] });
      return;
    }
    if (opp && opp.live) {
      const side = room.role === 'ah' ? 'ag' : 'ah', theirs = d[side] || {};
      if (d.here) { const on = !!d.here[side]; if (oppHere && !on) goneAt = Date.now(); if (!oppHere && on) { const st = root.querySelector('#fx-oppst'); if (st && !opp.answers[i]) st.textContent = picked !== null ? `waiting for ${opp.nick}…` : `${opp.nick} is back`; } oppHere = on; }
      let changed = false;
      for (let k = 0; k < ROUNDS; k++) if (theirs[k] && (!opp.answers[k] || opp.answers[k].guess)) { opp.answers[k] = { c: !!theirs[k].c, t: theirs[k].t | 0 }; changed = true; }
      if (changed && phase === 'fight') {
        if (picked !== null) draw();
        else if (opp.answers[i]) { const st = root.querySelector('#fx-oppst'); if (st) st.textContent = `${opp.nick} answered`; const o = root.querySelector('.cb-spr.opp'); if (o) o.classList.add('ready'); tick(muted, true); }
        remember();
      }
    }
  }
  function leaveRoom() { if (room && room.unsub) room.unsub(); room = null; }
  const endRoom = () => { keepLive(null); leaveRoom(); }; // finished or cancelled: nothing to come back to

  function intro(step) {
    view = { foe: foe(), stage: STAGE, scene: step === 2 ? 'versus' : 'enter', key: `f${fightNo}i${step}` };
    return `${cabinet({ myPts: 0, oppPts: 0, text: step === 2 ? 'Fight' : 'Round 1', fx: step === 2 ? 'flash' : 'enter', extra: step === 1 ? `<div class="cb-stage">${STAGES[STAGE]}</div>` : '' })}
      <div class="fx-vsline"><span>${flag(me().country)} <b>${esc(me().nick)}</b> · ${opp.live ? 'live' : opp.friend ? 'friend challenge' : RANKS[rank]}</span><em>VS</em>
      <span>${opp.bot ? `<b>${esc(opp.nick)}</b> · ${botPick().level.toLowerCase()} bot, not a person` : opp.live ? `${flag(opp.country)} <b>${esc(opp.nick)}</b> · live now` : opp.friend ? `${flag(opp.country)} <b>${esc(opp.nick)}</b> · their run` : `${flag(opp.country)} <b>${esc(opp.nick)}</b> · ${ago(opp.createdAt)}`}</span></div>`;
  }

  function startClock(from) {
    stop(); roundAt = from || Date.now(); t0 = performance.now() - (Date.now() - roundAt); oppShown = false;
    timer = setInterval(() => {
      const el = root.querySelector('#fx-clock'); if (!el) return;
      const left = Math.max(0, LIMIT - (performance.now() - t0) / 1000);
      const n = Math.ceil(left); if (el.dataset.n !== String(n)) { el.dataset.n = n; const cbx = root.querySelector('#cb'); if (cbx) cbx.classList.toggle('danger', left < 5); if (left < 5 && n > 0) tick(muted, false); el.textContent = n; }
      const oa = opp.answers[i];
      if (!oppShown && picked === null && oa && !opp.live && performance.now() - t0 >= oa.t) { oppShown = true; const st = root.querySelector('#fx-oppst'); if (st) st.textContent = `${opp.nick} answered`; const o = root.querySelector('.cb-spr.opp'); if (o) { o.classList.add('ready'); } tick(muted, true); }
      if (left <= 0 && picked === null) answer(-1);
    }, 100);
  }

  function answer(k) {
    if (picked !== null) return;
    const q = qs[i], t = Math.min(LIMIT * 1000, Math.round(performance.now() - t0)), c = k === q.correct;
    stop(); picked = k; const mineA = { c, t }; mine.push(mineA);
    const hashed = ansHash(qKey(q), q.options[k]).then((h) => { mineA.h = h; return h; }); pending.push(hashed);
    if (opp.live && room) {
      const code = room.code, role = room.role, at = i;
      hashed.then((h) => sendAnswer(code, role, at, { c, t, h })).catch(() => {});
      waitFrom = Date.now(); nextAt = 0; hashed.then(remember);
    }
    tick(muted, c);
    if (i === ROUNDS - 1 && c && scoreOf(mine) > scoreOf(opp.answers.slice(0, ROUNDS))) boom(muted);
    draw();
  }

  async function begin(vs) {
    if (!vs && room) endRoom();
    shareMsg = '';
    if (vs) { opp = vs; track(vs.live ? 'fight/live-start' : 'fight/challenge-accepted'); }
    else {
      phase = 'search'; draw(); track('fight/search');
      await new Promise((r) => setTimeout(r, 900));
      if (phase !== 'search') return;
      opp = botRun(rank, botPick());
    }
    STAGE = Math.min(Math.max((opp.live ? opp.lvl : opp.friend ? opp.tier : rank) | 0, 0), 4);
    LIMIT = LEVELS[STAGE].secs; warm(foe(), STAGE);
    seenAtStart = seenSet(); markSeen(opp.qids);
    // options shuffled per player: many bank questions list the right answer first
    const byId = new Map(bank().map((q) => [qKey(q), q]));
    order = opp.qids.map((k) => shuffle(byId.get(k).options.map((_, n) => n))); qs = arrange(opp.qids, order);
    i = 0; mine = []; pending = []; picked = null; saved = null; finishCalled = false; oppHere = true; goneAt = 0; nextAt = 0; roundAt = 0;
    if (opp.live) liveClock();
    fightNo++; phase = 'intro'; draw(); boom(muted); call('Round one. Fight!', muted);
    setTimeout(() => { if (phase === 'intro') { phase = 'intro2'; draw(); boom(muted); } }, 1300);
    setTimeout(() => { if (phase === 'intro2') { phase = 'fight'; draw(); startClock(); remember(); } }, 2300);
  }

  async function finish() {
    const a = scoreOf(mine), b = scoreOf(opp.answers);
    const ta = mine.reduce((n, x) => n + x.t, 0), tb = opp.answers.reduce((n, x) => n + x.t, 0);
    const win = a > b || (a === b && ta < tb), tier = rank; tierBefore = prof.tier;
    prof.fights = (prof.fights | 0) + 1;
    starNote = '';
    if (!opp.friend) {
      if (win) prof.wins = (prof.wins | 0) + 1;
      if (rank === prof.tier) {
        if (opp.bot === 'pixel' && prof.tier > 0) starNote = win ? 'Warm-up win. Pixel gives stars at Level 1 only: try Cortex.' : 'A warm-up costs no star.';
        else if (win) {
          prof.stars = (prof.stars | 0) + 1;
          if (prof.tier < TOP && prof.stars >= UP[prof.tier]) { prof.tier += 1; prof.stars = 0; rank = prof.tier; starNote = `LEVEL UP! <b>${RANKS[prof.tier]}</b> unlocked: harder questions, ${LEVELS[prof.tier].secs} seconds each.`; }
          else starNote = prof.tier === TOP ? `+1 star · <b>★ ${prof.stars}</b> at Level 5.` : `+1 star · <b>${starLine(prof.stars, UP[prof.tier])}</b> · ${UP[prof.tier] - prof.stars} more to ${RANKS[prof.tier + 1]}.`;
        } else if (prof.tier > 0 && (prof.stars | 0) > 0) { prof.stars -= 1; starNote = `−1 star · ${prof.tier === TOP ? '★ ' + prof.stars : starLine(prof.stars, UP[prof.tier])}. Win the next one to get it back.`; }
      } else if (win) starNote = `Practice win at ${RANKS[rank]}. Stars come from your top level (${RANKS[prof.tier]}).`;
      prof.pick = rank;
    }
    logFight(qs.map((q, k) => ({ qid: qKey(q), d: q.difficulty === 'Foundational' ? 0 : q.difficulty === 'Intermediate' ? 1 : 2, c: mine[k] && mine[k].c ? 1 : 0 })), STAGE, seenAtStart);
    save(prof); recordActivity();
    track(`fight/${win ? 'win' : 'lose'}/${opp.live ? 'live' : opp.friend ? 'friend' : 'lv' + (tier + 1)}${opp.bot ? '-' + opp.bot : ''}`);
    phase = 'result'; endRoom(); draw();
    if (win) boom(muted);
    // Only fresh question sets are saved as runs: replaying a recorded run and saving it again
    // is how the same five questions kept coming back.
    // Replays (recorded runs, friend challenges) still count on the board, but are not kept as opponents.
    if (prof.nick && prof.country) {
      await Promise.all(pending).catch(() => {});
      saved = await saveRun({ uid: PLAYER().uid, nick: prof.nick, country: prof.country, tier: opp.live ? (opp.lvl | 0) : tier, qids: qs.map(qKey), answers: mine, score: a, replay: true, board: prof.board !== false });
      if (phase === 'result') draw();
    }
  }

  function wire() {
    const $ = (s) => root.querySelector(s);
    $('#fx-board') && ($('#fx-board').onchange = (e) => { prof.board = e.target.checked; save(prof); track(prof.board ? 'fight/board-on' : 'fight/board-off'); });
    $('#fx-mute') && ($('#fx-mute').onclick = () => { muted = !muted; prof.muted = muted; save(prof); draw(); });
    $('#fx-edit') && ($('#fx-edit').onclick = () => { prof.nick = ''; draw(); });
    root.querySelectorAll('[data-bot]').forEach((b) => { b.onclick = () => { if (!ready()) return; prof.bot = b.dataset.bot; save(prof); begin(); }; });
    root.querySelectorAll('.fx-opt').forEach((b) => b.addEventListener('click', () => answer(Number(b.dataset.k))));
    $('#fx-next') && ($('#fx-next').onclick = goNext);
    $('#fx-quit') && ($('#fx-quit').onclick = () => { stop(); endRoom(); track('fight/quit'); phase = 'lobby'; draw(); });
    $('#fx-again') && ($('#fx-again').onclick = () => begin());
    const ready = () => {
      const n = $('#fx-nick'), c = $('#fx-cc');
      if (n) { const v = n.value.trim().replace(/\s+/g, ' '); if (v.length < 2) { n.focus(); return false; } prof.nick = v.slice(0, 18); }
      if (c) { if (!c.value) { c.focus(); return false; } prof.country = c.value; }
      save(prof); audio(); startPresence(); return true;
    };
    $('#fx-live') && ($('#fx-live').onclick = async () => {
      if (!ready()) return;
      try {
        const qids = drawQs(rank).map(qKey);
        const code = await createRoom(PLAYER(), me(), qids, null, rank);
        room = { code, role: 'ah', data: null }; phase = 'room'; draw(); remember(); track('fight/live-create');
        room.unsub = watchRoom(code, onRoom, () => { roomErr = 'Lost the connection to the room.'; });
      } catch (e) { console.warn('[fight] live room', e && e.message); roomErr = 'Live play server unreachable right now.'; draw(); }
    });
    $('#fx-join') && ($('#fx-join').onclick = async () => {
      if (!ready()) return;
      try {
        room = { code: roomCode, role: 'ag', data: null }; phase = 'room'; draw();
        await heartbeat(PLAYER(), me(), rank, true); await joinRoom(roomCode, PLAYER(), me()); remember(); track('fight/live-join');
        room.unsub = watchRoom(roomCode, onRoom, () => {});
      } catch (e) { endRoom(); phase = 'lobby'; roomErr = 'Could not join the room.'; draw(); }
    });
    $('#fx-leave') && ($('#fx-leave').onclick = () => { endRoom(); phase = 'lobby'; draw(); });
    $('#fx-roomshare') && ($('#fx-roomshare').onclick = async () => {
      const url = `${location.origin}${location.pathname}#/fight?room=${room.code}`, text = `Mortal Rounds, live: join my room ${room.code}`;
      let msg = '';
      try { if (navigator.share) { await navigator.share({ title: 'Mortal Rounds', text, url }); msg = 'Sent. Waiting for them to join.'; } else { await navigator.clipboard.writeText(`${text} ${url}`); msg = 'Link copied. Paste it in WhatsApp.'; } }
      catch (e) { if (e && e.name === 'AbortError') return; msg = url; }
      const m = $('#fx-roommsg'); if (m) m.textContent = msg;
    });
    root.querySelectorAll('.fx-lv').forEach((b) => b.addEventListener('click', () => {
      if (b.classList.contains('locked')) { b.classList.add('nudge'); setTimeout(() => b.classList.remove('nudge'), 400); return; }
      const n = $('#fx-nick'), c = $('#fx-cc'); if (n) draftNick = n.value; if (c) draftCc = c.value;
      rank = Number(b.dataset.rank); prof.pick = rank; save(prof);
      if (phase === 'lobby') draw(); // arena, bots' level and star note follow the chosen level
    }));
    $('#fx-accept') && ($('#fx-accept').onclick = () => {
      const n = $('#fx-nick'), c = $('#fx-cc');
      if (n) { const v = n.value.trim().replace(/\s+/g, ' '); if (v.length < 2) { n.focus(); return; } prof.nick = v.slice(0, 18); }
      if (c) { if (!c.value) { c.focus(); return; } prof.country = c.value; }
      save(prof); audio(); begin(challenge);
    });
    $('#fx-share') && ($('#fx-share').onclick = async () => {
      const url = `${location.origin}${location.pathname}#/fight?c=${b64({ n: prof.nick, c: prof.country, t: rank, q: qs.map(qKey), a: mine.map((x) => [x.c ? 1 : 0, x.t]) })}`;
      const a = scoreOf(mine), b = scoreOf(opp.answers);
      const win = a > b || (a === b && mine.reduce((n, x) => n + x.t, 0) < opp.answers.reduce((n, x) => n + x.t, 0));
      const text = `I scored ${a} in Mortal Rounds on Med100. Same 5 questions, can you beat me?`;
      const m = $('#fx-sharemsg'); if (m) m.textContent = 'Preparing your card…';
      track('fight/challenge-sent');
      let file = null;
      try { const blob = await resultCard({ win, me: me(), opp, a, b }); file = new File([blob], 'medical-fight.png', { type: 'image/png' }); } catch { /* card is optional */ }
      try {
        if (file && navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], text: `${text} ${url}` }); shareMsg = 'Sent.'; }
        else if (navigator.share) { await navigator.share({ title: 'Mortal Rounds', text, url }); shareMsg = 'Sent.'; }
        else { await navigator.clipboard.writeText(`${text} ${url}`); shareMsg = 'Link copied. Paste it in WhatsApp.'; }
      } catch (e) { if (e && e.name === 'AbortError') { shareMsg = ''; } else shareMsg = 'Could not share. Copy this link: ' + url; }
      if (m) m.textContent = shareMsg;
      if (file && !shareMsg.startsWith('Sent')) {
        const u = URL.createObjectURL(file), link = document.createElement('a');
        link.href = u; link.download = 'medical-fight.png'; link.textContent = 'Save the result card'; link.className = 'fx-dl';
        const old = root.querySelector('.fx-dl'); if (old) old.remove(); m && m.after(link);
      }
    });
    $('#fx-lobby') && ($('#fx-lobby').onclick = () => { phase = 'lobby'; draw(); });
  }

  // One listener per visit, removed on leaving: old copies used to answer invites too and draw over the fight.
  const taps = new AbortController();
  root.addEventListener('click', async (e) => {
    const inv = e.target.closest('[data-invite]'), acc = e.target.closest('[data-accept]'), dec = e.target.closest('[data-decline]');
    if (inv) {
      inv.disabled = true; audio();
      try {
        const qids = drawQs(rank).map(qKey);
        const code = await createRoom(PLAYER(), me(), qids, inv.dataset.invite, rank);
        room = { code, role: 'ah', data: null, to: inv.dataset.invite, toNick: inv.dataset.nick }; roomErr = ''; phase = 'room'; draw(); remember(); track('fight/live-invite');
        room.unsub = watchRoom(code, onRoom, () => {});
        setTimeout(() => { if (room && room.code === code && phase === 'room' && !(room.data && room.data.guest)) { roomErr = `${inv.dataset.nick} didn't answer.`; endRoom(); phase = 'lobby'; draw(); } }, 60000);
      } catch { inv.disabled = false; roomErr = 'Could not send the invite. Check your connection.'; draw(); }
    } else if (acc) {
      const code = acc.dataset.accept; audio();
      try {
        room = { code, role: 'ag', data: null }; phase = 'room'; draw();
        await joinRoom(code, PLAYER(), me()); remember(); track('fight/live-accept');
        room.unsub = watchRoom(code, onRoom, () => {});
      } catch { endRoom(); phase = 'lobby'; roomErr = 'That invite has expired.'; draw(); }
    } else if (dec) {
      declineRoom(dec.dataset.decline).catch(() => {}); invites = invites.filter((r) => r.code !== dec.dataset.decline); paintInvites();
    }
  }, { signal: taps.signal });

  onHit((p) => thud(muted, p));
  const live = liveFight();
  if (live) { try { resume(live); } catch (e) { console.warn('[fight] resume', e); endRoom(); phase = 'lobby'; draw(); } } else draw();
  return () => { drop(); onHit(null); remember(); taps.abort(); window.removeEventListener('online', onNet); if (liveTick) clearInterval(liveTick); document.body.classList.remove('in-fight'); document.removeEventListener('visibilitychange', onVis); stop(); leaveRoom(); stopPresence(); goOffline().catch(() => {}); phase = 'gone'; try { speechSynthesis.cancel(); } catch { /* none */ } };
}
