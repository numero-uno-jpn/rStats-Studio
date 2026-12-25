// Difference in differences against R (sandwich, lmtest), and the cases in which there is no answer.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { run } from '../src/analyses/did/run.js';
import { analysisFigures, analysisTables } from '../src/analyses/registry.js';
import dataset from '../src/data/preset-datasets/clinic-programme-years.js';
import { createTranslator } from '../src/i18n/messages.js';
import { RESULT_TABLE_LOCALES } from '../src/i18n/result-tables.js';
import { resultMatrix } from '../src/services/result-table.js';
import { loadRStats } from '../src/services/rstats.js';

const api = await loadRStats();
const expected = JSON.parse(readFileSync(new URL('./fixtures/did.json', import.meta.url), 'utf8'));
const rows = dataset.rows.map((row) => Object.fromEntries(dataset.variables.map(({ name }, i) => [name, row[i]])));
const variables = [...dataset.variables, { name: 'phase', type: 'text', role: 'ordinal', levels: ['pre', 'post'] }].map((variable) => ({ id: variable.name, ...variable }));
const DEFAULTS = { didOutcomeVariable: 'hba1c', didGroupVariable: 'group', didTreatedValue: 'programme', didTimeVariable: 'year', didFirstTreated: '2023', didCovariates: ['age', 'sex'], didClusterVariable: 'clinic', didConfidence: 0.95 };
const execute = async (options = {}, data = rows, locale = 'en') => {
  const all = { ...DEFAULTS, ...options };
  const result = await run({ executionDataset: { variables, rows: data }, executionLocale: locale, getOption: (key) => all[key], rs: api.core, api, t: createTranslator(locale) });
  return JSON.parse(JSON.stringify({ section: 'did', options: all, inputSnapshot: { dataset: { variables } }, result }));
};
const numbers = ({ estimate, stdError, statistic, p, lower, upper }) => [estimate, stdError, statistic, p, lower, upper];
const same = (line, values) => numbers(line).forEach((value, i) => assert.ok(Math.abs(value - values[i]) < 1e-8 * Math.max(1, Math.abs(values[i])), `${value} ≠ ${values[i]}`));

test('the effect and the differences at each time are those of R, in clusters and with single rows', async () => {
  const { result: { did, values } } = await execute();
  same(did.effect, expected.clustered);
  assert.equal(values.df, 15);
  assert.deepEqual(did.events.rows.map(({ time }) => time), ['2020', '2021', '2023', '2024']);
  did.events.rows.forEach((row, i) => same(row, expected.events[i]));
  assert.ok(values.names.includes('programme × year ≥ 2023') && values.names.includes('sex: male'), values.names.join());
  const robust = (await execute({ didClusterVariable: '', didCovariates: [] })).result.did;
  same(robust.effect, expected.robust);
  // Every year has the same number of rows: the effect is the difference of the changes of the means.
  const [control, treated] = robust.means.map(([before, after]) => after.mean - before.mean);
  assert.ok(Math.abs(treated - control - robust.effect.estimate) < 1e-10);
});

test('before and after as words, in the order of the column; rows with a gap are left out', async () => {
  const data = rows.map((row, i) => ({ ...row, phase: row.year < 2023 ? 'pre' : 'post', hba1c: i % 50 === 0 ? null : row.hba1c }));
  const { result: { did } } = await execute({ didTimeVariable: 'phase', didFirstTreated: 'post' }, data);
  assert.deepEqual([did.times, did.events, did.left, did.n], [['pre', 'post'], null, 10, 470]);
});

test('a time with one group only is not among the differences, and none are given without the last time before', async () => {
  const without = (year) => rows.filter((row) => row.year !== year || row.group === 'programme');
  const one = (await execute({}, without(2021))).result.did;
  assert.deepEqual([one.events.rows.map(({ time }) => time), one.events.left], [['2020', '2023', '2024'], 1]);
  assert.equal((await execute({}, without(2022))).result.did.events, null);
});

test('what cannot be answered is said, with what to do', async () => {
  const cases = [
    [{ didFirstTreated: '' }, /first time/], [{ didFirstTreated: '2020' }, /before 2020/], [{ didTreatedValue: '' }, /value of the group/], [{ didClusterVariable: 'group' }, /column/i],
    [{}, /usual care.*before/, rows.filter(({ group, year }) => group === 'programme' || year >= 2023)], [{}, /programme.*after/, rows.filter(({ group, year }) => group !== 'programme' || year < 2023)],
    [{}, /single time/, rows.filter(({ year }) => year === 2020)], [{}, /same value/, rows.map((row) => ({ ...row, hba1c: 7 }))], [{ didConfidence: 2 }, /between 0 and 1/],
    [{}, /fewer than two clusters/, rows.map((row) => ({ ...row, clinic: row.group }))],
    [{ didClusterVariable: '', didCovariates: [] }, /too few rows/, ['programme', 'usual care'].flatMap((group, i) => [2022, 2023].map((year, j) => ({ ...rows[0], group, year, hba1c: i + 2 * j + i * j })))],
  ];
  for (const [options, message, data] of cases) await assert.rejects(execute(options, data), message);
});

test('the tables and the figures have words in every language, also after they were saved', async () => {
  const record = await execute();
  for (const locale of RESULT_TABLE_LOCALES) {
    const tables = analysisTables(record, locale);
    assert.deepEqual(tables.map(({ id }) => id), ['effect', 'means', 'events', 'baseline']);
    const figures = analysisFigures(record, locale);
    assert.deepEqual(figures.map(({ id }) => id), ['courses', 'eventStudy']);
    const text = JSON.stringify([tables.map((table) => [table.title, table.notes, resultMatrix(table, locale)]), figures.map(({ label, note, payload }) => [label, note, payload?.xLabel])]);
    assert.doesNotMatch(text, /undefined|NaN|\{\w+\}|\bdid[A-Z]/, locale);
    assert.match(text, /2023/);
  }
});
