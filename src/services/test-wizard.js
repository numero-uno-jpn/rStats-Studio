// The rules of the wizard that finds a test for comparing groups (components/TestWizard.vue, UI specification §31): the
// answers and the data → the cards to show, one recommended test with its reason, and the analysis that runs it.
// As in the Table 1 wizard, no preliminary test decides anything: the app says what the data look like and asks. The
// rules shared with Table 1 are taken from table-one-wizard.js, so that both give the same recommendation.
import { crossTable } from './contingency.js';
import { orderedLevels } from './data-definitions.js';
import { meansOf } from './group-choices.js';
import { expectedCounts } from './table-one.js';
import { choiceFor, describeShape, discouragedReason, recommendSummary, recommendTest, testOptions } from './table-one-wizard.js';

export const MAX_GROUPS = 20;
export const isBlank = (value) => value === null || value === undefined || value === '' || (typeof value === 'number' && Number.isNaN(value));
export const isNumeric = (variable) => ['number', 'integer'].includes(variable?.type);
export const columnOf = (dataset, id) => dataset.variables.find((variable) => variable.id === id) ?? null;
export const valuesOf = (dataset, variable) => dataset.rows.map((row) => row[variable.name]);
export const distinct = (values) => new Set(values.filter((value) => !isBlank(value)).map(String)).size;

// The number of different values of each column, counted once for the same rows.
const counted = new WeakMap();
export function distinctOf(dataset, variable) {
  if (!counted.has(dataset.rows)) counted.set(dataset.rows, new Map());
  const counts = counted.get(dataset.rows);
  if (!counts.has(variable.name)) counts.set(variable.name, distinct(valuesOf(dataset, variable)));
  return counts.get(variable.name);
}

/** What a column holds (from its values, or the number of different ones): 'continuous' | 'ordinal' | 'binary' | 'nominal', or null when it cannot be compared. */
export function kindOf(variable, values) {
  const count = typeof values === 'number' ? values : distinct(values);
  if (!variable || variable.role === 'id' || count < 2) return null;
  if (count === 2) return 'binary';
  if (variable.role === 'ordinal') return 'ordinal';
  if (isNumeric(variable) && variable.role !== 'nominal') return 'continuous';
  // Words that are nearly all different (names, notes) are not categories.
  return count > MAX_GROUPS ? null : 'nominal';
}

export const outcomeChoices = (dataset) => dataset.variables
  .map((variable) => ({ variable, kind: kindOf(variable, distinctOf(dataset, variable)) })).filter((item) => item.kind);

/** The columns that can be the grouping: categories (the same columns as the analysis forms offer), 2 to 20 of them. */
export const groupChoices = (dataset, outcome) => dataset.variables.filter((variable) => {
  if (variable.id === outcome || variable.role === 'id') return false;
  if (!['nominal', 'ordinal'].includes(variable.role) && !['factor', 'text'].includes(variable.type)) return false;
  const count = distinctOf(dataset, variable);
  return count >= 2 && count <= MAX_GROUPS;
});

/** The columns that can hold another measurement of the same thing: the same kind, and for categories a shared one. */
export function repeatedChoices(dataset, outcomeId) {
  const outcome = columnOf(dataset, outcomeId);
  if (!outcome) return [];
  const own = valuesOf(dataset, outcome);
  const kind = kindOf(outcome, own);
  const levels = new Set(orderedLevels(outcome, own));
  return dataset.variables.filter((variable) => {
    if (variable.id === outcomeId || variable.role === 'id' || isNumeric(variable) !== isNumeric(outcome)) return false;
    const values = valuesOf(dataset, variable);
    // Numbers with few different values may have been taken for categories on import.
    const other = kindOf(variable, values);
    const few = isNumeric(variable) && other === 'nominal';
    if (kind === 'continuous') return other === 'continuous' || few;
    if (kind === 'ordinal' && isNumeric(outcome)) return variable.role === 'ordinal' || few;
    const otherLevels = orderedLevels(variable, values);
    if (!otherLevels.some((level) => levels.has(level))) return false;
    return kind !== 'binary' || new Set([...levels, ...otherLevels]).size === 2;
  });
}

