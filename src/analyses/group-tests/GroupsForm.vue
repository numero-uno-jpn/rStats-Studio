<script setup>
import { computed } from 'vue';
import CheckField from '../../components/fields/CheckField.vue';
import ChoiceField from '../../components/fields/ChoiceField.vue';
import ColumnField from '../../components/fields/ColumnField.vue';
import SortableList from '../../components/SortableList.vue';
import { generatedMessages } from '../../i18n/app-copy.js';
import { hasCategoryOrder } from '../../services/data-definitions.js';
import AnovaOptions from '../group-comparison/AnovaOptions.vue';
import RankOptions from '../group-comparison/RankOptions.vue';
import TTestOptions from '../ttests/TTestOptions.vue';
import CompareBy from './CompareBy.vue';
import { useGroupChoices } from './use-choices.js';

const { O, by, byValues, choices, controlGroup, dataset, groupVariable, locale, numericVariables, ordered, saveLevelOrder, testName } = useGroupChoices('groups');
// Ordinal columns written in words can be ranked too.
const outcomes = computed(() => [...new Set([...numericVariables.value, ...dataset.value.variables.filter((variable) => variable.role === 'ordinal')])]);
const control = computed({ get: () => choices.value.control, set: (value) => { controlGroup.value = value; } });
const controls = computed(() => [{ value: '', name: O.value('choice.controlGroup.none') }, ...choices.value.levels.map((level) => ({ value: level, name: level }))]);
// A trend depends on the order of the groups, so it is shown and can be put right here. It is that of the column (§87);
// amounts have no order of their own and stand by their size.
const sortable = computed(() => ordered.value && hasCategoryOrder(choices.value.grouping));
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
  <template v-if="choices.count > 1">
    <CompareBy v-model:by="by" :values="byValues" :rank-only="choices.rankOnly" :O="O" />
    <CheckField v-if="choices.count > 2" id="groups-ordered" v-model="ordered" :label-text="O('label.groupsOrdered')" help="groupsOrdered" :note="ordered && !sortable ? O('groups.orderIs', { order: choices.levels.join(' < ') }) : ''" />
    <div v-if="sortable" id="groups-order" class="form-field">
      <p class="groups-order-label">{{ orderLabel }}</p>
      <SortableList :items="choices.levels" :item-key="String" :item-label="String" :label="orderLabel" :locale="locale" numbered @move="moveGroup">
        <template #default="{ item: level }"><span>{{ level }}</span></template>
      </SortableList>
      <p class="form-hint">{{ O('groups.orderChange') }}</p>
    </div>
    <ChoiceField v-if="choices.count > 2 && !ordered" id="control-group" v-model="control" :label-text="O('label.controlGroup')" help="controlGroup" :values="controls" />
    <p v-if="testName" class="form-hint" id="test-that-runs" role="status">{{ O('groups.willRun', { test: testName }) }}</p>
    <TTestOptions v-if="choices.count === 2 && by === 'mean'" mode="independent" :names="choices.levels" />
    <RankOptions v-else-if="by === 'rank' && !ordered" :group-count="choices.count" :control="Boolean(control)" />
    <p v-else-if="control" class="form-hint">{{ O('groups.dunnett') }}</p>
    <AnovaOptions v-else-if="!ordered" />
  </template>
</template>

<style scoped>
.groups-order-label { margin: 0 0 6px; }
</style>
