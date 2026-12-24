<script setup>
import { computed, inject } from 'vue';
import CheckField from '../../components/fields/CheckField.vue';
import ChoiceField from '../../components/fields/ChoiceField.vue';
import ColumnField from '../../components/fields/ColumnField.vue';
import MoreOptions from '../../components/fields/MoreOptions.vue';
import NumberField from '../../components/fields/NumberField.vue';
import { optionText } from '../../i18n/options/index.js';

const { dataset, locale, metaEffectVariable, metaSeVariable } = inject('analysisContext');
const O = computed(() => optionText(locale.value));
// Only columns measured as categories: the same rule as run.js.
const groupColumns = computed(() => dataset.value.variables.filter((variable) => ['nominal', 'ordinal'].includes(variable.role)));
</script>

<template>
  <p class="form-hint">{{ O('meta.missing') }}</p>
  <ColumnField id="meta-subgroup-effect-variable" name="metaEffectVariable" label="metaEffectVariable" kind="numeric" required />
  <ColumnField id="meta-subgroup-se-variable" name="metaSeVariable" label="metaSeVariable" kind="numeric" required :exclude="[metaEffectVariable]" />
  <ColumnField id="meta-subgroup-variable" name="metaSubgroupVariable" label="metaSubgroupVariable" kind="category" :variables="groupColumns" required :exclude="[metaEffectVariable, metaSeVariable]" />
  <ChoiceField id="meta-subgroup-tau-method" name="metaTauMethod" label="metaTauMethod" :values="['REML', 'DL', 'PM', 'ML', 'SJ', 'HE', 'EB', 'HS']" code />
  <ChoiceField id="meta-subgroup-ci-method" name="metaRandomCiMethod" label="metaRandomCiMethod" :values="['classic', 'HK']" code />
  <CheckField id="meta-subgroup-tau-common" name="metaSubgroupTauCommon" label="metaSubgroupTauCommon" />
  <NumberField id="meta-subgroup-confidence" name="metaPooledConfidence" label="metaConfidence" help="confidence" :min="0.5" :max="0.999" :step="0.01" level />
  <CheckField id="meta-subgroup-exponentiate" name="metaSubgroupExponentiate" label="metaExponentiate" help="exponentiate" />
  <MoreOptions>
    <ChoiceField id="meta-subgroup-tau-ci" name="metaTauCiMethod" label="metaTauCiMethod" :values="['QP', 'J', 'BJ']" code />
  </MoreOptions>
</template>
