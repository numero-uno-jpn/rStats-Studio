<script setup>
import { onMounted, onBeforeUnmount, ref, watch } from 'vue';
const props=defineProps({result:{type:Object,required:true},locale:{type:String,default:'en'}});
const host=ref(null);let Plot=null,version=0;
const labels={
 en:{title:'Ordinal logistic regression',probabilities:'Predicted category probabilities',coefficients:'Slope and threshold estimates',category:'Category',probability:'Probability',cumulative:'Cumulative probability',logLik:'Log likelihood',aic:'AIC',bic:'BIC',converged:'Converged',yes:'Yes',no:'No',n:'Observations',warnings:'Warnings'},
 ja:{title:'順序ロジスティック回帰',probabilities:'カテゴリ予測確率',coefficients:'回帰係数と閾値',category:'カテゴリ',probability:'確率',cumulative:'累積確率',logLik:'対数尤度',aic:'AIC',bic:'BIC',converged:'収束',yes:'はい',no:'いいえ',n:'観測数',warnings:'警告'},
 zh:{title:'有序Logistic回归',probabilities:'类别预测概率',coefficients:'斜率与阈值估计',category:'类别',probability:'概率',cumulative:'累积概率',logLik:'对数似然',aic:'AIC',bic:'BIC',converged:'收敛',yes:'是',no:'否',n:'观测数',warnings:'警告'},
 ko:{title:'순서형 로지스틱 회귀',probabilities:'범주 예측 확률',coefficients:'기울기 및 임계값 추정',category:'범주',probability:'확률',cumulative:'누적 확률',logLik:'로그 우도',aic:'AIC',bic:'BIC',converged:'수렴',yes:'예',no:'아니요',n:'관측치 수',warnings:'경고'},
 es:{title:'Regresión logística ordinal',probabilities:'Probabilidades de categorías predichas',coefficients:'Estimaciones de pendientes y umbrales',category:'Categoría',probability:'Probabilidad',cumulative:'Probabilidad acumulada',logLik:'Log-verosimilitud',aic:'AIC',bic:'BIC',converged:'Convergencia',yes:'Sí',no:'No',n:'Observaciones',warnings:'Advertencias'},
 de:{title:'Ordinale logistische Regression',probabilities:'Vorhergesagte Kategorienwahrscheinlichkeiten',coefficients:'Steigungs- und Schwellenwerte',category:'Kategorie',probability:'Wahrscheinlichkeit',cumulative:'Kumulative Wahrscheinlichkeit',logLik:'Log-Likelihood',aic:'AIC',bic:'BIC',converged:'Konvergiert',yes:'Ja',no:'Nein',n:'Beobachtungen',warnings:'Warnungen'},
 fr:{title:'Régression logistique ordinale',probabilities:'Probabilités des catégories prédites',coefficients:'Estimations des pentes et seuils',category:'Catégorie',probability:'Probabilité',cumulative:'Probabilité cumulée',logLik:'Log-vraisemblance',aic:'AIC',bic:'BIC',converged:'Convergence',yes:'Oui',no:'Non',n:'Observations',warnings:'Avertissements'},
 'pt-BR':{title:'Regressão logística ordinal',probabilities:'Probabilidades previstas das categorias',coefficients:'Estimativas de inclinações e limiares',category:'Categoria',probability:'Probabilidade',cumulative:'Probabilidade acumulada',logLik:'Log-verossimilhança',aic:'AIC',bic:'BIC',converged:'Convergência',yes:'Sim',no:'Não',n:'Observações',warnings:'Avisos'}
};
const t=k=>(labels[props.locale]||labels.en)[k];
const fmt=v=>Number.isFinite(v)?new Intl.NumberFormat(props.locale,{maximumFractionDigits:5}).format(v):'—';
async function render(){
 const current=++version;if(!host.value)return;
 try{
  if(!Plot)Plot=await import('@observablehq/plot');
  if(current!==version||!host.value)return;
  const curves=props.result.plotData.layers.curves;
  const numeric=typeof curves[0]?.x==='number';
  const marks=[...(numeric?[Plot.line(curves,{x:'x',y:'prob',z:'category',stroke:'category',strokeWidth:2})]:[]),Plot.dot(curves,{x:'x',y:'prob',fill:'category',r:3,opacity:.7,title:d=>d.category+' · '+fmt(d.prob)})];
  const yLabel=props.result.plotData.meta.yLabel==='Cumulative probability'?t('cumulative'):t('probability');
  const svg=Plot.plot({width:Math.max(320,host.value.clientWidth||680),height:380,marginLeft:60,marginBottom:48,color:{legend:true,label:t('category')},x:{label:props.result.plotVariableName||props.result.plotData.meta.xLabel,grid:numeric},y:{label:yLabel,domain:[0,1],grid:true},marks});
  svg.setAttribute('role','img');svg.setAttribute('aria-label',t('probabilities'));host.value.replaceChildren(svg);
 }catch(e){if(current===version&&host.value)host.value.textContent=e.message||String(e);}
}
watch(()=>[props.result,props.locale],render,{flush:'post'});onMounted(render);onBeforeUnmount(()=>{version++;});
</script>
<template>
<section class="ordinal-regression-results">
 <h3>{{t('title')}}</h3><p>{{result.displayFormula}} · {{t('n')}}: {{result.nObs}} · {{t('converged')}}: {{result.fit.converged?t('yes'):t('no')}}</p>
 <dl class="manova-meta"><dt>{{t('logLik')}}</dt><dd>{{fmt(result.fit.logLik)}}</dd><dt>{{t('aic')}}</dt><dd>{{fmt(result.fit.aic)}}</dd><dt>{{t('bic')}}</dt><dd>{{fmt(result.fit.bic)}}</dd></dl>
 <h4>{{t('probabilities')}}</h4><div ref="host" class="multivariate-plot" role="img" :aria-label="t('probabilities')"></div>
 <h4>{{t('coefficients')}}</h4><div class="table-scroll"><table class="manova-table"><thead><tr><th>{{t('coefficients')}}</th><th v-for="c in result.summary.columns" :key="c">{{c}}</th></tr></thead><tbody><tr v-for="(name,i) in result.summary.rows" :key="name"><th scope="row">{{name}}</th><td v-for="(v,j) in result.summary.values[i]" :key="j">{{fmt(v)}}</td></tr></tbody></table></div>
 <section v-if="result.warnings.length" class="manova-warnings" role="status"><h4>{{t('warnings')}}</h4><ul><li v-for="w in result.warnings" :key="w">{{w}}</li></ul></section>
</section>
</template>
