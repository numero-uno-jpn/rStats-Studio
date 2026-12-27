<script setup>
import { inject } from 'vue';
import ChoiceField from '../../components/fields/ChoiceField.vue';

const { anovaVarEqual } = inject('analysisContext');
</script>

<template>
  <ChoiceField id="anova-variance" name="anovaVarEqual" label="anovaVarianceMethod" :values="[false, true]" />
  <!-- Tukey's test needs the equal-variance model (run.js). -->
  <ChoiceField id="anova-posthoc" name="anovaPostHoc" label="anovaPostHoc" :values="anovaVarEqual ? ['games-howell', 'tukey', 'none'] : ['games-howell', 'none']" />
</template>
