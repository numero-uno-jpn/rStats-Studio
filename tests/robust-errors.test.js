// Robust standard errors of linear and generalized linear models, against R (sandwich and lmtest).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { analysisFigures, analysisTables } from '../src/analyses/registry.js';
import { run as runLinear } from '../src/analyses/correlation-regression/run.js';
import { format as formatLinear } from '../src/analyses/correlation-regression/format.js';
import { run as runGlm } from '../src/analyses/glm/run.js';
import { createTranslator } from '../src/i18n/messages.js';
import { RESULT_TABLE_LOCALES } from '../src/i18n/result-tables.js';
import { unusableColumns } from '../src/services/analysis-dependencies.js';
import { loadRStats } from '../src/services/rstats.js';
import { notebookApp } from './helpers/notebook-app.js';

const api = await loadRStats();
const expected = JSON.parse(readFileSync(new URL('./fixtures/robust-errors.json', import.meta.url), 'utf8'));
const names = Object.keys(expected.data);
const rows = expected.data.y.map((_, i) => Object.fromEntries(names.map((name) => [name, expected.data[name][i]])));
// v1 clinic, v2 arm, v3 sex, v4 age, v5 y, v6 ev, v7 one
const variables = names.map((name) => ({ id: name, name, type: ['age', 'y', 'one'].includes(name) ? 'number' : 'text', role: ['age', 'y', 'one'].includes(name) ? 'continuous' : 'nominal', ...(name === 'arm' ? { levels: ['std', 'new'] } : {}) }));
const { analysisOptionDefaults } = notebookApp().options;
async function record(section, options, data = rows) {
  const all = { ...analysisOptionDefaults, ...options };
  const dataset = { variables, rows: data };
  const run = section === 'glm' ? runGlm : runLinear;
  const result = await run({ api, rs: api.core, executionDataset: dataset, executionSection: section, executionLocale: 'en', executionOptions: all, getOption: (key) => all[key], locale: { value: 'en' }, t: createTranslator('en') });
  return { section, options: all, inputSnapshot: { dataset }, result };
}
const linear = (options, data) => record('regression', { regressionModelType: 'linear', outcomeVariable: 'y', predictorVariable: 'age', regressionFormula: 'v5 ~ v2 + v4', regressionEmmEnabled: false, ...options }, data);
const poisson = (options, data) => record('glm', { glmFamily: 'poisson', glmLink: 'log', glmResponseVariable: 'ev', glmEventValue: 'yes', glmPredictorVariables: ['arm', 'age'], glmFormula: 'v6 ~ v2 + v4', glmShowConfint: true, glmErrors: 'HC0', ...options }, data);
const near = (a, b) => assert.ok(Math.abs(a - b) <= 1e-7 * Math.max(1, Math.abs(b)), `${a} ≠ ${b}`);
const compare = (rowsShown, list, limits) => rowsShown.forEach((row, i) => [row.estimate, row.stdError, row.statistic, row.p, ...row[limits]].forEach((value, j) => near(value, list[i][j])));
const logged = (row) => ({ ...row, limits: row.ratioLimits ? row.ratioLimits.map(Math.log) : row.limits });

test('linear regression: HC0 to HC3 and clusters are those of R, and so are the table and the plot', async () => {
  for (const kind of ['HC3', 'HC2', 'HC1', 'HC0']) compare(analysisTables(await linear({ regressionErrors: kind }), 'en')[0].rows, expected.lm[kind], 'interval');
  const clustered = await linear({ regressionErrors: 'cluster', regressionClusterVariable: 'clinic' });
  const [table, fit] = analysisTables(clustered, 'en');
  compare(table.rows, expected.lmCluster, 'interval');
  assert.match(table.notes.join(), /clusters of “clinic” \(n = 20\)/);
  assert.equal(fit.columns.some(({ key }) => key === 'f'), false);
  near(clustered.result.coefficientPlotData.layers.coefficients[1].lower, expected.lmCluster[1][4]);
  assert.ok(formatLinear(clustered.result, 'en', { api }).length > formatLinear((await linear({ regressionErrors: 'model' })).result, 'en', { api }).length);
});

