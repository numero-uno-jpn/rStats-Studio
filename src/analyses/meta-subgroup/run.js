import { orderedLevels } from '../../services/data-definitions.js';
import { rowHasNumber } from '../shared.js';

export async function run({ api, executionDataset, getOption, locale, t }) {
  let result;
  const effect = executionDataset.variables.find((v) => v.id === getOption('metaEffectVariable'));
  const se = executionDataset.variables.find((v) => v.id === getOption('metaSeVariable'));
  const subgroup = executionDataset.variables.find((v) => v.id === getOption('metaSubgroupVariable'));
  if (!effect || !se || !subgroup || effect.id === se.id || effect.id === subgroup.id || se.id === subgroup.id || !['number', 'integer'].includes(effect.type) || !['number', 'integer'].includes(se.type) || !['nominal', 'ordinal'].includes(subgroup.role)) throw new Error(t('metaSubgroupVariablesRequired'));
  const paired = executionDataset.rows.map((row) => ({ row, effect: Number(row[effect.name]), se: Number(row[se.name]), group: row[subgroup.name] }))
    .filter((item) => rowHasNumber(item.row[effect.name]) && rowHasNumber(item.row[se.name]) && item.group !== null && item.group !== undefined && item.group !== '');
  if (paired.length < 2) throw new Error(t('metaNeedsTwoStudies'));
  if (paired.some((item) => item.se <= 0)) throw new Error(t('metaRegressionPositiveSe'));
  // The function takes the subgroups as the studies bring them: they are given in the order of the categories.
  const order = new Map(orderedLevels(subgroup, paired.map((item) => item.group)).map((level, index) => [level, index]));
  paired.sort((a, b) => order.get(String(a.group)) - order.get(String(b.group)));
  const groups = paired.map((item) => String(item.group));
  if (new Set(groups).size < 2) throw new Error(t('metaSubgroupNeedsTwoGroups'));
  const estimates = paired.map((item) => item.effect);
  const standardErrors = paired.map((item) => item.se);
  const confidence = Number(getOption('metaPooledConfidence') ?? 0.95);
  if (!(confidence > 0 && confidence < 1)) throw new Error(t('metaConfidenceInvalid'));
  const metaOptions = { methodTau: getOption('metaTauMethod'), methodTauCi: getOption('metaTauCiMethod'), methodRandomCi: getOption('metaRandomCiMethod'), levelMa: confidence };
  const overall = api.tests.metagen(estimates, standardErrors, metaOptions);
  const fit = api.tests.metaSubgroup(overall, groups, (indices) => api.tests.metagen(indices.map((i) => estimates[i]), indices.map((i) => standardErrors[i]), metaOptions), {
    ...metaOptions, tauCommon: getOption('metaSubgroupTauCommon'),
  });
  result = { kind: 'meta-subgroup', values: fit, subgroupName: subgroup.label || subgroup.name, exponentiate: getOption('metaSubgroupExponentiate') };
  return result;
}
