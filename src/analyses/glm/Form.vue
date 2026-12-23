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
import { optionText } from '../../i18n/options/index.js';
import { usedRows } from '../../services/used-rows.js';

const {
  dataset, glmFamily, glmFormula, glmFormulaOfChoice, glmLink, glmLinkChoices, glmLinkChoicesByFamily, glmPredictorVariables, glmResponseVariable, glmShowAnova, glmShowConfint, locale, t,
} = inject('analysisContext');
const O = computed(() => optionText(locale.value));
const FAMILIES = ['gaussian', 'binomial', 'poisson', 'quasipoisson', 'Gamma', 'quasibinomial', 'negative.binomial', 'inverse.gaussian', 'quasi'].filter((family) => family in glmLinkChoicesByFamily);
const isFactor = (variable) => ['factor', 'text'].includes(variable.type) || ['nominal', 'ordinal'].includes(variable.role);
const factors = computed(() => dataset.value.variables.filter((variable) => glmPredictorVariables.value.includes(variable.id) && variable.id !== glmResponseVariable.value && isFactor(variable)));
const values = computed(() => {
  const response = dataset.value.variables.find((variable) => variable.id === glmResponseVariable.value);
  return response ? usedRows(dataset.value).map((row) => row[response.name]).filter((value) => typeof value === 'number' && Number.isFinite(value)) : [];
});
// The response against the chosen family, before running: the same conditions as run.js.
const problem = computed(() => {
  const family = glmFamily.value;
  if (!values.value.length || /cbind/.test(glmFormula.value)) return '';
  const binary = values.value.every((value) => value === 0 || value === 1);
  if (['binomial', 'quasibinomial'].includes(family)) return binary ? '' : 'glm.problem.binary';
  if (['poisson', 'quasipoisson', 'negative.binomial'].includes(family)) return values.value.every((value) => value >= 0 && Number.isInteger(value)) ? '' : 'glm.problem.count';
  if (['Gamma', 'inverse.gaussian'].includes(family)) return values.value.every((value) => value > 0) ? '' : 'glm.problem.positive';
  return family === 'gaussian' && binary ? 'glm.suggest.binomial' : '';
});
</script>

<template>
  <ColumnField id="glm-response-variable" name="glmResponseVariable" label="glmResponse" kind="numeric" required />
  <ColumnListPicker id="glm-predictors" v-model="glmPredictorVariables" kind="predictors" order="sequential" :label="t('glmPredictors')" :accepts="{ ids: dataset.variables.filter((v) => v.id !== glmResponseVariable).map((v) => v.id), reason: 'used' }" :dataset="dataset" :locale="locale" />
  <ChoiceField id="glm-family" name="glmFamily" label="glmFamily" :values="FAMILIES" code>
    <p v-if="problem" class="field-warning" role="status">{{ O(problem) }} <button v-if="problem === 'glm.suggest.binomial'" type="button" class="ui-button ui-button--text" @click="glmFamily = 'binomial'">{{ O('glm.use.binomial') }}</button></p>
  </ChoiceField>
  <ChoiceField id="glm-link" name="glmLink" label="glmLink" :values="glmLinkChoices" code />
  <ChoiceField v-if="glmFamily === 'quasi'" id="glm-quasi-variance" name="glmQuasiVariance" label="glmQuasiVariance" :values="['constant', 'mu(1-mu)', 'mu', 'mu^2', 'mu^3']" code />
  <NumberField v-if="glmFamily === 'negative.binomial'" id="glm-theta" name="glmTheta" label="glmTheta" :min="0.000000000001" />
  <NumberField v-if="glmLink === 'power'" id="glm-power" name="glmPower" label="glmPower" />
  <FormulaField id="glm-formula" name="glmFormula" label="formula" help="formula" :build="glmFormulaOfChoice" hint="glmFormulaHint" />
  <FactorOrderField id="glm-levels" name="glmLevels" :label-text="O('label.factorOrder')" help="factorOrder" :variables="factors" />
  <CheckField id="glm-show-confint" name="glmShowConfint" label="glmShowConfint" />
  <NumberField v-if="glmShowConfint" id="glm-confidence" name="glmConfidence" label="glmConfidence" help="confidence" :min="0.01" :max="0.99" :step="0.01" level />
  <CheckField id="glm-show-anova" name="glmShowAnova" label="glmShowAnova" />
  <MoreOptions>
    <ColumnField id="glm-weights" name="glmWeights" label="regressionWeights" help="weightsVariable" kind="numeric" :exclude="[glmResponseVariable]" empty="none" />
    <ColumnField id="glm-offset" name="glmOffset" label="glmOffset" kind="numeric" :exclude="[glmResponseVariable]" empty="none" />
    <ChoiceField id="glm-na-action" name="glmNaAction" label="regressionNaAction" help="na" set="na" :values="['omit', 'exclude', 'fail']" code />
    <ChoiceField id="glm-contrast" name="glmFactorContrast" label="glmContrasts" help="contrast" set="contrast" :values="['contr.treatment', 'contr.sum', 'contr.helmert']" code />
    <ChoiceField v-if="glmShowConfint" id="glm-confint-test" name="glmConfintTest" label="glmConfintTest" :values="['LRT', 'Rao']" code />
    <ChoiceField v-if="glmShowAnova" id="glm-anova-test" name="glmAnovaTest" label="glmAnovaTest" :values="['default', 'Chisq', 'Rao', 'F', 'Cp', 'none']" />
    <NumberField v-if="glmShowAnova" id="glm-dispersion" name="glmDispersion" label="glmDispersion" :min="0.000000000001" empty="automatic" />
    <NumberListField id="glm-start" name="glmStart" label="glmStart" help="startValues" example="0, 0.1, -0.2" empty="automatic" />
    <div class="option-grid">
      <NumberField id="glm-epsilon" name="glmEpsilon" label="glmEpsilon" help="epsilon" :min="0.000000000001" />
      <NumberField id="glm-maxit" name="glmMaxit" label="glmMaxit" help="maxit" :min="1" :step="1" />
    </div>
  </MoreOptions>
</template>
