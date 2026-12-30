// Mortal Rounds · Daily Round: the same five questions for every player each UTC day, one try,
// 15 seconds a question. The server picks the questions, judges the answers and keeps the day's
// board, so players compete with real people without having to be online at the same time.
import { LS, keepRun, squares } from './daily-state.js';
import { state } from '../state.js';
import { esc } from '../core/dom.js';
import { track } from '../core/track.js';
import { fetchDaily, postDaily, playerId } from './fight-live.js';
import { bank, qKey, ansHash, flag, loadFighter, saveFighter, markSeen } from './fight.js';

const place = (n) => (n === 1 ? '1ST' : n === 2 ? '2ND' : n === 3 ? '3RD' : n + 'TH');
const left = (ms) => { const m = Math.max(0, Math.round(ms / 6e4)); return m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m} min`; };

export function renderDaily(root) {
  const me = playerId(state.user);
  const prof = loadFighter();
  let d = null, err = '', phase = 'load', qs = [], i = 0, picked = null, t0 = 0, timer = null, answers = [], pending = [], res = null, nameOk = !prof.autoNick;
  track('fight/daily-open');

  const stop = () => { if (timer) { clearInterval(timer); timer = null; } };
  async function start() {
    try { d = await fetchDaily(me); } catch { err = 'The Daily Round is out of reach right now. Try again in a moment.'; phase = 'err'; return draw(); }
    const byKey = new Map(bank().map((q) => [qKey(q), q]));
    qs = d.qids.map((k) => byKey.get(k)).filter(Boolean);
    let local = null; try { local = JSON.parse(localStorage.getItem(LS) || 'null'); } catch { /* private mode */ }
    keepRun(d.day, d);
    if (d.me) { res = d.me; phase = 'done'; }
    else if (local && local.day === d.day) { res = local; phase = 'done'; }
    else phase = qs.length === 5 ? 'intro' : 'err';
    if (phase === 'err') err = 'Today’s questions did not load. Refresh the page.';
    draw();
  }
  function go() {
    phase = 'play'; i = 0; answers = []; pending = []; track('fight/daily-start'); ask();
  }
  function ask() {
    picked = null; t0 = performance.now(); draw();
    stop(); timer = setInterval(() => {
      const el = root.querySelector('.dr-bar i'); const f = Math.max(0, 1 - (performance.now() - t0) / (d.secs * 1000));
      if (el) el.style.width = (f * 100).toFixed(1) + '%';
      if (f <= 0) answer(-1);
    }, 100);
  }
  function answer(k) {
    if (picked !== null) return;
    stop(); picked = k; const q = qs[i];
    const t = Math.round(performance.now() - t0), a = { t, c: k === q.correct };
    answers.push(a);
    pending.push(k >= 0 ? ansHash(qKey(q), q.options[k]).then((h) => { a.h = h; }) : Promise.resolve());
    draw();
  }
  async function next() {
    if (i < 4) { i += 1; return ask(); }
    phase = 'send'; draw();
    await Promise.all(pending).catch(() => {});
    markSeen(qs.map(qKey));
    const marks = answers.map((a) => (a.c ? '1' : '0')).join('');
    try {
      const r = await postDaily({ uid: me, nick: prof.nick, country: prof.country || 'SA', answers: answers.map((a) => ({ t: a.t, h: a.h || '' })), board: prof.board !== false });
      res = { score: r.score, rights: r.rights, marks: r.marks || marks, rank: r.me && r.me.rank };
      d.players = r.players || d.players; d.count = r.count ?? d.count; d.me = r.me; if (typeof r.run === 'number') { d.run = r.run; d.week = r.week; } keepRun(d.day, r);
    } catch { res = { score: null, rights: answers.filter((a) => a.c).length, marks }; }
    try { localStorage.setItem(LS, JSON.stringify({ day: d.day, ...res })); } catch { /* private mode */ }
    track('fight/daily-done');
    phase = 'done'; draw();
  }
  function shareText() {
    return `Mortal Rounds Daily #${d.number}\n${squares(res.marks)} ${res.rights}/5${res.score != null ? ` · ${res.score} pts` : ''}${res.rank ? ` · #${res.rank} of ${d.count}` : ''}\nSame 5 questions for every doctor today. Beat me:\nhttps://med100.thetract.org/#/daily`;
  }
  // The last seven days, today at the right.
  function runHtml() {
    if (!/^[01]{7}$/.test(d.week || '') || !d.week.includes('1')) return '';
    const names = [...d.week].map((c, k) => [c, 'SMTWTFS'[new Date((d.day - 6 + k) * 864e5).getUTCDay()]]);
    return `<div class="dr-run"><div class="dr-days" aria-hidden="true">${names.map(([c, n], k) => `<span class="${c === '1' ? 'on' : ''}${k === 6 ? ' now' : ''}"><i></i>${n}</span>`).join('')}</div><p>${d.run > 1 ? `${d.run} days in a row` : phase === 'done' ? 'Come back tomorrow for day two' : `${[...d.week].filter((c) => c === '1').length} of the last 7 days`}</p></div>`;
  }
  function boardHtml() {
    if (!d.players || !d.players.length) return '<p class="hs-empty">No one on today’s board yet.</p>';
    const line = (p, n) => `<li class="${n <= 3 ? 'top' + n : ''}${p.you ? ' you' : ''}"><span class="hs-rank">${place(n)}</span><span class="hs-who"><span class="hs-flag">${flag(p.country)}</span><b>${esc(p.nick)}${p.you ? ' <em>you</em>' : ''}</b><small>${squares(p.marks)} ${p.rights}/5</small></span><span class="hs-pts">${p.score}</span></li>`;
    const inTop = d.players.some((p) => p.you);
    return `<ol class="hs-list">${d.players.map((p, k) => line(p, k + 1)).join('')}</ol>${d.me && !inTop ? `<ol class="hs-list hs-mine">${line({ ...d.me, you: true }, d.me.rank)}</ol>` : ''}`;
  }
  function draw() {
    let body = '';
    if (phase === 'load') body = '<p class="hs-empty">Loading today’s round…</p>';
    else if (phase === 'err') body = `<p class="hs-empty">${esc(err)}</p>`;
    else if (phase === 'intro') body = `
      <p class="dr-lead">Five questions. The same five for every doctor today. One try, ${d.secs} seconds each.</p>
      <p class="dr-count">${d.count ? `${d.count} ${d.count === 1 ? 'doctor has' : 'doctors have'} played today` : 'Be the first on today’s board'}</p>
      ${runHtml()}
      ${nameOk ? '' : `<form class="dr-name" id="dr-name"><label>Your name on the board</label><div><input id="dr-nick" maxlength="18" value="${esc(prof.nick)}" autocomplete="nickname"><button class="btn btn-outline btn-sm">Save</button></div></form>`}
      <button class="btn btn-signal dr-go" id="dr-go">Start today’s round</button>`;
    else if (phase === 'play') {
      const q = qs[i];
      body = `<div class="dr-top"><span>QUESTION ${i + 1}/5</span><span>${squares(answers.map((a) => (a.c ? '1' : '0')).join(''))}</span></div>
        <div class="dr-bar"><i style="width:${picked === null ? 100 : 0}%"></i></div>
        <section class="panel fx-q dr-q"><p class="fx-stem">${esc(q.stem)}</p>
        <div class="fx-opts">${q.options.map((o, k) => { let cls = ''; if (picked !== null) cls = k === q.correct ? ' right' : k === picked ? ' wrong' : ' dim';
          return `<button class="fx-opt${cls}" data-k="${k}" ${picked !== null ? 'disabled' : ''}><span class="fx-key">${'ABCD'[k]}</span>${esc(o)}</button>`; }).join('')}</div>
        ${picked !== null ? `${picked < 0 ? '<p class="fx-expl"><b>Time’s up.</b></p>' : ''}<p class="fx-expl">${esc(q.explanation || '')}</p>${q.src ? `<p class="q-src">Source: <a href="${esc(q.src.url)}" target="_blank" rel="noopener">${esc(q.src.label)}</a></p>` : ''}<div class="fx-fb"><button class="btn btn-primary" id="dr-next">${i < 4 ? 'Next question' : 'See my result'}</button></div>` : ''}
        </section>`;
    } else if (phase === 'send') body = '<p class="hs-empty">Checking your answers…</p>';
    else if (phase === 'done') body = `
      <div class="dr-res"><div class="dr-sq">${squares(res.marks)}</div>
        <div class="dr-score">${res.score != null ? `<b>${res.score}</b> pts · ` : ''}${res.rights}/5 right</div>
        ${res.rank ? `<div class="dr-rank">#${res.rank} of ${d.count} today</div>` : ''}
        ${runHtml()}
        <button class="btn btn-primary" id="dr-share">Share my result</button><p class="fx-small" id="dr-msg" aria-live="polite"></p></div>
      <h3 class="dr-h">Today’s board</h3>${boardHtml()}
      <p class="hs-reset">Next Daily Round in ${left(d.nextIn)} · 00:00 UTC</p>`;
    document.body.classList.toggle('in-fight', phase === 'play' || phase === 'send');
    root.innerHTML = `<div class="fx hs dr">
      <div class="hs-cab">
        <h2 class="hs-title">Daily Round</h2>
        ${d ? `<p class="hs-reset">#${d.number} · ${new Date(d.day * 864e5).toUTCString().slice(5, 16)}</p>` : ''}
        ${body}
      </div>
      ${phase === 'done' || phase === 'err' ? '<div class="hs-actions dr-more"><a class="btn btn-signal" href="#/fight">Play more Mortal Rounds</a><a class="btn btn-ghost" href="#/board">High scores</a></div>' : ''}
    </div>`;
    const $ = (s) => root.querySelector(s);
    $('#dr-go') && ($('#dr-go').onclick = go);
    $('#dr-next') && ($('#dr-next').onclick = next);
    root.querySelectorAll('.fx-opt').forEach((b) => (b.onclick = () => answer(Number(b.dataset.k))));
    $('#dr-name') && ($('#dr-name').onsubmit = (e) => { e.preventDefault(); const v = $('#dr-nick').value.trim(); if (v.length >= 2) { prof.nick = v; prof.autoNick = false; saveFighter(prof); nameOk = true; track('fight/name-set'); draw(); } });
    $('#dr-share') && ($('#dr-share').onclick = async () => {
      const text = shareText(); const msg = $('#dr-msg');
      try { if (navigator.share) { await navigator.share({ text }); } else { await navigator.clipboard.writeText(text); if (msg) msg.textContent = 'Copied. Paste it anywhere.'; } track('fight/daily-share'); } catch { /* cancelled */ }
    });
  }
  draw(); start();
  return () => { stop(); document.body.classList.remove('in-fight'); };
}
