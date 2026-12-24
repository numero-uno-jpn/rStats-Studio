<script setup>
import { computed, inject } from 'vue';
import CheckField from '../../components/fields/CheckField.vue';
import ChoiceField from '../../components/fields/ChoiceField.vue';
import ColumnField from '../../components/fields/ColumnField.vue';
import MoreOptions from '../../components/fields/MoreOptions.vue';
import NumberField from '../../components/fields/NumberField.vue';
import { optionText } from '../../i18n/options/index.js';

const { locale, metaEffectVariable, metaSeVariable } = inject('analysisContext');
const O = computed(() => optionText(locale.value));
</script>

<template>
  <p class="form-hint">{{ O('meta.missing') }}</p>
  <ColumnField id="meta-cumulative-effect-variable" name="metaEffectVariable" label="metaEffectVariable" kind="numeric" required />
  <ColumnField id="meta-cumulative-se-variable" name="metaSeVariable" label="metaSeVariable" kind="numeric" required :exclude="[metaEffectVariable]" />
  <ColumnField id="meta-cumulative-study-variable" name="metaStudyVariable" label="metaStudyLabel" empty="automatic" :exclude="[metaEffectVariable, metaSeVariable]" />
  <ColumnField id="meta-cumulative-order-variable" name="metaCumulativeOrderVariable" label="metaCumulativeOrder" empty="metaCumulativeWorksheetOrder" :exclude="[metaEffectVariable, metaSeVariable]" />
  <ChoiceField id="meta-cumulative-pooled" name="metaCumulativePooled" label="metaCumulativePooled" help="metaPooledModel" set="metaPooledModel" :values="['random', 'common']" />
  <ChoiceField id="meta-cumulative-tau-method" name="metaTauMethod" label="metaTauMethod" :values="['REML', 'DL', 'PM', 'ML', 'SJ', 'HE', 'EB', 'HS']" code />
  <ChoiceField id="meta-cumulative-ci-method" name="metaRandomCiMethod" label="metaRandomCiMethod" :values="['classic', 'HK']" code />
  <NumberField id="meta-cumulative-confidence" name="metaPooledConfidence" label="metaConfidence" help="confidence" :min="0.5" :max="0.999" :step="0.01" level />
  <CheckField id="meta-cumulative-exponentiate" name="metaCumulativeExponentiate" label="metaExponentiate" help="exponentiate" />
  <MoreOptions>
    <ChoiceField id="meta-cumulative-tau-ci" name="metaTauCiMethod" label="metaTauCiMethod" :values="['QP', 'J', 'BJ']" code />
  </MoreOptions>
</template>
