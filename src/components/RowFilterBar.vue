<script setup>
import { computed, nextTick, ref, watch } from 'vue';
import { rowFilterMessages, uiMessages } from '../i18n/app-copy.js';
import ExpressionInput from './ExpressionInput.vue';
import InfoTip from './InfoTip.vue';
import { buildAnalysisDataset } from '../services/data-definitions.js';
import { distinctValues } from '../services/event-coding.js';
import { columnText, readColumns } from '../services/row-filter.js';

// "Row filter": the dataset row filter (services/row-filter.js), edited in the data pane.
// The draft is checked as you type; Apply commits it through the dataset change history.
const props = defineProps({
  dataset: { type: Object, required: true },
  locale: { type: String, default: 'en' },
  idPrefix: { type: String, default: 'row-filter' },
});
const emit = defineEmits(['apply']);
const copy = computed(() => rowFilterMessages[props.locale] || rowFilterMessages.en);
const fill = (template, values) => template.replace(/\{(\w+)\}/g, (_, key) => values[key] ?? '');

const appliedExpression = computed(() => props.dataset.rowFilter?.expression?.trim() || '');
const draft = ref(appliedExpression.value);
const input = ref(null);
const valuesColumn = ref('');
// Follow outside changes (undo/redo, project load) of the applied filter.
watch(appliedExpression, (expression) => { draft.value = expression; });

function evaluate(expression) {
  const trimmed = expression.trim();
  try {
    const { info } = buildAnalysisDataset({ ...props.dataset, rowFilter: trimmed ? { expression: trimmed } : undefined });
    return { info };
  } catch (error) {
    if (!error.code) throw error;
    return { error };
  }
}
const preview = computed(() => evaluate(draft.value));
const applied = computed(() => (appliedExpression.value ? evaluate(appliedExpression.value) : null));
const errorText = computed(() => {
  const error = preview.value.error;
  if (!error) return '';
  return fill(copy.value.errorAt, { position: error.position + 1 }) + fill(copy.value[error.code] || error.code, { detail: error.detail });
});
// A column name in it that was read as a calculation ("A-B" beside A and B).
const calculation = computed(() => readColumns(draft.value, props.dataset.variables).calculations[0]);
const dirty = computed(() => draft.value.trim() !== appliedExpression.value);

const operators = ['==', '!=', '<', '<=', '>', '>=', '&', '|', '!', '%in% c()', 'is.na()'];
const valueChoices = computed(() => {
  const variable = props.dataset.variables.find((candidate) => candidate.id === valuesColumn.value);
  if (!variable) return [];
  const numeric = ['number', 'integer'].includes(variable.type);
  return distinctValues(props.dataset.rows, variable.name).slice(0, 40)
    .map((value) => ({ label: String(value), text: numeric ? String(value) : JSON.stringify(String(value)) }));
});

async function insert(text) {
  const element = input.value?.element;
  const start = element?.selectionStart ?? draft.value.length;
  const end = element?.selectionEnd ?? draft.value.length;
  const before = draft.value.slice(0, start);
  const after = draft.value.slice(end);
  const spacedBefore = before && !/\s$/.test(before) ? ' ' : '';
  const spacedAfter = after && !/^\s/.test(after) ? ' ' : '';
  draft.value = before + spacedBefore + text + spacedAfter + after;
  await nextTick();
  // Put the cursor inside "()" for c() and is.na(), otherwise after the inserted text.
  const inner = text.endsWith('()') ? 1 : 0;
  const caret = (before + spacedBefore + text).length - inner;
  element?.focus();
  element?.setSelectionRange(caret, caret);
}
function apply() {
  if (preview.value.error) return;
  emit('apply', draft.value.trim());
}
function clear() {
  draft.value = '';
  emit('apply', '');
}
</script>

<template>
  <section class="row-filter-bar" :aria-labelledby="idPrefix + '-title'">
    <div class="row-filter-heading">
      <label :id="idPrefix + '-title'" :for="idPrefix + '-input'">{{ copy.title }}</label>
      <InfoTip :label="fill((uiMessages[locale] || uiMessages.en).about, { topic: copy.title })" :text="copy.help" />
      <span v-if="applied?.info" class="row-filter-active" role="status">
        {{ fill(copy.active, { n: applied.info.includedRows, total: applied.info.totalRows }) }}
      </span>
    </div>
    <div class="row-filter-input-row">
      <ExpressionInput :id="idPrefix + '-input'" ref="input" v-model="draft" class="row-filter-input" :variables="dataset.variables" :placeholder="copy.placeholder"
        :aria-describedby="idPrefix + '-help ' + idPrefix + '-status'" :aria-invalid="preview.error ? 'true' : 'false'"
        @keydown.enter.prevent="apply" />
      <button type="button" class="secondary-button" :disabled="!dirty || Boolean(preview.error)" @click="apply">{{ copy.apply }}</button>
      <button v-if="appliedExpression || draft" type="button" class="text-button" @click="clear">{{ copy.clear }}</button>
    </div>
    <p :id="idPrefix + '-status'" class="row-filter-status" :class="{ 'is-error': preview.error }" aria-live="polite">
      <template v-if="preview.error">{{ errorText }}</template>
      <template v-else-if="draft.trim()">{{ fill(copy.preview, { n: preview.info.includedRows, total: preview.info.totalRows }) }}</template>
    </p>
    <p v-if="calculation" class="row-filter-help" role="status">{{ fill(copy.readAsCalculation, { detail: calculation }) }}</p>
    <details class="row-filter-helpers">
      <summary>{{ copy.columns }} · {{ copy.operators }} · {{ copy.valuesOf }}</summary>
      <p :id="idPrefix + '-help'" class="row-filter-help">{{ copy.help }}</p>
      <p class="row-filter-help">{{ copy.columnHelp }}</p>
      <p class="row-filter-help">{{ copy.insertHelp }}</p>
      <div class="row-filter-chips" role="group" :aria-label="copy.columns">
        <button v-for="variable in dataset.variables" :key="variable.id" type="button" class="row-filter-chip"
          @click="insert(columnText(variable, dataset.variables))">{{ variable.label || variable.name }}</button>
      </div>
      <div class="row-filter-chips" role="group" :aria-label="copy.operators">
        <button v-for="operator in operators" :key="operator" type="button" class="row-filter-chip is-code" @click="insert(operator)">{{ operator }}</button>
      </div>
      <div class="row-filter-values">
        <label :for="idPrefix + '-values-column'">{{ copy.valuesOf }}</label>
        <select :id="idPrefix + '-values-column'" v-model="valuesColumn">
          <option value="">—</option>
          <option v-for="variable in dataset.variables" :key="variable.id" :value="variable.id">{{ variable.name }}</option>
        </select>
      </div>
      <div v-if="valueChoices.length" class="row-filter-chips" role="group" :aria-label="copy.valuesOf">
        <button v-for="value in valueChoices" :key="value.text" type="button" class="row-filter-chip" @click="insert(value.text)">{{ value.label }}</button>
      </div>
    </details>
  </section>
</template>
