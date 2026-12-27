<script setup>
// One Observable Plot chart, with what every chart in the app shares (docs/CHART_WRAPPER_PLAN.ja.md):
// redrawn when its box or the theme changes, theme colours, a "…" menu (save as SVG / PNG, copy, enlarge,
// data table). The chart itself is `spec(Plot, { width, height, colors })`, which returns Plot's options
// without colours; the data come from rStats.js and are not computed here.
import { computed, defineAsyncComponent, inject, nextTick, onBeforeUnmount, onMounted, ref, useId, watch } from 'vue';
import { autoUpdate, computePosition, flip, offset, shift } from '@floating-ui/dom';
import { chartMenuMessages } from '../i18n/app-copy.js';
import { paperStyle } from '../charts/paper.js';
import { lookColors, withLook } from '../charts/figure-look.js';
import { CHART_FONT, readChartColors, readStandardColors } from '../charts/theme-colors.js';
import { canCopyImage, chartSvg, copyPng, standaloneChartSvg, svgBlob, svgToPngBlob, triggerChartDownload } from '../services/chart-export.js';
import { notify } from '../composables/useNotifications.js';
import { figureSaveWords } from '../i18n/figure-save.js';
import { figureEditorWords } from '../i18n/figure-editor.js';
import FigureSaveDialog from './FigureSaveDialog.vue';

const emit = defineEmits(['brush', 'turn']);
const FigureEditor = defineAsyncComponent(() => import('./FigureEditor.vue'));
const props = defineProps({
  spec: { type: Function, required: true },
  // Drag a rectangle over the chart to choose points: emits "brush" with { x: [from, to], y: [from, to] } in data
  // units, or null when the rectangle is cleared (a click without dragging).
  brush: { type: Boolean, default: false },
  // A chart of three dimensions: dragging it, or the arrow keys, emit "turn" with [around, tilt] in degrees.
  turnable: { type: Boolean, default: false },
  // Right-click on a chart element (the one Plot's tip points at, the chart's `value`): contextMenu(value) gives the
  // menu's items [{ id, label, run }], or nothing for an element without one (the browser's menu then shows).
  contextMenu: { type: Function, default: null },
  title: { type: String, required: true },
  summary: { type: String, default: '' },
  height: { type: Number, default: 360 },
  // Class of the drawing box, kept from the chart's earlier markup (e2e and styles use it).
  hostClass: { type: String, default: '' },
  // { columns: [{ key, label, format? }], rows: [...] } for "Show data as a table"; null hides it.
  table: { type: Object, default: null },
  // What a reader needs below the figure besides its title (the marks, the adjustment ...): starts its caption.
  caption: { type: String, default: '' },
  filename: { type: String, default: 'rstats-studio-chart' },
  // The saved and copied image's size: { width, height } in px (missing or null: as shown) and the PNG's `scale`.
  exportSize: { type: Object, default: null },
  locale: { type: String, default: 'en' },
  // The look of an article (charts/paper.js); the chart tool, with settings of its own, does without.
  paper: { type: Boolean, default: true },
});

// In the area of a result's figure: its settings (ResultFigure.vue), and the height for a width (FigureArea.vue).
const look = inject('figureLook', null);
const heightFor = inject('figureHeightFor', null);

const id = useId();
const copy = computed(() => chartMenuMessages[props.locale] || chartMenuMessages.en);
const fill = (text, values) => text.replace(/\{(\w+)\}/g, (_, key) => values[key] ?? '');
const host = ref(null);
const dialogHost = ref(null);
const dialog = ref(null);
const enlarged = ref(false);
const tableOpen = ref(false);
let plotModule = null;
let renderVersion = 0;
let frame = 0;
let lastWidth = 0;
let resizeObserver = null;
let themeObserver = null;

async function loadPlot() {
  plotModule ??= await import('@observablehq/plot');
  return plotModule;
}

// Room kept for a legend on the right of the chart.
const LEGEND_SIDE_WIDTH = 160;

