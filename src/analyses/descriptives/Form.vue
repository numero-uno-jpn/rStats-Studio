<script setup>
import { inject } from 'vue';
import ColumnField from '../../components/fields/ColumnField.vue';
import NumberField from '../../components/fields/NumberField.vue';

const { numericVariables } = inject('analysisContext');
</script>

<template>
  <ColumnField id="analysis-variable" name="analysisVariable" label="variable" kind="numeric" :variables="numericVariables" required />
  <NumberField id="descriptives-confidence" name="descriptivesConfidence" label="confidenceLevel" help="confidence" :min="0.001" :max="0.999" level />
</template>
