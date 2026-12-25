// Subgroups of a generalized linear model against R: ratios with profile likelihood intervals and the tests of the interactions.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { analysisFigures, analysisTables } from '../src/analyses/registry.js';
import { run } from '../src/analyses/glm/run.js';
import { createTranslator } from '../src/i18n/messages.js';
import { resultFigureText } from '../src/i18n/result-figures.js';
import { RESULT_TABLE_LOCALES } from '../src/i18n/result-tables.js';
import { loadRStats } from '../src/services/rstats.js';
import { notebookApp } from './helpers/notebook-app.js';

const api = await loadRStats();
const expected = JSON.parse(readFileSync(new URL('./fixtures/glm-subgroups.json', import.meta.url), 'utf8'));
const rows = expected.data.arm.map((_, i) => ({ ...Object.fromEntries(Object.entries(expected.data).map(([name, values]) => [name, values[i]])), logYears: Math.log(expected.data.years[i]) }));
const column = (name, type, role, extra) => ({ id: name, name, type, role, ...extra });
// v1 arm, v2 sex, v3 stage, v4 age, v5 ev, v6 cnt, v7 years, v8 logYears
const variables = [column('arm', 'factor', 'nominal', { levels: ['std', 'new'] }), column('sex', 'text', 'nominal'), column('stage', 'integer', 'ordinal'), column('age', 'integer', 'continuous'),
  column('ev', 'text', 'nominal'), column('cnt', 'integer', 'continuous'), column('years', 'integer', 'continuous'), column('logYears', 'number', 'continuous')];
const { analysisOptionDefaults } = notebookApp().options;
const LOGISTIC = { glmFamily: 'binomial', glmLink: 'logit', glmResponseVariable: 'ev', glmEventValue: 'yes', glmPredictorVariables: ['arm', 'sex', 'age'], glmFormula: 'v5 ~ v1 + v2 + v4', glmShowConfint: true, glmSubgroupExposureVariable: 'arm', glmSubgroupVariables: ['sex', 'stage'] };
const POISSON = { glmFamily: 'poisson', glmLink: 'log', glmResponseVariable: 'cnt', glmPredictorVariables: ['arm', 'age'], glmFormula: 'v6 ~ v1 + v4', glmOffset: 'logYears', glmSubgroupExposureVariable: 'arm', glmSubgroupVariables: ['sex'] };
async function glm(options, data = rows) {
  const all = { ...analysisOptionDefaults, ...options };
  const dataset = { variables, rows: data };
  const result = await run({ api, rs: api.core, executionDataset: dataset, executionLocale: 'en', executionOptions: all, getOption: (key) => all[key], locale: { value: 'en' }, t: createTranslator('en') });
  return { section: 'glm', options: all, inputSnapshot: { dataset }, result };
}
// R's profile interpolates between points: its limits agree to about 1e-4.
const near = (value, other, tolerance) => assert.ok(Math.abs(value - other) <= tolerance * Math.max(1, Math.abs(other)), `${value} ≠ ${other}`);
const compare = (found, list) => {
  assert.equal(found.length, list.length);
  found.forEach((row, i) => { assert.equal(row.n, list[i][0]); near(row.ratio, list[i][1], 1e-6); near(row.lower, list[i][2], 2e-3); near(row.upper, list[i][3], 2e-3); });
};
const compareTest = ({ statistic, df, p }, [chi, d, q]) => { near(statistic, chi, 1e-6); assert.equal(df, d); near(p, q, 1e-6); };

test('odds ratios in the subgroups and the interactions are those of R', async () => {
  const { subgroups } = (await glm(LOGISTIC)).result;
  assert.deepEqual(subgroups.contrast, { level: 'new', reference: 'std' });
  compare(subgroups.rows, expected.logistic);
  subgroups.tests.forEach((item, i) => compareTest(item, expected.tests[i]));
  assert.equal(subgroups.rows[1].events + subgroups.rows[2].events, subgroups.rows[0].events);
});

test('rate ratios with an offset; the contrasts of the main model do not change them', async () => {
  for (const glmFactorContrast of ['contr.treatment', 'contr.sum']) {
    const { subgroups } = (await glm({ ...POISSON, glmFactorContrast })).result;
    compare(subgroups.rows, expected.poisson);
    compareTest(subgroups.tests[0], expected.poissonTest);
    assert.equal(subgroups.rows[0].events, undefined);
  }
});

test('no ratio where a group has only one outcome or is missing; the others stay', async () => {
  const data = rows.map((row) => (row.sex === 'F' && row.arm === 'new' ? { ...row, ev: 'yes' } : row.stage === 1 ? { ...row, arm: 'std' } : row));
  data[0] = { ...data[0], age: null };
  const record = await glm(LOGISTIC, data);
  const [all, women, men, first] = record.result.subgroups.rows;
  assert.deepEqual([all, women, men, first].map(({ ratio }) => Number.isFinite(ratio)), [true, false, true, false]);
  assert.match(analysisTables(record, 'en').at(-1).notes.join(), /No ratio where/);
});

test('asked only where the link gives a ratio; what cannot be compared is said', async () => {
  assert.equal('subgroups' in (await glm({ ...POISSON, glmLink: 'identity', glmOffset: '' })).result, false);
  assert.equal('subgroups' in (await glm({ ...LOGISTIC, glmSubgroupVariables: [] })).result, false);
  await assert.rejects(glm({ ...LOGISTIC, glmFormula: 'v5 ~ v1 * v2' }), /“arm” is compared in subgroups/);
  await assert.rejects(glm({ ...LOGISTIC, glmFormula: 'v5 ~ 0 + v1' }), /“arm” is compared in subgroups/);
  await assert.rejects(glm({ ...LOGISTIC, glmSubgroupExposureVariable: '' }), /No column is selected for “Subgroups: compared column”/);
});

test('the table and the figure name the ratio, in every language, also after they were saved', async () => {
  for (const [options, ratio] of [[LOGISTIC, 'Odds ratio'], [POISSON, 'Rate ratio']]) {
    const record = JSON.parse(JSON.stringify(await glm(options)));
    for (const locale of RESULT_TABLE_LOCALES) {
      const table = analysisTables(record, locale).at(-1);
      const figure = analysisFigures(record, locale).find(({ id }) => id === 'subgroups');
      assert.notEqual(resultFigureText(locale)(figure.id), figure.id);
      if (locale === 'en') { assert.equal(table.title, `${ratio} of arm by subgroup`); assert.ok(figure.payload.xLabel.startsWith(ratio)); }
      assert.doesNotMatch(JSON.stringify([table, figure]), /undefined|NaN|\{\w+\}|subgroup[A-Z]/);
    }
  }
});
