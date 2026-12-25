// The examples of the direct input (docs/UI_SPECIFICATION.ja.md §37): complete in eight languages, calculated without a hint
// of something missing, and with the values of R 4.5.2 (stats; the N − 1 χ², Stuart–Maxwell and kappa from their formulas).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { run as runCounts } from '../src/analyses/contingency/run.js';
import { run as runMeans } from '../src/analyses/summary-means/run.js';
import { DIRECT_EXAMPLES, directExamples, directExampleTable } from '../src/data/direct-examples.js';
import { DIRECT_LOCALES, directNames, directText } from '../src/i18n/direct-entry.js';
import { createTranslator } from '../src/i18n/messages.js';
import { usesNoData } from '../src/services/analysis-rows.js';
import { TESTS_OF_KIND, contingencyProblem } from '../src/services/contingency.js';
import { TABLE_KINDS, countsOf, isOneProportion, isSummaryKind, tableProblem } from '../src/services/count-table.js';
import { loadRStats } from '../src/services/rstats.js';
import { summaryHint } from '../src/services/summary-table.js';
import { notebookApp } from './helpers/notebook-app.js';

const expected = JSON.parse(readFileSync(new URL('./fixtures/direct-examples.json', import.meta.url), 'utf8'));
const api = await loadRStats();
const { analysisOptionDefaults } = notebookApp().options;
const numbersIn = (value) => (typeof value === 'number' ? [value] : value && typeof value === 'object' ? Object.values(value).flatMap(numbersIn) : []);

test('every kind of table has examples, with every text in eight languages', () => {
  for (const kind of TABLE_KINDS) assert.ok(directExamples(kind, 'en').length, kind);
  for (const { id, title, description, rows = [], columns = [] } of DIRECT_EXAMPLES) {
    for (const texts of [title, description, ...rows, ...columns]) assert.ok(texts.length === DIRECT_LOCALES.length && texts.every(Boolean), id);
  }
});

test('every example can be calculated in every language, and gives what R gives', async () => {
  assert.deepEqual(Object.keys(expected).sort(), DIRECT_EXAMPLES.map(({ id }) => id).sort());
  for (const example of DIRECT_EXAMPLES) for (const locale of DIRECT_LOCALES) {
    const table = directExampleTable(example, locale);
    if (isSummaryKind(example.kind)) assert.equal(summaryHint(table, directText(locale), []), '', example.id);
    else assert.ok(!tableProblem(table), example.id);
    if (example.settings.contingencyTest) {
      assert.ok(TESTS_OF_KIND[example.kind].includes(example.settings.contingencyTest), example.id);
      assert.ok(!contingencyProblem(example.settings.contingencyTest, countsOf(table, directNames(locale, example.kind))), example.id);
    }
    assert.equal(isOneProportion(table), example.id === 'events-one');
    const options = { ...analysisOptionDefaults, ...example.settings, contingencySource: 'direct', directTable: table };
    const result = await (example.kind === 'means' ? runMeans : runCounts)({ api, rs: api.core, executionDataset: { variables: [], rows: [] }, executionLocale: locale, getOption: (key) => options[key], t: createTranslator(locale) });
    const found = numbersIn(result);
    for (const value of expected[example.id]) assert.ok(found.some((number) => Math.abs(number - value) <= 1e-9 * Math.max(1, Math.abs(value))), `${example.id} (${locale}): ${value}`);
  }
});

test('the data on the left have no part in typed values only: not once a column is chosen, nor for a model of the data', () => {
  assert.ok(usesNoData('rs:powerTTest', {}) && usesNoData('rs:pnorm', {}));
  assert.ok(!usesNoData('rs:pnorm', { generatedForms: { 'rs:pnorm': { values: { x: { column: 'a' } } } } }));
  for (const section of ['ttests', 'contingency', 'rs:glmPredict', 'rs:loess']) assert.ok(!usesNoData(section, {}), section);
});
