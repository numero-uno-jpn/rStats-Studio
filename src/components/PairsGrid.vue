<script setup>
// The pairs grid under the data overview's cards (§30): figures below the diagonal, numbers above it, distributions
// on it (services/pairs-grid.js; every value from rStats.js), with its settings on the right ("how to draw" and
// "appearance", charts/pairs-options.js, drawn by ChartOptionsPanel) and the whole grid saved or copied as one image
// (services/pairs-grid-export.js). In the UI language: an exploration, not a result.
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue';
import PlotFigure from './PlotFigure.vue';
import ChartOptionsPanel from './ChartOptionsPanel.vue';
import { buildAnalysisDataset } from '../services/data-definitions.js';
import { gridJobs, gridVariables, layGrid } from '../services/pairs-grid.js';
import { createPairsRunner } from '../services/pairs-runner.js';
import { pairsCellSpec } from '../charts/pairs-grid-spec.js';
import { defaultPairsOptions, normalizePairsOptions, pairsOptionSections } from '../charts/pairs-options.js';
import { readChartColors } from '../charts/theme-colors.js';
import { pairsGridLabel } from '../i18n/pairs-grid.js';
import { createTranslator } from '../i18n/messages.js';
import { chartMenuMessages } from '../i18n/app-copy.js';
import { readStandardColors } from '../charts/theme-colors.js';
import { PAIRS_SVG_MAX_POINTS, buildPairsGridSvg, mountOffscreen, pairsGridPointCount } from '../services/pairs-grid-export.js';
import { canCopyImage, copyPng, svgBlob, svgToPngBlob, triggerChartDownload } from '../services/chart-export.js';
import { notify } from '../composables/useNotifications.js';
import { keepTabSetting, tabSetting } from '../services/tab-settings.js';

const props = defineProps({
  dataset: { type: Object, required: true },
  ids: { type: Array, required: true },
  locale: { type: String, default: 'en' },
});
const L = computed(() => pairsGridLabel(props.locale));
const t = computed(() => createTranslator(props.locale));

// The settings, remembered in this browser; each tab keeps its own while it is open.
const STORAGE_KEY = 'rStatsStudioPairsOptions';
function readOptions() {
  try { return normalizePairsOptions(tabSetting(STORAGE_KEY, () => JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'))); } catch { return defaultPairsOptions(); }
}
const options = ref(readOptions());
watch(options, (value) => {
  keepTabSetting(STORAGE_KEY, value);
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(value)); } catch { /* a preference only */ }
}, { deep: true });

// The data as analyses see them (missing codes and the row filter applied).
const data = computed(() => { try { return buildAnalysisDataset(props.dataset).dataset; } catch { return props.dataset; } });
const variables = computed(() => (props.ids.length >= 2 ? gridVariables(data.value, props.ids) : []));
const jobs = computed(() => gridJobs(variables.value, options.value));
// The cells come one by one (services/pairs-runner.js); a change of the columns or the settings asks for others.
const arrived = ref(0);
const runner = createPairsRunner(() => { arrived.value += 1; });
watch([() => data.value.rows, () => jobs.value.map(({ key }) => key).join()], () => {
  runner.want(data.value.rows, jobs.value);
  arrived.value += 1;
}, { immediate: true });
onBeforeUnmount(() => runner.destroy());
const left = computed(() => { void arrived.value; return jobs.value.filter(({ key }) => !runner.get(key)).length; });
// While a cell is calculated again for another setting, it shows what it had, dimmed.
const before = new Map();
const grid = shallowRef(null);
watch([variables, arrived, options], () => {
  if (variables.value.length < 2) { grid.value = null; before.clear(); return; }
  const next = layGrid(variables.value, options.value, runner.get);
  const { rows } = data.value;
  next.cells = next.cells.map((row, i) => row.map((cell, j) => {
    const place = [variables.value[i].id, variables.value[j].id].join('|');
    const old = before.get(place);
    if (cell.waiting) return old?.rows === rows && old.cell.kind === cell.kind ? { ...old.cell, waiting: true } : cell;
    before.set(place, { rows, cell });
    return cell;
  }));
  grid.value = next;
}, { immediate: true, deep: true });
const nameOf = (variable) => variable?.label || variable?.name || '';
const k = computed(() => grid.value?.variables.length ?? 0);
const size = computed(() => options.value.cellSize);

// The theme's colours for the palette's swatches in the settings (read again when the theme changes).
const themeColors = ref(typeof document !== 'undefined' ? readChartColors() : {});
let themeObserver;
onMounted(() => {
  themeObserver = new MutationObserver(() => { themeColors.value = readChartColors(); });
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] });
});
onBeforeUnmount(() => themeObserver?.disconnect());
const optionContext = computed(() => ({ kinds: grid.value?.kinds ?? [], colors: themeColors.value }));

