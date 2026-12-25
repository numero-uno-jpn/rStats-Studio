<script setup>
import { computed, inject } from 'vue';
import ColumnListPicker from '../../components/ColumnListPicker.vue';
import ColumnField from '../../components/fields/ColumnField.vue';
import EngineFields from '../../components/fields/EngineFields.vue';
import { optionText } from '../../i18n/options/index.js';

const { correlationAdjustVariables, correlationMethod, dataset, locale, outcomeVariable, predictorVariable } = inject('analysisContext');
const O = computed(() => optionText(locale.value));
// Only Pearson's correlation has an interval, only the others a choice of how p is calculated (as in run.js).
const hidden = computed(() => (correlationMethod.value === 'pearson' ? ['correlationExact', 'correlationContinuity'] : ['correlationConfidence']));
const adjusting = computed(() => ({ ids: dataset.value.variables.filter((v) => v.role !== 'id' && ![outcomeVariable.value, predictorVariable.value].includes(v.id)).map((v) => v.id), reason: 'used' }));
</script>

<template>
  <ColumnField id="outcome-variable" name="outcomeVariable" :label-text="O('label.correlationFirst')" help="correlationVariable" kind="numeric" required :exclude="[predictorVariable]" />
  <ColumnField id="predictor-variable" name="predictorVariable" :label-text="O('label.correlationSecond')" help="correlationVariable" kind="numeric" required :exclude="[outcomeVariable]" />
  <EngineFields id="correlation" of="corTest" :hidden="hidden" />
  <ColumnListPicker v-if="correlationMethod !== 'kendall'" id="correlation-adjust" v-model="correlationAdjustVariables" kind="predictors" foldable :label="O('label.correlationAdjustVariables')" :hint="O('field.correlationAdjustVariables')" :accepts="adjusting" :dataset="dataset" :locale="locale" />
</template>
