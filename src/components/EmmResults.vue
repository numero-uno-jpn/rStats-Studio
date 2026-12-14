<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';

const props = defineProps({
  result: { type:Object, required:true },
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
const meansHost=ref(null), interactionHost=ref(null);
const rows=computed(()=>props.result?.plotData?.layers?.means??[]);
const columns=computed(()=>props.result?.summary?.columns??[]);
const warnings=computed(()=>[...(props.result?.summary?.warnings??[]),...(props.result?.plotData?.meta?.warnings??[]),...(props.result?.interactionData?.meta?.warnings??[])]);
const messages=computed(()=>props.result?.summary?.messages??[]);
let PlotModule=null, renderVersion=0;
function number(value){
  if(value===null||value===undefined||value==='')return '—';
  const n=Number(value);
  return Number.isFinite(n)?new Intl.NumberFormat(props.locale,{maximumFractionDigits:4}).format(n):'—';
}
async function render(){
  const current=++renderVersion;
  if(!meansHost.value||!interactionHost.value)return;
  try{
    if(!PlotModule)PlotModule=await import('@observablehq/plot');
    if(current!==renderVersion)return;
    const Plot=PlotModule;
    const marks=[];
    if(rows.value.length){
      marks.push(Plot.ruleX(rows.value,{x1:'lower.CL',x2:'upper.CL',y:'pri.fac',stroke:'currentColor',strokeOpacity:0.7}));
      marks.push(Plot.dot(rows.value,{x:'the.emmean',y:'pri.fac',fill:'currentColor',r:4,title:d=>String(d['pri.fac'])+': '+number(d['the.emmean'])}));
    }
    const means=Plot.plot({
      width:Math.max(320,meansHost.value.clientWidth||700),
      height:Math.max(240,Math.min(560,rows.value.length*42+90)),
      marginLeft:130,marginBottom:54,grid:true,
      x:{label:t('estimate')},y:{label:null},
      marks,
    });
    means.setAttribute('role','img');
    means.setAttribute('aria-label',t('means'));
    meansHost.value.replaceChildren(means);
    meansHost.value.dataset.rendered='true';

    const lines=props.result?.interactionData?.layers?.lines??[];
    const interactionMarks=[];
    if(lines.length){
      interactionMarks.push(Plot.line(lines,{x:'xvar',y:'yvar',z:'tvar',stroke:'tvar',strokeWidth:2}));
      interactionMarks.push(Plot.dot(lines,{x:'xvar',y:'yvar',fill:'tvar',title:d=>String(d.tvar)+': '+number(d.yvar)}));
    }
    const interaction=Plot.plot({
      width:Math.max(320,interactionHost.value.clientWidth||700),
      height:320,marginLeft:72,marginBottom:58,grid:true,
      color:{legend:lines.some(row=>row.tvar!=='1')},
      x:{label:props.result?.interactionData?.meta?.xLabel||t('factor')},
      y:{label:props.result?.interactionData?.meta?.yLabel||t('estimate')},
      marks:interactionMarks,
    });
    interaction.setAttribute('role','img');
    interaction.setAttribute('aria-label',t('interaction'));
    interactionHost.value.replaceChildren(interaction);
    interactionHost.value.dataset.rendered='true';
  }catch(error){
    if(current===renderVersion){
      const message=error?.message||String(error);
      meansHost.value.textContent=message;
      interactionHost.value.textContent=message;
      meansHost.value.dataset.renderError=message;
      interactionHost.value.dataset.renderError=message;
    }
  }
}
watch(()=>[props.result,props.locale],render,{flush:'post'});
onMounted(render);
onBeforeUnmount(()=>{renderVersion+=1;});
</script>

<template>
  <section class="distribution-fit-panel emm-results" aria-labelledby="emm-results-title">
    <h3 id="emm-results-title">{{t('title')}}</h3>
    <div class="emm-results-grid">
      <section>
        <h4>{{t('means')}}</h4>
        <div ref="meansHost" class="emm-chart emm-means-chart"></div>
      </section>
      <section>
        <h4>{{t('interaction')}}</h4>
        <div ref="interactionHost" class="emm-chart emm-interaction-chart"></div>
      </section>
    </div>
    <div class="table-scroll">
      <table class="distribution-fit-table emm-summary-table">
        <thead><tr><th v-for="column in columns" :key="column">{{column}}</th></tr></thead>
        <tbody>
          <tr v-for="(row,index) in (props.result?.summary?.data?.[columns[0]]??[])" :key="index">
            <td v-for="column in columns" :key="column">{{typeof props.result.summary.data[column]?.[index]==='number'?number(props.result.summary.data[column][index]):props.result.summary.data[column]?.[index]??'—'}}</td>
          </tr>
        </tbody>
      </table>
    </div>
    <section v-if="messages.length" class="emm-messages"><h4>{{t('notes')}}</h4><ul><li v-for="(message,index) in messages" :key="index">{{message}}</li></ul></section>
    <section v-if="warnings.length" class="emm-warnings"><h4>{{t('warnings')}}</h4><ul><li v-for="(warning,index) in warnings" :key="index">{{warning}}</li></ul></section>
  </section>
</template>

<style scoped>
.emm-results-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1rem}
.emm-results-grid section{min-width:0}
.emm-results-grid h4{margin:.5rem 0}
.emm-chart{width:100%;min-height:250px;overflow:hidden}
.emm-chart :deep(svg){display:block;max-width:100%;height:auto}
.emm-summary-table{min-width:100%}
.emm-messages,.emm-warnings{margin-top:1rem}
@media(max-width:760px){.emm-results-grid{grid-template-columns:1fr}}
</style>
