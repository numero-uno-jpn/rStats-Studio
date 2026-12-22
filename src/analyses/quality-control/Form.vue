<script setup>
import { computed, inject, watch } from 'vue';
import ChoiceField from '../../components/fields/ChoiceField.vue';
import ColumnField from '../../components/fields/ColumnField.vue';
import MoreOptions from '../../components/fields/MoreOptions.vue';
import NumberField from '../../components/fields/NumberField.vue';
import NumberListField from '../../components/fields/NumberListField.vue';
import { optionText } from '../../i18n/options/index.js';

const {
  dataset, locale, qualityChartType, qualityConfidenceLevel, qualityLimits, qualityLSL, qualityNewDataVariable, qualityQccType, qualityStdDev, qualitySubgroupVariable, qualityUSL, qualityValueVariable, t,
} = inject('analysisContext');
const O = computed(() => optionText(locale.value));
const filled = (value) => String(value ?? '') !== '';

const shewhart = computed(() => qualityChartType.value === 'shewhart');
const groups = computed(() => dataset.value.variables.filter((variable) => ['text', 'factor'].includes(variable.type) || ['nominal', 'ordinal'].includes(variable.role)));
const types = computed(() => (qualitySubgroupVariable.value ? ['xbar', 'R', 'S', 'p', 'np', 'c', 'u'] : ['xbar.one', 'g']));
const sized = computed(() => Boolean(qualitySubgroupVariable.value) && ['p', 'np', 'u'].includes(qualityQccType.value));
const measured = computed(() => ['xbar.one', 'xbar'].includes(qualityQccType.value));
const limitsSet = computed(() => filled(qualityLimits.value) || filled(qualityConfidenceLevel.value));

// The estimates of the standard deviation rStats.js has for each chart; the charts of counts do not use one.
const estimates = computed(() => {
  if (!shewhart.value || qualityQccType.value === 'xbar.one') return ['MR', 'SD'];
  return { xbar: ['UWAVE-R', 'UWAVE-SD', 'MVLUE-R', 'MVLUE-SD', 'RMSDF'], R: ['UWAVE-R', 'MVLUE-R'], S: ['UWAVE-SD', 'MVLUE-SD', 'RMSDF'] }[qualityQccType.value] ?? [];
});
const estimateChoices = computed(() => [
  { value: '', name: t('automatic'), note: O.value('choice.qualityStdDev.auto.note') },
  ...estimates.value,
  { value: 'custom', name: t('qualityControlCustomStdDev'), note: O.value('choice.qualityStdDev.custom.note') },
]);
watch(estimates, (list) => { if (list.length && !['', 'custom', ...list].includes(qualityStdDev.value)) qualityStdDev.value = ''; }, { immediate: true });
</script>

<template>
  <ColumnField id="quality-value-variable" name="qualityValueVariable" label="qualityControlValue" kind="numeric" required />
  <ChoiceField id="quality-chart-type" name="qualityChartType" label="qualityControlChartType" :values="['shewhart', 'cusum', 'ewma']" />
  <template v-if="shewhart">
    <ColumnField id="quality-subgroup" name="qualitySubgroupVariable" label="qualityControlSubgroup" kind="category" with-id :variables="groups" :exclude="[qualityValueVariable]" empty="qualityControlIndividuals" />
    <ChoiceField id="quality-qcc-type" name="qualityQccType" label="qualityControlShewhartType" :values="types" />
    <ColumnField v-if="sized" id="quality-size-variable" name="qualitySizeVariable" :label-text="O('label.qualitySize')" kind="numeric" :exclude="[qualityValueVariable]" empty="qualityControlUseRowCount" />
    <template v-if="measured">
      <div class="option-grid">
        <NumberField id="quality-lsl" name="qualityLSL" label="qualityControlLSL" empty="none" />
        <NumberField id="quality-usl" name="qualityUSL" label="qualityControlUSL" empty="none" />
      </div>
      <template v-if="filled(qualityLSL) || filled(qualityUSL)">
        <NumberField id="quality-target" name="qualityTarget" label="qualityControlTarget" empty="automatic" />
        <NumberField id="quality-capability-confidence" name="qualityCapabilityConfidence" label="qualityControlCapabilityConfidence" :min="0.01" :max="0.999" :step="0.01" level />
      </template>
    </template>
    <ColumnField id="quality-new-data" name="qualityNewDataVariable" :label-text="O('label.qualityNewData')" kind="numeric" :exclude="[qualityValueVariable]" empty="none" />
    <ColumnField v-if="qualityNewDataVariable && sized" id="quality-new-size" name="qualityNewSizeVariable" :label-text="O('label.qualityNewSize')" kind="numeric" :exclude="[qualityValueVariable, qualityNewDataVariable]" empty="qualityControlUseRowCount" />
  </template>
  <template v-else-if="qualityChartType === 'cusum'">
    <NumberField id="quality-shift" name="qualitySeShift" label="qualityControlShift" :min="0" />
    <NumberField id="quality-decision" name="qualityDecisionInterval" label="qualityControlDecisionInterval" :min="0.0000001" />
  </template>
  <template v-else>
    <NumberField id="quality-lambda" name="qualityLambda" label="qualityControlLambda" :min="0" :max="1" :step="0.01" />
    <NumberField id="quality-ewma-nsigmas" name="qualityNSigmas" label="qualityControlNSigmas" :min="0.0000001" />
  </template>
  <MoreOptions>
    <NumberField v-if="qualityChartType === 'cusum'" id="quality-head-start" name="qualityHeadStart" label="qualityControlHeadStart" :min="0" />
    <template v-if="estimates.length">
      <ChoiceField id="quality-stddev" name="qualityStdDev" label="qualityControlStdDevMethod" :values="estimateChoices" code />
      <NumberField v-if="qualityStdDev === 'custom'" id="quality-stddev-value" name="qualityStdDevValue" label="qualityControlStdDevValue" required :min="0.000000000001" />
      <NumberField v-if="shewhart && qualityQccType === 'xbar.one' && ['', 'MR'].includes(qualityStdDev)" id="quality-k" name="qualityK" label="qualityControlMovingRangeK" :min="2" :step="1" />
    </template>
    <NumberField id="quality-center" name="qualityCenter" label="qualityControlCenter" empty="automatic" />
    <template v-if="shewhart">
      <NumberField id="quality-nsigmas" name="qualityNSigmas" label="qualityControlNSigmas" :min="0.0000001" :disabled="limitsSet"><p v-if="limitsSet" class="form-hint">{{ O('label.qualityNSigmasUnused') }}</p></NumberField>
      <NumberListField id="quality-limits" name="qualityLimits" :label-text="O('label.qualityLimits')" :items="[O('label.lower'), O('label.upper')]" json />
      <NumberField id="quality-confidence" name="qualityConfidenceLevel" :label-text="O('label.qualityConfidence')" :min="0.0001" :max="0.999999" empty="automatic" />
      <NumberField id="quality-run-length" name="qualityRunLength" label="qualityControlRunLength" :min="1" :step="1" />
    </template>
  </MoreOptions>
  <p class="form-hint">{{ t('qualityControlHint') }}</p>
</template>
