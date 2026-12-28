<script setup>
// The charts of one column in the column details (docs/UI_SPECIFICATION.ja.md §4.3a), after ReactiveStat's
// single-variable page: for a continuous column the histogram, the normal Q-Q plot, the box plot with every
// value and the empirical CDF, with the normal distribution of the same mean and SD to compare (rStats.js
// dnorm / pnorm); for categories the counts. Plot data come from rStats.js /plot.
import { computed, ref, watch } from 'vue';
import PlotChart from './PlotChart.vue';
import { usePointNote } from '../composables/usePointDrawing.js';
import { boxPointsSpec, categoryCountsSpec, ecdfNormalSpec, histogramNormalSpec, normalQqSpec } from '../charts/variable-distribution.js';
import { variableInspectorMessages } from '../i18n/app-copy.js';
import { createTranslator } from '../i18n/messages.js';
import { loadRStats, loadRStatsPlot } from '../services/rstats.js';
import { limitsOf } from '../services/limits.js';
import { orderedPosition } from '../services/frequencies.js';

const props = defineProps({
  values: { type: Array, required: true },
  label: { type: String, required: true },
  continuous: { type: Boolean, default: false },
  // [{ level, count }] for categories (the frequency table of the column details).
  frequencies: { type: Array, default: null },
  // An ordinal column: the bars are shaded from light (first category) to dark (last).
  ordered: { type: Boolean, default: false },
  locale: { type: String, default: 'en' },
});
const copy = computed(() => variableInspectorMessages[props.locale] || variableInspectorMessages.en);
const t = computed(() => createTranslator(props.locale));

// Bin fineness: rStats.js histPlotData's default (Sturges), or about half / twice as many bins.
const bins = ref('standard');
const compareNormal = ref(true);
const plots = ref(null);
const status = ref('idle');
let request = 0;

async function refresh() {
  const current = ++request;
  if (!props.continuous) { plots.value = null; return; }
  const numbers = props.values.filter((value) => value !== null && value !== '' && Number.isFinite(Number(value))).map(Number);
  if (numbers.length < 2) { plots.value = null; status.value = 'tooFew'; return; }
  status.value = 'loading';
  try {
    const [plot, api] = await Promise.all([loadRStatsPlot(), loadRStats()]);
    if (current !== request) return;
    const standard = plot.histPlotData(numbers).layers.bars;
    const breaks = bins.value === 'standard' ? null : Math.max(2, Math.round(standard.length * (bins.value === 'fine' ? 2 : 0.5)));
    const bars = breaks ? plot.histPlotData(numbers, { breaks }).layers.bars : standard;
    const mean = api.core.mean(numbers);
    const sd = api.core.sd(numbers);
    const [low, high] = limitsOf([bars[0].x0, bars.at(-1).x1], numbers);
    const grid = Array.from({ length: 101 }, (_, index) => low + ((high - low) * index) / 100);
    const width = bars[0].x1 - bars[0].x0;
    const normalOk = Number.isFinite(sd) && sd > 0;
    const box = plot.boxplotData(numbers).layers;
    plots.value = {
      bars,
      histNormal: normalOk ? grid.map((x) => ({ x, y: api.core.dnorm(x, { mean, sd }) * numbers.length * width })) : null,
      qq: plot.qqPlotData(numbers).layers,
      box: box.boxes[0],
      outliers: box.outliers.map((item) => item.y ?? item.value ?? item),
      // Every value as a dot, spread vertically in a fixed pattern so that repeated values stay visible.
      points: numbers.map((value, index) => ({ value, offset: ((index * 0.6180339887) % 1) * 2 - 1 })),
      ecdf: plot.ecdfPlotData(numbers).layers.steps,
      cdfNormal: normalOk ? grid.map((x) => ({ x, y: api.core.pnorm(x, { mean, sd }) })) : null,
      mean, sd,
    };
    status.value = 'ready';
  } catch {
    if (current === request) { plots.value = null; status.value = 'error'; }
  }
}
watch(() => [props.values, props.continuous, bins.value], refresh, { immediate: true });

