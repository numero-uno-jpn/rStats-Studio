<script setup>
import { computed } from 'vue';
import ResultFigure from './ResultFigure.vue';
import { ordinalProbabilitiesSpec } from '../charts/ordinal-regression.js';
import { warningText } from '../services/engine-warnings.js';
const props=defineProps({result:{type:Object,required:true},locale:{type:String,default:'en'}});
const labels={
 en:{title:'Ordinal regression',probabilities:'Predicted category probabilities',category:'Category',probability:'Probability',cumulative:'Cumulative probability',converged:'Converged',yes:'Yes',no:'No',n:'Observations',warnings:'Warnings'},
 ja:{title:'順序回帰',probabilities:'カテゴリ予測確率',category:'カテゴリ',probability:'確率',cumulative:'累積確率',converged:'収束',yes:'はい',no:'いいえ',n:'観測数',warnings:'警告'},
 zh:{title:'有序回归',probabilities:'类别预测概率',category:'类别',probability:'概率',cumulative:'累积概率',converged:'收敛',yes:'是',no:'否',n:'观测数',warnings:'警告'},
 ko:{title:'순서형 회귀',probabilities:'범주 예측 확률',category:'범주',probability:'확률',cumulative:'누적 확률',converged:'수렴',yes:'예',no:'아니요',n:'관측치 수',warnings:'경고'},
 es:{title:'Regresión ordinal',probabilities:'Probabilidades de categorías predichas',category:'Categoría',probability:'Probabilidad',cumulative:'Probabilidad acumulada',converged:'Convergencia',yes:'Sí',no:'No',n:'Observaciones',warnings:'Advertencias'},
 de:{title:'Ordinale Regression',probabilities:'Vorhergesagte Kategorienwahrscheinlichkeiten',category:'Kategorie',probability:'Wahrscheinlichkeit',cumulative:'Kumulative Wahrscheinlichkeit',converged:'Konvergiert',yes:'Ja',no:'Nein',n:'Beobachtungen',warnings:'Warnungen'},
 fr:{title:'Régression ordinale',probabilities:'Probabilités des catégories prédites',category:'Catégorie',probability:'Probabilité',cumulative:'Probabilité cumulée',converged:'Convergence',yes:'Oui',no:'Non',n:'Observations',warnings:'Avertissements'},
 'pt-BR':{title:'Regressão ordinal',probabilities:'Probabilidades previstas das categorias',category:'Categoria',probability:'Probabilidade',cumulative:'Probabilidade acumulada',converged:'Convergência',yes:'Sim',no:'Não',n:'Observações',warnings:'Avisos'}
};
const t=k=>(labels[props.locale]||labels.en)[k];
const fmt=v=>Number.isFinite(v)?new Intl.NumberFormat(props.locale,{maximumFractionDigits:5}).format(v):'—';
const numeric=computed(()=>typeof props.result.plotData.layers.curves[0]?.x==='number');
const yLabel=computed(()=>props.result.plotData.meta.yLabel==='Cumulative probability'?t('cumulative'):t('probability'));
const chartSpec=computed(()=>{
 const curves=props.result.plotData.layers.curves.map((row)=>({...row,probLabel:fmt(row.prob)}));
 const data={curves,numeric:numeric.value,labels:{x:props.result.plotVariableName||props.result.plotData.meta.xLabel,y:yLabel.value,category:t('category')}};
 return (Plot,context)=>ordinalProbabilitiesSpec(Plot,context,data);
});
const chartTable=computed(()=>({
 columns:[
  {key:'category',label:t('category')},
  {key:'x',label:props.result.plotVariableName||props.result.plotData.meta.xLabel},
  {key:'prob',label:yLabel.value},
 ],
 rows:props.result.plotData.layers.curves,
}));
</script>
<template>
<section class="ordinal-regression-results">
 <h3>{{t('title')}}</h3><p>{{result.displayFormula}} · {{t('n')}}: {{result.nObs}} · {{t('converged')}}: {{result.fit.converged?t('yes'):t('no')}}</p>
 <h4>{{t('probabilities')}}</h4><ResultFigure figure-id="ordinal-probabilities" shape="standard" :spec="chartSpec" :title="t('probabilities')" :table="chartTable" :locale="locale" host-class="multivariate-plot" filename="ordinal-probabilities" />
 <section v-if="result.warnings.length" class="manova-warnings" role="status"><h4>{{t('warnings')}}</h4><ul><li v-for="w in result.warnings" :key="w">{{ warningText(w, locale) }}</li></ul></section>
</section>
</template>
