<script setup>
import { computed, inject } from 'vue';
import ColumnListPicker from '../../components/ColumnListPicker.vue';
import EventValuePicker from '../../components/EventValuePicker.vue';
import CheckField from '../../components/fields/CheckField.vue';
import ChoiceField from '../../components/fields/ChoiceField.vue';
import ColumnField from '../../components/fields/ColumnField.vue';
import FactorOrderField from '../../components/fields/FactorOrderField.vue';
import FormField from '../../components/fields/FormField.vue';
import FormulaField from '../../components/fields/FormulaField.vue';
import MoreOptions from '../../components/fields/MoreOptions.vue';
import NumberField from '../../components/fields/NumberField.vue';
import NumberListField from '../../components/fields/NumberListField.vue';
import TextField from '../../components/fields/TextField.vue';
import { modelText } from '../../i18n/model-content.js';
import { optionText } from '../../i18n/options/index.js';
import { formulaAliases } from '../../services/analysisData.js';
import { inProduct } from '../../services/model-formula.js';
import { orderedLevels } from '../../services/data-definitions.js';
import { usedRows } from '../../services/used-rows.js';
import { coxCategories } from './categories.js';

const {
  addCoxSurvivalProfile, coxChangeVariables, coxSubgroupExposureVariable, coxSubgroupVariables, coxEventValue, coxFormula, coxFormulaOfChoice, coxPredictorVariables, coxProfileFormulaSupported, coxProfileVariables, coxStatusVariable, coxStrataVariable, coxSurvivalConfType, coxSurvivalProfiles, coxTimeVariable, dataset, locale, numericColumnVariables, removeCoxSurvivalProfile, t,
} = inject('analysisContext');
const O = computed(() => optionText(locale.value));
const nameOf = (variable) => variable.label || variable.name;
const cellsOf = (variable) => usedRows(dataset.value).map((row) => row[variable.name]);
const levelsOf = (variable) => orderedLevels(variable, cellsOf(variable));
// The categories of the model, whose order and reference can be chosen.
const factors = computed(() => {
  const aliases = new Map(formulaAliases(dataset.value).map(({ variable, alias }) => [variable.id, alias]));
  return coxCategories(dataset.value.variables, coxFormula.value, (id) => aliases.get(id));
});
const isBlank = (value) => value === '' || value === null || value === undefined;
const levelChoices = (variable, value) => [...(isBlank(value) ? [{ value: '', name: t('selectValue') }] : []), ...levelsOf(variable).map((level) => ({ value: level, name: level }))];
const candidates = computed(() => ({ ids: dataset.value.variables.filter((v) => ![coxTimeVariable.value, coxStatusVariable.value, coxStrataVariable.value].includes(v.id)).map((v) => v.id), reason: 'used' }));
// What can be compared in subgroups is a covariate of the model.
const comparable = computed(() => coxPredictorVariables.value.map((id) => dataset.value.variables.find((v) => v.id === id)).filter(Boolean));
const dividing = computed(() => ({ ids: dataset.value.variables.filter((v) => ![coxTimeVariable.value, coxStatusVariable.value, coxSubgroupExposureVariable.value].includes(v.id)).map((v) => v.id), reason: 'used' }));
// Times at which something changed: numbers that are not in the model already.
const changing = computed(() => ({ ids: numericColumnVariables.value.filter((v) => ![coxTimeVariable.value, coxStatusVariable.value, coxStrataVariable.value, ...coxPredictorVariables.value].includes(v.id)).map((v) => v.id), reason: 'used' }));
function middle(variable) {
  const numbers = cellsOf(variable).filter((value) => typeof value === 'number' && Number.isFinite(value)).sort((a, b) => a - b);
  return numbers.length ? numbers[Math.floor((numbers.length - 1) / 2)] : '';
}
// A new profile starts as a usual person of the data, to be changed.
function addProfile() {
  addCoxSurvivalProfile();
  const { values } = coxSurvivalProfiles.value.at(-1);
  for (const variable of coxProfileVariables.value) values[variable.id] = variable.profileKind === 'categorical' ? levelsOf(variable)[0] ?? '' : middle(variable);
}
// The same question asked twice: subgroups of a column whose effect already depends on another one in the model.
const twice = computed(() => {
  const own = formulaAliases(dataset.value).find(({ variable }) => variable.id === coxSubgroupExposureVariable.value);
  return own && inProduct(coxFormula.value, own.alias) ? modelText(locale.value)('subgroups.same', { a: own.variable.label || own.variable.name }) : '';
});
</script>

