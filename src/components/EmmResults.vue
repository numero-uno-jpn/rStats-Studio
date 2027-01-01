<script setup>
import { computed } from 'vue';
import ResultFigure from './ResultFigure.vue';
import { COLOURS, X_RANGE, Y_AXIS } from '../charts/figure-look.js';
import { withNames } from '../analyses/coefficient-names.js';
import { columnsByName } from '../services/result-names.js';
import { emmInteractionSpec, emmMeansSpec } from '../charts/emm.js';
import { warningText } from '../services/engine-warnings.js';
import { engineNote } from '../i18n/engine-notes.js';

const props = defineProps({
  result: { type:Object, required:true },
  variables: { type:Array, default:()=>[] },
  locale: { type:String, default:'en' },
});
const copy = {
  en:{title:'Estimated marginal means',means:'Marginal means and intervals',interaction:'Interaction plot',factor:'Factor',estimate:'Estimated mean',se:'SE',df:'df',lower:'Lower CI',upper:'Upper CI',warnings:'Warnings',notes:'Notes'},
  ja:{title:'推定周辺平均',means:'周辺平均と信頼区間',interaction:'交互作用プロット',factor:'因子',estimate:'推定平均',se:'標準誤差',df:'自由度',lower:'信頼区間下限',upper:'信頼区間上限',warnings:'警告',notes:'注記'},
  zh:{title:'估计边际均值',means:'边际均值与区间',interaction:'交互作用图',factor:'因子',estimate:'估计均值',se:'标准误',df:'自由度',lower:'置信区间下限',upper:'置信区间上限',warnings:'警告',notes:'说明'},
  ko:{title:'추정 주변 평균',means:'주변 평균 및 신뢰구간',interaction:'상호작용 그래프',factor:'요인',estimate:'추정 평균',se:'표준오차',df:'자유도',lower:'신뢰구간 하한',upper:'신뢰구간 상한',warnings:'경고',notes:'참고'},
  es:{title:'Medias marginales estimadas',means:'Medias marginales e intervalos',interaction:'Gráfico de interacción',factor:'Factor',estimate:'Media estimada',se:'Error estándar',df:'gl',lower:'IC inferior',upper:'IC superior',warnings:'Advertencias',notes:'Notas'},
  de:{title:'Geschätzte Randmittel',means:'Randmittel und Intervalle',interaction:'Interaktionsdiagramm',factor:'Faktor',estimate:'Geschätzter Mittelwert',se:'Standardfehler',df:'Freiheitsgrade',lower:'Untere KI',upper:'Obere KI',warnings:'Warnungen',notes:'Hinweise'},
  fr:{title:'Moyennes marginales estimées',means:'Moyennes marginales et intervalles',interaction:'Graphique d’interaction',factor:'Facteur',estimate:'Moyenne estimée',se:'Erreur standard',df:'ddl',lower:'IC inférieur',upper:'IC supérieur',warnings:'Avertissements',notes:'Notes'},
  'pt-BR':{title:'Médias marginais estimados',means:'Médias marginais e intervalos',interaction:'Gráfico de interação',factor:'Fator',estimate:'Média estimada',se:'Erro padrão',df:'gl',lower:'IC inferior',upper:'IC superior',warnings:'Avisos',notes:'Observações'},
};
const t=(key)=>copy[props.locale]?.[key]??copy.en[key];
const rows=computed(()=>props.result?.plotData?.layers?.means??[]);
const columns=computed(()=>props.result?.summary?.columns??[]);
// After the factors, which keep their names: the mean (emmean, or response on the original scale), its SE, and what follows.
const WORDS={SE:'se',df:'df','lower.CL':'lower','upper.CL':'upper','asymp.LCL':'lower','asymp.UCL':'upper'};
const heads=computed(()=>{
  const se=columns.value.lastIndexOf('SE');
  return columns.value.map((name,index)=>(index===se-1?t('estimate'):index>=se&&WORDS[name]?t(WORDS[name]):name));
});
const warnings=computed(()=>[...(props.result?.summary?.warnings??[]),...(props.result?.plotData?.meta?.warnings??[]),...(props.result?.interactionData?.meta?.warnings??[])]);
const messages=computed(()=>props.result?.summary?.messages??[]);
// That the means average over an interaction is said with the means themselves, and not in their summary.
const cautions=computed(()=>(props.result?.grid?.messages??[]).filter((message)=>/^NOTE: /.test(message)));
function number(value){
  if(value===null||value===undefined||value==='')return '—';
  const n=Number(value);
  return Number.isFinite(n)?new Intl.NumberFormat(props.locale,{maximumFractionDigits:4}).format(n):'—';
}
const meansRows=computed(()=>rows.value.map((row)=>({...row,estimateLabel:number(row['the.emmean'])})));
const meansHeight=computed(()=>Math.max(240,Math.min(560,rows.value.length*42+90)));
const meansChartSpec=computed(()=>{
  const data={rows:meansRows.value,labels:{x:t('estimate')}};
  return (Plot,context)=>emmMeansSpec(Plot,context,data);
});
const meansChartTable=computed(()=>({
  columns:[
    {key:'pri.fac',label:t('factor')},
    {key:'the.emmean',label:t('estimate')},
    {key:'lower.CL',label:t('lower')},
    {key:'upper.CL',label:t('upper')},
  ],
  rows:rows.value,
}));
const named=(text)=>(text?withNames(text,columnsByName(props.variables)):'');
const interactionLines=computed(()=>(props.result?.interactionData?.layers?.lines??[]).map((row)=>({...row,yvarLabel:number(row.yvar)})));
const interactionChartSpec=computed(()=>{
  const data={
    lines:interactionLines.value,
    showLegend:interactionLines.value.some((row)=>row.tvar!=='1'),
    labels:{
      x:named(props.result?.interactionData?.meta?.xLabel)||t('factor'),
      y:t('estimate'),
    },
  };
  return (Plot,context)=>emmInteractionSpec(Plot,context,data);
});
const interactionChartTable=computed(()=>({
  columns:[
    {key:'tvar',label:t('factor')},
    {key:'xvar',label:named(props.result?.interactionData?.meta?.xLabel)||t('factor')},
    {key:'yvar',label:t('estimate')},
  ],
  rows:props.result?.interactionData?.layers?.lines??[],
}));
</script>

