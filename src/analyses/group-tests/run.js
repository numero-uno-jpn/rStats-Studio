// The three analyses of groups (docs/UI_SPECIFICATION.ja.md §86): separate groups, the same subjects measured twice or more, and
// one group. The settings lead to one test (services/group-choices.js). The tests of two groups and those of three or more
// without an order are the ones of ttests/ and group-comparison/; what is added is in services/group-tests.js.
import { againstControl, againstMeasurement, completeRows, dunnettIntervals, jonckheere, linearTrend, repeatedAnova, repeatedPairs, repeatedTrend, withPairIntervals } from '../../services/group-tests.js';
import { groupChoices, pairMethod } from '../../services/group-choices.js';
import { isOrderedWords, orderCodes, orderedLevels } from '../../services/data-definitions.js';
import { loadRStatsArea } from '../../services/rstats.js';
import { signedResults } from '../../services/signed-tests.js';
import { run as groupComparisonRun } from '../group-comparison/run.js';
import { optionText } from '../../i18n/options/index.js';
import { AnalysisInputError, fillMessage, inputErrorCopy, variableChecks } from '../require-variables.js';
import { run as ttestsRun } from '../ttests/run.js';

const isBlank = (value) => value === null || value === undefined || value === '';
/** The same run with some settings given: a form of its own reads fewer of them. */
const withSettings = (context, settings) => ({ ...context, getOption: (name) => (Object.hasOwn(settings, name) ? settings[name] : context.getOption(name)) });

const describe = (values, rs) => {
  const [q1, q3] = rs.quantile(values, [0.25, 0.75]);
  return { n: values.length, mean: rs.mean(values), sd: values.length > 1 ? rs.sd(values) : null, median: rs.median(values), q1, q3 };
};

/** The ranks of an ordered scale in words are its places, 1, 2, 3, …, which must be the same in every column. */
function codesOf(columns, { executionDataset: { rows }, executionLocale }) {
  if (!columns.some(isOrderedWords)) return { values: columns.map(({ name }) => rows.map((row) => row[name])) };
  const scale = [...new Set(columns.flatMap((column) => (column.levels ?? []).map(String)))];
  const same = columns.every((column) => isOrderedWords(column) && column.levels?.length && JSON.stringify(column.levels.map(String)) === JSON.stringify(columns[0].levels.map(String)));
  if (columns.length > 1 && !same) throw new AnalysisInputError(optionText(executionLocale)('repeated.problem.scales'));
  const observed = orderedLevels({ levels: scale }, columns.flatMap(({ name }) => rows.map((row) => row[name])));
  const place = { ...columns[0], levels: observed };
  // Coded together: a category that one column lacks keeps its place in it.
  const all = orderCodes(place, columns.flatMap(({ name }) => rows.map((row) => row[name])));
  return { values: columns.map((_, i) => all.slice(i * rows.length, (i + 1) * rows.length)), outcomeLevels: observed };
}

/** The group to compare with has to be chosen: comparing all pairs in its place would answer another question. */
function controlChosen({ controlOpen }, wanted, { executionLocale }) {
  if (!controlOpen) return;
  const O = optionText(executionLocale);
  throw new AnalysisInputError(wanted ? fillMessage(O('groups.problem.controlGone'), { group: wanted }) : O('groups.problem.control'));
}

/** Differences, or distances from one value, by their ranks and signs. */
function signedRun({ first, second, names, outcomeLevels }, { api, executionLocale, getOption, rs }) {
  const { rows, left } = completeRows(second ? [first, second] : [first]);
  if (!rows.length) throw new AnalysisInputError(optionText(executionLocale)('signed.problem.none'));
  const [mu, alternative] = [Number(getOption('ttestMu')), getOption('ttestAlternative')];
  const { engine, ...signed } = signedResults({ first: rows.map((row) => row[0]), second: second ? rows.map((row) => row[1]) : null, mu, alternative }, api.tests);
  return { kind: 'signed', values: engine[0] ?? {}, parts: engine, signed, info: { names, left, mu, outcomeLevels, paired: Boolean(second), summary: names.map((_, j) => describe(rows.map((row) => row[j]), rs)) } };
}

export async function runGroups(context) {
  const { api, executionDataset, executionOptions, getOption } = context;
  const choices = groupChoices('groups', executionOptions, executionDataset);
  const { by, control, count, equal, goal, levels, ordered, test, columns: [outcome], grouping } = choices;
  if (count === 2 && by === 'mean') return { ...await ttestsRun(withSettings(context, { ttestMode: 'independent' })), test };
  if (count > 2) controlChosen(choices, getOption('controlGroup'), context);
  const methods = Object.fromEntries(['anovaPostHoc', 'nonparametricPostHoc'].map((name) => [name, goal && goal !== 'pairs' ? 'none' : pairMethod(name, getOption(name))]));
  const base = await groupComparisonRun({ ...withSettings(context, { anovaVarEqual: equal, ...methods }), executionSection: by === 'mean' ? 'anova' : 'nonparametric' });
  if (!ordered && !control) return { ...base, test };
  const values = isOrderedWords(outcome) ? orderCodes(outcome, executionDataset.rows.map((row) => row[outcome.name])) : executionDataset.rows.map((row) => row[outcome.name]);
  const samples = levels.map((level) => values.filter((value, i) => !isBlank(value) && String(executionDataset.rows[i][grouping.name]) === level).map(Number));
  if (control) {
    const method = by === 'mean' ? 'dunnett' : getOption('controlTest');
    const { engine, ...compared } = againstControl(samples, levels, control, method, api.tests);
    const intervals = method === 'dunnett' && getOption('controlIntervals') ? dunnettIntervals(samples, levels, control, base.confLevel, api.tests, await loadRStatsArea('emmeans')) : null;
    const pairs = intervals ? compared.pairs.map((pair) => ({ ...pair, confInt: intervals.get(pair.group2) })) : compared.pairs;
    return { ...base, test, control: { group: control, method, ...compared, pairs, ...(intervals ? { confLevel: base.confLevel } : {}) }, parts: [base.values, engine] };
  }
  const { engine, ...trend } = by === 'mean' ? linearTrend(samples, { confLevel: base.confLevel }, api.tests) : jonckheere(samples, levels, api.tests);
  return { ...base, test, trend: { ...trend, levels }, parts: [engine, base.values] };
}

