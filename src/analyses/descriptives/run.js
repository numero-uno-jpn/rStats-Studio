import { runGrubbsOutlierTest, runNormalitySuite, summarize } from '../../services/rstats.js';

export async function run({ api, executionDataset, getOption, rs, t }) {
  let result;
  const variable = executionDataset.variables.find((v) => v.id === getOption('analysisVariable'));
  if (!variable || !['number', 'integer'].includes(variable.type)) throw new Error(t('noNumeric'));
  const rawValues = executionDataset.rows.map((row) => row[variable.name]);
  result = { kind: 'descriptives', values: summarize(rawValues, rs), normality: runNormalitySuite(rawValues, api.tests), outlierTest: runGrubbsOutlierTest(rawValues, api.tests, rs) };
  return result;
}
