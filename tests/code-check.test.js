// "Check the code" of a result (services/code-check.js, services/app-values.js, docs/UI_SPECIFICATION.ja.md §82.2).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as r from '@numero-uno-jpn/rstats/r-code';
import { CODE_DIALOG_TEXTS } from '../src/i18n/code-dialog.js';
import { analysisCode } from '../src/services/analysis-code.js';
import { appValues } from '../src/services/app-values.js';
import { codeToCheck, withData } from '../src/services/code-check.js';
import { singleReport } from '../src/services/report-section.js';

const rows = Array.from({ length: 12 }, (_, i) => ({ __rowId: `r${i}`, '前 "a"': 10 + ((i * 7) % 5), after: i === 3 ? null : 12 + ((i * 5) % 7), group: 'ab'[i % 2] }));
const variables = Object.keys(rows[0]).slice(1).map((name) => ({ id: name, name, label: name, type: name === 'group' ? 'text' : 'number', role: name === 'group' ? 'nominal' : 'continuous' }));
const dataset = { id: 'd', name: 'D', variables, rows };
const known = rows.filter(({ after }) => after !== null);
const column = (name, from = rows) => from.map((row) => row[name]);
const test1 = { method: 't', statistic: 2.3451234567, statisticName: 't', parameter: 10, parameterName: 'df', pValue: 0.0000016194221, estimate: 1.5, estimateNames: 'mean difference', confInt: [0.1, 2.9], confLevel: 0.95 };
const calls = [
  { area: 'tests', name: 'mean', args: [column('after', known)], value: 14.25 },
  { area: 'tests', name: 'tTest', args: [column('前 "a"', known), column('after', known), { paired: true }], value: test1 },
  { area: 'tests', name: 'kappa2', args: [[[1, 2], [2, 2]]], value: { value: 0.5 } },
];
const fullCode = async (record) => { const made = await withData(record, codeToCheck(record)); return { ...made, text: made.file?.parts.join('') }; };
const recordOf = (noted, data = dataset) => ({ id: '1', section: 'x', label: 'X', result: { code: analysisCode(noted, { dataset, engine: '1', r }) }, inputSnapshot: { dataset: data } });

