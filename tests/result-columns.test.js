// Results given back to the data as columns (docs/UI_SPECIFICATION.ja.md §54).
import { readFileSync } from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as core from '@numero-uno-jpn/rstats';
import * as causal from '@numero-uno-jpn/rstats/causal';
import { cutree, dist, hclust, kmeans } from '@numero-uno-jpn/rstats/multivariate';
import { notebookApp } from './helpers/notebook-app.js';
import { outputKey, readsColumn, resultColumns, resultColumnState } from '../src/analyses/result-columns.js';
import { RESULT_COLUMN_TEXTS } from '../src/i18n/result-columns.js';
import { originText } from '../src/i18n/data-transform.js';
import { parseProjectSnapshot, serializeProjectSnapshot } from '../src/services/project-file.js';
import { isResultColumn } from '../src/services/transforms/derived-columns.js';
import { mergeWorksheetRows } from '../src/services/worksheet-sync.js';

const number = (name) => ({ id: 'id-' + name, name, label: name, type: 'number', role: 'continuous' });
// Row r3 has no y, r6 is left out by a filter on `use`.
const X = [1, 9, 1.2, 5, 8.8, 0.9, 40, 9.3];
const Y = [2, 1, 2.1, null, 1.3, 1.8, 7, 0.8];
const data = (more = {}) => ({
  id: 'd', name: 'd', revision: 1,
  variables: [number('x'), number('y'), number('use')],
  rows: X.map((x, i) => ({ __rowId: 'r' + i, x, y: Y[i], use: i === 6 ? 0 : 1 })),
  rowFilter: { expression: 'use == 1' }, ...more,
});
const USED = [0, 1, 2, 4, 5, 7];
const points = USED.map((i) => [X[i], Y[i]]);
const settings = (method, more = {}) => ({ multivariateMethod: method, multivariateVariables: ['id-x', 'id-y'], ...more });
const values = (app, name) => Object.fromEntries(app.dataset.value.rows.map((row) => [row.__rowId, row[name]]));
const expected = (used) => Object.fromEntries(X.map((_, i) => ['r' + i, USED.includes(i) ? used[USED.indexOf(i)] : null]));
function add(app, card, names) {
  const offer = resultColumns(card);
  const outputs = names ? names.map(([id, name]) => ({ name, output: offer.outputs.find((output) => output.id === id) })) : offer.outputs.filter(({ chosen }) => chosen).map((output) => ({ name: output.name, output }));
  return app.editing.addResultColumns(card, { sources: offer.sources, columns: outputs });
}
const stateOf = (app, name) => resultColumnState(app.dataset.value.variables.find((item) => item.name === name), app.dataset.value, app.notebook.analysisHistory.value).state;

test('the cluster of each row stands beside its row; rows not used have none', async () => {
  const app = notebookApp(data());
  const card = await app.run('multivariate', settings('kmeans', { multivariateKmeansCenters: '2', multivariateSeed: '7' }));
  assert.ok(card, app.error());
  add(app, card);
  core.setSeed(7);
  const fit = kmeans(points, 2, { algorithm: card.options.multivariateKmeansAlgorithm, iterMax: Number(card.options.multivariateKmeansIterMax), nstart: Number(card.options.multivariateKmeansNstart) });
  assert.deepEqual(values(app, 'cluster_kmeans'), expected(fit.cluster));
  const variable = app.dataset.value.variables[2];
  assert.deepEqual([variable.name, variable.type, variable.role], ['cluster_kmeans', 'integer', 'nominal']);
  assert.equal(app.state(card), 'latest');
});

test('k-means starts from 25 points; a card made with another number keeps it when it is run again', async () => {
  const app = notebookApp(data());
  const card = await app.run('multivariate', settings('kmeans', { multivariateKmeansCenters: '2', multivariateSeed: '7' }));
  assert.ok(card, app.error());
  assert.equal(Number(card.options.multivariateKmeansNstart), 25);
  // As the cards made before 25 was the first value.
  const before = await app.run('multivariate', settings('kmeans', { multivariateKmeansCenters: '2', multivariateSeed: '7', multivariateKmeansNstart: 1 }));
  assert.ok(before, app.error());
  app.options.multivariateKmeansNstart.value = 25;
  const again = await app.rerun(before);
  assert.equal(Number(again.options.multivariateKmeansNstart), 1);
});

