<script setup>
import { computed, inject } from 'vue';
import CheckField from '../../components/fields/CheckField.vue';
import ChoiceField from '../../components/fields/ChoiceField.vue';
import ColumnField from '../../components/fields/ColumnField.vue';
import MoreOptions from '../../components/fields/MoreOptions.vue';
import NumberField from '../../components/fields/NumberField.vue';
import { optionText } from '../../i18n/options/index.js';

const { locale, metaBiasTrimfill, metaEffectVariable } = inject('analysisContext');
const O = computed(() => optionText(locale.value));
</script>

<template>
  <p class="form-hint">{{ O('meta.missing') }}</p>
  <ColumnField id="meta-bias-effect-variable" name="metaEffectVariable" label="metaEffectVariable" kind="numeric" required />
  <ColumnField id="meta-bias-se-variable" name="metaSeVariable" label="metaSeVariable" kind="numeric" required :exclude="[metaEffectVariable]" />
  <ChoiceField id="meta-bias-method" name="metaBiasMethod" label="metaBiasMethod" :values="['Egger', 'Begg', 'Thompson']" />
  <CheckField id="meta-bias-trimfill" name="metaBiasTrimfill" label="metaBiasRunTrimfill" />
  <template v-if="metaBiasTrimfill">
    <ChoiceField id="meta-bias-side" name="metaBiasSide" :label-text="O('label.metaBiasSide')" :values="['auto', 'right', 'left']" />
    <NumberField id="meta-bias-confidence" name="metaPooledConfidence" label="metaConfidence" help="confidence" :min="0.5" :max="0.999" :step="0.01" level />
    <CheckField id="meta-bias-exponentiate" name="metaBiasExponentiate" label="metaExponentiate" help="metaBiasExponentiate" />
  </template>
  <MoreOptions>
    <ChoiceField id="meta-bias-tau-method" name="metaTauMethod" label="metaTauMethod" :values="['REML', 'DL', 'PM', 'ML', 'SJ', 'HE', 'EB', 'HS']" code />
    <ChoiceField id="meta-bias-ci-method" name="metaRandomCiMethod" label="metaRandomCiMethod" :values="['classic', 'HK']" code />
    <ChoiceField id="meta-bias-tau-ci" name="metaTauCiMethod" label="metaTauCiMethod" :values="['QP', 'J', 'BJ']" code />
    <NumberField v-if="metaBiasTrimfill" id="meta-bias-maxiter" name="metaBiasMaxiter" label="metaBiasMaxiter" :min="1" :step="1" />
  </MoreOptions>
</template>