// Plot's options from the spec, with the theme's colours and font. The spec may also give `legendPosition` ('top',
// the default, 'bottom' or 'right'), which is not Plot's: the legend Plot puts above the chart is moved here.
async function plotFor(width, themeColors, height = props.height) {
  const Plot = await loadPlot();
  const colors = lookColors(themeColors, look?.value);
  const { legendPosition = 'top', ...given } = withLook(props.spec(Plot, { width, height, colors, locale: props.locale, look: look?.value }), look?.value);
  const options = props.paper ? paperStyle(Plot, given) : given;
  const chart = Plot.plot({
    height,
    ...options,
    width: legendPosition === 'right' ? Math.max(200, width - LEGEND_SIDE_WIDTH) : width,
    style: { color: colors.text, background: colors.background, fontFamily: CHART_FONT, fontSize: '12px', ...(options.style || {}) },
    color: { range: colors.series, ...(options.color || {}) },
  });
  // Plot draws tooltips (tip) on var(--plot-background), white by default; it sets it on its SVG, so a chart inside
  // a <figure> (with a legend or title) needs it on the SVG too.
  chart.style.setProperty('--plot-background', colors.background);
  chartSvg(chart)?.style.setProperty('--plot-background', colors.background);
  placeLegend(chart, legendPosition);
  return chart;
}

// The legends (Plot's swatches or ramp, before the chart in its <figure>) moved below the chart, or beside it on the
// right (styles below). The position is kept on the figure for the saved image (services/chart-export.js).
function placeLegend(chart, position) {
  if (position === 'top' || chart.matches?.('svg')) return;
  const legends = [...chart.children].filter((element) => /-(swatches|ramp)(\s|$)/.test(element.getAttribute('class') ?? ''));
  const svg = chartSvg(chart);
  if (!legends.length || !svg) return;
  svg.after(...legends);
  chart.dataset.legendPosition = position;
  chart.classList.add('plot-chart-legend-' + position);
}

function label(element) {
  const svg = chartSvg(element);
  svg?.setAttribute('role', 'img');
  svg?.setAttribute('aria-label', props.title);
  if (props.summary) svg?.setAttribute('aria-describedby', id + '-summary');
}

async function drawInto(target, height = props.height) {
  const width = Math.max(280, Math.floor(target.clientWidth || 720));
  const chart = await plotFor(width, readChartColors(target), height);
  label(chart);
  return chart;
}

const SVG_NS = 'http://www.w3.org/2000/svg';
function attachBrush(chart) {
  if (!props.brush) return;
  const svg = chartSvg(chart);
  const xScale = chart.scale?.('x');
  const yScale = chart.scale?.('y');
  if (!svg || typeof xScale?.invert !== 'function' || typeof yScale?.invert !== 'function') return;
  svg.classList.add('plot-chart-brushable');
  let start = null;
  let rect = null;
  const at = (event) => {
    const box = svg.getBoundingClientRect();
    const k = (Number(svg.getAttribute('width')) || box.width) / (box.width || 1);
    return [(event.clientX - box.left) * k, (event.clientY - box.top) * k];
  };
  const draw = (end) => {
    rect.setAttribute('x', Math.min(start[0], end[0]));
    rect.setAttribute('y', Math.min(start[1], end[1]));
    rect.setAttribute('width', Math.abs(end[0] - start[0]));
    rect.setAttribute('height', Math.abs(end[1] - start[1]));
  };
  svg.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;
    start = at(event);
    rect?.remove();
    rect = document.createElementNS(SVG_NS, 'rect');
    rect.setAttribute('class', 'plot-chart-brush');
    svg.append(rect);
    draw(start);
    svg.setPointerCapture?.(event.pointerId);
    event.preventDefault();
  });
  svg.addEventListener('pointermove', (event) => { if (start) draw(at(event)); });
  svg.addEventListener('pointerup', (event) => {
    if (!start) return;
    const end = at(event);
    const from = start;
    start = null;
    if (Math.abs(end[0] - from[0]) < 4 && Math.abs(end[1] - from[1]) < 4) {
      rect?.remove();
      rect = null;
      emit('brush', null);
      return;
    }
    const range = (scale, a, b) => [scale.invert(a), scale.invert(b)].sort((p, q) => p - q);
    emit('brush', { x: range(xScale, from[0], end[0]), y: range(yScale, from[1], end[1]) });
  });
}

