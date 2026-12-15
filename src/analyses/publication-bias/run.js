import { formatPublicationBiasSummary } from './format.js';
import { rowHasNumber } from '../shared.js';

export async function run({ api, executionDataset, getOption, locale, t }) {
  let result;
  const effect = executionDataset.variables.find((v) => v.id === getOption('metaEffectVariable'));
  const se = executionDataset.variables.find((v) => v.id === getOption('metaSeVariable'));
  if (!effect || !se || effect.id === se.id || !['number', 'integer'].includes(effect.type) || !['number', 'integer'].includes(se.type)) throw new Error(t('noNumeric'));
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
