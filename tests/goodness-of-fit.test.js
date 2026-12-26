// Goodness of fit of the shares of all categories. The expected values are those of R 4.5.2 (chisq.test):
// chisq.test(c(20, 15, 25)); chisq.test(c(20, 15, 25), p = c(2, 1, 1) / 4), with $stdres and $expected.
import test from 'node:test';
import assert from 'node:assert/strict';
import { analysisTables } from '../src/analyses/registry.js';
import { RESULT_TABLE_LOCALES } from '../src/i18n/result-tables.js';
import { notebookApp } from './helpers/notebook-app.js';

const R = { equal: { statistic: 2.5, p: 0.28650479686019, stdres: [0, -1.36930639376292, 1.36930639376292] },
  given: { statistic: 10, p: 0.00673794699908547, stdres: [-2.58198889747161, 0, 2.98142396999972] } };
const COUNTS = { a: 20, b: 15, c: 25 };
const dataset = () => ({
  id: 'd', name: 'd', variables: [{ id: 'v', name: 'kind', type: 'text', role: 'nominal' }],
  rows: [...Object.entries(COUNTS).flatMap(([level, n]) => Array(n).fill(level)), null].map((kind, i) => ({ __rowId: `r${i}`, kind })),
});
const close = (value, wanted) => assert.ok(Math.abs(value - wanted) < 1e-9, `${value} ≠ ${wanted}`);

test('equal shares and given shares, as R', async () => {
  const app = notebookApp(dataset());
  const equal = await app.run('frequencies', { frequencyVariable: 'v', frequencyGoodness: 'equal' });
  assert.ok(equal, app.error());
  close(equal.result.goodness.statistic, R.equal.statistic);
  close(equal.result.goodness.p, R.equal.p);
  const given = await app.run('frequencies', { frequencyVariable: 'v', frequencyGoodness: 'given', frequencyShares: '50, 25, 25' });
  assert.ok(given, app.error());
  close(given.result.goodness.statistic, R.given.statistic);
  close(given.result.goodness.p, R.given.p);
  given.result.goodness.stdres.forEach((value, i) => close(value, R.given.stdres[i]));
  given.result.goodness.expected.forEach((value, i) => close(value, [30, 15, 15][i]));
  for (const locale of RESULT_TABLE_LOCALES) assert.equal(analysisTables(given, locale)[0].rows.length, 3);
  assert.match(analysisTables(given, 'en')[0].notes[0], /χ² = 10\.00, df = 2, .*0\.007/);
});

test('shares that are missing or not positive are asked for; without the test the result is as before', async () => {
  for (const shares of ['', '1, 2', '1, 0, 2']) {
    const app = notebookApp(dataset());
    assert.equal(await app.run('frequencies', { frequencyVariable: 'v', frequencyGoodness: 'given', frequencyShares: shares }), null);
    assert.match(app.error(), /greater than 0/);
  }
  const plain = await notebookApp(dataset()).run('frequencies', { frequencyVariable: 'v' });
  assert.equal(plain.result.goodness, undefined);
  assert.deepEqual(analysisTables(plain, 'en').map(({ id }) => id), ['frequencies']);
});
