import { loadRStatsTimeSeries } from '../../services/rstats.js';

export async function run({ executionDataset, getOption, locale, t }) {
  let result;
  const valueVariable = executionDataset.variables.find((v) => v.id === getOption('decompValueVariable'));
  const orderVariable = executionDataset.variables.find((v) => v.id === getOption('decompOrderVariable'));
  if (!valueVariable || !['number','integer'].includes(valueVariable.type) || (orderVariable && orderVariable.id === valueVariable.id)) throw new Error(t('decompNumericSeriesRequired'));
  let orderedRows = executionDataset.rows.map((row, index) => ({ row, index, order:orderVariable ? row[orderVariable.name] : null }));
  if (orderVariable) orderedRows.sort((a,b) => {
    const av=a.order,bv=b.order;
    if (av===null||av===undefined||av==='') return bv===null||bv===undefined||bv==='' ? a.index-b.index : 1;
    if (bv===null||bv===undefined||bv==='') return -1;
    if (typeof av==='number'&&typeof bv==='number') return av-bv||a.index-b.index;
    return String(av).localeCompare(String(bv),locale.value,{numeric:true})||a.index-b.index;
  });
  const rawValues=orderedRows.map(({row})=>row[valueVariable.name]);
  if (rawValues.some((v)=>v!==null&&v!==undefined&&v!==''&&!Number.isFinite(Number(v)))) throw new Error(t('decompNumericSeriesRequired'));
  const values=rawValues.map((v)=>v===null||v===undefined||v===''?NaN:Number(v));
  const frequency=Number(getOption('decompFrequency'));
  if (!Number.isInteger(frequency)||frequency<1) throw new Error(t('decompInvalidFrequency'));
  const sWindowText=String(getOption('decompSWindow')).trim().toLowerCase();
  const sWindow=sWindowText==='periodic'?'periodic':Number(sWindowText);
  if (sWindow!=='periodic'&&(!Number.isFinite(sWindow)||sWindow<1)) throw new Error(t('decompInvalidSWindow'));
  const timeSeriesApi=await loadRStatsTimeSeries();
  const orderName=orderVariable?(orderVariable.label||orderVariable.name):t('arimaWorksheetOrder');
  let decomposition;
  if (getOption('decompMethod')==='stl') {
    if (frequency<2||values.length<=2*frequency) throw new Error(t('decompNeedsTwoPeriods'));
    if (values.some(Number.isNaN)) throw new Error(t('decompStlNoMissing'));
    const optionalNumber=(v)=>v===''||v===null||v===undefined?undefined:Number(v);
    const optional={ tWindow:optionalNumber(getOption('decompTWindow')), lWindow:optionalNumber(getOption('decompLWindow')),
      sJump:optionalNumber(getOption('decompSJump')), tJump:optionalNumber(getOption('decompTJump')), lJump:optionalNumber(getOption('decompLJump')),
      inner:optionalNumber(getOption('decompInner')), outer:optionalNumber(getOption('decompOuter')) };
    if (Object.values(optional).some((v)=>v!==undefined&&!Number.isFinite(v))) throw new Error(t('decompInvalidOptions'));
    decomposition=timeSeriesApi.stl(values,{frequency,sWindow,sDegree:Number(getOption('decompSDegree')),tDegree:Number(getOption('decompTDegree')),
      ...(getOption('decompLDegree')==='auto'?{}:{lDegree:Number(getOption('decompLDegree'))}),robust:getOption('decompRobust'),
      ...Object.fromEntries(Object.entries(optional).filter(([,v])=>v!==undefined))});
  } else {
    if (frequency>1&&values.length<=2*frequency) throw new Error(t('decompNeedsTwoPeriods'));
    if (values.filter(Number.isFinite).length<2) throw new Error(t('decompNeedsTwoObservations'));
    decomposition=timeSeriesApi.mstl(values,{frequency,sWindow,robust:getOption('decompRobust')});
  }
  result={kind:'decomposition',values:decomposition,series:values,method:getOption('decompMethod'),frequency,orderName};
  return result;
}
