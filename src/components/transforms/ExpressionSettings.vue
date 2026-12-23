<script setup>
// Settings of "Calculate": the expression (services/row-filter.js), with the columns and functions to put into it.
import { computed, nextTick, ref } from 'vue';
import { transformText } from '../../i18n/data-transform.js';
import { COLUMN_FUNCTIONS, quoteColumnName } from '../../services/row-filter.js';

const expression = defineModel({ type: String, required: true });
const props = defineProps({
  locale: { type: String, required: true },
  variables: { type: Array, required: true },
  problem: { type: String, default: '' },
  label: { type: String, default: '' }, // instead of those of "Calculate"
  hint: { type: String, default: '' },
});
const T = computed(() => transformText(props.locale));
const input = ref(null);
const SIGNS = ['+', '-', '*', '/', '^', '(', ')', '==', '<', '>=', '&', '|'];
const FUNCTIONS = ['log', 'log10', 'log2', 'exp', 'sqrt', 'abs', 'round', 'floor', 'ceiling', 'pmin', 'pmax', 'ifelse', 'is.na', 'as.numeric', 'sin', 'cos', 'tan', 'asin', 'acos', 'atan'];
async function insert(text) {
  const { selectionStart: start, selectionEnd: end } = input.value;
  const before = expression.value.slice(0, start);
  const after = expression.value.slice(end);
  const space = before && !/[\s(]$/.test(before) && text !== ')' ? ' ' : '';
  const picked = expression.value.slice(start, end);
  // A function takes what is selected as its argument.
  const put = text.endsWith('()') ? text.slice(0, -1) + picked + ')' : text;
  expression.value = before + space + put + after;
  await nextTick();
  const at = (before + space + put).length - (text.endsWith('()') && !picked ? 1 : 0);
  input.value.focus();
  input.value.setSelectionRange(at, at);
}
</script>

<template>
  <div class="transform-field">
    <label for="transform-expression">{{ label || T('expression') }}</label>
    <textarea id="transform-expression" ref="input" v-model="expression" class="transform-input transform-expression" rows="3" spellcheck="false" autocomplete="off"
      aria-describedby="transform-expression-hint transform-expression-problem" :aria-invalid="problem ? 'true' : 'false'"></textarea>
    <p id="transform-expression-problem" class="transform-problem" aria-live="polite">{{ problem }}</p>
    <p id="transform-expression-hint" class="transform-note">{{ hint || T('expressionHint') }}</p>
  </div>
  <section v-for="[title, items] in [
    [T('columns'), variables.map(({ name }) => [name, quoteColumnName(name)])],
    [T('rowFunctions'), [...SIGNS.map((sign) => [sign, sign]), ...FUNCTIONS.map((name) => [name, name + '()'])]],
    [T('columnFunctions'), COLUMN_FUNCTIONS.map((name) => [name, name + '()'])],
  ]" :key="title" class="transform-chips" role="group" :aria-label="title">
    <h4>{{ title }}</h4>
    <button v-for="[name, text] in items" :key="name" type="button" @click="insert(text)">{{ name }}</button>
  </section>
</template>

<style scoped>
.transform-expression { width: 100%; padding: 8px 12px; resize: vertical; font-family: ui-monospace, Consolas, monospace; font-size: 16px; line-height: 1.6; }
.transform-chips { display: flex; flex-wrap: wrap; gap: 6px; }
.transform-chips h4 { flex: 1 0 100%; }
.transform-chips button { min-height: 32px; padding: 3px 10px; border: 1px solid var(--theme-input-border); border-radius: 6px; background: var(--theme-bg-primary); color: var(--theme-text-primary); font-size: 14px; cursor: pointer; overflow-wrap: anywhere; }
.transform-chips button:hover { background: var(--theme-btn-secondary-hover); }
</style>