test('hierarchical clusters and component scores are those of the engine, also after the rows were sorted', async () => {
  const app = notebookApp(data());
  const cluster = await app.run('multivariate', settings('cluster', { multivariateClusters: '2', multivariateHeight: '' }));
  assert.ok(cluster, app.error());
  add(app, cluster);
  assert.deepEqual(values(app, 'cluster_hclust'), expected(cutree(hclust(dist(points), { method: cluster.options.multivariateLinkage }), { k: 2 }).values));

  const pca = await app.run('multivariate', settings('pca'));
  assert.ok(pca, app.error());
  const offer = resultColumns(pca);
  assert.deepEqual(offer.outputs.map(({ name, chosen }) => [name, chosen]), [['PC1_pca', true], ['PC2_pca', true]]);
  app.change({ ...app.dataset.value, rows: app.dataset.value.rows.slice().reverse() });
  add(app, pca);
  const { x } = core.prcomp(points, { center: true, scale: pca.options.multivariateScale === true });
  assert.deepEqual(values(app, 'PC1_pca'), expected(x.map((row) => row[0])));
  assert.deepEqual(values(app, 'PC2_pca'), expected(x.map((row) => row[1])));
});

test('the outlier mark: 0 everywhere without one, 1 for every row with the tested value', async () => {
  const one = async (cells) => {
    const app = notebookApp({ id: 'd', name: 'd', revision: 1, variables: [number('x')], rows: cells.map((x, i) => ({ __rowId: 'r' + i, x })) });
    const card = await app.run('descriptives', { analysisVariable: 'id-x' });
    assert.ok(card, app.error());
    const offer = resultColumns(card);
    if (!offer) return null;
    add(app, card);
    return [offer.outputs[0].found, app.dataset.value.rows.map((row) => row.outlier_grubbs)];
  };
  assert.deepEqual(await one([1, 2, 3, 4, null, 5]), [false, [0, 0, 0, 0, null, 0]]);
  assert.deepEqual(await one([1, 2, 1.5, 1.8, 2.1, 1.2, 1.7, null, 30]), [true, [0, 0, 0, 0, 0, 0, 0, null, 1]]);
  const twice = [...Array.from({ length: 40 }, (_, i) => 1 + (i % 7) / 10), 30, 30];
  assert.deepEqual(await one(twice), [true, twice.map((x) => (x === 30 ? 1 : 0))]);
  assert.equal(await one([2, 2, 2, 2]), null);
});

test('one step of the history; no name twice; the cells cannot be typed into', async () => {
  const app = notebookApp(data());
  const card = await app.run('multivariate', settings('pca'));
  const before = app.dataset.value.variables.length;
  assert.equal(add(app, card, [['pc1', 'x']]), null);
  assert.equal(add(app, card, [['pc1', 'p'], ['pc2', 'p']]), null);
  assert.equal(app.dataset.value.variables.length, before);
  add(app, card);
  const after = values(app, 'PC1_pca');
  app.editing.undoDatasetEdit();
  assert.equal(app.dataset.value.variables.length, before);
  app.editing.redoDatasetEdit();
  assert.deepEqual(values(app, 'PC1_pca'), after);
  const { variables, rows } = app.dataset.value;
  const cells = rows.map((row) => [row.__rowId, ...variables.map(({ name }) => (name === 'PC1_pca' ? '99' : row[name] ?? ''))]);
  assert.deepEqual(mergeWorksheetRows(cells, variables, rows).map((row) => row.PC1_pca), rows.map((row) => row.PC1_pca));
});

