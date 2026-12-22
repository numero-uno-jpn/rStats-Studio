<script setup>
import { computed, inject } from 'vue';
import CheckField from '../../components/fields/CheckField.vue';
import ChoiceField from '../../components/fields/ChoiceField.vue';
import ColumnField from '../../components/fields/ColumnField.vue';
import MoreOptions from '../../components/fields/MoreOptions.vue';
import NumberField from '../../components/fields/NumberField.vue';
import { optionText } from '../../i18n/options/index.js';

const { correlationMethod, locale, outcomeVariable, predictorVariable, t } = inject('analysisContext');
const O = computed(() => optionText(locale.value));
const methods = computed(() => [['pearson', 'correlationPearson'], ['spearman', 'correlationSpearman'], ['kendall', 'correlationKendall']]
  .map(([value, key]) => ({ value, name: t(key), note: O.value(`choice.correlationMethod.${value}.note`) })));
</script>

<template>
  <ColumnField id="outcome-variable" name="outcomeVariable" :label-text="O('label.correlationFirst')" help="correlationVariable" kind="numeric" required :exclude="[predictorVariable]" />
  <ColumnField id="predictor-variable" name="predictorVariable" :label-text="O('label.correlationSecond')" help="correlationVariable" kind="numeric" required :exclude="[outcomeVariable]" />
  <ChoiceField id="correlation-method" name="correlationMethod" label="correlationMethod" :values="methods" />
  <ChoiceField id="correlation-alternative" name="correlationAlternative" label="ttestAlternative" help="alternative" set="alternative" :values="['two.sided', 'less', 'greater']" />
  <NumberField v-if="correlationMethod === 'pearson'" id="correlation-confidence" name="correlationConfidence" label="confidenceLevel" help="confidence" :min="0.001" :max="0.999" level />
  <MoreOptions v-else>
    <ChoiceField id="correlation-exact" name="correlationExact" label="correlationExact" :values="['auto', 'exact', 'approximate']" />
    <CheckField id="correlation-continuity" name="correlationContinuity" label="correlationContinuity" />
  </MoreOptions>
</template>