<template>
  <ColumnField id="cox-time-variable" name="coxTimeVariable" label="survivalTime" help="survivalTime" kind="numeric" required :exclude="[coxStatusVariable]" />
  <ColumnField id="cox-status-variable" name="coxStatusVariable" label="survivalStatus" help="survivalStatus" required :exclude="[coxTimeVariable]" />
  <EventValuePicker id="cox-event-value" v-model="coxEventValue" :dataset="dataset" :variable-id="coxStatusVariable" :locale="locale" />
  <ColumnListPicker id="cox-predictors" v-model="coxPredictorVariables" kind="predictors" :label="t('coxPredictors')" required :accepts="candidates" :dataset="dataset" :locale="locale" />
  <ColumnListPicker id="cox-changes" v-model="coxChangeVariables" kind="variables" foldable :max="4" :label="O('label.coxChangeVariables')" :hint="O('field.coxChangeVariables')" :accepts="changing" :dataset="dataset" :locale="locale" />
  <ColumnField id="cox-strata-variable" name="coxStrataVariable" label="survivalGroup" kind="category" empty="none" :exclude="[coxStatusVariable, coxTimeVariable]" />
  <FormulaField id="cox-formula" name="coxFormula" label="formula" help="formula" :build="coxFormulaOfChoice" :factor="({ number, category }) => number && category" :choose="(ids) => { coxPredictorVariables = ids; }" />
  <FactorOrderField id="cox-levels" name="coxLevels" :label-text="O('label.factorOrder')" help="factorOrder" :variables="factors" format="list" />
  <NumberField id="cox-confidence" name="coxConfLevel" label="confidenceLevel" help="confidence" :min="0.001" :max="0.999" :step="0.01" level />
  <ColumnField id="cox-subgroup-exposure" name="coxSubgroupExposureVariable" :label-text="O('label.coxSubgroupExposureVariable')" :variables="comparable" empty="none" />
  <p v-if="twice" class="field-warning subgroup-twice" role="status">{{ twice }}</p>
  <ColumnListPicker v-if="coxSubgroupExposureVariable || coxSubgroupVariables.length" id="cox-subgroups" v-model="coxSubgroupVariables" kind="factors" :hint="O('field.coxSubgroupVariables')" :label="O('label.coxSubgroupVariables')" :max="8" :accepts="dividing" :dataset="dataset" :locale="locale" />
  <FormField v-if="!coxChangeVariables.length" id="cox-profiles" :label="O('label.coxProfiles')" help="coxProfiles" group>
    <p v-if="!coxProfileFormulaSupported" class="option-field-note">{{ O('cox.profiles.strata') }}</p>
    <p v-else-if="!coxProfileVariables.length" class="option-field-note">{{ t('coxProfileNoCovariates') }}</p>
    <template v-else>
      <div v-for="(profile, index) in coxSurvivalProfiles" :key="profile.id" class="cox-survival-profile">
        <TextField :id="'cox-profile-label-' + index" v-model="profile.label" label="coxProfileName" help="coxProfileName" />
        <div class="option-grid">
          <template v-for="variable in coxProfileVariables" :key="variable.id">
            <ChoiceField v-if="variable.profileKind === 'categorical'" :id="'cox-profile-' + index + '-' + variable.formulaName" :model-value="String(profile.values[variable.id] ?? '')" :label-text="nameOf(variable)" help="coxProfileValue" :values="levelChoices(variable, profile.values[variable.id])" @update:model-value="profile.values[variable.id] = $event" />
            <NumberField v-else :id="'cox-profile-' + index + '-' + variable.formulaName" :model-value="profile.values[variable.id] ?? ''" :label-text="nameOf(variable)" help="coxProfileValue" @update:model-value="profile.values[variable.id] = $event" />
          </template>
        </div>
        <button :id="'cox-remove-profile-' + index" type="button" class="ui-button ui-button--text" @click="removeCoxSurvivalProfile(index)">{{ t('removeProfile') }}</button>
      </div>
      <button v-if="coxSurvivalProfiles.length < 8" id="cox-add-profile" type="button" class="secondary-button" @click="addProfile">{{ t('addProfile') }}</button>
      <p v-else class="option-field-note">{{ t('coxProfileLimitReached') }}</p>
    </template>
  </FormField>
  <template v-if="coxProfileFormulaSupported && !coxChangeVariables.length">
    <NumberListField id="cox-survival-times" name="coxSurvivalTimes" label="coxSurvivalTimes" example="0, 12, 24" empty="automatic" />
    <NumberField v-if="coxSurvivalConfType !== 'none'" id="cox-survival-conf-int" name="coxSurvivalConfInt" label="coxSurvivalConfInt" help="confidence" :min="0.001" :max="0.999" :step="0.01" level />
  </template>
  <MoreOptions>
    <ColumnField id="cox-weights" name="coxWeights" label="regressionWeights" kind="numeric" empty="none" :exclude="[coxTimeVariable, coxStatusVariable]" />
    <ChoiceField id="cox-ties" name="coxTies" label="ties" :values="['efron', 'breslow', 'exact']" />
    <CheckField id="cox-robust" name="coxRobust" label="robustVariance" />
    <ChoiceField id="cox-zph-transform" name="coxZphTransform" :label-text="O('label.coxZphTransform')" :values="['km', 'rank', 'identity', 'log']" code />
    <CheckField id="cox-zph-global" name="coxZphGlobal" label="globalPhTest" />
    <ChoiceField v-if="coxProfileFormulaSupported && !coxChangeVariables.length" id="cox-survival-conf-type" name="coxSurvivalConfType" label="coxSurvivalConfType" help="survivalConfType" set="survivalConfType" :values="['log', 'log-log', 'plain', 'none']" code />
  </MoreOptions>
</template>
