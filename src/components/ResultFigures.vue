<script setup>
// The figures of a result (src/analyses/<id>/figures.js), one at a time below its tables. The chosen figure and the
// brackets are kept with the record (`figure`), so the Notebook, the project file and the report have the same one.
import { computed, inject, onBeforeUnmount, ref, watch } from 'vue';
import ChartOptionsPanel from './ChartOptionsPanel.vue';
import FigureArea from './FigureArea.vue';
import PlotChart from './PlotChart.vue';
import { CHART_KINDS, CHART_KIND_AXES } from '../charts/chart-kinds.js';
import { FIGURE_SHAPES, shapeOfKind } from '../charts/figure-shape.js';
import { DRAWINGS, FIGURE_OPTION_KEYS, figureDefaults, figureSections } from '../charts/figure-look.js';
import { changedOptions, useResultFigure, useThemeColors, validOptions } from '../composables/useResultFigure.js';
import { chartBuilderSpec } from '../charts/chart-builder.js';
import { chartData, chartDataTable } from '../charts/chart-data.js';
import { MAX_BRACKETS } from '../charts/brackets.js';
import { loadRStats } from '../services/rstats.js';
import { createTranslator } from '../i18n/messages.js';
import { resultFigureText } from '../i18n/result-figures.js';
import { chartTypeMessages } from '../i18n/app-copy.js';
import { CHART_TYPE_LABELS } from '../charts/chart-types.js';
import { relatedCharts } from '../analyses/related-charts.js';

const props = defineProps({
  record: { type: Object, required: true },
  figures: { type: Array, required: true },
  // The columns of the present data: a figure of columns still there opens in the chart builder.
  variables: { type: Array, default: () => [] },
  rows: { type: Array, default: () => [] },
  locale: { type: String, required: true },
  uiLocale: { type: String, required: true },
});
const openChart = inject('openResultFigure', null);

const L = computed(() => resultFigureText(props.uiLocale));
const T = computed(() => resultFigureText(props.locale));
const { figure: choice, keep: choose, lookOf, keepLook } = useResultFigure(() => props.record);
const colors = useThemeColors();

const figure = computed(() => props.figures.find((item) => item.id === choice.value.id) ?? props.figures[0]);
// Only pairs with a p-value have a line: a test may give none (Brunner–Munzel without any overlap).
const pairs = computed(() => (figure.value.pairs ?? []).filter(({ pValue }) => Number.isFinite(pValue)));
const significance = computed(() => (pairs.value.length ? choice.value.significance ?? 'none' : 'none'));
// The settings on the right: those of the figure, then the user's. Only how it is drawn can change (charts/figure-look.js).
const base = computed(() => figureDefaults(figure.value.options));
const options = computed(() => ({ ...base.value, ...validOptions(lookOf(figure.value.id).options, FIGURE_OPTION_KEYS), significance: significance.value }));
function changeLook(next) {
  keepLook(figure.value.id, { options: changedOptions(Object.fromEntries(FIGURE_OPTION_KEYS.map((key) => [key, next[key]])), base.value) });
}
// The settings that change what is prepared for the chart, not only how it looks.
const prepared = computed(() => JSON.stringify(DRAWINGS.map((key) => options.value[key])));

const payload = ref(null);
const error = ref('');
const loading = ref(true);
let version = 0;
watch([figure, () => props.locale, prepared], async () => {
  const run = ++version;
  loading.value = true;
  const { kind, rows, x, y, group, xCategorical = false } = figure.value;
  const rt = createTranslator(props.locale);
  try {
    const { payload: given, context } = figure.value;
    const api = typeof given === 'function' || typeof rows === 'function' ? await loadRStats() : null;
    const data = given ? { kind, xScaleType: 'linear', yScaleType: 'linear', summary: '', ...(typeof given === 'function' ? await given(api) : given), ...(given.numeric ? { needsNumericX: true } : {}) } : await chartData({ ...context, kind, data: typeof rows === 'function' ? rows(api) : rows, xVariable: x, yVariable: y, groupVariable: group, xCategorical, options: options.value, t: createTranslator(props.uiLocale), rt, resultLocale: props.locale });
    if (run !== version) return;
    payload.value = data;
    error.value = '';
  } catch (failure) {
    if (run !== version) return;
    payload.value = null;
    error.value = failure.message || String(failure);
  }
  loading.value = false;
}, { immediate: true });
onBeforeUnmount(() => { version += 1; });

const horizontal = computed(() => options.value.orientation === 'horizontal');
const shape = computed(() => FIGURE_SHAPES[figure.value.shape] ?? shapeOfKind(figure.value.kind, { horizontal: horizontal.value && Boolean(figure.value.height) }));
const optionContext = computed(() => {
  const { kind, group, payload: given } = figure.value;
  const flags = Object.fromEntries(['plain', 'turns', 'manual', 'named'].map((name) => [name, Boolean(CHART_KINDS[kind]?.[name])]));
  return {
    kind, ...flags, colors: colors.value,
    hasGroup: Boolean(group || payload.value?.groupField),
    numericX: given ? Boolean(payload.value?.needsNumericX) : CHART_KIND_AXES[kind]?.x ?? (horizontal.value || !['bar', 'box', 'summary'].includes(kind)),
    numericY: CHART_KIND_AXES[kind]?.y ?? !horizontal.value,
  };
});
const sections = computed(() => figureSections({ drawn: !figure.value.payload }));

