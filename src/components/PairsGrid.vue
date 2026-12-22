<script setup>
// The pairs grid under the data overview's cards (§30): figures below the diagonal, numbers above it, distributions
// on it (services/pairs-grid.js; every value from rStats.js). In the UI language: an exploration, not a result.
import { computed, ref } from 'vue';
import PlotFigure from './PlotFigure.vue';
import { loadRStatsAreas } from '../services/rstats.js';
import { buildAnalysisDataset } from '../services/data-definitions.js';
import { pairsGrid } from '../services/pairs-grid.js';
import { pairsGridLabel } from '../i18n/pairs-grid.js';

const props = defineProps({
  dataset: { type: Object, required: true },
  ids: { type: Array, required: true },
  locale: { type: String, default: 'en' },
});
const L = computed(() => pairsGridLabel(props.locale));
const rs = ref(null);
loadRStatsAreas(['tests', 'causal', 'plot']).then((areas) => { rs.value = areas; }).catch(() => {});

// The data as analyses see them (missing codes and the row filter applied).
const data = computed(() => { try { return buildAnalysisDataset(props.dataset).dataset; } catch { return props.dataset; } });
const grid = computed(() => (rs.value && props.ids.length >= 2 ? pairsGrid(data.value, props.ids, rs.value) : null));
const nameOf = (variable) => variable?.label || variable?.name || '';
const k = computed(() => grid.value?.variables.length ?? 0);

const number = computed(() => new Intl.NumberFormat(props.locale, { maximumFractionDigits: 2, minimumFractionDigits: 2 }));
const pText = (p) => {
  if (!Number.isFinite(p)) return '—';
  if (p < 0.001) return '< ' + new Intl.NumberFormat(props.locale, { minimumFractionDigits: 3 }).format(0.001);
  return new Intl.NumberFormat(props.locale, { minimumFractionDigits: 3, maximumFractionDigits: 3 }).format(p);
};
const fixed = (value) => (Number.isFinite(value) ? number.value.format(value) : '—');
function numbersOf(cell) {
  if (cell.kind === 'correlation') return [['r', fixed(cell.r)], ['p', pText(cell.p)]];
  if (cell.kind === 'chisq') return [['χ² p', pText(cell.p)]];
  return [['SMD', fixed(cell.smd)], ['p', pText(cell.p)]];
}
function numbersTitle(cell) {
  const lines = [];
  if (cell.kind === 'correlation') lines.push(L.value('pearson'));
  if (cell.kind === 'chisq') lines.push(L.value('chisq'));
  if (cell.kind === 'groups') { lines.push(L.value('smd')); if (cell.test) lines.push(L.value(cell.test)); }
  lines.push('n = ' + cell.n);
  if (cell.error) lines.push(L.value('failed', { message: cell.error }));
  return lines.join('\n');
}

// The figures: small, axes only on the outer row and column (the grid's labels name the variables).
const SIZE = 150;
function specFor(cell, i, j) {
  const showX = i === k.value - 1;
  const showY = j === 0;
  const base = (Plot) => ({
    // A category's names need more room than numbers on the left axis.
    marginLeft: showY ? (cell.kind === 'heatmap' || (cell.kind === 'box' && cell.horizontal) ? 58 : 40) : 8, marginBottom: showX ? 28 : 8, marginTop: 8, marginRight: 8,
    x: { label: null, axis: showX ? 'bottom' : null, ticks: 3 },
    y: { label: null, axis: showY ? 'left' : null, ticks: 3 },
  });
  return (Plot, { colors }) => {
    const options = base(Plot);
    const ink = colors.series[0];
    if (cell.kind === 'scatter') return { ...options, marks: [Plot.dot(cell.points, { x: 'x', y: 'y', r: 2, fill: ink, fillOpacity: 0.6 })] };
    if (cell.kind === 'histogram') return { ...options, marks: [Plot.rectY(cell.bars, { x1: 'x0', x2: 'x1', y: 'count', fill: ink, inset: 0.5 }), Plot.ruleY([0])] };
    if (cell.kind === 'bars') return { ...options, x: { ...options.x, type: 'band', domain: cell.bars.map((bar) => bar.level), tickRotate: cell.bars.length > 3 ? -30 : 0 }, marks: [Plot.barY(cell.bars, { x: 'level', y: 'n', fill: ink }), Plot.ruleY([0])] };
    if (cell.kind === 'heatmap') {
      return {
        ...options, color: { type: 'linear', range: [colors.background, ink] },
        x: { ...options.x, type: 'band', domain: cell.xLevels }, y: { ...options.y, type: 'band', domain: cell.yLevels },
        marks: [Plot.cell(cell.cells, { x: 'x', y: 'y', fill: 'n', inset: 1 }), Plot.text(cell.cells, { x: 'x', y: 'y', text: 'n', fill: (d) => (d.n > Math.max(...cell.cells.map((c) => c.n)) / 2 ? colors.background : colors.text) })],
      };
    }
    // Boxes: the category along one axis, the numbers along the other.
    const h = cell.horizontal;
    const domain = cell.levels;
    const band = { type: 'band', domain, padding: 0.3 };
    const boxMarks = h
      ? [Plot.ruleY(cell.boxes, { y: 'group', x1: 'lower', x2: 'upper', stroke: ink }), Plot.barX(cell.boxes, { y: 'group', x1: 'q1', x2: 'q3', fill: ink, fillOpacity: 0.35, stroke: ink }), Plot.tickX(cell.boxes, { y: 'group', x: 'median', stroke: ink, strokeWidth: 2 }), Plot.dot(cell.outliers, { y: 'group', x: 'y', r: 2, stroke: ink })]
      : [Plot.ruleX(cell.boxes, { x: 'group', y1: 'lower', y2: 'upper', stroke: ink }), Plot.barY(cell.boxes, { x: 'group', y1: 'q1', y2: 'q3', fill: ink, fillOpacity: 0.35, stroke: ink }), Plot.tickY(cell.boxes, { x: 'group', y: 'median', stroke: ink, strokeWidth: 2 }), Plot.dot(cell.outliers, { x: 'group', y: 'y', r: 2, stroke: ink })];
    return h ? { ...options, y: { ...options.y, ...band }, marks: boxMarks } : { ...options, x: { ...options.x, ...band }, marks: boxMarks };
  };
}
</script>

