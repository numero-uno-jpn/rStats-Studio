import test from 'node:test';
import assert from 'node:assert/strict';
import { loadRStats } from '../src/services/rstats.js';
import { buildTableOne, defaultTarget, levelItems, defaultTableOneOptions } from '../src/services/table-one.js';
import { recommendTest, testContext } from '../src/services/table-one-wizard.js';
import {
  analysisFor, centreOf, comparesPairs, groupChoices, kindOf, limitsOf, mixedModelFor, outcomeChoices, recommendation, repeatedChoices, stopReason, withAnswer, wizardCards, wizardFacts,
} from '../src/services/test-wizard.js';

const api = await loadRStats();
const rs = { tests: api.tests, descriptive: api.core };

// 60 people: three arms, outcomes of every kind, three visits of each. A fixed sequence, so that the runs are the same.
let seed = 7;
const next = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const words = ['low', 'mid', 'high', 'top'];
const rows = Array.from({ length: 60 }, (_, i) => {
  const base = 10 + 4 * (next() + next() + next()) + (i % 3);
  const step = Math.min(3, Math.floor(next() * 3) + (i % 3 === 2 ? 1 : 0));
  const pick = (levels) => levels[Math.floor(next() * levels.length)];
  return {
    id: i + 1, person: 1 + (i % 30), arm: ['a', 'b', 'c'][i % 3], sex: i % 2 ? 'm' : 'f',
    x1: base, x2: base + 1 + next(), x3: base + 2 * next(), skew: Math.exp(4 * next()),
    score1: step + 1, score2: Math.min(5, step + 1 + Math.floor(2 * next())), score3: 1 + Math.floor(4 * next()),
    grade1: words[step], grade2: pick(words), grade3: pick(words),
    yes1: pick(['no', 'yes']), yes2: pick(['no', 'yes']), yes3: pick(['no', 'yes']),
    bit1: pick([0, 1]), bit2: pick([0, 1]), bit3: pick([0, 1]),
    site1: pick(['north', 'south', 'west']), site2: pick(['north', 'south', 'west']), site3: pick(['north', 'south', 'west']),
  };
});
const variable = (name, type, role, levels) => ({ id: 'v-' + name, name, type, role, ...(levels ? { levels } : {}) });
const each = (names, ...rest) => names.map((name) => variable(name, ...rest));
const dataset = { rows, variables: [
  variable('id', 'integer', 'id'), variable('arm', 'factor', 'nominal', ['a', 'b', 'c']), variable('sex', 'factor', 'nominal', ['f', 'm']),
  ...each(['x1', 'x2', 'x3', 'skew'], 'number', 'continuous'), ...each(['score1', 'score2', 'score3'], 'integer', 'ordinal'),
  ...each(['grade1', 'grade2', 'grade3'], 'factor', 'ordinal', words), ...each(['yes1', 'yes2', 'yes3'], 'factor', 'nominal', ['no', 'yes']),
  ...each(['bit1', 'bit2', 'bit3'], 'integer', 'nominal'), ...each(['site1', 'site2', 'site3'], 'factor', 'nominal', ['north', 'south', 'west'])] };

const solve = (answers, data = dataset) => {
  const facts = wizardFacts(data, answers, rs);
  const cards = wizardCards(answers, facts);
  return { facts, cards, ...(cards.at(-1) === 'result' ? recommendation(answers, facts) : {}) };
};
const groups = (outcome, group, rest = {}) => ({ outcome: 'v-' + outcome, design: 'groups', group: 'v-' + group, unit: 'one', ...rest });
const repeated = (names, rest = {}) => ({ outcome: 'v-' + names[0], design: 'repeated', repeated: names.slice(1).map((name) => 'v-' + name), unit: 'one', ...rest });
const mean = { belief: 'symmetric' };
const median = { belief: 'skewed' };

