<script setup>
import { computed } from 'vue';
import ResultFigure from './ResultFigure.vue';
import { labbeSpec } from '../charts/labbe.js';
import { warningText } from '../services/engine-warnings.js';
const props = defineProps({ fit:{type:Object,required:true}, plotData:{type:Object,required:true}, locale:{type:String,default:'en'} });
const labels={
 en:{title:"L'Abbé plot",study:'Study',x:'Group 1',y:'Group 2',size:'Relative size',warnings:'Warnings',pooled:'Pooled estimate'},
 ja:{title:'ラベプロット',study:'研究',x:'群1',y:'群2',size:'相対サイズ',warnings:'警告',pooled:'統合推定値'},
 zh:{title:'L’Abbé 图',study:'研究',x:'组 1',y:'组 2',size:'相对大小',warnings:'警告',pooled:'汇总估计值'},
 ko:{title:'L’Abbé 그래프',study:'연구',x:'그룹 1',y:'그룹 2',size:'상대 크기',warnings:'경고',pooled:'통합 추정치'},
 es:{title:'Gráfico de L’Abbé',study:'Estudio',x:'Grupo 1',y:'Grupo 2',size:'Tamaño relativo',warnings:'Advertencias',pooled:'Estimación combinada'},
 de:{title:'L’Abbé-Diagramm',study:'Studie',x:'Gruppe 1',y:'Gruppe 2',size:'Relative Größe',warnings:'Warnungen',pooled:'Gepoolte Schätzung'},
 fr:{title:'Graphique de L’Abbé',study:'Étude',x:'Groupe 1',y:'Groupe 2',size:'Taille relative',warnings:'Avertissements',pooled:'Estimation regroupée'},
 'pt-BR':{title:'Gráfico de L’Abbé',study:'Estudo',x:'Grupo 1',y:'Grupo 2',size:'Tamanho relativo',warnings:'Avisos',pooled:'Estimativa combinada'},
};
const t=(key)=>labels[props.locale]?.[key]??labels.en[key];
const studies=computed(()=>props.plotData?.layers?.studies??[]);
const identity=computed(()=>props.plotData?.layers?.identity??[]);
const pooled=computed(()=>props.plotData?.layers?.pooled??[]);
const warnings=computed(()=>[...(props.fit?.warnings??[]),...(props.plotData?.meta?.warnings??[])]);
const meta=computed(()=>props.plotData?.meta??{});
function formatNumber(value){const n=Number(value);return Number.isFinite(n)?new Intl.NumberFormat(props.locale,{maximumFractionDigits:4}).format(n):'—';}
const studiesWithLabels=computed(()=>studies.value.map((row)=>({...row,xLabel:formatNumber(row.x),yLabel:formatNumber(row.y)})));
const pooledWithGroup=computed(()=>pooled.value.map((row)=>({...row,group:t('pooled')})));
const chartSpec=computed(()=>{
 const data={studies:studiesWithLabels.value,identity:identity.value,pooled:pooledWithGroup.value,labels:{x:meta.value.xLabel||t('x'),y:meta.value.yLabel||t('y'),pooled:t('pooled')}};
 return (Plot,context)=>labbeSpec(Plot,context,data);
});
const chartTable=computed(()=>({
 columns:[
  {key:'label',label:t('study')},
  {key:'x',label:meta.value.xLabel||t('x')},
  {key:'y',label:meta.value.yLabel||t('y')},
  {key:'size',label:t('size')},
 ],
 rows:studies.value.map((row,index)=>({...row,label:row.label??row.study??('Study '+(index+1))})),
}));
</script>
<template>
 <section class="distribution-fit-panel labbe-plot-results">
  <h3>{{t('title')}} <span v-if="meta.measure" class="result-measure">{{meta.measure}}</span></h3>
  <ResultFigure figure-id="labbe-plot" shape="square" :without="['pointSize']" :spec="chartSpec" :title="t('title')" :table="chartTable" :locale="locale" host-class="labbe-plot-chart" filename="labbe-plot" />
  <div class="labbe-table-wrap">
   <table class="distribution-fit-table labbe-table">
    <thead><tr><th>{{t('study')}}</th><th>{{meta.xLabel||t('x')}}</th><th>{{meta.yLabel||t('y')}}</th><th>{{t('size')}}</th></tr></thead>
    <tbody><tr v-for="(row,index) in studies" :key="String(row.id??row.label??index)"><td>{{row.label??row.study??('Study '+(index+1))}}</td><td>{{formatNumber(row.x)}}</td><td>{{formatNumber(row.y)}}</td><td>{{formatNumber(row.size)}}</td></tr></tbody>
   </table>
  </div>
  <section v-if="warnings.length" class="labbe-warnings"><h4>{{t('warnings')}}</h4><ul><li v-for="(warning,index) in warnings" :key="index">{{ warningText(warning, locale) }}</li></ul></section>
 </section>
</template>
<style scoped>
.labbe-table-wrap{max-width:100%;overflow-x:auto}
.result-measure{font-size:.85em;font-weight:500;margin-left:.5rem}
.labbe-warnings{margin-top:1rem}
</style>