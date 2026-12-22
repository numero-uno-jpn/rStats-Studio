<script setup>
import { computed, inject } from 'vue';
import CheckField from '../../components/fields/CheckField.vue';
import ChoiceField from '../../components/fields/ChoiceField.vue';
import ColumnField from '../../components/fields/ColumnField.vue';
import MoreOptions from '../../components/fields/MoreOptions.vue';
import { optionText } from '../../i18n/options/index.js';

const { locale, metaEffectVariable, metaSeVariable } = inject('analysisContext');
const O = computed(() => optionText(locale.value));
</script>

<template>
  <p class="form-hint">{{ O('meta.missing') }}</p>
  <ColumnField id="meta-reg-effect-variable" name="metaEffectVariable" label="metaEffectVariable" kind="numeric" required />
  <ColumnField id="meta-reg-se-variable" name="metaSeVariable" label="metaSeVariable" kind="numeric" required :exclude="[metaEffectVariable]" />
  <ColumnField id="meta-reg-moderator-variable" name="metaModeratorVariable" label="metaRegressionModerator" kind="numeric" required :exclude="[metaEffectVariable, metaSeVariable]" />
  <ChoiceField id="meta-reg-tau-method" name="metaTauMethod" label="metaTauMethod" :values="['REML', 'DL', 'PM', 'ML', 'SJ', 'HE', 'EB', 'HS']" code />
  <ChoiceField id="meta-reg-ci-method" name="metaRandomCiMethod" label="metaRandomCiMethod" :values="['classic', 'HK']" code />
  <CheckField id="meta-reg-exponentiate" name="metaRegExponentiate" label="metaRegExponentiate" />
  <MoreOptions>
    <ChoiceField id="meta-reg-tau-ci" name="metaTauCiMethod" label="metaTauCiMethod" :values="['QP', 'J', 'BJ']" code />
  </MoreOptions>
</template>