async function render() {
  const version = ++renderVersion;
  const target = host.value;
  if (!target) return;
  try {
    const chart = await drawInto(target);
    if (version !== renderVersion || !host.value) return;
    lastWidth = target.clientWidth;
    target.replaceChildren(chart);
    attachBrush(chart);
    target.dataset.rendered = 'true';
    delete target.dataset.renderError;
    if (enlarged.value) await drawEnlarged();
  } catch (error) {
    if (version === renderVersion && host.value) {
      const detail = error?.message || String(error);
      target.dataset.renderError = detail;
      target.textContent = fill(copy.value.renderFailed, { detail });
    }
  }
}

function scheduleRender() {
  cancelAnimationFrame(frame);
  frame = requestAnimationFrame(render);
}

// Saved images use the standard theme (white background), drawn off screen at the shown width (or the one asked for).
const sized = (value, fallback) => (Number(value) > 0 ? Math.round(Math.min(4000, Math.max(200, Number(value)))) : fallback);
async function exportSvg(size = props.exportSize) {
  const width = sized(size?.width, Math.max(heightFor ? 200 : 480, host.value?.clientWidth || 720));
  const chart = await plotFor(width, readStandardColors(), sized(size?.height, heightFor?.(width) ?? props.height));
  label(chart);
  const scales = Object.fromEntries(['x', 'y', 'fx', 'fy'].map((name) => [name, chart.scale?.(name)?.type]));
  const holder = document.createElement('div');
  holder.style.cssText = 'position:fixed;left:-10000px;top:0;width:' + width + 'px';
  holder.setAttribute('data-theme', 'standard');
  document.body.append(holder);
  holder.append(chart);
  return { svg: standaloneChartSvg(chart), done: () => holder.remove(), scales };
}

async function saveSvg() {
  const { svg, done } = await exportSvg();
  try { triggerChartDownload(svgBlob(svg), props.filename + '.svg'); } catch { notify(copy.value.saveFailed, { tone: 'error' }); } finally { done(); }
}
async function savePng() {
  const { svg, done } = await exportSvg();
  try { triggerChartDownload(await svgToPngBlob(svg, { scale: props.exportSize?.scale }), props.filename + '.png'); } catch { notify(copy.value.saveFailed, { tone: 'error' }); } finally { done(); }
}
async function copyImage() {
  const { svg, done } = await exportSvg();
  try { await copyPng(svg, { scale: props.exportSize?.scale }); notify(copy.value.copied, { tone: 'success' }); } catch { notify(copy.value.copyFailed, { tone: 'error' }); } finally { done(); }
}

// The figure at its printed size (FigureSaveDialog.vue).
const printing = ref(false);
const drawForPrint = (width, height) => exportSvg({ width, height });
const startingCaption = computed(() => [/[.。!?]$/.test(props.title) ? props.title : `${props.title}${/^(ja|zh)/.test(props.locale) ? '。' : '.'}`, props.caption].filter(Boolean).join(/^(ja|zh)/.test(props.locale) ? '' : ' '));
function closePrinting() {
  printing.value = false;
  menuButton.value?.focus();
}

// The editor for the last touches (FigureEditor.vue), from the enlarged figure.
const editing = ref(false);
function openEditor() {
  closeEnlarged();
  editing.value = true;
}
function closeEditor() {
  editing.value = false;
  menuButton.value?.focus();
}

// The figure as it is shown, larger by one factor: its ratio, its text and its lines stay as they are to each other.
async function drawEnlarged() {
  const target = dialogHost.value;
  const shown = host.value?.clientWidth;
  if (!target || !shown) return;
  const chart = await drawInto(host.value);
  if (target !== dialogHost.value) return;
  target.style.width = '';
  const room = target.clientWidth;
  target.replaceChildren(chart);
  target.style.width = `${shown}px`;
  const wide = room / shown;
  const high = (window.innerHeight - 180) / chart.getBoundingClientRect().height;
  // A figure taller than the window keeps its size, and the dialog scrolls.
  const factor = Math.max(Math.min(wide, high), Math.min(wide, 1));
  target.style.width = `${shown * factor}px`;
  const svg = chartSvg(chart);
  svg.style.width = `${Number(svg.getAttribute('width')) * factor}px`;
  if (chart !== svg) for (const part of chart.children) if (part !== svg) part.style.zoom = factor;
}
async function openEnlarged() {
  enlarged.value = true;
  await nextTick();
  dialog.value?.showModal();
  await nextTick();
  await drawEnlarged();
  dialog.value?.querySelector('.plot-chart-close')?.focus();
}
function closeEnlarged() {
  dialog.value?.close();
  enlarged.value = false;
  menuButton.value?.focus();
}

