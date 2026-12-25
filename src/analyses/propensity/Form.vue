<script setup>
import { computed, inject } from 'vue';
import ColumnListPicker from '../../components/ColumnListPicker.vue';
import EventValuePicker from '../../components/EventValuePicker.vue';
import CheckField from '../../components/fields/CheckField.vue';
import ChoiceField from '../../components/fields/ChoiceField.vue';
import ColumnField from '../../components/fields/ColumnField.vue';
import MoreOptions from '../../components/fields/MoreOptions.vue';
import NumberField from '../../components/fields/NumberField.vue';
import TermsField from '../../components/fields/TermsField.vue';
import { optionText } from '../../i18n/options/index.js';
import { allowsOverlap, allowsStabilizing, LINKS } from './design.js';

const { dataset, locale, psBinaryEvent, psBinaryVariable, psCovariates, psMethod, psOutcomeType, psOutcomeVariable, psStatusEvent, psStatusVariable, psTimeVariable, psTreatedValue, psTreatmentVariable, psTrim, psWeightEstimand, psWeightMethod } = inject('analysisContext');
const O = computed(() => optionText(locale.value));
// The columns of the outcome, which cannot be among those that are made alike.
const compared = computed(() => ({ continuous: [psOutcomeVariable.value], binary: [psBinaryVariable.value], survival: [psTimeVariable.value, psStatusVariable.value] }[psOutcomeType.value] ?? []));
const chosen = computed(() => [psTreatmentVariable.value, ...psCovariates.value]);
const covariates = computed(() => psCovariates.value.map((id) => dataset.value.variables.find((variable) => variable.id === id)).filter(Boolean));
const candidates = computed(() => ({ ids: dataset.value.variables.filter((variable) => ![psTreatmentVariable.value, ...compared.value].includes(variable.id)).map((variable) => variable.id), reason: 'used' }));
</script>

<template>
  <ColumnField id="ps-treatment" name="psTreatmentVariable" :label-text="O('label.psTreatmentVariable')" required />
  <EventValuePicker id="ps-treated-value" v-model="psTreatedValue" :dataset="dataset" :variable-id="psTreatmentVariable" :locale="locale"
    :words="{ title: O('ps.treated'), help: O('ps.treated.help'), required: O('ps.problem.treated') }" />
  <ColumnListPicker id="ps-covariates" v-model="psCovariates" kind="predictors" :min="1" required :label="O('label.psCovariates')" :hint="O('field.psCovariates')" :accepts="candidates" :dataset="dataset" :locale="locale" />
  <MoreOptions v-if="covariates.length" :title="O('ps.terms.more')">
    <TermsField id="ps-terms" name="psTerms" :label-text="O('label.psTerms')" :covariates="covariates" />
  </MoreOptions>
  <ChoiceField id="ps-method" name="psMethod" :label-text="O('label.psMethod')" :values="['match', 'weight']" />
  <template v-if="psMethod === 'match'">
    <ChoiceField id="ps-match-estimand" name="psMatchEstimand" :label-text="O('label.psEstimand')" help="psEstimand" set="psEstimand" :values="['ATT', 'ATC']">
      <p class="option-field-note">{{ O('ps.noAte') }}</p>
    </ChoiceField>
    <NumberField id="ps-match-ratio" name="psMatchRatio" :label-text="O('label.psMatchRatio')" :min="1" :step="1" />
    <NumberField id="ps-caliper" name="psCaliper" :label-text="O('label.psCaliper')" :min="0" :step="0.05" empty="none" />
  </template>
  <template v-else>
    <ChoiceField id="ps-weight-estimand" name="psWeightEstimand" :label-text="O('label.psEstimand')" help="psEstimand" set="psEstimand" :values="['ATE', 'ATT', 'ATC', 'ATO']" />
    <ChoiceField id="ps-weight-method" name="psWeightMethod" :label-text="O('label.psWeightMethod')" :values="['glm', 'cbps', 'ipt', 'ebal']">
      <p v-if="psWeightEstimand === 'ATO' && !allowsOverlap(psWeightMethod)" class="field-warning" role="status">{{ O('ps.problem.overlap') }}</p>
    </ChoiceField>
    <CheckField v-if="allowsStabilizing(psWeightMethod, psWeightEstimand)" id="ps-stabilize" name="psStabilize" :label-text="O('label.psStabilize')" />
    <ChoiceField id="ps-trim" name="psTrim" :label-text="O('label.psTrim')" :values="['0', '0.01', '0.02', '0.05', '0.1']" />
    <MoreOptions>
      <ChoiceField v-if="LINKS[psWeightMethod]" id="ps-weight-link" name="psWeightLink" :label-text="O('label.psWeightLink')" :values="LINKS[psWeightMethod]" />
      <CheckField id="ps-trim-lower" name="psTrimLower" :disabled="psTrim === '0'" :label-text="O('label.psTrimLower')" />
    </MoreOptions>
  </template>
  <ChoiceField id="ps-outcome-type" name="psOutcomeType" :label-text="O('label.psOutcomeType')" :values="['none', 'continuous', 'binary', 'survival']" />
  <ColumnField v-if="psOutcomeType === 'continuous'" id="ps-outcome" name="psOutcomeVariable" :label-text="O('label.psOutcomeVariable')" kind="numeric" required :exclude="chosen" />
  <template v-if="psOutcomeType === 'binary'">
    <ColumnField id="ps-binary" name="psBinaryVariable" :label-text="O('label.psBinaryVariable')" required :exclude="chosen" />
    <EventValuePicker id="ps-binary-event" v-model="psBinaryEvent" :dataset="dataset" :variable-id="psBinaryVariable" :locale="locale"
      :words="{ title: O('ps.event'), help: O('ps.event.help'), required: O('ps.problem.event') }" />
  </template>
  <template v-if="psOutcomeType === 'survival'">
    <ColumnField id="ps-time" name="psTimeVariable" label="survivalTime" help="survivalTime" kind="numeric" required :exclude="[...chosen, psStatusVariable]" />
    <ColumnField id="ps-status" name="psStatusVariable" label="survivalStatus" help="survivalStatus" required :exclude="[...chosen, psTimeVariable]" />
    <EventValuePicker id="ps-status-event" v-model="psStatusEvent" :dataset="dataset" :variable-id="psStatusVariable" :locale="locale" />
  </template>
  <NumberField v-if="psOutcomeType !== 'none'" id="ps-confidence" name="psConfidence" label="confidenceLevel" help="confidence" :min="0.001" :max="0.999" :step="0.01" level />
</template>