const number = computed(() => new Intl.NumberFormat(props.locale, { maximumFractionDigits: 2, minimumFractionDigits: 2 }));
const pText = (p) => {
  if (!Number.isFinite(p)) return '—';
  if (p < 0.001) return '< ' + new Intl.NumberFormat(props.locale, { minimumFractionDigits: 3 }).format(0.001);
  return new Intl.NumberFormat(props.locale, { minimumFractionDigits: 3, maximumFractionDigits: 3 }).format(p);
};
const fixed = (value) => (Number.isFinite(value) ? number.value.format(value) : '—');
const CORRELATION_SYMBOL = { pearson: 'r', spearman: 'ρ', kendall: 'τ' };
function numbersOf(cell) {
  if (cell.kind === 'correlation') return [[CORRELATION_SYMBOL[cell.test] ?? 'r', fixed(cell.r)], ['p', pText(cell.p)]];
  if (cell.kind === 'chisq') return [['χ² p', pText(cell.p)]];
  return [['SMD', fixed(cell.smd)], ['p', pText(cell.p)]];
}
function numbersTitle(cell) {
  const lines = [];
  if (cell.kind === 'correlation') lines.push(L.value(cell.test));
  if (cell.kind === 'chisq') lines.push(L.value('chisq'));
  if (cell.kind === 'groups') { lines.push(L.value('smd')); if (cell.test) lines.push(L.value(cell.test)); }
  lines.push('n = ' + cell.n);
  if (cell.error) lines.push(L.value('failed', { message: cell.error }));
  return lines.join('\n');
}
// The statistics beside the name of a column, as [[name, value]]; four significant digits, whole numbers as they are.
const brief = computed(() => new Intl.NumberFormat(props.locale, { maximumSignificantDigits: 4 }));
const percent = computed(() => new Intl.NumberFormat(props.locale, { style: 'percent', maximumFractionDigits: 1 }));
const count = computed(() => new Intl.NumberFormat(props.locale));
function summaryOf(i) {
  const { summary } = grid.value?.cells[i]?.[i] ?? {};
  if (!options.value.summary || summary?.n === undefined) return [];
  const f = (value) => (!Number.isFinite(value) ? '—' : Number.isInteger(value) ? count.value.format(value) : brief.value.format(value));
  const { n, missing, mean, sd, min, q1, median, q3, max, categories, mode, share } = summary;
  return [
    ['n', f(n)], [L.value('missing'), f(missing)],
    ...(mean === undefined ? [] : [[L.value('mean'), `${f(mean)} (${f(sd)})`], [L.value('median'), `${f(median)} [${f(q1)}, ${f(q3)}]`], [L.value('range'), `${f(min)} – ${f(max)}`]]),
    ...(categories === undefined ? [] : [[L.value('categories'), f(categories)], [L.value('mode'), `${mode} (${percent.value.format(share)})`]]),
  ];
}
// The same spec while nothing in it changed, so that only the figures that change are drawn again.
const specs = new Map();
function specFor(cell, i, j) {
  const { method, summary, ...drawn } = options.value;
  const parts = [cell.points, cell.boxes, cell.bars, cell.cells, cell.band, cell.smooth, cell.normal, cell.density, cell.means];
  const state = JSON.stringify([i === k.value - 1, j === 0, cell.kind, drawn]);
  const place = (cell.variable ? [cell.variable] : [cell.x, cell.y]).map(({ id }) => id).join('|');
  const old = specs.get(place);
  if (old?.state === state && old.parts.every((part, index) => part === parts[index])) return old.spec;
  const spec = pairsCellSpec(cell, { showX: i === k.value - 1, showY: j === 0, options: { ...options.value } });
  specs.set(place, { state, parts, spec });
  return spec;
}
const hasContent = (cell) => (cell.place === 'numbers' ? cell.n !== undefined : Boolean(cell.points || cell.boxes || cell.cells || cell.bars));
const figureTitle = (cell) => (cell.place === 'diagonal' ? nameOf(cell.variable) : nameOf(cell.x) + ' × ' + nameOf(cell.y));