// "…" menu: same keyboard pattern as AnalysisPresetButton.vue.
const menuOpen = ref(false);
// Where the menu is rendered: the modal <dialog> the chart is in (a modal makes everything outside it inert and
// draws over it), else the page.
const menuTarget = ref('body');
const menuButton = ref(null);
const menu = ref(null);
let stopAutoUpdate = null;
const menuItems = computed(() => [
  { id: 'svg', label: copy.value.saveSvg, run: saveSvg },
  { id: 'png', label: copy.value.savePng, run: savePng },
  { id: 'print', label: figureSaveWords(props.locale)('menu'), run: () => { printing.value = true; } },
  ...(canCopyImage() ? [{ id: 'copy', label: copy.value.copyPng, run: copyImage }] : []),
  { id: 'enlarge', label: copy.value.enlarge, run: openEnlarged },
  ...(props.table?.rows?.length ? [{ id: 'table', label: tableOpen.value ? copy.value.hideTable : copy.value.showTable, run: () => { tableOpen.value = !tableOpen.value; } }] : []),
]);
function place() {
  if (!menuButton.value || !menu.value) return;
  computePosition(menuButton.value, menu.value, { placement: 'bottom-end', strategy: 'fixed', middleware: [offset(4), flip(), shift({ padding: 8 })] })
    .then(({ x, y }) => Object.assign(menu.value?.style ?? {}, { left: `${x}px`, top: `${y}px` }));
}
const items = (element = menu.value) => [...(element?.querySelectorAll('[role="menuitem"]') ?? [])];
function focusItem(index, element = menu.value) {
  const list = items(element);
  list[(index + list.length) % list.length]?.focus();
}
function onDocumentPointerDown(event) {
  if (!menuButton.value?.contains(event.target) && !menu.value?.contains(event.target)) closeMenu(false);
  if (!contextMenuElement.value?.contains(event.target)) closeContextMenu(false);
}
async function openMenu(focusIndex = 0) {
  menuTarget.value = menuButton.value?.closest('dialog') ?? 'body';
  menuOpen.value = true;
  await nextTick();
  stopAutoUpdate = autoUpdate(menuButton.value, menu.value, place);
  focusItem(focusIndex);
  document.addEventListener('pointerdown', onDocumentPointerDown, true);
}
function closeMenu(returnFocus = true) {
  if (!menuOpen.value) return;
  menuOpen.value = false;
  stopAutoUpdate?.();
  stopAutoUpdate = null;
  if (!contextOpen.value) document.removeEventListener('pointerdown', onDocumentPointerDown, true);
  if (returnFocus) menuButton.value?.focus();
}
function onButtonKeydown(event) {
  if (['ArrowDown', 'Enter', ' '].includes(event.key)) { event.preventDefault(); openMenu(0); }
  else if (event.key === 'ArrowUp') { event.preventDefault(); openMenu(-1); }
}
function onMenuKeydown(event, close = closeMenu) {
  const element = event.currentTarget;
  const index = items(element).indexOf(document.activeElement);
  if (event.key === 'ArrowDown') { event.preventDefault(); focusItem(index + 1, element); }
  else if (event.key === 'ArrowUp') { event.preventDefault(); focusItem(index - 1, element); }
  else if (event.key === 'Home') { event.preventDefault(); focusItem(0, element); }
  else if (event.key === 'End') { event.preventDefault(); focusItem(-1, element); }
  else if (event.key === 'Escape') { event.preventDefault(); close(); }
  else if (event.key === 'Tab') close(false);
}
function choose(item) {
  closeMenu(!['enlarge', 'print'].includes(item.id));
  item.run();
}

