<script setup>
import { computed } from 'vue';
import { createTranslator } from '../i18n/messages.js';
import PlotChart from './PlotChart.vue';
import ResultFigure from './ResultFigure.vue';
import { COLOURS } from '../charts/figure-look.js';
import { figureWords } from '../i18n/figure-words.js';
import { spectrumCumulativeSpec, spectrumDensitySpec, spectrumPairSpec } from '../charts/spectrum.js';
import { warningText } from '../services/engine-warnings.js';
const props=defineProps({result:{type:Object,required:true},locale:{type:String,default:'en'}});
const t=computed(()=>createTranslator(props.locale));
const nf=computed(()=>new Intl.NumberFormat(props.locale,{maximumFractionDigits:4}));
const fmt=(v)=>v===Infinity?'∞':Number.isFinite(v)?nf.value.format(v):'—';
const freqLabel=computed(()=>t.value('spectrumFrequencyAxis'));
// The pairs' coherency and phase share the frequencies of the spectrum (spectrum() returns one freq).
const sharedFreq=computed(()=>props.result.series[0]?.freq||[]);
const densityRows=computed(()=>props.result.series.flatMap(s=>s.freq.map((freq,i)=>({series:s.name,freq,spec:s.spec[i]})).filter(row=>Number.isFinite(row.spec))));
const densitySpec=computed(()=>{
  const data={rows:densityRows.value,logY:Boolean(props.result.logY),labels:{x:freqLabel.value,y:t.value('spectrumDensity')+(props.result.logY?' ('+t.value('spectrumLogY')+')':'')}};
  return (Plot,context)=>spectrumDensitySpec(Plot,context,data);
});
const densityTable=computed(()=>({columns:[{key:'series',label:t.value('etsSeriesVariable')},{key:'freq',label:freqLabel.value},{key:'spec',label:t.value('spectrumDensity')}],rows:densityRows.value}));
const pairCharts=computed(()=>props.result.pairs.flatMap(p=>[
  {key:p.name+'-coh',name:p.name,title:p.name+' — '+t.value('spectrumCoherence'),values:p.coherency,domain:[0,1],label:t.value('spectrumCoherence')},
  {key:p.name+'-phase',name:p.name,title:p.name+' — '+t.value('spectrumPhase'),values:p.phase,domain:[-Math.PI,Math.PI],label:t.value('spectrumPhase')},
].map(c=>{
  const rows=c.values.map((value,i)=>({freq:sharedFreq.value[i],value})).filter(row=>Number.isFinite(row.freq)&&Number.isFinite(row.value));
  const data={rows,domain:c.domain,labels:{x:freqLabel.value,y:c.label}};
  return {...c,spec:(Plot,context)=>spectrumPairSpec(Plot,context,data),table:{columns:[{key:'freq',label:freqLabel.value},{key:'value',label:c.label}],rows}};
})));
// cpgram's cumulative values are drawn evenly over 0 … the highest frequency, as before; the band is in frequency units.
const cumulativeName=computed(()=>figureWords(props.locale)('cumulativePeriodogram'));
const cumulativeCharts=computed(()=>props.result.cumulative.filter(x=>x.result).map(x=>{
  const cum=x.result.cum||[];
  const maxFreq=x.result.freq.at(-1)||1;
  const rows=cum.map((value,i)=>({freq:i/Math.max(1,cum.length-1)*maxFreq,cum:value})).filter(row=>Number.isFinite(row.cum));
  const band=x.result.band.map(b=>({x1:b[0],y1:b[1],x2:b[2],y2:b[3]}));
  const data={rows,band,labels:{x:freqLabel.value,y:cumulativeName.value}};
  return {name:x.name,title:x.name+' — '+cumulativeName.value,spec:(Plot,context)=>spectrumCumulativeSpec(Plot,context,data),table:{columns:[{key:'freq',label:freqLabel.value},{key:'cum',label:cumulativeName.value}],rows}};
}));
</script>
<template>
  <section class="spectrum-results" aria-labelledby="spectrum-results-title">
    <h3 id="spectrum-results-title">{{ t('spectral-analysis') }}</h3>
    <p class="spectrum-method">{{ t(result.method === 'ar' ? 'spectrumAr' : 'spectrumPgram') }}</p>
    <dl class="spectrum-meta">
      <div><dt>{{ t('etsFrequency') }}</dt><dd>{{ result.frequency }}</dd></div>
      <div v-if="Number.isFinite(result.metadata.df)"><dt>{{ t('spectrumDegreesFreedom') }}</dt><dd>{{ fmt(result.metadata.df) }}</dd></div>
      <div v-if="Number.isFinite(result.metadata.bandwidth)"><dt>{{ t('spectrumBandwidth') }}</dt><dd>{{ fmt(result.metadata.bandwidth) }}</dd></div>
      <div v-if="Number.isFinite(result.metadata.order)"><dt>{{ t('spectrumOrder') }}</dt><dd>{{ result.metadata.order }}</dd></div>
      <div v-if="Number.isFinite(result.metadata.origN)"><dt>{{ t('spectrumOriginalLength') }}</dt><dd>{{ result.metadata.origN }}</dd></div>
      <div v-if="Number.isFinite(result.metadata.nUsed)"><dt>{{ t('spectrumUsedLength') }}</dt><dd>{{ result.metadata.nUsed }}</dd></div>
    </dl>
    <h4>{{ t('spectrumDominant') }}</h4>
    <div class="spectrum-table-wrap">
      <table class="spectrum-table">
        <thead><tr><th>{{ t('etsSeriesVariable') }}</th><th>{{ t('spectrumDominant') }}</th><th>{{ t('spectrumPeriod') }}</th></tr></thead>
        <tbody><tr v-for="series in result.series" :key="series.id"><th scope="row">{{ series.name }}</th><td>{{ fmt(series.dominantFrequency) }}</td><td>{{ fmt(series.dominantPeriod) }}</td></tr></tbody>
      </table>
    </div>
    <h4>{{ t('spectrumDensity') }}</h4>
    <ResultFigure figure-id="spectral-density" shape="wide" :without="['pointSize']" :spec="densitySpec" :title="t('spectrumDensity')" :table="densityTable" :locale="locale" host-class="spectrum-chart" filename="spectral-density" />
    <section v-if="pairCharts.length" class="spectrum-pairs">
      <h4>{{ t('spectrumCoherence') }} / {{ t('spectrumPhase') }}</h4>
      <ResultFigure figure-id="spectral-pair" shape="panel" group :count="pairCharts.length" :without="[...COLOURS, 'pointSize']" :locale="locale"><template #default="{ height }">
