<script setup>
import { computed, inject } from 'vue';
import CheckField from '../../components/fields/CheckField.vue';
import ChoiceField from '../../components/fields/ChoiceField.vue';
import ColumnField from '../../components/fields/ColumnField.vue';
import FactorOrderField from '../../components/fields/FactorOrderField.vue';
import FormulaField from '../../components/fields/FormulaField.vue';
import MoreOptions from '../../components/fields/MoreOptions.vue';
import NumberField from '../../components/fields/NumberField.vue';
import NumberListField from '../../components/fields/NumberListField.vue';
import ColumnListPicker from '../../components/ColumnListPicker.vue';
import EventValuePicker from '../../components/EventValuePicker.vue';
import { modelText } from '../../i18n/model-content.js';
import { optionText } from '../../i18n/options/index.js';
import { formulaAliases } from '../../services/analysisData.js';
import { inProduct } from '../../services/model-formula.js';
import { distinctValues } from '../../services/event-coding.js';
import { usedRows } from '../../services/used-rows.js';
import { ERROR_KINDS } from '../robust-errors.js';

const {
  dataset, glmErrors, glmEventValue, glmFactorContrast, glmFamily, glmFormula, glmFormulaOfChoice, glmLink, glmLinkChoices, glmLinkChoicesByFamily, glmOffset, glmPredictorVariables, glmResponseVariable, glmShowAnova, glmShowConfint, glmSubgroupExposureVariable, glmSubgroupVariables, glmTrialsVariable, locale, t,
} = inject('analysisContext');
const O = computed(() => optionText(locale.value));
const FAMILIES = ['gaussian', 'binomial', 'poisson', 'quasipoisson', 'Gamma', 'quasibinomial', 'negative.binomial', 'inverse.gaussian', 'quasi'].filter((family) => family in glmLinkChoicesByFamily);
const isFactor = (variable) => ['factor', 'text'].includes(variable.type) || ['nominal', 'ordinal'].includes(variable.role);
const factors = computed(() => dataset.value.variables.filter((variable) => glmPredictorVariables.value.includes(variable.id) && variable.id !== glmResponseVariable.value && isFactor(variable)));
const isNumber = (variable) => ['number', 'integer'].includes(variable.type);
// Numbers, or two words: a yes or no.
const responses = computed(() => {
  const rows = usedRows(dataset.value);
  return dataset.value.variables.filter((variable) => isNumber(variable) || (variable.role !== 'id' && distinctValues(rows, variable.name).length === 2));
});
const response = computed(() => dataset.value.variables.find((variable) => variable.id === glmResponseVariable.value));
const kinds = computed(() => (response.value ? distinctValues(usedRows(dataset.value), response.value.name) : []));
const binaryFamily = computed(() => ['binomial', 'quasibinomial'].includes(glmFamily.value));
// The value to be modelled is asked for the column itself, not for a response that is written by hand.
const countFamily = computed(() => ['poisson', 'quasipoisson'].includes(glmFamily.value));
// Rows that are groups: the events in the response, the total in another column.
const takesTotals = computed(() => binaryFamily.value && Boolean(response.value) && isNumber(response.value));
const grouped = computed(() => takesTotals.value && Boolean(glmTrialsVariable.value));
const asksEvent = computed(() => !grouped.value && (binaryFamily.value || (countFamily.value && response.value && !isNumber(response.value))) && kinds.value.length === 2 && glmFormula.value.split('~')[0].trim() === glmFormulaOfChoice().split('~')[0].trim());
const values = computed(() => {
  return response.value ? usedRows(dataset.value).map((row) => row[response.value.name]).filter((value) => typeof value === 'number' && Number.isFinite(value)) : [];
});
// A Poisson model of a yes or no: the usual errors are too large for it.
const riskAdvice = computed(() => (countFamily.value && glmErrors.value === 'model' && !glmOffset.value ? 'glm.suggest.robust' : ''));
// The response against the chosen family, before running: the same conditions as run.js.
const problem = computed(() => {
  const family = glmFamily.value;
  if (/cbind/.test(glmFormula.value)) return '';
  if (response.value && !isNumber(response.value)) return binaryFamily.value || countFamily.value ? (kinds.value.length === 2 ? riskAdvice.value : 'glm.problem.binary') : 'glm.problem.words';
  if (!values.value.length) return '';
  const binary = values.value.every((value) => value === 0 || value === 1);
  if (grouped.value) return '';
  if (binaryFamily.value) return kinds.value.length === 2 ? '' : 'glm.problem.binary';
  if (['poisson', 'quasipoisson', 'negative.binomial'].includes(family)) return values.value.every((value) => value >= 0 && Number.isInteger(value)) ? (binary ? riskAdvice.value : '') : 'glm.problem.count';
  if (['Gamma', 'inverse.gaussian'].includes(family)) return values.value.every((value) => value > 0) ? '' : 'glm.problem.positive';
  return family === 'gaussian' && binary ? 'glm.suggest.binomial' : '';
});
// The log link of a Poisson model would otherwise stay in a logistic regression: another model, with nothing said.
const useUsualLink = () => { [glmLink.value] = glmLinkChoices.value; };
// What can be compared in subgroups is a predictor of the model, and only where the link gives a ratio.
const comparable = computed(() => glmPredictorVariables.value.map((id) => dataset.value.variables.find((v) => v.id === id)).filter(Boolean));
const dividing = computed(() => ({ ids: dataset.value.variables.filter((v) => ![glmResponseVariable.value, glmSubgroupExposureVariable.value].includes(v.id)).map((v) => v.id), reason: 'used' }));
const inSubgroups = computed(() => Boolean(glmSubgroupExposureVariable.value || glmSubgroupVariables.value.length));
// The same question asked twice: subgroups of a column whose effect already depends on another one in the model.
const twice = computed(() => {
  const own = formulaAliases(dataset.value).find(({ variable }) => variable.id === glmSubgroupExposureVariable.value);
  return own && inProduct(glmFormula.value, own.alias) ? modelText(locale.value)('subgroups.same', { a: own.variable.label || own.variable.name }) : '';
});
</script>

