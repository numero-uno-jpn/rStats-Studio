<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
const props = defineProps({ fit:{type:Object,required:true}, plotData:{type:Object,required:true}, locale:{type:String,default:'en'} });
const labels={
 en:{title:"L'Abbé plot",study:'Study',x:'Group 1',y:'Group 2',size:'Relative size',warnings:'Warnings'},
 ja:{title:'ラベプロット',study:'研究',x:'群1',y:'群2',size:'相対サイズ',warnings:'警告'},
 zh:{title:'L’Abbé 图',study:'研究',x:'组 1',y:'组 2',size:'相对大小',warnings:'警告'},
 ko:{title:'L’Abbé 그래프',study:'연구',x:'그룹 1',y:'그룹 2',size:'상대 크기',warnings:'경고'},
 es:{title:'Gráfico de L’Abbé',study:'Estudio',x:'Grupo 1',y:'Grupo 2',size:'Tamaño relativo',warnings:'Advertencias'},
 de:{title:'L’Abbé-Diagramm',study:'Studie',x:'Gruppe 1',y:'Gruppe 2',size:'Relative Größe',warnings:'Warnungen'},
 fr:{title:'Graphique de L’Abbé',study:'Étude',x:'Groupe 1',y:'Groupe 2',size:'Taille relative',warnings:'Avertissements'},
 'pt-BR':{title:'Gráfico de L’Abbé',study:'Estudo',x:'Grupo 1',y:'Grupo 2',size:'Tamanho relativo',warnings:'Avisos'},
};
const t=(key)=>labels[props.locale]?.[key]??labels.en[key];
const host=ref(null);
const studies=computed(()=>props.plotData?.layers?.studies??[]);
const identity=computed(()=>props.plotData?.layers?.identity??[]);
const pooled=computed(()=>props.plotData?.layers?.pooled??[]);
const warnings=computed(()=>[...(props.fit?.warnings??[]),...(props.plotData?.meta?.warnings??[])]);
const meta=computed(()=>props.plotData?.meta??{});
let PlotModule=null,version=0;
function formatNumber(value){const n=Number(value);return Number.isFinite(n)?new Intl.NumberFormat(props.locale,{maximumFractionDigits:4}).format(n):'—';}
async function render(){
 const current=++version;if(!host.value)return;
 try{
  if(!PlotModule)PlotModule=await import('@observablehq/plot');if(current!==version)return;const Plot=PlotModule;
  const marks=[];
  if(identity.value.length)marks.push(Plot.line(identity.value,{x:'x',y:'y',stroke:'currentColor',strokeDasharray:'4,4',strokeOpacity:0.55}));
  if(pooled.value.length)marks.push(Plot.line(pooled.value,{x:'x',y:'y',stroke:'var(--accent-color, #2563eb)',strokeWidth:2.5}));
  if(studies.value.length)marks.push(Plot.dot(studies.value,{x:'x',y:'y',r:'size',fill:'currentColor',stroke:'currentColor',title:row=>String(row.label??row.study??'Study')+': '+formatNumber(row.x)+', '+formatNumber(row.y)}));
  const plot=Plot.plot({width:Math.max(320,host.value.clientWidth||700),height:360,marginLeft:72,marginBottom:58,grid:true,x:{label:meta.value.xLabel||t('x')},y:{label:meta.value.yLabel||t('y')},marks});
  plot.setAttribute('role','img');plot.setAttribute('aria-label',t('title'));host.value.replaceChildren(plot);host.value.dataset.rendered='true';
 }catch(error){if(current===version){host.value.dataset.renderError=error.message||String(error);host.value.textContent=error.message||String(error);}}
}
watch(()=>[props.fit,props.plotData,props.locale],render,{flush:'post'});onMounted(render);onBeforeUnmount(()=>{version+=1;});
</script>
<template>
 <section class="distribution-fit-panel labbe-plot-results">
  <h3>{{t('title')}} <span v-if="meta.measure" class="result-measure">{{meta.measure}}</span></h3>
  <div ref="host" class="labbe-plot-chart"></div>
  <div class="labbe-table-wrap">
   <table class="distribution-fit-table labbe-table">
    <thead><tr><th>{{t('study')}}</th><th>{{meta.xLabel||t('x')}}</th><th>{{meta.yLabel||t('y')}}</th><th>{{t('size')}}</th></tr></thead>
    <tbody><tr v-for="(row,index) in studies" :key="String(row.id??row.label??index)"><td>{{row.label??row.study??('Study '+(index+1))}}</td><td>{{formatNumber(row.x)}}</td><td>{{formatNumber(row.y)}}</td><td>{{formatNumber(row.size)}}</td></tr></tbody>
   </table>
  </div>
  <section v-if="warnings.length" class="labbe-warnings"><h4>{{t('warnings')}}</h4><ul><li v-for="(warning,index) in warnings" :key="index">{{warning}}</li></ul></section>
 </section>
</template>
<style scoped>
.labbe-plot-chart{width:100%;min-height:320px}
.labbe-plot-chart :deep(svg){display:block;max-width:100%;height:auto}
.labbe-table-wrap{max-width:100%;overflow-x:auto}
.result-measure{font-size:.85em;font-weight:500;margin-left:.5rem}
.labbe-warnings{margin-top:1rem}
</style>