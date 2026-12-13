<script setup>
import { onBeforeUnmount,onMounted,ref,watch } from 'vue';
const props=defineProps({result:{type:Object,required:true},locale:{type:String,default:'en'}});
const host=ref(null);let Plot=null,version=0;
const labels={
en:{title:'Predicted category probabilities',formula:'Model formula',link:'Cumulative link',response:'Ordered response',variable:'Varied predictor',observations:'Observations used'},
ja:{title:'カテゴリ予測確率',formula:'モデル式',link:'累積リンク関数',response:'順序応答',variable:'変化させる説明変数',observations:'解析に使用した観測数'},
zh:{title:'类别预测概率',formula:'模型公式',link:'累积链接函数',response:'有序响应',variable:'变化的预测变量',observations:'使用的观测数'},
ko:{title:'범주 예측 확률',formula:'모형 수식',link:'누적 연결 함수',response:'순서형 반응',variable:'변화시킬 예측 변수',observations:'분석에 사용된 관측치'},
es:{title:'Probabilidades de categorías predichas',formula:'Fórmula del modelo',link:'Enlace acumulativo',response:'Respuesta ordenada',variable:'Predictor variable',observations:'Observaciones utilizadas'},
de:{title:'Vorhergesagte Kategorienwahrscheinlichkeiten',formula:'Modellformel',link:'Kumulativer Link',response:'Geordnete Antwort',variable:'Variierter Prädiktor',observations:'Verwendete Beobachtungen'},
fr:{title:'Probabilités des catégories prédites',formula:'Formule du modèle',link:'Lien cumulatif',response:'Réponse ordonnée',variable:'Prédicteur variable',observations:'Observations utilisées'},
'pt-BR':{title:'Probabilidades previstas das categorias',formula:'Fórmula do modelo',link:'Ligação cumulativa',response:'Resposta ordenada',variable:'Preditor variável',observations:'Observações utilizadas'}};
const t=k=>(labels[props.locale]||labels.en)[k];
const fmt=x=>Number.isFinite(x)?new Intl.NumberFormat(props.locale,{maximumFractionDigits:3}).format(x):'—';
async function render(){const current=++version;if(!host.value)return;try{if(!Plot)Plot=await import('@observablehq/plot');if(current!==version||!host.value)return;
const rows=props.result.plotData.layers.curves;if(!rows.length){host.value.textContent='No plot data';return;}const numeric=typeof rows[0].x==='number',bands=rows.some(d=>Number.isFinite(d.lower)&&Number.isFinite(d.upper));const marks=[];
if(bands)marks.push(Plot.areaY(rows.filter(d=>Number.isFinite(d.lower)&&Number.isFinite(d.upper)),{x:'x',y1:'lower',y2:'upper',z:'category',fill:'category',fillOpacity:.13}));
if(numeric)marks.push(Plot.line(rows,{x:'x',y:'prob',z:'category',stroke:'category',strokeWidth:2}));
marks.push(Plot.dot(rows,{x:'x',y:'prob',fill:'category',r:3.5,title:d=>d.category+': '+fmt(d.prob)}));
const chart=Plot.plot({width:Math.max(320,host.value.clientWidth||700),height:390,marginLeft:62,marginBottom:52,color:{legend:true,label:'Category'},x:{label:props.result.plotVariableName,grid:numeric},y:{label:props.result.plotData.meta.yLabel,domain:[0,1],grid:true},marks});
chart.setAttribute('role','img');chart.setAttribute('aria-label',t('title'));if(current!==version||!host.value){chart.remove();return;}host.value.replaceChildren(chart);host.value.dataset.rendered='true';
}catch(error){if(current===version&&host.value)host.value.dataset.renderError=error.message||String(error);}}
watch(()=>[props.result,props.locale],render,{flush:'post'});onMounted(render);onBeforeUnmount(()=>{version++;host.value?.replaceChildren();});
</script>
<template><section class="ordinal-results"><h3>{{t('title')}}</h3><dl class="ordinal-meta">
<div><dt>{{t('formula')}}</dt><dd><code>{{result.formula}}</code></dd></div><div><dt>{{t('link')}}</dt><dd>{{result.fit.method}}</dd></div>
<div><dt>{{t('response')}}</dt><dd>{{result.fit.model.responseLevels.join(' · ')}}</dd></div><div><dt>{{t('variable')}}</dt><dd>{{result.plotVariableName}}</dd></div>
<div><dt>{{t('observations')}}</dt><dd>{{result.fit.nobs}}</dd></div></dl>
<div ref="host" class="ordinal-probability-plot" role="img" :aria-label="t('title')"></div>
<ul v-if="result.fit.warnings?.length" class="ordinal-warnings"><li v-for="warning in result.fit.warnings" :key="warning">{{warning}}</li></ul></section></template>
<style scoped>
.ordinal-results{margin-top:1.5rem;border-top:1px solid var(--border,#d8dee8);padding-top:1.25rem}.ordinal-results h3{margin:0;font-size:1rem}
.ordinal-meta{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:.5rem;margin:1rem 0}.ordinal-meta div{padding:.6rem;background:var(--surface-muted,#f5f7fa);border-radius:.45rem;min-width:0}
.ordinal-meta dt{color:var(--muted,#586579);font-size:.76rem}.ordinal-meta dd{margin:.2rem 0 0;font-weight:600;overflow-wrap:anywhere}
.ordinal-probability-plot{width:100%;min-height:390px;margin-top:.75rem}.ordinal-probability-plot :deep(svg){display:block;max-width:100%;height:auto}
.ordinal-warnings{color:var(--muted,#586579);font-size:.82rem}
</style>