// The whole grid as one image: drawn again in the standard colours, off screen (services/pairs-grid-export.js).
const menuCopy = computed(() => chartMenuMessages[props.locale] || chartMenuMessages.en);
const pointCount = computed(() => (grid.value ? pairsGridPointCount(grid.value) : 0));
const svgOffered = computed(() => pointCount.value <= PAIRS_SVG_MAX_POINTS);
const copyOffered = canCopyImage();
let Plot = null;
async function withImage(use) {
  if (!grid.value || left.value) return;
  Plot ??= await import('@observablehq/plot');
  const svg = buildPairsGridSvg(grid.value, { options: options.value, Plot, colors: readStandardColors(), labels: { name: nameOf, numbers: numbersOf, summary: summaryOf } });
  const unmount = mountOffscreen(svg);
  try { await use(svg); } finally { unmount(); }
}
const FILE = 'rstats-studio-pairs';
async function copyImage() {
  try { await withImage((svg) => copyPng(svg, { scale: 2 })); notify(menuCopy.value.copied, { tone: 'success' }); } catch { notify(menuCopy.value.copyFailed, { tone: 'error' }); }
}
async function savePng() {
  try { await withImage(async (svg) => triggerChartDownload(await svgToPngBlob(svg, { scale: 2 }), FILE + '.png')); } catch { notify(menuCopy.value.saveFailed, { tone: 'error' }); }
}
async function saveSvg() {
  try { await withImage((svg) => triggerChartDownload(svgBlob(svg), FILE + '.svg')); } catch { notify(menuCopy.value.saveFailed, { tone: 'error' }); }
}
defineExpose({ grid, options });
</script>

<template>
  <section v-if="ids.length >= 2" class="pairs-grid" aria-labelledby="pairs-grid-title">
    <div class="pairs-grid-heading-row">
      <h3 id="pairs-grid-title">{{ L('title') }}</h3>
      <div v-if="grid" class="pairs-grid-actions">
        <button v-if="copyOffered" type="button" class="ui-button ui-button--secondary pairs-grid-copy" :disabled="left > 0" @click="copyImage">{{ menuCopy.copyPng }}</button>
        <button type="button" class="ui-button ui-button--secondary pairs-grid-png" :disabled="left > 0" @click="savePng">{{ menuCopy.savePng }}</button>
        <button type="button" class="ui-button ui-button--secondary pairs-grid-svg" :disabled="!svgOffered || left > 0" :title="svgOffered ? '' : L('svgTooLarge', { count: pointCount, max: PAIRS_SVG_MAX_POINTS })" @click="saveSvg">{{ menuCopy.saveSvg }}</button>
      </div>
    </div>
    <p class="pairs-grid-note">{{ L('layout') }}</p>
    <p class="pairs-grid-note pairs-grid-progress" role="status">{{ left ? `${L('loading')} ${jobs.length - left} / ${jobs.length}` : '' }}</p>
    <div v-if="grid" class="pairs-grid-body">
      <div class="pairs-grid-scroll">
        <div class="pairs-grid-table" :style="{ gridTemplateColumns: `auto repeat(${k}, ${size}px)` }" role="table" :aria-label="L('title')">
          <div role="row" class="pairs-grid-row">
            <span role="columnheader" class="pairs-grid-corner"></span>
            <span v-for="variable in grid.variables" :key="variable.id" role="columnheader" class="pairs-grid-heading">{{ nameOf(variable) }}</span>
          </div>
          <div v-for="(row, i) in grid.cells" :key="grid.variables[i].id" role="row" class="pairs-grid-row">
            <span role="rowheader" class="pairs-grid-heading pairs-grid-row-heading" :class="{ 'has-summary': options.summary }">
              <span>{{ nameOf(grid.variables[i]) }}</span>
              <dl v-if="summaryOf(i).length" class="pairs-grid-summary"><template v-for="[name, value] in summaryOf(i)" :key="name"><dt>{{ name }}</dt><dd>{{ value }}</dd></template></dl>
            </span>
            <div v-for="(cell, j) in row" :key="j" role="cell" class="pairs-grid-cell" :class="['pairs-grid-cell--' + cell.place, { 'is-waiting': cell.waiting }]" :aria-busy="cell.waiting || undefined" :data-kind="cell.kind" :style="{ width: size + 'px', height: size + 'px' }">
              <span v-if="!hasContent(cell)" class="pairs-grid-wait" :title="cell.error">{{ cell.waiting ? '…' : '—' }}</span>
              <dl v-else-if="cell.place === 'numbers'" class="pairs-grid-numbers" :title="numbersTitle(cell)">
                <template v-for="[name, value] in numbersOf(cell)" :key="name"><dt>{{ name }}</dt><dd>{{ value }}</dd></template>
              </dl>
              <PlotFigure v-else :spec="specFor(cell, i, j)" :title="figureTitle(cell)" :width="size - 2" :height="size - 2" :font-size="options.fontSize + 'px'" />
            </div>
          </div>
        </div>
      </div>
      <ChartOptionsPanel v-model="options" :context="optionContext" :locale="locale" :t="t" :sections="pairsOptionSections" :defaults="defaultPairsOptions" id-prefix="pairs-option-" />
    </div>
  </section>
