<script setup>
import { inject } from 'vue';
import ColumnField from '../../components/fields/ColumnField.vue';

const { numericVariables } = inject('analysisContext');
</script>

<template>
  <ColumnField id="analysis-variable" name="analysisVariable" label="variable" kind="numeric" :variables="numericVariables" required />
</template>
