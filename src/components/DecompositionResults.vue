<script setup>
import { computed } from 'vue';
import { createTranslator } from '../i18n/messages.js';
const props=defineProps({
  series:{type:Array,required:true}, result:{type:Object,required:true},
  method:{type:String,required:true}, frequency:{type:Number,required:true},
  orderName:{type:String,default:''}, locale:{type:String,default:'en'},
});
const t=computed(()=>createTranslator(props.locale));
const hasSeasonal=computed(()=>Array.isArray(props.result.seasonal));
const nf=computed(()=>new Intl.NumberFormat(props.locale,{maximumFractionDigits:4}));
const fmt=(v)=>Number.isFinite(v)?nf.value.format(v):'—';
const charts=computed(()=>{
  const rows=[{key:'observed',label:t.value('decompObserved'),values:props.series}];
  if(hasSeasonal.value) rows.push({key:'seasonal',label:t.value('decompSeasonal'),values:props.result.seasonal});
  rows.push({key:'trend',label:t.value('decompTrend'),values:props.result.trend});
  rows.push({key:'remainder',label:t.value('decompRemainder'),values:props.result.remainder});
  if(Array.isArray(props.result.weights)) rows.push({key:'weights',label:t.value('decompRobustWeights'),values:props.result.weights});
  return rows.map(row=>{
    const finite=row.values.filter(Number.isFinite);
    const min=finite.length?Math.min(...finite):0,max=finite.length?Math.max(...finite):1;
    const range=max-min||1;
    const segments=[];let current=[];
    row.values.forEach((value,index)=>{
      if(!Number.isFinite(value)){if(current.length)segments.push(current);current=[];return;}
      current.push({x:24+480*index/Math.max(1,row.values.length-1),y:12+86*(1-(value-min)/range)});
    });
    if(current.length)segments.push(current);
    return {...row,segments:segments.map(segment=>segment.map(p=>p.x+','+p.y).join(' ')),min,max};
  });
});
const metadata=computed(()=>[
  ['s',props.result.win?.[0]],['t',props.result.win?.[1]],['l',props.result.win?.[2]],
].filter(([,v])=>v!==undefined));
</script>

<template>
  <section class="decomp-results" aria-labelledby="decomp-results-title">
    <h3 id="decomp-results-title">{{ t('decompResultsTitle') }}</h3>
    <dl class="decomp-stats">
      <div><dt>{{ t('decompMethod') }}</dt><dd>{{ method.toUpperCase() }}</dd></div>
      <div><dt>{{ t('etsFrequency') }}</dt><dd>{{ frequency }}</dd></div>
      <div><dt>{{ t('decompObservations') }}</dt><dd>{{ series.filter(Number.isFinite).length }} / {{ series.length }}</dd></div>
      <div v-if="result.inner!==undefined"><dt>{{ t('decompInnerIterations') }}</dt><dd>{{ result.inner }}</dd></div>
      <div v-if="result.outer!==undefined"><dt>{{ t('decompOuterIterations') }}</dt><dd>{{ result.outer }}</dd></div>
    </dl>
    <div v-if="metadata.length" class="decomp-metadata">
      <span>{{ t('decompWindows') }}:</span>
      <span v-for="[name,value] in metadata" :key="name">{{ name }} = {{ value }}</span>
      <span v-if="result.deg">{{ t('decompDegrees') }}: {{ result.deg.join(', ') }}</span>
      <span v-if="result.jump">{{ t('decompJumps') }}: {{ result.jump.join(', ') }}</span>
    </div>
    <div class="decomp-charts">
      <section v-for="chart in charts" :key="chart.key" class="decomp-chart">
        <h4>{{ chart.label }}</h4>
        <svg viewBox="0 0 540 120" role="img" :aria-label="chart.label">
          <line x1="20" y1="105" x2="520" y2="105" stroke="currentColor" opacity=".45"/>
          <polyline v-for="(segment,index) in chart.segments" :key="index" :points="segment" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/>
        </svg>
        <p class="decomp-range">{{ fmt(chart.min) }} — {{ fmt(chart.max) }}</p>
      </section>
    </div>
    <ul v-if="result.warnings?.length" class="decomp-warnings"><li v-for="(warning,index) in result.warnings" :key="index">{{ warning }}</li></ul>
  </section>
</template>

<style scoped>
.decomp-results{margin-top:1.5rem;border-top:1px solid var(--border,#d8dee8);padding-top:1.25rem}
.decomp-results h3{margin:0;font-size:1rem}
.decomp-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:.5rem;margin:1rem 0}
.decomp-stats div{padding:.6rem;background:var(--surface-muted,#f5f7fa);border-radius:.45rem}
.decomp-stats dt{color:var(--muted,#586579);font-size:.875rem}
.decomp-stats dd{margin:.2rem 0 0;font-weight:650;font-variant-numeric:tabular-nums}
.decomp-metadata{display:flex;flex-wrap:wrap;gap:.6rem 1rem;color:var(--muted,#586579);font-size:.875rem;margin:.75rem 0}
.decomp-charts{display:grid;grid-template-columns:1fr;gap:.75rem}
.decomp-chart{padding:.7rem;border:1px solid var(--border,#d8dee8);border-radius:.5rem}
.decomp-chart h4{margin:0 0 .4rem;font-size:.9rem}
.decomp-chart svg{display:block;width:100%;height:auto;color:var(--text,#243044)}
.decomp-range{margin:.25rem 0 0;color:var(--muted,#586579);font-size:.875rem;text-align:right;font-variant-numeric:tabular-nums}
.decomp-warnings{color:var(--muted,#586579);font-size:.875rem}

</style>
