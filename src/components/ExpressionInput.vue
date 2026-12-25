<script setup>
// The box for an expression (services/row-filter.js). The parts read as columns get a background, so that names can be
// typed without quotes and the reading can be seen. The text itself is the input's; the colours are in a copy behind it.
import { computed, nextTick, ref } from 'vue';
import { readColumns } from '../services/row-filter.js';

defineOptions({ inheritAttrs: false });
const text = defineModel({ type: String, required: true });
const props = defineProps({
  variables: { type: Array, required: true },
  multiline: { type: Boolean, default: false },
});
const input = ref(null);
const scroll = ref({ x: 0, y: 0 });
const parts = computed(() => {
  const result = [];
  let at = 0;
  for (const { start, end } of readColumns(text.value, props.variables).columns) {
    result.push({ text: text.value.slice(at, start) }, { text: text.value.slice(start, end), column: true });
    at = end;
  }
  // The last character keeps a line break at the end from being dropped.
  return [...result, { text: text.value.slice(at) + '\u200b' }];
});
function follow() { scroll.value = { x: input.value.scrollLeft, y: input.value.scrollTop }; }
/** Puts a text at the cursor, which goes behind it (inside the brackets of "c()"). */
async function insert(added) {
  const { selectionStart: start, selectionEnd: end } = input.value;
  const before = text.value.slice(0, start);
  const after = text.value.slice(end);
  const spacedBefore = before && !/\s$/.test(before) ? ' ' : '';
  const spacedAfter = after && !/^\s/.test(after) ? ' ' : '';
  text.value = before + spacedBefore + added + spacedAfter + after;
  await nextTick();
  const caret = (before + spacedBefore + added).length - (added.endsWith('()') ? 1 : 0);
  input.value?.focus();
  input.value?.setSelectionRange(caret, caret);
}
defineExpose({ element: input, insert });
</script>

<template>
  <div class="expression-input" :class="{ 'is-multiline': multiline }">
    <div class="expression-input-colours" :class="$attrs.class" aria-hidden="true">
      <span :style="{ transform: `translate(${-scroll.x}px, ${-scroll.y}px)` }"><template v-for="(part, index) in parts" :key="index"><mark v-if="part.column">{{ part.text }}</mark><template v-else>{{ part.text }}</template></template></span>
    </div>
    <component :is="multiline ? 'textarea' : 'input'" ref="input" v-bind="$attrs" :value="text" :type="multiline ? undefined : 'text'" spellcheck="false" autocomplete="off"
      @input="text = $event.target.value; follow()" @scroll="follow" @keyup="follow" @blur="follow"></component>
  </div>
</template>

<style scoped>
.expression-input { position: relative; min-width: 0; }
.expression-input > * { box-sizing: border-box; width: 100%; }
.expression-input > .expression-input-colours { position: absolute; inset: 0; display: flex; align-items: center; min-height: 0; border-color: transparent; color: transparent; overflow: hidden; pointer-events: none; }
.expression-input-colours > span { flex: none; white-space: pre; }
.expression-input-colours mark { border-radius: 3px; background: color-mix(in srgb, var(--theme-brand-primary) 20%, var(--theme-bg-primary)); box-shadow: inset 0 -2px 0 var(--theme-brand-primary); color: transparent; }
.expression-input > :last-child { position: relative; display: block; background: transparent !important; }
.expression-input.is-multiline > .expression-input-colours { align-items: flex-start; }
.is-multiline > .expression-input-colours > span { flex: 1; min-width: 0; white-space: pre-wrap; overflow-wrap: break-word; }
.expression-input.is-multiline > * { scrollbar-gutter: stable; }
@media (forced-colors: active) { .expression-input-colours mark { outline: 1px solid Highlight; } }
</style>
