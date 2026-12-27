<script setup>
// The categories of each factor in the model: their order (SortableList, as everywhere) and the one the others are compared
// with. Its badge is dragged to another category (from the keyboard: the arrow keys), or a category is held down. Moving a
// category does not change the reference. The order is that of the column and is saved there; the setting keeps the
// reference, and an order of its own only from earlier work or for a column without categories (services/factor-orders.js).
import { computed, nextTick, onBeforeUnmount, ref } from 'vue';
import { formulaAliases } from '../../services/analysisData.js';
import { hasCategoryOrder, orderedLevels } from '../../services/data-definitions.js';
import { baseOf, readOrders, shownOrder, withOrder, writeOrders } from '../../services/factor-orders.js';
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
  compares: { type: Function, default: () => true }, // (variable) => whether its contrasts have a reference category
  empty: { type: String, default: '' }, // the text kept when no order is changed
});
const emit = defineEmits(['update:modelValue']);
const { context, value, O, label, helpKey } = useOption(props, emit);
const { dataset, locale } = context;
const cellsOf = (variable) => usedRows(dataset.value).map((row) => row[variable.name]);
// The order without a kept one, its first category being the reference: the same as in run.js.
const ownOrder = (variable) => orderedLevels(variable, cellsOf(variable));
const orders = computed(() => readOrders(value.value, props.format, (id) => { const variable = props.variables.find((item) => item.id === id); return variable && ownOrder(variable); }));
const factors = computed(() => props.variables.map((variable) => {
  const cells = cellsOf(variable);
  const own = ownOrder(variable);
  const key = props.format === 'list' ? variable.id : formulaAliases(dataset.value).find((item) => item.variable.id === variable.id)?.alias;
  const count = new Map();
  for (const cell of cells) count.set(String(cell), (count.get(String(cell)) ?? 0) + 1);
  const levels = shownOrder(orders.value?.[key], own);
  const inColumn = hasCategoryOrder(variable);
  return { variable, key, own, count, inColumn, differs: inColumn && levels.some((level, index) => level !== own[index]), levels, base: baseOf(orders.value?.[key], own), compares: !props.outcome && props.compares(variable) };
}));
const nameOf = (variable) => variable.label || variable.name;
const keep = (factor, levels, base) => { value.value = writeOrders(withOrder(orders.value ?? {}, factor.key, levels, factor.own, base), props.format, props.empty); };
function move(factor, from, to) {
  const levels = moveItem(factor.levels, from, to);
  const base = props.outcome ? levels[0] : factor.base;
  if (!factor.inColumn) { keep(factor, levels, base); return; }
  keep({ ...factor, own: levels }, levels, base);
  context.saveLevelOrder([factor.variable.id], levels);
}
const followColumn = (factor) => keep(factor, factor.own, props.outcome ? factor.own[0] : factor.base);
const said = ref('');
function setBase(factor, item) {
  if (item === undefined || item === factor.base) return;
  keep(factor, factor.levels, item);
  said.value = O.value('order.against', { level: item });
}

// The badge follows the pointer; the category at its height gets it.
const drag = ref(null);
function startDrag(event, factor) {
  if (event.button !== 0) return;
  event.currentTarget.setPointerCapture(event.pointerId);
  drag.value = { key: factor.key, x: event.clientX, y: event.clientY, dx: 0, dy: 0, active: false, to: null, levels: factor.levels, list: event.currentTarget.closest('ol') };
}
function moveDrag(event) {
  if (!drag.value) return;
  const { x, y, list, levels } = drag.value;
  const [dx, dy] = [event.clientX - x, event.clientY - y];
  const at = [...list.children].findIndex((element) => { const { top, bottom } = element.getBoundingClientRect(); return event.clientY >= top - 2 && event.clientY <= bottom + 2; });
  drag.value = { ...drag.value, dx, dy, active: drag.value.active || Math.hypot(dx, dy) > 4, to: levels[at] ?? null };
}
function endDrag(factor) {
  const { active, to } = drag.value ?? {};
  drag.value = null;
  if (active) setBase(factor, to ?? undefined);
}
const badgeStyle = ({ key }) => (drag.value?.active && drag.value.key === key ? { transform: `translate(${drag.value.dx}px, ${drag.value.dy}px)`, zIndex: 6, cursor: 'grabbing' } : null);
function onKey(event, factor) {
  if (event.key === 'Escape' && drag.value) { event.preventDefault(); drag.value = null; return; }
  const step = { ArrowUp: -1, ArrowDown: 1 }[event.key];
  if (!step || event.altKey || event.ctrlKey || event.metaKey) return;
  event.preventDefault();
  const root = event.currentTarget.closest('.factor-order');
  setBase(factor, factor.levels[factor.levels.indexOf(factor.base) + step]);
  void nextTick(() => root?.querySelector('[data-base-of]')?.focus());
}

