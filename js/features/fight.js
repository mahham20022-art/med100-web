// Medical Fight: five questions against another learner's recorded run.
// Nobody is live. Each finished fight is saved (questions, right/wrong,
// seconds per answer) and becomes an opponent for the next player at the
// same rank, replayed answer by answer. Win and you move up the ladder.
// Before real runs exist at a rank, the opponent is the Med100 practice
// bot, and the screen says so. Runs are stored in Firestore `fightRuns`
// (needs the rule in docs/FIGHT_RULES.md); if the rule is missing, the
// fight still works against the bot and nothing is saved.
import { state } from '../state.js';
import { getDb, getSdk } from '../core/firebase.js';
import { recordActivity } from '../core/activity.js';
import { esc } from '../core/dom.js';
import { track } from '../core/track.js';
import { getQuestionBank } from '../data/questions.js';

// Original 8-bit sprites (drawn for Med100, 16 px wide; scaled with image-rendering: pixelated)
const SPR = { me: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAXCAYAAAAC9s/ZAAABM0lEQVR4Xq1TPQ8BQRB1olEQkqtIlAqNRElNzdUKP0Gt53f4BVRaFQoRUQlXiEhoCZcoT94mw37MHoWXTO5uZt7Mm9k9J2ZBLlcI5dDlcnK4VNYJcta5K/nXMM0WietVOTKAgroqIGEbYdLvGKFqb2RL/wBdjsNu6LpuyL3rFYwdgLQYeGwnKNCXaewACSR17x+EARxZATrLSyL5GEf3G8vkkuELgkAYEbg86ykA51bt+9YJ1JFGQed9vSyMVMg5xDMU+P6W7WrzG6ew3OxintcWRfLjuTAAPsQiAYnT2UpIbjSaisGHmH4CykVC0CaVUCyWlMtkjECQ5UZJtxb4Fey/kMlXBP92Xoun/P31X9ABglxIX6IyAoJct6gi/9sBuj+fj/cEyWRKmdcWV64ySFHg4i+Alt1UwZFzeAAAAABJRU5ErkJggg==', opp: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAXCAYAAAAC9s/ZAAABMklEQVR4XmNkwAGkpOT+I0s9e/aIEZtSrIIgzYKMn1DUv//Ph9UQJnRTsWkGAZCB6K4CARZcXtjamoAhZVW1DpdyBADZ8mBBwX8REZH/2NjoJmCEAUjTsbYgrDaBXIAemBhhAFIAc+rNW/fAGASwaUYBIJuRAwnmfJB30MUxAhObYpDYly9fwBimAZs6nLEAAp7VbwiHOgzAbIR5BWSzbf4DMIa5AlkNTB+GC27duobVVlziGC7Yd+TMfze3ALj/YeEAEgPJIYcJBgA5EaYIpAEZgzSC5NBjACUhgSQJOVVNTQslMWEkJBg4deEGVjY6wGkAsQBrXhCQNgLr//D0HJhG5hPMC+gApAHZIPRARPECSBKbbfgMoV4YgGz//v0z3AecnLwo/sUlj5KUQZrwAWzyAFtx+CGGLg59AAAAAElFTkSuQmCC', bot: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAATCAYAAACZZ43PAAAA6ElEQVR4XmNgwAP+X4r6D8L41DDikpSSkkPR+OzZI6xqMQRhGpesWodidkxYEJiPbhCKASDN6BrRAcggZENYsHkhLMADLMzGxgWmf/36BqZXbdiBoZwJXwARA7C6AJtNuABWA2ABhg6whQ/WWMAVkOgBCAJwA2DRBwphEFtHxwjFAVeunIPLIUcn2ADk6IM5H1c6gInDXIM1FkCKHPn64C4AsXF5C6cXsLkA5j1kL8BjAVdaRwfo6rBGIwh0NLUQk44wAShA9x058x85N2ITgwGKkzKKAYRyIyhg0csJjOyM7ClYgOErXADitnyhZQT4NAAAAABJRU5ErkJggg==' };
const ROUNDS = 5, LIMIT = 15; // questions per fight, seconds per question
const RANKS = ['Intern', 'Resident', 'Registrar', 'Consultant', 'Professor'];
const BOT_ACC = [0.5, 0.6, 0.7, 0.8, 0.9];
const LS = 'med100_fight';
const COUNTRIES = 'SA SD EG AE KW QA BH OM JO LB SY IQ YE LY TN DZ MA PS IN PK BD LK NP AF IR TR NG GH KE ET TZ UG ZA SO ER DJ GB IE US CA AU NZ DE FR IT ES PT NL BE CH AT SE NO DK FI PL RO GR UA RU MY ID SG PH CN JP KR BR MX AR CO CL PE'.split(' ');

const bank = () => getQuestionBank();
const qKey = (q) => `${q.topicId}:${q.id}`;
const flag = (cc) => cc === 'BOT' ? '🤖' : cc && cc.length === 2 ? String.fromCodePoint(...[...cc.toUpperCase()].map((c) => 127397 + c.charCodeAt(0))) : '🌍';
let regionNames = null;
const countryName = (cc) => { try { regionNames = regionNames || new Intl.DisplayNames(['en'], { type: 'region' }); return regionNames.of(cc); } catch { return cc; } };

function load() { try { return JSON.parse(localStorage.getItem(LS) || '{}'); } catch { return {}; } }
function save(p) { try { localStorage.setItem(LS, JSON.stringify(p)); } catch { /* private mode */ } }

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
    const s = getSdk().store;
    const snap = await s.getDocs(s.query(s.collection(getDb(), 'fightRuns'), s.where('tier', '==', tier), s.limit(60)));
    const me = state.user && state.user.uid;
    const ok = new Set(bank().map(qKey));
    return snap.docs.map((d) => d.data()).filter((r) => r.uid !== me && Array.isArray(r.qids) && r.qids.length === ROUNDS && r.qids.every((k) => ok.has(k)) && Array.isArray(r.answers));
  } catch (e) { console.warn('[fight] runs not readable (rule missing?)', e && e.code); return null; }
}
async function saveRun(run) {
  try {
    const s = getSdk().store;
    await s.addDoc(s.collection(getDb(), 'fightRuns'), { ...run, createdAt: s.serverTimestamp() });
    return true;
  } catch (e) { console.warn('[fight] run not saved (rule missing?)', e && e.code); return false; }
}
function botRun(tier) {
  const qs = shuffle(bank()).slice(0, ROUNDS);
  const acc = BOT_ACC[tier];
  const answers = qs.map(() => ({ c: Math.random() < acc, t: Math.round((4 + Math.random() * (9 - tier)) * 1000) }));
  return { bot: true, nick: 'Med100 bot', country: 'BOT', tier, qids: qs.map(qKey), answers, score: scoreOf(answers) };
}
const pts = (a) => a.c ? 100 + Math.round(Math.max(0, LIMIT * 1000 - a.t) / (LIMIT * 1000) * 100) : 0;
const scoreOf = (answers) => answers.reduce((n, a) => n + pts(a), 0);
const ago = (ts) => {
  const ms = ts && typeof ts.toMillis === 'function' ? ts.toMillis() : 0; if (!ms) return '';
  const d = Math.floor((Date.now() - ms) / 86400000);
  return d <= 0 ? 'recorded today' : d === 1 ? 'recorded yesterday' : `recorded ${d} days ago`;
};

