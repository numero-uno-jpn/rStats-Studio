// Effect sizes beside the rank tests and the tests of a table, against R (effectsize: rank_biserial, rank_epsilon_squared, cramers_v).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { analysisTables } from '../src/analyses/registry.js';
import { run as contingency } from '../src/analyses/contingency/run.js';
import { run as groups } from '../src/analyses/group-comparison/run.js';
import { createTranslator } from '../src/i18n/messages.js';
import { RESULT_TABLE_LOCALES } from '../src/i18n/result-tables.js';
import { loadRStats } from '../src/services/rstats.js';
import { notebookApp } from './helpers/notebook-app.js';

const api = await loadRStats();
const { data, r } = JSON.parse(readFileSync(new URL('./fixtures/rank-and-table-effects.json', import.meta.url), 'utf8'));
const names = Object.keys(data);
const rows = data.y.map((_, i) => Object.fromEntries(names.map((name) => [name, data[name][i]])));
const variables = names.map((name) => ({ id: name, name, type: name === 'y' ? 'number' : 'text', role: name === 'y' ? 'continuous' : 'nominal' }));
const { analysisOptionDefaults } = notebookApp().options;
async function made(section, run, options) {
  const all = { ...analysisOptionDefaults, ...options };
  const dataset = { variables, rows };
  const result = await run({ api, rs: api.core, executionDataset: dataset, executionSection: section, executionLocale: 'en', executionOptions: all, getOption: (key) => all[key], locale: { value: 'en' }, t: createTranslator('en') });
  return JSON.parse(JSON.stringify({ section: section === 'nonparametric' ? 'groups' : section, options: all, inputSnapshot: { dataset }, result }));
}
const notes = (record, locale = 'en') => analysisTables(record, locale).find(({ id }) => id === 'test').notes.join(' ');

test('Mann–Whitney: the rank-biserial correlation and the share of the pairs', async () => {
  const record = await made('nonparametric', groups, { outcomeVariable: 'y', groupVariable: 'two', nonparametricTwoGroupTest: 'wilcoxon' });
  assert.ok(notes(record).includes(`r = ${r.biserial.toFixed(3).replace('-', '−')}: a value of a is larger than one of b in ${(50 * (r.biserial + 1)).toFixed(1)}%`), notes(record));
  // Against another shift W counts other pairs.
  assert.doesNotMatch(notes(await made('nonparametric', groups, { outcomeVariable: 'y', groupVariable: 'two', nonparametricTwoGroupTest: 'wilcoxon', nonparametricMu: 1 })), /biserial/);
});

test('Kruskal–Wallis: epsilon squared', async () => {
  assert.ok(notes(await made('nonparametric', groups, { outcomeVariable: 'y', groupVariable: 'three' })).includes(`ε² = ${r.epsilon.toFixed(3)}`));
});

test('tables of two and of three columns: Cramér’s V, in every language', async () => {
  for (const [column, value] of [['two', r.v2], ['three', r.v3]]) {
    const record = await made('contingency', contingency, { contingencyRowVariable: 'answer', contingencyColumnVariable: column, contingencyTest: 'chisq' });
    assert.ok(Math.abs(record.result.contingency.cramerV - value) < 1e-12);
    for (const locale of RESULT_TABLE_LOCALES) assert.match(notes(record, locale), new RegExp(value.toFixed(3).replace('.', '[.,]')));
  }
  const kappa = await made('contingency', contingency, { contingencyRowVariable: 'two', contingencyColumnVariable: 'other', contingencyTest: 'kappa' });
  assert.equal(kappa.result.contingency.cramerV, null);
});
