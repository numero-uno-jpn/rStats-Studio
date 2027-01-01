<script setup>
import { computed } from 'vue';
import ResultFigure from './ResultFigure.vue';
import { COLOURS, Y_AXIS } from '../charts/figure-look.js';
import { mdsConfigurationSpec } from '../charts/mds.js';
import { warningText } from '../services/engine-warnings.js';
const props=defineProps({result:{type:Object,required:true},locale:{type:String,default:'en'}});
const copy={
 en:{title:'Classical multidimensional scaling',plot:'MDS configuration',warnings:'Warnings'},
 ja:{title:'古典的多次元尺度構成法（MDS）',plot:'MDS配置図',warnings:'警告'},
 zh:{title:'经典多维尺度分析',plot:'MDS配置图',warnings:'警告'},
 ko:{title:'고전적 다차원 척도법(MDS)',plot:'MDS 배치도',warnings:'경고'},
 es:{title:'Escalamiento multidimensional clásico',plot:'Configuración MDS',warnings:'Advertencias'},
 de:{title:'Klassische multidimensionale Skalierung',plot:'MDS-Konfiguration',warnings:'Warnungen'},
 fr:{title:'Échelonnement multidimensionnel classique',plot:'Configuration MDS',warnings:'Avertissements'},
 'pt-BR':{title:'Escalonamento multidimensional clássico',plot:'Configuração MDS',warnings:'Avisos'}
};
function t(key){return (copy[props.locale]||copy.en)[key];}
const two=computed(()=>props.result.plotData.meta.yLabel!=='');
const chartSpec=computed(()=>{
 const data={rows:props.result.plotData.observations,two:two.value,labels:{x:props.result.plotData.meta.xLabel,y:props.result.plotData.meta.yLabel}};
 return (Plot,context)=>mdsConfigurationSpec(Plot,context,data);
});
const chartTable=computed(()=>({
 columns:[
  {key:'label',label:t('plot')},
  {key:'x',label:props.result.plotData.meta.xLabel},
  ...(two.value?[{key:'y',label:props.result.plotData.meta.yLabel}]:[]),
 ],
 rows:props.result.plotData.observations,
}));
</script>
<template>
<section class="multidimensional-scaling-results">
 <h3>{{t('title')}}</h3><p>{{result.displayFormula}} · {{result.nObs}} / {{result.nInput}}</p>
 <h4>{{t('plot')}}</h4><ResultFigure figure-id="mds-configuration" shape="standard" :without="[...COLOURS, 'lineWidth', ...(two ? [] : Y_AXIS)]" :spec="chartSpec" :title="t('plot')" :table="chartTable" :locale="locale" host-class="multivariate-plot" filename="mds-configuration" />
 <section v-if="result.warnings.length" class="manova-warnings" role="status"><h4>{{t('warnings')}}</h4><ul><li v-for="warning in result.warnings" :key="warning">{{ warningText(warning, locale) }}</li></ul></section>
</section>
</template>
