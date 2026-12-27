import { optionText } from '../../i18n/options/index.js';
import { loadRStatsArea, loadRStatsPlot } from '../../services/rstats.js';
import { orderedLevels } from '../../services/data-definitions.js';
import { AnalysisInputError, variableChecks } from '../require-variables.js';
import { allowsOverlap, DesignProblem, propensityDesign } from './design.js';
import { compareOutcome } from './outcome.js';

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
  const type = getOption('psOutcomeType');
  const confLevel = Number(getOption('psConfidence'));
  let outcome = null;
  if (type && type !== 'none') {
    if (!(confLevel > 0 && confLevel < 1)) fail('confidence');
    const key = { continuous: 'psOutcomeVariable', binary: 'psBinaryVariable', survival: 'psStatusVariable' }[type];
    outcome = {
      type, variable: check.variable(key, key, { numeric: type === 'continuous' }), event: getOption(type === 'survival' ? 'psStatusEvent' : 'psBinaryEvent'),
      time: type === 'survival' ? check.variable('psTimeVariable', 'psTimeVariable', { numeric: true }) : null,
    };
    // What is compared cannot be among what is made alike.
    const taken = [outcome.variable, outcome.time].filter(Boolean).find((variable) => variable.id === treatment.id || covariates.some(({ id }) => id === variable.id));
    if (taken) fail('outcomeTaken', { name: taken.label || taken.name });
  }
  try {
    const { balance, design, result } = await propensityDesign({
      rows: executionDataset.rows, treatment, levels: [levels.find((level) => level !== treated), treated], covariates, added: getOption('psTerms') ?? [], core: rs,
      settings: matching ? { method: 'match', estimand: getOption('psMatchEstimand'), ratio, caliper: Number(caliper) } : {
        method: 'weight', estimand: getOption('psWeightEstimand'), by: getOption('psWeightMethod'), link: getOption('psWeightLink'), stabilize: getOption('psStabilize'),
        trim: Number(getOption('psTrim')), trimLower: getOption('psTrimLower'),
      },
    });
    const compared = outcome && compareOutcome({
      rows: design.places.map((at) => executionDataset.rows[at]), design, outcome, confLevel, core: rs, ...(matching ? {} : { weightit: result, causal: await loadRStatsArea('causal') }), multivariate: await loadRStatsArea('multivariate'),
      plot: outcome.type === 'survival' ? await loadRStatsPlot() : null,
    });
    return { kind: 'propensity', values: balance, adjusted: result, design, ...(compared ? { outcome: compared.outcome, outcomeFits: compared.fits } : {}), ...(design.drawn ? { dataNotes: [{ key: 'matchDrawn', values: { count: design.drawn } }] } : {}) };
  } catch (error) {
    if (error instanceof DesignProblem) fail(error.key, error.values);
    throw error;
  }
}
