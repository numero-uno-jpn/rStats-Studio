import { optionText } from '../../i18n/options/index.js';
import { rowHasNumber } from '../shared.js';
import { variableChecks } from '../require-variables.js';

export async function run({ api, executionDataset, executionLocale, getOption, locale, t }) {
  let result;
  const check = variableChecks({ executionDataset, getOption, t, executionLocale });
  const effect = check.variable('metaEffectVariable', 'metaEffectVariable', { numeric: true });
  const se = check.variable('metaSeVariable', 'metaSeVariable', { numeric: true });
  const paired = executionDataset.rows.map((row) => ({ row, effect: Number(row[effect.name]), se: Number(row[se.name]) }))
    .filter((item) => rowHasNumber(item.row[effect.name]) && rowHasNumber(item.row[se.name]));
  if (paired.length < 3) throw new Error(t('metaBiasNeedsThreeStudies'));
  if (paired.some((item) => item.se <= 0)) throw new Error(t('metaRegressionPositiveSe'));
  const confidence = Number(getOption('metaPooledConfidence') ?? 0.95);
  if (!(confidence > 0 && confidence < 1)) throw new Error(t('metaConfidenceInvalid'));
  const metaOptions = { methodTau: getOption('metaTauMethod'), methodTauCi: getOption('metaTauCiMethod'), methodRandomCi: getOption('metaRandomCiMethod'), levelMa: confidence };
  const overall = api.tests.metagen(paired.map((item) => item.effect), paired.map((item) => item.se), metaOptions);
  const biasTest = api.tests.metabias(overall, { method: getOption('metaBiasMethod') });
  let trimfill = null;
  // The setting says where the studies are in excess; `side` of the calculation (since 1.49.2) is the side that is filled.
  const filled = { right: 'left', left: 'right' }[getOption('metaBiasSide')];
  if (getOption('metaBiasTrimfill')) {
    const maxiter = Number(getOption('metaBiasMaxiter'));
    if (!Number.isInteger(maxiter) || maxiter < 1) throw new Error(t('metaBiasMaxiterInvalid'));
    // The automatic side comes from how the effects change with the standard errors.
    if (!filled && paired.every((item) => item.se === paired[0].se)) throw new Error(optionText(locale.value)('meta.problem.side'));
    trimfill = api.tests.trimfill(overall, { ...metaOptions, maxiter, ...(filled ? { side: filled } : {}) });
  }
  result = { kind: 'publication-bias', values: biasTest, trimfill, ...(trimfill ? { filledSide: trimfill.side } : {}), method: getOption('metaBiasMethod'), exponentiate: getOption('metaBiasExponentiate') };
  return result;
}