// The right-click menu, at the pointer; focus returns to where it was. Plot does not see the right button's
// pointerdown: it would pin the tip, or unpin it and clear the chart's value, before the contextmenu event.
function onHostPointerDown(event) {
  if (props.contextMenu && event.button === 2) event.stopPropagation();
}
// Half a degree per px, from where the pointer was at the last whole degree. The drawing is replaced while it is
// dragged, so the box around it takes the pointer.
let turning = null;
function onTurnStart(event) {
  if (!props.turnable || event.button !== 0) return;
  turning = [event.clientX, event.clientY];
  event.currentTarget.setPointerCapture?.(event.pointerId);
}
function onTurnMove(event) {
  if (!turning) return;
  const step = [event.clientX - turning[0], event.clientY - turning[1]].map((px) => Math.trunc(px / 2));
  if (!step[0] && !step[1]) return;
  turning = turning.map((from, i) => from + step[i] * 2);
  emit('turn', step);
}
function onTurnEnd() { turning = null; }
function onTurnKey(event) {
  const step = props.turnable && { ArrowLeft: [-5, 0], ArrowRight: [5, 0], ArrowUp: [0, -5], ArrowDown: [0, 5] }[event.key];
  if (!step) return;
  event.preventDefault();
  emit('turn', step);
}
const turnHost = computed(() => (props.turnable ? { tabindex: 0, role: 'group', 'aria-label': props.title, class: 'plot-chart-turnable' } : {}));
const contextOpen = ref(false);
const contextItems = ref([]);
const contextMenuElement = ref(null);
let contextReturnFocus = null;
async function onContextMenu(event) {
  const value = host.value?.firstElementChild?.value;
  const list = props.contextMenu && value !== null && value !== undefined ? props.contextMenu(value) : null;
  if (!list?.length) return;
  event.preventDefault();
  closeMenu(false);
  contextReturnFocus = document.activeElement;
  contextItems.value = list;
  menuTarget.value = host.value.closest('dialog') ?? 'body';
  contextOpen.value = true;
  await nextTick();
  const [x, y] = [event.clientX, event.clientY];
  const point = { getBoundingClientRect: () => ({ x, y, left: x, top: y, right: x, bottom: y, width: 0, height: 0 }) };
  const { x: left, y: top } = await computePosition(point, contextMenuElement.value, { placement: 'bottom-start', strategy: 'fixed', middleware: [offset(2), flip(), shift({ padding: 8 })] });
  Object.assign(contextMenuElement.value?.style ?? {}, { left: `${left}px`, top: `${top}px` });
  focusItem(0, contextMenuElement.value);
  document.addEventListener('pointerdown', onDocumentPointerDown, true);
}
function closeContextMenu(returnFocus = true) {
  if (!contextOpen.value) return;
  contextOpen.value = false;
  if (!menuOpen.value) document.removeEventListener('pointerdown', onDocumentPointerDown, true);
  if (returnFocus) contextReturnFocus?.focus?.();
  contextReturnFocus = null;
}
function chooseContext(item) {
  closeContextMenu();
  item.run();
}

const numberFormat = computed(() => new Intl.NumberFormat(props.locale, { maximumFractionDigits: 4 }));
function cell(row, column) {
  const value = row[column.key];
  if (column.format) return column.format(value, row);
  return typeof value === 'number' ? (Number.isFinite(value) ? numberFormat.value.format(value) : '—') : (value ?? '—');
}

onMounted(() => {
  render();
  resizeObserver = new ResizeObserver(() => {
    if (host.value && host.value.clientWidth !== lastWidth) scheduleRender();
  });
  resizeObserver.observe(host.value);
  themeObserver = new MutationObserver(scheduleRender);
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
});
watch(() => [props.spec, props.locale, props.height, look?.value], scheduleRender);
onBeforeUnmount(() => {
  renderVersion += 1;
  cancelAnimationFrame(frame);
  resizeObserver?.disconnect();
  themeObserver?.disconnect();
  stopAutoUpdate?.();
  document.removeEventListener('pointerdown', onDocumentPointerDown, true);
});
</script>

