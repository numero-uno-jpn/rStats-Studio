// A logistic regression of rows that are groups (events and totals), against R's glm(cbind(events, total - events) ~ …).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { analysisFigures, analysisTables } from '../src/analyses/registry.js';
import { run } from '../src/analyses/glm/run.js';
import { createTranslator } from '../src/i18n/messages.js';
import { RESULT_TABLE_LOCALES } from '../src/i18n/result-tables.js';
import { unusableColumns } from '../src/services/analysis-dependencies.js';
import { loadRStats } from '../src/services/rstats.js';
import { notebookApp } from './helpers/notebook-app.js';

const api = await loadRStats();
const expected = JSON.parse(readFileSync(new URL('./fixtures/glm-grouped.json', import.meta.url), 'utf8'));
const names = Object.keys(expected.data);
const rows = expected.data.dose.map((_, i) => Object.fromEntries(names.map((name) => [name, expected.data[name][i]])));
// v1 dose, v2 sex, v3 clinic, v4 total, v5 events
const words = ['sex', 'clinic'];
const variables = names.map((name) => ({ id: name, name, type: words.includes(name) ? 'text' : 'number', role: words.includes(name) ? 'nominal' : 'continuous' }));
const { analysisOptionDefaults } = notebookApp().options;
async function glm(options = {}, data = rows) {
  const all = { ...analysisOptionDefaults, glmFamily: 'binomial', glmLink: 'logit', glmResponseVariable: 'events', glmTrialsVariable: 'total', glmPredictorVariables: ['dose', 'sex'], glmFormula: 'v5 ~ v1 + v2', glmShowConfint: true, ...options };
  const dataset = { variables, rows: data };
  const result = await run({ api, rs: api.core, executionDataset: dataset, executionSection: 'glm', executionLocale: 'en', executionOptions: all, getOption: (key) => all[key], locale: { value: 'en' }, t: createTranslator('en') });
  return { section: 'glm', options: all, inputSnapshot: { dataset }, result };
}
const near = (a, b, tolerance = 1e-7) => assert.ok(Math.abs(a - b) <= tolerance * Math.max(1, Math.abs(b)), `${a} ≠ ${b}`);

test('events and totals: coefficients, intervals, fit and dispersion are those of R', async () => {
  for (const [family, wanted] of [['binomial', expected.binomial], ['quasibinomial', expected.quasi]]) {
    const { result: { values, fit, grouped, confint } } = await glm({ glmFamily: family });
    wanted.coef.forEach((value, i) => { near(values.estimate[i], value); near(values.stdError[i], wanted.se[i]); near(values.pValue[i], wanted.p[i]); });
    [fit.deviance, fit.dfResidual, fit.nullDeviance].forEach((value, i) => near(value, wanted.dev[i]));
    assert.deepEqual([grouped.events, grouped.n], [expected.events, expected.n]);
    if (family === 'quasibinomial') continue;
    expected.binomial.ci.forEach(([lower, upper], i) => { near(confint.lower[i], lower, 1e-5); near(confint.upper[i], upper, 1e-5); });
    near(fit.aic, expected.binomial.aic);
    near(grouped.dispersion, expected.binomial.disp);
  }
  (await glm({ glmErrors: 'HC0' })).result.robust.stdError.forEach((value, i) => near(value, expected.binomial.hc0[i]));
});

test('subgroups count people, not rows', async () => {
  const { rows: lines } = (await glm({ glmPredictorVariables: ['dose'], glmFormula: 'v5 ~ v1', glmSubgroupExposureVariable: 'dose', glmSubgroupVariables: ['sex'] })).result.subgroups;
  const shown = lines.filter(({ n }) => expected.sub.some(([size]) => size === n));
  assert.equal(shown.length, 2);
  shown.forEach(({ n, events, ratio, lower, upper }, i) => [n, events, ratio, lower, upper].forEach((value, j) => near(value, expected.sub[i][j], 1e-5)));
});

test('the weights chosen before play no part, and what cannot be a count is refused', async () => {
  near((await glm({ glmWeights: 'dose' })).result.values.estimate[1], expected.binomial.coef[1]);
  await assert.rejects(glm({}, rows.map((row, i) => (i === 4 ? { ...row, events: row.total + 1 } : row))), /between 0 and the total/);
  await assert.rejects(glm({}, rows.map((row, i) => (i === 4 ? { ...row, events: 1.5 } : row))), /between 0 and the total/);
  const lost = (options) => unusableColumns('glm', { glmResponseVariable: 'events', glmFormula: 'v5 ~ v1', glmTrialsVariable: 'gone', ...options }, { variables, rows }).length;
  assert.deepEqual([lost({ glmFamily: 'binomial' }), lost({ glmFamily: 'poisson' })], [1, 0]);
});

test('the tables read in eight languages from a saved record, and the figures leave out the ROC curve', async () => {
  const saved = JSON.parse(JSON.stringify(await glm()));
  for (const locale of RESULT_TABLE_LOCALES) {
    const [table] = analysisTables(saved, locale);
    assert.match(table.title, /events \/ total/);
    assert.equal(table.notes.filter((note) => note.includes(String(expected.events))).length, 1);
    assert.doesNotMatch(JSON.stringify(table), /undefined|NaN|\{\w+\}|__trials/);
  }
  assert.ok(!analysisFigures(saved, 'en').some(({ id }) => id === 'roc'));
  assert.ok(analysisFigures(JSON.parse(JSON.stringify(await glm({ glmFormula: 'v5 ~ v1' }))), 'en').some(({ id }) => id === 'probability'));
});
