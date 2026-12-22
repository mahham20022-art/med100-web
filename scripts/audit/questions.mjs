// Question-bank audit, run in CI before every deploy (and locally: node scripts/audit/questions.mjs).
// Hard failures stop the deploy: a malformed question, a bad answer key, a duplicate stem,
// "all/none of the above", or a topic with no listed sources. Softer style signals
// (answer much longer than the distractors, absolute words only in distractors) are printed
// so the editor can look, without blocking.
const { getQuestionBank, loadBanks } = await import('../../js/data/questions.js');
const { CURRICULUM } = await import('../../js/data/curriculum.js');
const { ICU_QUESTIONS } = await import('../../js/data/icu/questions.js');
await loadBanks();
const bank = getQuestionBank();
const icu = ICU_QUESTIONS.map((q) => ({ ...q, topicId: 'icu:' + q.topicSlug, system: 'ICU', src: q.ref }));
const hard = {}, soft = {};
const add = (o, k, v) => (o[k] = o[k] || []).push(v);
const norm = (x) => String(x).toLowerCase().replace(/[^a-z0-9]/g, '');
const seen = new Map(), pos = [0, 0, 0, 0, 0];
for (const q of [...bank, ...icu]) {
  const id = `${q.topicId}:${q.id}`;
  if (!q.stem || q.stem.length < 15) add(hard, 'missing_or_short_stem', id);
  if (!Array.isArray(q.options) || q.options.length < 4) { add(hard, 'fewer_than_4_options', id); continue; }
  if (!(q.correct >= 0 && q.correct < q.options.length)) { add(hard, 'bad_answer_index', id); continue; }
  pos[q.correct]++;
  if (!q.explanation || String(q.explanation).length < 40) add(hard, 'thin_explanation', id);
  if (q.options.some((x) => /all of the above|none of the above/i.test(x))) add(hard, 'all_or_none_of_the_above', id);
  if (new Set(q.options.map(norm)).size !== q.options.length) add(hard, 'duplicate_options', id);
  const k = norm(q.stem); if (seen.has(k)) add(hard, 'duplicate_stem', `${id} = ${seen.get(k)}`); else seen.set(k, id);
  const L = q.options.map((x) => x.length), others = L.filter((_, n) => n !== q.correct);
  if (L[q.correct] > 1.6 * Math.max(...others)) add(soft, 'answer_much_longer', id);
  if (q.options.some((x) => /\b(always|never)\b/i.test(x)) && !/\b(always|never)\b/i.test(q.options[q.correct])) add(soft, 'absolute_words_only_in_distractors', id);
}
const topics = new Set(bank.map((q) => q.topicId));
for (const d of CURRICULUM) if (topics.has(d.topicId) && !(d.sources && d.sources.length)) add(hard, 'topic_without_sources', d.topicId);
for (const q of icu) if (!q.src) add(hard, 'icu_question_without_reference', `${q.topicId}:${q.id}`);
const total = bank.length + icu.length, nHard = Object.values(hard).flat().length;
console.log(`Question audit: ${total} questions (${bank.length} bank + ${icu.length} ICU); answer positions ${pos.slice(0, 4).join('/')}`);
for (const [k, v] of Object.entries(soft)) console.log(`  look at (${v.length}) ${k}: ${v.slice(0, 6).join(', ')}${v.length > 6 ? ' …' : ''}`);
for (const [k, v] of Object.entries(hard)) console.log(`  FAIL (${v.length}) ${k}: ${v.slice(0, 10).join(', ')}`);
if (nHard) { console.error(`${nHard} problem(s): fix them before publishing.`); process.exit(1); }
console.log('No blocking problems.');
