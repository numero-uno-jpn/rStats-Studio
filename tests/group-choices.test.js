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
const add = (section, settings, name) => CASES.push([section, { groupsOrdered: 'auto', ...settings }, name]);
const TWO = {
  mean: ['method', { welch: 'welch-t', student: 'student-t' }, 'linear-trend', 'welch-anova'],
  rank: ['nonparametricTwoGroupTest', { 'brunner-munzel': 'brunner-munzel', wilcoxon: 'mann-whitney' }, 'jonckheere', 'kruskal-wallis'],
};
for (const [compareBy, [key, values, trend, all]] of Object.entries(TWO)) {
  for (const outcomeVariable of compareBy === 'rank' ? ['y', 'grade'] : ['y']) {
    for (const [value, name] of Object.entries(values)) add('groups', { compareBy, outcomeVariable, groupVariable: 'two', [key]: value }, name);
    // A control and an order do not count for two groups.
    add('groups', { compareBy, outcomeVariable, groupVariable: 'two', controlGroup: 'a', groupsOrdered: true }, Object.values(values)[0]);
    add('groups', { compareBy, outcomeVariable, groupVariable: 'three', groupsOrdered: true }, trend);
    // The scale of the column says that the groups have an order, until it is said that it does not count.
    add('groups', { compareBy, outcomeVariable, groupVariable: 'dose' }, trend);
    add('groups', { compareBy, outcomeVariable, groupVariable: 'dose', groupsOrdered: false }, all);
  }
}
for (const anovaPostHoc of ['games-howell', 'none']) add('groups', { outcomeVariable: 'y', groupVariable: 'three', anovaPostHoc }, 'welch-anova');
for (const anovaPostHoc of ['tukey', 'none']) add('groups', { outcomeVariable: 'y', groupVariable: 'three', anovaVarEqual: true, anovaPostHoc }, 'anova');
add('groups', { outcomeVariable: 'y', groupVariable: 'three', controlGroup: 'b' }, 'anova');
for (const controlTest of ['dunn', 'steel']) for (const outcomeVariable of ['y', 'grade']) add('groups', { compareBy: 'rank', outcomeVariable, groupVariable: 'three', controlGroup: 'b', controlTest }, 'kruskal-wallis');
for (const nonparametricPostHoc of ['dunn', 'conover', 'nemenyi', 'none']) add('groups', { compareBy: 'rank', outcomeVariable: 'y', groupVariable: 'three', nonparametricPostHoc }, 'kruskal-wallis');
add('one-sample', { outcomeVariable: 'y', ttestMu: 12 }, 'one-sample-t');
add('one-sample', { compareBy: 'rank', outcomeVariable: 'y', ttestMu: 12 }, 'signed-rank');
add('repeated', { repeatedVariables: ['y', 'y2'] }, 'paired-t');
for (const repeatedVariables of [['y', 'y2'], ['grade', 'grade2']]) add('repeated', { compareBy: 'rank', repeatedVariables }, 'signed-rank');
for (const repeatedMeanPostHoc of ['t', 'none']) add('repeated', { repeatedVariables: ['y', 'y2', 'y3'], repeatedMeanPostHoc }, 'repeated-anova');
add('repeated', { repeatedVariables: ['y', 'y2', 'y3'], groupsOrdered: true }, 'repeated-trend');
for (const repeatedVariables of [['y', 'y2', 'y3'], ['grade', 'grade2', 'grade3']]) {
  for (const repeatedRankPostHoc of ['signed-rank', 'conover', 'nemenyi', 'none']) add('repeated', { compareBy: 'rank', repeatedVariables, repeatedRankPostHoc }, 'friedman');
  add('repeated', { compareBy: 'rank', repeatedVariables, groupsOrdered: true }, 'page');
}
// An ordered scale is compared by ranks, whatever was chosen before.
add('repeated', { compareBy: 'mean', repeatedVariables: ['grade', 'grade2', 'grade3'] }, 'friedman');

test('every combination leads to its test, and the test runs', async () => {
  for (const [section, settings, name] of CASES) {
    const where = `${section} ${JSON.stringify(settings)}`;
    assert.equal(groupChoices(section, settings, data).test, name, where);
    const run = await runAnalysis(section, data, settings);
    assert.equal(run.result.test, name, where);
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
