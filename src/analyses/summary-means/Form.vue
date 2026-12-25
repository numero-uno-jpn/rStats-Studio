<script setup>
// The settings of the tests of typed means: those of the t-test or of the analysis of variance, by the number of groups.
import { computed, inject } from 'vue';
import ChoiceField from '../../components/fields/ChoiceField.vue';
import NumberField from '../../components/fields/NumberField.vue';
import { directText } from '../../i18n/direct-entry.js';
import { optionText } from '../../i18n/options/index.js';

const { anovaVarEqual, locale } = inject('analysisContext');
const { groupCount, names } = inject('directEntry');
const D = computed(() => directText(locale.value));
const O = computed(() => optionText(locale.value));
const one = computed(() => groupCount.value === 1);
</script>

<template>
  <p class="ui-help">{{ D('usesMeans') }}</p>
  <template v-if="groupCount > 2">
    <ChoiceField id="anova-variance" name="anovaVarEqual" label="anovaVarianceMethod" :values="[false, true]" />
    <ChoiceField id="anova-posthoc" name="anovaPostHoc" label="anovaPostHoc" :values="anovaVarEqual ? ['games-howell', 'tukey', 'none'] : ['games-howell', 'none']" />
  </template>
  <template v-else>
    <ChoiceField v-if="!one" id="method" name="method" label="method" help="ttestMethod" set="ttestMethod" :values="['welch', 'student']" />
    <NumberField id="ttest-mu" name="ttestMu" :label="one ? 'ttestNullMean' : 'ttestNullDifference'" :help="one ? 'ttestNullMean' : 'ttestNullDifference'" />
    <ChoiceField id="ttest-alternative" name="ttestAlternative" label="ttestAlternative" help="alternative" set="alternative" :values="['two.sided', 'less', 'greater']">
      <p v-if="groupCount === 2" class="option-field-note">{{ O('ttest.difference', { a: names.rows[0], b: names.rows[1] }) }}</p>
    </ChoiceField>
    <NumberField id="ttest-confidence" name="ttestConfidence" label="confidenceLevel" help="confidence" :min="0.5" :max="0.9999" :step="0.01" level />
  </template>
</template>
