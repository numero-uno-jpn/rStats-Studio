<script setup>
import { computed, inject } from 'vue';
import ChoiceField from '../../components/fields/ChoiceField.vue';
import ColumnField from '../../components/fields/ColumnField.vue';
import MoreOptions from '../../components/fields/MoreOptions.vue';
import NumberField from '../../components/fields/NumberField.vue';
import { optionText } from '../../i18n/options/index.js';
import { contingencyTestName } from '../../i18n/contingency-tests.js';
import { directText } from '../../i18n/direct-entry.js';
import { CONTINGENCY_TESTS, EFFECT_METHODS, contingencyProblem, contingencySettings, crossTable, isPairedTest } from '../../services/contingency.js';
import { orderedLevels } from '../../services/data-definitions.js';
import { usedRows } from '../../services/used-rows.js';
import { takesStrata } from './strata.js';

const { contingencyColumnVariable, contingencyRowVariable, contingencyTest, dataset, locale, t } = inject('analysisContext');
// The table typed in the left pane (composables/useDirectEntry.js) instead of two columns of the data.
const direct = inject('directEntry');
const { active: isDirect, oneProportion, testHint, tests: directTests } = direct;
// Events and total of one group: another test, with its own settings.
const isOne = computed(() => isDirect.value && oneProportion.value);
const D = computed(() => directText(locale.value));
const O = computed(() => optionText(locale.value));
const tests = computed(() => (isDirect.value ? directTests.value : CONTINGENCY_TESTS).map((test) => ({ value: test, name: contingencyTestName(locale.value, test), note: O.value(`choice.contingencyTest.${test}.note`) })));
const columnOf = (id) => dataset.value.variables.find((variable) => variable.id === id);
const levelsOf = (id) => { const variable = columnOf(id); return variable ? orderedLevels(variable, usedRows(dataset.value).map((row) => row[variable.name])).map((level) => ({ value: level, name: level })) : []; };
const variables = computed(() => dataset.value.variables.filter((variable) => variable.role !== 'id' && (variable.role !== 'continuous' || new Set(usedRows(dataset.value).map((row) => row[variable.name]).filter((value) => value !== null && value !== undefined && value !== '')).size === 2)));
const table = computed(() => {
  if (isDirect.value) return direct.counts.value;
  const [rows, columns] = [columnOf(contingencyRowVariable.value), columnOf(contingencyColumnVariable.value)];
  return rows && columns ? crossTable(rows, columns, usedRows(dataset.value), { square: isPairedTest(contingencyTest.value) }) : null;
});
// Why the chosen test cannot be used on this table, before running: the same rule as run.js.
const problem = computed(() => (isDirect.value || !table.value ? null : contingencyProblem(contingencyTest.value, table.value)));
// The settings that have a part in this test of this table.
const settings = computed(() => (table.value && !isOne.value ? contingencySettings(contingencyTest.value, table.value) : {}));
</script>

<template>
  <div class="contingency-source">
    <p v-if="isDirect" class="ui-help">{{ D('usesTable') }}</p>
    <button type="button" class="ui-button ui-button--text" @click="direct.show(isDirect ? 'data' : 'direct', { stay: true })">{{ D(isDirect ? 'toData' : 'toDirect') }}</button>
  </div>
  <template v-if="!isDirect">
  <ColumnField id="contingency-row-variable" name="contingencyRowVariable" label="contingencyRow" kind="category" :variables="variables" required :exclude="[contingencyColumnVariable]" />
  <ColumnField id="contingency-column-variable" name="contingencyColumnVariable" label="contingencyColumn" kind="category" :variables="variables" required :exclude="[contingencyRowVariable]" />
  </template>
  <template v-if="isOne">
    <NumberField id="frequency-test-proportion" name="frequencyTestProportion" label="frequencyTestProportion" :min="0.000001" :max="0.999999" />
    <ChoiceField id="frequency-test-alternative" name="frequencyTestAlternative" label="ttestAlternative" help="alternative" set="alternative" :values="['two.sided', 'less', 'greater']" />
    <NumberField id="frequency-test-confidence" name="frequencyTestConfidence" label="confidenceLevel" help="confidence" :min="0.001" :max="0.999" level />
  </template>
  <ChoiceField v-else id="contingency-test" name="contingencyTest" label="contingencyTest" :values="tests">
    <p v-if="problem || testHint && isDirect" class="field-warning" role="status">{{ problem ? t(problem) : testHint }}</p>
  </ChoiceField>
  <ColumnField v-if="!isDirect && takesStrata(contingencyTest)" id="contingency-strata" name="contingencyStrataVariable" :label-text="O('label.contingencyStrataVariable')" kind="category" empty="none" :variables="variables" :exclude="[contingencyRowVariable, contingencyColumnVariable]" />
  <template v-if="contingencyTest === 'accuracy' && !isDirect">
    <ChoiceField id="contingency-positive" name="contingencyPositive" label="contingencyPositive" :values="levelsOf(contingencyRowVariable)" required />
    <ChoiceField id="contingency-disease" name="contingencyDisease" label="contingencyDisease" :values="levelsOf(contingencyColumnVariable)" required />
  </template>
  <ChoiceField v-if="settings.alternative" id="contingency-alternative" name="contingencyAlternative" label="ttestAlternative" set="alternative" :values="['two.sided', 'less', 'greater']" />
  <NumberField v-if="settings.confLevel" id="contingency-confidence" name="contingencyConfidence" label="confidenceLevel" help="confidence" :min="0.001" :max="0.999" level />
  <NumberField v-if="settings.prevalence" id="contingency-prevalence" name="contingencyPrevalence" :label-text="O('label.contingencyPrevalence')" :min="0" :max="1" empty="automatic" />
  <MoreOptions v-if="settings.risks">
    <ChoiceField v-if="settings.odds" id="contingency-odds-method" name="contingencyOddsMethod" :label-text="O('label.contingencyOddsMethod')" help="effectMethod" :values="EFFECT_METHODS.odds" />
    <ChoiceField id="contingency-ratio-method" name="contingencyRatioMethod" :label-text="O('label.contingencyRatioMethod')" help="effectMethod" :values="EFFECT_METHODS.ratio" />
    <ChoiceField id="contingency-difference-method" name="contingencyDifferenceMethod" :label-text="O('label.contingencyDifferenceMethod')" help="effectMethod" :values="EFFECT_METHODS.difference" />
  </MoreOptions>
</template>
