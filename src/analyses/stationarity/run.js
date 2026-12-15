import { loadRStatsTimeSeries } from '../../services/rstats.js';
import { supportedLocales } from '../../i18n/messages.js';

export async function run({ api, executionDataset, getOption, locale, t }) {
  let result;
  const valueVariable=executionDataset.variables.find((v)=>v.id===getOption('stationValueVariable'));
  const orderVariable=executionDataset.variables.find((v)=>v.id===getOption('stationOrderVariable'));
  if(!valueVariable||!['number','integer'].includes(valueVariable.type)||(orderVariable&&orderVariable.id===valueVariable.id)) throw new Error(t('stationNumericSeriesRequired'));
  let orderedRows=executionDataset.rows.map((row,index)=>({row,index,order:orderVariable?row[orderVariable.name]:null}));
  if(orderVariable) orderedRows.sort((a,b)=>{
    const av=a.order,bv=b.order;
    if(av===null||av===undefined||av==='') return bv===null||bv===undefined||bv===''?a.index-b.index:1;
    if(bv===null||bv===undefined||bv==='') return -1;
    if(typeof av==='number'&&typeof bv==='number') return av-bv||a.index-b.index;
    return String(av).localeCompare(String(bv),locale.value,{numeric:true})||a.index-b.index;
  });
  const rawValues=orderedRows.map(({row})=>row[valueVariable.name]);
  if(rawValues.some((v)=>v!==null&&v!==undefined&&v!==''&&!Number.isFinite(Number(v)))) throw new Error(t('stationNumericSeriesRequired'));
  const values=rawValues.map((v)=>v===null||v===undefined||v===''?NaN:Number(v));
  const observed=values.filter(Number.isFinite), frequency=Number(getOption('stationFrequency'));
  const maxD=Number(getOption('stationDMax')), maxSeasonalD=Number(getOption('stationDSeasonalMax')), alpha=Number(getOption('stationAlpha'));
  if(!Number.isInteger(frequency)||frequency<1||!Number.isInteger(maxD)||maxD<0||!Number.isInteger(maxSeasonalD)||maxSeasonalD<0||!(alpha>=0.01&&alpha<=0.1)) throw new Error(t('stationInvalidOptions'));
  if(observed.length<10) throw new Error(t('stationInsufficientData'));
  const timeSeriesApi=await loadRStatsTimeSeries();
  const d=timeSeriesApi.ndiffs(values,{test:getOption('stationDTest'),alpha,type:getOption('stationDType'),maxD});
  let D=0;
  if(frequency>1){
    if(getOption('stationDSeasonalTest')==='seas'&&observed.length<=2*frequency) throw new Error(t('stationSeasonalNeedsTwoPeriods'));
    if(getOption('stationDSeasonalTest')==='ocsb'&&observed.length<=frequency+5) throw new Error(t('stationOcsbNeedsMoreData'));
    D=timeSeriesApi.nsdiffs(values,{frequency,test:getOption('stationDSeasonalTest'),maxD:maxSeasonalD});
  }
  const orderName=orderVariable?(orderVariable.label||orderVariable.name):t('arimaWorksheetOrder');
  result={kind:'stationarity',values:{d,D},d,D,frequency,observed:observed.length,missing:values.length-observed.length,
    tests:{d:getOption('stationDTest'),type:getOption('stationDType'),alpha,maxD,seasonal:frequency>1?getOption('stationDSeasonalTest'):'none',maxSeasonalD},
    orderName,formattedByLocale:Object.fromEntries(supportedLocales.map(({code})=>[code,api.formatResult({d,D},code)]))};
  return result;
}
