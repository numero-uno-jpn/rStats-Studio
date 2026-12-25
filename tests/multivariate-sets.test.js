// Canonical correlation and multiple correspondence analysis against R (cancor, CCP, FactoMineR, ca).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { analysisFigures, analysisTables } from '../src/analyses/registry.js';
import { resultColumns } from '../src/analyses/result-columns.js';
import { RESULT_TABLE_LOCALES } from '../src/i18n/result-tables.js';
import { notebookApp } from './helpers/notebook-app.js';

const R = JSON.parse(readFileSync(new URL('./fixtures/multivariate-sets.json', import.meta.url), 'utf8'));
const names = Object.keys(R.data);
const NUMBERS = ['a', 'b', 'c', 'd', 'e'];
const data = (rows = R.data.a.map((_, i) => Object.fromEntries(names.map((name) => [name, R.data[name][i]])))) => ({
  id: 'sets', name: 'sets',
  variables: names.map((name) => ({ id: `id-${name}`, name, type: NUMBERS.includes(name) ? 'number' : 'text', role: NUMBERS.includes(name) ? 'continuous' : 'nominal' })),
  rows: rows.map((row, i) => ({ __rowId: `r${i}`, ...row })),
});
const ids = (...list) => list.map((name) => `id-${name}`);
const CANCOR = { multivariateMethod: 'cancor', multivariateCanonicalFirst: ids('a', 'b', 'c'), multivariateCanonicalSecond: ids('d', 'e') };
const MCA = { multivariateMethod: 'mca', multivariateMcaVariables: ids('q1', 'q2', 'q3', 'q4'), multivariateMcaSupplementary: ids('sex'), multivariateMcaDimensions: 2 };
async function run(options, dataset = data()) {
  const app = notebookApp(dataset);
  const card = await app.run('multivariate', options);
  return { app, card };
}
const close = (value, wanted, what, tolerance = 1e-8) => assert.ok(Math.abs(value - wanted) < tolerance * Math.max(1, Math.abs(wanted)), `${what}: ${value} ≠ ${wanted}`);
/** Equal column by column; the direction of an axis is arbitrary. */
function sameAxes(got, wanted, what, tolerance) {
  assert.equal(got.length, wanted.length, what);
  for (const k of wanted[0].keys()) {
    const sign = Math.sign(got.reduce((sum, row, i) => sum + row[k] * wanted[i][k], 0)) || 1;
    got.forEach((row, i) => close(sign * row[k], wanted[i][k], `${what} ${i},${k}`, tolerance));
  }
}

test('canonical correlation: the correlations, the tests, the loadings and the shares are those of R', async () => {
  const { app, card } = await run(CANCOR);
  assert.ok(card, app.error());
  const { dims, left, n, sets } = card.result.canonical;
  assert.deepEqual([n, left], [79, 1]);
  dims.forEach(({ r, test: { lambda, f, df1, df2, p }, byOther }, k) => {
    for (const [key, value] of Object.entries({ cor: r, lambda, f, df1, df2, p, redX: byOther[0], redY: byOther[1] })) close(value, R.cancor[key][k], `${key} ${k}`);
  });
  sameAxes(sets[0].loadings, R.cancor.xload, 'loadings of the first set');
  sameAxes(sets[1].loadings, R.cancor.yload, 'loadings of the second set');
  sameAxes(sets[0].standardized, R.cancor.std, 'standardized coefficients');
  sameAxes(sets[0].loadings.map((line) => line.map((value, k) => value * dims[k].r)), R.cancor.xcross, 'cross-loadings');
  // The sets the other way round, the smaller one first: the same tests.
  const { card: turned } = await run({ ...CANCOR, multivariateCanonicalFirst: CANCOR.multivariateCanonicalSecond, multivariateCanonicalSecond: CANCOR.multivariateCanonicalFirst });
  turned.result.canonical.dims.forEach(({ test: { f, p } }, k) => { close(f, R.cancor.f[k], `F ${k}, turned`); close(p, R.cancor.p[k], `p ${k}, turned`); });
});