export const AFTER = {
  outcome: ['repeated', 'belief', 'ordered', 'pairs', 'control', 'test'],
  design: ['belief', 'ordered', 'pairs', 'control', 'test'],
  group: ['ordered', 'pairs', 'control', 'test'],
  repeated: ['belief', 'test'],
  unit: ['test'],
  belief: ['pairs', 'control', 'test'],
  ordered: ['pairs', 'control', 'test'],
  pairs: ['control', 'test'],
  control: ['test'],
  test: [],
};
// Repeated identifiers: { column, people, rows }, or null without a column of identifiers.
export function repeatedIds(dataset, rows) {
  const column = dataset.variables.find((variable) => variable.role === 'id');
  if (!column) return null;
  const counts = new Map();
  for (const row of rows) if (!isBlank(row[column.name])) counts.set(String(row[column.name]), (counts.get(String(row[column.name])) ?? 0) + 1);
  const repeated = [...counts.values()].filter((count) => count > 1);
  return { column, people: repeated.length, rows: repeated.reduce((sum, count) => sum + count, 0) };
}

// Differences that are all the same up to rounding errors.
export function constant(values) {
  let [low, high] = [Infinity, -Infinity];
  for (const value of values) { if (value < low) low = value; if (value > high) high = value; }
  return high - low <= 1e-9 * Math.max(1, Math.abs(low), Math.abs(high));
}

function summaryCell(rs, values, missing) {
  const d = rs.descriptive;
  const cell = { n: values.length, missing };
  if (!values.length) return cell;
  const [q1, median, q3] = d.quantile(values, [0.25, 0.5, 0.75]);
  return { ...cell, mean: d.mean(values), sd: values.length > 1 ? d.sd(values) : NaN, median, q1, q3 };
}
export const sampleOf = (rs, label, values) => {
  const numbers = values.filter((value) => !isBlank(value)).map(Number).filter(Number.isFinite);
  return { label, values: numbers, cell: summaryCell(rs, numbers, values.length - numbers.length) };
};

/**
 * What the data say for the present answers: { kind, outcome, design, groups, groupCount, levelCount, samples (numbers by
 * group, by measurement, or the differences of two), shape, table, expected, ids, changed }. `problem` (an i18n key)
 * when the columns chosen cannot be compared.
 */
