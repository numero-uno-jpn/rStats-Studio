import test from 'node:test';
import assert from 'node:assert/strict';
import { agreementFlow } from '../src/services/test-wizard/agreement.js';
import { compileRowExpression } from '../src/services/row-filter.js';
import { explore, flowAreas, runOpened, variable } from './helpers/wizard-harness.js';

const N = 40;
const GRADES = ['none', 'mild', 'severe'];
const KINDS = ['asthma', 'other'];
const rows = Array.from({ length: N }, (_, i) => {
  const g = (i * 7) % 3; const off = i % 5 === 0 ? 1 : 0; const level = 3 + (i * 11) % 7;
  return {
    pid: 'p' + (i % 10), g1: GRADES[g], g2: GRADES[(g + off) % 3], g3: GRADES[(g + (i % 7 === 0 ? 2 : 0)) % 3], k1: KINDS[g % 2], k2: KINDS[(g + off) % 2],
    n1: 1 + g, n2: 1 + (g + off) % 3, n3: 1 + (g + (i % 7 === 0 ? 2 : 0)) % 3, c1: 1 + g, c2: 1 + (g + off) % 3, c3: 1 + (g + (i % 7 === 0 ? 2 : 0)) % 3,
    x: 10 + level + Math.sin(i), y: 11 + level + Math.cos(i * 2), z: 9.5 + level + Math.sin(i * 3), q1: level, q2: level + (i % 3) - 1, q3: 10 - level + (i % 2),
  };
});
const dataset = {
  rows,
  variables: [variable('pid', 'text', 'id'), ...['g1', 'g2', 'g3'].map((name) => variable(name, 'factor', 'ordinal', GRADES)), ...['k1', 'k2'].map((name) => variable(name, 'text', 'nominal')), ...['n1', 'n2', 'n3'].map((name) => variable(name, 'integer', 'continuous')),
    ...['c1', 'c2', 'c3'].map((name) => variable(name, 'integer', 'nominal')), ...['x', 'y', 'z'].map((name) => variable(name, 'number', 'continuous')), ...['q1', 'q2', 'q3'].map((name) => variable(name, 'integer', 'continuous'))],
};
const several = { columns: [['g1', 'g2'], ['g1', 'g2', 'g3'], ['k1', 'k2'], ['n1', 'n2'], ['n1', 'n2', 'n3'], ['c1', 'c2'], ['c1', 'c2', 'c3'], ['x', 'y'], ['x', 'y', 'z'], ['x', 'g1'], ['x'], ['q1', 'q2', 'q3'], ['q1', 'q2']] };
const ids = (names) => names.map((name) => 'v-' + name);
const matrix = (names, data = rows) => data.map((row) => names.map((name) => row[name]));
const last = (rs, answers, data = dataset) => agreementFlow.steps({ dataset: data, answers, rs }).at(-1);
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} ≠ ${b}`);
const gaps = { ...dataset, rows: rows.map((row, i) => (i % 9 ? row : { ...row, g1: null, k1: null, n1: null, c1: null, x: null, q1: null })) };

test('agreement: every way ends well and every analysis runs, also with empty cells', async () => {
  const rs = await flowAreas(agreementFlow);
  const { results, opened, stops } = explore(agreementFlow, dataset, rs, { several });
  assert.deepEqual([...results.keys()].sort(), ['bland-altman', 'bland-altman-regression', 'bland-altman-repeated', 'cohen-kappa', 'cronbach-alpha', 'fleiss-kappa', 'icc', 'weighted-kappa']);
  assert.ok(stops.length && opened.has('omega') && opened.has('weighted-kappa-linear'));
  for (const [name, analysis] of opened) { const result = await runOpened(analysis, dataset); assert.ok(result.values && result.text, name); }
  const second = explore(agreementFlow, gaps, rs, { several });
  assert.ok(second.results.has('icc-incomplete') && second.results.has('omega') && !second.results.has('fleiss-kappa') && !second.results.has('icc') && !second.results.has('cronbach-alpha'));
  for (const [name, analysis] of second.opened) assert.ok((await runOpened(analysis, gaps)).values, name);
});

test('agreement: the values are those of rStats.js', async () => {
  const rs = await flowAreas(agreementFlow);
  const t = rs.tests;
  const run = async (answers, item, data = dataset) => { const step = last(rs, answers, data); assert.equal(step.id, 'result', JSON.stringify(step)); return (await runOpened(step.open(item ?? step.test), data)).values; };
  const raters = { what: 'raters', unit: 'one', 'levels.v-g1': ['none', 'mild', 'severe'] };
  // Words with an order: the order given, not the alphabet (mild, none, severe).
  const coded = matrix(['n1', 'n2']);
  near((await run({ ...raters, columns: ids(['g1', 'g2']) })).value, t.kappa2(coded, { weight: 'squared' }).value);
  near((await run({ ...raters, columns: ids(['g1', 'g2']) }, 'weighted-kappa-linear')).value, t.kappa2(coded, { weight: 'equal' }).value);
  near((await run({ ...raters, columns: ids(['g1', 'g2']) }, 'cohen-kappa')).value, t.kappa2(coded).value);
  near((await run({ ...raters, meaning: 'names', columns: ids(['k1', 'k2']) })).value, t.kappa2(matrix(['k1', 'k2']).map((row) => row.map((value) => KINDS.indexOf(value)))).value);
  near((await run({ ...raters, meaning: 'names', columns: ids(['c1', 'c2', 'c3']) })).value, t.kappamFleiss(matrix(['c1', 'c2', 'c3'])).value);
  // 10 comes after 9, though not as text.
  const wide = { ...dataset, rows: rows.map((row, i) => ({ ...row, n1: 7 + i % 4, n2: 7 + (i + (i % 3 === 0 ? 1 : 0)) % 4 })) };
  near((await run({ ...raters, columns: ids(['n1', 'n2']), meaning: 'steps' }, undefined, wide)).value, t.kappa2(matrix(['n1', 'n2'], wide.rows).map((row) => row.map((value) => value - 6)), { weight: 'squared' }).value);

  const amount = matrix(['x', 'y', 'z']);
  for (const [answers, options, row] of [
    [{ raters: 'same', offset: 'yes' }, { model: 'twoway', type: 'agreement' }, 'ICC2'], [{ raters: 'same', offset: 'no' }, { model: 'twoway', type: 'consistency' }, 'ICC3'], [{ raters: 'different' }, { model: 'oneway' }, 'ICC1'],
  ]) for (const [use, unit, k] of [['single', 'single', ''], ['average', 'average', 'k']]) {
    const given = { ...raters, columns: ids(['x', 'y', 'z']), ...answers, use };
    near((await run(given)).value, t.icc(amount, { ...options, unit }).value);
    // The row named for the six forms is the same kind.
    assert.ok(Math.abs(t.ICC(amount).results.find((item) => item.type === row + k).ICC - t.icc(amount, { ...options, unit }).value) < 1e-6, row + k);
    assert.equal(last(rs, given, gaps).lines[1].params.row, row + k);
  }
  assert.equal(last(rs, { ...raters, columns: ids(['x', 'y', 'z']), raters: 'unsure', use: 'single' }).lines[0].params.form, 'ICC(1)');
  assert.equal(last(rs, { what: 'retest', unit: 'one', columns: ids(['x', 'y', 'z']), use: 'single' }).lines[0].params.form, 'ICC(A,1)');

  const methods = { what: 'methods', columns: ids(['x', 'y']) };
  const [x, y, subject] = ['x', 'y', 'pid'].map((name) => rows.map((row) => row[name]));
  near((await run({ ...methods, unit: 'one', spread: 'steady' })).upperLimit, t.blandAltman(x, y).upperLimit);
  near((await run({ ...methods, unit: 'one', spread: 'changes' })).upper.slope, t.blandAltmanRegression(x, y).upper.slope);
  for (const truth of ['varying', 'constant']) near((await run({ ...methods, unit: 'many', subject: 'v-pid', truth })).upperLimit, t.blandAltmanRepeated(x, y, subject, { trueValue: truth, method: 'zou' }).upperLimit);
  const items = { what: 'items', unit: 'one', columns: ids(['q1', 'q2']), reversed: 'none' };
  near((await run(items)).rawAlpha, t.cronbachAlpha(matrix(['q1', 'q2'])).rawAlpha);
});

test('agreement: items the other way round are named, and the expressions given can be used', async () => {
  const rs = await flowAreas(agreementFlow);
  const answers = { what: 'items', unit: 'one', columns: ids(['q1', 'q2', 'q3']) };
  assert.deepEqual(last(rs, answers).items[0].lines[0].params.items.list, ['q3']);
  const { expression } = last(rs, { ...answers, reversed: 'some' }).items[0].text.params;
  assert.match(expression, /^\d+ - q3$/);
  assert.equal(typeof compileRowExpression(expression, dataset.variables).value(rows[0]), 'number');
  const words = last(rs, { what: 'raters', unit: 'one', columns: ids(['g1', 'g2', 'g3']), 'levels.v-g1': ['none', 'mild', 'severe'] });
  const coding = compileRowExpression(words.items[0].text.params.expression, dataset.variables);
  assert.deepEqual(rows.map((row) => coding.value(row)), rows.map((row) => row.n1));
  assert.equal(coding.value({ g1: null }), null);
  assert.equal(words.go.length, 3);
  assert.equal(last(rs, words.go[0].answers).test, 'weighted-kappa');
  const missing = last(rs, { what: 'raters', meaning: 'names', unit: 'one', columns: ids(['c1', 'c2', 'c3']) }, gaps).items[0].text.params;
  assert.equal(gaps.rows.filter((row) => compileRowExpression(missing.expression, dataset.variables).value(row)).length, N - missing.left);
});

test('agreement: odd data do not break it', async () => {
  const rs = await flowAreas(agreementFlow);
  const changed = (change) => ({ ...dataset, rows: rows.slice(0, 12).map((row) => Object.fromEntries(Object.entries(row).map(([name, value]) => [name, change(value, name)]))) });
  for (const data of [{ rows: [], variables: [] }, { rows: [], variables: dataset.variables }, { rows: rows.slice(0, 1), variables: dataset.variables }, changed(() => null), changed((value, name) => (/^[gk]/.test(name) ? 'none' : name === 'pid' ? 'p' : 1)), changed((value, name) => (name.endsWith('1') || name === 'x' ? null : value)), changed((value, name) => (name.endsWith('1') || name === 'x' ? 1 : value))]) {
    const present = (names) => names.every((name) => data.rows.some((row) => row[name] !== null && row[name] !== undefined));
    const { opened } = explore(agreementFlow, data, rs, data.variables.length && data.rows.length ? { several: { columns: several.columns.filter(present).length ? several.columns.filter(present) : [['g2', 'g3'], ['z', 'q2']] } } : {});
    assert.ok(opened);
  }
});

test('agreement: only the rows that are compared need the column of people', async () => {
  const rs = await flowAreas(agreementFlow);
  const answers = { what: 'methods', columns: ids(['x', 'y']), unit: 'many', subject: 'v-pid', truth: 'varying' };
  const spare = { ...rows[0], pid: null, x: null, y: null };
  const step = last(rs, answers, { ...dataset, rows: [...rows, spare] });
  assert.equal(step.test, 'bland-altman-repeated', JSON.stringify(step));
  const result = await runOpened(step.open(step.test), { ...dataset, rows: [...rows, spare] });
  const without = await runOpened(last(rs, answers).open(step.test), dataset);
  assert.equal(result.text, without.text);
  const nameless = last(rs, answers, { ...dataset, rows: [...rows, { ...spare, x: 1, y: 2 }] });
  assert.equal(nameless.id, 'stop');
  assert.equal(nameless.items[0].text.params.left, 1);
});
