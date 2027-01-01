<script setup>
import { computed } from 'vue';
import ResultFigure from './ResultFigure.vue';
import { Y_RANGE } from '../charts/figure-look.js';
import { ldaScoresSpec } from '../charts/lda.js';
import { warningText } from '../services/engine-warnings.js';
const props = defineProps({ result: { type: Object, required: true }, locale: { type: String, default: 'en' } });
const copy = {
  en:{title:'Linear discriminant analysis',scores:'Discriminant scores',means:'Class means',scaling:'Discriminant coefficients',posterior:'Posterior probabilities',crossValidation:'Leave-one-out predictions',observation:'Observation',actual:'Actual class',predicted:'Predicted class',group:'Class',oneDimension:'Only one discriminant dimension is available; observations are shown along LD1.',prior:'Prior probability',count:'Count',warnings:'Warnings',externalPrediction:'Predictions for new observations',newObservation:'New observation'},
  ja:{title:'線形判別分析',scores:'判別スコア',means:'群別平均',scaling:'判別係数',posterior:'事後確率',crossValidation:'1個抜き交差検証の予測',observation:'観測値',actual:'実際の群',predicted:'予測群',group:'群',oneDimension:'判別軸が1次元のため、LD1上に観測値を表示しています。',prior:'事前確率',count:'観測数',warnings:'警告',externalPrediction:'新しい観測値の予測',newObservation:'新規観測値'},
  zh:{title:'线性判别分析',scores:'判别得分',means:'类别均值',scaling:'判别系数',posterior:'后验概率',crossValidation:'留一法预测',observation:'观测值',actual:'实际类别',predicted:'预测类别',group:'类别',oneDimension:'仅有一个判别维度；观测值显示在LD1上。',prior:'先验概率',count:'数量',warnings:'警告',externalPrediction:'新观测值预测',newObservation:'新观测值'},
  ko:{title:'선형 판별 분석',scores:'판별 점수',means:'그룹 평균',scaling:'판별 계수',posterior:'사후 확률',crossValidation:'Leave-one-out 예측',observation:'관측값',actual:'실제 그룹',predicted:'예측 그룹',group:'그룹',oneDimension:'판별 차원이 하나이므로 관측값을 LD1에 표시합니다.',prior:'사전 확률',count:'개수',warnings:'경고',externalPrediction:'새 관측값 예측',newObservation:'새 관측값'},
  es:{title:'Análisis discriminante lineal',scores:'Puntuaciones discriminantes',means:'Medias por clase',scaling:'Coeficientes discriminantes',posterior:'Probabilidades posteriores',crossValidation:'Predicciones leave-one-out',observation:'Observación',actual:'Clase real',predicted:'Clase predicha',group:'Clase',oneDimension:'Solo hay una dimensión discriminante; las observaciones se muestran en LD1.',prior:'Probabilidad previa',count:'Recuento',warnings:'Advertencias',externalPrediction:'Predicciones para nuevas observaciones',newObservation:'Nueva observación'},
  de:{title:'Lineare Diskriminanzanalyse',scores:'Diskriminanzwerte',means:'Gruppenmittelwerte',scaling:'Diskriminanzkoeffizienten',posterior:'Posterior-Wahrscheinlichkeiten',crossValidation:'Leave-one-out-Vorhersagen',observation:'Beobachtung',actual:'Tatsächliche Gruppe',predicted:'Vorhergesagte Gruppe',group:'Gruppe',oneDimension:'Es ist nur eine Diskriminanzdimension verfügbar; Beobachtungen werden auf LD1 gezeigt.',prior:'Prior-Wahrscheinlichkeit',count:'Anzahl',warnings:'Warnungen',externalPrediction:'Vorhersagen für neue Beobachtungen',newObservation:'Neue Beobachtung'},
  fr:{title:'Analyse discriminante linéaire',scores:'Scores discriminants',means:'Moyennes par classe',scaling:'Coefficients discriminants',posterior:'Probabilités a posteriori',crossValidation:'Prédictions leave-one-out',observation:'Observation',actual:'Classe réelle',predicted:'Classe prédite',group:'Classe',oneDimension:'Une seule dimension discriminante est disponible ; les observations sont affichées sur LD1.',prior:'Probabilité a priori',count:'Effectif',warnings:'Avertissements',externalPrediction:'Prédictions pour de nouvelles observations',newObservation:'Nouvelle observation'},
  'pt-BR':{title:'Análise discriminante linear',scores:'Escores discriminantes',means:'Médias por classe',scaling:'Coeficientes discriminantes',posterior:'Probabilidades posteriores',crossValidation:'Previsões leave-one-out',observation:'Observação',actual:'Classe real',predicted:'Classe prevista',group:'Classe',oneDimension:'Há apenas uma dimensão discriminante; as observações são exibidas em LD1.',prior:'Probabilidade prévia',count:'Contagem',warnings:'Avisos',externalPrediction:'Previsões para novas observações',newObservation:'Nova observação'}
};
// The analysis names a category after its column.
function termName(name){return props.result.terms?.find((term)=>term.key===name)?.name??name;}
function t(key){return (copy[props.locale]||copy.en)[key];}
function fmt(value){return Number.isFinite(value)?new Intl.NumberFormat(props.locale,{maximumFractionDigits:5}).format(value):'—';}
const two=computed(()=>props.result.scoreColumns.length>1);
const chartSpec=computed(()=>{
 const data={rows:props.result.plotData.scores,two:two.value,labels:{x:props.result.plotData.meta.xLabel,y:props.result.plotData.meta.yLabel,group:t('group')}};
 return (Plot,context)=>ldaScoresSpec(Plot,context,data);
});
const chartTable=computed(()=>({
 columns:[
  {key:'label',label:t('observation')},
  {key:'group',label:t('group')},
  {key:'x',label:props.result.plotData.meta.xLabel},
  ...(two.value?[{key:'y',label:props.result.plotData.meta.yLabel}]:[]),
  {key:'predicted',label:t('predicted')},
 ],
 rows:props.result.plotData.scores,
}));
</script>
<template>
<section class="multivariate-lda-results">
 <h3>{{t('title')}}</h3><p>{{result.displayFormula}} · {{result.nObs}} / {{result.nInput}}</p>
 <h4>{{t('scores')}}</h4><ResultFigure figure-id="lda-scores" shape="standard" :without="['lineWidth', ...(result.scoreColumns.length === 1 ? Y_RANGE : [])]" :spec="chartSpec" :title="t('scores')" :table="chartTable" :locale="locale" host-class="multivariate-plot" filename="lda-scores" />
 <p v-if="result.scoreColumns.length===1" class="field-hint">{{t('oneDimension')}}</p>
 <section class="manova-test"><h4>{{t('means')}}</h4><div class="table-scroll"><table class="manova-table"><thead><tr><th>{{t('group')}}</th><th>{{t('count')}}</th><th>{{t('prior')}}</th><th v-for="name in result.fit.means.cols" :key="name">{{termName(name)}}</th></tr></thead><tbody><tr v-for="(name,i) in result.fit.lev" :key="name"><th scope="row">{{name}}</th><td>{{result.fit.counts[i]}}</td><td>{{fmt(result.fit.prior[i])}}</td><td v-for="(value,j) in result.fit.means.values[i]" :key="j">{{fmt(value)}}</td></tr></tbody></table></div></section>
 <section class="manova-test"><h4>{{t('scaling')}}</h4><div class="table-scroll"><table class="manova-table"><thead><tr><th>{{t('observation')}}</th><th v-for="name in result.fit.scaling.cols" :key="name">{{name}}</th></tr></thead><tbody><tr v-for="(name,i) in result.fit.scaling.rows" :key="name"><th scope="row">{{termName(name)}}</th><td v-for="(value,j) in result.fit.scaling.values[i]" :key="j">{{fmt(value)}}</td></tr></tbody></table></div></section>
 <section class="manova-test"><h4>{{t('posterior')}}</h4><div class="table-scroll"><table class="manova-table"><thead><tr><th>{{t('observation')}}</th><th v-for="name in result.prediction.posterior.cols" :key="name">{{name}}</th></tr></thead><tbody><tr v-for="(row,i) in result.prediction.posterior.values" :key="i"><th scope="row">{{result.plotData.scores[i]?.label||i+1}}</th><td v-for="(value,j) in row" :key="j">{{fmt(value)}}</td></tr></tbody></table></div></section>
 <section v-if="result.cv" class="manova-test"><h4>{{t('crossValidation')}}</h4><div class="table-scroll"><table class="manova-table"><thead><tr><th>{{t('observation')}}</th><th>{{t('actual')}}</th><th>{{t('predicted')}}</th><th v-for="name in result.cv.posterior.cols" :key="name">{{name}}</th></tr></thead><tbody><tr v-for="(predicted,i) in result.cv.class" :key="i"><th scope="row">{{result.plotData.scores[i]?.label||i+1}}</th><td>{{result.plotData.scores[i]?.group}}</td><td>{{predicted}}</td><td v-for="(value,j) in result.cv.posterior.values[i]" :key="j">{{fmt(value)}}</td></tr></tbody></table></div></section>
 <section v-if="result.warnings?.length" class="manova-warnings" role="status"><h4>{{t('warnings')}}</h4><ul><li v-for="warning in result.warnings" :key="warning">{{ warningText(warning, locale) }}</li></ul></section>
 <section v-if="result.externalPrediction" class="manova-test"><h4>{{t('externalPrediction')}}</h4><div class="table-scroll"><table class="manova-table"><thead><tr><th>{{t('newObservation')}}</th><th>{{t('predicted')}}</th><th v-for="name in result.externalPrediction.posterior.cols" :key="name">{{name}}</th></tr></thead><tbody><tr v-for="row in result.externalPredictionRows" :key="row.observation"><th scope="row">{{row.observation}}</th><td>{{row.predicted || '—'}}</td><td v-for="(value,j) in row.probabilities" :key="j">{{fmt(value)}}</td></tr></tbody></table></div></section>
</section>
</template>