</template>

<style scoped>
.pairs-grid { display: grid; gap: 8px; margin-top: 16px; min-width: 0; }
.pairs-grid-heading-row { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; }
.pairs-grid h3 { margin: 0; font-size: 16px; }
.pairs-grid-actions { display: flex; flex-wrap: wrap; gap: 6px; }
.pairs-grid-note { margin: 0; color: var(--theme-text-secondary); font-size: 13px; }
/* The grid and its settings side by side (3 : 1, as the chart builder), one above the other on narrow screens. */
.pairs-grid-body { display: grid; grid-template-columns: minmax(0, 3fr) minmax(14rem, 1fr); gap: 16px; align-items: start; }
@media (max-width: 900px) { .pairs-grid-body { grid-template-columns: minmax(0, 1fr); } }
.pairs-grid-scroll { max-width: 100%; overflow-x: auto; }
.pairs-grid-table { display: grid; gap: 4px; width: max-content; }
.pairs-grid-row { display: contents; }
.pairs-grid-heading { display: flex; align-items: flex-end; justify-content: center; padding: 2px 4px; font-size: 12px; font-weight: 700; text-align: center; overflow-wrap: anywhere; }
.pairs-grid-row-heading { align-items: center; justify-content: flex-end; max-width: 9rem; text-align: right; }
.pairs-grid-row-heading.has-summary { flex-direction: column; align-items: flex-end; justify-content: center; gap: 4px; max-width: 17rem; }
.pairs-grid-summary { display: grid; grid-template-columns: auto auto; gap: 1px 8px; margin: 0; font-size: 11px; font-weight: 400; font-variant-numeric: tabular-nums; line-height: 1.4; }
.pairs-grid-summary dt { color: var(--theme-text-secondary); text-align: right; }
.pairs-grid-summary dd { margin: 0; max-width: 10rem; text-align: right; }
.pairs-grid-cell { border: 1px solid var(--line); border-radius: 6px; overflow: hidden; background: var(--theme-bg-primary); }
.pairs-grid-progress { min-height: 1.5em; }
.pairs-grid-cell.is-waiting > * { opacity: 0.45; }
.pairs-grid-wait { display: grid; place-items: center; height: 100%; }
.pairs-grid-cell--diagonal { background: var(--theme-bg-secondary); }
.pairs-grid-numbers { display: grid; grid-template-columns: auto auto; align-content: center; justify-content: center; gap: 4px 8px; height: 100%; margin: 0; font-variant-numeric: tabular-nums; cursor: help; }
.pairs-grid-numbers dt { color: var(--theme-text-secondary); font-size: 13px; text-align: right; }
.pairs-grid-numbers dd { margin: 0; font-size: 18px; font-weight: 700; }
</style>
