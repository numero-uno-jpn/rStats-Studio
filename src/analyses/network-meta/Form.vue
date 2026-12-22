<script setup>
import { computed, inject } from 'vue';
import CheckField from '../../components/fields/CheckField.vue';
import ChoiceField from '../../components/fields/ChoiceField.vue';
import ColumnField from '../../components/fields/ColumnField.vue';
import FormField from '../../components/fields/FormField.vue';
import NumberField from '../../components/fields/NumberField.vue';
import { optionText } from '../../i18n/options/index.js';

const { locale, metaEffectVariable, metaSeVariable, metaStudyVariable, networkTreatment1Variable, networkTreatment2Variable, networkTreatments, t } = inject('analysisContext');
const O = computed(() => optionText(locale.value));
</script>

<template>
  <p class="form-hint">{{ t('networkMissingHint') }}</p>
  <ColumnField id="network-treatment1" name="networkTreatment1Variable" label="networkTreatment1Variable" required :exclude="[networkTreatment2Variable, metaEffectVariable, metaSeVariable, metaStudyVariable]" />
  <ColumnField id="network-treatment2" name="networkTreatment2Variable" label="networkTreatment2Variable" required :exclude="[networkTreatment1Variable, metaEffectVariable, metaSeVariable, metaStudyVariable]" />
  <ColumnField id="network-effect-variable" name="metaEffectVariable" label="metaEffectVariable" kind="numeric" required />
  <ColumnField id="network-se-variable" name="metaSeVariable" label="metaSeVariable" kind="numeric" required :exclude="[metaEffectVariable]" />
  <ColumnField id="network-study-variable" name="metaStudyVariable" label="networkStudyLabel" help="networkStudy" empty="automatic" :exclude="[metaEffectVariable, metaSeVariable, networkTreatment1Variable, networkTreatment2Variable]" />
  <ChoiceField v-if="networkTreatments.length" id="network-reference" name="networkReferenceGroup" label="networkReferenceGroup" required :values="networkTreatments.map((value) => ({ value, name: value }))" />
  <FormField v-else id="network-reference" :label="t('networkReferenceGroup')" help="networkReferenceGroup" :note="O('network.reference.wait')" />
  <ChoiceField id="network-ranking-direction" name="networkSmallValues" label="networkRankingDirection" :values="[{ value: 'desirable', name: t('networkLowerDesirable') }, { value: 'undesirable', name: t('networkHigherDesirable') }]" />
  <CheckField id="network-exponentiate" name="networkExponentiate" label="networkExponentiate" help="exponentiate" />
  <NumberField id="network-confidence" name="networkConfidence" label="networkConfidence" help="confidence" :min="0.5" :max="0.999" :step="0.01" level />
</template>
