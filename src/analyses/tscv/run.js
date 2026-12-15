import { loadRStatsTimeSeries } from '../../services/rstats.js';
import { supportedLocales } from '../../i18n/messages.js';

export async function run({ api, executionDataset, getOption, locale, t }) {
  let result;
  const valueVariable = executionDataset.variables.find((v) => v.id === getOption('tscvValueVariable'));
  const orderVariable = executionDataset.variables.find((v) => v.id === getOption('tscvOrderVariable'));
  if (!valueVariable || !['number', 'integer'].includes(valueVariable.type) || (orderVariable && orderVariable.id === valueVariable.id)) throw new Error(t('tscvNumericSeriesRequired'));
  let orderedRows = executionDataset.rows.map((row, index) => ({ row, index, order: orderVariable ? row[orderVariable.name] : null }));
  if (orderVariable) orderedRows.sort((a, b) => {
    const av = a.order, bv = b.order;
    if (av === null || av === undefined || av === '') return bv === null || bv === undefined || bv === '' ? a.index - b.index : 1;
    if (bv === null || bv === undefined || bv === '') return -1;
    if (typeof av === 'number' && typeof bv === 'number') return av - bv || a.index - b.index;
    return String(av).localeCompare(String(bv), locale.value, { numeric:true }) || a.index - b.index;
  });
  const rawValues = orderedRows.map(({ row }) => row[valueVariable.name]);
  if (rawValues.some((v) => v !== null && v !== undefined && v !== '' && !Number.isFinite(Number(v)))) throw new Error(t('tscvNumericSeriesRequired'));
  const values = rawValues.map((v) => v === null || v === undefined || v === '' ? NaN : Number(v));
  const frequency = Number(getOption('tscvFrequency')), horizon = Number(getOption('tscvHorizon')), initialWindow = Number(getOption('tscvInitialWindow'));
  if (!Number.isInteger(frequency) || frequency < 1 || !Number.isInteger(horizon) || horizon < 1 || !Number.isInteger(initialWindow) || initialWindow < 2 || initialWindow >= values.length) throw new Error(t('tscvInvalidOptions'));
  if (values.filter(Number.isFinite).length < initialWindow + horizon) throw new Error(t('tscvInsufficientData'));
  if (getOption('tscvFamily')==='arima' && values.some((v)=>!Number.isFinite(v))) throw new Error(t('tscvArimaMissingNotSupported'));
  const arimaOrders=[getOption('tscvArimaP'),getOption('tscvArimaD'),getOption('tscvArimaQ'),getOption('tscvArimaSeasonalP'),getOption('tscvArimaSeasonalD'),getOption('tscvArimaSeasonalQ')].map(Number);
  if(getOption('tscvFamily')==='arima'&&getOption('tscvArimaMode')==='manual'&&arimaOrders.some((v)=>!Number.isInteger(v)||v<0)) throw new Error(t('arimaInvalidOrders'));
  if(getOption('tscvFamily')==='arima'&&getOption('tscvArimaMode')==='manual'&&frequency===1&&arimaOrders.slice(3).some((v)=>v>0)) throw new Error(t('arimaSeasonalityNeedsFrequency'));
  const autoNumbers=[getOption('tscvAutoNmodels'),getOption('tscvAutoMaxP'),getOption('tscvAutoMaxQ'),getOption('tscvAutoMaxSeasonalP'),getOption('tscvAutoMaxSeasonalQ'),getOption('tscvAutoMaxOrder'),getOption('tscvAutoMaxD'),getOption('tscvAutoMaxSeasonalD')].map(Number);
  if(getOption('tscvFamily')==='arima'&&getOption('tscvArimaMode')==='auto'&&(autoNumbers.some((v)=>!Number.isInteger(v)||v<0)||autoNumbers[0]<4||!(getOption('tscvAutoAlpha')>=0.01&&getOption('tscvAutoAlpha')<=0.1))) throw new Error(t('tscvInvalidAutoOptions'));
  const timeSeriesApi = await loadRStatsTimeSeries();
  const lambdaText=String(getOption('tscvLambda')).trim();
  const lambda=lambdaText===''?undefined:(lambdaText.toLowerCase()==='auto'?'auto':Number(lambdaText));
  if(lambda!==undefined&&lambda!=='auto'&&!Number.isFinite(lambda)) throw new Error(t('etsLambdaNeedsPositive'));
  if(lambda!==undefined&&values.some((v)=>Number.isFinite(v)&&v<=0)) throw new Error(t('etsLambdaNeedsPositive'));
  let initialFit=null, modelName='';
  const errors = timeSeriesApi.tsCV(values, (training, h) => {
    if (training.length < initialWindow) return Array.from({ length:h }, () => NaN);
    if (getOption('tscvFamily')==='ets') {
      const model = String(getOption('tscvModel')).toUpperCase();
      if (!/^[AMZ][ANMZ][ANMZ]$/.test(model)) throw new Error(t('etsInvalidModel'));
      if (getOption('tscvDamped') === 'yes' && model[1] === 'N') throw new Error(t('etsDampedTrendRequired'));
      if (model.includes('M') && training.some((v) => Number.isFinite(v) && v <= 0)) throw new Error(t('etsMultiplicativeNeedsPositive'));
      if (lambda==='auto') throw new Error(t('tscvAutoLambdaArimaOnly'));
      const fitOptions = { frequency, model, ic:getOption('tscvIc'), additiveOnly:getOption('tscvAdditiveOnly'), restrict:getOption('tscvRestrict'),
        ...(getOption('tscvDamped') === 'auto' ? {} : { damped:getOption('tscvDamped') === 'yes' }), ...(lambda === undefined ? {} : { lambda }) };
      const fit = timeSeriesApi.ets(training, fitOptions);
      const forecast=timeSeriesApi.forecastEts(fit, { h });
      if (training.length === initialWindow) { initialFit=fit; modelName=fit.method; }
      return forecast.mean;
    }
    const fit=getOption('tscvArimaMode')==='auto'
      ? timeSeriesApi.autoArima(training,{frequency,ic:getOption('tscvAutoIc'),stepwise:getOption('tscvAutoStepwise'),nmodels:Number(getOption('tscvAutoNmodels')),
          approximation:getOption('tscvAutoApproximation'),maxP:Number(getOption('tscvAutoMaxP')),maxQ:Number(getOption('tscvAutoMaxQ')),
          maxSeasonalP:Number(getOption('tscvAutoMaxSeasonalP')),maxSeasonalQ:Number(getOption('tscvAutoMaxSeasonalQ')),maxOrder:Number(getOption('tscvAutoMaxOrder')),
          maxD:Number(getOption('tscvAutoMaxD')),maxSeasonalD:Number(getOption('tscvAutoMaxSeasonalD')),test:getOption('tscvAutoTest'),seasonalTest:getOption('tscvAutoSeasonalTest'),
          alpha:Number(getOption('tscvAutoAlpha')),stationary:getOption('tscvAutoStationary'),allowmean:getOption('tscvAutoAllowMean'),allowdrift:getOption('tscvAutoAllowDrift'),
          ...(lambda===undefined?{}:{lambda})})
      : timeSeriesApi.forecastArima(training,{frequency,order:arimaOrders.slice(0,3),seasonal:arimaOrders.slice(3),method:getOption('tscvArimaMethod'),
          includeMean:getOption('tscvIncludeMean'),includeDrift:getOption('tscvIncludeDrift'),...(lambda===undefined?{}:{lambda})});
    const forecast=timeSeriesApi.forecastFromArima(fit,{h});
    if(training.length===initialWindow){initialFit=fit;modelName=forecast.method;}
    return forecast.mean;
  }, { h:horizon });
  if (!initialFit) throw new Error(t('tscvInitialFitFailed'));
  const accuracyByHorizon = Array.from({ length:horizon }, (_, k) => {
    const observed = [], predicted = [];
    errors.forEach((row, origin) => {
      const error = row[k], actual = values[origin + k + 1];
      if (Number.isFinite(error) && Number.isFinite(actual)) { observed.push(actual); predicted.push(actual - error); }
    });
    if (!observed.length) throw new Error(t('tscvNoValidForecasts'));
    const result = timeSeriesApi.accuracy({ y:values.slice(0, initialWindow), fitted:initialFit.fitted }, { frequency,
      test:{ y:observed, forecast:predicted } });
    return { horizon:k + 1, n:observed.length, ...result.test };
  });
  const orderName = orderVariable ? (orderVariable.label || orderVariable.name) : t('arimaWorksheetOrder');
  result = { kind:'tscv', values:accuracyByHorizon, errors, accuracyByHorizon, initialWindow, horizon, frequency,
    model:modelName, family:getOption('tscvFamily'), arimaMode:getOption('tscvArimaMode'), orderName, formattedByLocale:Object.fromEntries(supportedLocales.map(({ code }) => [code, api.formatResult(accuracyByHorizon, code)])) };
  return result;
}
