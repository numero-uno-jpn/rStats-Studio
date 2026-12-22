<script setup>
// The data inside a wizard's card: a histogram per group (one set of cells for all groups, rStats.js histPlotData), with
// the mean and the median marked where asked, and the groups' numbers under it. Every card draws its own copy, so that
// a question can be answered from its card alone.
import { computed, ref } from 'vue';
import PlotFigure from './PlotFigure.vue';
import { loadRStatsPlot } from '../services/rstats.js';

const props = defineProps({
  name: { type: String, required: true },
  // [{ label, values, cell }] — cell: the summary of services/table-one.js (n, missing, mean, sd, median, q1, q3).
  groups: { type: Array, required: true },
  // Which centres are drawn and listed: [], ['mean'], ['median'] or both.
  centres: { type: Array, default: () => [] },
  // (cell, 'mean' | 'median') → text
  cellText: { type: Function, required: true },
  label: { type: Function, required: true },
});
const plot = ref(null);
loadRStatsPlot().then((module) => { plot.value = module; }).catch(() => { /* the numbers stay */ });

const WIDTH = 360;
const height = computed(() => Math.min(340, Math.max(170, 50 + 52 * props.groups.length)));
const bars = computed(() => {
  const all = props.groups.flatMap((group) => group.values);
  if (!plot.value || all.length < 2) return null;
  try {
    const overall = plot.value.histPlotData(all).layers.bars;
    const edges = [overall[0].x0, ...overall.map((bar) => bar.x1)];
    return props.groups.flatMap((group) => (group.values.length ? plot.value.histPlotData(group.values, { breaks: edges }).layers.bars : []).map((bar) => ({ ...bar, percent: (100 * bar.count) / group.values.length, group: group.label })));
  } catch { return null; }
});
const spec = computed(() => {
  if (!bars.value) return null;
  const several = props.groups.length > 1;
  const facet = several ? { fy: 'group' } : {};
  const marks = props.centres.map((centre) => ({ centre, rows: props.groups.filter((group) => Number.isFinite(group.cell?.[centre])).map((group) => ({ group: group.label, x: group.cell[centre] })) }));
  return (Plot, { colors }) => ({
    marginLeft: 40,
    marginRight: several ? 80 : 16,
    x: { label: props.name },
    // The share within the group, so that the shape of a small group is as readable as that of a large one.
    y: { label: '%', grid: true, ticks: 3 },
    ...(several ? { fy: { label: null, domain: props.groups.map((group) => group.label) } } : {}),
    marks: [
      Plot.rectY(bars.value, { x1: 'x0', x2: 'x1', y: 'percent', ...facet, fill: colors.series[0], inset: 0.5 }),
      Plot.ruleY([0]),
      ...marks.map(({ centre, rows }) => Plot.ruleX(rows, { x: 'x', ...facet, stroke: colors.text, strokeWidth: 2, ...(centre === 'median' ? { strokeDasharray: '4 3' } : {}) })),
    ],
  });
});
const heading = { mean: 'tableOneSummaryMeanSd', median: 'tableOneSummaryMedianIqr' };
</script>

<template>
  <div class="wizard-data">
    <!-- Its place is kept while the figure is being drawn, so that a card has its full height when it scrolls into view. -->
    <div v-if="groups.some((group) => group.values.length > 1)" class="wizard-data-chart" :style="{ aspectRatio: `${WIDTH} / ${height}` }"><PlotFigure v-if="spec" :spec="spec" :title="name" :width="WIDTH" :height="height" font-size="12px" /></div>
    <div class="wizard-data-scroll">
      <table class="wizard-data-table">
        <thead><tr><td></td><th scope="col">n</th><th scope="col">{{ label('tableOneMissing') }}</th>
          <th v-for="centre in centres" :key="centre" scope="col"><span :class="'wizard-data-line wizard-data-line--' + centre" aria-hidden="true"></span>{{ label(heading[centre]) }}</th></tr></thead>
        <tbody>
          <tr v-for="group in groups" :key="group.label"><th scope="row">{{ group.label }}</th><td>{{ group.cell?.n ?? 0 }}</td><td>{{ group.cell?.missing ?? 0 }}</td>
            <td v-for="centre in centres" :key="centre">{{ cellText(group.cell, centre) }}</td></tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<style scoped>
.wizard-data { display: grid; grid-template-columns: minmax(0, 1fr); gap: 4px; }
.wizard-data-chart { width: 100%; max-width: 360px; }
.wizard-data-chart :deep(.plot-figure) { max-width: 100%; height: auto !important; }
.wizard-data-chart :deep(.plot-figure svg) { display: block; max-width: 100%; height: auto; }
.wizard-data-scroll { overflow-x: auto; }
.wizard-data-table { border-collapse: collapse; font-size: 13px; }
.wizard-data-table th, .wizard-data-table td { padding: 2px 10px 2px 0; text-align: left; font-weight: 400; white-space: nowrap; }
.wizard-data-table thead th { color: var(--theme-text-secondary); }
.wizard-data-line { display: inline-block; width: 16px; margin-right: 4px; vertical-align: middle; border-top: 2px solid var(--theme-text-primary); }
.wizard-data-line--median { border-top-style: dashed; }
</style>
