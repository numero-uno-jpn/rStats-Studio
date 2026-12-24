<script setup>
import { computed, inject } from 'vue';
import ColumnField from '../../components/fields/ColumnField.vue';
import EngineFields from '../../components/fields/EngineFields.vue';
import { optionText } from '../../i18n/options/index.js';

const { correlationMethod, locale, outcomeVariable, predictorVariable } = inject('analysisContext');
const O = computed(() => optionText(locale.value));
// Only Pearson's correlation has an interval, only the others a choice of how p is calculated (as in run.js).
const hidden = computed(() => (correlationMethod.value === 'pearson' ? ['correlationExact', 'correlationContinuity'] : ['correlationConfidence']));
</script>

<template>
  <ColumnField id="outcome-variable" name="outcomeVariable" :label-text="O('label.correlationFirst')" help="correlationVariable" kind="numeric" required :exclude="[predictorVariable]" />
  <ColumnField id="predictor-variable" name="predictorVariable" :label-text="O('label.correlationSecond')" help="correlationVariable" kind="numeric" required :exclude="[outcomeVariable]" />
  <EngineFields id="correlation" of="corTest" :hidden="hidden" />
</template>
