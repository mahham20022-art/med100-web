// Mortal Rounds art: who is drawn and where. The arena is real-time 3D (arena/, mounted by arena3d.js);
// without WebGL 2 the pixel sheets from scripts/art/ take over.
// f-<who>.png: 8 columns × 6 rows of 128×120 (idle, punch, kick, hit, ko, win). stage-<n>.png: 4 frames of 320×200.
import { can3d } from './arena3d.js';
export const STAGES = ['NIGHT WARD', 'AMBULANCE BAY', 'CATH LAB', 'THEATRE', 'HELIPAD'];
export const CELL = { w: 128, h: 120 };
/** Practice bots, easiest to hardest. acc: chance of a right answer; pace: share of the clock used.
    Pixel is a warm-up: its wins earn a star at Level 1 only. */
export const BOTS = [
  { id: 'pixel', name: 'Pixel', level: 'Easy', acc: 0.45, pace: [0.55, 0.95], line: 'Slow, and guesses a lot. Good for a warm-up.' },
  { id: 'cortex', name: 'Cortex', level: 'Medium', acc: 0.68, pace: [0.35, 0.75], line: 'Knows the basics and answers steadily.' },
  { id: 'omega', name: 'Omega', level: 'Hard', acc: 0.9, pace: [0.15, 0.45], line: 'Fast, and rarely wrong.' },
];
const RIVALS = ['cobalt', 'green', 'violet'];
/** The four doctors a player can be. */
export const FIGHTERS = [['red', 'Man, dark hair, red gloves'], ['violet', 'Woman, ponytail, purple gloves'], ['green', 'Man, surgical cap, green gloves'], ['cobalt', 'Man, grey beard, blue gloves']];
export const isFighter = (f) => FIGHTERS.some(([k]) => k === f);
/** The last blow of each fighter: our own names, all from the ward. */
export const FINISHER = { red: 'Code Red', violet: 'Butterfly Needle', green: 'Final Cut', cobalt: 'Old School', pixel: 'Hard Reset', cortex: 'Action Potential', omega: 'Meltdown' };
/** Who an opponent is drawn as: their own choice, or one picked from their name that is not mine. */
export const drawnAs = (f, name, mine) => { if (isFighter(f)) return f; const w = rivalOf(name); return w === mine ? RIVALS.find((x) => x !== mine) : w; };
/** The same name always gets the same fighter. */
export function rivalOf(name) { let h = 7; for (const ch of String(name || '')) h = (h * 31 + ch.codePointAt(0)) >>> 0; return RIVALS[h % RIVALS.length]; }
export const sheet = (who) => `img/fight/f-${who}.png`;
export const face = (who) => `img/fight3d/face-${who}.webp`;
/** Cut-out picture for the VS screen: a character, not the player. */
export const card = (who) => `img/fight3d/card-${who}.webp`;
export const poster = (lv) => `img/fight3d/still-${(Math.min(Math.max(lv | 0, 0), 4)) + 1}.webp`;
/** Who stands in the poster of each level (and in the lobby). */
export const LOBBY_FOE = ['pixel', 'cobalt', 'green', 'cortex', 'omega'];
/** The picture inside a cabinet: the 3D arena over a still, or the pixel art. */
export const scene = (lv, foe, pMe = 'p-idle', pOpp = 'p-idle', hits = '', mine = 'red') => can3d()
  ? `<div class="cb-still" style="background-image:url(${poster(lv)})"></div><div class="cb-3d"></div>`
  : `${backdrop(lv)}<div class="cb-floor">${sprite(mine, 'me', pMe)}${sprite(foe, 'opp', pOpp)}</div>${hits}`;
/** Arena lettering. */
export const big = (t, cls = '') => `<b class="hx ${cls}" data-t="${t}">${t}</b>`;
export const stageSrc = (lv) => `img/fight/stage-${(Math.min(Math.max(lv | 0, 0), 4)) + 1}.png`;
export const backdrop = (lv) => `<div class="cb-bg"><i style="background-image:url(${stageSrc(lv)})"></i></div>`;
export const sprite = (who, side, cls) => `<div class="cb-spr ${side} ${cls}" style="background-image:url(${sheet(who)})"></div>`;
/** Health bar. now/was are 0–100; the pale trail runs down behind the bar. */
export const hpBar = (side, now, was = now) => `<div class="cb-hp ${side}${now <= 30 ? ' lo' : ''}" style="--v:${now / 100};--p:${was / 100}"><u></u><i></i></div>`;
/** Load a fight's pictures before the first bell so nothing pops in. */
export function warm(who, lv, mine = 'red') { if (can3d()) return; for (const src of [sheet(mine), sheet(who), stageSrc(lv), 'img/fight/hit.png']) { const im = new Image(); im.src = src; } }
