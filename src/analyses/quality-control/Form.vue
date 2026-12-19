<script setup>
import { inject } from 'vue';
import AnalysisVariablePicker from '../../components/AnalysisVariablePicker.vue';

// Settings form moved unchanged from App.vue; values come from App's analysisContext.
const {
  dataset, locale, numericColumnVariables, qualityCapabilityConfidence, qualityCenter, qualityChartType, qualityConfidenceLevel, qualityDecisionInterval, qualityHeadStart, qualityK, qualityLSL, qualityLambda, qualityLimits, qualityNSigmas, qualityNewDataVariable, qualityNewSizeVariable, qualityQccType, qualityRunLength, qualitySeShift, qualitySizeVariable, qualityStdDev, qualityStdDevValue, qualitySubgroupVariable, qualityTarget, qualityUSL, qualityValueVariable, t,
} = inject('analysisContext');
</script>

<template>
    <div class="form-field"><label for="quality-value-variable">{{ t('qualityControlValue') }}</label><AnalysisVariablePicker id="quality-value-variable" v-model="qualityValueVariable" :variables="numericColumnVariables.filter(v => v.role !== 'id')" :dataset="dataset" :locale="locale" /></div>
    <div class="form-field"><label for="quality-chart-type">{{ t('qualityControlChartType') }}</label><select id="quality-chart-type" v-model="qualityChartType"><option value="shewhart">{{ t('qualityControlShewhart') }}</option><option value="cusum">{{ t('qualityControlCusum') }}</option><option value="ewma">{{ t('qualityControlEwma') }}</option></select></div>
    <template v-if="qualityChartType==='shewhart'">
      <div class="form-field"><label for="quality-subgroup">{{ t('qualityControlSubgroup') }}</label><select id="quality-subgroup" v-model="qualitySubgroupVariable"><option value="">{{ t('qualityControlIndividuals') }}</option><option v-for="v in dataset.variables.filter(v => v.id !== qualityValueVariable && (['text','factor'].includes(v.type) || ['nominal','ordinal'].includes(v.role)))" :key="v.id" :value="v.id">{{ v.label || v.name }}</option></select></div>
      <div class="form-field"><label for="quality-qcc-type">{{ t('qualityControlShewhartType') }}</label><select id="quality-qcc-type" v-model="qualityQccType"><option v-if="!qualitySubgroupVariable" value="xbar.one">xbar.one</option><option v-if="!qualitySubgroupVariable" value="g">g</option><option v-if="qualitySubgroupVariable" value="xbar">X-bar</option><option v-if="qualitySubgroupVariable" value="R">R</option><option v-if="qualitySubgroupVariable" value="S">S</option><option v-if="qualitySubgroupVariable" value="p">p</option><option v-if="qualitySubgroupVariable" value="np">np</option><option v-if="qualitySubgroupVariable" value="c">c</option><option v-if="qualitySubgroupVariable" value="u">u</option></select></div>
      <div v-if="qualitySubgroupVariable && ['p','np','u'].includes(qualityQccType)" class="form-field"><label for="quality-size-variable">{{ t('qualityControlSizeVariable') }}</label><select id="quality-size-variable" v-model="qualitySizeVariable"><option value="">{{ t('qualityControlUseRowCount') }}</option><option v-for="v in numericColumnVariables.filter(v => v.id !== qualityValueVariable && v.role !== 'id')" :key="v.id" :value="v.id">{{ v.label || v.name }}</option></select></div>
      <div class="form-field"><label for="quality-new-data">{{ t('qualityControlNewData') }}</label><select id="quality-new-data" v-model="qualityNewDataVariable"><option value="">{{ t('none') }}</option><option v-for="v in numericColumnVariables.filter(v => v.id !== qualityValueVariable && v.role !== 'id')" :key="v.id" :value="v.id">{{ v.label || v.name }}</option></select></div>
      <div v-if="qualityNewDataVariable && qualitySubgroupVariable && ['p','np','u'].includes(qualityQccType)" class="form-field"><label for="quality-new-size">{{ t('qualityControlNewSize') }}</label><select id="quality-new-size" v-model="qualityNewSizeVariable"><option value="">{{ t('qualityControlUseRowCount') }}</option><option v-for="v in numericColumnVariables.filter(v => v.id !== qualityValueVariable && v.id !== qualityNewDataVariable && v.role !== 'id')" :key="v.id" :value="v.id">{{ v.label || v.name }}</option></select></div>
    </template>
    <div class="form-field"><label for="quality-stddev">{{ t('qualityControlStdDevMethod') }}</label><select id="quality-stddev" v-model="qualityStdDev"><option value="">{{ t('automatic') }}</option><option value="MR">MR</option><option value="SD">SD</option><option v-if="qualityChartType==='shewhart' && qualitySubgroupVariable" value="UWAVE-R">UWAVE-R</option><option v-if="qualityChartType==='shewhart' && qualitySubgroupVariable" value="UWAVE-SD">UWAVE-SD</option><option v-if="qualityChartType==='shewhart' && qualitySubgroupVariable" value="MVLUE-R">MVLUE-R</option><option v-if="qualityChartType==='shewhart' && qualitySubgroupVariable" value="MVLUE-SD">MVLUE-SD</option><option v-if="qualityChartType==='shewhart' && qualitySubgroupVariable" value="RMSDF">RMSDF</option><option value="custom">{{ t('qualityControlCustomStdDev') }}</option></select></div>
    <div v-if="qualityStdDev==='custom'" class="form-field"><label for="quality-stddev-value">{{ t('qualityControlStdDevValue') }}</label><input id="quality-stddev-value" v-model="qualityStdDevValue" type="number" min="0.000000000001" step="any"></div>
    <div class="form-field"><label for="quality-center">{{ t('qualityControlCenter') }}</label><input id="quality-center" v-model="qualityCenter" type="number" step="any" :placeholder="t('automatic')"></div>
    <template v-if="qualityChartType==='shewhart'">
      <div class="form-field"><label for="quality-nsigmas">{{ t('qualityControlNSigmas') }}</label><input id="quality-nsigmas" v-model.number="qualityNSigmas" type="number" min="0.0000001" step="any"></div>
      <div class="form-field"><label for="quality-run-length">{{ t('qualityControlRunLength') }}</label><input id="quality-run-length" v-model.number="qualityRunLength" type="number" min="1" step="1"></div>
      <div class="form-field"><label for="quality-k">{{ t('qualityControlMovingRangeK') }}</label><input id="quality-k" v-model.number="qualityK" type="number" min="2" step="1"></div>
      <div class="form-field"><label for="quality-limits">{{ t('qualityControlManualLimits') }}</label><input id="quality-limits" v-model="qualityLimits" type="text" placeholder="[-3, 3]"></div>
      <div class="form-field"><label for="quality-confidence">{{ t('qualityControlConfidence') }}</label><input id="quality-confidence" v-model="qualityConfidenceLevel" type="number" min="0.01" max="0.99" step="0.01" :placeholder="t('automatic')"></div>
      <template v-if="['xbar.one','xbar'].includes(qualityQccType)">
        <div class="form-field"><label for="quality-lsl">{{ t('qualityControlLSL') }}</label><input id="quality-lsl" v-model="qualityLSL" type="number" step="any"></div>
        <div class="form-field"><label for="quality-usl">{{ t('qualityControlUSL') }}</label><input id="quality-usl" v-model="qualityUSL" type="number" step="any"></div>
        <div class="form-field"><label for="quality-target">{{ t('qualityControlTarget') }}</label><input id="quality-target" v-model="qualityTarget" type="number" step="any" :placeholder="t('automatic')"></div>
        <div class="form-field"><label for="quality-capability-confidence">{{ t('qualityControlCapabilityConfidence') }}</label><input id="quality-capability-confidence" v-model.number="qualityCapabilityConfidence" type="number" min="0.01" max="0.99" step="0.01"></div>
      </template>
    </template>
    <template v-else-if="qualityChartType==='cusum'">
      <div class="form-field"><label for="quality-head-start">{{ t('qualityControlHeadStart') }}</label><input id="quality-head-start" v-model.number="qualityHeadStart" type="number" min="0" step="any"></div>
      <div class="form-field"><label for="quality-decision">{{ t('qualityControlDecisionInterval') }}</label><input id="quality-decision" v-model.number="qualityDecisionInterval" type="number" min="0.0000001" step="any"></div>
      <div class="form-field"><label for="quality-shift">{{ t('qualityControlShift') }}</label><input id="quality-shift" v-model.number="qualitySeShift" type="number" min="0" step="any"></div>
    </template>
    <template v-else>
      <div class="form-field"><label for="quality-lambda">{{ t('qualityControlLambda') }}</label><input id="quality-lambda" v-model.number="qualityLambda" type="number" min="0" max="1" step="0.01"></div>
      <div class="form-field"><label for="quality-ewma-nsigmas">{{ t('qualityControlNSigmas') }}</label><input id="quality-ewma-nsigmas" v-model.number="qualityNSigmas" type="number" min="0.0000001" step="any"></div>
    </template>
    <p class="form-hint">{{ t('qualityControlHint') }}</p>
</template>
