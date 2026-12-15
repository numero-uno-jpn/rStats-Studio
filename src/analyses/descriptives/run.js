import { runGrubbsOutlierTest, runNormalitySuite, summarize } from '../../services/rstats.js';
import { variableChecks } from '../require-variables.js';

export async function run({ api, executionDataset, executionLocale, getOption, rs, t }) {
  let result;
  const variable = variableChecks({ executionDataset, getOption, t, executionLocale }).variable('analysisVariable', 'variable', { numeric: true });
  const rawValues = executionDataset.rows.map((row) => row[variable.name]);
  result = { kind: 'descriptives', values: summarize(rawValues, rs), normality: runNormalitySuite(rawValues, api.tests), outlierTest: runGrubbsOutlierTest(rawValues, api.tests, rs) };
  return result;
}