<template>
  <ColumnField id="glm-response-variable" name="glmResponseVariable" label="glmResponse" kind="numericOrTwo" :variables="responses" required />
  <ColumnListPicker id="glm-predictors" v-model="glmPredictorVariables" kind="predictors" order="sequential" :label="t('glmPredictors')" :accepts="{ ids: dataset.variables.filter((v) => v.id !== glmResponseVariable).map((v) => v.id), reason: 'used' }" :dataset="dataset" :locale="locale" />
  <ChoiceField id="glm-family" name="glmFamily" label="glmFamily" :values="FAMILIES" code @change="useUsualLink">
    <p v-if="problem" class="field-warning" role="status">{{ O(problem) }} <button v-if="problem === 'glm.suggest.robust'" type="button" class="ui-button ui-button--text" @click="glmErrors = 'HC0'">{{ O('glm.suggest.robust.action') }}</button><button v-if="['glm.suggest.binomial', 'glm.problem.words'].includes(problem)" type="button" class="ui-button ui-button--text" @click="glmFamily = 'binomial'; useUsualLink()">{{ O('glm.use.binomial') }}</button></p>
  </ChoiceField>
  <ColumnField v-if="takesTotals" id="glm-trials" name="glmTrialsVariable" :label-text="O('label.glmTrialsVariable')" kind="numeric" :exclude="[glmResponseVariable]" empty="none" />
  <EventValuePicker v-if="asksEvent" id="glm-event-value" v-model="glmEventValue" :dataset="dataset" :variable-id="glmResponseVariable" :locale="locale"
    :words="{ title: O('glm.event'), help: O('glm.event.help'), required: O('glm.problem.event') }" />
  <ChoiceField id="glm-link" name="glmLink" label="glmLink" :values="glmLinkChoices" code />
  <ChoiceField v-if="glmFamily === 'quasi'" id="glm-quasi-variance" name="glmQuasiVariance" label="glmQuasiVariance" :values="['constant', 'mu(1-mu)', 'mu', 'mu^2', 'mu^3']" code />
  <NumberField v-if="glmFamily === 'negative.binomial'" id="glm-theta" name="glmTheta" label="glmTheta" :min="0.000000000001" />
  <NumberField v-if="glmLink === 'power'" id="glm-power" name="glmPower" label="glmPower" />
  <FormulaField id="glm-formula" name="glmFormula" label="formula" help="formula" :build="glmFormulaOfChoice" :choose="(ids) => { glmPredictorVariables = ids; }" />
  <FactorOrderField id="glm-levels" name="glmLevels" :label-text="O('label.factorOrder')" help="factorOrder" :variables="factors" :compares="() => (glmFactorContrast || 'contr.treatment') === 'contr.treatment'" />
  <ChoiceField id="glm-errors" name="glmErrors" :label-text="O('label.standardErrors')" help="standardErrors" set="standardErrors" :values="ERROR_KINDS" />
  <ColumnField v-if="glmErrors === 'cluster'" id="glm-cluster" name="glmClusterVariable" :label-text="O('label.clusterVariable')" help="clusterVariable" kind="any" required :exclude="[glmResponseVariable]" />
  <CheckField id="glm-show-confint" name="glmShowConfint" label="glmShowConfint" :label-text="glmErrors === 'model' ? '' : O('label.glmRobustIntervals')" />
  <NumberField v-if="glmShowConfint || (['logit', 'log'].includes(glmLink) && glmSubgroupVariables.length)" id="glm-confidence" name="glmConfidence" label="glmConfidence" help="confidence" :min="0.01" :max="0.99" :step="0.01" level />
  <CheckField id="glm-show-anova" name="glmShowAnova" label="glmShowAnova" />
  <template v-if="['logit', 'log'].includes(glmLink)">
    <ColumnField id="glm-subgroup-exposure" name="glmSubgroupExposureVariable" :label-text="O('label.glmSubgroupExposureVariable')" :variables="comparable" empty="none" />
    <p v-if="twice" class="field-warning subgroup-twice" role="status">{{ twice }}</p>
    <ColumnListPicker v-if="inSubgroups" id="glm-subgroups" v-model="glmSubgroupVariables" kind="factors" :hint="O('field.coxSubgroupVariables')" :label="O('label.coxSubgroupVariables')" :max="8" :accepts="dividing" :dataset="dataset" :locale="locale" />
  </template>
  <MoreOptions>
    <ColumnField v-if="!grouped" id="glm-weights" name="glmWeights" label="regressionWeights" help="weightsVariable" kind="numeric" :exclude="[glmResponseVariable]" empty="none" />
    <ColumnField id="glm-offset" name="glmOffset" label="glmOffset" kind="numeric" :exclude="[glmResponseVariable]" empty="none" />
    <ChoiceField id="glm-na-action" name="glmNaAction" label="regressionNaAction" help="na" set="na" :values="['omit', 'exclude', 'fail']" code />
    <ChoiceField id="glm-contrast" name="glmFactorContrast" label="glmContrasts" help="contrast" set="contrast" :values="['contr.treatment', 'contr.sum', 'contr.helmert']" code />
    <ChoiceField v-if="glmErrors === 'model' && (glmShowConfint || glmSubgroupVariables.length)" id="glm-confint-test" name="glmConfintTest" label="glmConfintTest" :values="['LRT', 'Rao']" code />
    <ChoiceField v-if="glmShowAnova" id="glm-anova-test" name="glmAnovaTest" label="glmAnovaTest" :values="['default', 'Chisq', 'Rao', 'F', 'Cp', 'none']" />
    <NumberField v-if="glmShowAnova" id="glm-dispersion" name="glmDispersion" label="glmDispersion" :min="0.000000000001" empty="automatic" />
    <NumberListField id="glm-start" name="glmStart" label="glmStart" help="startValues" example="0, 0.1, -0.2" empty="automatic" />
    <div class="option-grid">
      <NumberField id="glm-epsilon" name="glmEpsilon" label="glmEpsilon" help="epsilon" :min="0.000000000001" />
      <NumberField id="glm-maxit" name="glmMaxit" label="glmMaxit" help="maxit" :min="1" :step="1" />
    </div>
  </MoreOptions>
</template>
