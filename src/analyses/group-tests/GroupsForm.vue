<script setup>
import { computed } from 'vue';
import CheckField from '../../components/fields/CheckField.vue';
import ChoiceField from '../../components/fields/ChoiceField.vue';
import ColumnField from '../../components/fields/ColumnField.vue';
import AnovaOptions from '../group-comparison/AnovaOptions.vue';
import RankOptions from '../group-comparison/RankOptions.vue';
import TTestOptions from '../ttests/TTestOptions.vue';
import CompareBy from './CompareBy.vue';
import { useGroupChoices } from './use-choices.js';

const { O, by, byValues, choices, controlGroup, dataset, groupVariable, numericVariables, ordered, testName } = useGroupChoices('groups');
// Ordinal columns written in words can be ranked too.
const outcomes = computed(() => [...new Set([...numericVariables.value, ...dataset.value.variables.filter((variable) => variable.role === 'ordinal')])]);
const control = computed({ get: () => choices.value.control, set: (value) => { controlGroup.value = value; } });
const controls = computed(() => [{ value: '', name: O.value('choice.controlGroup.none') }, ...choices.value.levels.map((level) => ({ value: level, name: level }))]);
</script>

<template>
  <ColumnField id="outcome-variable" name="outcomeVariable" label="dependent" :variables="outcomes" required />
  <ColumnField id="group-variable" name="groupVariable" label="group" kind="category" required>
    <p v-if="groupVariable && choices.count < 2" class="field-warning" role="status">{{ O('group.problem.few') }}</p>
    <p v-else-if="choices.count" class="option-field-note" id="groups-count">{{ O('groups.count', { n: choices.count, groups: choices.levels.length > 8 ? choices.levels.slice(0, 8).join(', ') + ', …' : choices.levels.join(', ') }) }}</p>
  </ColumnField>
  <template v-if="choices.count > 1">
    <CompareBy v-model:by="by" :values="byValues" :rank-only="choices.rankOnly" :O="O" />
    <CheckField v-if="choices.count > 2" id="groups-ordered" v-model="ordered" :label-text="O('label.groupsOrdered')" help="groupsOrdered" :note="ordered ? O('groups.orderIs', { order: choices.levels.join(' < ') }) + ' ' + O('groups.orderChange') : ''" />
    <ChoiceField v-if="choices.count > 2 && !ordered" id="control-group" v-model="control" :label-text="O('label.controlGroup')" help="controlGroup" :values="controls" />
    <p v-if="testName" class="form-hint" id="test-that-runs" role="status">{{ O('groups.willRun', { test: testName }) }}</p>
    <TTestOptions v-if="choices.count === 2 && by === 'mean'" mode="independent" :names="choices.levels" />
    <RankOptions v-else-if="by === 'rank' && !ordered" :group-count="choices.count" :control="Boolean(control)" />
    <p v-else-if="control" class="form-hint">{{ O('groups.dunnett') }}</p>
    <AnovaOptions v-else-if="!ordered" />
  </template>
</template>
