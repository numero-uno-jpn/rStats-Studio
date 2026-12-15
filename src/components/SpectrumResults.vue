<script setup>
import { computed } from 'vue';
import { createTranslator } from '../i18n/messages.js';
const props=defineProps({result:{type:Object,required:true},locale:{type:String,default:'en'}});
const t=computed(()=>createTranslator(props.locale));
const nf=computed(()=>new Intl.NumberFormat(props.locale,{maximumFractionDigits:4}));
const fmt=(v)=>v===Infinity?'∞':Number.isFinite(v)?nf.value.format(v):'—';
const pathFor=(values,minOverride,maxOverride,log=false)=>{
  const finite=values.map(v=>Number.isFinite(v)?(log?Math.log10(Math.max(v,1e-12)):v):NaN);
  const finiteValues=finite.filter(Number.isFinite);
  if(!finiteValues.length)return '';
  const min=minOverride??Math.min(...finiteValues),max=maxOverride??Math.max(...finiteValues),range=max-min||1;
  return finite.map((v,i)=>Number.isFinite(v)?(40+i/Math.max(1,finite.length-1)*520)+','+(190-(v-min)/range*160):null).filter(Boolean).join(' ');
};
const spectrumPaths=computed(()=>props.result.series.map(s=>({name:s.name,points:pathFor(s.spec,undefined,undefined,props.result.logY)})));
const coherencePaths=computed(()=>props.result.pairs.map(p=>({name:p.name,coh:pathFor(p.coherency,0,1),phase:pathFor(p.phase,-Math.PI,Math.PI)})));
const cumulativePaths=computed(()=>props.result.cumulative.filter(x=>x.result).map(x=>{
  const points=pathFor(x.result.cum,0,1);
  const maxFreq=x.result.freq.at(-1)||1;
  const band=x.result.band.map(b=>({x1:40+b[0]/maxFreq*520,y1:190-b[1]*160,x2:40+b[2]/maxFreq*520,y2:190-b[3]*160}));
  return {name:x.name,points,band};
}));
</script>
<template>
  <section class="spectrum-results" aria-labelledby="spectrum-results-title">
    <h3 id="spectrum-results-title">{{ t('spectral-analysis') }}</h3>
    <p class="spectrum-method">{{ result.methodName }}</p>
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
    <p class="spectrum-axis">{{ t('spectrumFrequencyAxis') }} <span v-if="result.logY">({{ t('spectrumLogY') }})</span></p>
    <svg class="spectrum-chart" viewBox="0 0 600 220" role="img" :aria-label="t('spectrumDensity')">
      <line x1="40" y1="190" x2="560" y2="190" stroke="currentColor" opacity=".6"/>
      <line x1="40" y1="25" x2="40" y2="190" stroke="currentColor" opacity=".6"/>
      <polyline v-for="(series,i) in spectrumPaths" :key="series.name" :points="series.points" fill="none" :class="'spectrum-line spectrum-line-'+(i%5)"/>
      <text x="40" y="210">0</text><text x="560" y="210" text-anchor="end">{{ fmt(result.series[0]?.freq.at(-1)) }}</text>
    </svg>
    <ul class="spectrum-legend"><li v-for="(series,i) in result.series" :key="series.id" :class="'legend-'+(i%5)">{{ series.name }}</li></ul>
    <section v-if="coherencePaths.length" class="spectrum-pairs">
      <h4>{{ t('spectrumCoherence') }} / {{ t('spectrumPhase') }}</h4>
      <div v-for="pair in coherencePaths" :key="pair.name" class="spectrum-pair">
        <strong>{{ pair.name }}</strong>
        <svg class="spectrum-small-chart" viewBox="0 0 600 150" role="img" :aria-label="pair.name + ' ' + t('spectrumCoherence')">
          <line x1="40" y1="130" x2="560" y2="130" stroke="currentColor" opacity=".5"/>
          <polyline :points="pair.coh" fill="none" class="spectrum-line spectrum-coherence"/>
        </svg>
        <svg class="spectrum-small-chart" viewBox="0 0 600 150" role="img" :aria-label="pair.name + ' ' + t('spectrumPhase')">
          <line x1="40" y1="75" x2="560" y2="75" stroke="currentColor" opacity=".5"/>
          <polyline :points="pair.phase" fill="none" class="spectrum-line spectrum-phase"/>
        </svg>
      </div>
    </section>
    <section v-if="cumulativePaths.length" class="spectrum-cumulative">
      <h4>{{ t('spectrumCpgram') }}</h4>
      <div v-for="plot in cumulativePaths" :key="plot.name">
        <strong>{{ plot.name }}</strong>
        <svg class="spectrum-small-chart" viewBox="0 0 600 220" role="img" :aria-label="plot.name + ' ' + t('spectrumCpgram')">
          <line x1="40" y1="190" x2="560" y2="190" stroke="currentColor" opacity=".5"/>
          <line v-for="(b,i) in plot.band" :key="i" :x1="b.x1" :y1="b.y1" :x2="b.x2" :y2="b.y2" stroke="currentColor" stroke-dasharray="5 4" opacity=".5"/>
          <polyline :points="plot.points" fill="none" class="spectrum-line spectrum-cumulative-line"/>
        </svg>
      </div>
      <p class="spectrum-hint">{{ t('spectrumCumulativeMissingHint') }}</p>
    </section>
    <ul v-if="result.warnings?.length" class="spectrum-warnings"><li v-for="(warning,i) in result.warnings" :key="i">{{ warning }}</li></ul>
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
.spectrum-chart,.spectrum-small-chart{display:block;width:100%;height:auto;color:var(--text,#243044);overflow:visible}
.spectrum-line{stroke-width:2;vector-effect:non-scaling-stroke}.spectrum-line-0{stroke:#2563eb}.spectrum-line-1{stroke:#0f766e}.spectrum-line-2{stroke:#b45309}.spectrum-line-3{stroke:#7c3aed}.spectrum-line-4{stroke:#be123c}
.spectrum-coherence{stroke:#0f766e}.spectrum-phase{stroke:#7c3aed}.spectrum-cumulative-line{stroke:#2563eb}
.spectrum-legend{display:flex;gap:1rem;flex-wrap:wrap;padding-left:1.2rem;font-size:.875rem}.spectrum-pair{margin:.8rem 0}
.spectrum-warnings{font-size:.875rem;color:var(--muted,#586579)}
</style>