test('the values stay until they are updated by hand', async () => {
  const app = notebookApp(data());
  const card = await app.run('multivariate', settings('pca'));
  add(app, card);
  const first = values(app, 'PC1_pca');
  assert.equal(stateOf(app, 'PC1_pca'), 'same');
  app.change({ ...app.dataset.value, rows: app.dataset.value.rows.map((row) => (row.__rowId === 'r0' ? { ...row, x: 3 } : row)) });
  assert.equal(stateOf(app, 'PC1_pca'), 'old');
  await app.rerun(card.id);
  assert.equal(app.state(card), 'latest');
  assert.equal(stateOf(app, 'PC1_pca'), 'differs');
  assert.deepEqual(values(app, 'PC1_pca'), first);
  const variable = app.dataset.value.variables.find(({ name }) => name === 'PC1_pca');
  const { output } = resultColumnState(variable, app.dataset.value, app.notebook.analysisHistory.value);
  app.editing.updateResultColumn(variable.id, output);
  assert.equal(stateOf(app, 'PC1_pca'), 'same');
  assert.notDeepEqual(values(app, 'PC1_pca'), first);
  app.editing.undoDatasetEdit();
  assert.deepEqual([values(app, 'PC1_pca'), stateOf(app, 'PC1_pca')], [first, 'differs']);
  app.notebook.analysisHistory.value = [];
  assert.equal(stateOf(app, 'PC1_pca'), 'gone');
});

test('a result that reads the column, directly or through others, is recognised', () => {
  const made = (id, recordId) => ({ id, name: id, derivedFrom: { live: false, op: 'analysis', analysis: { recordId } } });
  const live = { id: 'l', name: 'l', derivedFrom: { live: true, op: 'number', sources: ['c'] } };
  const variables = [number('x'), made('c', 'A'), live, made('d', 'B')];
  const card = (id, columnIds) => ({ id, dependencies: { columnIds } });
  const reads = (ids) => readsColumn(card('A', ids), 'c', variables, [card('B', ['l'])]);
  assert.deepEqual([reads(['id-x']), reads(['c']), reads(['l']), reads(['d'])], [false, true, true, true]);
});

test('the column and its origin are kept in a project file', async () => {
  const app = notebookApp(data());
  const card = await app.run('multivariate', settings('kmeans', { multivariateKmeansCenters: '2', multivariateSeed: '7' }));
  add(app, card);
  const saved = serializeProjectSnapshot(app.dataset.value, app.notebook.analysisHistory.value);
  const read = parseProjectSnapshot(JSON.parse(saved));
  const variable = read.dataset.variables.find(({ name }) => name === 'cluster_kmeans');
  assert.ok(isResultColumn(variable));
  assert.equal(outputKey(resultColumns(read.notebook[0]).outputs[0]), variable.derivedFrom.analysis.key);
  assert.match(originText('en', variable, read.dataset.variables), /^Cluster number \(record “.+”\)$/);
});

test('every text is there in the 8 languages, with the same places to fill', () => {
  for (const [key, texts] of Object.entries(RESULT_COLUMN_TEXTS)) {
    assert.equal(texts.length, 8, key);
    const places = (text) => (text.match(/\{\w+\}/g) ?? []).sort().join();
    for (const text of texts) assert.equal(places(text), places(texts[0]), key + ': ' + text);
  }
});

// Row numbers are found through the places the design kept: the covariates may be categories.
async function people() {
  const { default: made } = await import('../src/data/preset-datasets/treated-older-patients.js');
  const names = made.variables.map(({ name }) => name);
  const cells = made.rows.map((row) => (Array.isArray(row) ? Object.fromEntries(names.map((name, i) => [name, row[i]])) : row));
  const rows = cells.map((row, i) => ({ ...row, __rowId: 'r' + i, bmi: i % 23 === 4 ? null : row.bmi, use: i % 17 === 2 ? 0 : 1 }));
  const variables = [...names, 'use'].map((name) => (typeof cells[0][name] === 'number' || name === 'use' ? number(name) : { id: 'id-' + name, name, label: name, type: 'text', role: 'nominal' }));
  const used = [...rows.keys()].filter((i) => rows[i].use && rows[i].bmi !== null);
  const pick = (name) => used.map((i) => rows[i][name]);
  const treat = pick('treatment').map((value) => Number(value === 'treated'));
  const options = { psTreatmentVariable: 'id-treatment', psTreatedValue: 'treated', psCovariates: ['id-age', 'id-sex', 'id-bmi'], psOutcomeType: 'none' };
  return { app: notebookApp({ id: 'd', name: 'd', revision: 1, variables, rows, rowFilter: { expression: 'use == 1' } }), rows, used, treat, options, columns: { age: pick('age'), sex: pick('sex'), bmi: pick('bmi') } };
}
const nearly = (actual, wanted) => {
  assert.deepEqual(Object.keys(actual), Object.keys(wanted));
  for (const [id, value] of Object.entries(wanted)) assert.ok(value === null ? actual[id] === null : Math.abs(actual[id] - value) < 1e-10, `${id}: ${actual[id]} ≠ ${value}`);
};

