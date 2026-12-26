import { createTranslator, supportedLocales } from '../../i18n/messages.js';
import { loadRStatsTimeSeries } from '../../services/rstats.js';

export async function run({ executionDataset, getOption, t }) {
  let result;
  const selected=getOption('spectrumSeriesVariables').map((id)=>executionDataset.variables.find((v)=>v.id===id)).filter(Boolean);
  if(!selected.length)throw new Error(t('spectrumNoSeries'));
  if(getOption('spectrumMethod')==='ar'&&selected.length!==1)throw new Error(t('spectrumOnlyOneAr'));
  const periodogram=getOption('spectrumMethod')!=='ar',frequency=Number(getOption('spectrumFrequency'));
  // Those not shown neither count nor stop the calculation.
  const taper=periodogram||getOption('spectrumCpgramEnabled')?Number(getOption('spectrumTaper')):0,pad=periodogram?Number(getOption('spectrumPad')):0;
  if(!Number.isFinite(frequency)||frequency<=0||!Number.isFinite(taper)||taper<0||taper>0.5||!Number.isFinite(pad)||pad<0)throw new Error(t('spectrumInvalidOptions'));
  const columns=selected.map((variable)=>executionDataset.rows.map((row)=>row[variable.name]===null||row[variable.name]===undefined||row[variable.name]===''?NaN:Number(row[variable.name])));
  if(columns.some((values)=>values.some((v)=>!Number.isFinite(v)&&!Number.isNaN(v))))throw new Error(t('spectrumInvalidOptions'));
  const timeSeriesApi=await loadRStatsTimeSeries();
  let spectralResult;
  if(getOption('spectrumMethod')==='ar'){
    const nFreq=Number(getOption('spectrumNFreq')),orderText=String(getOption('spectrumArOrder')).trim(),order=orderText===''?undefined:Number(orderText);
    if(!Number.isInteger(nFreq)||nFreq<1||(order!==undefined&&(!Number.isInteger(order)||order<0)))throw new Error(t('spectrumInvalidOptions'));
    spectralResult=timeSeriesApi.spectrum(columns[0],{method:'ar',frequency,nFreq,arMethod:getOption('spectrumArMethod'),naAction:getOption('spectrumNaAction'),...(order===undefined?{}:{order})});
  }else{
    const options={frequency,taper,pad,fast:getOption('spectrumFast'),demean:getOption('spectrumDemean'),detrend:getOption('spectrumDetrend'),naAction:getOption('spectrumNaAction')};
    if(getOption('spectrumSmoothingMode')==='spans'){
      const spans=String(getOption('spectrumSpans')).split(',').map((x)=>Number(x.trim()));
      if(!spans.length||spans.some((x)=>!Number.isFinite(x)||x<=0))throw new Error(t('spectrumInvalidOptions'));
      options.spans=spans.length===1?spans[0]:spans;
    }else if(getOption('spectrumSmoothingMode')==='kernel'){
      if(getOption('spectrumKernelType')==='custom'){
        const coefficients=String(getOption('spectrumKernelCoefficients')).split(',').map((x)=>Number(x.trim()));
        if(coefficients.length<1||coefficients.some((x)=>!Number.isFinite(x)))throw new Error(t('spectrumInvalidOptions'));
        options.kernel=timeSeriesApi.kernel(coefficients);
      }else if(['daniell','modified.daniell'].includes(getOption('spectrumKernelType'))){
        const m=String(getOption('spectrumKernelM')).split(',').map((x)=>Number(x.trim()));
        if(!m.length||m.some((x)=>!Number.isInteger(x)||x<0))throw new Error(t('spectrumInvalidOptions'));
        options.kernel=timeSeriesApi.kernel(getOption('spectrumKernelType'),{m:m.length===1?m[0]:m});
      }else{
        const r=Number(getOption('spectrumKernelR'));
        if(!Number.isInteger(r)||r<1)throw new Error(t('spectrumInvalidOptions'));
        options.kernel=timeSeriesApi.kernel(getOption('spectrumKernelType'),{r});
      }
    }
    spectralResult=timeSeriesApi.specPgram(columns.length===1?columns[0]:columns,options);
  }
  const freq=spectralResult.freq||[];
  const spectra=getOption('spectrumMethod')==='ar'?[spectralResult.spec||[]]:(spectralResult.spec||[]);
  const series=selected.map((variable,index)=>{
    const spec=spectra[index]||[],finite=spec.map((value,i)=>({value,index:i})).filter((x)=>Number.isFinite(x.value)&&Number.isFinite(freq[x.index]));
    const peak=finite.reduce((best,item)=>!best||item.value>best.value?item:best,null);
    const dominantFrequency=peak?freq[peak.index]:NaN;
    return {id:variable.id,name:variable.label||variable.name,freq,spec,dominantFrequency,dominantPeriod:dominantFrequency>0?1/dominantFrequency:dominantFrequency===0?Infinity:NaN};
  });
  const pairs=[];
  if(getOption('spectrumMethod')==='pgram'&&selected.length>1){
    let pairIndex=0;
    for(let j=1;j<selected.length;j++)for(let i=0;i<j;i++){
      pairs.push({name:selected[i].name+' / '+selected[j].name,coherency:spectralResult.coh?.[pairIndex]||[],phase:spectralResult.phase?.[pairIndex]||[]});
      pairIndex++;
    }
  }
  const cumulative=[];
  if(getOption('spectrumCpgramEnabled')){
    for(let i=0;i<selected.length;i++){
      try{cumulative.push({id:selected[i].id,name:selected[i].name,result:timeSeriesApi.cpgram(columns[i],{frequency,taper})});}
      catch(error){cumulative.push({id:selected[i].id,name:selected[i].name,error:error.message||String(error)});}
    }
  }
  const warnings=[...(spectralResult.warnings||[]),...cumulative.filter((x)=>x.error).map((x)=>x.name+': '+x.error)];
  const metadata={df:spectralResult.df,bandwidth:spectralResult.bandwidth,order:spectralResult.order,origN:spectralResult.origN,nUsed:spectralResult.nUsed};
  const method=getOption('spectrumMethod')==='ar'?'ar':'pgram';
  const formattedByLocale=Object.fromEntries(supportedLocales.map(({code})=>{
    const tr=createTranslator(code),nf=new Intl.NumberFormat(code,{maximumFractionDigits:4});
    return [code,[tr('spectral-analysis'),tr(method==='ar'?'spectrumAr':'spectrumPgram'),...series.map((s)=>s.name+': '+tr('spectrumDominant')+' '+nf.format(s.dominantFrequency)+'; '+tr('spectrumPeriod')+' '+nf.format(s.dominantPeriod))].join('\n')];
  }));
  result={kind:'spectral-analysis',values:series,series,pairs,cumulative,frequency,method,metadata,logY:getOption('spectrumLogY'),warnings,formattedByLocale};
  return result;
}
