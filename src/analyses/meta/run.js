import { formatMetaSummary } from './format.js';
import { loadRStatsPlot } from '../../services/rstats.js';
import { rowHasNumber } from '../shared.js';

export async function run({ api, executionDataset, executionLocale, getOption, locale, t }) {
  let result;
  if (getOption('metaInputMode') === 'binary') {
    const method = String(getOption('metaBinaryMethod') || 'MH');
    const measure = method === 'Peto' ? 'PETO' : String(getOption('metaBinaryMeasure') || 'OR');
    const personTime = method === 'MH' && ['IRR', 'IRD'].includes(measure);
    const useGroupSizes = method === 'MH' && !personTime && Boolean(getOption('metaBinaryUseGroupSizes'));
    const variableIds = personTime
      ? [getOption('metaBinaryX1Variable'), getOption('metaBinaryT1Variable'), getOption('metaBinaryX2Variable'), getOption('metaBinaryT2Variable')]
      : useGroupSizes
        ? [getOption('metaBinaryAiVariable'), getOption('metaBinaryCiVariable'), getOption('metaBinaryN1Variable'), getOption('metaBinaryN2Variable')]
        : [getOption('metaBinaryAiVariable'), getOption('metaBinaryBiVariable'), getOption('metaBinaryCiVariable'), getOption('metaBinaryDiVariable')];
    const variables = variableIds.map((id) => executionDataset.variables.find((variable) => variable.id === id));
    if (variables.some((variable) => !variable || !['number', 'integer'].includes(variable.type))) throw new Error(t('metaBinaryVariablesRequired'));
    const study = executionDataset.variables.find((variable) => variable.id === getOption('metaStudyVariable'));
    const paired = executionDataset.rows.map((row) => ({ row })).filter((item) => variables.every((variable) => rowHasNumber(item.row[variable.name])));
    if (paired.length < 2) throw new Error(t('metaNeedsTwoStudies'));
    const arrays = variables.map((variable) => paired.map((item) => Number(item.row[variable.name])));
    const labels = paired.map((item, index) => study && item.row[study.name] !== null && item.row[study.name] !== '' ? String(item.row[study.name]) : 'Study ' + (index + 1));
    const level = Number(getOption('metaBinaryLevel')), add = Number(getOption('metaBinaryAdd'));
    if (!(level > 0 && level < 100) || !(add >= 0)) throw new Error(t('metaBinaryOptionsInvalid'));
    let advancedOptions;
    try { advancedOptions = JSON.parse(String(getOption('metaBinaryAdvancedOptionsJson') || '{}')); } catch { throw new Error(t('metaBinaryOptionsInvalid')); }
    if (!advancedOptions || typeof advancedOptions !== 'object' || Array.isArray(advancedOptions)) throw new Error(t('metaBinaryOptionsInvalid'));
    const commonOptions = { add, to:getOption('metaBinaryTo'), drop00:Boolean(getOption('metaBinaryDrop00')), level, slab:labels, ...advancedOptions };
    let fit;
    if (method === 'Peto') {
      fit = api.tests.rmaPeto(useGroupSizes
        ? { ai:arrays[0], ci:arrays[1], n1i:arrays[2], n2i:arrays[3], ...commonOptions }
        : { ai:arrays[0], bi:arrays[1], ci:arrays[2], di:arrays[3], ...commonOptions });
    } else if (personTime) {
      fit = api.tests.rmaMh({ measure, x1i:arrays[0], t1i:arrays[1], x2i:arrays[2], t2i:arrays[3], correct:Boolean(getOption('metaBinaryCorrect')), ...commonOptions });
    } else if (useGroupSizes) {
      fit = api.tests.rmaMh({ measure, ai:arrays[0], ci:arrays[1], n1i:arrays[2], n2i:arrays[3], correct:Boolean(getOption('metaBinaryCorrect')), ...commonOptions });
    } else {
      fit = api.tests.rmaMh({ measure, ai:arrays[0], bi:arrays[1], ci:arrays[2], di:arrays[3], correct:Boolean(getOption('metaBinaryCorrect')), ...commonOptions });
    }
    const plimText = String(getOption('metaBinaryPlim') || '').trim();
    let plim;
    if (plimText) {
      try { plim = JSON.parse(plimText); } catch { throw new Error(t('metaBinaryOptionsInvalid')); }
      if (!Array.isArray(plim) || plim.length !== 2 || !plim.every((value) => Number.isFinite(Number(value))) || Number(plim[0]) > Number(plim[1])) throw new Error(t('metaBinaryOptionsInvalid'));
      plim = plim.map(Number);
    }
    const plotApi = await loadRStatsPlot();
    const plotData = plotApi.labbePlotData(fit, { flip:Boolean(getOption('metaBinaryFlip')), ...(plim ? { plim } : {}) });
    result = { kind:'meta-binary', values:fit, plotData, formatted:api.formatResult(fit, executionLocale) };
  } else {
    const effect = executionDataset.variables.find((v) => v.id === getOption('metaEffectVariable'));
  const se = executionDataset.variables.find((v) => v.id === getOption('metaSeVariable'));
  const study = executionDataset.variables.find((v) => v.id === getOption('metaStudyVariable'));
  if (!effect || !se || effect.id === se.id || !['number', 'integer'].includes(effect.type) || !['number', 'integer'].includes(se.type)) throw new Error(t('noNumeric'));
  const paired = executionDataset.rows.map((row, index) => ({ row, index, effect: Number(row[effect.name]), se: Number(row[se.name]) }))
    .filter((item) => rowHasNumber(item.row[effect.name]) && rowHasNumber(item.row[se.name]));
  if (paired.some((item) => item.se < 0)) throw new Error(t('metaNegativeSe'));
  if (paired.length < 2) throw new Error(t('metaNeedsTwoStudies'));
  if (paired.every((item) => item.se === 0)) throw new Error(t('metaNoPositiveSe'));
  if (paired.filter((item) => item.se > 0).length < 2) throw new Error(t('metaNeedsTwoStudies'));
  const estimates = paired.map((item) => item.effect);
  const standardErrors = paired.map((item) => item.se);
  const labels = paired.map((item, i) => study && item.row[study.name] !== null && item.row[study.name] !== ''
    ? String(item.row[study.name]) : 'Study ' + (i + 1));
  const confidence = Number(getOption('metaConfidence'));
  if (!(confidence > 0 && confidence < 1)) throw new Error(t('metaConfidenceInvalid'));
  const fit = api.tests.metagen(estimates, standardErrors, {
    methodTau: getOption('metaTauMethod'),
    methodTauCi: getOption('metaTauCiMethod'),
    methodRandomCi: getOption('metaRandomCiMethod'),
    level: confidence,
    levelMa: confidence,
    levelPredict: confidence,
    levelHetstat: confidence,
  });
  const plotApi = await loadRStatsPlot();
  const forestData = plotApi.forestPlotData(fit, {
    labels,
    level: confidence,
    common: true,
    random: true,
    prediction: getOption('metaPrediction'),
    ...(getOption('metaExponentiate') ? { transform: Math.exp } : {}),
  });
  const funnelData = plotApi.funnelPlotData(fit, { reference: 'random', level: confidence });
  result = { kind: 'meta', values: fit, forestData, funnelData, exponentiate: getOption('metaExponentiate'), formatted: formatMetaSummary(fit, locale.value, getOption('metaExponentiate')) };
  }
  return result;
}