test('the values of the app are beside each calculation, and the tests come first', () => {
  const { r: code, reasons, old } = codeToCheck(recordOf(calls));
  assert.equal(old, false);
  assert.ok(code.includes('# App: t = 2.345123, df = 10, p-value = 1.619422e-06\n# App: mean difference = 1.5, 95% CI = 0.1, 2.9\n'), code);
  assert.match(code, /# App: 14\.25\nresult1 <- mean\(/);
  assert.ok(code.indexOf('t.test(') < code.indexOf('mean(d1'), code);
  assert.deepEqual(reasons, { different: 1 });
});

test('small data are in the code, as they were calculated; large ones are read from a file', async () => {
  const { rWithData, r: code, text } = await fullCode(recordOf(calls));
  assert.match(code, /if \(!file\.exists\(file\)\) file <- file\.choose\(\).*\ndata <- data\.frame\(jsonlite::fromJSON\(file\)\$columns, check\.names = FALSE\)/);
  assert.doesNotMatch(rWithData, /jsonlite/);
  assert.ok(rWithData.includes('`前 "a"` = c(10, 12,'), rWithData);
  assert.match(rWithData, /after = c\(12, 17, 15, NA, /);
  assert.match(rWithData, /check\.names = FALSE\n\)\nd1 <- data\[which\(.*\), , drop = FALSE\]/);
  // Only the columns that are used, and nothing of the app.
  assert.doesNotMatch(rWithData, /group|__rowId/);
  const saved = JSON.parse(text).columns;
  assert.deepEqual(Object.keys(saved).sort(), ['after', '前 "a"']);
  assert.deepEqual(saved.after, column('after'));

  const many = Array.from({ length: 1000 }, (_, i) => ({ ...rows[i % 12], __rowId: `m${i}` }));
  const large = { ...dataset, rows: many };
  const record = recordOf(calls);
  record.result.code = analysisCode([{ area: 'tests', name: 'tTest', args: [column('前 "a"', many), column('after', many)], value: test1 }], { dataset: large, engine: '1', r });
  record.inputSnapshot = { dataset: large };
  assert.equal(codeToCheck(record).data, 'many');
  const made = await fullCode(record);
  assert.equal(made.rWithData, null);
  assert.equal(JSON.parse(made.text).columns.after.length, 1000);
});

test('the JavaScript reads the saved file as the rows of the data', async () => {
  const { js, file, text } = await fullCode(recordOf(calls));
  const reads = js.split('\n').filter((line) => /^const (\{ columns: saved \}|data) = /.test(line)).join('\n');
  const data = new Function('readFileSync', `${reads}\nreturn data;`)((name) => { assert.equal(name, file.filename); return text; });
  assert.deepEqual(data, rows.map((row) => ({ after: row.after, '前 "a"': row['前 "a"'] })));
});

test('other data than those of the result are never given', async () => {
  const other = { ...dataset, rows: rows.map((row) => ({ ...row, after: 1 })) };
  const { rWithData, file, r: code } = await fullCode(recordOf(calls, other));
  assert.deepEqual([rWithData, file], [null, null]);
  assert.match(code, /fromJSON\("rstats-studio-data\.json"\)/);
});

test('large data are prepared in steps, and no longer once the dialog is closed', async () => {
  const many = Array.from({ length: 50000 }, (_, i) => ({ __rowId: `m${i}`, '前 "a"': i, after: i % 7 }));
  const large = { ...dataset, variables: variables.slice(0, 2), rows: many };
  const code = analysisCode([{ area: 'tests', name: 'tTest', args: [column('前 "a"', many), column('after', many)], value: test1 }], { dataset: large, engine: '1', r });
  const record = { result: { code }, inputSnapshot: { dataset: large } };
  let asked = 0;
  const made = await withData(record, codeToCheck(record), { stopped: () => { asked += 1; return false; } });
  assert.ok(asked > 4, String(asked));
  const { columns } = JSON.parse(made.file.parts.join(''));
  assert.deepEqual([columns['前 "a"'], columns.after], [column('前 "a"', many), column('after', many)]);
  assert.equal(await withData(record, codeToCheck(record), { stopped: () => true }), null);
});

test('results without code, or from before', () => {
  assert.equal(codeToCheck({ result: {} }), null);
  const before = codeToCheck({ result: { code: { js: 'x', r: { code: 'y', complete: true } } } });
  assert.deepEqual([before.js, before.r, before.old, before.file], ['x', 'y', true, null]);
});

test('a report has neither the values nor the data', () => {
  const report = JSON.stringify(singleReport({ ...recordOf(calls), options: {}, createdAt: '2026-12-28T00:00:00Z' }, { dataset, locale: 'en', captured: [] }));
  assert.match(report, /t\.test\(/);
  assert.doesNotMatch(report, /# App:|"check"/);
});

test('the forms of results', () => {
  assert.deepEqual(appValues({ pValue: [[0.05, null], [0.5, 0.001]], rowNames: ['b', 'c'], colNames: ['a', 'b'] }), ['b - a: p-value = 0.05', 'c - a: p-value = 0.5', 'c - b: p-value = 0.001']);
  assert.deepEqual(appValues({ coefNames: ['x'], estimate: [1], stdError: [2], statistic: [0.5], pValue: [0.6], aic: 12.5 }), ['x: estimate = 1, std. error = 2, statistic = 0.5, p-value = 0.6', 'aic = 12.5']);
  // The limits of a Cox regression are of the hazard ratio, not of the coefficient.
  assert.doesNotMatch(appValues({ coefficients: [1], se: [2], lower: [3], upper: [4], loglik: [1, 2] })[0], /lower/);
  assert.equal(appValues(Array.from({ length: 50 }, (_, i) => i))[0], '0, 1, 2, 3, 4, 5, ... (50 values)');
  assert.deepEqual(appValues({ emmGrid: true, sd: 1 }), []);
  assert.deepEqual(appValues({ anova: { rowNames: ['time'], colNames: ['F', 'Pr(>F)'], table: [[5, 0.01]] }, warnings: [] }), ['time: F = 5, Pr(>F) = 0.01']);
  assert.deepEqual(appValues({ sensitivity: { est: 0.9, lower: 0.8 }, dataUsage: { a: 1 } }), ['sensitivity: est = 0.9, lower = 0.8']);
  assert.deepEqual(appValues(null), []);
});

test('every text is there in the 8 languages', () => {
  for (const [key, texts] of Object.entries(CODE_DIALOG_TEXTS)) {
    assert.equal(texts.length, 8, key);
    const marks = (text) => [...text.matchAll(/\{\w+\}/g)].map(String).sort().join();
    for (const text of texts) { assert.ok(text.trim(), key); assert.equal(marks(text), marks(texts[0]), key); }
  }
});

test('a long text in the data is written over several lines, none longer than R takes', async () => {
  const long = '説明"\\n'.repeat(1200);
  const texts = rows.map((row, i) => ({ ...row, group: i ? row.group : long }));
  const data = { ...dataset, rows: texts };
  const record = recordOf(calls);
  record.result.code = analysisCode([{ area: 'tests', name: 'mean', args: [column('after', texts.filter(({ group }) => group === 'b'))], value: 1 }], { dataset: data, engine: '1', r });
  record.inputSnapshot = { dataset: data };
  const { rWithData: code } = await fullCode(record);
  assert.match(code, /paste0\(\n/);
  assert.ok(Math.max(...code.split('\n').map((line) => new TextEncoder().encode(line).length)) < 4095);
  const written = [...code.matchAll(/^ {6}("(?:[^"\\]|\\.)*")/gm)].map(([, text]) => JSON.parse(text)).join('');
  assert.equal(written, long);
});

test('a statistic keeps its name after one without a value', () => {
  assert.match(appValues({ pValue: 0.5, statistic: [null, 2.5], statisticName: ['W', 'F'] })[0], /^F = 2\.5, p-value = 0\.5/);
});
