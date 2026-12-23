<script setup>
// Settings of "Calculate": the expression (services/row-filter.js), with the columns and functions to put into it.
import { computed, nextTick, ref } from 'vue';
import { transformText } from '../../i18n/data-transform.js';
import { rowFilterMessages } from '../../i18n/app-copy.js';
import ExpressionInput from '../ExpressionInput.vue';
import { COLUMN_FUNCTIONS, columnText, readColumns } from '../../services/row-filter.js';

const expression = defineModel({ type: String, required: true });
const props = defineProps({
  locale: { type: String, required: true },
  variables: { type: Array, required: true },
  problem: { type: String, default: '' },
  label: { type: String, default: '' }, // instead of those of "Calculate"
  hint: { type: String, default: '' },
});
const T = computed(() => transformText(props.locale));
const copy = computed(() => rowFilterMessages[props.locale] || rowFilterMessages.en);
const calculation = computed(() => readColumns(expression.value, props.variables).calculations[0]);
const field = ref(null);
const input = computed(() => field.value?.element);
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
    <ExpressionInput id="transform-expression" ref="field" v-model="expression" multiline class="transform-input transform-expression" rows="3" :variables="variables"
      aria-describedby="transform-expression-hint transform-expression-problem" :aria-invalid="problem ? 'true' : 'false'" />
    <p id="transform-expression-problem" class="transform-problem" aria-live="polite">{{ problem }}</p>
    <p id="transform-expression-hint" class="transform-note">{{ hint || T('expressionHint') }} {{ copy.columnHelp }}</p>
    <p v-if="calculation" class="transform-note" role="status">{{ copy.readAsCalculation.replace('{detail}', () => calculation) }}</p>
  </div>
  <section v-for="[title, items] in [
    [T('columns'), variables.map((variable) => [variable.label || variable.name, columnText(variable, variables)])],
    [T('rowFunctions'), [...SIGNS.map((sign) => [sign, sign]), ...FUNCTIONS.map((name) => [name, name + '()'])]],
    [T('columnFunctions'), COLUMN_FUNCTIONS.map((name) => [name, name + '()'])],
  ]" :key="title" class="transform-chips" role="group" :aria-label="title">
    <h4>{{ title }}</h4>
    <button v-for="[name, text] in items" :key="name" type="button" @click="insert(text)">{{ name }}</button>
  </section>
</template>

<style scoped>
.transform-chips { display: flex; flex-wrap: wrap; gap: 6px; }
.transform-chips h4 { flex: 1 0 100%; }
.transform-chips button { min-height: 32px; padding: 3px 10px; border: 1px solid var(--theme-input-border); border-radius: 6px; background: var(--theme-bg-primary); color: var(--theme-text-primary); font-size: 14px; cursor: pointer; overflow-wrap: anywhere; }
.transform-chips button:hover { background: var(--theme-btn-secondary-hover); }
</style>
