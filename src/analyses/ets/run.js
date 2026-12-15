import { createAnalysisSeed, isValidAnalysisSeed } from '../../services/analysis-seed.js';
import { formatEtsSummary } from './format.js';
import { loadRStatsPlot, loadRStatsTimeSeries } from '../../services/rstats.js';
import { supportedLocales } from '../../i18n/messages.js';

export async function run({ executionDataset, executionOptions, getOption, locale, t }) {
  let result;
  const valueVariable = executionDataset.variables.find((v) => v.id === getOption('etsValueVariable'));
  const orderVariable = executionDataset.variables.find((v) => v.id === getOption('etsOrderVariable'));
  if (!valueVariable || !['number', 'integer'].includes(valueVariable.type) || (orderVariable && orderVariable.id === valueVariable.id)) throw new Error(t('etsNumericSeriesRequired'));
  let orderedRows = executionDataset.rows.map((row, index) => ({ row, index, order: orderVariable ? row[orderVariable.name] : null }));
  if (orderVariable) orderedRows.sort((a, b) => {
    const av = a.order, bv = b.order;
    if (av === null || av === undefined || av === '') return bv === null || bv === undefined || bv === '' ? a.index - b.index : 1;
    if (bv === null || bv === undefined || bv === '') return -1;
    if (typeof av === 'number' && typeof bv === 'number') return av - bv || a.index - b.index;
    return String(av).localeCompare(String(bv), locale.value, { numeric: true }) || a.index - b.index;
  });
  const rawValues = orderedRows.map(({ row }) => row[valueVariable.name]);
  if (rawValues.some((v) => v !== null && v !== undefined && v !== '' && !Number.isFinite(Number(v)))) throw new Error(t('etsNumericSeriesRequired'));
  const values = rawValues.map((v) => v === null || v === undefined || v === '' ? NaN : Number(v));
  if (values.filter(Number.isFinite).length < 2) throw new Error(t('etsNeedsTwoObservations'));
  const frequency = Number(getOption('etsFrequency')), horizon = Number(getOption('etsHorizon')), level = Number(getOption('etsLevel'));
  if (!Number.isInteger(frequency) || frequency < 1 || !Number.isInteger(horizon) || horizon < 1 || !(level > 0 && level < 100)) throw new Error(t('etsInvalidForecastOptions'));
  const model = String(getOption('etsModel')).toUpperCase();
  if (!/^[AMZ][ANMZ][ANMZ]$/.test(model)) throw new Error(t('etsInvalidModel'));
  if (getOption('etsDamped') === 'yes' && model[1] === 'N') throw new Error(t('etsDampedTrendRequired'));
  if (model.includes('M') && values.some((v) => Number.isFinite(v) && v <= 0)) throw new Error(t('etsMultiplicativeNeedsPositive'));
  const lambda = getOption('etsLambda') === '' ? undefined : Number(getOption('etsLambda'));
  if (lambda !== undefined && (!Number.isFinite(lambda) || values.some((v) => Number.isFinite(v) && v <= 0))) throw new Error(t('etsLambdaNeedsPositive'));
  const nmse = Number(getOption('etsNmse'));
  if (!Number.isInteger(nmse) || nmse < 1 || nmse > 30) throw new Error(t('etsInvalidNmse'));
  const optionalNumber = (value) => value === '' || value === null || value === undefined ? undefined : Number(value);
  const fixed = { alpha:optionalNumber(getOption('etsAlpha')), beta:optionalNumber(getOption('etsBeta')), gamma:optionalNumber(getOption('etsGamma')), phi:optionalNumber(getOption('etsPhi')) };
  if (Object.values(fixed).some((v) => v !== undefined && !Number.isFinite(v))) throw new Error(t('etsInvalidSmoothingParameter'));
  const timeSeriesApi = await loadRStatsTimeSeries();
  const options = { frequency, model, ic:getOption('etsIc'), nmse, optCrit:getOption('etsOptCrit'),
    additiveOnly:getOption('etsAdditiveOnly'), allowMultiplicativeTrend:getOption('etsAllowMultiplicativeTrend'), restrict:getOption('etsRestrict'),
    ...(getOption('etsDamped') === 'auto' ? {} : { damped:getOption('etsDamped') === 'yes' }),
    ...(lambda === undefined ? {} : { lambda }),
    ...(fixed.alpha === undefined ? {} : { alpha:fixed.alpha }), ...(fixed.beta === undefined ? {} : { beta:fixed.beta }),
    ...(fixed.gamma === undefined ? {} : { gamma:fixed.gamma }), ...(fixed.phi === undefined ? {} : { phi:fixed.phi }) };
  const fit = timeSeriesApi.ets(values, options);
  const npaths = getOption('etsNpaths') === '' ? undefined : Number(getOption('etsNpaths'));
  const requestedSeed = getOption('etsSeed') === '' ? undefined : Number(getOption('etsSeed'));
  if ((npaths !== undefined && (!Number.isInteger(npaths) || npaths < 1))
    || (requestedSeed !== undefined && !isValidAnalysisSeed(requestedSeed))) throw new Error(t('etsInvalidSimulationOptions'));
  const seed = requestedSeed ?? createAnalysisSeed();
  executionOptions.etsSeed = String(seed);
  const forecastOptions = { h:horizon, level:[level], biasadj:getOption('etsForecastBiasAdj'), seed,
    ...(npaths === undefined ? {} : { npaths }) };
  const forecast = timeSeriesApi.forecastEts(fit, forecastOptions);
  const diagnosticLag = Math.min(24, values.length - 1);
  const diagnostics = {
    ljungBox:timeSeriesApi.checkresiduals(fit.residuals, { frequency, df:0 }),
    acf:timeSeriesApi.acf(fit.residuals, { lagMax:diagnosticLag, naAction:'pass', ci:0.95 }),
    pacf:timeSeriesApi.pacf(fit.residuals, { lagMax:diagnosticLag, naAction:'pass' }),
    accuracy:timeSeriesApi.accuracy({ y:fit.x, fitted:fit.fitted }, { frequency }),
  };
  const plotApi = await loadRStatsPlot();
  const plotData = plotApi.forecastPlotData(values, forecast, { start:1, frequency });
  const orderName = orderVariable ? (orderVariable.label || orderVariable.name) : t('arimaWorksheetOrder');
  result = { kind:'ets', values:fit, forecast, plotData, diagnostics, orderName,
    randomness: { seed, seedProvided: true, simulationUsed: !Array.isArray(forecast.variance), generator: 'rStats.js' },
    formattedByLocale:Object.fromEntries(supportedLocales.map(({ code }) => [code, formatEtsSummary(fit, forecast, code, orderName)])) };
  return result;
}
