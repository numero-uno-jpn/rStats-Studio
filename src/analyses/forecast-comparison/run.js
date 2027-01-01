import { percentLevel } from '../../services/forecast-level.js';
import { createAnalysisSeed, isValidAnalysisSeed } from '../../services/analysis-seed.js';
import { createTranslator, supportedLocales } from '../../i18n/messages.js';
import { optionText } from '../../i18n/options/index.js';
import { loadRStatsTimeSeries } from '../../services/rstats.js';
import { orderedByTime } from '../../services/time-order.js';
import { methodName, modelName } from './table.js';

export async function run({ executionDataset, executionOptions, forecastCompareAvailableMethods, getOption, locale, numericColumnVariables, t }) {
  let result;
  const valueVariable = executionDataset.variables.find((v) => v.id === getOption('forecastCompareValueVariable'));
  const orderVariable = executionDataset.variables.find((v) => v.id === getOption('forecastCompareOrderVariable'));
  if (!valueVariable || !['number','integer'].includes(valueVariable.type) || (orderVariable && orderVariable.id === valueVariable.id)) throw new Error(t('etsNumericSeriesRequired'));
  const orderedRows = orderedByTime(executionDataset, orderVariable, { locale: locale.value });
  const rawValues = orderedRows.map(({row}) => row[valueVariable.name]);
  if (rawValues.some((v) => v!==null && v!==undefined && v!=='' && !Number.isFinite(Number(v)))) throw new Error(t('etsNumericSeriesRequired'));
  const values = rawValues.map((v) => v===null || v===undefined || v==='' ? NaN : Number(v));
  const frequency=Number(getOption('forecastCompareFrequency')), horizon=Number(getOption('forecastCompareHorizon'));
  const initialWindow=Number(getOption('forecastCompareInitialWindow')), level=percentLevel(getOption('forecastCompareLevel'));
  const power=Number(getOption('forecastComparePower')), alternative=getOption('forecastCompareAlternative');
  const selectedMethods=[...new Set(getOption('forecastCompareModels'))];
  if (!Number.isInteger(frequency)||frequency<1||!Number.isInteger(horizon)||horizon<1||!Number.isInteger(initialWindow)||initialWindow<2||
      initialWindow+horizon>values.length||values.filter(Number.isFinite).length<initialWindow+1||Number.isNaN(level)||
      !Number.isFinite(power)||power<=0||!['two.sided','less','greater'].includes(alternative)) throw new Error(t('forecastCompareInvalidOptions'));
  if (selectedMethods.length<2||selectedMethods.some((id)=>!forecastCompareAvailableMethods.includes(id))||!selectedMethods.includes(getOption('forecastCompareReference'))) throw new Error(t('forecastCompareNeedsTwoModels'));
  const usesCroston=selectedMethods.some((id)=>id.startsWith('croston'));
  const crostonAlpha=Number(getOption('forecastCompareCrostonAlpha'));
  if(usesCroston&&(!Number.isFinite(crostonAlpha)||crostonAlpha<0||crostonAlpha>1||
    values.some((value)=>!Number.isFinite(value)||value<0)||values.filter((value)=>value>0).length<2||
    values.slice(0,initialWindow).filter((value)=>value>0).length<2)) throw new Error(t('forecastCompareCrostonInvalid'));
  // Which of the chosen models asks for more than the settings give, rather than a list of all that could be wrong.
  const O=optionText(locale.value);
  const seasonal=(id)=>['hw','stlf'].includes(id)||(id==='tslm'&&getOption('forecastCompareTslmSeason'))||(id==='auto-arima'&&getOption('arimaSeasonal'));
  if(frequency===1&&selectedMethods.some(seasonal)) throw new Error(O('forecast.problem.frequency',{names:selectedMethods.filter(seasonal).map((id)=>O(`choice.forecastMethod.${id}`)).join(' / ')}));
  const minimumWindow=Math.max(2,
    ...(selectedMethods.includes('snaive')?[frequency+1]:[]),
    ...(selectedMethods.includes('hw')?[frequency+3]:[]),
    ...(selectedMethods.includes('stlf')?[2*frequency+1]:[]),
    ...(selectedMethods.includes('tslm')&&getOption('forecastCompareTslmSeason')?[frequency+2]:[]),
    ...(selectedMethods.includes('tslm')&&!getOption('forecastCompareTslmSeason')&&getOption('forecastCompareTslmTrend')?[3]:[]),
    ...(selectedMethods.includes('tslm')&&!getOption('forecastCompareTslmSeason')&&!getOption('forecastCompareTslmTrend')?[2]:[]),
    ...(selectedMethods.includes('ets')&&String(getOption('etsModel')).toUpperCase()[2]!=='N'&&frequency>1?[2*frequency]:[]),
    ...(selectedMethods.includes('arima')&&getOption('arimaSeasonalP')+getOption('arimaSeasonalD')+getOption('arimaSeasonalQ')>0&&frequency>1?[2*frequency+1]:[]),
    ...(selectedMethods.includes('auto-arima')&&getOption('arimaSeasonal')&&frequency>1&&(getOption('arimaMaxSeasonalP')+getOption('arimaMaxSeasonalQ')+getOption('arimaMaxSeasonalD')>0)?[2*frequency+1]:[]));
  if (initialWindow<minimumWindow) throw new Error(O('forecast.problem.window',{n:minimumWindow}));
  let etsSeedValue=getOption('etsSeed')===''?undefined:Number(getOption('etsSeed'));
  const etsEnabled=selectedMethods.includes('ets');
  if (etsEnabled && etsSeedValue === undefined) {
    etsSeedValue = createAnalysisSeed();
    executionOptions.etsSeed = String(etsSeedValue);
  }
  const etsModelCode=String(getOption('etsModel')).toUpperCase();
  const etsLambdaValue=getOption('etsLambda')===''?undefined:Number(getOption('etsLambda'));
  const etsFixed={alpha:getOption('etsAlpha')===''?undefined:Number(getOption('etsAlpha')),beta:getOption('etsBeta')===''?undefined:Number(getOption('etsBeta')),
    gamma:getOption('etsGamma')===''?undefined:Number(getOption('etsGamma')),phi:getOption('etsPhi')===''?undefined:Number(getOption('etsPhi'))};
  const etsNpathsValue=getOption('etsNpaths')===''?undefined:Number(getOption('etsNpaths'));
  const usesArima=selectedMethods.some(id=>id==='arima'||id==='auto-arima');
  const fixedArimaOrders=[getOption('arimaP'),getOption('arimaD'),getOption('arimaQ'),getOption('arimaSeasonalP'),getOption('arimaSeasonalD'),getOption('arimaSeasonalQ')].map(Number);
  const autoArimaNumbers=[getOption('arimaNmodels'),getOption('arimaMaxP'),getOption('arimaMaxQ'),getOption('arimaMaxSeasonalP'),getOption('arimaMaxSeasonalQ'),getOption('arimaMaxOrder'),getOption('arimaMaxD'),getOption('arimaMaxSeasonalD'),
    getOption('arimaStartP'),getOption('arimaStartQ'),getOption('arimaStartSeasonalP'),getOption('arimaStartSeasonalQ')].map(Number);
  const autoD=String(getOption('arimaAutoD')).trim()===''?undefined:Number(getOption('arimaAutoD'));
  const autoSeasonalD=String(getOption('arimaAutoSeasonalD')).trim()===''?undefined:Number(getOption('arimaAutoSeasonalD'));
  if(usesArima&&values.some(v=>!Number.isFinite(v))) throw new Error(t('tscvArimaMissingNotSupported'));
  if(selectedMethods.includes('arima')&&(fixedArimaOrders.some(v=>!Number.isInteger(v)||v<0)||
    (frequency===1&&fixedArimaOrders.slice(3).some(v=>v>0)))) throw new Error(t('arimaInvalidOrders'));
  if(selectedMethods.includes('auto-arima')&&(autoArimaNumbers.some(v=>!Number.isInteger(v)||v<0)||autoArimaNumbers[0]<1||
    !(Number(getOption('arimaAlpha'))>=0.01&&Number(getOption('arimaAlpha'))<=0.1)||
    (autoD!==undefined&&(!Number.isInteger(autoD)||autoD<0))||
    (autoSeasonalD!==undefined&&(!Number.isInteger(autoSeasonalD)||autoSeasonalD<0))||
    (getOption('arimaSeasonal')&&frequency===1))) throw new Error(t('tscvInvalidAutoOptions'));
  const xregIds=usesArima?[...new Set(getOption('forecastCompareXregVariables'))]:[];
  const xregVariables=xregIds.map(id=>executionDataset.variables.find(variable=>variable.id===id));
  if(usesArima&&xregIds.some((id,i)=>!xregVariables[i]||id===valueVariable.id||xregVariables[i].role==='id'||
    !numericColumnVariables.value?.some(variable=>variable.id===id))) throw new Error(t('forecastCompareXregInvalid'));
  const xregNames=xregVariables.map(variable=>variable.name);
  const xregColumns=xregVariables.map(variable=>orderedRows.map(({row})=>{
    const raw=row[variable.name];return raw===null||raw===undefined||raw===''?NaN:Number(raw);
  }));
  if(xregColumns.some(column=>column.length!==values.length||column.some(value=>!Number.isFinite(value)))) throw new Error(t('forecastCompareXregInvalid'));
  const parseFutureXreg=(input)=>{
    const text=String(input||'').trim();
    if(!text)return [];
    return text.split(/\r?\n/).map(line=>line.trim()===''?[]:line.trim().split(/[,;\t ]+/).map(Number));
  };
  const futureXregRows=xregIds.length?parseFutureXreg(getOption('forecastCompareFutureXreg')):[];
  if(xregIds.length&&(futureXregRows.length!==horizon||futureXregRows.some(row=>row.length!==xregIds.length||row.some(value=>!Number.isFinite(value))))) throw new Error(t('forecastCompareXregInvalid'));
  const futureXregColumns=xregIds.map((id,column)=>futureXregRows.map(row=>row[column]));
  const xregForOrigin=(start,h)=>xregIds.length?xregColumns.map(column=>column.slice(start,start+h)):[];
  if(usesArima&&getOption('arimaLambda')==='auto'&&values.some(v=>v<=0)) throw new Error(t('etsLambdaNeedsPositive'));
  if(usesArima&&getOption('arimaIncludeConstant')!=='auto'&&!['yes','no'].includes(getOption('arimaIncludeConstant'))) throw new Error(t('forecastCompareInvalidOptions'));
  if(etsEnabled&&(!/^[AMZ][ANMZ][ANMZ]$/.test(etsModelCode)||
    (getOption('etsDamped')==='yes'&&etsModelCode[1]==='N')||
    (etsModelCode.includes('M')&&values.some(v=>Number.isFinite(v)&&v<=0))||
    (etsLambdaValue!==undefined&&(!Number.isFinite(etsLambdaValue)||values.some(v=>Number.isFinite(v)&&v<=0)))||
    Object.values(etsFixed).some(v=>v!==undefined&&!Number.isFinite(v))||
    (etsNpathsValue!==undefined&&(!Number.isInteger(etsNpathsValue)||etsNpathsValue<1))||
    (etsSeedValue!==undefined&&!isValidAnalysisSeed(etsSeedValue)))) throw new Error(t('etsInvalidForecastOptions'));
  const sesAlphaText=selectedMethods.includes('ses')?String(getOption('forecastCompareSesAlpha')).trim():'';
  const sesAlpha=sesAlphaText===''?undefined:Number(sesAlphaText);
  if (sesAlpha!==undefined&&(!Number.isFinite(sesAlpha)||sesAlpha<0||sesAlpha>1)) throw new Error(t('forecastCompareInvalidOptions'));
  const timeSeriesApi=await loadRStatsTimeSeries();
  const methodOptions=(id,h,trainingLength=values.length) => {
    if(id==='tslm') return {frequency,trend:getOption('forecastCompareTslmTrend'),season:getOption('forecastCompareTslmSeason')};
    if(id==='arima') return {frequency,order:fixedArimaOrders.slice(0,3),seasonal:fixedArimaOrders.slice(3),
      method:getOption('arimaMethod'),includeMean:getOption('arimaIncludeMean'),includeDrift:getOption('arimaIncludeDrift'),
      ...(getOption('arimaIncludeConstant')==='auto'?{}:{includeConstant:getOption('arimaIncludeConstant')==='yes'}),
      ...(getOption('arimaLambda')==='auto'?{lambda:'auto',biasadj:getOption('arimaBiasAdj')}:{}),
      ...(xregIds.length?{xreg:xregColumns.map(column=>column.slice(0,trainingLength)),xregNames}: {})};
    if(id==='auto-arima') return {frequency,ic:getOption('arimaIc'),stepwise:getOption('arimaStepwise'),nmodels:Number(getOption('arimaNmodels')),
      approximation:getOption('arimaApproximation'),seasonal:getOption('arimaSeasonal'),maxP:Number(getOption('arimaMaxP')),maxQ:Number(getOption('arimaMaxQ')),
      maxSeasonalP:Number(getOption('arimaMaxSeasonalP')),maxSeasonalQ:Number(getOption('arimaMaxSeasonalQ')),maxOrder:Number(getOption('arimaMaxOrder')),
      maxD:Number(getOption('arimaMaxD')),maxSeasonalD:Number(getOption('arimaMaxSeasonalD')),startP:Number(getOption('arimaStartP')),startQ:Number(getOption('arimaStartQ')),
      startSeasonalP:Number(getOption('arimaStartSeasonalP')),startSeasonalQ:Number(getOption('arimaStartSeasonalQ')),test:getOption('arimaTest'),
      seasonalTest:getOption('arimaSeasonalTest'),alpha:Number(getOption('arimaAlpha')),stationary:getOption('arimaStationary'),
      allowmean:getOption('arimaAllowMean'),allowdrift:getOption('arimaAllowDrift'),
      ...(autoD===undefined?{}:{d:autoD}),...(autoSeasonalD===undefined?{}:{D:autoSeasonalD}),
      ...(getOption('arimaLambda')==='auto'?{lambda:'auto',biasadj:getOption('arimaBiasAdj')}:{}),
      ...(xregIds.length?{xreg:xregColumns.map(column=>column.slice(0,trainingLength)),xregNames}: {})};
    if(id==='ets') return {frequency,model:etsModelCode,ic:getOption('etsIc'),optCrit:getOption('etsOptCrit'),
      additiveOnly:getOption('etsAdditiveOnly'),allowMultiplicativeTrend:getOption('etsAllowMultiplicativeTrend'),restrict:getOption('etsRestrict'),biasadj:getOption('etsForecastBiasAdj'),
      ...(getOption('etsDamped')==='auto'?{}:{damped:getOption('etsDamped')==='yes'}),...(etsLambdaValue===undefined?{}:{lambda:etsLambdaValue}),
      ...(etsFixed.alpha===undefined?{}:{alpha:etsFixed.alpha}),...(etsFixed.beta===undefined?{}:{beta:etsFixed.beta}),
      ...(etsFixed.gamma===undefined?{}:{gamma:etsFixed.gamma}),...(etsFixed.phi===undefined?{}:{phi:etsFixed.phi})};
    if(id.startsWith('croston')) return {h,alpha:crostonAlpha,type:id==='croston'?'croston':id==='croston-sba'?'sba':'sbj'};
    const options={h,level:[level]};
    if (id==='rwf') options.drift=getOption('forecastCompareDrift');
    if (['snaive','hw','thetaf','stlf'].includes(id)) options.frequency=frequency;
    if (id==='ses') { options.initial=getOption('forecastCompareSesInitial'); if(sesAlpha!==undefined) options.alpha=sesAlpha; }
    if (id==='holt') { options.initial=getOption('forecastCompareHoltInitial'); options.damped=getOption('forecastCompareHoltDamped'); options.exponential=getOption('forecastCompareHoltExponential'); }
    if (id==='hw') { options.initial=getOption('forecastCompareHwInitial'); options.seasonal=getOption('forecastCompareHwSeasonal'); options.damped=getOption('forecastCompareHwDamped'); }
    return options;
  };
  const etsForecastOptions=(h)=>({h,level:[level],biasadj:getOption('etsForecastBiasAdj'),
    ...(etsNpathsValue===undefined?{}:{npaths:etsNpathsValue}),...(etsSeedValue===undefined?{}:{seed:etsSeedValue})});
  const longestSegment=(isValid) => {
    let best={start:-1,length:0},start=-1;
    for(let i=0;i<values.length;i++){
      if(isValid(i)){if(start<0)start=i;}
      else if(start>=0){if(i-start>best.length)best={start,length:i-start};start=-1;}
    }
    if(start>=0&&values.length-start>best.length)best={start,length:values.length-start};
    return best;
  };
  const methodRuns=[];
  for(const id of selectedMethods){
    const forecastFunction=(id==='tslm'||id==='ets'||id==='arima'||id==='auto-arima')?null:(id.startsWith('croston')?timeSeriesApi.croston:timeSeriesApi[id]);
    let initialFit=null;
    const errors=timeSeriesApi.tsCV(values,(training,h)=>{
      if(training.length<initialWindow)return Array.from({length:h},()=>NaN);
      const fit=id==='tslm'?timeSeriesApi.tslm(training,methodOptions(id,h,training.length)):
        id==='ets'?timeSeriesApi.ets(training,methodOptions(id,h)):
        id==='arima'?timeSeriesApi.forecastArima(training,methodOptions(id,h,training.length)):
        id==='auto-arima'?timeSeriesApi.autoArima(training,methodOptions(id,h,training.length)):forecastFunction(training,methodOptions(id,h));
      if(training.length===initialWindow)initialFit=fit;
      return id==='tslm'?fit.forecast(h,[level]).mean:
        id==='ets'?timeSeriesApi.forecastEts(fit,etsForecastOptions(h)).mean:
        (id==='arima'||id==='auto-arima')?timeSeriesApi.forecastFromArima(fit,{h,level:[level],...(getOption('arimaLambda')==='auto'?{biasadj:getOption('arimaBiasAdj')}:{}),
          ...(xregIds.length?{xreg:xregForOrigin(training.length,h)}:{})}).mean:fit.mean;
    },{h:horizon});
    let forecast=null,forecastError='';
    try{
      if(id==='tslm'){
        const fit=timeSeriesApi.tslm(values,methodOptions(id,horizon));
        forecast={...fit.forecast(horizon,[level]),method:'TSLM'};
      }else if(id==='ets'){
        const fit=timeSeriesApi.ets(values,methodOptions(id,horizon));
        forecast=timeSeriesApi.forecastEts(fit,etsForecastOptions(horizon));
      }else if(id==='arima'||id==='auto-arima'){
        const fit=id==='arima'?timeSeriesApi.forecastArima(values,methodOptions(id,horizon)):timeSeriesApi.autoArima(values,methodOptions(id,horizon,values.length));
        forecast=timeSeriesApi.forecastFromArima(fit,{h:horizon,level:[level],...(getOption('arimaLambda')==='auto'?{biasadj:getOption('arimaBiasAdj')}:{}),
          ...(xregIds.length?{xreg:futureXregColumns}:{})});
      }else forecast=forecastFunction(values,methodOptions(id,horizon));
    }catch(error){forecastError=error.message||String(error);}
    const accuracyByHorizon=Array.from({length:horizon},(_,k)=>{
      const segment=longestSegment((origin)=>Number.isFinite(errors[origin]?.[k])&&Number.isFinite(values[origin+k+1]));
      const observed=Array.from({length:segment.length},(_,i)=>values[segment.start+i+k+1]);
      const predicted=observed.map((actual,i)=>actual-errors[segment.start+i][k]);
      const row={horizon:k+1,n:segment.length};
      if(!initialFit){row.error=t('forecastCompareInitialFitFailed');return row;}
      if(!segment.length){row.error=t('forecastCompareNoValidOrigins');return row;}
      try{
        const score=timeSeriesApi.accuracy({y:values.slice(0,initialWindow),fitted:initialFit.fitted},{frequency,test:{y:observed,forecast:predicted}});
        return {...row,...score.test};
      }catch(error){row.error=error.message||String(error);return row;}
    });
    const warnings=[...(initialFit?.warnings||[]),...(forecast?.warnings||[])];
    methodRuns.push({id,name:id==='tslm'?'TSLM':(initialFit?.method||forecast?.method||id),errors,initialFit,forecast,intervalsAvailable:Boolean(forecast?.lower?.length&&forecast?.upper?.length),accuracyByHorizon,
      status:initialFit&&forecast?'ok':'partial',error:[!initialFit?t('forecastCompareInitialFitFailed'):'',forecastError].filter(Boolean).join(' '),warnings:[...new Set(warnings)]});
  }
  const referenceRun=methodRuns.find((method)=>method.id===getOption('forecastCompareReference'));
  for(const method of methodRuns){
    method.accuracyByHorizon=method.accuracyByHorizon.map((row,k)=>{
      if(method.id===getOption('forecastCompareReference'))return {...row,dm:null,dmError:''};
      if(!referenceRun)return {...row,dm:null,dmError:t('forecastCompareInsufficientDm')};
      const segment=longestSegment((origin)=>Number.isFinite(method.errors[origin]?.[k])&&Number.isFinite(referenceRun.errors[origin]?.[k]));
      if(segment.length<k+1)return {...row,dm:null,dmError:t('forecastCompareInsufficientDm')};
      const e1=Array.from({length:segment.length},(_,i)=>method.errors[segment.start+i][k]);
      const e2=Array.from({length:segment.length},(_,i)=>referenceRun.errors[segment.start+i][k]);
      try{return {...row,dm:timeSeriesApi.dmTest(e1,e2,{h:k+1,power,alternative}),dmError:''};}
      catch(error){return {...row,dm:null,dmError:error.message||String(error)};}
    });
  }
  const methods=methodRuns.map(({errors,initialFit,...method})=>method);
  const etsRun=methods.find((method)=>method.id==='ets');
  const randomness=etsEnabled?{
    seed:etsSeedValue,seedProvided:true,
    simulationUsed:Boolean(etsRun?.forecast&&!Array.isArray(etsRun.forecast.variance)),
    generator:'rStats.js',
  }:null;
  const orderName=orderVariable?(orderVariable.label||orderVariable.name):t('arimaWorksheetOrder');
  const formattedByLocale=Object.fromEntries(supportedLocales.map(({code})=>{
    const tr=createTranslator(code),nf=new Intl.NumberFormat(code,{maximumFractionDigits:4});
    const lines=[tr('forecast-comparison'),tr('tscvInitialWindow')+': '+initialWindow,tr('etsForecastHorizon')+': '+horizon,
      tr('etsFrequency')+': '+frequency,tr('arimaForecastLevel')+': '+level+'%',tr('forecastCompareReference')+': '+methodName(getOption('forecastCompareReference'),code)];
    if(methods.some((method)=>method.forecast&&!method.intervalsAvailable))lines.push(tr('forecastCompareCrostonIntervals'));
    for(const method of methods){
      lines.push(methodName(method.id,code)+(modelName(method)?' ('+modelName(method)+')':'')+': '+(method.error||tr('yes')));
      for(const row of method.accuracyByHorizon)lines.push('h='+row.horizon+' n='+row.n+' RMSE='+nf.format(row.RMSE??NaN)+' MAE='+nf.format(row.MAE??NaN)+' MASE='+nf.format(row.MASE??NaN)+' DM p='+nf.format(row.dm?.pValue??NaN));
      if(method.forecast)method.forecast.mean.forEach((value,i)=>lines.push(methodName(method.id,code)+' '+tr('arimaForecastStep')+' '+(i+1)+': '+nf.format(value)));
    }
    return [code,lines.join('\n')];
  }));
  result={kind:'forecast-comparison',values:methods,methods,frequency,horizon,initialWindow,level,reference:getOption('forecastCompareReference'),
    alternative,power,orderName,randomness,formattedByLocale};
  return result;
}
