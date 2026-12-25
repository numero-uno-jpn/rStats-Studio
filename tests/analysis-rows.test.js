// "Rows used in this analysis" (docs/UI_SPECIFICATION.ja.md §54): a condition that one analysis has for itself.
import test from 'node:test';
import assert from 'node:assert/strict';
import { nextTick } from 'vue';
import { notebookApp } from './helpers/notebook-app.js';
import { followedRowFilters, ownRowFilter, readsRows, withOwnRows } from '../src/services/analysis-rows.js';
import { analysisSignature } from '../src/services/analysis-signature.js';
import { buildAnalysisDataset } from '../src/services/data-definitions.js';
import { resetSectionOptions } from '../src/services/section-options.js';
import { ANALYSIS_ROWS_TEXTS } from '../src/i18n/analysis-rows.js';
import { creationDataset } from '../src/services/dataset-versions.js';

const column = (name, more = {}) => ({ id: 'id-' + name, name, label: name, type: 'number', role: 'continuous', ...more });
const X = [1, 2, 3, 4, 5, 60];
const data = (more = {}) => ({
  id: 'd', name: 'd', revision: 1, variables: [column('x'), column('out'), column('use')],
  rows: X.map((x, i) => ({ __rowId: 'r' + i, x, out: i === 5 ? 1 : 0, use: i === 0 ? 0 : 1 })), ...more,
});
const settings = (condition, section = 'descriptives') => ({ analysisVariable: 'id-x', analysisRowFilters: condition ? { [section]: condition } : {} });
const used = (card) => [card.dataDefinitions.includedRows, card.dataDefinitions.totalRows];
const conditions = (app) => JSON.parse(JSON.stringify(app.options.analysisRowFilters.value));

test('the condition is for one analysis and is put beside the row filter of the data', async () => {
  const app = notebookApp(data({ rowFilter: { expression: 'use == 1 | x > 100' } }));
  const card = await app.run('descriptives', settings('out == 0 | x < 0'));
  assert.ok(card, app.error());
  assert.deepEqual(used(card), [4, 6]);
  assert.equal(card.dataDefinitions.filterExpression, '(use == 1 | x > 100) & (out == 0 | x < 0)');
  assert.ok(card.dependencies.columnIds.includes('id-out'));
  assert.equal(app.state(card), 'latest');
  // The data, and the data kept to be loaded again, are without it.
  assert.equal(app.dataset.value.rowFilter.expression, 'use == 1 | x > 100');
  assert.equal(creationDataset(card, app.notebook.datasetVersions.value).dataset.rowFilter.expression, 'use == 1 | x > 100');
  const other = await app.run('frequencies', { frequencyVariable: 'id-x' });
  assert.ok(other, app.error());
  assert.deepEqual(used(other), [5, 6]);
});

test('without a condition a card has the signature it always had; with one, the condition is part of it', async () => {
  const app = notebookApp(data());
  const plain = await app.run('descriptives', settings(''));
  assert.equal(Object.hasOwn(plain.dependencies, 'rowCondition'), false);
  // Calculated before the condition could be written.
  assert.equal(analysisSignature({ id: 'd', variables: [column('x')], rows: [{ __rowId: 'a', x: 1 }] }, { columnIds: ['id-x'] }), '933fedfabb131e0d');
  const own = await app.run('descriptives', settings('out == 0'));
  const another = await app.run('descriptives', settings('out == 1 | x < 3'));
  assert.equal(new Set([plain, own, another].map(({ signature }) => signature)).size, 3);
  for (const card of [plain, own, another]) assert.equal(app.state(card), 'latest');
});

test('a value of the column in the condition makes the card out of date; it is calculated again with the condition', async () => {
  const app = notebookApp(data());
  const card = await app.run('descriptives', settings('out == 0'));
  app.change({ ...app.dataset.value, rows: app.dataset.value.rows.map((row, i) => (i === 4 ? { ...row, out: 1 } : row)) });
  assert.equal(app.state(card), 'stale');
  assert.deepEqual(used(await app.rerun(card)), [4, 6]);
  assert.equal(app.state(card), 'latest');
});