// Holding a category down makes it the reference; a movement is a scroll or a slip.
const HOLD = 500;
const press = ref(null);
let timer = 0;
function endPress() { clearTimeout(timer); press.value = null; }
function startPress(event, factor, item) {
  endPress();
  if (event.button !== 0 || !factor.compares || item === factor.base) return;
  press.value = { key: factor.key, item, x: event.clientX, y: event.clientY };
  timer = setTimeout(() => { endPress(); setBase(factor, item); }, HOLD);
}
function movePress(event) {
  if (press.value && Math.hypot(event.clientX - press.value.x, event.clientY - press.value.y) > 8) endPress();
}
onBeforeUnmount(endPress);
</script>

<template>
  <FormField v-if="factors.length" :id="id" :label="label" :help="helpKey" group :error="orders === null ? O('order.unreadable') : ''">
    <div v-for="factor in factors" :key="factor.variable.id" class="factor-order">
      <p>{{ nameOf(factor.variable) }}</p>
      <SortableList :items="factor.levels" :item-key="String" :item-label="String" :label="nameOf(factor.variable)" :locale="locale" @move="(from, to) => move(factor, from, to)">
        <template #default="{ item, index }">
          <span :class="{ 'factor-order-item': factor.compares, 'is-pressed': press?.key === factor.key && press.item === item, 'is-target': drag?.key === factor.key && drag.active && drag.to === item }"
            @pointerdown="startPress($event, factor, item)" @pointermove="movePress" @pointerup="endPress" @pointercancel="endPress" @pointerleave="endPress" @contextmenu="press && $event.preventDefault()">{{ item }} <small>n = {{ factor.count.get(item) }}</small>
            <b v-if="outcome && index === 0" class="factor-order-base">{{ O('order.lowest') }}</b>
            <button v-if="factor.compares && item === factor.base" type="button" class="factor-order-base is-movable" :data-base-of="factor.key" :style="badgeStyle(factor)" :title="O('order.moveBase')" :aria-label="`${O('order.base')}: ${item}`"
              @pointerdown.stop="startDrag($event, factor)" @pointermove="moveDrag" @pointerup="endDrag(factor)" @pointercancel="drag = null" @lostpointercapture="drag = null" @keydown="onKey($event, factor)">{{ O('order.base') }}</button>
          </span>
        </template>
      </SortableList>
      <p v-if="factor.differs" class="order-differs">{{ O('order.differs') }} <button type="button" class="ui-button ui-button--text" @click="followColumn(factor)">{{ O('order.follow') }}</button></p>
      <slot :variable="factor.variable" />
    </div>
    <p class="sr-only" aria-live="polite">{{ said }}</p>
  </FormField>
</template>

<style scoped>
.factor-order { margin: 0 0 12px; }
.factor-order p { margin: 0 0 4px; font-size: 14px; }
.factor-order small { display: inline !important; margin: 0 4px !important; font-variant-numeric: tabular-nums; }
.factor-order-base { padding: 1px 8px; border-radius: 999px; background: var(--theme-bg-secondary); font-size: 14px; }
.factor-order-base.is-movable { position: relative; display: inline-block; min-height: 0; margin: 0; border: 0; color: inherit; font-family: inherit; font-weight: 700; line-height: inherit; cursor: grab; touch-action: none; user-select: none; }
/* A larger place to take hold of it, without a larger badge. */
.factor-order-base.is-movable::after { content: ''; position: absolute; inset: -10px -8px; }
.factor-order-base.is-movable:focus-visible { outline: 3px solid var(--dads-focus); outline-offset: 2px; }
.factor-order-item { padding: 4px 6px; border-radius: 6px; user-select: none; -webkit-touch-callout: none; transition: background-color 0.1s; }
.factor-order-item.is-pressed { background: var(--theme-bg-secondary); transition: background-color 0.5s; }
.factor-order-item.is-target { outline: 2px solid var(--theme-brand-primary); }
</style>
