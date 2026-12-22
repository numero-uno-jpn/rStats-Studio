<script setup>
import { computed, inject } from 'vue';
import ChoiceField from '../../components/fields/ChoiceField.vue';
import ColumnField from '../../components/fields/ColumnField.vue';
import { optionText } from '../../i18n/options/index.js';

const { anovaVarEqual, groupVariable, locale, nonparametricGroupCount, numericVariables } = inject('analysisContext');
const O = computed(() => optionText(locale.value));
</script>

<template>
  <ColumnField id="outcome-variable" name="outcomeVariable" label="dependent" kind="numeric" :variables="numericVariables" required />
  <ColumnField id="group-variable" name="groupVariable" label="group" kind="category" required>
    <p v-if="groupVariable && nonparametricGroupCount < 2" class="field-warning" role="status">{{ O('group.problem.few') }}</p>
  </ColumnField>
  <ChoiceField id="anova-variance" name="anovaVarEqual" label="anovaVarianceMethod" :values="[false, true]" />
  <!-- Tukey's test needs the equal-variance model (run.js). -->
  <ChoiceField id="anova-posthoc" name="anovaPostHoc" label="anovaPostHoc" :values="anovaVarEqual ? ['games-howell', 'tukey', 'none'] : ['games-howell', 'none']" />
</template>
