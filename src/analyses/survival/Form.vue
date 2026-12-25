<script setup>
import { computed, inject } from 'vue';
import EventValuePicker from '../../components/EventValuePicker.vue';
import CheckField from '../../components/fields/CheckField.vue';
import ChoiceField from '../../components/fields/ChoiceField.vue';
import ColumnField from '../../components/fields/ColumnField.vue';
import MoreOptions from '../../components/fields/MoreOptions.vue';
import NumberField from '../../components/fields/NumberField.vue';
import { optionText } from '../../i18n/options/index.js';
import { orderedLevels } from '../../services/data-definitions.js';
import { usedRows } from '../../services/used-rows.js';

const {
  dataset, locale, survivalConfType, survivalEventValue, survivalGroupVariable, survivalIdVariable, survivalRho, survivalRmean, survivalStartVariable, survivalStatusVariable, survivalTimeVariable, survivalWeightsVariable, t,
} = inject('analysisContext');
const O = computed(() => optionText(locale.value));
const named = (set, items) => items.map(([value, key]) => ({ value, name: t(key), note: O.value(`choice.${set}.${value}.note`) ?? '' }));
const curves = computed(() => named('survivalFun', [['surv', 'survivalProbability'], ['event', 'cumulativeIncidence'], ['cumhaz', 'cumulativeHazard'], ['cloglog', 'cloglog']]));
const hazards = computed(() => named('survivalCtype', [[1, 'survivalCtypeNA'], [2, 'survivalCtypeFH']]));
const estimators = computed(() => named('survivalStype', [[1, 'survivalStypeKM'], [2, 'survivalStypeExp']]));
const robust = computed(() => named('survivalRobust', [['auto', 'automatic'], ['true', 'yes'], ['false', 'no']]));
const means = computed(() => named('survivalRmean', [['common', 'survivalRmeanCommon'], ['individual', 'survivalRmeanIndividual'], ['none', 'survivalRmeanNone'], ['custom', 'survivalRmeanCustom']]));
// Short names that older work may hold (survfit takes them) show as what they stand for.
const SHORT = { p: 'plain', a: 'arcsin', n: 'none', 'log-': 'log-log', logi: 'logit' };
const confTypes = computed(() => ['log', 'log-log', 'plain', 'logit', 'arcsin', 'none'].map((type) => {
  const value = SHORT[survivalConfType.value] === type ? survivalConfType.value : type;
  return { value, name: `${O.value(`choice.survivalConfType.${type}`)} (${value})`, note: O.value(`choice.survivalConfType.${type}.note`) };
}));
const testName = computed(() => {
  const rho = survivalRho.value;
  if (typeof rho !== 'number' || !Number.isFinite(rho)) return '';
  return O.value(rho === 0 ? 'survival.rho.0' : rho === 1 ? 'survival.rho.1' : rho > 0 ? 'survival.rho.early' : 'survival.rho.late');
});
// The groups in the order the test for trend takes them.
const groupOrder = computed(() => {
  const variable = dataset.value.variables.find((item) => item.id === survivalGroupVariable.value);
  return variable ? orderedLevels(variable, usedRows(dataset.value).map((row) => row[variable.name]).filter((value) => value !== null && value !== undefined && value !== '')) : [];
});
const used = (own) => [survivalTimeVariable, survivalStatusVariable, survivalGroupVariable, survivalStartVariable, survivalIdVariable, survivalWeightsVariable].map((item) => item.value).filter((id) => id && id !== own);
// The subject number is the usual choice here, so the ID column is offered, too.
const idColumns = computed(() => dataset.value.variables.map((variable) => (variable.role === 'id' ? { ...variable, role: 'nominal' } : variable)));
</script>

<template>
  <ColumnField id="survival-time-variable" name="survivalTimeVariable" label="survivalTime" help="survivalTime" kind="numeric" required :exclude="used(survivalTimeVariable)" />
  <ColumnField id="survival-status-variable" name="survivalStatusVariable" label="survivalStatus" help="survivalStatus" required :exclude="used(survivalStatusVariable)" />
  <EventValuePicker id="survival-event-value" v-model="survivalEventValue" :dataset="dataset" :variable-id="survivalStatusVariable" :locale="locale" />
  <ColumnField id="survival-group-variable" name="survivalGroupVariable" :label-text="O('label.survivalGroup')" kind="category" empty="none" :exclude="used(survivalGroupVariable)" />
  <ChoiceField id="survival-function" name="survivalFun" label="survivalFunction" :values="curves" />
  <NumberField v-if="survivalGroupVariable && !survivalStartVariable && !survivalWeightsVariable" id="survival-rho" name="survivalRho" label="survivalRho">
    <p v-if="testName" class="option-field-note" role="status">{{ testName }}</p>
  </NumberField>
  <CheckField v-if="groupOrder.length > 2 && !survivalStartVariable && !survivalWeightsVariable" id="survival-trend" name="survivalTrend" :label-text="O('label.survivalTrend')" :note="groupOrder.join(' < ')" />
  <NumberField v-if="!['none', 'n'].includes(survivalConfType)" id="survival-conf-int" name="survivalConfInt" label="survivalConfInt" help="confidence" :min="0.001" :max="0.999" :step="0.01" level />
  <MoreOptions>
    <ChoiceField id="survival-conf-type" name="survivalConfType" label="survivalConfType" :values="confTypes" />
    <ChoiceField id="survival-rmean" name="survivalRmean" label="survivalRmean" :values="means" />
    <NumberField v-if="survivalRmean === 'custom'" id="survival-rmean-limit" name="survivalRmeanLimit" label="survivalRmeanLimit" required :min="0.001" />
    <NumberField id="survival-scale" name="survivalScale" label="survivalScale" :min="0.000001" />
    <ChoiceField id="survival-stype" name="survivalStype" label="survivalStype" :values="estimators" />
    <ChoiceField id="survival-ctype" name="survivalCtype" label="survivalCtype" :values="hazards" />
    <ColumnField id="survival-start-variable" name="survivalStartVariable" label="survivalStart" kind="numeric" empty="none" :exclude="used(survivalStartVariable)" />
    <ColumnField v-if="survivalStartVariable" id="survival-id-variable" name="survivalIdVariable" label="survivalId" :variables="idColumns" empty="none" :exclude="used(survivalIdVariable)" />
    <ColumnField id="survival-weights-variable" name="survivalWeightsVariable" label="survivalWeights" kind="numeric" empty="none" :exclude="used(survivalWeightsVariable)" />
    <ChoiceField id="survival-robust" name="survivalRobust" label="survivalRobust" :values="robust" />
  </MoreOptions>
</template>
