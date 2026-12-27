// Every combination of the settings of the forms for groups leads to the test its line names, runs, and has its tables,
// figures and output in the 8 languages.
import test from 'node:test';
import assert from 'node:assert/strict';
import { analysisFigures } from '../src/analyses/registry.js';
import { RESULT_TABLE_LOCALES, RESULT_TABLE_TEXTS } from '../src/i18n/result-tables.js';
import { groupChoices } from '../src/services/group-choices.js';
import { column, runAnalysis, table, words } from './helpers/run-analysis.js';

const steps = ['low', 'mid', 'high'];
const grade = (name) => column(name, 'text', 'ordinal', { levels: steps });
const variables = [column('y'), column('y2'), column('y3'), grade('grade'), grade('grade2'), grade('grade3'), words('two'), words('three'), grade('dose')];
const rows = Array.from({ length: 36 }, (_, i) => [
  10 + ((i * 7) % 11) + (i % 3), 11 + ((i * 5) % 13), 12 + ((i * 3) % 7), steps[(i * 5) % 3], steps[(i * 7 + (i % 4 ? 1 : 0)) % 3], steps[(i + (i % 5 ? 1 : 2)) % 3],
  i % 2 ? 'b' : 'a', 'abc'[i % 3], steps[i % 3]]);
rows[4][0] = null;
rows[7][1] = null;
rows[9][6] = null;
rows[11][3] = null;
const data = table(variables, rows);

const CASES = [];
const add = (section, settings, name) => CASES.push([section, { groupsGoal: 'auto', ...settings }, name]);
const TWO = {
  mean: ['method', { welch: 'welch-t', student: 'student-t' }, 'linear-trend', 'welch-anova'],
  rank: ['nonparametricTwoGroupTest', { 'brunner-munzel': 'brunner-munzel', wilcoxon: 'mann-whitney' }, 'jonckheere', 'kruskal-wallis'],
};
for (const [compareBy, [key, values, trend, all]] of Object.entries(TWO)) {
  for (const outcomeVariable of compareBy === 'rank' ? ['y', 'grade'] : ['y']) {
    for (const [value, name] of Object.entries(values)) add('groups', { compareBy, outcomeVariable, groupVariable: 'two', [key]: value }, name);
    // A control and an order do not count for two groups.
    add('groups', { compareBy, outcomeVariable, groupVariable: 'two', controlGroup: 'a', groupsGoal: 'control' }, Object.values(values)[0]);
    add('groups', { compareBy, outcomeVariable, groupVariable: 'three', groupsGoal: 'trend' }, trend);
    // The scale of the column says that the groups have an order, until it is said that it does not count.
    add('groups', { compareBy, outcomeVariable, groupVariable: 'dose' }, trend);
    add('groups', { compareBy, outcomeVariable, groupVariable: 'dose', groupsGoal: 'pairs' }, all);
  }
}
for (const groupsGoal of ['pairs', 'overall']) add('groups', { outcomeVariable: 'y', groupVariable: 'three', groupsGoal }, 'welch-anova');
for (const groupsGoal of ['pairs', 'overall']) add('groups', { outcomeVariable: 'y', groupVariable: 'three', anovaVarEqual: true, anovaPostHoc: 'tukey', groupsGoal }, 'anova');
add('groups', { outcomeVariable: 'y', groupVariable: 'three', groupsGoal: 'control', controlGroup: 'b' }, 'anova');
for (const controlTest of ['dunn', 'steel']) for (const outcomeVariable of ['y', 'grade']) add('groups', { compareBy: 'rank', outcomeVariable, groupVariable: 'three', groupsGoal: 'control', controlGroup: 'b', controlTest }, 'kruskal-wallis');
add('groups', { compareBy: 'rank', outcomeVariable: 'y', groupVariable: 'three', groupsGoal: 'overall' }, 'kruskal-wallis');
for (const nonparametricPostHoc of ['dunn', 'conover', 'nemenyi']) add('groups', { compareBy: 'rank', outcomeVariable: 'y', groupVariable: 'three', nonparametricPostHoc }, 'kruskal-wallis');
add('one-sample', { outcomeVariable: 'y', ttestMu: 12 }, 'one-sample-t');
add('one-sample', { compareBy: 'rank', outcomeVariable: 'y', ttestMu: 12 }, 'signed-rank');
add('repeated', { repeatedVariables: ['y', 'y2'] }, 'paired-t');
for (const repeatedVariables of [['y', 'y2'], ['grade', 'grade2']]) add('repeated', { compareBy: 'rank', repeatedVariables }, 'signed-rank');
for (const groupsGoal of ['pairs', 'control', 'overall']) add('repeated', { repeatedVariables: ['y', 'y2', 'y3'], groupsGoal, repeatedControl: 'y2' }, 'repeated-anova');
add('repeated', { repeatedVariables: ['y', 'y2', 'y3'], groupsGoal: 'trend' }, 'repeated-trend');
for (const repeatedVariables of [['y', 'y2', 'y3'], ['grade', 'grade2', 'grade3']]) {
  for (const groupsGoal of ['control', 'overall']) add('repeated', { compareBy: 'rank', repeatedVariables, groupsGoal, repeatedControl: repeatedVariables[2] }, 'friedman');
  for (const repeatedRankPostHoc of ['signed-rank', 'conover', 'nemenyi']) add('repeated', { compareBy: 'rank', repeatedVariables, repeatedRankPostHoc }, 'friedman');
  add('repeated', { compareBy: 'rank', repeatedVariables, groupsGoal: 'trend' }, 'page');
}
// An ordered scale is compared by ranks, whatever was chosen before.
add('repeated', { compareBy: 'mean', repeatedVariables: ['grade', 'grade2', 'grade3'] }, 'friedman');

