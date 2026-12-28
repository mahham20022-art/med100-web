// Mortal Rounds high scores: the best score each player has made this week (or ever), as judged
// on the server, plus live wins and a countries table. Nickname and flag only; anyone can leave
// the board from the Mortal Rounds lobby.
import { state } from '../state.js';
import { esc } from '../core/dom.js';
import { track } from '../core/track.js';
import { card, rivalOf, isFighter } from './stage.js';
import { fetchBoard, playerId } from './fight-live.js';

const LV = ['Level 1', 'Level 2', 'Level 3', 'Level 4', 'Level 5'];
const flag = (cc) => (cc && /^[A-Z]{2}$/.test(cc) ? String.fromCodePoint(...[...cc].map((c) => 0x1f1a5 + c.charCodeAt(0))) : '🌍');
let names; try { names = new Intl.DisplayNames(['en'], { type: 'region' }); } catch { names = null; }
const cname = (cc) => { try { return (names && names.of(cc)) || cc; } catch { return cc; } };
const place = (n) => String(n);
const left = (ms) => { const h = Math.max(0, Math.round(ms / 36e5)); return h >= 48 ? `${Math.floor(h / 24)} days` : `${h} h`; };

export function renderBoard(root) {
  let tab = 'week', data = null, err = '';
  const me = playerId(state.user);
  track('fight/board');

  async function load() {
    data = null; err = ''; draw();
    try { data = await fetchBoard(tab === 'all' ? 'all' : 'week', me); } catch { err = 'The board is out of reach right now. Try again in a moment.'; }
    draw();
  }
  // The first three stand on cut-corner cards; the pictures are characters, not the players, chosen by them or given by name.
  const cards = (list, f) => `<div class="hs-top n${list.length}">${list.map((x, k) => f(x, k + 1)).join('')}</div>`;
  const cast = (list) => { const used = []; return list.map((p) => { let w = isFighter(p.f) ? p.f : p.you ? 'red' : rivalOf(p.nick); if (!isFighter(p.f) && used.includes(w)) w = ['cobalt', 'green', 'violet', 'red'].find((x) => !used.includes(x)); used.push(w); return { ...p, w }; }); };
  const podium = (p, n) => `<article class="hs-card p${n} ${p.w}${p.you ? ' you' : ''}"><img src="${card(p.w)}" alt=""><div class="hs-cap"><i>${n}</i><b>${esc(p.nick)}</b><small>${flag(p.country)} ${p.you ? 'You' : LV[p.tier | 0]}</small><strong>${p.score}</strong></div></article>`;
  const land = (c, n) => `<article class="hs-card land p${n}"><span class="hs-big" aria-hidden="true">${flag(c.country)}</span><div class="hs-cap"><i>${n}</i><b>${esc(cname(c.country))}</b><small>${c.players} player${c.players === 1 ? '' : 's'}</small><strong>${c.points}</strong></div></article>`;
  function rows() {
    if (err) return `<p class="hs-empty">${esc(err)}</p>`;
    if (!data) return '<p class="hs-empty">Loading…</p>';
    if (tab === 'countries') {
      if (!data.countries.length) return '<p class="hs-empty">No scores yet this week. Be the first flag on the board.</p>';
      return `${cards(data.countries.slice(0, 3), land)}<ol class="hs-list" start="4">${data.countries.slice(3).map((c, j) => [c, j + 3]).map(([c, k]) => `<li class="${k < 3 ? 'top' + (k + 1) : ''}"><span class="hs-rank">${place(k + 1)}</span><span class="hs-who"><span class="hs-flag">${flag(c.country)}</span><b>${esc(cname(c.country))}</b><small>${c.players} player${c.players === 1 ? '' : 's'} · best ${c.top}</small></span><span class="hs-pts">${c.points}</span></li>`).join('')}</ol>
        <p class="hs-note">A country's points are the sum of its players' best scores this week.</p>`;
    }
    if (!data.players.length) return `<p class="hs-empty">${tab === 'week' ? 'No scores yet this week.' : 'No scores yet.'} Win a round and your name goes here.</p>`;
    const line = (p, n) => `<li class="${n <= 3 ? 'top' + n : ''}${p.you ? ' you' : ''}"><span class="hs-rank">${place(n)}</span><span class="hs-who"><span class="hs-flag">${flag(p.country)}</span><b>${esc(p.nick)}${p.you ? ' <em>you</em>' : ''}</b><small>${LV[p.tier | 0]} · ${p.plays} round${p.plays === 1 ? '' : 's'}${p.live_w || p.live_l ? ` · live ${p.live_w}–${p.live_l}` : ''}</small></span><span class="hs-pts">${p.score}</span></li>`;
    const inTop = data.players.some((p) => p.you);
    return `${cards(cast(data.players.slice(0, 3)), podium)}<ol class="hs-list" start="4">${data.players.slice(3).map((p, k) => line(p, k + 4)).join('')}</ol>
      ${data.me && !inTop ? `<ol class="hs-list hs-mine" start="${data.me.rank}">${line({ ...data.me, you: true }, data.me.rank)}</ol>` : ''}
      ${!data.me ? '<p class="hs-note">Play a round to get on the board.</p>' : data.me.hidden ? '<p class="hs-note">You are hidden from the board. Turn it back on in the Mortal Rounds lobby.</p>' : ''}`;
  }
  function draw() {
    root.innerHTML = `<div class="fx hs">
      <div class="hs-cab">
        <h2 class="hs-title">High scores</h2>
        <div class="hs-tabs" role="tablist">${[['week', 'This week'], ['all', 'All time'], ['countries', 'Countries']].map(([k, t]) => `<button role="tab" aria-selected="${tab === k}" class="${tab === k ? 'on' : ''}" data-tab="${k}">${t}</button>`).join('')}</div>
        ${tab !== 'all' && data ? `<p class="hs-reset">New week in ${left(data.resetsIn)} · Monday 00:00 UTC</p>` : ''}
        ${rows()}
      </div>
      <p class="hs-foot">Best score in one round of five questions: 100 for a right answer, up to 100 more for speed. Scores are checked on the server. The pictures are characters, not the players.</p>
      <div class="hs-actions dr-more"><a class="btn btn-signal" href="#/daily">Today’s Daily Round</a><a class="btn btn-ghost" href="#/fight">Mortal Rounds</a></div>
    </div>`;
    root.querySelectorAll('[data-tab]').forEach((b) => b.addEventListener('click', () => {
      const t = b.dataset.tab; if (t === tab) return;
      const needLoad = (t === 'all') !== (tab === 'all'); tab = t;
      if (needLoad) load(); else draw();
    }));
  }
  load();
}
