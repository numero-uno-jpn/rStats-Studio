<script setup>
// A figure of a result, or a group of them, with its settings on the right (docs/UI_SPECIFICATION.ja.md §64). The figure
// keeps the ratio of its kind; a handle at its lower right corner changes its size. The settings are no taller than the
// figure and scroll by themselves; where there is little room they stand below it.
import { computed, nextTick, onBeforeUnmount, onMounted, provide, ref, useSlots } from 'vue';
import AppIcon from './AppIcon.vue';
import { figureWords } from '../i18n/figure-words.js';
import { FIGURE_GAP, MIN_FIGURE_WIDTH, figureHeight, figuresPerRow, figureWidth } from '../charts/figure-shape.js';

const props = defineProps({
  shape: { type: Object, required: true }, // charts/figure-shape.js
  rowsHeight: { type: Number, default: 340 },
  extra: { type: [Number, Function], default: 0 }, // charts/figure-shape.js
  group: { type: Boolean, default: false }, // several figures share the area, its settings and its handle
  count: { type: Number, default: 1 },
  width: { type: Number, default: null }, // the one chosen by the user
  locale: { type: String, default: 'en' },
});
const emit = defineEmits(['resize']);
const slots = useSlots();
const W = computed(() => figureWords(props.locale));

const root = ref(null);
const dragged = ref(null);
const open = ref(false);
// The settings beside the figure, close to it, from this width of the area on (as the container query below).
const SIDE_BY_SIDE = 640;
const SETTINGS_WIDTH = 240 + FIGURE_GAP;
const room = ref(0); // nothing is drawn before it is known
const available = computed(() => (open.value && slots.settings && room.value >= SIDE_BY_SIDE ? room.value - SETTINGS_WIDTH : room.value));
const shownWidth = computed(() => figureWidth(dragged.value ?? props.width, props.shape, available.value));
const perRow = computed(() => figuresPerRow(shownWidth.value, available.value, props.count));
const boxWidth = computed(() => perRow.value * shownWidth.value + (perRow.value - 1) * FIGURE_GAP);
const heightFor = (width) => figureHeight(width, props.shape, props);
provide('figureHeightFor', heightFor);
const height = computed(() => heightFor(shownWidth.value));

let observer = null;
function measure() { if (root.value?.clientWidth) room.value = root.value.clientWidth; }
onMounted(async () => {
  // The settings of the first figure of a result are open; a report has the figures only.
  const result = root.value.closest('.report-figure-capture') ? null : root.value.closest('.results-card') ?? document;
  open.value = result?.querySelector('.figure-area') === root.value;
  await nextTick();
  if (!root.value) return;
  measure();
  observer = new ResizeObserver(measure);
  observer.observe(root.value);
});
onBeforeUnmount(() => observer?.disconnect());

let from = null;
function onDown(event) {
  if (event.button !== 0) return;
  from = { x: event.clientX, width: shownWidth.value, perRow: perRow.value };
  event.currentTarget.setPointerCapture?.(event.pointerId);
}
function onMove(event) {
  if (from) dragged.value = Math.max(MIN_FIGURE_WIDTH, from.width + (event.clientX - from.x) / from.perRow);
}
function settle(width) {
  emit('resize', width);
  dragged.value = null;
}
function onUp() {
  if (from && dragged.value !== null) settle(shownWidth.value);
  from = null;
}
function onCancel() { from = null; dragged.value = null; }
function onKey(event) {
  const step = { ArrowRight: 20, ArrowUp: 20, ArrowLeft: -20, ArrowDown: -20 }[event.key];
  if (!step && event.key !== 'Home') return;
  event.preventDefault();
  settle(step ? figureWidth(shownWidth.value + step, props.shape, available.value) : null);
}
</script>

<template>
  <div ref="root" class="figure-area">
    <div class="figure-area-grid" :class="{ 'has-settings': open && slots.settings }">
      <div class="figure-area-column">
        <div v-if="available" class="figure-area-box" :class="{ 'is-group': group }" :style="{ width: boxWidth + 'px', '--figure-width': shownWidth + 'px' }">
          <button v-if="slots.settings" type="button" class="figure-area-toggle" :aria-expanded="open ? 'true' : 'false'" @click="open = !open"><AppIcon name="settings" role="presentation" /> {{ W('settings') }}</button>
          <slot :height="height"></slot>
          <span class="figure-area-handle" role="slider" tabindex="0" :aria-label="W('resize')" :title="W('resizeHint')" aria-orientation="horizontal" :aria-valuemin="Math.min(MIN_FIGURE_WIDTH, available)" :aria-valuemax="available" :aria-valuenow="shownWidth" :aria-valuetext="`${shownWidth} × ${height} px`"
            @pointerdown.prevent="onDown($event); $event.currentTarget.focus()" @pointermove="onMove" @pointerup="onUp" @pointercancel="onCancel" @dblclick="settle(null)" @keydown="onKey"><svg viewBox="0 0 14 14" aria-hidden="true" focusable="false"><path d="M2 13 13 2M8 13 13 8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" fill="none" /></svg></span>
        </div>
      </div>
      <div v-if="open && slots.settings" class="figure-area-settings"><div class="figure-area-rail"><div class="figure-area-scroll"><slot name="settings"></slot></div></div></div>
    </div>
  </div>
