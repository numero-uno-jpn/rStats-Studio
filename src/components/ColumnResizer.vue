<script setup>
// The right edge of a table's column heading, to be dragged with the mouse, a pen or a finger (Pointer Events) or moved
// with ←/→; a double click asks for the width of the content. It goes into a <th> with `position: relative` and only
// tells the wanted width: `resize(width)` while moving, `commit` at the end, `fit` on a double click.
import { ref } from 'vue';

const props = defineProps({
  label: { type: String, required: true },
  min: { type: Number, default: 48 },
});
const emit = defineEmits(['resize', 'commit', 'fit']);
const STEP = 10;
const handle = ref(null);
const dragging = ref(false);
let startX = 0;
let startWidth = 0;
let moved = false;
const widthNow = () => handle.value.parentElement.getBoundingClientRect().width;

function onPointerdown(event) {
  if (event.button !== 0) return;
  event.preventDefault();
  handle.value.focus({ preventScroll: true });
  handle.value.setPointerCapture(event.pointerId);
  [startX, startWidth, moved, dragging.value] = [event.clientX, widthNow(), false, true];
}
function onPointermove(event) {
  if (!dragging.value) return;
  const by = event.clientX - startX;
  // A double click must not count as a drag of nothing.
  if (!moved && Math.abs(by) < 3) return;
  moved = true;
  emit('resize', Math.max(props.min, Math.round(startWidth + by)));
}
function onPointerend() {
  if (!dragging.value) return;
  dragging.value = false;
  if (moved) emit('commit');
}
function onKeydown(event) {
  const by = { ArrowLeft: -STEP, ArrowRight: STEP }[event.key];
  if (!by) return;
  event.preventDefault();
  emit('resize', Math.max(props.min, Math.round(widthNow() + by)));
  emit('commit');
}
</script>

<template>
  <span ref="handle" class="column-resizer" :class="{ 'is-dragging': dragging }" role="separator" tabindex="0" aria-orientation="vertical" :aria-label="label" :title="label"
    @pointerdown="onPointerdown" @pointermove="onPointermove" @pointerup="onPointerend" @pointercancel="onPointerend" @dblclick="emit('fit')" @keydown="onKeydown"></span>
</template>

<style scoped>
.column-resizer { position: absolute; top: 0; right: 0; bottom: 0; width: 12px; cursor: col-resize; touch-action: none; user-select: none; }
.column-resizer::after { content: ''; position: absolute; top: 20%; right: 0; bottom: 20%; width: 1px; background: var(--theme-border-hover); }
.column-resizer:hover::after, .column-resizer.is-dragging::after, .column-resizer:focus-visible::after { top: 0; bottom: 0; width: 3px; background: var(--theme-brand-primary); }
.column-resizer:focus { outline: none; }
.column-resizer:focus-visible { outline: 2px solid var(--dads-focus); outline-offset: -2px; }
</style>