test('matching: score, mark, set and weight stand beside their rows; rows not used are marked 0', async () => {
  for (const [ratio, estimand] of [[1, 'ATT'], [2, 'ATT'], [1, 'ATC']]) {
    const { app, rows, used, treat, options, columns } = await people();
    const card = await app.run('propensity', { ...options, psMethod: 'match', psMatchEstimand: estimand, psMatchRatio: ratio, psCaliper: 0.2 });
    assert.ok(card, app.error());
    const offer = resultColumns(card);
    assert.deepEqual(offer.outputs.map(({ name, chosen }) => [name, chosen]), [['ps_psm', true], ['logit_ps_psm', false], ['matched_psm', true], ['pair_psm', true], ['weight_psm', true]]);
    add(app, card, offer.outputs.map(({ id, name }) => [id, name]));
    const fit = causal.weightit(treat, columns, { estimand });
    core.setSeed(20260101);
    const pairs = causal.match(treat, core.qlogis(fit.ps), { estimand, M: ratio, caliper: 0.2 });
    const weights = causal.matchWeights(pairs);
    const beside = (list, other = null) => Object.fromEntries(rows.map((row, i) => [row.__rowId, used.includes(i) ? list[used.indexOf(i)] : other]));
    nearly(values(app, 'ps_psm'), beside(fit.ps));
    nearly(values(app, 'logit_ps_psm'), beside(core.qlogis(fit.ps)));
    nearly(values(app, 'matched_psm'), beside(weights.map((weight) => Number(weight > 0)), 0));
    nearly(values(app, 'weight_psm'), beside(weights.map((weight) => weight || null)));
    // Every pair of the engine has one number, and nobody else has it.
    const set = values(app, 'pair_psm');
    const at = (place) => set['r' + used[place - 1]];
    pairs.indexTreated.forEach((treated, i) => assert.equal(at(treated), at(pairs.indexControl[i])));
    const sizes = Object.values(set).filter((value) => value !== null).reduce((all, value) => all.set(value, (all.get(value) ?? 0) + 1), new Map());
    assert.ok([...sizes.values()].every((size) => size === ratio + 1));
    assert.equal(sizes.size, pairs.indexTreated.length / ratio);
    assert.equal(Math.max(...sizes.keys()), sizes.size);
    assert.equal(stateOf(app, 'matched_psm'), 'same');
    assert.equal(app.state(card), 'latest');
  }
});

test('weighting: the weights after the limit; without a score only the weights', async () => {
  const { app, rows, used, treat, options, columns } = await people();
  const card = await app.run('propensity', { ...options, psMethod: 'weight', psWeightEstimand: 'ATE', psWeightMethod: 'glm', psTrim: '0.05' });
  assert.ok(card, app.error());
  app.change({ ...app.dataset.value, rows: app.dataset.value.rows.slice().reverse() });
  add(app, resultColumns(card) && card);
  const fit = causal.weightit(treat, columns, { estimand: 'ATE' });
  const beside = (list) => Object.fromEntries(rows.map((row, i) => [row.__rowId, used.includes(i) ? list[used.indexOf(i)] : null]).reverse());
  nearly(values(app, 'ps_iptw'), beside(fit.ps));
  nearly(values(app, 'weight_iptw'), beside(causal.trimWeights(fit, { at: 0.95 }).weights));

  const second = await people();
  const balanced = await second.app.run('propensity', { ...second.options, psMethod: 'weight', psWeightEstimand: 'ATT', psWeightMethod: 'ebal', psTrim: '0' });
  assert.ok(balanced, second.app.error());
  assert.deepEqual(resultColumns(balanced).outputs.map(({ name }) => name), ['weight_iptw']);
});

