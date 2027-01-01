import { optionText } from '../../i18n/options/index.js';
import { directAxes, directNames, directText } from '../../i18n/direct-entry.js';
import { accuracyTable, contingencyProblem, contingencySettings, crossTable, isPairedTest, runContingency } from '../../services/contingency.js';
import { countsOf, isOneProportion, tableNames, tableProblem } from '../../services/count-table.js';
import { summaryHint } from '../../services/summary-table.js';
import { AnalysisInputError, variableChecks } from '../require-variables.js';
import { runOneProportion } from './one-proportion.js';
import { StrataProblem, stratified, takesStrata } from './strata.js';

/** The table of two columns of the data: the outcome in the rows, the groups in the columns. */
function tableOfData({ executionDataset, executionLocale, getOption, t }, test) {
  const check = variableChecks({ executionDataset, getOption, t, executionLocale });
  const rowVariable = check.variable('contingencyRowVariable', 'contingencyRow');
  const columnVariable = check.variable('contingencyColumnVariable', 'contingencyColumn');
  const table = crossTable(rowVariable, columnVariable, executionDataset.rows, { square: isPairedTest(test) });
  return { ...table, rowName: rowVariable.label || rowVariable.name, columnName: columnVariable.label || columnVariable.name };
}

/** The table typed by hand (services/count-table.js), as it was typed. */
function tableTyped({ executionLocale, getOption }) {
  const typed = getOption('directTable');
  if (typed.kind === 'events') {
    const [D, names] = [directText(executionLocale), directNames(executionLocale, 'events')];
    const missing = summaryHint(typed, D, tableNames(typed, names).rows);
    if (missing) throw new AnalysisInputError(missing);
    return { ...countsOf(typed, names), missing: 0, rowName: D('axis.group'), columnName: D('axis.outcome'), direct: true, kind: 'events', groups: 'rows' };
  }
  const problem = tableProblem(typed);
  if (problem) throw new AnalysisInputError(directText(executionLocale)(`problem.${problem}`));
  const { kind } = typed;
  return { ...countsOf(typed, directNames(executionLocale, kind)), missing: 0, ...directAxes(executionLocale, typed), direct: true, kind, ...(kind === 'cross' ? { groups: typed.groups } : {}) };
}

/** The same association within the levels of a third column; null without one. */
function withinStrata({ api, executionDataset, executionLocale, getOption, t }, table, test) {
  if (!getOption('contingencyStrataVariable') || !takesStrata(test)) return null;
  // The same column as one of the two is said: without the strata the question is another one.
  const O = optionText(executionLocale);
  const check = variableChecks({ executionDataset, getOption, t: (key) => O(`label.${key}`) ?? t(key), executionLocale });
  const row = check.variable('contingencyRowVariable', 'contingencyRow');
  const column = check.variable('contingencyColumnVariable', 'contingencyColumn');
  const by = check.variable('contingencyStrataVariable', 'contingencyStrataVariable');
  const confLevel = Number(getOption('contingencyConfidence') ?? 0.95);
  try {
    return stratified({ row, column, by, rows: executionDataset.rows, table, confLevel: confLevel > 0 && confLevel < 1 ? confLevel : 0.95 }, api);
  } catch (error) { throw error instanceof StrataProblem ? new AnalysisInputError(optionText(executionLocale)('contingency.problem.strata')) : error; }
}

export async function run(context) {
  const { api, executionLocale, getOption, t } = context;
  const test = getOption('contingencyTest');
  const direct = getOption('contingencySource') === 'direct';
  let table = direct ? tableTyped(context) : tableOfData(context, test);
  if (direct && isOneProportion(getOption('directTable'))) return runOneProportion(table, context);
  const problem = contingencyProblem(test, table);
  if (problem) throw new AnalysisInputError(t(problem));
  // A typed table of a diagnostic test has the positive result and the disease first.
  if (test === 'accuracy' && !direct) table = accuracyTable(table, getOption('contingencyPositive'), getOption('contingencyDisease'));
  if (!table) throw new AnalysisInputError(t('contingencyAccuracyLevels'));
  const applies = contingencySettings(test, table);
  const confLevel = Number(getOption('contingencyConfidence') ?? 0.95);
  if (applies.confLevel && !(confLevel > 0 && confLevel < 1)) throw new AnalysisInputError(t('metaConfidenceInvalid'));
  const typedPrevalence = getOption('contingencyPrevalence') ?? '';
  const prevalence = typedPrevalence === '' ? undefined : Number(typedPrevalence);
  if (applies.prevalence && prevalence !== undefined && !(prevalence > 0 && prevalence < 1)) throw new AnalysisInputError(optionText(executionLocale)('contingency.problem.prevalence'));
  const strata = direct ? null : withinStrata(context, table, test);
  const result = runContingency(table, test, api, { alternative: getOption('contingencyAlternative'), confLevel, prevalence,
    methods: { odds: getOption('contingencyOddsMethod'), ratio: getOption('contingencyRatioMethod'), difference: getOption('contingencyDifferenceMethod') } });
  return {
    kind: 'contingency',
    values: result.values,
    contingency: { ...table, test: result.test, automatic: test === 'auto', expected: result.expected?.matrix ?? null, small: result.small, effects: result.effects, cramerV: result.cramerV, ...(result.changes ? { changes: result.changes } : {}), ...(strata ? { strata } : {}), ...(applies.prevalence && prevalence !== undefined ? { prevalence } : {}) },
  };
}
