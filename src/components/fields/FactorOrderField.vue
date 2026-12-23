<script setup>
// The categories of each factor in the model, in order: the first is the one the others are compared with. Reordered with
// SortableList, as everywhere; kept as text (services/factor-orders.js).
import { computed } from 'vue';
import { formulaAliases } from '../../services/analysisData.js';
import { orderedLevels } from '../../services/data-definitions.js';
import { modelOrder, readOrders, shownOrder, withOrder, writeOrders } from '../../services/factor-orders.js';
import { moveItem } from '../../services/sortable.js';
import { usedRows } from '../../services/used-rows.js';
import SortableList from '../SortableList.vue';
import FormField from './FormField.vue';
import { fieldProps, useOption } from './use-option.js';

const props = defineProps({
  ...fieldProps,
  variables: { type: Array, required: true }, // the factors of the model
  format: { type: String, default: 'json' }, // 'json' (by formula name) or 'list' (by column ID)
  outcome: { type: Boolean, default: false }, // an ordered outcome: the first category is the lowest, not a reference
  asListed: { type: Boolean, default: false }, // words without a defined order: as they come in the data (the ordinal model), not sorted
  empty: { type: String, default: '' }, // the text kept when no order is changed
});
const emit = defineEmits(['update:modelValue']);
const { context, value, O, label, helpKey } = useOption(props, emit);
const { dataset, locale } = context;
const cellsOf = (variable) => usedRows(dataset.value).map((row) => row[variable.name]);
// The order without a kept one, its first category being the reference: the same as in run.js.
const ownOrder = (variable) => (props.asListed ? orderedLevels : modelOrder)(variable, cellsOf(variable));
const orders = computed(() => readOrders(value.value, props.format, (id) => { const variable = props.variables.find((item) => item.id === id); return variable && ownOrder(variable); }));
const factors = computed(() => props.variables.map((variable) => {
  const cells = cellsOf(variable);
  const own = ownOrder(variable);
  const key = props.format === 'list' ? variable.id : formulaAliases(dataset.value).find((item) => item.variable.id === variable.id)?.alias;
  const count = new Map();
  for (const cell of cells) count.set(String(cell), (count.get(String(cell)) ?? 0) + 1);
  return { variable, key, own, count, levels: shownOrder(orders.value?.[key], own) };
}));
const nameOf = (variable) => variable.label || variable.name;
const move = (factor, from, to) => { value.value = writeOrders(withOrder(orders.value ?? {}, factor.key, moveItem(factor.levels, from, to), factor.own), props.format, props.empty); };
</script>

<template>
  <FormField v-if="factors.length" :id="id" :label="label" :help="helpKey" group :error="orders === null ? O('order.unreadable') : ''">
    <div v-for="factor in factors" :key="factor.variable.id" class="factor-order">
      <p>{{ nameOf(factor.variable) }}</p>
      <SortableList :items="factor.levels" :item-key="String" :item-label="String" :label="nameOf(factor.variable)" :locale="locale" @move="(from, to) => move(factor, from, to)">
        <template #default="{ item, index }"><span>{{ item }} <small>n = {{ factor.count.get(item) }}</small> <b v-if="index === 0" class="factor-order-base">{{ O(outcome ? 'order.lowest' : 'order.base') }}</b></span></template>
      </SortableList>
      <slot :variable="factor.variable" />
    </div>
  </FormField>
</template>

<style scoped>
.factor-order { margin: 0 0 12px; }
.factor-order p { margin: 0 0 4px; font-size: 14px; }
.factor-order small { display: inline !important; margin: 0 4px !important; font-variant-numeric: tabular-nums; }
.factor-order-base { padding: 1px 8px; border-radius: 999px; background: var(--theme-bg-secondary); font-size: 14px; }
</style>