test('every cell of the table of recommendations', () => {
  const cells = [
    [groups('x1', 'sex', mean), 'welch-t'], [groups('x1', 'arm', { ...mean, pairs: 'all' }), 'welch-anova'],
    [repeated(['x1', 'x2'], mean), 'paired-t'], [repeated(['x1', 'x2', 'x3']), 'friedman'],
    [groups('x1', 'sex', median), 'brunner-munzel'], [groups('x1', 'arm', { ...median, ordered: false, pairs: 'all' }), 'kruskal-wallis'], [groups('x1', 'arm', { ...median, ordered: true }), 'jonckheere'],
    [repeated(['x1', 'x2'], median), 'signed-rank'],
    [groups('score1', 'sex'), 'brunner-munzel'], [groups('score1', 'arm', { ordered: false, pairs: 'overall' }), 'kruskal-wallis'], [groups('score1', 'arm', { ordered: true }), 'jonckheere'],
    [repeated(['score1', 'score2']), 'signed-rank'], [repeated(['score1', 'score2', 'score3']), 'friedman'],
    [groups('grade1', 'sex'), 'brunner-munzel'], [groups('grade1', 'arm', { ordered: true }), 'linear-by-linear'], [repeated(['grade1', 'grade2']), 'stuart-maxwell'],
    [groups('yes1', 'sex'), 'n-1-chisq'], [groups('yes1', 'arm', { ordered: false }), 'chisq'], [groups('yes1', 'arm', { ordered: true }), 'cochran-armitage'],
    [repeated(['yes1', 'yes2']), 'mcnemar'], [repeated(['bit1', 'bit2', 'bit3']), 'cochran-q'],
    [groups('site1', 'sex'), 'chisq'], [groups('site1', 'arm'), 'chisq'], [repeated(['site1', 'site2']), 'stuart-maxwell'],
  ];
  for (const [answers, expected] of cells) {
    const result = solve(answers);
    const name = JSON.stringify(answers);
    assert.equal(result.cards.at(-1), 'result', name);
    assert.equal(result.test, expected, name);
    assert.equal(result.options.sound[0], expected, name);
    assert.ok(result.reason && limitsOf(result.test, answers, result.facts).length, name);
    for (const item of [...result.options.sound, ...result.options.discouraged]) assert.ok(analysisFor(item, answers, result.facts).section, item);
    for (const item of result.options.discouraged) assert.ok(result.against(item), item);
  }
});

test('cases without a suitable test end with the reason, not with a wrong test', () => {
  const stops = [
    [repeated(['site1', 'site2', 'site3']), 'testWizardStopNominal'], [repeated(['grade1', 'grade2', 'grade3']), 'testWizardStopWords'],
    [repeated(['yes1', 'yes2', 'yes3']), 'testWizardStopZeroOne'], [groups('x1', 'sex', { unit: 'many' }), 'testWizardStopMany'],
  ];
  for (const [answers, reason] of stops) {
    const { cards, facts } = solve(answers);
    assert.equal(cards.at(-1), 'stop');
    assert.equal(stopReason(answers, facts), reason);
  }
  const same = { ...dataset, rows: rows.map((row) => ({ ...row, x2: row.x1 + 1, yes2: row.yes1 })) };
  assert.equal(solve(repeated(['x1', 'x2']), same).facts.problem, 'testWizardSameDifferences');
  assert.equal(solve(repeated(['yes1', 'yes2']), same).facts.problem, 'testWizardNoChange');
  assert.equal(solve(groups('x1', 'sex'), { ...dataset, rows: rows.map((row) => ({ ...row, x1: row.sex === 'f' ? row.x1 : null })) }).facts.problem, 'testWizardOneGroup');
});

test('"not sure" takes the recommendation from what is seen; the data decide nothing before it is chosen', () => {
  assert.equal(solve(groups('skew', 'sex')).cards.at(-1), 'nature');
  assert.equal(solve(groups('skew', 'sex', { belief: 'unsure' })).test, 'brunner-munzel');
  assert.equal(solve(groups('x1', 'sex', { belief: 'unsure' })).test, 'welch-t');
  assert.equal(solve(groups('skew', 'sex', mean)).test, 'welch-t');
  assert.equal(solve({ outcome: 'v-x1', design: 'unsure' }).cards.at(-1), 'design');
});

test('the same recommendation as Table 1 for the groups', () => {
  for (const [outcome, group, rest] of [['x1', 'sex', mean], ['x1', 'sex', median], ['x1', 'arm', { ...mean, pairs: 'all' }], ['x1', 'arm', { ...median, ordered: false, pairs: 'all' }], ['yes1', 'sex', {}], ['yes1', 'arm', { ordered: false }], ['yes1', 'arm', { ordered: true }], ['site1', 'arm', {}]]) {
    const answers = groups(outcome, group, rest);
    const groupColumn = dataset.variables.find((item) => item.id === answers.group);
    const column = dataset.variables.find((item) => item.id === answers.outcome);
    const facts = wizardFacts(dataset, answers, rs);
    const target = { ...defaultTarget(column, rows.map((row) => row[outcome])), ...(facts.kind === 'continuous' ? { summary: centreOf(answers, facts) } : {}) };
    const table = buildTableOne(dataset, { grouping: { column: groupColumn.id, levels: levelItems(groupColumn, rows.map((row) => row[group])), ordered: answers.ordered === true }, targets: [target], options: { ...defaultTableOneOptions(), showSMD: false }, continuousColumns: [] }, { ...rs, causal: {} });
    const row = table.rows.find((item) => item.column === column.id);
    assert.equal(solve(answers).test, recommendTest(testContext(row, { groupOrdered: answers.ordered === true })).test, outcome + ' by ' + group);
  }
});

