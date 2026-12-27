<script setup>
// The settings of the analysis of variance of the forms for groups; `pairs`: all pairs are compared after it.
import { computed, inject } from 'vue';
import ChoiceField from '../../components/fields/ChoiceField.vue';
import MoreOptions from '../../components/fields/MoreOptions.vue';

defineProps({ pairs: { type: Boolean, default: false } });

const { anovaPostHoc, anovaVarEqual } = inject('analysisContext');
// `none` can be left by the form for typed means, which shares the setting: the method that runs is shown (pairMethod).
const left = computed(() => (anovaPostHoc.value === 'none' ? { modelValue: 'games-howell', 'onUpdate:modelValue': (value) => { anovaPostHoc.value = value; } } : {}));
</script>

<template>
  <MoreOptions>
    <ChoiceField id="anova-variance" name="anovaVarEqual" label="anovaVarianceMethod" :values="[false, true]" />
    <!-- Tukey's test needs the equal-variance model (run.js). -->
    <ChoiceField v-if="pairs" id="anova-posthoc" :key="String(anovaPostHoc === 'none')" name="anovaPostHoc" label="anovaPostHoc" :values="anovaVarEqual ? ['games-howell', 'tukey'] : ['games-howell']" v-bind="left" />
  </MoreOptions>
</template>
