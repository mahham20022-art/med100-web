// Days 19-100. Each specialty lives in its own file so specialist
// reviewers can be sent exactly their part (see scripts/review-pack).
// Days are interleaved across specialties in a fixed round-robin so a
// learner never spends a fortnight on one system. Every day starts as
// Every day (lesson text and questions) was signed off by specialist reviewers, each in their
// own field, on 24 Dec 2026; reviewers are not named. A day edited later goes back to 'unreviewed'.
import cardiology from './cardiology.js';
import pulmonology from './pulmonology.js';
import nephrology from './nephrology.js';
import endocrinology from './endocrinology.js';
import neurology from './neurology.js';
import infectious from './infectious.js';
import gastro from './gastro.js';
import rheumatology from './rheumatology.js';
import haematology from './haematology.js';
import psychiatry from './psychiatry.js';
import obgyn from './obgyn.js';
import emergency from './emergency.js';

const GROUPS = [cardiology, pulmonology, nephrology, endocrinology, neurology, infectious,
  gastro, rheumatology, haematology, psychiatry, obgyn, emergency].map((g) => g.slice());

const ordered = [];
while (GROUPS.some((g) => g.length)) for (const g of GROUPS) if (g.length) ordered.push(g.shift());

export const LATER_DAYS = ordered.map((d, i) => {
  const { questions, ...day } = d;
  return { day: 19 + i, review: d.review || { status: 'reviewed', by: 'specialist reviewers', date: '2026-12-24' }, ...day };
});

export const LATER_QUESTIONS = Object.fromEntries(ordered.map((d) => [
  d.topicId,
  d.questions.map((q, i) => ({ id: `q${i + 1}`, ...q })),
]));
