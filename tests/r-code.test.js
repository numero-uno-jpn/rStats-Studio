// The R code of an analysis in reports (services/r-code.js, docs/UI_SPECIFICATION.ja.md §82). Every example is run in R by
// tests/fixtures/calc-code/write-r.mjs and check.R, which need R and its packages.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as r from '@numero-uno-jpn/rstats/r-code';
import { REPORT_CODE_TEXTS } from '../src/i18n/report-code.js';
import { analysisCode } from '../src/services/analysis-code.js';
import { formulaName } from '../src/services/formula-words.js';
import { loadRCode } from '../src/services/r-code.js';
import { serializeReportHtml } from '../src/services/report-export.js';

const N = 24;
const rows = Array.from({ length: N }, (_, i) => ({
  y: i % 3 ? 'yes' : 'no', '体重 (kg)': 50 + ((i * 7) % 19), 'a "b"\\c': (i * 5) % 11, if: (i * 3) % 7, group: 'cab'[i % 3], count: (i * 11) % 6, hole: i % 5 ? i : null,
}));
const variables = Object.keys(rows[0]).map((name) => ({ id: name, name, type: typeof rows[1][name] === 'number' ? 'number' : 'text' }));
const dataset = { variables, rows };
const column = (name, from = rows) => from.map((row) => row[name]);
const model = (n) => ({ coefficients: [n, n + 1] });
const call = (name, args, value = {}) => ({ area: 'regression', name, args, value });
const codeOf = (calls, more = {}) => analysisCode(calls, { dataset, engine: '1', r, ...more });
const glm = (terms, value = model(1), options = {}) => call('glm', [`count ~ ${terms.map(formulaName).join(' + ')}`, Object.fromEntries(['count', ...terms].map((name) => [formulaName(name), column(name)])), { family: 'poisson', ...options }], value);

test('columns are read by their names, and the formula has short ones', () => {
  const { r: { code, complete } } = codeOf([glm(['体重 (kg)', 'a "b"\\c'])]);
  assert.ok(complete);
  assert.match(code, /data <- jsonlite::fromJSON\("rstats-studio-data\.json"\)\$rows/);
  assert.ok(code.includes('体重_kg = data[["体重 (kg)"]]'), code);
  // The quotation mark and the backslash stay within the text of R.
  assert.ok(code.includes(String.raw`a_b_c = data[["a \"b\"\\c"]]`), code);
  assert.match(code, /fit <- glm\(count ~ 体重_kg \+ a_b_c, data = columns, family = poisson\(/);
  assert.doesNotMatch(code, /studioREF|_x[0-9a-f]+_/);
});

test('the rows left out, and the order of the categories', () => {
  const known = rows.filter((row) => row.hole !== null);
  const args = ['count ~ hole + group', { count: column('count', known), hole: column('hole', known), group: column('group', known) }, { family: 'poisson', levels: { group: ['c', 'a', 'b'] } }];
  const { code } = codeOf([call('glm', args, model(1))]).r;
  assert.ok(code.includes('d1 <- data[which(!is.na(data$hole)), , drop = FALSE]'), code);
  assert.ok(code.includes('group = d1$group'), code);
  assert.ok(code.includes('columns$group <- factor(columns$group, levels = c("c", "a", "b"))'), code);
  // Without an order of their own, categories are sorted as in the app whatever the language of R.
  assert.doesNotMatch(code, /setlocale/);
  assert.match(codeOf([glm(['group'])]).r.code, /Sys\.setlocale\("LC_COLLATE", "C"\)/);
});

test('an earlier result is used by its name, and another order of the categories has a table of its own', () => {
  const [first, second] = [model(1), model(5)];
  const { code } = codeOf([
    glm(['group'], first, { levels: { group: ['a', 'b', 'c'] } }),
    glm(['group', 'hole'], second, { levels: { group: ['c', 'b', 'a'] } }),
    call('glmSummary', [second]),
  ]).r;
  assert.match(code, /fit <- glm\(count ~ group, data = columns,/);
  assert.match(code, /fit_2 <- glm\(count ~ group \+ hole, data = columns_2,/);
  assert.match(code, /result1 <- summary\(fit_2\)\nresult1$/);
});

test('the model of another card comes first, also in R', () => {
  const fit = model(1);
  const made = codeOf([glm(['group'], fit)], { main: 'glm' });
  const { code, complete } = codeOf([call('glmSummary', [fit])], { models: [{ values: fit, code: made }] }).r;
  assert.ok(complete);
  assert.match(code, /columns <- data\.frame\([\s\S]*fit <- glm\([\s\S]*result1 <- summary\(fit\)/);
  // Kept by a version that had no R code.
  const before = codeOf([glm(['group'], fit)], { main: 'glm', r: null });
  assert.equal(before.r, undefined);
  assert.deepEqual(codeOf([call('glmSummary', [fit])], { models: [{ values: fit, code: before }] }).r, { code: null, complete: false });
});

test('what has no R code is named, and what is made of it too', () => {
  const line = model(9);
  const fit = model(1);
  const { code, complete } = codeOf([
    call('ppr', ['count ~ hole', { count: column('count'), hole: column('hole') }], line),
    call('emmeans', [line, ['hole']]),
    glm(['group'], fit),
    call('glmConfint', [fit]),
  ]).r;
  assert.ok(!complete);
  assert.match(code, /# ppr\(\): no R code\. \S/);
  assert.match(code, /# emmeans\(\): no R code\. it uses the result of ppr\(\), which has no R code here/);
  assert.match(code, /# glmConfint\(\): no R code\./);
  assert.doesNotMatch(code, /^[^#]*(emmeans|confint)\(/m);
  assert.deepEqual(codeOf([call('ppr', ['count ~ hole', { count: column('count'), hole: column('hole') }], line)]).r, { code: null, complete: false });
});

test('the basic tests have R code, and the JavaScript is the same with it', async () => {
  assert.equal(typeof (await loadRCode()).rCode, 'function');
  const a = column('count');
  const { code, complete } = codeOf([call('tTest', [a, column('a "b"\\c'), { paired: true }])]).r;
  assert.ok(complete);
  assert.match(code, /t\.test\([\s\S]*paired = TRUE/);
  const calls = [glm(['group'])];
  assert.equal(codeOf(calls).js, codeOf(calls, { r: null }).js);
});

test('in the report: beside the JavaScript, or without it', () => {
  const { js, r: inR } = codeOf([glm(['group'])]);
  const html = (code, more) => serializeReportHtml({ title: 'R', createdAt: '2026-12-27T00:00:00Z', sections: [{ id: 's', title: 'S', included: true, includeCode: true, ...more, snapshot: { title: 'S', code, result: {} } }] }, 'ja');
  const both = html({ js, r: inR });
  assert.ok(both.includes('計算のコード (JavaScript)') && both.includes('計算のコード (R)') && both.includes('fit &lt;- glm('));
  assert.ok(!html({ js, r: inR }, { includeRCode: false }).includes('計算のコード (R)'));
  const alone = html({ js, r: inR }, { includeCode: false });
  assert.ok(!alone.includes('計算のコード (JavaScript)') && alone.includes('計算のコード (R)'));
  assert.ok(html({ js, r: { code: null, complete: false } }).includes(REPORT_CODE_TEXTS.noR[1]));
  assert.ok(html({ js, r: { ...inR, complete: false } }).includes(REPORT_CODE_TEXTS.someR[1]));
  assert.ok(!html({ js }).includes('計算のコード (R)'));
});