test('every combination leads to its test, and the test runs', async () => {
  for (const [section, settings, name] of CASES) {
    const where = `${section} ${JSON.stringify(settings)}`;
    assert.equal(groupChoices(section, settings, data).test, name, where);
    const run = await runAnalysis(section, data, settings);
    assert.equal(run.result.test, name, where);
    // The comparisons announced before the run are those of the table, and none are there that were not asked for.
    const { comparisons } = groupChoices(section, settings, data);
    const compared = run.tables().filter(({ id }) => ['pairs', 'control'].includes(id));
    assert.equal(compared.reduce((sum, { rows }) => sum + rows.length, 0), comparisons, where);
    assert.ok(run.text().trim(), where);
    const tables = run.tables();
    assert.ok(tables.length > 1, where);
    assert.doesNotMatch(JSON.stringify(tables), /undefined|NaN|\{\w+\}|\[object/, where);
    const record = JSON.parse(JSON.stringify({ section, options: settings, result: run.result, inputSnapshot: { dataset: data } }));
    assert.ok(analysisFigures(record, 'ja').length, `${where}: figures`);
  }
  assert.equal(new Set(CASES.map(([, , name]) => name)).size, 16);
});

test('the tables read in the 8 languages, without a missing word', async () => {
  for (const [section, settings] of CASES.filter((_, i) => i % 3 === 0)) {
    for (const locale of RESULT_TABLE_LOCALES) {
      const text = JSON.stringify((await runAnalysis(section, data, settings, locale)).tables());
      assert.doesNotMatch(text, /undefined|NaN|\{\w+\}/, `${locale} ${JSON.stringify(settings)}`);
    }
  }
  for (const [, , name] of CASES) assert.ok(RESULT_TABLE_TEXTS[`test.${name}`], name);
});

test('what cannot be compared is said', async () => {
  const fails = (section, settings) => assert.rejects(runAnalysis(section, data, settings), (error) => error.message.length > 10 && !/undefined|\{\w+\}|not a function/.test(error.message));
  await fails('repeated', { repeatedVariables: ['y'] });
  await fails('repeated', { repeatedVariables: ['y', 'two'] });
  await fails('repeated', { compareBy: 'rank', repeatedVariables: ['y', 'grade'] });
  await fails('groups', { outcomeVariable: 'y', groupVariable: '' });
  await fails('one-sample', { compareBy: 'rank', outcomeVariable: 'grade' });
});

test('what is asked: one question for three or more groups, kept while there are two', () => {
  const of = (settings, section = 'groups') => groupChoices(section, { compareBy: 'mean', groupsGoal: 'auto', outcomeVariable: 'y', groupVariable: 'three', ...settings }, data);
  assert.deepEqual(['three', 'dose', 'two'].map((groupVariable) => of({ groupVariable }).goal), ['pairs', 'trend', null]);
  assert.equal(of({ groupVariable: 'dose', groupsGoal: 'pairs' }).goal, 'pairs');
  assert.deepEqual([of({ groupsGoal: 'pairs' }), of({ groupsGoal: 'control', controlGroup: 'b' }), of({ groupsGoal: 'overall' })].map(({ comparisons }) => comparisons), [3, 2, 0]);
  // A control left from before counts only where it is asked for.
  assert.equal(of({ groupsGoal: 'pairs', controlGroup: 'b' }).control, '');
  const repeated = { repeatedVariables: ['y', 'y2', 'y3'], groupsGoal: 'control' };
  assert.deepEqual([of({ ...repeated, repeatedControl: 'y3' }, 'repeated').control, of({ ...repeated, repeatedControl: 'gone' }, 'repeated').controlOpen], ['y3', true]);
});

test('no comparison takes the place of a reference that is not chosen or is gone', async () => {
  const message = async (section, settings) => (await assert.rejects(runAnalysis(section, data, { groupsGoal: 'control', ...settings }, 'ja'), (error) => { message.last = error.message; return error.name === 'AnalysisInputError' || error.message.length > 5; }), message.last);
  assert.equal(await message('groups', { outcomeVariable: 'y', groupVariable: 'three' }), '比べる基準を選んでください。');
  assert.match(await message('groups', { compareBy: 'rank', outcomeVariable: 'y', groupVariable: 'three', controlGroup: 'z' }), /「z」は、今の群の中にありません/);
  assert.equal(await message('repeated', { repeatedVariables: ['y', 'y2', 'y3'], repeatedControl: 'other' }), '比べる基準を選んでください。');
});

test('measurements against one of them are those of R 4.5.2 (t.test, p.adjust; the exact p-values with ties counted over all signs)', async () => {
  const columns = [
    [13.0, 14.9, 12.1, 16.4, 13.7, 13.5, 16.9, 15.9, 13.0, 13.6, 16.8, 14.5], [12.1, 14.3, 11.8, 15.2, 13.9, 12.7, 16.0, 14.8, 13.1, 12.4, 15.5, 14.1],
    [11.2, 14.1, 11.9, 14.0, 13.1, 12.0, 14.6, 14.2, 12.8, 11.5, 15.0, 13.0], [12.5, 14.0, 12.4, 15.9, 14.6, 12.6, 17.1, 14.9, 14.0, 12.1, 16.3, 15.0]];
  const names = ['a', 'b', 'c', 'd'];
  const four = table(names.map((name) => column(name)), columns[0].map((_, i) => columns.map((values) => values[i])));
  const run = async (compareBy, repeatedAdjust) => (await runAnalysis('repeated', four, { compareBy, repeatedVariables: names, groupsGoal: 'control', repeatedControl: 'b', repeatedAdjust })).result.comparisons;
  const near = (found, expected) => found.forEach((value, i) => assert.ok(Math.abs(value - expected[i]) < 1e-9, `${value} ${expected[i]}`));
  const p = ({ pairs }) => pairs.map(({ pValue }) => pValue);
  const means = await run('mean', 'holm');
  assert.deepEqual(means.pairs.map(({ group1, group2 }) => group2 + group1), ['ab', 'cb', 'db']);
  near(means.pairs.map(({ statistic }) => statistic), [4.78917218450, -5.63038511451, 3.23529411765]);
  near(p(means), [0.001126104175908, 0.000459651789321, 0.007940120769665]);
  near(p(await run('mean', 'bonferroni')), [0.001689156263862, 0.000459651789321, 0.023820362308996]);
  near(p(await run('rank', 'holm')), [0.0048828125, 0.0029296875, 0.0126953125]);
  near(p(await run('rank', 'bonferroni')), [0.00732421875, 0.0029296875, 0.0380859375]);
});
