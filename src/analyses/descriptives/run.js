import { runGrubbsOutlierTest, runNormalitySuite, summarize } from '../../services/rstats.js';
import { AnalysisInputError, variableChecks } from '../require-variables.js';

/** The confidence interval of the mean; null without one (a single value, or values that are the same but for rounding). */
function meanInterval(raw, tests, confLevel) {
  const values = raw.filter((value) => value !== null && value !== undefined && value !== '').map(Number).filter(Number.isFinite);
  if (new Set(values).size < 2) return null;
  try {
    const { estimate, confInt, parameter } = tests.tTest(values, { confLevel });
    return { n: values.length, mean: [estimate].flat()[0], confInt, df: [parameter].flat()[0], confLevel };
  } catch { return null; }
}

export async function run({ api, executionDataset, executionLocale, getOption, rs, t }) {
  let result;
  const variable = variableChecks({ executionDataset, getOption, t, executionLocale }).variable('analysisVariable', 'variable', { numeric: true });
  const confLevel = Number(getOption('descriptivesConfidence') ?? 0.95);
  if (!(confLevel > 0 && confLevel < 1)) throw new AnalysisInputError(t('metaConfidenceInvalid'));
  const rawValues = executionDataset.rows.map((row) => row[variable.name]);
  result = { kind: 'descriptives', values: summarize(rawValues, rs), normality: runNormalitySuite(rawValues, api.tests), outlierTest: runGrubbsOutlierTest(rawValues, api.tests, rs) };
  result.meanInterval = meanInterval(rawValues, api.tests, confLevel);
  return result;
}
