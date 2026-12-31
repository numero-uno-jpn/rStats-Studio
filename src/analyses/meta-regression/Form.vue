<script setup>
import { computed, inject } from 'vue';
import CheckField from '../../components/fields/CheckField.vue';
import ColumnListPicker from '../../components/ColumnListPicker.vue';
import ChoiceField from '../../components/fields/ChoiceField.vue';
import ColumnField from '../../components/fields/ColumnField.vue';
import NumberField from '../../components/fields/NumberField.vue';
import MoreOptions from '../../components/fields/MoreOptions.vue';
import { optionText } from '../../i18n/options/index.js';

const { dataset, locale, metaEffectVariable, metaModeratorVariable, metaMoreModeratorVariables, metaSeVariable, t } = inject('analysisContext');
const O = computed(() => optionText(locale.value));
// The first one has its own setting, from when there was only one.
const moderators = computed({
  get: () => [metaModeratorVariable.value, ...metaMoreModeratorVariables.value].filter(Boolean),
  set: ([first = '', ...others]) => { metaModeratorVariable.value = first; metaMoreModeratorVariables.value = others; },
});
const candidates = computed(() => ({ ids: dataset.value.variables.filter(({ id }) => ![metaEffectVariable.value, metaSeVariable.value].includes(id)).map(({ id }) => id), reason: 'used' }));
</script>

<template>
  <p class="form-hint">{{ O('meta.missing') }}</p>
  <ColumnField id="meta-reg-effect-variable" name="metaEffectVariable" label="metaEffectVariable" kind="numeric" required />
  <ColumnField id="meta-reg-se-variable" name="metaSeVariable" label="metaSeVariable" kind="numeric" required :exclude="[metaEffectVariable]" />
  <ColumnListPicker id="meta-reg-moderator-variable" v-model="moderators" kind="covariates" required :min="1" :label="t('metaRegressionModerator')" :hint="O('field.metaMoreModeratorVariables')" :accepts="candidates" :dataset="dataset" :locale="locale" />
  <ChoiceField id="meta-reg-tau-method" name="metaTauMethod" label="metaTauMethod" :values="['REML', 'DL', 'PM', 'ML', 'SJ', 'HE', 'EB', 'HS']" code />
  <ChoiceField id="meta-reg-ci-method" name="metaRandomCiMethod" label="metaRandomCiMethod" :values="['classic', 'HK']" code />
  <NumberField id="meta-reg-confidence" name="metaPooledConfidence" label="metaConfidence" help="confidence" :min="0.5" :max="0.999" :step="0.01" level />
  <CheckField id="meta-reg-exponentiate" name="metaRegExponentiate" label="metaRegExponentiate" />
  <MoreOptions>
    <ChoiceField id="meta-reg-tau-ci" name="metaTauCiMethod" label="metaTauCiMethod" :values="['QP', 'J', 'BJ']" code />
  </MoreOptions>
</template>
