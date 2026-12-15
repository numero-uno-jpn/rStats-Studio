import { formatPublicationBiasSummary } from './format.js';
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
  const metaOptions = { methodTau: getOption('metaTauMethod'), methodTauCi: getOption('metaTauCiMethod'), methodRandomCi: getOption('metaRandomCiMethod') };
  const overall = api.tests.metagen(paired.map((item) => item.effect), paired.map((item) => item.se), metaOptions);
  const biasTest = api.tests.metabias(overall, { method: getOption('metaBiasMethod') });
  let trimfill = null;
  if (getOption('metaBiasTrimfill')) {
    const maxiter = Number(getOption('metaBiasMaxiter'));
    if (!Number.isInteger(maxiter) || maxiter < 1) throw new Error(t('metaBiasMaxiterInvalid'));
    trimfill = api.tests.trimfill(overall, { ...metaOptions, maxiter, ...(getOption('metaBiasSide') === 'auto' ? {} : { side: getOption('metaBiasSide') }) });
  }
  result = { kind: 'publication-bias', values: biasTest, trimfill, method: getOption('metaBiasMethod'), exponentiate: getOption('metaBiasExponentiate'),
    formatted: formatPublicationBiasSummary(biasTest, trimfill, locale.value, getOption('metaBiasExponentiate'), getOption('metaBiasMethod')) };
  return result;
}
