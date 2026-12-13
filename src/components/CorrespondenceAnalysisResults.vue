<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
const props = defineProps({ result: { type: Object, required: true }, locale: { type: String, default: 'en' } });
const mapHost = ref(null);
const screeHost = ref(null);
let PlotModule = null;
let version = 0;
const copy = {
  en:{title:'Correspondence analysis',map:'Row and column map',scree:'Principal inertia',observations:'Observations used',omitted:'Rows omitted',warnings:'Warnings',row:'Row',column:'Column',rowSummary:'Row category summary',columnSummary:'Column category summary'},
  ja:{title:'対応分析',map:'行・列カテゴリのマップ',scree:'主慣性',observations:'解析に使用した観測数',omitted:'除外行数',warnings:'警告',row:'行',column:'列',rowSummary:'行类别摘要',columnSummary:'列类别摘要',rowSummary:'行カテゴリの要約',columnSummary:'列カテゴリの要約'},
  zh:{title:'对应分析',map:'行与列类别图',scree:'主惯量',observations:'使用的观测数',omitted:'排除行数',warnings:'警告',row:'行',column:'列'},
  ko:{title:'대응 분석',map:'행 및 열 범주 지도',scree:'주 관성',observations:'분석에 사용된 관측치',omitted:'제외된 행',warnings:'경고',row:'행',column:'열',rowSummary:'행 범주 요약',columnSummary:'열 범주 요약'},
  es:{title:'Análisis de correspondencias',map:'Mapa de filas y columnas',scree:'Inercia principal',observations:'Observaciones utilizadas',omitted:'Filas excluidas',warnings:'Advertencias',row:'Fila',column:'Columna',rowSummary:'Resumen de categorías de fila',columnSummary:'Resumen de categorías de columna'},
  de:{title:'Korrespondenzanalyse',map:'Zeilen- und Spaltenkarte',scree:'Hauptträgheit',observations:'Verwendete Beobachtungen',omitted:'Ausgeschlossene Zeilen',warnings:'Warnungen',row:'Zeile',column:'Spalte',rowSummary:'Zusammenfassung der Zeilenkategorien',columnSummary:'Zusammenfassung der Spaltenkategorien'},
  fr:{title:'Analyse des correspondances',map:'Carte des lignes et colonnes',scree:'Inertie principale',observations:'Observations utilisées',omitted:'Lignes exclues',warnings:'Avertissements',row:'Ligne',column:'Colonne',rowSummary:'Résumé des catégories de lignes',columnSummary:'Résumé des catégories de colonnes'},
  'pt-BR':{title:'Análise de correspondência',map:'Mapa de linhas e colunas',scree:'Inércia principal',observations:'Observações utilizadas',omitted:'Linhas excluídas',warnings:'Avisos',row:'Linha',column:'Coluna',rowSummary:'Resumo das categorias de linha',columnSummary:'Resumo das categorias de coluna'},
};
function t(key){return (copy[props.locale]||copy.en)[key];}
function fmt(value){return Number.isFinite(value)?new Intl.NumberFormat(props.locale,{maximumFractionDigits:4}).format(value):'—';}
async function render(){
 const current=++version;
 if(!mapHost.value)return;
 try{
  if(!PlotModule)PlotModule=await import('@observablehq/plot');
  if(current!==version||!mapHost.value)return;
  const Plot=PlotModule;
  const rows=props.result.plotData.rows.map(d=>({...d,side:t('row')}));
  const columns=props.result.plotData.columns.map(d=>({...d,side:t('column')}));
  const all=[...rows,...columns];
  const two=props.result.plotData.meta.yLabel!=='';
  const map=Plot.plot({
   width:Math.max(320,mapHost.value.clientWidth||680),height:430,marginLeft:62,marginBottom:52,
   color:{legend:true,label:t('map')},
   x:{label:props.result.plotData.meta.xLabel,grid:true},
   ...(two?{y:{label:props.result.plotData.meta.yLabel,grid:true}}:{y:{axis:null}}),
   marks:[
    Plot.ruleX([0],{strokeOpacity:.35}),
    ...(two?[Plot.ruleY([0],{strokeOpacity:.35})]:[]),
    Plot.dot(rows,{x:'x',y:two?'y':()=>0,fill:'side',symbol:'circle',r:5,title:'label'}),
    Plot.dot(columns,{x:'x',y:two?'y':()=>0,fill:'side',symbol:'diamond',r:5,title:'label'}),
    Plot.text(all,{x:'x',y:two?'y':()=>0,text:'label',dy:-9,fontSize:11}),
   ],
  });
  if(current!==version||!mapHost.value){map.remove();return;}
  mapHost.value.replaceChildren(map);
  const screeData=props.result.summary.scree.values.map(row=>({dimension:'Dim '+row[0],inertia:row[1],percent:row[2]}));
  const scree=Plot.plot({
   width:Math.max(320,screeHost.value?.clientWidth||680),height:250,marginLeft:62,marginBottom:45,
   x:{label:'Dimension'},y:{label:t('scree'),grid:true},
   marks:[Plot.barY(screeData,{x:'dimension',y:'inertia',title:d=>d.percent.toFixed(2)+'%'})],
  });
  if(current!==version||!screeHost.value){scree.remove();return;}
  screeHost.value.replaceChildren(scree);
 }catch(error){if(current===version&&mapHost.value)mapHost.value.textContent=error.message;}
}
watch(()=>[props.result,props.locale],render,{flush:'post'});
onMounted(render);
onBeforeUnmount(()=>{version++;mapHost.value?.replaceChildren();screeHost.value?.replaceChildren();});
</script>
<template>
<section class="correspondence-analysis-results">
 <h3>{{t('title')}}</h3>
 <p>{{result.displayFormula}} · {{t('observations')}}: {{result.nObs}} / {{result.nInput}} · {{t('omitted')}}: {{result.omittedRows}}</p>
 <h4>{{t('map')}}</h4><div ref="mapHost" class="multivariate-plot" role="img" :aria-label="t('map')"></div>
 <h4>{{t('scree')}}</h4><div ref="screeHost" class="multivariate-plot" role="img" :aria-label="t('scree')"></div>
 <h4>{{t('rowSummary')}}</h4>
 <div class="table-scroll"><table class="manova-table"><thead><tr><th>{{t('row')}}</th><th v-for="column in result.summary.rows.cols" :key="column">{{column}}</th></tr></thead><tbody><tr v-for="(name,index) in result.summary.rows.rows" :key="name"><th scope="row">{{name}}</th><td v-for="(value,j) in result.summary.rows.values[index]" :key="j">{{fmt(value)}}</td></tr></tbody></table></div>
 <h4>{{t('columnSummary')}}</h4>
 <div class="table-scroll"><table class="manova-table"><thead><tr><th>{{t('column')}}</th><th v-for="column in result.summary.columns.cols" :key="column">{{column}}</th></tr></thead><tbody><tr v-for="(name,index) in result.summary.columns.rows" :key="name"><th scope="row">{{name}}</th><td v-for="(value,j) in result.summary.columns.values[index]" :key="j">{{fmt(value)}}</td></tr></tbody></table></div>
 <section v-if="result.warnings.length" class="manova-warnings" role="status"><h4>{{t('warnings')}}</h4><ul><li v-for="warning in result.warnings" :key="warning">{{warning}}</li></ul></section>
</section>
</template>