export async function runOneSample(context) {
  const { executionDataset, executionOptions } = context;
  const { by, columns, test } = groupChoices('one-sample', executionOptions, executionDataset);
  if (by === 'mean') return { ...await ttestsRun(withSettings(context, { ttestMode: 'oneSample' })), test };
  const check = variableChecks(context);
  // A value to compare with is a number: grades in words have none.
  const outcome = check.variable('outcomeVariable', 'dependent', { numeric: true });
  return { ...signedRun({ first: codesOf(columns, context).values[0], names: [outcome.label || outcome.name] }, context), test };
}

export async function runRepeated(context) {
  const { api, executionDataset, executionLocale, executionOptions, getOption, rs, t } = context;
  const choices = groupChoices('repeated', executionOptions, executionDataset);
  const { by, columns, control, count, goal, levels: names, ordered, test } = choices;
  const O = optionText(executionLocale);
  if (count < 2) throw new AnalysisInputError(O('repeated.problem.few'));
  const words = columns.some(isOrderedWords);
  const other = columns.find((column) => !['number', 'integer'].includes(column.type));
  if (other && !words) throw new AnalysisInputError(fillMessage(inputErrorCopy(executionLocale).notNumeric, { field: t('repeatedVariables'), column: other.label || other.name }));
  if (count === 2 && by === 'mean') return { ...await ttestsRun(withSettings(context, { ttestMode: 'paired', outcomeVariable: columns[0].id, pairedVariable: columns[1].id })), test };
  controlChosen(choices, '', context);
  const { values, outcomeLevels } = codesOf(columns, context);
  if (count === 2) return { ...signedRun({ first: values[0], second: values[1], names, outcomeLevels }, context), test };

  const { rows, left } = completeRows(values);
  if (rows.length < 2) throw new AnalysisInputError(O('repeated.problem.subjects'));
  // Two columns of the same name would be one measurement.
  const own = names.map((name, i) => (names.indexOf(name) === i ? name : `${name} (${i + 1})`));
  const info = { names: own, n: rows.length, left, missing: values.map((column) => column.filter((value) => isBlank(value) || !Number.isFinite(Number(value))).length), outcomeLevels, summary: own.map((_, j) => describe(rows.map((row) => row[j]), rs)) };
  const adjust = { pAdjustMethod: getOption('repeatedAdjust') };
  const pairsSetting = by === 'mean' ? 'repeatedMeanPostHoc' : 'repeatedRankPostHoc';
  const reference = columns.findIndex(({ id }) => id === control);
  const method = goal === 'control' ? (by === 'mean' ? 't' : 'signed-rank') : pairMethod(pairsSetting, getOption(pairsSetting));
  const { engine: compared, ...pairs } = goal === 'pairs' ? repeatedPairs(rows, own, method, api.tests, adjust) : goal === 'control' ? againstMeasurement(rows, own, reference, method, api.tests, adjust) : {};
  const comparisons = pairs.pairs ? { method, ...pairs, ...(goal === 'control' ? { reference: own[reference] } : {}) } : null;
  if (by === 'mean') {
    const confLevel = Number(getOption('ttestConfidence') ?? 0.95);
    if (!(confLevel > 0 && confLevel < 1)) throw new AnalysisInputError(t('metaConfidenceInvalid'));
    if (comparisons && getOption('repeatedIntervals')) Object.assign(comparisons, { confLevel, pairs: withPairIntervals(comparisons.pairs, rows, own, { confLevel, ...adjust }, api.tests) });
    const { fit, ...anova } = repeatedAnova(rows, own, api.tests);
    const { engine, ...trend } = ordered ? repeatedTrend(rows, { confLevel }, api.tests) : {};
    return { kind: 'repeated', test, confLevel, values: fit, info, anova, trend: ordered ? trend : null, comparisons, parts: [engine, fit, compared].flat().filter(Boolean) };
  }
  const friedman = api.tests.friedmanTest(rows);
  const page = ordered ? api.tests.pageTest(rows) : null;
  return { kind: 'repeated', test, values: friedman, info, friedman: { statistic: friedman.statistic, df: [friedman.parameter].flat()[0], pValue: friedman.pValue, w: friedman.statistic / (rows.length * (count - 1)) },
    trend: page ? { statistic: page.statistic, pValue: page.pValue } : null, comparisons, parts: [page, friedman, compared].flat().filter(Boolean) };
}

/** The outputs of the engine, one below the other. */
export function format(result, code, { api, options }) {
  return (result.parts ?? [result.values]).map((part) => api.formatResult(part, code, options)).join('\n\n');
}