// One value for each row of a model. tests/fixtures/row-values.json: data with empty cells, a row filter, words, weights of 0
// and times out of order, and the values R 4.5.2 gives (lm, glm, survival::coxph, MASS::lda, cmdscale, stl).
const { columns: COLUMNS, rows: CELLS, expected: FROM_R } = JSON.parse(readFileSync(new URL('./fixtures/row-values.json', import.meta.url), 'utf8'));
const modelData = () => ({
  id: 'm', name: 'm', revision: 1, rowFilter: { expression: 'use == 1' },
  variables: COLUMNS.slice(1).map((name) => (name === 'g' ? { id: 'id-g', name, label: name, type: 'text', role: 'nominal' } : number(name))),
  rows: CELLS.map((cells) => Object.fromEntries(cells.map((cell, k) => [COLUMNS[k], cell]))),
});
const MODELS = [
  ['regression', { outcomeVariable: 'id-y', predictorVariable: 'id-x', regressionFormula: `y ~ x + g`, regressionWeights: 'id-w' }, ['fitted_lm', 'resid_lm', 'rstandard_lm', 'leverage_lm', 'cooks_lm']],
  ['regression', { outcomeVariable: 'id-y', predictorVariable: 'id-x', regressionFormula: `y ~ x + g`, regressionWeights: 'id-w', regressionNaAction: 'exclude' }, ['fitted_lm', 'resid_lm', 'rstandard_lm', 'leverage_lm', 'cooks_lm']],
  ['glm', { glmResponseVariable: 'id-e', glmPredictorVariables: ['id-x', 'id-g'], glmFamily: 'binomial', glmLink: 'logit', glmFormula: `e ~ x + g` }, ['fitted_glm', 'resid_glm', 'pearson_glm', 'leverage_glm', 'cooks_glm']],
  ['coxph', { coxTimeVariable: 'id-t', coxStatusVariable: 'id-e', coxEventValue: '1', coxPredictorVariables: ['id-x', 'id-g'], coxStrataVariable: '', coxFormula: `Surv(t, e) ~ x + g` }, ['lp_coxph', 'martingale_coxph', 'deviance_coxph']],
  ['multivariate', { multivariateMethod: 'lda', multivariateLdaGrouping: 'id-g', multivariateLdaPredictors: ['id-x', 'id-y'] }, ['class_lda', 'prob_b_lda', 'LD1_lda']],
  ['multivariate', { multivariateMethod: 'mds', multivariateVariables: ['id-x', 'id-y'], multivariateMdsDimensions: '2' }, ['MDS1', 'MDS2']],
  ['decomposition', { decompMethod: 'stl', decompValueVariable: 'id-s', decompOrderVariable: 'id-when', decompFrequency: '4', decompSWindow: 'periodic' }, ['trend_stl', 'seasonal_stl', 'remainder_stl']],
];
for (const [section, settingsOf, names] of MODELS) {
  test(`${section} ${settingsOf.multivariateMethod ?? settingsOf.regressionNaAction ?? ''}: each value stands beside its row and is that of R`, async () => {
    const app = notebookApp(modelData());
    const card = await app.run(section, settingsOf);
    assert.ok(card, app.error());
    const offer = resultColumns(card);
    assert.deepEqual(names.filter((name) => !offer?.outputs.some((output) => output.name === name)), []);
    add(app, card, offer.outputs.map(({ id, name }) => [id, name]));
    for (const name of names) {
      const found = values(app, name);
      // The direction of an axis is arbitrary.
      const first = Object.keys(FROM_R[name])[0];
      const sign = /^(LD|MDS)/.test(name) && found[first] * FROM_R[name][first] < 0 ? -1 : 1;
      for (const [id, value] of Object.entries(found)) {
        const wanted = FROM_R[name][id] ?? null;
        if (typeof wanted !== 'number') assert.equal(value, wanted, `${name} ${id}`);
        else assert.ok(typeof value === 'number' && Math.abs(value * sign - wanted) < 1e-6 * Math.max(1, Math.abs(wanted)), `${name} ${id}: ${value}, R ${wanted}`);
      }
    }
    // A card kept before these values were there offers none (its result has no rows).
    if (['regression', 'glm', 'coxph'].includes(card.result.kind)) assert.equal(resultColumns({ ...card, result: { ...card.result, rows: undefined } }), null);
    if (card.result.kind === 'decomposition') assert.equal(resultColumns({ ...card, result: { ...card.result, places: undefined } }), null);
  });
}