export function wizardFacts(dataset, answers, rs) {
  const outcome = columnOf(dataset, answers.outcome);
  if (!outcome) return { kind: null };
  const kind = kindOf(outcome, valuesOf(dataset, outcome));
  const facts = { outcome, kind, design: answers.design, words: !isNumeric(outcome) };
  if (answers.design === 'groups') {
    const group = columnOf(dataset, answers.group);
    if (!group) return facts;
    const used = dataset.rows.filter((row) => !isBlank(row[group.name]) && !isBlank(row[outcome.name]));
    const table = crossTable(outcome, group, dataset.rows);
    Object.assign(facts, { group, groups: table.columns, groupCount: table.columns.length, levelCount: table.rows.length, total: table.n, ids: repeatedIds(dataset, used) });
    if (table.columns.length < 2) return { ...facts, problem: 'testWizardOneGroup' };
    if (kind === 'continuous' || kind === 'ordinal') {
      if (!facts.words) {
        facts.samples = table.columns.map((label) => sampleOf(rs, label, dataset.rows.filter((row) => !isBlank(row[group.name]) && String(row[group.name]) === label).map((row) => row[outcome.name])));
        facts.shape = describeShape(rs, facts.samples.map((sample) => sample.values));
      }
      if (table.columns.some((_, j) => table.counts.reduce((sum, row) => sum + row[j], 0) < 2)) return { ...facts, problem: 'testWizardTooFew' };
    }
    if (kind !== 'continuous') Object.assign(facts, { table, expected: expectedCounts(rs, table.counts) });
    if (table.rows.length < 2) return { ...facts, problem: 'testWizardOneValue' };
    return facts;
  }
  if (answers.design === 'repeated') {
    const columns = [outcome, ...(answers.repeated ?? []).map((id) => columnOf(dataset, id)).filter(Boolean)];
    if (columns.length < 2) return facts;
    const complete = dataset.rows.filter((row) => columns.every((column) => !isBlank(row[column.name])));
    Object.assign(facts, { columns, groupCount: columns.length, total: complete.length, incomplete: dataset.rows.length - complete.length, ids: repeatedIds(dataset, complete) });
    if (complete.length < 2) return { ...facts, problem: 'testWizardTooFewPairs' };
    if (!facts.words && kind !== 'binary' && kind !== 'nominal') {
      facts.samples = columns.map((column) => sampleOf(rs, column.label || column.name, complete.map((row) => row[column.name])));
      if (columns.length === 2) {
        // The test of two measurements looks at each person's difference, so that is what is shown and asked about.
        const [first, second] = columns;
        facts.differences = sampleOf(rs, `${first.label || first.name} − ${second.label || second.name}`, complete.map((row) => Number(row[first.name]) - Number(row[second.name])));
        facts.differences.cell.missing = facts.incomplete;
        facts.shape = describeShape(rs, [facts.differences.values]);
        if (constant(facts.differences.values)) return { ...facts, problem: 'testWizardSameDifferences' };
      }
    } else {
      facts.levels = orderedLevels(outcome, columns.flatMap((column) => complete.map((row) => row[column.name])));
      if (columns.length === 2) {
        facts.table = crossTable(outcome, columns[1], complete, { square: true });
        facts.changed = facts.table.counts.reduce((sum, row, i) => sum + row.reduce((all, count, j) => all + (i === j ? 0 : count), 0), 0);
        if (!facts.changed) return { ...facts, problem: 'testWizardNoChange' };
      }
    }
  }
  return facts;
}

/** 'mean' | 'median', or null while the question about the values is open. Ordinal values are compared by their order. */
export function centreOf(answers, facts) {
  if (facts.kind === 'ordinal') return 'median';
  if (facts.kind !== 'continuous') return null;
  return answers.belief === 'unsure' ? recommendSummary(facts.shape).summary : choiceFor(answers);
}

const ranks = (facts) => facts.kind === 'continuous' || facts.kind === 'ordinal';
const asksNature = (facts) => facts.kind === 'continuous' && !(facts.design === 'repeated' && facts.groupCount > 2);
/** Whether an order of the groups changes the test: not for means, nor for categories without an order. */
function asksOrder(answers, facts) {
  if (facts.design !== 'groups' || !(facts.groupCount >= 3)) return false;
  return facts.kind === 'binary' || (ranks(facts) && centreOf(answers, facts) === 'median');
}
/** Whether all pairs can be compared afterwards: means, and ranks without an order of the groups. */
function asksPairs(answers, facts) {
  return facts.design === 'groups' && facts.groupCount >= 3 && ranks(facts) && (centreOf(answers, facts) === 'mean' || answers.ordered === false);
}

/** The cards to show, in order: up to the first open question, or to 'result' or 'stop'. */
export function wizardCards(answers, facts) {
  const cards = ['outcome'];
  if (!facts.kind) return cards;
  cards.push('design');
  const compared = answers.design === 'groups' ? facts.group : answers.design === 'repeated' ? facts.columns : null;
  if (!compared) return cards;
  if (facts.problem) return [...cards, 'stop'];
  cards.push('unit');
  if (!answers.unit) return cards;
  if (answers.unit === 'many') return [...cards, 'stop'];
  if (asksNature(facts)) {
    cards.push('nature');
    if (!centreOf(answers, facts)) return cards;
  }
  if (asksOrder(answers, facts)) {
    cards.push('order');
    // The order of groups in words is confirmed before a trend is tested along it.
    if (answers.ordered === undefined || (answers.ordered && !isNumeric(facts.group) && !answers['levels.' + facts.group.id])) return cards;
  }
  if (asksPairs(answers, facts)) {
    cards.push('pairs');
    if (!answers.pairs || (answers.pairs === 'control' && !answers.control)) return cards;
  }
  return [...cards, unsupported(facts) ? 'stop' : 'result'];
}

