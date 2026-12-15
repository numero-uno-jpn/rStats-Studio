import { formatNetworkMetaSummary } from './format.js';
import { loadRStatsPlot } from '../../services/rstats.js';
import { rowHasNumber } from '../shared.js';

export async function run({ api, executionDataset, getOption, locale, t }) {
  let result;
  const effect = executionDataset.variables.find((v) => v.id === getOption('metaEffectVariable'));
  const se = executionDataset.variables.find((v) => v.id === getOption('metaSeVariable'));
  const treat1 = executionDataset.variables.find((v) => v.id === getOption('networkTreatment1Variable'));
  const treat2 = executionDataset.variables.find((v) => v.id === getOption('networkTreatment2Variable'));
  const study = executionDataset.variables.find((v) => v.id === getOption('metaStudyVariable'));
  if (!effect || !se || !treat1 || !treat2 || effect.id === se.id || treat1.id === treat2.id || !['number', 'integer'].includes(effect.type) || !['number', 'integer'].includes(se.type)) throw new Error(t('noNumeric'));
  const paired = executionDataset.rows.map((row, index) => ({ row, effect: Number(row[effect.name]), se: Number(row[se.name]), t1: row[treat1.name], t2: row[treat2.name], index }))
    .filter((item) => rowHasNumber(item.row[effect.name]) && rowHasNumber(item.row[se.name]));
  if (paired.length < 2) throw new Error(t('networkNeedsTwoContrasts'));
  if (paired.some((item) => item.se <= 0)) throw new Error(t('networkPositiveSe'));
  if (paired.some((item) => item.t1 === null || item.t1 === undefined || item.t1 === '' || item.t2 === null || item.t2 === undefined || item.t2 === '')) throw new Error(t('networkTreatmentMissing'));
  if (paired.some((item) => String(item.t1) === String(item.t2))) throw new Error(t('networkDifferentTreatments'));
  if (study && paired.some((item) => item.row[study.name] === null || item.row[study.name] === undefined || item.row[study.name] === '')) throw new Error(t('networkStudyMissing'));
  const treatmentNames = [...new Set(paired.flatMap((item) => [String(item.t1), String(item.t2)]))].sort();
  if (treatmentNames.length < 3) throw new Error(t('networkNeedsThreeTreatments'));
  if (!treatmentNames.includes(getOption('networkReferenceGroup'))) throw new Error(t('networkReferenceInvalid'));
  const labels = paired.map((item, i) => study && item.row[study.name] !== null && item.row[study.name] !== ''
    ? String(item.row[study.name]) : 'Study ' + (i + 1));
  const confidence = Number(getOption('networkConfidence'));
  if (!(confidence > 0 && confidence < 1)) throw new Error(t('metaConfidenceInvalid'));
  let fit;
  try {
    fit = api.tests.netmeta(
      paired.map((item) => item.effect),
      paired.map((item) => item.se),
      paired.map((item) => String(item.t1)),
      paired.map((item) => String(item.t2)),
      labels,
      { referenceGroup: getOption('networkReferenceGroup'), level: confidence, levelMa: confidence, levelPredict: confidence },
    );
  } catch (error) {
    if (/network is not connected/i.test(error.message || '')) throw new Error(t('networkDisconnected'));
    throw error;
  }
  const plotApi = await loadRStatsPlot();
  const graphData = plotApi.netgraphData({ trts: fit.trts, studlab: fit.studlab, treat1: fit.treat1, treat2: fit.treat2 });
  const ranking = api.tests.netrank(fit, { random: true, smallValues: getOption('networkSmallValues') });
  const split = api.tests.netsplit(fit);
  const league = api.tests.netleague(fit, { random: true, digits: 3 });
  result = { kind: 'network-meta', values: fit, graphData, ranking, split, league, smallValues: getOption('networkSmallValues'), exponentiate: getOption('networkExponentiate'), formatted: formatNetworkMetaSummary(fit, locale.value, getOption('networkExponentiate')) };
  return result;
}
