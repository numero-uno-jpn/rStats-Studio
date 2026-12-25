import { loadRStatsPlot } from '../../services/rstats.js';
import { toAnalysisData } from '../../services/analysisData.js';
import { agreementBias } from './bias.js';

export async function run({ api, executionDataset, getOption, locale, t }) {
  let result;
  const xVariable = executionDataset.variables.find((variable) => variable.id === getOption('blandAltmanXVariable'));
  const yVariable = executionDataset.variables.find((variable) => variable.id === getOption('blandAltmanYVariable'));
  if (!xVariable || !yVariable || xVariable.id === yVariable.id
    || !['number', 'integer'].includes(xVariable.type) || !['number', 'integer'].includes(yVariable.type)) {
    throw new Error(t('blandAltmanVariablesRequired'));
  }
  const { data, keyFor: analysisKeyFor } = toAnalysisData(executionDataset);
  const fit = api.tests.blandAltman(data[analysisKeyFor(xVariable.id)], data[analysisKeyFor(yVariable.id)], {
    two: Number(getOption('blandAltmanTwo')),
    mode: Number(getOption('blandAltmanMode')),
    confLevel: Number(getOption('blandAltmanConfLevel')),
    ciMethod: getOption('blandAltmanCiMethod'),
  });
  const plotApi = await loadRStatsPlot();
  const plotData = plotApi.blandAltmanPlotData(fit);
  const bias = agreementBias(fit, api);
  result = { kind: 'bland-altman', ...(bias ? { bias } : {}), values: fit, plotData, formatted: api.formatResult(fit, locale.value) };
  return result;
}
