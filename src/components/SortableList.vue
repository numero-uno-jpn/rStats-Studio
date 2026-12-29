<script setup>
// A list whose items are reordered by dragging a handle (mouse, pen or finger: Pointer Events) or from the keyboard
// (the handle focused: Alt+↑/↓, or Alt+←/→ in a row; Alt+Home/End), with the move announced to screen readers.
// Near an edge of the visible part, a drag scrolls the pane (or the page) the list is in.
// The list only says where an item goes (`move(from, to)`); the page that owns the items moves them, in its own way
// (settings, an undoable change, a Notebook order with its undo step). The arithmetic is in services/sortable.js.
//
// Each item gets a grip (⋮⋮) before the slot's content; with `customHandle` the slot draws its own handle and binds
// the `handleProps` it receives (a colour swatch, the Notebook's handle).
// `numbered`: the place of each item, left of the grip. It belongs to the place, not to the item, so it stays while the
// item is dragged ("1. High" read as a name that moves with its number; the user, 2026-12-27).
import { computed, nextTick, onBeforeUnmount, ref, useId } from 'vue';
import AppIcon from './AppIcon.vue';
import { dropIndexFor, dropMarker, edgeScrollSpeed, keyMove, shiftRects } from '../services/sortable.js';
import { sortableLabel } from '../i18n/sortable.js';

const props = defineProps({
  items: { type: Array, required: true },
  itemKey: { type: Function, default: (item, index) => (typeof item === 'object' ? (item.id ?? index) : item) },
  // The item's name for the handle and the announcement.
  itemLabel: { type: Function, default: (item) => String(item) },
  orientation: { type: String, default: 'vertical' },
  label: { type: String, default: '' },
  locale: { type: String, default: 'en' },
  customHandle: { type: Boolean, default: false },
  numbered: { type: Boolean, default: false },
  listClass: { type: [String, Array, Object], default: '' },
  itemClass: { type: [String, Array, Object, Function], default: '' },
});
const emit = defineEmits(['move']);
const L = computed(() => sortableLabel(props.locale));
const hintId = 'sortable-hint-' + useId();
const list = ref(null);
const announcement = ref('');

// The drag: the item, where the pointer started, the items' boxes at the start, and where it would land.
const drag = ref(null);
const DRAG_THRESHOLD = 4;
let cleanup = null;

