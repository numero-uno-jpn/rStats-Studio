// Discriminant analysis with categories against R (MASS::lda with factors), and the table of the groups.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { analysisTables } from '../src/analyses/registry.js';
import { RESULT_TABLE_LOCALES } from '../src/i18n/result-tables.js';
import { notebookApp } from './helpers/notebook-app.js';

const R = JSON.parse(readFileSync(new URL('./fixtures/discriminant-categories.json', import.meta.url), 'utf8'));
const names = Object.keys(R.data);
const dataset = () => ({
  id: 'd', name: 'd',
  variables: names.map((name) => ({ id: `id-${name}`, name, type: name === 'age' ? 'number' : 'text', role: name === 'age' ? 'continuous' : 'nominal' })),
  rows: R.data.g.map((_, i) => ({ __rowId: `r${i}`, ...Object.fromEntries(names.map((name) => [name, R.data[name][i]])) })),
});
const LDA = { multivariateMethod: 'lda', multivariateLdaGrouping: 'id-g', multivariateLdaPredictors: ['id-sex', 'id-job', 'id-age'], multivariateLdaCV: true };
const run = async (options, data = dataset()) => (await notebookApp(data).run('multivariate', { ...LDA, ...options }));
const table = (record, id, locale = 'en') => analysisTables(record, locale).find((item) => item.id === id);

test('the coefficients and the groups are those of R', async () => {
  const card = await run({});
  assert.ok(card.result, card.error ?? '');
  const { fit, prediction, cv, terms } = card.result;
  assert.deepEqual(terms.map(({ name }) => name), ['sex: M', 'job: y', 'job: z', 'age']);
  for (const k of [0, 1]) {
    const sign = Math.sign(fit.scaling.values[2][k] * R.scaling[2][k]);
    R.scaling.forEach((row, i) => assert.ok(Math.abs(fit.scaling.values[i][k] * sign - row[k]) < 1e-9));
  }
  assert.deepEqual(prediction.class, R.class);
  assert.deepEqual(cv.class, R.cv);
  const right = R.class.filter((group, i) => group === R.data.g[i]).length;
  assert.equal(card.result.classified.right, right);
  assert.equal(card.result.classifiedLeftOut.right, R.cv.filter((group, i) => group === R.data.g[i]).length);
  assert.match(table(card, 'classified').notes[0], new RegExp(`${right} of 90`));
  assert.deepEqual(table(card, 'categoryScores').rows.map(({ name }) => name), ['sex: F', 'sex: M', 'job: x', 'job: y', 'job: z']);
  assert.deepEqual(table(card, 'categoryRanges').rows.map(({ name }) => name), ['job', 'sex']);
  for (const locale of RESULT_TABLE_LOCALES) assert.equal(analysisTables(card, locale).length, 4);
});

test('new cases are given with the names of their categories', async () => {
  const [sex, job, age, g] = ['sex', 'job', 'age', 'g'].map((name) => R.data[name]);
  const card = await run({ multivariateLdaNewdata: [0, 1, 2].map((i) => [sex[i], job[i], age[i]].join(', ')).join(String.fromCharCode(10)) });
  assert.ok(card.result, card.error ?? '');
  assert.deepEqual(card.result.externalPrediction.class, R.class.slice(0, 3), g.slice(0, 3).join());
  const app = notebookApp(dataset());
  assert.equal(await app.run('multivariate', { ...LDA, multivariateLdaNewdata: 'F, cook, 50' }), null);
  assert.match(app.error(), /category/);
});

test('missing categories leave the row out; columns of numbers only are analysed as before', async () => {
  const data = dataset();
  data.rows[4].job = '';
  data.rows[7].sex = null;
  const card = await run({}, data);
  assert.equal(card.result.nObs, 88);
  assert.equal(card.result.classified.n, 88);
  const numbers = await run({ multivariateLdaPredictors: ['id-age'] });
  assert.equal(numbers.result.terms, undefined);
  assert.deepEqual(analysisTables(numbers, 'en').map(({ id }) => id), ['classified', 'classifiedLeftOut']);
});
