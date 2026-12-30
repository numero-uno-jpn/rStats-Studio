<script setup>
// "Rows used in this analysis" (services/analysis-rows.js), folded above the run button. Its heading says how many rows are
// used, so that a condition is never hidden.
import ColumnPages from './ColumnPages.vue';
import { computed, inject, ref } from 'vue';
import { rowFilterMessages } from '../i18n/app-copy.js';
import { analysisRowsText } from '../i18n/analysis-rows.js';
import { rowFilterProblem, withOwnRows } from '../services/analysis-rows.js';
import { buildAnalysisDataset } from '../services/data-definitions.js';
import { columnText, readColumns } from '../services/row-filter.js';
import ExpressionInput from './ExpressionInput.vue';

// `dataset`: the data without the condition of the analysis (their own row filter is in them).
const props = defineProps({ dataset: { type: Object, required: true } });
const { analysisRowFilters, locale, section } = inject('analysisContext');
const T = computed(() => analysisRowsText(locale.value));
const copy = computed(() => rowFilterMessages[locale.value] || rowFilterMessages.en);
const fill = (template, values) => template.replace(/\{(\w+)\}/g, (_, key) => values[key] ?? '');
const input = ref(null);
const expression = computed({
  get: () => analysisRowFilters.value?.[section.value] ?? '',
  set(text) {
    const { [section.value]: _before, ...others } = analysisRowFilters.value ?? {};
    analysisRowFilters.value = text ? { ...others, [section.value]: text } : others;
  },
});
const written = computed(() => expression.value.trim());
const found = computed(() => {
  if (!written.value) return {};
  // As it is written: the place of an error is counted in it.
  const error = rowFilterProblem(props.dataset, expression.value);
  if (error) return { error };
  // Then only the row filter of the data can be wrong, which is said there.
  try { return { info: buildAnalysisDataset(withOwnRows(props.dataset, written.value)).info }; } catch (problem) {
    if (!problem.code) throw problem;
    return {};
  }
});
const errorText = computed(() => {
  const { error } = found.value;
  return error ? fill(copy.value.errorAt, { position: error.position + 1 }) + fill(copy.value[error.code] || error.code, { detail: error.detail }) : '';
});
const count = computed(() => (found.value.info ? T.value('count', { n: found.value.info.includedRows, total: found.value.info.totalRows }) : ''));
const calculation = computed(() => readColumns(expression.value, props.dataset.variables).calculations[0]);
</script>

<template>
  <details class="analysis-rows">
    <summary><span>{{ T('title') }}</span> <small :class="{ 'is-set': written }">{{ !written ? T('none') : errorText ? T('problem') : count }}</small></summary>
    <div class="analysis-rows-body">
      <p id="analysis-rows-help" class="analysis-rows-note">{{ T('help') }}</p>
      <label class="analysis-rows-label" for="analysis-rows-input">{{ T('label') }}</label>
      <ExpressionInput id="analysis-rows-input" ref="input" v-model="expression" class="row-filter-input analysis-rows-input" :variables="dataset.variables"
        aria-describedby="analysis-rows-help analysis-rows-status" :aria-invalid="errorText ? 'true' : 'false'" />
      <p id="analysis-rows-status" class="row-filter-status" :class="{ 'is-error': errorText }" aria-live="polite">{{ errorText || count }}</p>
      <p v-if="calculation" class="analysis-rows-note" role="status">{{ fill(copy.readAsCalculation, { detail: calculation }) }}</p>
      <ColumnPages v-slot="{ items }" :items="dataset.variables" :locale="locale" height="12rem"><div class="row-filter-chips" role="group" :aria-label="copy.columns">
        <button v-for="variable in items" :key="variable.id" type="button" class="row-filter-chip" @click="input.insert(columnText(variable, dataset.variables))">{{ variable.label || variable.name }}</button>
      </div></ColumnPages>
      <button v-if="written" type="button" class="ui-button ui-button--text" @click="expression = ''">{{ T('remove') }}</button>
    </div>
  </details>
</template>

<style scoped>
.analysis-rows { max-width: 40rem; margin: 0 0 16px; border: 1px solid var(--theme-border); border-radius: 8px; }
.analysis-rows > summary { min-height: 44px; padding: 10px 12px; line-height: 1.6; }
.analysis-rows > summary small { margin-left: 6px; color: var(--theme-text-secondary); font-size: 14px; font-weight: 400; }
.analysis-rows > summary small.is-set { display: inline-block; padding: 2px 8px; border-radius: 999px; background: var(--theme-warning-bg); color: var(--theme-warning-text); font-weight: 700; }
.analysis-rows > summary:focus-visible { outline: 3px solid var(--dads-focus); outline-offset: 2px; }
.analysis-rows-body { padding: 4px 12px 8px; }
.analysis-rows-note { margin: 4px 0 8px; color: var(--theme-text-secondary); font-size: 14px; line-height: 1.6; }
.analysis-rows-label { display: block; margin-bottom: 6px; font-size: 14px; font-weight: 700; }
:deep(.analysis-rows-input) { min-height: 44px; font-size: 16px; }
</style>
