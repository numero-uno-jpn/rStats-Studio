// The model builder reads a formula into parts and writes it again (services/model-formula.js): the model must stay the same.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as rs from '@numero-uno-jpn/rstats/tests';
import { coefficientCount, followChoice, fromTitles, readModel, toTitles, withoutColumn, writeModel } from '../src/services/model-formula.js';

const n = 80;
let seed = 11;
const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const data = { y: [], x: [], z: [], g: [], h: [], k: [], time: [], status: [] };
for (let i = 0; i < n; i += 1) {
  const [x, z] = [1 + random() * 5, 1 + random() * 3];
  data.x.push(x); data.z.push(z); data.g.push('abc'[i % 3]); data.h.push('pq'[Math.floor(i / 3) % 2]); data.k.push(1 + (i % 4));
  data.y.push(1 + x - 0.2 * x * x + z * (i % 3) + random()); data.time.push(1 + random() * 9); data.status.push(i % 4 ? 1 : 0);
}
const rewritten = (formula) => { const model = readModel(formula); assert.ok(model, formula); return writeModel(model); };
const close = (a, b, name) => { assert.equal(a.length, b.length, name); a.forEach((value, i) => assert.ok(Math.abs(value - b[i]) <= 1e-6 * (1 + Math.abs(b[i])), `${name}: ${value} ${b[i]}`)); };

const RIGHT = ['x', 'x + g', 'x * g', 'g * x', 'x + g + x:g', 'x + I(x^2)', 'x + I(x^2) + I(x^3) + z', 'ns(x, 3)', 'log(x) + sqrt(z)', 'factor(k)', 'factor(k, levels = c(3, 1, 2, 4))',
  'x + I(x^2) + g + x:g + I(x^2):g', 'log(x) * g', 'factor(k) * x', 'factor(k, levels = c(3, 1, 2, 4)) * x', 'x * z * g', 'x - 1', '0 + g', 'x + offset(z)', 'x:g + x + g + z'];

test('a formula that is read into parts and written again gives the same fitted values', () => {
  for (const right of RIGHT) {
    const formula = `y ~ ${right}`;
    close(rs.lm(rewritten(formula), data).fittedValues, rs.lm(formula, data).fittedValues, formula);
  }
  for (const right of ['x * h', 'log(x) + strata(h)', 'x + I(x^2) + factor(k)']) {
    const formula = `Surv(time, status) ~ ${right}`;
    const [a, b] = [rewritten(formula), formula].map((text) => [rs.coxph(text, data).loglik].flat());
    close(a, b, formula);
  }
});

test('writing is stable: what was written is read as the same parts', () => {
  for (const right of [...RIGHT, '1', 'x + (1 | g)', 'x + (1 + x | g)', 'x + (0 + x | g)', 'x + (x || g)', 'x + (1 | g/h)', '«Lost (kg)» + x']) {
    const once = rewritten(`y ~ ${right}`);
    assert.equal(rewritten(once), once);
  }
});

test('a formula with anything else is left to be edited as text', () => {
  for (const formula of ['y ~ .', 'y ~ poly(x, 2)', 'y ~ I(x^2)', 'y ~ x:g', 'y ~ x + I(x^2) + g + x:g', 'y ~ (x + z)^2', 'y ~ x - z', 'y ~ I(x / 10)', 'y ~ x + (', 'y', 'y ~ g %in% h', 'y ~ x + log(x)', 'y ~ x + cluster(g)', 'y ~ ns(x, 4)', '~ x ~ z']) {
    assert.equal(readModel(formula), null, formula);
  }
});

test('the number of coefficients is that of the fitted model', () => {
  const levels = (name, shape) => (shape === 'category' || ['g', 'h'].includes(name) ? new Set(data[name]).size : null);
  // Without an intercept the first category gets a coefficient too: the count is only a guide there.
  for (const right of RIGHT.filter((item) => item !== '0 + g')) {
    const fit = rs.lm(`y ~ ${right}`, data);
    assert.equal(coefficientCount(readModel(`y ~ ${right}`), levels), fit.coefNames.length, right);
  }
});

test('the model follows the chosen columns and keeps what was built', () => {
  const built = 'y ~ x + I(x^2) + g + x:g + I(x^2):g';
  assert.equal(followChoice(built, 'y ~ x + g', 'y ~ x + g + z'), 'y ~ x + I(x^2) + g + z + x:g + I(x^2):g');
  assert.equal(followChoice(built, 'y ~ x + g', 'y ~ x'), 'y ~ x + I(x^2)');
  assert.equal(followChoice(built, 'y ~ x + g', 'w ~ x + g'), 'w ~ x + I(x^2) + g + x:g + I(x^2):g');
  assert.equal(followChoice('y ~ x + z + x:z + (1 + x | id)', 'y ~ x + z + (1 | id)', 'y ~ x + z + (1 | clinic)'), 'y ~ x + z + x:z + (1 + x | clinic)');
  assert.equal(followChoice('log(y) ~ x', 'y ~ x', 'y ~ x + z'), 'log(y) ~ x + z');
  assert.equal(followChoice('Surv(a, b) ~ x + strata(g)', 'Surv(a, b) ~ x + strata(g)', 'Surv(a, b) ~ x + strata(h)'), 'Surv(a, b) ~ x + strata(h)');
  assert.equal(followChoice('y ~ poly(x, 2)', 'y ~ x', 'y ~ z'), null);
  assert.equal(writeModel(withoutColumn(readModel('y ~ x + g + x:g + (0 + x | h)'), 'x')), 'y ~ g');
  assert.equal(writeModel(withoutColumn(readModel('y ~ x'), 'x')), 'y ~ 1');
});

test('the names: columns by their titles, there and back', () => {
  const columns = [
    { name: 'v1', column: 'id', title: 'v2' }, { name: 'v2', column: 'weight', title: '体重 (kg)' }, { name: 'v3', column: 'age', title: '年齢' },
    { name: 'v4', column: 'a', title: 'Score' }, { name: 'v5', column: 'b', title: 'Score' }, { name: 'v6', column: 'log', title: 'log' },
  ];
  const formula = 'v2 ~ log(v3) + factor(v4, levels = c("v5", "v3")) + v5:v1 + v6';
  const shown = toTitles(formula, columns);
  assert.equal(shown, '`体重 (kg)` ~ log(年齢) + factor(a, levels = c("v5", "v3")) + b:v2 + `log`');
  assert.deepEqual(fromTitles(shown, columns), { formula, unknown: [], functions: [], open: false });
  // The short names and the names in the data are understood too.
  assert.equal(fromTitles('weight ~ v3 + I(age^2)', columns).formula, 'v2 ~ v3 + I(v3^2)');
  assert.deepEqual(fromTitles('weight ~ hight + cut(age, 3)', columns), { formula: 'v2 ~ hight + cut(v3, 3)', unknown: ['hight'], functions: ['cut'], open: false });
  assert.equal(fromTitles('weight ~ log(age', columns).open, true);
});