<template>
  <div class="plot-chart">
    <div class="plot-chart-bar">
      <button ref="menuButton" type="button" class="plot-chart-menu-button" aria-haspopup="menu" :aria-expanded="menuOpen ? 'true' : 'false'"
        :aria-label="fill(copy.menu, { title })" :title="copy.menuLabel" @click="menuOpen ? closeMenu() : openMenu(0)" @keydown="onButtonKeydown">…</button>
    </div>
    <p v-if="summary" :id="id + '-summary'" class="sr-only">{{ summary }}</p>
    <div ref="host" class="plot-chart-host" :class="hostClass" @pointerdown.capture="onHostPointerDown" @contextmenu="onContextMenu"
      v-bind="turnHost" @pointerdown="onTurnStart" @pointermove="onTurnMove" @pointerup="onTurnEnd" @pointercancel="onTurnEnd" @keydown="onTurnKey"></div>
    <div v-if="tableOpen && table?.rows?.length" class="plot-chart-table-wrap">
      <table class="plot-chart-table">
        <caption>{{ fill(copy.tableCaption, { title }) }}</caption>
        <thead><tr><th v-for="column in table.columns" :key="column.key" scope="col">{{ column.label }}</th></tr></thead>
        <tbody><tr v-for="(row, index) in table.rows" :key="index"><td v-for="column in table.columns" :key="column.key">{{ cell(row, column) }}</td></tr></tbody>
      </table>
    </div>
    <Teleport :to="menuTarget">
      <div v-show="menuOpen" ref="menu" class="plot-chart-menu" role="menu" :aria-label="copy.menuLabel" @keydown="onMenuKeydown">
        <button v-for="item in menuItems" :key="item.id" type="button" role="menuitem" tabindex="-1" class="plot-chart-menu-item" :data-action="item.id" @click="choose(item)">{{ item.label }}</button>
      </div>
      <div v-if="contextOpen" ref="contextMenuElement" class="plot-chart-menu plot-chart-context-menu" role="menu" :aria-label="copy.contextMenu" @keydown="onMenuKeydown($event, closeContextMenu)">
        <button v-for="item in contextItems" :key="item.id" type="button" role="menuitem" tabindex="-1" class="plot-chart-menu-item" :data-action="item.id" @click="chooseContext(item)">{{ item.label }}</button>
      </div>
    </Teleport>
    <FigureEditor v-if="editing" :draw="exportSvg" :title="title" :filename="filename" :locale="locale" @close="closeEditor" />
    <FigureSaveDialog v-if="printing" :draw="drawForPrint" :caption="startingCaption" :filename="filename" :locale="locale" @close="closePrinting" />
    <dialog ref="dialog" class="plot-chart-dialog" :aria-label="title" @cancel.prevent="closeEnlarged">
      <div v-if="enlarged" class="plot-chart-dialog-body">
        <div class="plot-chart-dialog-heading"><h2>{{ title }}</h2><button type="button" class="plot-chart-edit ui-button ui-button--secondary" @click="openEditor">{{ figureEditorWords(locale)('open') }}</button><button type="button" class="plot-chart-close ui-button ui-button--secondary" @click="closeEnlarged">{{ copy.close }}</button></div>
        <div ref="dialogHost" class="plot-chart-dialog-host" v-bind="turnHost" @pointerdown="onTurnStart" @pointermove="onTurnMove" @pointerup="onTurnEnd" @pointercancel="onTurnEnd" @keydown="onTurnKey"></div>
      </div>
    </dialog>
  </div>
</template>