const spec = computed(() => {
  const data = { ...payload.value, options: options.value, pairs: pairs.value, locale: props.locale };
  return (Plot, context) => ({ ...chartBuilderSpec(Plot, context, data), showGrid: data.options.grid });
});
const table = computed(() => chartDataTable(payload.value, payload.value?.groupLabel || figure.value.group?.label || figure.value.group?.name));
const title = computed(() => {
  const about = [figure.value.y, figure.value.x].find((column) => column && !column.id.startsWith('figure:'));
  return (about ? `${about.label || about.name}: ` : '') + figure.value.label;
});
const notes = computed(() => (significance.value === 'none' ? [] : [
  significance.value === 'stars' ? T.value('starsNote') : '',
  figure.value.adjusted ? T.value('adjusted') : '',
  pairs.value.length > MAX_BRACKETS ? T.value('onlySmall') : '',
].filter(Boolean)));

const columns = computed(() => [figure.value.x, figure.value.y, figure.value.group].filter(Boolean));
const canOpen = computed(() => Boolean(openChart && figure.value.source) && columns.value.every((column) => props.variables.some((item) => item.id === column.id)));
function open() {
  const { kind, x, y, group, options: settings } = figure.value;
  openChart({ kind, x: x?.id ?? '', y: y?.id ?? '', group: group?.id ?? '', options: settings });
}
// Other types of the chart tool that suit the columns of this analysis.
const related = computed(() => (openChart ? relatedCharts(props.record, props.figures, props.variables, props.rows) : []));
const typeLabel = (kind) => (CHART_TYPE_LABELS[kind] ? createTranslator(props.uiLocale)(CHART_TYPE_LABELS[kind]) : (chartTypeMessages[props.uiLocale] ?? chartTypeMessages.en)[`label.${kind}`] ?? kind);
const names = computed(() => props.figures.map((item) => ({ id: item.id, label: L.value(item.id) })));
</script>

<template>
  <section class="result-figures" :aria-label="L('figures')" :data-figure="figure.id" :data-figure-loading="loading">
    <div class="result-figures-bar">
      <div v-if="figures.length > 1" class="result-figures-choice" role="group" :aria-label="L('figures')">
        <button v-for="item in names" :key="item.id" type="button" :data-figure-choice="item.id" :aria-pressed="item.id === figure.id" @click="choose({ id: item.id })">{{ item.label }}</button>
      </div>
    </div>
    <FigureArea v-if="!error" :shape="shape" :rows-height="figure.height ?? 340" :width="lookOf(figure.id).width ?? null" :locale="uiLocale" @resize="(width) => keepLook(figure.id, { width })">
      <template #default="{ height }">
        <PlotChart v-if="payload" :spec="spec" :title="title" :summary="payload.summary" :caption="[figure.note, ...notes].filter(Boolean).join(' ')" :table="table" :height="height" :locale="locale" :filename="`rstats-studio-${record.section.replace(/[^\w-]+/g, '-')}-${figure.id}`" host-class="result-figure-chart" />
      </template>
      <template #settings>
        <ChartOptionsPanel :key="figure.id" :model-value="options" :context="optionContext" :sections="sections" :defaults="() => ({ ...base })" id-prefix="figure-option-" :locale="uiLocale" :t="createTranslator(uiLocale)" @update:model-value="changeLook">
          <label v-if="pairs.length" class="figure-setting"><span>{{ L('significance') }}</span>
            <select :value="significance" data-figure-significance @change="choose({ significance: $event.target.value })">
              <option v-for="mode in ['none', 'p', 'stars']" :key="mode" :value="mode">{{ L(`significance.${mode}`) }}</option>
            </select></label>
        </ChartOptionsPanel>
      </template>
    </FigureArea>
    <p v-else class="result-figures-note" role="status">{{ L('notDrawn', { reason: error }) }}</p>
    <p v-if="figure.note" class="result-figures-note">{{ figure.note }}</p>
    <p v-for="note in notes" :key="note" class="result-figures-note">{{ note }}</p>
    <p v-if="figure.needsPostHoc" class="result-figures-note is-hint">{{ L('needsPostHoc') }}</p>
    <button v-if="canOpen" type="button" class="ui-button ui-button--text result-figures-open" @click="open">{{ L('openInChart') }}</button>
    <div v-if="related.length" class="result-figures-related" role="group" :aria-label="L('related')">
      <span>{{ L('related') }}</span>
      <button v-for="chart in related" :key="chart.kind" type="button" class="ui-button ui-button--text" :data-related-chart="chart.kind" @click="openChart(chart)">{{ typeLabel(chart.kind) }}</button>
    </div>
  </section>
</template>

<style scoped>
.result-figures { margin: 14px 0 28px; }
.result-figures-bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px 20px; margin-bottom: 10px; }
.result-figures-choice { display: flex; flex-wrap: wrap; gap: 4px; }
.result-figures-choice button { min-height: 40px; padding: 4px 14px; border: 1px solid var(--theme-border); border-radius: 8px; background: var(--theme-bg-primary); color: var(--theme-text-primary); font: inherit; font-size: 14px; cursor: pointer; }
.result-figures-choice button:hover { background: var(--theme-btn-secondary-hover); }
.result-figures-choice button[aria-pressed="true"] { border-color: var(--theme-btn-primary-bg); background: var(--theme-btn-primary-bg); color: var(--theme-btn-primary-text); font-weight: 700; }
.result-figures-choice button:focus-visible { outline: 3px solid var(--dads-focus); outline-offset: 2px; }
.result-figures-related { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 12px; margin-top: 4px; color: var(--theme-text-secondary); font-size: 14px; }
.result-figures-note { margin: 6px 0 0; color: var(--theme-text-secondary); font-size: 14px; line-height: 1.6; }
@media print { .result-figures-bar, .result-figures-open, .result-figures-related, .is-hint { display: none; } .result-figures { break-inside: avoid; } }
</style>
