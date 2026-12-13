<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
const props=defineProps({result:{type:Object,required:true},locale:{type:String,default:'en'}});
const calibrationHost=ref(null), residualsHost=ref(null), qqHost=ref(null), scaleHost=ref(null), leverageHost=ref(null);
let PlotModule=null,version=0;
const labels={
 en:{calibration:'Observed vs fitted calibration',residuals:'Residuals vs fitted',qq:'Normal Q-Q',scale:'Scale-location',leverage:'Residuals vs leverage',fitted:'Fitted values',observed:'Observed values',residual:'Residuals',theoretical:'Theoretical quantiles',standardized:'Standardized residuals',leverageAxis:'Leverage'},
 ja:{calibration:'観測値と予測値のキャリブレーション図',residuals:'残差 vs 予測値',qq:'正規Q-Qプロット',scale:'スケール・ロケーション',leverage:'残差 vs レバレッジ',fitted:'予測値',observed:'観測値',residual:'残差',theoretical:'理論分位点',standardized:'標準化残差',leverageAxis:'レバレッジ'},
 zh:{calibration:'观测值与拟合值校准图',residuals:'残差与拟合值',qq:'正态Q-Q图',scale:'尺度-位置图',leverage:'残差与杠杆值',fitted:'拟合值',observed:'观测值',residual:'残差',theoretical:'理论分位数',standardized:'标准化残差',leverageAxis:'杠杆值'},
 ko:{calibration:'관측값 대 적합값 보정도',residuals:'잔차 대 적합값',qq:'정규 Q-Q',scale:'척도-위치',leverage:'잔차 대 레버리지',fitted:'적합값',observed:'관측값',residual:'잔차',theoretical:'이론 분위수',standardized:'표준화 잔차',leverageAxis:'레버리지'},
 es:{calibration:'Calibración observado frente a ajustado',residuals:'Residuos frente a ajustados',qq:'Gráfico Q-Q normal',scale:'Escala-localización',leverage:'Residuos frente a apalancamiento',fitted:'Valores ajustados',observed:'Valores observados',residual:'Residuos',theoretical:'Cuantiles teóricos',standardized:'Residuos estandarizados',leverageAxis:'Apalancamiento'},
 de:{calibration:'Kalibrierung: beobachtet gegen angepasst',residuals:'Residuen gegen angepasste Werte',qq:'Normaler Q-Q-Plot',scale:'Skala-Lage',leverage:'Residuen gegen Hebelwerte',fitted:'Angepasste Werte',observed:'Beobachtete Werte',residual:'Residuen',theoretical:'Theoretische Quantile',standardized:'Standardisierte Residuen',leverageAxis:'Hebelwert'},
 fr:{calibration:'Calibration observé vs ajusté',residuals:'Résidus selon les valeurs ajustées',qq:'Diagramme Q-Q normal',scale:'Échelle-localisation',leverage:'Résidus selon le levier',fitted:'Valeurs ajustées',observed:'Valeurs observées',residual:'Résidus',theoretical:'Quantiles théoriques',standardized:'Résidus standardisés',leverageAxis:'Levier'},
 'pt-BR':{calibration:'Calibração observado versus ajustado',residuals:'Resíduos versus ajustados',qq:'Gráfico Q-Q normal',scale:'Escala-localização',leverage:'Resíduos versus alavancagem',fitted:'Valores ajustados',observed:'Valores observados',residual:'Resíduos',theoretical:'Quantis teóricos',standardized:'Resíduos padronizados',leverageAxis:'Alavancagem'}
};
function t(key){return (labels[props.locale]||labels.en)[key];}
function chart(Plot,host,data,x,y,title,extra=[]){
 if(!host||!data?.length)return;
 const plot=Plot.plot({width:Math.max(320,host.clientWidth||680),height:280,marginLeft:58,marginBottom:48,grid:true,x:{label:x},y:{label:y},marks:[...extra,Plot.dot(data,{x:'x',y:'y',r:3.5,opacity:.72,title:d=>'Row '+(d.index??'')})]});
 plot.setAttribute('role','img');plot.setAttribute('aria-label',title);host.replaceChildren(plot);host.dataset.rendered='true';
}
async function render(){
 const current=++version;
 try{
  if(!PlotModule)PlotModule=await import('@observablehq/plot');
  if(current!==version)return;
  const Plot=PlotModule,layers=props.result.plotData.layers;
  const cal=props.result.calibrationData||[];
  if(calibrationHost.value&&cal.length){
   const values=cal.flatMap(p=>[p.x,p.y]),min=Math.min(...values),max=Math.max(...values);
   const ref=min<max?[{x:min,y:min},{x:max,y:max}]:[];
   const marks=[...(ref.length?[Plot.line(ref,{x:'x',y:'y',stroke:'currentColor',strokeDasharray:'4,4',strokeOpacity:.65})]:[]),Plot.dot(cal,{x:'x',y:'y',r:3.5,opacity:.55,title:d=>'Row '+d.row}),...(props.result.calibrationSmooth?.length?[Plot.line(props.result.calibrationSmooth,{x:'x',y:'y',strokeWidth:2.5})]:[])];
   const p=Plot.plot({width:Math.max(320,calibrationHost.value.clientWidth||680),height:280,marginLeft:58,marginBottom:48,grid:true,x:{label:t('fitted')},y:{label:t('observed')},marks});
   p.setAttribute('role','img');p.setAttribute('aria-label',t('calibration'));calibrationHost.value.replaceChildren(p);calibrationHost.value.dataset.rendered='true';
  }
  chart(Plot,residualsHost.value,layers.residualsFitted,t('fitted'),t('residual'),t('residuals'),[Plot.ruleY([0],{stroke:'currentColor',strokeDasharray:'4,4',strokeOpacity:.5}),...(layers.residualsFittedSmooth?.length?[Plot.line(layers.residualsFittedSmooth,{x:'x',y:'y',strokeWidth:2})]:[])]);
  chart(Plot,qqHost.value,layers.qq,t('theoretical'),t('standardized'),t('qq'));
  chart(Plot,scaleHost.value,layers.scaleLocation,t('fitted'),t('scale'),t('scale'));
  const cook=layers.cookContours||[];
  const leverageExtra=cook.length?[Plot.line(cook,{x:'x',y:'y',z:d=>d.level+'-'+d.side,stroke:'currentColor',strokeDasharray:'3,3',strokeOpacity:.4})]:[];
  chart(Plot,leverageHost.value,layers.leverage,t('leverageAxis'),t('standardized'),t('leverage'),leverageExtra);
 }catch(error){if(current===version){for(const host of [calibrationHost,residualsHost,qqHost,scaleHost,leverageHost])if(host.value)host.value.dataset.renderError=error.message||String(error);}}
}
watch(()=>[props.result,props.locale],render,{flush:'post'});onMounted(render);onBeforeUnmount(()=>{version++;});
</script>
<template>
<section class="linear-regression-diagnostics">
 <h3>{{t('calibration')}}</h3><div ref="calibrationHost" class="glm-plot-host"></div>
 <h3>{{t('residuals')}}</h3><div ref="residualsHost" class="glm-plot-host"></div>
 <h3>{{t('qq')}}</h3><div ref="qqHost" class="glm-plot-host"></div>
 <h3>{{t('scale')}}</h3><div ref="scaleHost" class="glm-plot-host"></div>
 <h3>{{t('leverage')}}</h3><div ref="leverageHost" class="glm-plot-host"></div>
</section>
</template>