/** Why no test here fits (an i18n key), or null. */
export function unsupported(facts) {
  if (facts.design !== 'repeated' || facts.groupCount < 3) return null;
  if (facts.kind === 'nominal') return 'testWizardStopNominal';
  if (facts.kind === 'ordinal' && facts.words) return 'testWizardStopWords';
  // rStats.js cochranQTest takes 0 and 1 only.
  if (facts.kind === 'binary' && (facts.words || facts.levels.some((level) => !['0', '1'].includes(level)))) return 'testWizardStopZeroOne';
  return null;
}
/** The text of a 'stop' card (an i18n key). */
export const stopReason = (answers, facts) => facts.problem ?? (answers.unit === 'many' ? 'testWizardStopMany' : unsupported(facts));

/** The case in the terms of the Table 1 rules. */
function context(answers, facts) {
  const base = { groupCount: facts.groupCount, groupOrdered: answers.ordered === true, levelCount: facts.levelCount ?? 0, expected: facts.expected ?? null, total: facts.total };
  return ranks(facts) ? { ...base, type: 'continuous', summary: centreOf(answers, facts), ordered: false } : { ...base, type: 'categorical', ordered: false };
}

/**
 * The recommendation: { test, reason, options: { sound[], discouraged[] }, against(test) } (reason and against: i18n
 * keys). Call it only when the cards end with 'result'.
 */
export function recommendation(answers, facts) {
  if (facts.design === 'repeated') return repeatedRecommendation(answers, facts);
  const about = context(answers, facts);
  if (answers.pairs === 'control') return controlRecommendation(answers, facts, about);
  const listed = testOptions(about);
  // A linear trend, and the correlation of two orders, are other questions than "do the groups differ".
  const sound = listed.sound.filter((test) => !['linear-trend', 'spearman', 'kendall'].includes(test));
  const against = (test) => discouragedReason(test, about);
  if (ranks(facts) && answers.ordered) {
    // Ordered words have no numbers for Jonckheere's test: the table of two orders is tested, as Table 1 recommends.
    const test = facts.words ? 'linear-by-linear' : 'jonckheere';
    return { test, reason: 'testWizardReasonOrdered', against, options: { sound: [test, ...(facts.words ? ['kruskal-wallis'] : sound.filter((item) => item !== test && !(facts.kind === 'ordinal' && item.startsWith('welch'))))], discouraged: facts.kind === 'ordinal' ? [] : listed.discouraged } };
  }
  const { test, reason } = recommendTest(about);
  if (test === 'brunner-munzel' && separated(facts)) return { test: 'mann-whitney', reason: 'testWizardReasonSeparated', against: (name) => (name === 'mann-whitney' ? null : against(name)), options: { sound: ['mann-whitney', ...(facts.kind === 'ordinal' ? [] : ['welch-t'])], discouraged: facts.kind === 'ordinal' ? [] : listed.discouraged.filter((name) => name !== 'mann-whitney') } };
  if (facts.kind === 'ordinal') {
    // Values that only have an order have no mean: the tests of means are not offered.
    const means = ['welch-t', 'welch-anova', 'student-t', 'anova', 'jonckheere'];
    return { test, reason, against, options: { sound: sound.filter((item) => !means.includes(item)), discouraged: listed.discouraged.filter((item) => !means.includes(item)) } };
  }
  return { test, reason, against, options: { sound, discouraged: listed.discouraged } };
}

// Two groups without any overlap: the variance of the Brunner–Munzel statistic is then 0.
function separated(facts) {
  const ranges = facts.samples
    ? facts.samples.map(({ values }) => values.reduce(([low, high], value) => [Math.min(low, value), Math.max(high, value)], [Infinity, -Infinity]))
    : facts.table.columns.map((_, j) => { const rows = facts.table.counts.flatMap((row, i) => (row[j] ? [i] : [])); return [rows[0], rows.at(-1)]; });
  return ranges.length === 2 && (ranges[0][1] < ranges[1][0] || ranges[1][1] < ranges[0][0]);
}