test('modified Poisson regression: risk ratios of a yes or no with robust errors', async () => {
  for (const kind of ['HC3', 'HC2', 'HC1', 'HC0']) {
    const made = await poisson({ glmErrors: kind });
    const [table] = analysisTables(made, 'en');
    compare(table.rows.map(logged).map((row, i) => (i ? row : { ...row, limits: expected.poisson[kind][0].slice(4) })), expected.poisson[kind], 'limits');
    assert.ok(table.columns.some(({ label }) => label === 'Risk ratio'));
    assert.match(table.notes.join(), /ev = yes.*Robust standard errors/);
  }
  const numbers = await poisson({ glmResponseVariable: 'one', glmFormula: 'v7 ~ v2 + v4' });
  near(numbers.result.robust.stdError[1], expected.poisson.HC0[1][1]);
  assert.ok(analysisTables({ ...numbers, options: { ...numbers.options, glmOffset: 'age' } }, 'en')[0].columns.some(({ label }) => label === 'Rate ratio'));
});

test('logistic regression with clusters; rows without a cluster are left out', async () => {
  const options = { glmFamily: 'binomial', glmLink: 'logit', glmErrors: 'cluster', glmClusterVariable: 'clinic' };
  compare([analysisTables(await poisson(options), 'en')[0].rows[1]].map(logged), [expected.logitCluster[1]], 'limits');
  const { result } = await poisson(options, rows.map((row, i) => (i < 9 ? { ...row, clinic: null } : row)));
  assert.deepEqual([result.robust.count, result.fit.y.length], [19, 180 - 9 - 1]);
});

test('the subgroups take the robust errors, and the interaction is not tested', async () => {
  const { subgroups } = (await poisson({ glmSubgroupExposureVariable: 'arm', glmSubgroupVariables: ['sex'] })).result;
  assert.equal(subgroups.robust, true);
  subgroups.rows.slice(1).forEach((row, i) => { near(Math.log(row.ratio), expected.bySex[i][0]); near(row.stdError, expected.bySex[i][1]); near(Math.log(row.lower), expected.bySex[i][4]); });
  assert.equal(subgroups.tests[0].p, undefined);
  const clustered = (await poisson({ glmErrors: 'cluster', glmClusterVariable: 'clinic', glmSubgroupExposureVariable: 'arm', glmSubgroupVariables: ['sex'] })).result;
  near(clustered.subgroups.rows[0].stdError, clustered.robust.stdError[1]);
});

test('a missing column is said; the usual errors are as before; every language', async () => {
  await assert.rejects(linear({ regressionErrors: 'cluster', regressionClusterVariable: '' }), /Column that tells which rows belong together/);
  await assert.rejects(poisson({ glmEventValue: '' }), Error);
  await assert.rejects(poisson({ glmFamily: 'gaussian', glmLink: 'identity' }), Error);
  assert.equal('robust' in (await linear({})).result, false);
  assert.deepEqual(unusableColumns('regression', { outcomeVariable: 'y', regressionErrors: 'HC3', regressionClusterVariable: 'gone' }, { variables }), []);
  assert.equal(unusableColumns('glm', { glmResponseVariable: 'ev', glmErrors: 'cluster', glmClusterVariable: 'gone' }, { variables }).length, 1);
  for (const made of [await poisson({ glmSubgroupExposureVariable: 'arm', glmSubgroupVariables: ['sex'] }), await linear({ regressionErrors: 'cluster', regressionClusterVariable: 'clinic' })]) {
    const saved = JSON.parse(JSON.stringify(made));
    for (const locale of RESULT_TABLE_LOCALES) assert.doesNotMatch(JSON.stringify([analysisTables(saved, locale), analysisFigures(saved, locale)]), /undefined|NaN|\{\w+\}|errors[A-Z]/);
  }
});