test('multiple correspondence analysis: indicator, Burt and adjusted are those of R', async () => {
  const { app, card } = await run({ ...MCA, multivariateMcaLambda: 'indicator' });
  assert.ok(card, app.error());
  const { mca } = card.result;
  assert.deepEqual([mca.n, mca.left], [79, 1]);
  const active = mca.categories.filter(({ supplementary }) => !supplementary);
  const added = mca.categories.filter(({ supplementary }) => supplementary);
  assert.deepEqual(added.map(({ level }) => level), R.mca.supNames);
  sameAxes(active.map(({ coord }) => coord), R.mca.coord, 'coordinates');
  sameAxes(added.map(({ coord }) => coord), R.mca.sup, 'supplementary');
  sameAxes(active.map(({ contribution }) => contribution), R.mca.contrib, 'contributions');
  sameAxes(active.map(({ quality }) => quality), R.mca.cos2, 'quality');
  sameAxes(mca.scores, R.mca.ind, 'rows');
  sameAxes(mca.ratios.map(({ values }) => values), R.mca.eta2, 'correlation ratios');
  R.mca.eig.forEach((value, k) => close(mca.axes[k].inertia, value, `inertia ${k}`));
  for (const lambda of ['adjusted', 'Burt']) {
    const wanted = R.mjca[lambda];
    const { card: other } = await run({ ...MCA, multivariateMcaLambda: lambda });
    const got = other.result.mca;
    assert.deepEqual(got.categories.map(({ variable, level }) => `${variable} ${level}`), wanted.names);
    sameAxes(got.categories.map(({ coord }) => coord), wanted.coord, `${lambda}: coordinates`);
    got.axes.forEach(({ inertia, share }, k) => { close(inertia, wanted.sv[k] ** 2, `${lambda}: inertia`); close(share, wanted.share[k], `${lambda}: share`); });
    got.ratios.forEach(({ values }, i) => values.forEach((value, k) => close(value, R.mca.eta2[i][k], `${lambda}: ratio`)));
  }
});

test('the scores go beside their rows, also with gaps', async () => {
  const canonical = (await run(CANCOR)).card;
  const offer = resultColumns(canonical);
  assert.deepEqual(offer.outputs.map(({ name }) => name), ['U1_cancor', 'U2_cancor', 'V1_cancor', 'V2_cancor']);
  assert.equal(offer.outputs[0].values.has('r4'), false);
  assert.equal(offer.outputs[0].values.get('r5'), canonical.result.canonical.sets[0].scores[4][0]);
  const mca = resultColumns((await run({ ...MCA, multivariateMcaLambda: 'indicator' })).card);
  assert.deepEqual(mca.outputs.map(({ name }) => name), ['Dim1_mca', 'Dim2_mca']);
  assert.equal(mca.outputs[0].values.has('r8'), false);
});

test('what cannot be calculated is said', async () => {
  const rows = data().rows.map(({ __rowId, ...row }) => row);
  for (const [options, dataset, text] of [
    [{ ...CANCOR, multivariateCanonicalSecond: ids('a') }, data(), /both sets/],
    [CANCOR, data(rows.map((row) => ({ ...row, c: row.b === null ? null : 2 * row.b + 1 }))), /calculated from the others/],
    [CANCOR, data(rows.slice(0, 5)), /too few rows/],
    [{ ...MCA, multivariateMcaVariables: ids('q1') }, data(), /two or more columns/],
    [MCA, data(rows.map((row) => ({ ...row, q3: 'yes' }))), /only one value/],
  ]) {
    const { app, card } = await run(options, dataset);
    assert.match(card?.result ? 'calculated' : app.error(), text);
  }
});

test('an exact relation between the sets has no test, and says so', async () => {
  const rows = data().rows.map(({ __rowId, ...row }) => ({ ...row, d: row.a * 3 }));
  const { app, card } = await run(CANCOR, data(rows));
  assert.ok(card, app.error());
  assert.equal(card.result.canonical.dims[0].test, null);
  assert.ok(Number.isFinite(card.result.canonical.dims[1].test.p));
  assert.match(JSON.stringify(analysisTables(card, 'en')[0].notes), /no test/);
});

test('the tables and figures in every language, also after they were saved', async () => {
  for (const options of [CANCOR, MCA, { ...MCA, multivariateMcaDimensions: 1 }]) {
    const { app, card } = await run(options);
    assert.ok(card, app.error());
    const record = JSON.parse(JSON.stringify(card));
    for (const locale of RESULT_TABLE_LOCALES) {
      const tables = analysisTables(record, locale);
      assert.equal(tables.length, options === CANCOR ? 4 : 3);
      const figures = analysisFigures(record, locale);
      assert.equal(figures.length, 1);
      assert.doesNotMatch(JSON.stringify([tables, figures.map(({ label, note, x, y }) => [label, note, x, y])]), /undefined|NaN|\{\w+\}|"(canonical|mca)[A-Z]\w*"(?!,"title)/);
    }
  }
});
