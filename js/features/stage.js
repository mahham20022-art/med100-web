// Mortal Rounds art: who is drawn and where. The sheets come from scripts/art/ (drawn by code).
// f-<who>.png: 8 columns × 6 rows of 128×120 (idle, punch, kick, hit, ko, win). stage-<n>.png: 4 frames of 320×200.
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
/** The same name always gets the same fighter. */
export function rivalOf(name) { let h = 7; for (const ch of String(name || '')) h = (h * 31 + ch.codePointAt(0)) >>> 0; return RIVALS[h % RIVALS.length]; }
export const sheet = (who) => `img/fight/f-${who}.png`;
export const face = (who) => `img/fight/p-${who}.png`;
export const stageSrc = (lv) => `img/fight/stage-${(Math.min(Math.max(lv | 0, 0), 4)) + 1}.png`;
export const backdrop = (lv) => `<div class="cb-bg"><i style="background-image:url(${stageSrc(lv)})"></i></div>`;
export const sprite = (who, side, cls) => `<div class="cb-spr ${side} ${cls}" style="background-image:url(${sheet(who)})"></div>`;
/** Health bar. now/was are 0–100; the pale trail runs down behind the bar. */
export const hpBar = (side, now, was = now) => `<div class="cb-hp ${side}${now <= 30 ? ' lo' : ''}" style="--v:${now / 100};--p:${was / 100}"><u></u><i></i></div>`;
/** Load a fight's pictures before the first bell so nothing pops in. */
export function warm(who, lv) { for (const src of [sheet('red'), sheet(who), face('red'), face(who), stageSrc(lv), 'img/fight/hit.png']) { const im = new Image(); im.src = src; } }