test('the columns offered, and the questions left out when they change nothing', () => {
  assert.equal(outcomeChoices(dataset).some((item) => item.variable.name === 'id'), false);
  assert.deepEqual(groupChoices(dataset, 'v-sex').map((item) => item.name).slice(0, 3), ['arm', 'score1', 'score2']);
  assert.deepEqual(repeatedChoices(dataset, 'v-yes1').map((item) => item.name), ['yes2', 'yes3']);
  assert.deepEqual(repeatedChoices(dataset, 'v-x1').map((item) => item.name), ['x2', 'x3', 'skew']);
  assert.deepEqual(repeatedChoices(dataset, 'v-grade1').map((item) => item.name), ['grade2', 'grade3']);
  assert.deepEqual(solve(groups('site1', 'arm')).cards, ['outcome', 'design', 'unit', 'result']);
  assert.deepEqual(solve(groups('x1', 'arm', { ...mean, pairs: 'all' })).cards, ['outcome', 'design', 'unit', 'nature', 'pairs', 'result']);
  assert.equal(kindOf(variable('note', 'text', 'nominal'), rows.map((row) => 'note ' + row.id)), null);
});

test('changing an answer takes back only what rested on it', () => {
  const answers = groups('x1', 'arm', { ...median, ordered: false, pairs: 'all', test: 'welch-anova' });
  assert.deepEqual(withAnswer(answers, 'pairs', 'overall'), { ...groups('x1', 'arm', { ...median, ordered: false }), pairs: 'overall' });
  assert.deepEqual(withAnswer(answers, 'group', 'v-sex'), groups('x1', 'sex', median));
  assert.deepEqual(withAnswer(answers, 'outcome', 'v-skew'), groups('skew', 'arm'));
  assert.equal(withAnswer(answers, 'outcome', 'v-arm').group, undefined);
});

test('several rows of one person: counted from the identifier; the mixed model starts with the columns', () => {
  const long = { ...dataset, variables: dataset.variables.filter((item) => item.name !== 'id').concat(variable('person', 'integer', 'id')) };
  const { facts } = solve(groups('x1', 'arm', { unit: 'many' }), long);
  assert.deepEqual([facts.ids.people, facts.ids.rows], [30, 60]);
  assert.equal(solve(groups('x1', 'arm')).facts.ids.people, 0);
  assert.deepEqual(mixedModelFor(facts), { section: 'rs:lmer', key: 'sig-01', example: { slots: { response: 'x1', predictors: ['arm'], group: 'person' } } });
  const binary = mixedModelFor(solve(groups('yes1', 'arm', { unit: 'many' }), long).facts);
  assert.deepEqual([binary.section, binary.example.levels], ['rs:glmer', { yes1: ['no', 'yes'] }]);
  assert.equal(mixedModelFor(solve(groups('site1', 'arm', { unit: 'many' }), long).facts), null);
});

test('the settings of the analyses, two-sided at 95%', () => {
  const settings = (answers, name) => { const result = solve(answers); return analysisFor(name ?? result.test, answers, result.facts); };
  assert.deepEqual(settings(groups('x1', 'sex', mean)).settings, { outcomeVariable: 'v-x1', groupVariable: 'v-sex', ttestMu: 0, ttestAlternative: 'two.sided', ttestConfidence: 0.95, ttestMode: 'independent', method: 'welch' });
  assert.equal(settings(groups('x1', 'arm', { ...mean, pairs: 'all' })).settings.anovaPostHoc, 'games-howell');
  assert.equal(settings(groups('x1', 'arm', { ...mean, pairs: 'overall' })).settings.anovaPostHoc, 'none');
  assert.equal(settings(groups('x1', 'arm', { ...mean, pairs: 'all' }), 'anova').settings.anovaPostHoc, 'tukey');
  assert.equal(settings(groups('x1', 'sex', median), 'mann-whitney').settings.nonparametricTwoGroupTest, 'wilcoxon');
  assert.equal(comparesPairs('kruskal-wallis', { pairs: 'all' }), true);
  assert.deepEqual(settings(groups('x1', 'arm', { ...median, ordered: true })).example, { columns: { x: 'x1', g: 'arm' }, levels: { arm: ['a', 'b', 'c'] } });
  assert.deepEqual(settings(repeated(['x1', 'x2'], median)).example, { columns: { x: 'x1', y: 'x2' }, values: { 'options.paired': true } });
});
