<script setup>
import { computed, inject } from 'vue';
import ChoiceField from '../../components/fields/ChoiceField.vue';
import ColumnField from '../../components/fields/ColumnField.vue';
import { optionText } from '../../i18n/options/index.js';
import { contingencyTestName } from '../../i18n/contingency-tests.js';
import { directText } from '../../i18n/direct-entry.js';
import { CONTINGENCY_TESTS, contingencyProblem, crossTable, isPairedTest } from '../../services/contingency.js';
import { orderedLevels } from '../../services/data-definitions.js';
import { usedRows } from '../../services/used-rows.js';

const { contingencyColumnVariable, contingencyRowVariable, contingencyTest, dataset, locale, t } = inject('analysisContext');
// The table typed in the left pane (composables/useDirectEntry.js) instead of two columns of the data.
const direct = inject('directEntry');
const { active: isDirect, testHint, tests: directTests } = direct;
const D = computed(() => directText(locale.value));
const O = computed(() => optionText(locale.value));
const tests = computed(() => (isDirect.value ? directTests.value : CONTINGENCY_TESTS).map((test) => ({ value: test, name: contingencyTestName(locale.value, test), note: O.value(`choice.contingencyTest.${test}.note`) })));
const columnOf = (id) => dataset.value.variables.find((variable) => variable.id === id);
const levelsOf = (id) => { const variable = columnOf(id); return variable ? orderedLevels(variable, usedRows(dataset.value).map((row) => row[variable.name])).map((level) => ({ value: level, name: level })) : []; };
const variables = computed(() => dataset.value.variables.filter((variable) => variable.role !== 'id' && (variable.role !== 'continuous' || new Set(dataset.value.rows.map((row) => row[variable.name]).filter((value) => value !== null && value !== undefined && value !== '')).size === 2)));
// Why the chosen test cannot be used on this table, before running: the same rule as run.js.
const problem = computed(() => {
  if (isDirect.value) return null;
  const [rows, columns] = [columnOf(contingencyRowVariable.value), columnOf(contingencyColumnVariable.value)];
  return rows && columns ? contingencyProblem(contingencyTest.value, crossTable(rows, columns, usedRows(dataset.value), { square: isPairedTest(contingencyTest.value) })) : null;
});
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
  <ChoiceField id="contingency-test" name="contingencyTest" label="contingencyTest" :values="tests">
    <p v-if="problem || testHint && isDirect" class="field-warning" role="status">{{ problem ? t(problem) : testHint }}</p>
  </ChoiceField>
  <template v-if="contingencyTest === 'accuracy' && !isDirect">
    <ChoiceField id="contingency-positive" name="contingencyPositive" label="contingencyPositive" :values="levelsOf(contingencyRowVariable)" required />
    <ChoiceField id="contingency-disease" name="contingencyDisease" label="contingencyDisease" :values="levelsOf(contingencyColumnVariable)" required />
  </template>
</template>
