import { formatMetaRegressionSummary } from './format.js';
import { rowHasNumber } from '../shared.js';

export async function run({ api, executionDataset, getOption, locale, t }) {
  let result;
  const effect = executionDataset.variables.find((v) => v.id === getOption('metaEffectVariable'));
  const se = executionDataset.variables.find((v) => v.id === getOption('metaSeVariable'));
  const moderator = executionDataset.variables.find((v) => v.id === getOption('metaModeratorVariable'));
  if (!effect || !se || !moderator || effect.id === se.id || effect.id === moderator.id || se.id === moderator.id || !['number', 'integer'].includes(effect.type) || !['number', 'integer'].includes(se.type) || !['number', 'integer'].includes(moderator.type)) throw new Error(t('metaRegressionNumericRequired'));
  const paired = executionDataset.rows.map((row) => ({ row, effect: Number(row[effect.name]), se: Number(row[se.name]), moderator: Number(row[moderator.name]) }))
    .filter((item) => rowHasNumber(item.row[effect.name]) && rowHasNumber(item.row[se.name]) && rowHasNumber(item.row[moderator.name]));
  if (paired.length < 3) throw new Error(t('metaRegressionNeedsThreeStudies'));
  if (paired.some((item) => item.se <= 0)) throw new Error(t('metaRegressionPositiveSe'));
  if (new Set(paired.map((item) => item.moderator)).size < 2) throw new Error(t('metaRegressionModeratorVaries'));
  const baseFit = api.tests.metagen(paired.map((item) => item.effect), paired.map((item) => item.se), {
    methodTau: getOption('metaTauMethod'), methodTauCi: getOption('metaTauCiMethod'), methodRandomCi: getOption('metaRandomCiMethod'),
  });
  const fit = api.tests.metareg(baseFit, paired.map((item) => [item.moderator]));
  result = { kind: 'meta-regression', values: fit, moderatorName: moderator.label || moderator.name, exponentiate: getOption('metaRegExponentiate'), omitted: executionDataset.rows.length - paired.length,
    formatted: formatMetaRegressionSummary(fit, locale.value, getOption('metaRegExponentiate'), moderator.label || moderator.name) };
  return result;
}
