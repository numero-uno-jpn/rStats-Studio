<script setup>
import { inject } from 'vue';
import AnalysisVariablePicker from '../../components/AnalysisVariablePicker.vue';
import EventValuePicker from '../../components/EventValuePicker.vue';

// Settings form moved unchanged from App.vue; values come from App's analysisContext.
const {
  categoricalVariables, dataset, locale, numericColumnVariables, numericVariables, survivalConfInt, survivalConfType, survivalCtype, survivalEventValue, survivalFun, survivalGroupVariable, survivalIdVariable, survivalRho, survivalRmean, survivalRmeanLimit, survivalRobust, survivalScale, survivalStartVariable, survivalStatusVariable, survivalStype, survivalTimeVariable, survivalWeightsVariable, t,
} = inject('analysisContext');
</script>

<template>
    <div class="form-field"><label for="survival-time-variable">{{ t('survivalTime') }}</label><AnalysisVariablePicker id="survival-time-variable" v-model="survivalTimeVariable" :variables="numericVariables" :dataset="dataset" :locale="locale" :allow-empty="true" :empty-disabled="true" :empty-label="t('variable')" /></div>
    <div class="form-field"><label for="survival-status-variable">{{ t('survivalStatus') }}</label><AnalysisVariablePicker id="survival-status-variable" v-model="survivalStatusVariable" :variables="dataset.variables.filter(v => v.role !== 'id')" :dataset="dataset" :locale="locale" :allow-empty="true" :empty-disabled="true" :empty-label="t('variable')" /></div>
    <EventValuePicker id="survival-event-value" v-model="survivalEventValue" :dataset="dataset" :variable-id="survivalStatusVariable" :locale="locale" />
    <div class="form-field"><label for="survival-group-variable">{{ t('survivalGroup') }}</label><AnalysisVariablePicker id="survival-group-variable" v-model="survivalGroupVariable" :variables="categoricalVariables" :dataset="dataset" :locale="locale" :allow-empty="true" :empty-label="t('none')" /></div>
    <div class="form-field"><label for="survival-function">{{ t('survivalFunction') }}</label><select id="survival-function" v-model="survivalFun"><option value="surv">{{ t('survivalProbability') }}</option><option value="event">{{ t('cumulativeIncidence') }}</option><option value="cumhaz">{{ t('cumulativeHazard') }}</option><option value="cloglog">{{ t('cloglog') }}</option></select></div>
    <div class="form-field"><label for="survival-start-variable">{{ t('survivalStart') }}</label><select id="survival-start-variable" v-model="survivalStartVariable"><option value="">{{ t('none') }}</option><option v-for="v in numericColumnVariables.filter(v => v.id !== survivalTimeVariable && v.id !== survivalStatusVariable && v.role !== 'id')" :key="v.id" :value="v.id">{{ v.name }}</option></select></div>
    <div v-if="survivalStartVariable" class="form-field"><label for="survival-id-variable">{{ t('survivalId') }}</label><select id="survival-id-variable" v-model="survivalIdVariable"><option value="">{{ t('none') }}</option><option v-for="v in dataset.variables.filter(v => v.id !== survivalTimeVariable && v.id !== survivalStatusVariable && v.id !== survivalStartVariable)" :key="v.id" :value="v.id">{{ v.name }}</option></select></div>
    <div class="form-field"><label for="survival-weights-variable">{{ t('survivalWeights') }}</label><AnalysisVariablePicker id="survival-weights-variable" v-model="survivalWeightsVariable" :variables="numericColumnVariables.filter(v => v.id !== survivalTimeVariable && v.id !== survivalStatusVariable && v.id !== survivalStartVariable && v.role !== 'id')" :dataset="dataset" :locale="locale" :allow-empty="true" :empty-label="t('none')" /></div>
    <div v-if="survivalGroupVariable && !survivalStartVariable && !survivalWeightsVariable" class="form-field"><label for="survival-rho">{{ t('survivalRho') }}</label><input id="survival-rho" v-model.number="survivalRho" type="number" step="any"><small>{{ t('survivalRhoHint') }}</small></div>
    <details class="analysis-advanced-options">
      <summary>{{ t('survivalAdvancedOptions') }}</summary>
      <div class="form-field"><label for="survival-ctype">{{ t('survivalCtype') }}</label><select id="survival-ctype" v-model.number="survivalCtype"><option :value="1">{{ t('survivalCtypeNA') }}</option><option :value="2">{{ t('survivalCtypeFH') }}</option></select></div>
      <div class="form-field"><label for="survival-stype">{{ t('survivalStype') }}</label><select id="survival-stype" v-model.number="survivalStype"><option :value="1">{{ t('survivalStypeKM') }}</option><option :value="2">{{ t('survivalStypeExp') }}</option></select></div>
      <div class="form-field"><label for="survival-robust">{{ t('survivalRobust') }}</label><select id="survival-robust" v-model="survivalRobust"><option value="auto">{{ t('automatic') }}</option><option value="true">{{ t('yes') }}</option><option value="false">{{ t('no') }}</option></select></div>
      <div class="form-field"><label for="survival-rmean">{{ t('survivalRmean') }}</label><select id="survival-rmean" v-model="survivalRmean"><option value="common">{{ t('survivalRmeanCommon') }}</option><option value="individual">{{ t('survivalRmeanIndividual') }}</option><option value="none">{{ t('survivalRmeanNone') }}</option><option value="custom">{{ t('survivalRmeanCustom') }}</option></select></div>
      <div v-if="survivalRmean === 'custom'" class="form-field"><label for="survival-rmean-limit">{{ t('survivalRmeanLimit') }}</label><input id="survival-rmean-limit" v-model.number="survivalRmeanLimit" type="number" step="any"></div>
      <div class="form-field"><label for="survival-conf-type">{{ t('survivalConfType') }}</label><select id="survival-conf-type" v-model="survivalConfType"><option value="log">log</option><option value="plain">plain</option><option value="log-log">log-log</option><option value="logit">logit</option><option value="arcsin">arcsin</option><option value="none">none</option><option value="p">p (plain)</option><option value="a">a (arcsin)</option><option value="n">n (none)</option><option value="log-">log- (log-log)</option><option value="logi">logi (logit)</option></select></div>
      <div class="form-field"><label for="survival-conf-int">{{ t('survivalConfInt') }}</label><input id="survival-conf-int" v-model.number="survivalConfInt" type="number" min="0.001" max="0.999" step="0.01"></div>
      <div class="form-field"><label for="survival-scale">{{ t('survivalScale') }}</label><input id="survival-scale" v-model.number="survivalScale" type="number" min="0.000001" step="any"><small>{{ t('survivalScaleHint') }}</small></div>
    </details>
</template>