test('a renamed column is followed in the form and in the cards', async () => {
  const app = notebookApp(data());
  const card = await app.run('descriptives', settings('out == 0'));
  const rename = (name) => app.change({ ...app.dataset.value,
    variables: app.dataset.value.variables.map((item) => (item.id === 'id-out' ? { ...item, name, label: name } : item)),
    rows: app.dataset.value.rows.map(({ out, ...row }) => ({ ...row, [name]: out })) });
  rename('outlier');
  await nextTick();
  assert.deepEqual(conditions(app), { descriptives: 'outlier == 0' });
  assert.equal(app.state(card), 'latest');
  app.options.analysisRowFilters.value = {};
  app.notebook.openHistory(app.card(card));
  assert.deepEqual(conditions(app), { descriptives: 'outlier == 0' });
  assert.deepEqual(used(await app.rerun(card)), [5, 6]);
  assert.deepEqual(followedRowFilters({ a: 'x > 1', b: '' }, [column('x')], [{ ...column('x'), name: 'y', label: 'y' }]), { a: 'y > 1', b: '' });
});

test('opening a card puts back its own condition, and leaves those of the other analyses', async () => {
  const app = notebookApp(data());
  const plain = await app.run('descriptives', settings(''));
  app.options.analysisRowFilters.value = { descriptives: 'x > 2', frequency: 'out == 0' };
  app.notebook.openHistory(app.card(plain));
  assert.deepEqual(conditions(app), { frequency: 'out == 0' });
  // A card from before the setting existed.
  const { analysisRowFilters: _none, ...before } = app.card(plain).options;
  app.options.analysisRowFilters.value = { descriptives: 'x > 2', frequency: 'out == 0' };
  app.notebook.analysisHistory.value = [{ ...app.card(plain), options: before }];
  app.notebook.openHistory(app.card(plain));
  assert.deepEqual(conditions(app), { frequency: 'out == 0' });
});

test('a fixed result is compared on its own rows', async () => {
  const app = notebookApp(data({ rowFilter: { expression: 'use == 1' } }));
  const card = await app.run('descriptives', settings('out == 0'));
  app.notebook.toggleNotebookFixed(app.card(card));
  app.change({ ...app.dataset.value, rows: app.dataset.value.rows.map((row, i) => (i === 2 ? { ...row, x: 30 } : row)) });
  app.notebook.compareNotebookBlock(app.card(card));
  await app.settled();
  assert.equal(app.error(), '');
  const made = app.notebook.analysisHistory.value.find((record) => record.comparisonOf === card.id);
  assert.deepEqual(used(made), [4, 6]);
  assert.deepEqual(made.result.formattedByLocale, card.result.formattedByLocale);
});

test('a condition that cannot be read stops the run and says where it is', async () => {
  for (const wrong of ['out ==', 'out) | (x', 'nothing == 1', 'out']) {
    const app = notebookApp(data({ rowFilter: { expression: 'use == 1' } }));
    assert.equal(await app.run('descriptives', settings(wrong)), null, wrong);
    assert.match(app.error(), /Rows used in this analysis/, wrong);
  }
  assert.throws(() => withOwnRows(data(), 'out) | (x'));
  assert.equal(buildAnalysisDataset(withOwnRows(data(), 'out == 0')).info.includedRows, 5);
});

test('typed values and typed tables have no rows; an example and other data start without a condition', () => {
  assert.equal(readsRows('contingency', { contingencySource: 'direct' }), false);
  assert.equal(readsRows('contingency', { contingencySource: 'data' }), true);
  assert.equal(ownRowFilter('contingency', { contingencySource: 'direct', analysisRowFilters: { contingency: 'x > 1' } }), '');
  const app = notebookApp(data());
  const { options, choices, dataset } = app;
  options.analysisRowFilters.value = { descriptives: 'out == 0', frequency: 'x > 1' };
  resetSectionOptions({ section: 'descriptives', refs: options.analysisOptionRefs, defaults: options.analysisOptionDefaults, applyDatasetDefaults: choices.applyDatasetDefaults, dataset: dataset.value });
  assert.deepEqual(conditions(app), { frequency: 'x > 1' });
  choices.applyDatasetDefaults(dataset.value);
  assert.deepEqual(conditions(app), {});
});

test('the words are there in all languages', () => {
  for (const [key, texts] of Object.entries(ANALYSIS_ROWS_TEXTS)) {
    assert.equal(texts.length, 8, key);
    const holes = (text) => (text.match(/\{\w+\}/g) ?? []).sort().join();
    for (const text of texts) { assert.ok(text.trim(), key); assert.equal(holes(text), holes(texts[0]), key); }
  }
});