<template>
  <section class="distribution-fit-panel emm-results" aria-labelledby="emm-results-title">
    <h3 id="emm-results-title">{{t('title')}}</h3>
    <p v-for="message in cautions" :key="message" class="result-note" role="note">{{ engineNote(message, locale) }}</p>
    <div class="emm-results-grid">
      <section>
        <h4>{{t('means')}}</h4>
        <ResultFigure figure-id="emm-means" shape="rows" :rows-height="meansHeight" :without="[...COLOURS, ...Y_AXIS]" :spec="meansChartSpec" :title="t('means')" :table="meansChartTable" :locale="locale" host-class="emm-chart emm-means-chart" filename="emm-means" />
      </section>
      <section>
        <h4>{{t('interaction')}}</h4>
        <ResultFigure figure-id="emm-interaction" shape="standard" :without="X_RANGE" :spec="interactionChartSpec" :title="t('interaction')" :table="interactionChartTable" :locale="locale" host-class="emm-chart emm-interaction-chart" filename="emm-interaction" />
      </section>
    </div>
    <div class="table-scroll">
      <table class="distribution-fit-table emm-summary-table">
        <thead><tr><th v-for="(head,index) in heads" :key="index">{{head}}</th></tr></thead>
        <tbody>
          <tr v-for="(row,index) in (props.result?.summary?.data?.[columns[0]]??[])" :key="index">
            <td v-for="column in columns" :key="column">{{typeof props.result.summary.data[column]?.[index]==='number'?number(props.result.summary.data[column][index]):props.result.summary.data[column]?.[index]??'—'}}</td>
          </tr>
        </tbody>
      </table>
    </div>
    <section v-if="messages.length" class="emm-messages"><h4>{{t('notes')}}</h4><ul><li v-for="(message,index) in messages" :key="index">{{ engineNote(message, locale) }}</li></ul></section>
    <section v-if="warnings.length" class="emm-warnings"><h4>{{t('warnings')}}</h4><ul><li v-for="(warning,index) in warnings" :key="index">{{ warningText(warning, locale) }}</li></ul></section>
  </section>
</template>

<style scoped>
.emm-results-grid section{min-width:0}
.emm-results-grid h4{margin:.5rem 0}
.emm-summary-table{min-width:100%}
.emm-messages,.emm-warnings{margin-top:1rem}
</style>
