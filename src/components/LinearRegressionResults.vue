<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
const props=defineProps({result:{type:Object,required:true},locale:{type:String,default:'en'}});
const host=ref(null);let PlotModule=null,version=0;
const labels={
 en:{title:'Observed vs fitted calibration',fitted:'Fitted values',observed:'Observed values'},
 ja:{title:'観測値と予測値のキャリブレーション図',fitted:'予測値',observed:'観測値'},
 zh:{title:'观测值与拟合值校准图',fitted:'拟合值',observed:'观测值'},
 ko:{title:'관측값 대 적합값 보정도',fitted:'적합값',observed:'관측값'},
 es:{title:'Calibración observado frente a ajustado',fitted:'Valores ajustados',observed:'Valores observados'},
 de:{title:'Kalibrierung: beobachtet gegen angepasst',fitted:'Angepasste Werte',observed:'Beobachtete Werte'},
 fr:{title:'Calibration observé vs ajusté',fitted:'Valeurs ajustées',observed:'Valeurs observées'},
 'pt-BR':{title:'Calibração observado versus ajustado',fitted:'Valores ajustados',observed:'Valores observados'}
};
function t(key){return (labels[props.locale]||labels.en)[key];}
async function render(){
 const current=++version;if(!host.value||!props.result.calibrationData?.length)return;
 try{
  if(!PlotModule)PlotModule=await import('@observablehq/plot');
  if(current!==version||!host.value)return;
  const Plot=PlotModule,data=props.result.calibrationData;
  const values=data.flatMap(p=>[p.x,p.y]),min=Math.min(...values),max=Math.max(...values);
  const reference=min<max?[{x:min,y:min},{x:max,y:max}]:[];
  const marks=[...(reference.length?[Plot.line(reference,{x:'x',y:'y',stroke:'currentColor',strokeDasharray:'4,4',strokeOpacity:.65})]:[]),Plot.dot(data,{x:'x',y:'y',r:3.5,opacity:.55,title:d=>'Row '+d.row}),...(props.result.calibrationSmooth?.length?[Plot.line(props.result.calibrationSmooth,{x:'x',y:'y',strokeWidth:2.5})]:[])];
  const plot=Plot.plot({width:Math.max(320,host.value.clientWidth||680),height:300,marginLeft:58,marginBottom:48,grid:true,x:{label:t('fitted')},y:{label:t('observed')},marks});
  plot.setAttribute('role','img');plot.setAttribute('aria-label',t('title'));host.value.replaceChildren(plot);host.value.dataset.rendered='true';
 }catch(error){if(current===version&&host.value){host.value.dataset.renderError=error.message||String(error);host.value.textContent=error.message||String(error);}}
}
watch(()=>[props.result,props.locale],render,{flush:'post'});onMounted(render);onBeforeUnmount(()=>{version++;});
</script>
<template>
<section class="linear-regression-calibration">
 <h3>{{t('title')}}</h3><div ref="host" class="glm-plot-host"></div>
</section>
</template>
