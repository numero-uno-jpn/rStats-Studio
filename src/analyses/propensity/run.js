import { optionText } from '../../i18n/options/index.js';
import { orderedLevels } from '../../services/data-definitions.js';
import { AnalysisInputError, variableChecks } from '../require-variables.js';
import { allowsOverlap, DesignProblem, propensityDesign } from './design.js';

export async function run({ executionDataset, executionLocale, getOption, rs, t }) {
  const O = optionText(executionLocale);
  const check = variableChecks({ executionDataset, getOption, t: (key) => O(`label.${key}`) ?? t(key), executionLocale });
  const fail = (key, values) => { throw new AnalysisInputError(O(`ps.problem.${key}`, values)); };
  const treatment = check.variable('psTreatmentVariable', 'psTreatmentVariable');
  const covariates = getOption('psCovariates').map((id) => executionDataset.variables.find((variable) => variable.id === id)).filter((variable) => variable && variable.id !== treatment.id);
  if (!covariates.length) fail('covariates');
  const levels = orderedLevels(treatment, executionDataset.rows.map((row) => row[treatment.name])).map(String);
  check.groups(treatment, 'psTreatmentVariable', levels, 'exactlyTwo');
  const treated = String(getOption('psTreatedValue'));
  if (!levels.includes(treated)) fail('treated');

  const matching = getOption('psMethod') === 'match';
  const [ratio, caliper] = [Number(getOption('psMatchRatio')), getOption('psCaliper')];
  if (matching && !(Number.isInteger(ratio) && ratio >= 1)) fail('ratio');
  if (matching && caliper !== '' && !(Number(caliper) > 0)) fail('caliper');
  if (!matching && getOption('psWeightEstimand') === 'ATO' && !allowsOverlap(getOption('psWeightMethod'))) fail('overlap');
  try {
    const { balance, design, result } = await propensityDesign({
      rows: executionDataset.rows, treatment, levels: [levels.find((level) => level !== treated), treated], covariates, core: rs,
      settings: matching ? { method: 'match', estimand: getOption('psMatchEstimand'), ratio, caliper: Number(caliper) } : {
        method: 'weight', estimand: getOption('psWeightEstimand'), by: getOption('psWeightMethod'), link: getOption('psWeightLink'), stabilize: getOption('psStabilize'),
        trim: Number(getOption('psTrim')), trimLower: getOption('psTrimLower'),
      },
    });
    return { kind: 'propensity', values: balance, adjusted: result, design, ...(design.drawn ? { dataNotes: [{ key: 'matchDrawn', values: { count: design.drawn } }] } : {}) };
  } catch (error) {
    if (error instanceof DesignProblem) fail(error.key, error.values);
    throw error;
  }
}
