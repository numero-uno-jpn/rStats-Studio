<script setup>
import { computed } from 'vue';
import { createTranslator } from '../i18n/messages.js';
import ResultFigure from './ResultFigure.vue';
import { COLOURS, Y_AXIS } from '../charts/figure-look.js';
import { decompositionSpec, PANEL_HEIGHT } from '../charts/time-series.js';
import { warningText } from '../services/engine-warnings.js';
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
  return rows;
});
const chartSpec=computed(()=>{
  const data={panels:charts.value.map(({label,values})=>({name:label,values})),labels:{x:props.orderName||t.value('arimaWorksheetOrder')},format:fmt};
  return (Plot,context)=>decompositionSpec(Plot,context,data);
});
const chartTable=computed(()=>({
  columns:[{key:'step',label:props.orderName||t.value('arimaWorksheetOrder')},...charts.value.map(({key,label})=>({key,label}))],
  rows:props.series.map((_,index)=>({step:index+1,...Object.fromEntries(charts.value.map(({key,values})=>[key,values[index]]))})),
}));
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
    <ResultFigure figure-id="decomposition" shape="rows" :rows-height="54 + PANEL_HEIGHT * charts.length" :without="[...COLOURS, ...Y_AXIS, 'pointSize']" :spec="chartSpec" :title="t('decompResultsTitle')" :table="chartTable" :locale="locale" host-class="decomp-plot-host" filename="decomposition" />
    <ul v-if="result.warnings?.length" class="decomp-warnings"><li v-for="(warning,index) in result.warnings" :key="index">{{ warningText(warning, locale) }}</li></ul>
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
.decomp-warnings{color:var(--muted,#586579);font-size:.875rem}

</style>
