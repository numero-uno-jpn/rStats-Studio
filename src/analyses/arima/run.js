import { formatArimaSummary } from './format.js';
import { loadRStatsPlot, loadRStatsTimeSeries } from '../../services/rstats.js';

export async function run({ executionDataset, getOption, locale, t }) {
  let result;
  const valueVariable = executionDataset.variables.find((v) => v.id === getOption('arimaValueVariable'));
  const orderVariable = executionDataset.variables.find((v) => v.id === getOption('arimaOrderVariable'));
  if (!valueVariable || !['number', 'integer'].includes(valueVariable.type) || (orderVariable && orderVariable.id === valueVariable.id)) throw new Error(t('arimaNumericSeriesRequired'));
  let orderedRows = executionDataset.rows.map((row, index) => ({ row, index, order: orderVariable ? row[orderVariable.name] : null }));
  if (orderVariable) orderedRows.sort((a, b) => {
    const av = a.order, bv = b.order;
    if (av === null || av === undefined || av === '') return bv === null || bv === undefined || bv === '' ? a.index - b.index : 1;
    if (bv === null || bv === undefined || bv === '') return -1;
    if (typeof av === 'number' && typeof bv === 'number') return av - bv || a.index - b.index;
    return String(av).localeCompare(String(bv), locale.value, { numeric: true }) || a.index - b.index;
  });
  const values = orderedRows.map(({ row }) => row[valueVariable.name] === null || row[valueVariable.name] === undefined || row[valueVariable.name] === '' ? NaN : Number(row[valueVariable.name]));
  if (values.filter(Number.isFinite).length < 10) throw new Error(t('arimaNeedsTenObservations'));
  const frequency = Number(getOption('arimaFrequency'));
  const orders = [getOption('arimaP'), getOption('arimaD'), getOption('arimaQ'), getOption('arimaSeasonalP'), getOption('arimaSeasonalD'), getOption('arimaSeasonalQ')].map(Number);
  if (!Number.isInteger(frequency) || frequency < 1 || orders.some((v) => !Number.isInteger(v) || v < 0)) throw new Error(t('arimaInvalidOrders'));
  if (frequency === 1 && orders.slice(3).some((v) => v > 0)) throw new Error(t('arimaSeasonalityNeedsFrequency'));
  if (Number(getOption('arimaHorizon')) < 1 || !Number.isInteger(Number(getOption('arimaHorizon')))) throw new Error(t('arimaInvalidHorizon'));
  if (getOption('arimaLambda') === 'auto' && values.some((v) => Number.isFinite(v) && v <= 0)) throw new Error(t('arimaLambdaNeedsPositive'));
  const timeSeriesApi = await loadRStatsTimeSeries();
  let fit;
  if (getOption('arimaMode') === 'auto') {
    const autoOptions = { frequency, ic: getOption('arimaIc'), stepwise: getOption('arimaStepwise'),
      nmodels: Number(getOption('arimaNmodels')), maxP: Number(getOption('arimaMaxP')), maxQ: Number(getOption('arimaMaxQ')),
      maxSeasonalP: Number(getOption('arimaMaxSeasonalP')), maxSeasonalQ: Number(getOption('arimaMaxSeasonalQ')),
      maxOrder: Number(getOption('arimaMaxOrder')), maxD: Number(getOption('arimaMaxD')), maxSeasonalD: Number(getOption('arimaMaxSeasonalD')),
      test: getOption('arimaTest'), seasonalTest: getOption('arimaSeasonalTest'), stationary: getOption('arimaStationary'),
      allowmean: getOption('arimaAllowMean'), allowdrift: getOption('arimaAllowDrift'),
      ...(getOption('arimaLambda') === 'auto' ? { lambda: 'auto' } : {}), biasadj: getOption('arimaBiasAdj') };
    if (!getOption('arimaStepwise') && Number(autoOptions.maxOrder) < 0) throw new Error(t('arimaInvalidOrders'));
    if (getOption('arimaStepwise') && (!Number.isInteger(autoOptions.nmodels) || autoOptions.nmodels < 1)) throw new Error(t('arimaInvalidSearchLimit'));
    if ([autoOptions.maxP, autoOptions.maxQ, autoOptions.maxSeasonalP, autoOptions.maxSeasonalQ, autoOptions.maxOrder, autoOptions.maxD, autoOptions.maxSeasonalD].some((v) => !Number.isInteger(v) || v < 0)) throw new Error(t('arimaInvalidOrders'));
    fit = timeSeriesApi.autoArima(values, autoOptions);
  } else {
    const options = { order: orders.slice(0, 3), seasonal: orders.slice(3), frequency, method: getOption('arimaMethod'),
      includeMean: getOption('arimaIncludeMean'), includeDrift: getOption('arimaIncludeDrift'),
      ...(getOption('arimaLambda') === 'auto' ? { lambda: 'auto' } : {}), biasadj: getOption('arimaBiasAdj') };
    fit = timeSeriesApi.forecastArima(values, options);
  }
  const forecast = timeSeriesApi.forecastFromArima(fit, { h: Number(getOption('arimaHorizon')), level: [Number(getOption('arimaLevel'))] });
  const diagnosticResult = (calculate) => {
    try { return { value:calculate(), error:'' }; }
    catch (error) { return { value:null, error:error.message || String(error) }; }
  };
  const residualLagMax = Math.min(24, fit.residuals.length - 1);
  const diagnostics = {
    ljungBox:diagnosticResult(() => timeSeriesApi.checkresiduals(fit.residuals, { frequency, df:fit.arma[0]+fit.arma[1]+fit.arma[2]+fit.arma[3] })),
    accuracy:diagnosticResult(() => timeSeriesApi.accuracy({ y:fit.series, fitted:fit.fitted }, { frequency })),
    acf:diagnosticResult(() => timeSeriesApi.acf(fit.residuals, { lagMax:residualLagMax, naAction:'pass', ci:0.95 })),
    pacf:diagnosticResult(() => timeSeriesApi.pacf(fit.residuals, { lagMax:residualLagMax, naAction:'pass' })),
  };
  const plotApi = await loadRStatsPlot();
  const plotData = plotApi.forecastPlotData(values, forecast, { start: 1, frequency });
  const orderName = orderVariable ? (orderVariable.label || orderVariable.name) : t('arimaWorksheetOrder');
  result = { kind: 'arima', values: fit, forecast, diagnostics, plotData, orderName, frequency, mode: getOption('arimaMode'),
    formatted: formatArimaSummary(fit, forecast, locale.value, orderName, getOption('arimaMode')) };
  return result;
}