// Each group against one control: the many-to-one test itself; the tests of all groups stay beside it.
function controlRecommendation(answers, facts, about) {
  const mean = centreOf(answers, facts) === 'mean';
  const sound = mean ? ['dunnett', 'welch-anova'] : ['dunn-control', 'steel', 'kruskal-wallis'];
  return { test: sound[0], reason: mean ? 'testWizardReasonDunnett' : 'testWizardReasonDunnControl', options: { sound, discouraged: [] }, against: (test) => (sound.includes(test) ? null : discouragedReason(test, about)) };
}

function repeatedRecommendation(answers, facts) {
  const against = () => null;
  const one = (test, reason, others = []) => ({ test, reason, against, options: { sound: [test, ...others], discouraged: [] } });
  const two = facts.groupCount === 2;
  if (facts.kind === 'binary') return two ? one('mcnemar', 'testWizardReasonMcnemar') : one('cochran-q', 'testWizardReasonCochranQ');
  if (facts.kind === 'nominal' || facts.words) return one('stuart-maxwell', facts.kind === 'ordinal' ? 'testWizardReasonStuartWords' : 'testWizardReasonStuart');
  if (!two) return one('friedman', facts.kind === 'continuous' ? 'testWizardReasonFriedmanMean' : 'testWizardReasonFriedman');
  if (centreOf(answers, facts) === 'mean') return one('paired-t', 'testWizardReasonPairedT', ['signed-rank']);
  return one('signed-rank', 'testWizardReasonSignedRank', facts.kind === 'continuous' ? ['paired-t'] : []);
}

// Names of columns that may hold the time until something happens.
const DURATION = /(^|[^a-z])(time|days?|weeks?|months?|duration|survival|follow.?up)([^a-z]|$)|日数|期間|時間|まで|月数|年数/i;
/** What the chosen test does not tell: i18n keys, the most important first. */
export function limitsOf(test, answers, facts) {
  const limits = {
    'brunner-munzel': ['testWizardLimitNotMedian'], 'mann-whitney': ['testWizardLimitNotMedian'], 'kruskal-wallis': ['testWizardLimitNotMedian'], jonckheere: ['testWizardLimitTrend'],
    'cochran-armitage': ['testWizardLimitTrend'], 'linear-by-linear': ['testWizardLimitTrend'], 'signed-rank': ['testWizardLimitSignedRank'],
    dunnett: ['testWizardLimitDunnett'], 'dunn-control': ['testWizardLimitNotMedian'], steel: ['testWizardLimitNotMedian'],
    friedman: ['testWizardLimitWhich', ...(facts.kind === 'continuous' ? ['testWizardLimitFriedmanMean'] : [])], 'cochran-q': ['testWizardLimitWhich'],
  }[test] ?? [];
  const omnibus = facts.groupCount >= 3 && facts.design === 'groups' && (['chisq', 'fisher'].includes(test) || (answers.pairs === 'overall' && ['welch-anova', 'anova', 'kruskal-wallis'].includes(test)));
  return [
    ...(test === 'brunner-munzel' && facts.samples && facts.shape.smallest < 10 ? ['tableOneWizardNoteSmallRank'] : []),
    ...(test === 'mcnemar' && facts.changed < 25 ? ['testWizardLimitFewChanged'] : []),
    ...limits,
    ...(omnibus ? ['testWizardLimitWhich'] : []),
    ...(facts.kind === 'continuous' && DURATION.test(facts.outcome.label || facts.outcome.name) ? ['testWizardLimitDuration'] : []),
    facts.design === 'groups' ? 'testWizardLimitConfounding' : 'testWizardLimitTime',
  ];
}

/** Whether a test follows the answer about the pairs of groups. */
export const comparesPairs = (test, answers) => ['all', 'control'].includes(answers.pairs) && ['welch-anova', 'anova', 'kruskal-wallis'].includes(test);

