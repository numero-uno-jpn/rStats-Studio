import { accuracyTable, contingencyProblem, crossTable, runContingency } from '../../services/contingency.js';
import { AnalysisInputError, variableChecks } from '../require-variables.js';

export async function run({ api, executionDataset, executionLocale, getOption, t }) {
  const check = variableChecks({ executionDataset, getOption, t, executionLocale });
  const rowVariable = check.variable('contingencyRowVariable', 'contingencyRow');
  const columnVariable = check.variable('contingencyColumnVariable', 'contingencyColumn');
  const test = getOption('contingencyTest');
  let table = crossTable(rowVariable, columnVariable, executionDataset.rows, { square: test === 'stuart-maxwell' });
  const problem = contingencyProblem(test, table);
  if (problem) throw new AnalysisInputError(t(problem));
  if (test === 'accuracy') table = accuracyTable(table, getOption('contingencyPositive'), getOption('contingencyDisease'));
  if (!table) throw new AnalysisInputError(t('contingencyAccuracyLevels'));
  const result = runContingency(table, test, api);
  return {
    kind: 'contingency',
    values: result.values,
    contingency: {
      ...table, test: result.test, automatic: test === 'auto',
      rowName: rowVariable.label || rowVariable.name, columnName: columnVariable.label || columnVariable.name,
      expected: result.expected?.matrix ?? null, small: result.small,
    },
  };
}
