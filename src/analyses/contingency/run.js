import { directAxes, directNames, directText } from '../../i18n/direct-entry.js';
import { accuracyTable, contingencyProblem, crossTable, isPairedTest, runContingency } from '../../services/contingency.js';
import { countsOf, tableProblem } from '../../services/count-table.js';
import { AnalysisInputError, variableChecks } from '../require-variables.js';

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
  const problem = tableProblem(typed);
  if (problem) throw new AnalysisInputError(directText(executionLocale)(`problem.${problem}`));
  const { kind } = typed;
  return { ...countsOf(typed, directNames(executionLocale, kind)), missing: 0, ...directAxes(executionLocale, typed), direct: true, kind, ...(kind === 'cross' ? { groups: typed.groups } : {}) };
}

export async function run(context) {
  const { api, getOption, t } = context;
  const test = getOption('contingencyTest');
  const direct = getOption('contingencySource') === 'direct';
  let table = direct ? tableTyped(context) : tableOfData(context, test);
  const problem = contingencyProblem(test, table);
  if (problem) throw new AnalysisInputError(t(problem));
  // A typed table of a diagnostic test has the positive result and the disease first.
  if (test === 'accuracy' && !direct) table = accuracyTable(table, getOption('contingencyPositive'), getOption('contingencyDisease'));
  if (!table) throw new AnalysisInputError(t('contingencyAccuracyLevels'));
  const result = runContingency(table, test, api);
  return {
    kind: 'contingency',
    values: result.values,
    contingency: { ...table, test: result.test, automatic: test === 'auto', expected: result.expected?.matrix ?? null, small: result.small, effects: result.effects },
  };
}