</template>

<style scoped>
.figure-area { container-type: inline-size; margin: 8px 0; }
.figure-area-grid { display: grid; grid-template-columns: minmax(0, 1fr); gap: 16px; }
.figure-area-grid.has-settings { grid-template-columns: auto 240px; justify-content: start; }
.figure-area-column { min-width: 0; }
.figure-area-box { position: relative; max-width: 100%; padding-bottom: 20px; }
/* The figure alone gives the height. */
.figure-area-box :deep(.plot-chart-host) { min-height: 0; }
/* The buttons have a line of their own: they cover nothing of the figure. */
.figure-area-box :deep(.plot-chart-bar) { position: static; display: flex; justify-content: flex-end; margin-bottom: 4px; }
.figure-area-toggle { position: absolute; top: 0; right: 42px; z-index: 2; display: inline-flex; align-items: center; gap: 6px; min-height: 30px; padding: 0 10px; border: 1px solid var(--theme-input-border); border-radius: 6px; background: var(--theme-bg-primary); color: var(--theme-text-primary); font: inherit; font-size: 14px; cursor: pointer; }
.figure-area-toggle:hover, .figure-area-toggle[aria-expanded="true"] { background: var(--theme-btn-secondary-hover); }
.figure-area-toggle:focus-visible, .figure-area-handle:focus-visible { outline: 3px solid var(--dads-focus); outline-offset: 2px; }
.is-group { padding-top: 38px; }
.is-group :deep(.figure-group) { display: flex; flex-wrap: wrap; gap: 16px; }
.is-group :deep(.figure-group > *) { width: var(--figure-width); min-width: 0; margin: 0; }
.is-group .figure-area-toggle { right: 0; }
/* The menu of each figure stands beside its name. */
.is-group :deep(.figure-group > * > :first-child) { display: block; box-sizing: border-box; min-height: 34px; margin: 0; padding: 6px 42px 0 0; font-size: 14px; }
.is-group :deep(.figure-group .plot-chart-bar) { position: absolute; top: -34px; margin: 0; }
/* The handle: the two slanting strokes of a textarea's, on a target large enough for a finger. */
.figure-area-handle { position: absolute; right: 0; bottom: 0; width: 24px; height: 24px; border-radius: 4px; color: var(--theme-text-secondary); cursor: nwse-resize; touch-action: none; }
.figure-area-handle:hover { color: var(--theme-text-primary); }
.figure-area-handle svg { position: absolute; right: 2px; bottom: 2px; width: 14px; height: 14px; }
/* No taller than the figure whatever they hold (the rail is taken out of the height of the row), nor than the window:
   beside a long forest plot they stay in view. */
.figure-area-settings { position: relative; min-height: 320px; }
.figure-area-rail { position: absolute; inset: 0; border-left: 1px solid var(--theme-border); }
.figure-area-scroll { position: sticky; top: calc(var(--centre-nav-height, 60px) + 8px); box-sizing: border-box; max-height: min(100%, 70vh); overflow-y: auto; overscroll-behavior: contain; padding: 0 8px 0 12px; scrollbar-gutter: stable; }
/* What a figure adds above the common settings looks like them. */
.figure-area-scroll :deep(.figure-setting) { display: grid; gap: 4px; color: var(--theme-text-secondary); font-size: 14px; }
.figure-area-scroll :deep(.figure-setting select) { width: 100%; min-width: 0; min-height: 36px; padding: 6px 8px; border: 1px solid var(--theme-input-border); border-radius: 6px; background: var(--theme-bg-primary); color: var(--theme-text-primary); font: inherit; }
.figure-area-scroll :deep(.figure-setting.is-check) { display: flex; align-items: center; gap: 8px; color: var(--theme-text-primary); }
@container (max-width: 639px) {
  .figure-area-grid.has-settings { grid-template-columns: minmax(0, 1fr); justify-content: stretch; }
  .figure-area-settings { min-height: 0; }
  .figure-area-rail { position: static; border: 0; }
  .figure-area-scroll { position: static; max-height: 320px; padding: 8px; border: 1px solid var(--theme-border); border-radius: 8px; }
}
@media print { .figure-area-settings, .figure-area-toggle, .figure-area-handle { display: none; } .figure-area-grid.has-settings { grid-template-columns: minmax(0, 1fr); } }
</style>