function itemElements() {
  return [...(list.value?.children ?? [])].filter((element) => element.matches('[data-sortable-index]'));
}
// What can scroll the list along its direction: the list itself or a box around it, up to the dialog it is in,
// else the page.
function scrollers() {
  const horizontal = props.orientation === 'horizontal';
  const found = [];
  for (let element = list.value; element && element !== document.body && element !== document.documentElement; element = element.parentElement) {
    const style = getComputedStyle(element);
    const overflow = horizontal ? style.overflowX : style.overflowY;
    const room = horizontal ? element.scrollWidth - element.clientWidth : element.scrollHeight - element.clientHeight;
    if (/auto|scroll/.test(overflow) && room > 0) found.push(element);
    if (style.position === 'fixed' || element.tagName === 'DIALOG') return found;
  }
  return [...found, document.scrollingElement];
}
// How far the items have moved since the drag started (any scrolling), from an item that is not dragged.
function scrolledBy() {
  const reference = drag.value.from === 0 ? 1 : 0;
  const now = itemElements()[reference]?.getBoundingClientRect();
  const before = drag.value.rects[reference];
  return now ? { x: now.left - before.left, y: now.top - before.top } : { x: 0, y: 0 };
}
function follow() {
  const { pointer, x, y, from } = drag.value;
  const horizontal = props.orientation === 'horizontal';
  const offset = scrolledBy();
  drag.value.dx = horizontal ? pointer.x - x - offset.x : 0;
  drag.value.dy = horizontal ? 0 : pointer.y - y - offset.y;
  drag.value.to = dropIndexFor(shiftRects(drag.value.rects, offset), pointer, props.orientation, from);
}
let frame = 0;
let frameTime = 0;
function scrollStep(time) {
  frame = 0;
  if (!drag.value?.active) return;
  const seconds = Math.min(0.05, (time - frameTime) / 1000);
  frameTime = time;
  const horizontal = props.orientation === 'horizontal';
  const [startSide, endSide, key] = horizontal ? ['left', 'right', 'scrollLeft'] : ['top', 'bottom', 'scrollTop'];
  const boxes = shiftRects(drag.value.rects, scrolledBy());
  const listStart = Math.min(...boxes.map((box) => box[startSide]));
  const listEnd = Math.max(...boxes.map((box) => box[endSide]));
  for (const element of drag.value.scrollers) {
    const page = element === document.scrollingElement;
    const box = page ? null : element.getBoundingClientRect();
    const start = Math.max(0, box?.[startSide] ?? 0);
    const end = Math.min(horizontal ? window.innerWidth : window.innerHeight, box?.[endSide] ?? Infinity);
    const speed = edgeScrollSpeed(horizontal ? drag.value.pointer.x : drag.value.pointer.y, start, end);
    // Only as far as the list goes: the dragged item itself must not stretch the scrolling.
    const rest = speed < 0 ? Math.min(0, listStart - start) : Math.max(0, listEnd - end);
    if (!speed || !rest) continue;
    const before = element[key];
    const step = Math.sign(speed) * Math.min(Math.abs(rest), Math.max(1, Math.abs(speed) * seconds));
    element.scrollTo({ [horizontal ? 'left' : 'top']: before + step, behavior: 'instant' });
    if (element[key] !== before) { follow(); break; }
  }
  frame = requestAnimationFrame(scrollStep);
}
function start(event, index) {
  if (event.button !== 0 || props.items.length < 2) return;
  const handle = event.currentTarget;
  drag.value = { from: index, to: index, x: event.clientX, y: event.clientY, dx: 0, dy: 0, active: false, rects: null, scrollers: [], pointer: { x: event.clientX, y: event.clientY }, pointerId: event.pointerId };
  handle.setPointerCapture?.(event.pointerId);
  const onMove = (moveEvent) => {
    if (!drag.value || moveEvent.pointerId !== drag.value.pointerId) return;
    const dx = moveEvent.clientX - drag.value.x;
    const dy = moveEvent.clientY - drag.value.y;
    if (!drag.value.active) {
      if (Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
      drag.value.active = true;
      drag.value.rects = itemElements().map((element) => element.getBoundingClientRect());
      drag.value.scrollers = scrollers();
      frameTime = performance.now();
      frame = requestAnimationFrame(scrollStep);
    }
    moveEvent.preventDefault();
    drag.value.pointer = { x: moveEvent.clientX, y: moveEvent.clientY };
    follow();
  };
  const onUp = (upEvent) => {
    if (!drag.value || upEvent.pointerId !== drag.value.pointerId) return;
    const { from, to, active } = drag.value;
    finish();
    if (active && to !== from) commit(from, to, false);
  };
  const onKey = (keyEvent) => { if (keyEvent.key === 'Escape') { keyEvent.preventDefault(); finish(); } };
  handle.addEventListener('pointermove', onMove);
  handle.addEventListener('pointerup', onUp);
  handle.addEventListener('pointercancel', finish);
  window.addEventListener('keydown', onKey, true);
  cleanup = () => {
    handle.removeEventListener('pointermove', onMove);
    handle.removeEventListener('pointerup', onUp);
    handle.removeEventListener('pointercancel', finish);
    window.removeEventListener('keydown', onKey, true);
  };
}
function finish() {
  cancelAnimationFrame(frame);
  frame = 0;
  cleanup?.();
  cleanup = null;
  drag.value = null;
}
onBeforeUnmount(finish);

function commit(from, to, refocus) {
  const name = props.itemLabel(props.items[from], from);
  emit('move', from, to);
  announcement.value = L.value('moved', { name, position: to + 1, total: props.items.length });
  if (refocus) void nextTick(() => itemElements()[to]?.querySelector('[data-sortable-handle]')?.focus());
}
function onKeydown(event, index) {
  const to = keyMove(event, props.orientation, index, props.items.length);
  if (to === null) return;
  event.preventDefault();
  commit(index, to, true);
}

const marker = computed(() => (drag.value?.active ? dropMarker(drag.value.from, drag.value.to, props.items.length) : null));
function handleProps(item, index) {
  return {
    'data-sortable-handle': index,
    'aria-label': L.value('handle', { name: props.itemLabel(item, index) }),
    'aria-describedby': hintId,
    onPointerdown: (event) => start(event, index),
    onKeydown: (event) => onKeydown(event, index),
  };
}
function itemClasses(item, index) {
  const own = typeof props.itemClass === 'function' ? props.itemClass(item, index) : props.itemClass;
  return [own, {
    'is-dragging': drag.value?.active && drag.value.from === index,
    'is-drop-before': marker.value?.index === index && marker.value.side === 'before',
    'is-drop-after': marker.value?.index === index && marker.value.side === 'after',
  }];
}
const itemStyle = (index) => (drag.value?.active && drag.value.from === index ? { transform: `translate(${drag.value.dx}px, ${drag.value.dy}px)` } : null);
</script>

<template>
  <ol ref="list" class="sortable-list" :class="['sortable-list--' + orientation, listClass, { 'is-sorting': drag?.active }]" :aria-label="label || undefined">
    <li v-for="(item, index) in items" :key="itemKey(item, index)" :class="numbered ? 'sortable-row' : ['sortable-item', itemClasses(item, index)]" :style="numbered ? null : itemStyle(index)" :data-sortable-index="index">
      <template v-if="numbered">
        <span class="sortable-number">{{ index + 1 }}</span>
        <div class="sortable-item" :class="itemClasses(item, index)" :style="itemStyle(index)">
          <button type="button" class="sortable-handle" v-bind="handleProps(item, index)"><AppIcon name="drag" /></button>
          <slot :item="item" :index="index" />
        </div>
      </template>
      <template v-else>
        <button v-if="!customHandle" type="button" class="sortable-handle" v-bind="handleProps(item, index)"><AppIcon name="drag" /></button>
        <slot :item="item" :index="index" :handle-props="handleProps(item, index)" />
      </template>
    </li>
  </ol>
  <p :id="hintId" class="sr-only">{{ L(orientation === 'horizontal' ? 'hintHorizontal' : 'hint') }}</p>
  <p class="sr-only" aria-live="polite">{{ announcement }}</p>
</template>

<style scoped>
.sortable-list { display: grid; gap: 4px; margin: 0; padding: 0; list-style: none; }
.sortable-list--horizontal { display: flex; flex-wrap: wrap; }
.sortable-item { position: relative; display: flex; align-items: center; gap: 4px; min-width: 0; }
.sortable-row { display: flex; align-items: center; gap: 4px; min-width: 0; }
.sortable-row > .sortable-item { flex: 1; }
.sortable-number { flex: none; min-width: 1.5em; color: var(--theme-text-secondary); font-size: 14px; font-variant-numeric: tabular-nums; text-align: right; user-select: none; }
:is(.sortable-list--vertical, .sortable-row) > .sortable-item > :slotted(:not(.sortable-handle)) { flex: 1; min-width: 0; }
.sortable-handle, :slotted([data-sortable-handle]) { touch-action: none; cursor: grab; }
.sortable-handle {
  display: inline-flex; align-items: center; justify-content: center; flex: 0 0 auto; width: 28px; min-height: 32px; padding: 0;
  border: 0; border-radius: 6px; background: transparent; color: var(--theme-text-secondary);
}
.sortable-handle:hover { background: var(--theme-btn-secondary-bg); color: var(--theme-text-primary); }
.sortable-handle:focus-visible, :slotted([data-sortable-handle]:focus-visible) { outline: 3px solid var(--dads-focus); outline-offset: 2px; }
.is-sorting, .is-sorting :slotted([data-sortable-handle]), .is-sorting .sortable-handle { cursor: grabbing; }
.sortable-item.is-dragging { z-index: 5; opacity: 0.85; box-shadow: 0 8px 18px var(--theme-shadow-large, rgb(0 0 0 / 0.2)); border-radius: 6px; background: var(--theme-bg-primary); }
/* The drop line: before or after the item the dragged one will sit next to. */
.sortable-item.is-drop-before::before, .sortable-item.is-drop-after::after {
  content: ''; position: absolute; z-index: 4; background: var(--theme-brand-primary); border-radius: 2px; pointer-events: none;
}
:is(.sortable-list--vertical, .sortable-row) > .is-drop-before::before { left: 0; right: 0; top: -3px; height: 3px; }
:is(.sortable-list--vertical, .sortable-row) > .is-drop-after::after { left: 0; right: 0; bottom: -3px; height: 3px; }
.sortable-list--horizontal > .is-drop-before::before { top: 0; bottom: 0; left: -3px; width: 3px; }
.sortable-list--horizontal > .is-drop-after::after { top: 0; bottom: 0; right: -3px; width: 3px; }
</style>