<div class="figure-group">
<div v-for="chart in pairCharts" :key="chart.key" class="spectrum-pair">
        <strong>{{ chart.title }}</strong>
        <PlotChart :spec="chart.spec" :title="chart.title" :table="chart.table" :locale="locale" :height="height" host-class="spectrum-small-chart" filename="spectral-pair" />
      </div>
      </div>
</template></ResultFigure>
    </section>
    <section v-if="cumulativeCharts.length" class="spectrum-cumulative">
      <h4>{{ cumulativeName }}</h4>
      <ResultFigure figure-id="cumulative-periodogram" shape="panel" group :count="cumulativeCharts.length" :without="[...COLOURS, 'pointSize']" :locale="locale"><template #default="{ height }">
<div class="figure-group">
<div v-for="chart in cumulativeCharts" :key="chart.name">
        <strong>{{ chart.name }}</strong>
        <PlotChart :spec="chart.spec" :title="chart.title" :table="chart.table" :locale="locale" :height="height" host-class="spectrum-small-chart" filename="cumulative-periodogram" />
      </div>
      </div>
</template></ResultFigure>
      <p class="spectrum-hint">{{ t('spectrumCumulativeMissingHint') }}</p>
    </section>
    <ul v-if="result.warnings?.length" class="spectrum-warnings"><li v-for="(warning,i) in result.warnings" :key="i">{{ warningText(warning, locale) }}</li></ul>
  </section>
</template>
<style scoped>
.spectrum-results{margin-top:1.5rem;border-top:1px solid var(--border,#d8dee8);padding-top:1.25rem}
.spectrum-results h3{margin:0;font-size:1rem}.spectrum-results h4{margin:1.2rem 0 .5rem;font-size:.9rem}
.spectrum-method,.spectrum-axis,.spectrum-hint{color:var(--muted,#586579);font-size:.875rem}
.spectrum-meta{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:.5rem;margin:1rem 0}
.spectrum-meta div{padding:.6rem;background:var(--surface-muted,#f5f7fa);border-radius:.45rem}
.spectrum-meta dt{font-size:.875rem;color:var(--muted,#586579)}.spectrum-meta dd{margin:.2rem 0 0;font-weight:650;font-variant-numeric:tabular-nums}
.spectrum-table-wrap{overflow-x:auto}.spectrum-table{width:100%;border-collapse:collapse;font-size:.875rem}.spectrum-table th,.spectrum-table td{padding:.55rem .65rem;border-bottom:1px solid var(--border,#d8dee8);text-align:right}.spectrum-table th:first-child{text-align:left}
.spectrum-pair{margin:.8rem 0}
.spectrum-warnings{font-size:.875rem;color:var(--muted,#586579)}
</style>
