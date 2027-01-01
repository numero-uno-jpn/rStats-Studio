// The notes below estimated marginal means (i18n/engine-notes.js): in the language of the tables, with the warning that the
// means average over an interaction, which the engine keeps to itself (docs/UI_SPECIFICATION.ja.md §105).
import test from 'node:test';
import assert from 'node:assert/strict';
import { emmTest, emmeans, pairs, contrast, regrid } from '@numero-uno-jpn/rstats/emmeans';
import { glm, lm } from '@numero-uno-jpn/rstats';
import { analysisTables, autoTablesOf } from '../src/analyses/registry.js';
import { averagesInteraction, furtherResults, gridIntervals } from '../src/generated/run.js';
import { DATA_NOTES } from '../src/i18n/data-notes.js';
import { engineNote } from '../src/i18n/engine-notes.js';
import { RESULT_TABLE_LOCALES } from '../src/i18n/result-tables.js';
import { loadRStats } from '../src/services/rstats.js';

const api = await loadRStats();
const noise = [0.3, -0.2, 0.5, -0.4, 0.1, -0.3];
const data = { y: [], died: [], a: [], b: [] };
for (const [i, a] of ['p', 'q', 'r'].entries()) for (const [j, b] of ['u', 'v'].entries()) for (const [k, e] of noise.entries()) {
  data.a.push(a); data.b.push(b); data.y.push((i + 1) * (j ? 5 : 3) + e); data.died.push((i + j + k) % 3 === 0 ? 1 : 0);
}
const dataset = { variables: Object.keys(data).map((name) => ({ id: name, name, label: name, type: typeof data[name][0] === 'number' ? 'number' : 'text' })), rows: data.y.map((_, i) => Object.fromEntries(Object.keys(data).map((name) => [name, data[name][i]]))) };
const crossed = lm('y ~ a * b', data);

async function notesOf(fn, values, given = [], locale = 'ja') {
  const result = { kind: 'generated', fn, values, further: await furtherResults(fn, values, given), intervals: await gridIntervals(values) };
  return analysisTables({ section: `rs:${fn}`, result: { ...result, autoTables: autoTablesOf(`rs:${fn}`, result, dataset, api) }, inputSnapshot: { dataset } }, locale).flatMap(({ notes }) => notes ?? []);
}

test('means over a factor of an interaction are noticed, and in what is made of them', () => {
  const means = emmeans(crossed, 'a');
  assert.equal(averagesInteraction(means), true);
  assert.equal(averagesInteraction(emmeans(crossed, ['a', 'b'])), false, 'nothing is averaged');
  assert.equal(averagesInteraction(emmeans(crossed, 'a', { by: 'b' })), false, 'within each level');
  assert.equal(averagesInteraction(emmeans(lm('y ~ a + b', data), 'a')), false, 'no interaction');
  const compared = pairs(means);
  assert.equal(averagesInteraction(compared), false, 'the engine does not hand it on');
  assert.equal(averagesInteraction(compared, [{ result: { values: means } }]), true);
  // And on from there.
  assert.equal(averagesInteraction(emmTest(compared), [{ result: { values: compared, dataNotes: [{ key: 'interactionAveraged' }] } }]), true);
  assert.equal(new Set(DATA_NOTES.interactionAveraged).size, 8);
});

test('no note of the means, their comparisons and other scales stays in English', async () => {
  const logistic = glm('died ~ a + b', data, { family: 'binomial' });
  const means = emmeans(crossed, 'a');
  const odds = emmeans(logistic, 'a');
  const results = [['emmeans', means], ['pairs', pairs(means)], ['contrast', contrast(means, 'eff')], ['emmeans', odds], ['pairs', pairs(odds)], ['regrid', regrid(odds)], ['emmTest', emmTest(pairs(odds))]];
  for (const [fn, values] of results) {
    const notes = await notesOf(fn, values);
    for (const note of notes) assert.doesNotMatch(note, /[A-Za-z]{3,} (?:[a-z]+ )*(?:the|of|is|are|for|used|method)\b/, `${fn}: ${note}`);
  }
  assert.ok((await notesOf('emmeans', means)).includes('信頼水準: 0.95'));
  assert.ok((await notesOf('emmeans', means, [], 'de')).includes('Konfidenzniveau: 0,95'));
  assert.ok((await notesOf('emmeans', means, [], 'en')).some((note) => /^Confidence level used: 0\.95$/.test(note)), 'the English of the engine stays');
});

test('the head of the means is in words', async () => {
  const heads = async (values, locale) => {
    const result = { kind: 'generated', fn: 'emmeans', values, further: await furtherResults('emmeans', values), intervals: await gridIntervals(values) };
    return analysisTables({ section: 'rs:emmeans', result: { ...result, autoTables: autoTablesOf('rs:emmeans', result, dataset, api) }, inputSnapshot: { dataset } }, locale)[0].columns.map(({ label }) => label);
  };
  for (const [locale, word] of [['ja', '推定平均'], ['en', 'estimated mean'], ['fr', 'moyenne estimée']]) {
    const found = await heads(emmeans(crossed, 'a'), locale);
    assert.ok(found.includes(word) && !found.includes('emmean'), found.join());
  }
});

test('every sentence has words in all languages, without a place left open', () => {
  const sentences = [
    'Conf-level adjustment: bonferroni method for 3 estimates', 'P value adjustment: tukey method for comparing a family of 3 estimates', 'Conf-level adjustment: scheffe method with rank 2', 'P value adjustment: scheffe method with rank 2',
    'Conf-level adjustment: tukey method for varying family sizes', 'P value adjustment: scheffe method with rank (varies)', 'Cross-group P-value adjustment: holm method for 2 tests', 'Degrees-of-freedom method: user-specified',
    'Degrees-of-freedom method: inherited from kenward-roger when re-gridding', 'Degrees-of-freedom method: asymptotic', 'Results are given on the log odds ratio (not the response) scale.', 'The following messages apply only to some rows:',
    '* P value adjustment: mvt method for 3 tests', 'Note: adjust = "tukey" was changed to "sidak"\nbecause "tukey" is only appropriate for one set of pairwise comparisons', 'Intervals are back-transformed from the logit scale', 'Tests are performed on the log scale',
    'Note: contrasts are still on the log scale. Consider using\n      regrid() if you want contrasts of back-transformed estimates.', 'Bias adjustment applied based on sigma = 0.123456789', 'P values are right-tailed', 'P values are left-tailed',
    'Statistics are tests of equivalence with a threshold of 0.5', 'Statistics are tests of noninferiority with a threshold of 0.5', 'Statistics are tests of nonsuperiority with a threshold of 0.5', 'd: df1 reduced due to linear dependence', 'e: df1 reduced due to non-estimability',
    'Results are averaged over the levels of: b', 'NOTE: Results may be misleading due to involvement in interactions',
  ];
  for (const sentence of sentences) {
    const said = RESULT_TABLE_LOCALES.map((locale) => engineNote(sentence, locale));
    assert.equal(new Set(said).size, 8, sentence);
    for (const text of said) assert.doesNotMatch(text, /\{|\}|undefined|regrid/, sentence);
  }
  assert.match(engineNote('Bias adjustment applied based on sigma = 0.123456789', 'fr'), /sigma = 0,123457/);
  assert.equal(engineNote('n = 36', 'ja'), 'n = 36');
});
