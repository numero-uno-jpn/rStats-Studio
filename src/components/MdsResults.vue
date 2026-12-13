<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
const props=defineProps({result:{type:Object,required:true},locale:{type:String,default:'en'}});
const host=ref(null);let PlotModule=null;let version=0;
const copy={
 en:{title:'Classical multidimensional scaling',plot:'MDS configuration',gof:'Goodness of fit',gof1:'Absolute eigenvalue sum',gof2:'Positive eigenvalue sum',constant:'Cailliez additive constant',eigenvalues:'Eigenvalues',warnings:'Warnings'},
 ja:{title:'古典的多次元尺度構成法（MDS）',plot:'MDS配置図',gof:'適合度',gof1:'固有値絶対値和に対する比',gof2:'正の固有値和に対する比',constant:'Cailliez加法定数',eigenvalues:'固有値',warnings:'警告'},
 zh:{title:'经典多维尺度分析',plot:'MDS配置图',gof:'拟合优度',gof1:'相对于特征值绝对值和',gof2:'相对于正特征值和',constant:'Cailliez加性常数',eigenvalues:'特征值',warnings:'警告'},
 ko:{title:'고전적 다차원 척도법(MDS)',plot:'MDS 배치도',gof:'적합도',gof1:'고유값 절대합 기준',gof2:'양의 고유값 합 기준',constant:'Cailliez 가산 상수',eigenvalues:'고유값',warnings:'경고'},
 es:{title:'Escalamiento multidimensional clásico',plot:'Configuración MDS',gof:'Bondad de ajuste',gof1:'Suma absoluta de autovalores',gof2:'Suma de autovalores positivos',constant:'Constante aditiva de Cailliez',eigenvalues:'Autovalores',warnings:'Advertencias'},
 de:{title:'Klassische multidimensionale Skalierung',plot:'MDS-Konfiguration',gof:'Güte',gof1:'Summe absoluter Eigenwerte',gof2:'Summe positiver Eigenwerte',constant:'Additive Cailliez-Konstante',eigenvalues:'Eigenwerte',warnings:'Warnungen'},
 fr:{title:'Échelonnement multidimensionnel classique',plot:'Configuration MDS',gof:'Qualité d’ajustement',gof1:'Somme des valeurs propres absolues',gof2:'Somme des valeurs propres positives',constant:'Constante additive de Cailliez',eigenvalues:'Valeurs propres',warnings:'Avertissements'},
 'pt-BR':{title:'Escalonamento multidimensional clássico',plot:'Configuração MDS',gof:'Qualidade do ajuste',gof1:'Soma absoluta dos autovalores',gof2:'Soma dos autovalores positivos',constant:'Constante aditiva de Cailliez',eigenvalues:'Autovalores',warnings:'Avisos'}
};
function t(key){return (copy[props.locale]||copy.en)[key];}
function fmt(value){return Number.isFinite(value)?new Intl.NumberFormat(props.locale,{maximumFractionDigits:5}).format(value):'—';}
async function render(){
 const current=++version;if(!host.value)return;
 try{
  if(!PlotModule)PlotModule=await import('@observablehq/plot');
  if(current!==version||!host.value)return;
  const Plot=PlotModule,rows=props.result.plotData.observations,two=props.result.plotData.meta.yLabel!=='';
  const chart=Plot.plot({width:Math.max(320,host.value.clientWidth||680),height:430,marginLeft:62,marginBottom:52,x:{label:props.result.plotData.meta.xLabel,grid:true},...(two?{y:{label:props.result.plotData.meta.yLabel,grid:true}}:{y:{axis:null}}),marks:[Plot.ruleX([0],{strokeOpacity:.35}),...(two?[Plot.ruleY([0],{strokeOpacity:.35})]:[]),Plot.dot(rows,{x:'x',y:two?'y':()=>0,r:4.5,fill:'#2563eb',fillOpacity:.78,title:d=>d.label}),Plot.text(rows,{x:'x',y:two?'y':()=>0,text:'label',dy:-9,fontSize:11})]});
  if(current!==version||!host.value){chart.remove();return;}host.value.replaceChildren(chart);
 }catch(error){if(current===version&&host.value)host.value.textContent=error.message;}
}
watch(()=>[props.result,props.locale],render,{flush:'post'});onMounted(render);onBeforeUnmount(()=>{version++;host.value?.replaceChildren();});
</script>
<template>
<section class="multidimensional-scaling-results">
 <h3>{{t('title')}}</h3><p>{{result.displayFormula}} · {{result.nObs}} / {{result.nInput}}</p>
 <h4>{{t('plot')}}</h4><div ref="host" class="multivariate-plot" role="img" :aria-label="t('plot')"></div>
 <h4>{{t('gof')}}</h4><dl class="manova-meta"><dt>{{t('gof1')}}</dt><dd>{{fmt(result.fit.GOF[0]*100)}}%</dd><dt>{{t('gof2')}}</dt><dd>{{fmt(result.fit.GOF[1]*100)}}%</dd><dt>{{t('constant')}}</dt><dd>{{fmt(result.fit.ac)}}</dd></dl>
 <h4>{{t('eigenvalues')}}</h4><div class="table-scroll"><table class="manova-table"><thead><tr><th>#</th><th>{{t('eigenvalues')}}</th></tr></thead><tbody><tr v-for="(value,index) in result.fit.eig" :key="index"><th scope="row">{{index+1}}</th><td>{{fmt(value)}}</td></tr></tbody></table></div>
 <section v-if="result.warnings.length" class="manova-warnings" role="status"><h4>{{t('warnings')}}</h4><ul><li v-for="warning in result.warnings" :key="warning">{{warning}}</li></ul></section>
</section>
</template>