<template>
  <section v-if="ids.length >= 2" class="pairs-grid" aria-labelledby="pairs-grid-title">
    <h3 id="pairs-grid-title">{{ L('title') }}</h3>
    <p class="pairs-grid-note">{{ L('layout') }}</p>
    <p v-if="!grid" class="pairs-grid-note" role="status">{{ L('loading') }}</p>
    <div v-else class="pairs-grid-scroll">
      <div class="pairs-grid-table" :style="{ gridTemplateColumns: `auto repeat(${k}, ${SIZE}px)` }" role="table" :aria-label="L('title')">
        <div role="row" class="pairs-grid-row">
          <span role="columnheader" class="pairs-grid-corner"></span>
          <span v-for="variable in grid.variables" :key="variable.id" role="columnheader" class="pairs-grid-heading">{{ nameOf(variable) }}</span>
        </div>
        <div v-for="(row, i) in grid.cells" :key="grid.variables[i].id" role="row" class="pairs-grid-row">
          <span role="rowheader" class="pairs-grid-heading pairs-grid-row-heading">{{ nameOf(grid.variables[i]) }}</span>
          <div v-for="(cell, j) in row" :key="j" role="cell" class="pairs-grid-cell" :class="'pairs-grid-cell--' + cell.place" :data-kind="cell.kind">
            <dl v-if="cell.place === 'numbers'" class="pairs-grid-numbers" :title="numbersTitle(cell)">
              <template v-for="[name, value] in numbersOf(cell)" :key="name"><dt>{{ name }}</dt><dd>{{ value }}</dd></template>
            </dl>
            <PlotFigure v-else :spec="specFor(cell, i, j)" :title="cell.place === 'diagonal' ? nameOf(cell.variable) : nameOf(cell.x) + ' × ' + nameOf(cell.y)" :width="SIZE - 2" :height="SIZE - 2" />
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.pairs-grid { display: grid; gap: 8px; margin-top: 16px; min-width: 0; }
.pairs-grid h3 { margin: 0; font-size: 16px; }
.pairs-grid-note { margin: 0; color: var(--theme-text-secondary); font-size: 13px; }
.pairs-grid-scroll { max-width: 100%; overflow-x: auto; }
.pairs-grid-table { display: grid; gap: 4px; width: max-content; }
.pairs-grid-row { display: contents; }
.pairs-grid-heading { display: flex; align-items: flex-end; justify-content: center; padding: 2px 4px; font-size: 12px; font-weight: 700; text-align: center; overflow-wrap: anywhere; }
.pairs-grid-row-heading { align-items: center; justify-content: flex-end; max-width: 9rem; text-align: right; }
.pairs-grid-cell { width: 150px; height: 150px; border: 1px solid var(--line); border-radius: 6px; overflow: hidden; background: var(--theme-bg-primary); }
.pairs-grid-cell--diagonal { background: var(--theme-bg-secondary); }
.pairs-grid-numbers { display: grid; grid-template-columns: auto auto; align-content: center; justify-content: center; gap: 4px 8px; height: 100%; margin: 0; font-variant-numeric: tabular-nums; cursor: help; }
.pairs-grid-numbers dt { color: var(--theme-text-secondary); font-size: 13px; text-align: right; }
.pairs-grid-numbers dd { margin: 0; font-size: 18px; font-weight: 700; }
</style>
