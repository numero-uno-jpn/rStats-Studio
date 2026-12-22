<script setup>
import { computed, inject } from 'vue';
import ChoiceField from '../../components/fields/ChoiceField.vue';
import ColumnField from '../../components/fields/ColumnField.vue';
import { optionText } from '../../i18n/options/index.js';
import { tableOneLabel } from '../../i18n/table-one.js';
import { CONTINGENCY_TESTS, contingencyProblem, crossTable } from '../../services/contingency.js';
import { orderedLevels } from '../../services/data-definitions.js';

const { contingencyColumnVariable, contingencyRowVariable, contingencyTest, dataset, locale, t } = inject('analysisContext');
const O = computed(() => optionText(locale.value));
// The names of the tests are those of the result (ContingencyResults.vue) and Table 1.
const OWN_NAMES = { auto: 'contingencyAuto', 'stuart-maxwell': 'contingencyStuartMaxwell', accuracy: 'contingencyAccuracy' };
const tests = computed(() => CONTINGENCY_TESTS.map((test) => ({ value: test, name: OWN_NAMES[test] ? t(OWN_NAMES[test]) : tableOneLabel(locale.value)('tableOneTest.' + test), note: O.value(`choice.contingencyTest.${test}.note`) })));
const columnOf = (id) => dataset.value.variables.find((variable) => variable.id === id);
const levelsOf = (id) => { const variable = columnOf(id); return variable ? orderedLevels(variable, dataset.value.rows.map((row) => row[variable.name])).map((level) => ({ value: level, name: level })) : []; };
const variables = computed(() => dataset.value.variables.filter((variable) => variable.role !== 'id' && (variable.role !== 'continuous' || new Set(dataset.value.rows.map((row) => row[variable.name]).filter((value) => value !== null && value !== undefined && value !== '')).size === 2)));
// Why the chosen test cannot be used on this table, before running: the same rule as run.js.
const problem = computed(() => {
  const [rows, columns] = [columnOf(contingencyRowVariable.value), columnOf(contingencyColumnVariable.value)];
  return rows && columns ? contingencyProblem(contingencyTest.value, crossTable(rows, columns, dataset.value.rows, { square: contingencyTest.value === 'stuart-maxwell' })) : null;
});
</script>

<template>
  <ColumnField id="contingency-row-variable" name="contingencyRowVariable" label="contingencyRow" kind="category" :variables="variables" required :exclude="[contingencyColumnVariable]" />
  <ColumnField id="contingency-column-variable" name="contingencyColumnVariable" label="contingencyColumn" kind="category" :variables="variables" required :exclude="[contingencyRowVariable]" />
  <ChoiceField id="contingency-test" name="contingencyTest" label="contingencyTest" :values="tests">
    <p v-if="problem" class="field-warning" role="status">{{ t(problem) }}</p>
  </ChoiceField>
  <template v-if="contingencyTest === 'accuracy'">
    <ChoiceField id="contingency-positive" name="contingencyPositive" label="contingencyPositive" :values="levelsOf(contingencyRowVariable)" required />
    <ChoiceField id="contingency-disease" name="contingencyDisease" label="contingencyDisease" :values="levelsOf(contingencyColumnVariable)" required />
  </template>
</template>