<style scoped>
.plot-chart { position: relative; }
.plot-chart-bar { position: absolute; top: 0; right: 0; z-index: 2; }
.plot-chart-menu-button {
  min-width: 34px; min-height: 30px; padding: 0 8px; border: 1px solid var(--theme-input-border); border-radius: 6px;
  background: var(--theme-bg-primary); color: var(--theme-text-primary); font-size: 16px; font-weight: 700; line-height: 1; cursor: pointer;
}
.plot-chart-menu-button:hover, .plot-chart-menu-button[aria-expanded="true"] { background: var(--theme-btn-secondary-hover); }
.plot-chart-host { min-height: 120px; }
/* Dragged sideways to turn; a finger moving up or down still scrolls the page. */
.plot-chart-turnable { cursor: grab; touch-action: pan-y; user-select: none; }
.plot-chart-turnable:active { cursor: grabbing; }
.plot-chart-turnable:focus-visible { outline: 3px solid var(--dads-focus); outline-offset: 2px; }
.plot-chart-host :deep(svg) { max-width: 100%; height: auto; }
/* Without the browser's own margin, a chart with a legend is as wide as one without. */
.plot-chart-host :deep(figure) { margin-inline: 0; }
/* A legend on the right: the chart and its legend side by side, titles above both. */
.plot-chart-host :deep(.plot-chart-legend-right), .plot-chart-dialog-host :deep(.plot-chart-legend-right) { display: flex; flex-wrap: wrap; align-items: flex-start; column-gap: 12px; margin-inline: 0; }
.plot-chart-host :deep(.plot-chart-legend-right > :is(h2, h3, figcaption)), .plot-chart-dialog-host :deep(.plot-chart-legend-right > :is(h2, h3, figcaption)) { flex-basis: 100%; }
.plot-chart-host :deep(.plot-chart-legend-right > svg:first-of-type), .plot-chart-dialog-host :deep(.plot-chart-legend-right > svg:first-of-type) { flex: 0 1 auto; min-width: 0; }
.plot-chart-host :deep(.plot-chart-legend-bottom > :is([class$="-swatches"], [class*="-swatches "])) { margin-top: 4px; }
.plot-chart-menu {
  position: fixed; z-index: 80; top: 0; left: 0; min-width: 13rem; padding: 6px; border: 1px solid var(--theme-border-hover);
  border-radius: 8px; background: var(--theme-bg-primary); box-shadow: 0 12px 28px var(--theme-shadow-large);
}
.plot-chart-menu-item {
  display: block; width: 100%; min-height: 36px; padding: 6px 10px; border: 0; border-radius: 5px;
  background: transparent; color: var(--theme-text-primary); font-size: 14px; text-align: left; cursor: pointer;
}
.plot-chart-menu-item:hover, .plot-chart-menu-item:focus { background: var(--theme-btn-secondary-hover); outline: none; }
.plot-chart-menu-item:focus-visible { outline: 2px solid var(--dads-focus); outline-offset: -2px; }
.plot-chart-table-wrap { max-height: 22rem; overflow: auto; margin-top: 8px; border: 1px solid var(--theme-border); border-radius: 6px; }
.plot-chart-table { width: 100%; border-collapse: collapse; font-size: 14px; }
.plot-chart-table caption { padding: 6px 10px; text-align: left; font-weight: 700; }
.plot-chart-table th, .plot-chart-table td { padding: 4px 10px; border-top: 1px solid var(--theme-border); text-align: left; }
.plot-chart-table thead th { position: sticky; top: 0; background: var(--theme-bg-secondary); }
.plot-chart-dialog {
  width: min(1200px, calc(100vw - 2rem)); max-height: calc(100vh - 2rem); padding: 0; border: 1px solid var(--theme-border);
  border-radius: 12px; background: var(--theme-bg-primary); color: var(--theme-text-primary); box-shadow: 0 24px 60px var(--theme-shadow-large);
}
.plot-chart-dialog::backdrop { background: rgb(13 28 47 / 0.45); }
.plot-chart-dialog-body { display: flex; flex-direction: column; gap: 12px; padding: 20px; }
@media (max-width: 600px) { .plot-chart-dialog { width: calc(100vw - 8px); max-width: none; } .plot-chart-dialog-body { padding: 12px 6px; } }
.plot-chart-dialog-heading { display: flex; justify-content: space-between; align-items: center; gap: 12px; }
.plot-chart-dialog-heading h2 { flex: 1; margin: 0; font-size: 20px; }
.plot-chart-dialog-host { width: 100%; max-width: 100%; margin-inline: auto; }
.plot-chart-dialog-host :deep(svg) { max-width: 100%; height: auto; }
</style>