const pointNote = usePointNote();
const histogramSpec = computed(() => {
  const data = { bars: plots.value.bars, normal: compareNormal.value ? plots.value.histNormal : null, xLabel: props.label, yLabel: t.value('count') };
  return (Plot, context) => histogramNormalSpec(Plot, context, data);
});
const qqSpec = computed(() => {
  const data = { ...plots.value.qq, xLabel: t.value('theoreticalQuantile'), yLabel: props.label };
  return (Plot, context) => normalQqSpec(Plot, context, data);
});
const boxSpec = computed(() => {
  const data = { box: plots.value.box, outliers: plots.value.outliers, points: plots.value.points, mean: plots.value.mean, sd: plots.value.sd, xLabel: props.label };
  return (Plot, context) => boxPointsSpec(Plot, context, data);
});
const ecdfSpec = computed(() => {
  const data = { steps: plots.value.ecdf, normal: compareNormal.value ? plots.value.cdfNormal : null, xLabel: props.label, yLabel: t.value('cumulativeProbability') };
  return (Plot, context) => ecdfNormalSpec(Plot, context, data);
});
const countsSpec = computed(() => {
  const rows = (props.frequencies ?? []).map((row, index, all) => ({ ...row, position: props.ordered ? orderedPosition(index, all.length) : null }));
  const data = { rows, xLabel: props.label, yLabel: t.value('count') };
  return (Plot, context) => categoryCountsSpec(Plot, context, data);
});
const histogramTable = computed(() => ({
  columns: [{ key: 'x0', label: copy.value.binFrom }, { key: 'x1', label: copy.value.binTo }, { key: 'count', label: t.value('count') }],
  rows: plots.value?.bars ?? [],
}));
</script>

<template>
  <div class="variable-distribution">
    <template v-if="continuous">
      <div class="variable-distribution-controls">
        <label>{{ copy.bins }}
          <select v-model="bins" class="variable-distribution-bins">
            <option value="coarse">{{ copy.binsCoarse }}</option>
            <option value="standard">{{ copy.binsStandard }}</option>
            <option value="fine">{{ copy.binsFine }}</option>
          </select>
        </label>
        <label class="checkbox-field"><input v-model="compareNormal" type="checkbox" class="variable-distribution-normal"> {{ copy.compareNormal }}</label>
      </div>
      <p v-if="status === 'loading'" class="form-hint">{{ t('calculating') }}</p>
      <p v-else-if="status === 'error'" class="form-hint">{{ t('summaryError') }}</p>
      <p v-else-if="status === 'tooFew'" class="form-hint">{{ t('chartNeedsTwoObservations') }}</p>
      <div v-if="plots" class="variable-distribution-grid">
        <figure class="variable-distribution-chart"><figcaption>{{ copy.histogram }}</figcaption>
          <PlotChart :paper="false" :spec="histogramSpec" :title="copy.histogram" :summary="compareNormal ? copy.normalCurveNote : ''" :table="histogramTable" :height="240" :locale="locale" host-class="variable-chart-histogram" filename="histogram" />
        </figure>
        <figure class="variable-distribution-chart"><figcaption>{{ copy.normalQq }}</figcaption>
          <PlotChart :paper="false" :spec="qqSpec" :title="copy.normalQq" :summary="copy.normalQqNote" :height="240" :locale="locale" host-class="variable-chart-qq" filename="normal-qq" />
        </figure>
        <figure class="variable-distribution-chart"><figcaption>{{ copy.boxPoints }}</figcaption>
          <PlotChart :paper="false" :spec="boxSpec" :title="copy.boxPoints" :summary="copy.boxPointsNote" :height="240" :locale="locale" host-class="variable-chart-box" filename="box-plot" />
        </figure>
        <figure class="variable-distribution-chart"><figcaption>{{ copy.ecdf }}</figcaption>
          <PlotChart :paper="false" :spec="ecdfSpec" :title="copy.ecdf" :summary="compareNormal ? copy.normalCdfNote : ''" :height="240" :locale="locale" host-class="variable-chart-ecdf" filename="ecdf" />
        </figure>
      </div>
      <p v-if="pointNote" class="form-hint">{{ pointNote }}</p>
    </template>
    <figure v-else-if="frequencies?.length" class="variable-distribution-chart"><figcaption>{{ copy.counts }}</figcaption>
    <PlotChart :paper="false" :spec="countsSpec" :title="copy.counts" :height="240" :locale="locale" host-class="variable-chart-counts" filename="counts" />
    </figure>
  </div>
</template>
