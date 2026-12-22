<script setup>
// The data on a wizard's card, as a flow describes them (services/test-wizard/flow.js):
//   { type: 'histogram', name, groups: [{ label, values, cell }], centres? }
//   { type: 'table', caption?, head: [text], rows: [{ label, cells: [{ count, percent?, small? } | text] }], note? }
//   { type: 'scatter', points: [{ x, y, group? }], xName, yName, lines?: [{ from: [x, y], to: [x, y] }], levels?: [{ y, dashed? }] }
//   { type: 'curves', series: [{ label, points: [{ x, y }] }], xName, yName, percent? }  steps, as a survival curve
//   { type: 'list', figures: [figure] }  several, one below the other
import { computed } from 'vue';
import PlotFigure from './PlotFigure.vue';
import WizardDataFigure from './WizardDataFigure.vue';

defineOptions({ name: 'WizardFigure' });
const props = defineProps({
  figure: { type: Object, required: true },
  // Text of a flow → string
  write: { type: Function, required: true },
  label: { type: Function, required: true },
});
const WIDTH = 360;
const HEIGHT = 230;
const number = (value) => props.write(value);
const centreText = (cell, which) => (which === 'mean' ? `${number(cell?.mean)} (${number(cell?.sd)})` : `${number(cell?.median)} [${number(cell?.q1)}, ${number(cell?.q3)}]`);
const cellText = (cell) => (cell !== null && typeof cell === 'object' && 'count' in cell ? `${number(cell.count)}${Number.isFinite(cell.percent) ? ` (${props.write(Number(cell.percent.toPrecision(3)))}%)` : ''}${cell.small ? ' †' : ''}` : props.write(cell));

const spec = computed(() => {
  const { figure } = props;
  if (figure.type === 'scatter') {
    return (Plot, { colors }) => ({
      marginLeft: 48, x: { label: props.write(figure.xName), nice: true }, y: { label: props.write(figure.yName), grid: true, nice: true },
      marks: [
        ...(figure.levels ?? []).map((level) => Plot.ruleY([level.y], { stroke: colors.text, ...(level.dashed ? { strokeDasharray: '4 3' } : {}) })),
        Plot.dot(figure.points, { x: 'x', y: 'y', r: 2.5, fill: colors.series[0], fillOpacity: 0.7 }),
        ...(figure.lines ?? []).map((line) => Plot.line([line.from, line.to], { stroke: colors.text, strokeWidth: 1.5 })),
      ],
    });
  }
  if (figure.type === 'curves') {
    const rows = figure.series.flatMap((series) => series.points.map((point) => ({ ...point, series: series.label })));
    const ends = figure.series.map((series) => ({ ...series.points.at(-1), series: series.label }));
    return (Plot, { colors }) => ({
      marginLeft: 44, marginRight: figure.series.length > 1 ? 80 : 16, x: { label: props.write(figure.xName) },
      y: { label: props.write(figure.yName), grid: true, domain: [0, 1], ...(figure.percent ? { tickFormat: (value) => `${Math.round(value * 100)}%` } : {}) },
      color: { domain: figure.series.map((series) => series.label), range: colors.series },
      marks: [Plot.line(rows, { x: 'x', y: 'y', z: 'series', stroke: 'series', curve: 'step-after', strokeWidth: 2 }), ...(figure.series.length > 1 ? [Plot.text(ends, { x: 'x', y: 'y', text: 'series', textAnchor: 'start', dx: 6, fill: colors.text })] : [])],
    });
  }
  return null;
});
</script>

<template>
  <div class="wizard-figure">
    <template v-if="figure.type === 'list'"><WizardFigure v-for="(item, i) in figure.figures" :key="i" :figure="item" :write="write" :label="label" /></template>
    <WizardDataFigure v-else-if="figure.type === 'histogram'" :name="write(figure.name)" :groups="figure.groups" :centres="figure.centres ?? []" :cell-text="centreText" :label="label" />
    <template v-else-if="figure.type === 'table'">
      <div class="wizard-figure-scroll"><table class="wizard-figure-table">
        <caption v-if="figure.caption">{{ write(figure.caption) }}</caption>
        <thead><tr><td></td><th v-for="(column, j) in figure.head" :key="j" scope="col">{{ write(column) }}</th></tr></thead>
        <tbody><tr v-for="(row, i) in figure.rows" :key="i"><th scope="row">{{ write(row.label) }}</th><td v-for="(cell, j) in row.cells" :key="j">{{ cellText(cell) }}</td></tr></tbody>
      </table></div>
      <p v-if="figure.note" class="wizard-figure-note">{{ write(figure.note) }}</p>
    </template>
    <div v-else-if="spec" class="wizard-figure-chart" :style="{ aspectRatio: `${WIDTH} / ${HEIGHT}` }"><PlotFigure :spec="spec" :title="`${write(figure.xName)}, ${write(figure.yName)}`" :width="WIDTH" :height="HEIGHT" font-size="12px" /></div>
  </div>
</template>

<style scoped>
.wizard-figure { display: grid; grid-template-columns: minmax(0, 1fr); gap: 6px; }
.wizard-figure-chart { width: 100%; max-width: 360px; }
.wizard-figure-chart :deep(.plot-figure) { max-width: 100%; height: auto !important; }
.wizard-figure-chart :deep(.plot-figure svg) { display: block; max-width: 100%; height: auto; }
.wizard-figure-scroll { max-height: 260px; overflow: auto; }
.wizard-figure-table { border-collapse: collapse; font-size: 14px; }
.wizard-figure-table th, .wizard-figure-table td { padding: 4px 14px 4px 0; border-bottom: 1px solid var(--line); text-align: left; font-weight: 400; white-space: nowrap; }
.wizard-figure-table caption { padding-bottom: 4px; text-align: left; white-space: normal; }
.wizard-figure-table thead th { font-weight: 700; }
.wizard-figure-note { margin: 0; color: var(--theme-text-secondary); font-size: 14px; }
</style>
