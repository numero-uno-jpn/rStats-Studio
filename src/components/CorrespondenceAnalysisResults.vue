<script setup>
import { figureWords } from '../i18n/figure-words.js';
import { computed } from 'vue';
import ResultFigure from './ResultFigure.vue';
import { COLOURS, X_RANGE, Y_AXIS } from '../charts/figure-look.js';
import { correspondenceMapSpec, screePlotSpec } from '../charts/correspondence-analysis.js';
import { warningText } from '../services/engine-warnings.js';
const props = defineProps({ result: { type: Object, required: true }, locale: { type: String, default: 'en' } });
const copy = {
  en:{title:'Correspondence analysis',map:'Row and column map',scree:'Principal inertia',observations:'Observations used',omitted:'Rows omitted',warnings:'Warnings',row:'Row',column:'Column',rowSummary:'Row category summary',columnSummary:'Column category summary'},
  ja:{title:'対応分析',map:'行・列カテゴリのマップ',scree:'主慣性',observations:'解析に使用した観測数',omitted:'除外行数',warnings:'警告',row:'行',column:'列',rowSummary:'行カテゴリの要約',columnSummary:'列カテゴリの要約'},
  zh:{title:'对应分析',map:'行与列类别图',scree:'主惯量',observations:'使用的观测数',omitted:'排除行数',warnings:'警告',row:'行',column:'列',rowSummary:'行类别摘要',columnSummary:'列类别摘要'},
  ko:{title:'대응 분석',map:'행 및 열 범주 지도',scree:'주 관성',observations:'분석에 사용된 관측치',omitted:'제외된 행',warnings:'경고',row:'행',column:'열',rowSummary:'행 범주 요약',columnSummary:'열 범주 요약'},
  es:{title:'Análisis de correspondencias',map:'Mapa de filas y columnas',scree:'Inercia principal',observations:'Observaciones utilizadas',omitted:'Filas excluidas',warnings:'Advertencias',row:'Fila',column:'Columna',rowSummary:'Resumen de categorías de fila',columnSummary:'Resumen de categorías de columna'},
  de:{title:'Korrespondenzanalyse',map:'Zeilen- und Spaltenkarte',scree:'Hauptträgheit',observations:'Verwendete Beobachtungen',omitted:'Ausgeschlossene Zeilen',warnings:'Warnungen',row:'Zeile',column:'Spalte',rowSummary:'Zusammenfassung der Zeilenkategorien',columnSummary:'Zusammenfassung der Spaltenkategorien'},
  fr:{title:'Analyse des correspondances',map:'Carte des lignes et colonnes',scree:'Inertie principale',observations:'Observations utilisées',omitted:'Lignes exclues',warnings:'Avertissements',row:'Ligne',column:'Colonne',rowSummary:'Résumé des catégories de lignes',columnSummary:'Résumé des catégories de colonnes'},
  'pt-BR':{title:'Análise de correspondência',map:'Mapa de linhas e colunas',scree:'Inércia principal',observations:'Observações utilizadas',omitted:'Linhas excluídas',warnings:'Avisos',row:'Linha',column:'Coluna',rowSummary:'Resumo das categorias de linha',columnSummary:'Resumo das categorias de coluna'},
};
function t(key){return (copy[props.locale]||copy.en)[key];}
function fmt(value){return Number.isFinite(value)?new Intl.NumberFormat(props.locale,{maximumFractionDigits:4}).format(value):'—';}
const two=computed(()=>props.result.plotData.meta.yLabel!=='');
const mapChartSpec=computed(()=>{
 const rows=props.result.plotData.rows.map(d=>({...d,side:t('row')}));
 const columns=props.result.plotData.columns.map(d=>({...d,side:t('column')}));
 const points=[...rows,...columns];
 const labels={x:props.result.plotData.meta.xLabel,y:props.result.plotData.meta.yLabel,row:t('row'),column:t('column'),map:t('map')};
 const data={rows,columns,points,two:two.value,labels};
 return (Plot,context)=>correspondenceMapSpec(Plot,context,data);
});
const mapChartTable=computed(()=>({
 columns:[
  {key:'side',label:t('map')},
  {key:'label',label:t('row')},
  {key:'x',label:props.result.plotData.meta.xLabel},
  ...(two.value?[{key:'y',label:props.result.plotData.meta.yLabel}]:[]),
 ],
 rows:[...props.result.plotData.rows.map(d=>({...d,side:t('row')})),...props.result.plotData.columns.map(d=>({...d,side:t('column')}))],
}));
const screeChartSpec=computed(()=>{
 const bars=props.result.summary.scree.values.map(row=>({dimension:'Dim '+row[0],inertia:row[1],percent:row[2]}));
 const labels={x:figureWords(props.locale)('dimension'),y:t('scree')};
 const data={bars,labels};
 return (Plot,context)=>screePlotSpec(Plot,context,data);
});
const screeChartTable=computed(()=>({
 columns:[{key:'dimension',label:figureWords(props.locale)('dimension')},{key:'inertia',label:t('scree')},{key:'percent',label:'%'}],
 rows:props.result.summary.scree.values.map(row=>({dimension:'Dim '+row[0],inertia:row[1],percent:row[2]})),
}));
</script>
<template>
<section class="correspondence-analysis-results">
 <h3>{{t('title')}}</h3>
 <p>{{result.displayFormula}} · {{t('observations')}}: {{result.nObs}} / {{result.nInput}} · {{t('omitted')}}: {{result.omittedRows}}</p>
 <h4>{{t('map')}}</h4><ResultFigure figure-id="correspondence-map" shape="standard" :without="['lineWidth', ...(two ? [] : Y_AXIS)]" :spec="mapChartSpec" :title="t('map')" :table="mapChartTable" :locale="locale" host-class="multivariate-plot" filename="correspondence-map" />
 <h4>{{t('scree')}}</h4><ResultFigure figure-id="correspondence-scree" shape="panel" :without="[...COLOURS, ...X_RANGE, 'pointSize', 'lineWidth']" :spec="screeChartSpec" :title="t('scree')" :table="screeChartTable" :locale="locale" host-class="multivariate-plot" filename="correspondence-scree" />
 <h4>{{t('rowSummary')}}</h4>
 <div class="table-scroll"><table class="manova-table"><thead><tr><th>{{t('row')}}</th><th v-for="column in result.summary.rows.cols" :key="column">{{column}}</th></tr></thead><tbody><tr v-for="(name,index) in result.summary.rows.rows" :key="name"><th scope="row">{{name}}</th><td v-for="(value,j) in result.summary.rows.values[index]" :key="j">{{fmt(value)}}</td></tr></tbody></table></div>
 <h4>{{t('columnSummary')}}</h4>
 <div class="table-scroll"><table class="manova-table"><thead><tr><th>{{t('column')}}</th><th v-for="column in result.summary.columns.cols" :key="column">{{column}}</th></tr></thead><tbody><tr v-for="(name,index) in result.summary.columns.rows" :key="name"><th scope="row">{{name}}</th><td v-for="(value,j) in result.summary.columns.values[index]" :key="j">{{fmt(value)}}</td></tr></tbody></table></div>
 <section v-if="result.warnings.length" class="manova-warnings" role="status"><h4>{{t('warnings')}}</h4><ul><li v-for="warning in result.warnings" :key="warning">{{ warningText(warning, locale) }}</li></ul></section>
</section>
</template>