const twoSided = { ttestMu: 0, ttestAlternative: 'two.sided', ttestConfidence: 0.95 };
// Everything the form for groups asks before the test: nothing chosen earlier is left (services/group-choices.js).
const byRank = { compareBy: 'rank', groupsGoal: 'pairs', controlGroup: '' };
const rankDefaults = { nonparametricAlternative: 'two.sided', nonparametricMu: 0, nonparametricExact: 'auto', nonparametricCorrect: 'true', nonparametricConfLevel: 0.95 };

/**
 * The analysis that runs a test: { section, settings } (the names of the analysis options), or for a generated form
 * { section, key, example } (as the examples of the bindings, by column name).
 */
export function analysisFor(test, answers, facts) {
  const outcomeVariable = facts.outcome.id;
  const groups = { outcomeVariable, groupVariable: facts.group?.id };
  const byMean = { ...byRank, compareBy: meansOf([facts.outcome, ...facts.columns ?? []]), ttestConfidence: twoSided.ttestConfidence };
  const all = ['all', 'control'].includes(answers.pairs);
  const names = facts.columns?.map((column) => column.name) ?? [];
  const measurements = { repeatedVariables: facts.columns?.map((column) => column.id) ?? [] };
  const generated = (fn, key, example) => ({ section: 'rs:' + fn, key, example });
  switch (test) {
    case 'welch-t': case 'student-t':
      return { section: 'groups', settings: { ...byMean, ...groups, ...twoSided, method: test === 'welch-t' ? 'welch' : 'student' } };
    case 'paired-t':
      return { section: 'repeated', settings: { ...byMean, ...measurements, ...twoSided } };
    case 'welch-anova': case 'anova': {
      const equal = test === 'anova';
      return { section: 'groups', settings: { ...byMean, ...groups, groupsGoal: all ? 'pairs' : 'overall', anovaVarEqual: equal, anovaPostHoc: equal ? 'tukey' : 'games-howell' } };
    }
    case 'brunner-munzel': case 'mann-whitney':
      return { section: 'groups', settings: { ...byRank, ...groups, ...rankDefaults, nonparametricConfInt: test === 'mann-whitney', nonparametricTwoGroupTest: test === 'mann-whitney' ? 'wilcoxon' : test } };
    case 'kruskal-wallis':
      return { section: 'groups', settings: { ...byRank, ...groups, groupsGoal: all ? 'pairs' : 'overall', nonparametricPostHoc: 'dunn', nonparametricAdjust: 'auto' } };
    case 'dunnett': case 'dunn-control': case 'steel':
      return { section: 'groups', settings: { ...(test === 'dunnett' ? byMean : byRank), ...groups, groupsGoal: 'control', controlGroup: answers.control, controlTest: test === 'steel' ? 'steel' : 'dunn' } };
    case 'jonckheere': return { section: 'groups', settings: { ...byRank, ...groups, groupsGoal: 'trend' } };
    case 'signed-rank': return { section: 'repeated', settings: { ...byRank, ...measurements, ...twoSided } };
    case 'mcnemar': return generated('mcnemarTest', 'sig-01', { columns: { x: names[0], y: names[1] } });
    case 'cochran-q': return generated('cochranQTest', 'sig-01', { columns: { y: names } });
    case 'friedman': return { section: 'repeated', settings: { ...byRank, ...measurements, repeatedRankPostHoc: 'signed-rank', repeatedAdjust: 'holm' } };
    case 'stuart-maxwell':
      return { section: 'contingency', settings: { contingencyRowVariable: outcomeVariable, contingencyColumnVariable: facts.columns[1].id, contingencyTest: test, contingencyStrataVariable: '' } };
    default:
      return { section: 'contingency', settings: { contingencyRowVariable: outcomeVariable, contingencyColumnVariable: facts.group.id, contingencyTest: test, contingencyStrataVariable: '' } };
  }
}
// rStats.js level lists hold the values themselves, not their text.
const groupLevels = (facts) => (isNumeric(facts.group) ? facts.groups.map(Number) : facts.groups);
