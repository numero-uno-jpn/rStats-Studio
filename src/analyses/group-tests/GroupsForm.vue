<script setup>
import { computed } from 'vue';
import CheckField from '../../components/fields/CheckField.vue';
import ChoiceField from '../../components/fields/ChoiceField.vue';
import NumberField from '../../components/fields/NumberField.vue';
import ColumnField from '../../components/fields/ColumnField.vue';
import SortableList from '../../components/SortableList.vue';
import { generatedMessages } from '../../i18n/app-copy.js';
import { hasCategoryOrder } from '../../services/data-definitions.js';
import AnovaOptions from '../group-comparison/AnovaOptions.vue';
import RankOptions from '../group-comparison/RankOptions.vue';
import TTestOptions from '../ttests/TTestOptions.vue';
import CompareBy from './CompareBy.vue';
import GoalField from '../../components/fields/GoalField.vue';
import { useGroupChoices } from './use-choices.js';

const { O, by, byValues, choices, controlGroup, dataset, groupVariable, goal, locale, numericVariables, plan, saveLevelOrder } = useGroupChoices('groups');
// Ordinal columns written in words can be ranked too.
const outcomes = computed(() => [...new Set([...numericVariables.value, ...dataset.value.variables.filter((variable) => variable.role === 'ordinal')])]);
const control = computed({ get: () => choices.value.control, set: (value) => { controlGroup.value = value; } });
const controls = computed(() => [{ value: '', name: O.value('choice.controlGroup.open') }, ...choices.value.levels.map((level) => ({ value: level, name: level }))]);
// A group chosen before that the data have no longer is named, not replaced.
const gone = computed(() => (choices.value.controlOpen && controlGroup.value ? O.value('groups.problem.controlGone', { group: controlGroup.value }) : ''));
// A trend depends on the order of the groups, so it is shown and can be put right here. It is that of the column (§87);
// amounts have no order of their own and stand by their size.
const sortable = computed(() => hasCategoryOrder(choices.value.grouping));
const orderLabel = computed(() => generatedMessages[locale.value].levelOrder.replace('{column}', choices.value.grouping?.label || choices.value.grouping?.name || ''));
function moveGroup(from, to) {
  const order = [...choices.value.levels];
  order.splice(to, 0, ...order.splice(from, 1));
  saveLevelOrder([choices.value.grouping.id], order);
}
</script>

<template>
  <ColumnField id="outcome-variable" name="outcomeVariable" label="dependent" :variables="outcomes" required />
  <ColumnField id="group-variable" name="groupVariable" label="group" kind="category" required>
    <p v-if="groupVariable && choices.count < 2" class="field-warning" role="status">{{ O('group.problem.few') }}</p>
    <p v-else-if="choices.count" class="option-field-note" id="groups-count">{{ O('groups.count', { n: choices.count, groups: choices.levels.length > 8 ? choices.levels.slice(0, 8).join(', ') + ', …' : choices.levels.join(', ') }) }}</p>
  </ColumnField>
  <p id="groups-one-row" class="option-field-note">{{ O('groups.oneRow') }}</p>
  <template v-if="choices.count > 1">
    <CompareBy v-model:by="by" :values="byValues" :rank-only="choices.rankOnly" :O="O" />
    <GoalField v-if="goal" v-model:goal="goal" words="groups" :O="O">
      <template #control>
        <ChoiceField id="control-group" v-model="control" help="controlGroup" :label-text="O('label.controlGroup')" :values="controls" required>
          <p v-if="gone" class="field-warning" role="status">{{ gone }}</p>
        </ChoiceField>
      </template>
      <template #trend>
        <div v-if="sortable" id="groups-order">
          <p class="groups-order-label">{{ orderLabel }}</p>
          <SortableList :items="choices.levels" :item-key="String" :item-label="String" :label="orderLabel" :locale="locale" numbered @move="moveGroup">
            <template #default="{ item: level }"><span>{{ level }}</span></template>
          </SortableList>
          <p class="form-hint">{{ O('groups.orderChange') }}</p>
        </div>
        <p v-else class="option-field-note">{{ O('groups.orderIs', { order: choices.levels.join(' < ') }) }}</p>
      </template>
    </GoalField>
    <div v-if="plan.length" id="test-that-runs" role="status"><p v-for="line in plan" :key="line" class="form-hint">{{ line }}</p></div>
    <TTestOptions v-if="choices.count === 2 && by === 'mean'" mode="independent" :names="choices.levels" />
    <RankOptions v-else-if="by === 'rank'" :group-count="choices.count" :goal="goal" />
    <template v-else-if="goal === 'control'">
      <p class="form-hint">{{ O('groups.dunnett') }}</p>
      <CheckField id="control-intervals" name="controlIntervals" :label-text="O('label.controlIntervals')" />
    </template>
    <AnovaOptions v-else-if="goal !== 'trend'" :pairs="goal === 'pairs'" />
    <NumberField v-if="by === 'mean' && choices.count > 2" id="ttest-confidence" name="ttestConfidence" label="confidenceLevel" help="confidence" :min="0.5" :max="0.9999" :step="0.01" level />
  </template>
</template>

<style scoped>
.groups-order-label { margin: 0 0 6px; }
</style>
