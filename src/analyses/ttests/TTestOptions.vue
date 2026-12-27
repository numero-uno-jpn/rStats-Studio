<script setup>
// The settings of the tests of one group, of two groups and of the differences of two measurements. By ranks (`by`) the
// tests of one group and of differences have the value and the side only.
import { computed, inject, ref, watch } from 'vue';
import CheckField from '../../components/fields/CheckField.vue';
import ChoiceField from '../../components/fields/ChoiceField.vue';
import NumberField from '../../components/fields/NumberField.vue';
import { optionText } from '../../i18n/options/index.js';

const props = defineProps({ mode: { type: String, required: true }, by: { type: String, default: 'mean' }, names: { type: Array, default: () => [] } });
const { locale, ttestSignedTests } = inject('analysisContext');
const O = computed(() => optionText(locale.value));
// Tests by ranks beside the t-test: only in cards that have them (they are a choice of their own since 2026-12-27).
const beside = ref(ttestSignedTests.value);
watch(ttestSignedTests, (on) => { if (on) beside.value = true; });
</script>

<template>
  <ChoiceField v-if="mode === 'independent'" id="method" name="method" label="method" help="ttestMethod" set="ttestMethod" :values="['welch', 'student']" />
  <NumberField id="ttest-mu" name="ttestMu" :label="mode === 'oneSample' ? 'ttestNullMean' : 'ttestNullDifference'" :help="mode === 'oneSample' ? 'ttestNullMean' : 'ttestNullDifference'" />
  <ChoiceField id="ttest-alternative" name="ttestAlternative" label="ttestAlternative" help="alternative" set="alternative" :values="['two.sided', 'less', 'greater']">
    <p v-if="props.names.length === 2" class="option-field-note">{{ O('ttest.difference', { a: names[0], b: names[1] }) }}</p>
  </ChoiceField>
  <template v-if="by === 'mean'">
    <NumberField id="ttest-confidence" name="ttestConfidence" label="confidenceLevel" help="confidence" :min="0.5" :max="0.9999" :step="0.01" level />
    <CheckField v-if="mode !== 'independent' && beside" id="ttest-signed" name="ttestSignedTests" :label-text="O('label.ttestSignedTests')" />
  </template>
</template>
