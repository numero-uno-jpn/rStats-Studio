import { formatMetaInfluenceSummary } from './format.js';
import { loadRStatsPlot } from '../../services/rstats.js';
import { rowHasNumber } from '../shared.js';
import { variableChecks } from '../require-variables.js';

export async function run({ api, executionDataset, executionLocale, getOption, locale, t }) {
  let result;
  const check = variableChecks({ executionDataset, getOption, t, executionLocale });
  const effect = check.variable('metaEffectVariable', 'metaEffectVariable', { numeric: true });
  const se = check.variable('metaSeVariable', 'metaSeVariable', { numeric: true });
  const study = executionDataset.variables.find((v) => v.id === getOption('metaStudyVariable'));
  const paired = executionDataset.rows.map((row) => ({ row, effect: Number(row[effect.name]), se: Number(row[se.name]) }))
    .filter((item) => rowHasNumber(item.row[effect.name]) && rowHasNumber(item.row[se.name]));
  if (paired.length < 3) throw new Error(t('metaInfluenceNeedsThreeStudies'));
  if (paired.some((item) => item.se <= 0)) throw new Error(t('metaRegressionPositiveSe'));
  const yi = paired.map((item) => item.effect);
  const seValues = paired.map((item) => item.se);
  const metaOptions = { methodTau: getOption('metaTauMethod'), methodTauCi: getOption('metaTauCiMethod'), methodRandomCi: getOption('metaRandomCiMethod') };
  const overall = api.tests.metagen(yi, seValues, metaOptions);
  const influence = api.tests.metainf(overall, { pooled: getOption('metaInfluencePooled') });
  const plotApi = await loadRStatsPlot();
  // metagen returns MetaResult; baujatPlotData accepts RmaResult. The FE rma fit uses the same yi/vi inputs.
  const baujatFit = api.tests.rma(yi, seValues.map((value) => value * value), { method: 'FE', test: 'z' });
  const baujatPlotData = plotApi.baujatPlotData(baujatFit);
  const baujat = {
    x: baujatPlotData.layers.studies.map((point) => point.x),
    y: baujatPlotData.layers.studies.map((point) => point.y),
  };
  const studyLabels = paired.map((item, i) => study && item.row[study.name] !== null && item.row[study.name] !== '' ? String(item.row[study.name]) : 'Study ' + (i + 1));
  result = { kind: 'meta-influence', values: overall, influence, baujat, baujatPlotData, studyLabels, pooled: getOption('metaInfluencePooled'), exponentiate: getOption('metaInfluenceExponentiate'),
    formatted: formatMetaInfluenceSummary(overall, influence, baujat, studyLabels, locale.value, getOption('metaInfluencePooled'), getOption('metaInfluenceExponentiate')) };
  return result;
}