// ---- screen ----------------------------------------------------------------
export function renderFight(root) {
  let prof = load();
  prof.tier = Math.min(Math.max(prof.tier | 0, 0), RANKS.length - 1);
  let muted = !!prof.muted, timer = null, phase = 'lobby', opp = null, qs = [], i = 0, mine = [], picked = null, t0 = 0, oppShown = false, saved = null, finishCalled = false;

  const stop = () => { if (timer) { clearInterval(timer); timer = null; } };
  const me = () => ({ nick: prof.nick || 'You', country: prof.country || '' });

  function ladder() {
    return `<ol class="fx-ladder">${RANKS.map((r, k) => `<li class="${k < prof.tier ? 'done' : k === prof.tier ? 'now' : ''}"><span>${k + 1}</span>${r}</li>`).join('')}</ol>`;
  }

  function lobby() {
    const need = !prof.nick || !prof.country;
    return `<div class="page-heading"><span class="page-eyebrow">Medical Fight</span><h2>Five questions. One opponent.</h2>
      <p>You face another learner's recorded run on the same five questions, replayed second by second. Beat them and you move up a rank.</p></div>
      ${ladder()}
      <section class="panel fx-card">
        ${need ? `<div class="fx-form">
          <label>Fighter name<input id="fx-nick" maxlength="18" placeholder="e.g. Dr Sara" value="${esc(prof.nick || '')}"></label>
          <label>Country<select id="fx-cc"><option value="">Choose…</option>${COUNTRIES.map((c) => `<option value="${c}"${prof.country === c ? ' selected' : ''}>${flag(c)} ${esc(countryName(c))}</option>`).join('')}</select></label>
          <p class="fx-small">Other players see this name and flag, never your email.</p></div>` :
          `<div class="fx-me"><span class="fx-flag">${flag(prof.country)}</span><div><strong>${esc(prof.nick)}</strong><small>${RANKS[prof.tier]} · ${prof.wins | 0} wins</small></div><button class="btn btn-ghost btn-sm" id="fx-edit">Edit</button></div>`}
        <button class="btn btn-signal" id="fx-go">Find an opponent</button>
        <button class="fx-mute" id="fx-mute">${muted ? 'Sound off' : 'Sound on'}</button>
      </section>
      <p class="fx-small">${ROUNDS} questions, ${LIMIT} seconds each. A right answer scores 100, plus up to 100 for speed. Opponents are recorded runs, never live; until a rank has real runs, you fight the Med100 practice bot.</p>`;
  }

  function fighter(side, name, cc, score, tag) {
    return `<div class="fx-f ${side}"><div class="fx-name">${side === 'opp' ? `<span class="fx-flag">${flag(cc)}</span>` : ''}<b>${esc(name)}</b>${side === 'me' ? `<span class="fx-flag">${flag(cc)}</span>` : ''}</div>
      <div class="fx-bar"><span style="width:${Math.min(100, score / (ROUNDS * 2))}%"></span></div><div class="fx-score">${score}${tag ? ` <small>${tag}</small>` : ''}</div></div>`;
  }

  function stage() {
    let hitMe = false, hitOpp = false;
    if (picked !== null) { hitOpp = mine[i].c; hitMe = opp.answers[i].c && !mine[i].c; }
    return `<div class="fx-stage"><img class="fx-spr me${hitMe ? ' hit' : ''}" src="${SPR.me}" alt=""><span class="fx-pow">${picked !== null ? (hitOpp ? 'POW!' : hitMe ? 'OUCH' : 'MISS') : ''}</span><img class="fx-spr opp${opp.bot ? ' bot' : ''}${hitOpp ? ' hit' : ''}" src="${opp.bot ? SPR.bot : SPR.opp}" alt=""></div>`;
  }

  function arena() {
    const q = qs[i], myScore = scoreOf(mine), oppScore = scoreOf(opp.answers.slice(0, i + (picked !== null ? 1 : 0)));
    const oa = opp.answers[i];
    const last = i === ROUNDS - 1;
    const ahead = myScore > scoreOf(opp.answers.slice(0, i));
    return `<div class="fx-top crt">${fighter('me', me().nick, me().country, myScore)}<div class="fx-vs">VS</div>${fighter('opp', opp.nick, opp.country, oppScore, opp.bot ? 'bot' : '')}</div>
      ${stage()}
      <div class="fx-meta"><span>Round ${i + 1}/${ROUNDS}</span><span class="fx-clock" id="fx-clock">${LIMIT}</span><span id="fx-oppst">${picked !== null ? (oa.c ? `${esc(opp.nick)}: ✓ ${(oa.t / 1000).toFixed(1)}s` : `${esc(opp.nick)}: ✗`) : ''}</span></div>
      ${last && picked === null ? `<div class="fx-call ${ahead ? '' : 'behind'}" id="fx-call">${ahead ? 'FINISH HIM!' : 'LAST CHANCE'}</div>` : ''}
      <section class="panel fx-q"><p class="fx-stem">${esc(q.stem)}</p>
        <div class="fx-opts">${q.options.map((o, k) => {
          let cls = '';
          if (picked !== null) cls = k === q.correct ? ' right' : k === picked ? ' wrong' : ' dim';
          return `<button class="fx-opt${cls}" data-k="${k}" ${picked !== null ? 'disabled' : ''}>${esc(o)}</button>`;
        }).join('')}</div>
        ${picked !== null ? `<p class="fx-expl">${esc(q.explanation || '')}</p><button class="btn btn-primary" id="fx-next">${last ? 'See the result' : 'Next round'}</button>` : ''}
      </section>`;
  }

  function result() {
    const a = scoreOf(mine), b = scoreOf(opp.answers);
    const ta = mine.reduce((n, x) => n + x.t, 0), tb = opp.answers.reduce((n, x) => n + x.t, 0);
    const win = a > b || (a === b && ta < tb);
    return `<section class="panel fx-res ${win ? 'win' : 'lose'}"><div class="fx-ko">${win ? 'K.O.' : 'DEFEAT'}</div><img class="fx-spr res${win ? '' : ' down'}" src="${SPR.me}" alt=""><div class="fx-big">${win ? 'You win' : 'You lose'}</div>
      <div class="fx-line">${a} – ${b}</div>
      <p>${win ? (prof.tier === RANKS.length - 1 ? `Professor rank held. ${prof.wins | 0} wins.` : `Promoted to <b>${RANKS[prof.tier]}</b>.`) : `You stay at ${RANKS[prof.tier]}. Missed questions are the ones to read up on.`}</p>
      <p class="fx-small">${saved === true ? 'Your run is saved: you are now an opponent for someone else.' : saved === false ? 'Your run could not be saved this time.' : ''}</p>
      <button class="btn btn-signal" id="fx-again">${win ? 'Next opponent' : 'Fight again'}</button>
      <button class="btn btn-ghost" id="fx-lobby">Back</button></section>`;
  }

  function draw() {
    root.innerHTML = `<div class="fx">${phase === 'lobby' ? lobby() : phase === 'search' ? `${ladder()}<div class="fx-search"><div class="fx-pulse"></div>Finding a ${RANKS[prof.tier]} opponent…</div>` : phase === 'intro' ? intro() : phase === 'fight' ? arena() : result()}</div>`;
    wire();
  }

  function intro() {
    return `<div class="fx-intro crt"><div class="fx-i-f"><img class="fx-spr me big" src="${SPR.me}" alt="">${flag(prof.country)}<b>${esc(me().nick)}</b><small>${RANKS[prof.tier]}</small></div><div class="fx-vs big">VS</div>
      <div class="fx-i-f"><img class="fx-spr opp big${opp.bot ? ' bot' : ''}" src="${opp.bot ? SPR.bot : SPR.opp}" alt="">${opp.bot ? '' : flag(opp.country)}<b>${esc(opp.nick)}</b><small>${opp.bot ? 'Practice bot · no recorded runs at this rank yet' : `${esc(countryName(opp.country) || '')} · ${ago(opp.createdAt)}`}</small></div>
      <div class="fx-fight" id="fx-roundcall">ROUND 1</div></div>`;
  }

  function startClock() {
    stop(); t0 = performance.now(); oppShown = false;
    timer = setInterval(() => {
      const el = root.querySelector('#fx-clock'); if (!el) return;
      const left = Math.max(0, LIMIT - (performance.now() - t0) / 1000);
      el.textContent = Math.ceil(left); el.classList.toggle('low', left < 5);
      const oa = opp.answers[i];
      if (!oppShown && picked === null && performance.now() - t0 >= oa.t) { oppShown = true; const st = root.querySelector('#fx-oppst'); if (st) st.textContent = `${opp.nick} answered`; tick(muted, true); }
      if (left <= 0 && picked === null) answer(-1);
    }, 100);
  }

  function answer(k) {
    if (picked !== null) return;
    const q = qs[i], t = Math.min(LIMIT * 1000, Math.round(performance.now() - t0)), c = k === q.correct;
    stop(); picked = k; mine.push({ c, t });
    tick(muted, c);
    if (i === ROUNDS - 1 && c && scoreOf(mine) > scoreOf(opp.answers)) boom(muted);
    draw();
  }

  async function begin() {
    phase = 'search'; draw(); track('fight/search');
    const runs = await fetchRuns(prof.tier);
    if (phase !== 'search') return;
    const pool = runs && runs.length ? runs : null;
    opp = pool ? pool[Math.floor(Math.random() * pool.length)] : botRun(prof.tier);
    const byKey = new Map(bank().map((q) => [qKey(q), q]));
    // options shuffled per player: many bank questions list the right answer first
    qs = opp.qids.map((k) => { const q = byKey.get(k); const order = shuffle(q.options.map((_, n) => n)); return { ...q, options: order.map((n) => q.options[n]), correct: order.indexOf(q.correct) }; });
    i = 0; mine = []; picked = null; saved = null; finishCalled = false;
    phase = 'intro'; draw(); boom(muted); call(opp.bot ? 'Round one. Fight!' : 'Round one. Fight!', muted);
    setTimeout(() => { if (phase === 'intro') { phase = 'fight'; draw(); startClock(); } }, 2300);
  }

  async function finish() {
    const a = scoreOf(mine), b = scoreOf(opp.answers);
    const ta = mine.reduce((n, x) => n + x.t, 0), tb = opp.answers.reduce((n, x) => n + x.t, 0);
    const win = a > b || (a === b && ta < tb), tier = prof.tier;
    prof.fights = (prof.fights | 0) + 1;
    if (win) { prof.wins = (prof.wins | 0) + 1; prof.tier = Math.min(prof.tier + 1, RANKS.length - 1); }
    save(prof); recordActivity();
    track(`fight/${win ? 'win' : 'lose'}/${RANKS[tier].toLowerCase()}${opp.bot ? '-bot' : ''}`);
    phase = 'result'; draw();
    if (win) boom(muted);
    if (state.user && prof.nick && prof.country) {
      saved = await saveRun({ uid: state.user.uid, nick: prof.nick, country: prof.country, tier, qids: qs.map(qKey), answers: mine, score: a });
      if (phase === 'result') draw();
    }
  }

  function wire() {
    const $ = (s) => root.querySelector(s);
    $('#fx-mute') && ($('#fx-mute').onclick = () => { muted = !muted; prof.muted = muted; save(prof); draw(); });
    $('#fx-edit') && ($('#fx-edit').onclick = () => { prof.nick = ''; draw(); });
    $('#fx-go') && ($('#fx-go').onclick = () => {
      const n = $('#fx-nick'), c = $('#fx-cc');
      if (n) { const v = n.value.trim().replace(/\s+/g, ' '); if (v.length < 2) { n.focus(); return; } prof.nick = v.slice(0, 18); }
      if (c) { if (!c.value) { c.focus(); return; } prof.country = c.value; }
      save(prof); audio(); begin();
    });
    root.querySelectorAll('.fx-opt').forEach((b) => b.addEventListener('click', () => answer(Number(b.dataset.k))));
    $('#fx-next') && ($('#fx-next').onclick = () => {
      if (i >= ROUNDS - 1) { finish(); return; }
      i++; picked = null; draw(); startClock();
      if (i === ROUNDS - 1 && !finishCalled) {
        finishCalled = true;
        const ahead = scoreOf(mine) > scoreOf(opp.answers.slice(0, i));
        boom(muted); call(ahead ? 'Finish him!' : 'Last chance.', muted);
      }
    });
    $('#fx-again') && ($('#fx-again').onclick = () => begin());
    $('#fx-lobby') && ($('#fx-lobby').onclick = () => { phase = 'lobby'; draw(); });
  }

  draw();
  return () => { stop(); phase = 'gone'; try { speechSynthesis.cancel(); } catch { /* none */ } };
}
