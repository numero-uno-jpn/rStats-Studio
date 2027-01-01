<script>
// The tip that is open, among all of them: its `close`. Opening another closes it, even one kept open by a click.
let closeOther = null;
</script>

<script setup>
// A toggletip: an (i) button that opens a short explanation, for help that must also be readable on
// touch screens (a title tooltip is not). Opens and closes on click or tap; closes on Esc or a press
// outside. The text is put in a status region when it opens, so screen readers announce it.
// Positioned with Floating UI (@floating-ui/dom); the panel is teleported to <body> so that
// scrolling panes do not clip it, or into the modal dialog the button is in, which covers the page.
import { computed, nextTick, onBeforeUnmount, ref, useId } from 'vue';
import { autoUpdate, computePosition, flip, offset, shift, size } from '@floating-ui/dom';
import AppIcon from './AppIcon.vue';
import { layerOf } from '../services/dialog-layer.js';

const props = defineProps({
  // Accessible name of the button, e.g. "About: Row filter".
  label: { type: String, required: true },
  text: { type: String, default: '' },
  placement: { type: String, default: 'bottom' },
  // Also opens while a mouse rests on the button (and stays open while it is on the panel); a click keeps it open.
  hover: { type: Boolean, default: false },
});
const id = useId();
const open = ref(false);
const button = ref(null);
const panel = ref(null);
const layer = ref('body');
const shown = computed(() => (open.value ? props.text : ''));
let stopAutoUpdate = null;

function place() {
  if (!button.value || !panel.value) return;
  computePosition(button.value, panel.value, { placement: props.placement, strategy: 'fixed', middleware: [
    offset(6), flip({ padding: 8 }), shift({ padding: 8 }),
    // Never higher than the room there is: the rest is scrolled to.
    size({ padding: 8, apply: ({ availableHeight, elements }) => { elements.floating.style.maxHeight = `min(70vh, 32rem, ${Math.max(96, availableHeight)}px)`; } }),
  ] })
    .then(({ x, y }) => Object.assign(panel.value?.style ?? {}, { left: `${x}px`, top: `${y}px` }));
}
function onDocumentPointerDown(event) {
  if (!button.value?.contains(event.target) && !panel.value?.contains(event.target)) close();
}
function onDocumentKeydown(event) {
  if (event.key !== 'Escape') return;
  event.preventDefault(); // only the tip closes, not what is behind it
  close();
  button.value?.focus();
}
async function show() {
  closeOther?.();
  closeOther = close;
  layer.value = layerOf(button.value);
  open.value = true;
  await nextTick();
  if (!open.value) return; // closed again at once
  stopAutoUpdate = autoUpdate(button.value, panel.value, place);
  document.addEventListener('pointerdown', onDocumentPointerDown, true);
  document.addEventListener('keydown', onDocumentKeydown);
}
function close() {
  if (!open.value) return;
  open.value = false;
  if (closeOther === close) closeOther = null;
  stopAutoUpdate?.();
  stopAutoUpdate = null;
  document.removeEventListener('pointerdown', onDocumentPointerDown, true);
  document.removeEventListener('keydown', onDocumentKeydown);
}
let kept = false;
let timer = 0;
const toggle = () => { clearTimeout(timer); if (open.value && kept) { kept = false; close(); } else { kept = true; if (!open.value) show(); } };
function onPointer(event, entering) {
  if (!props.hover || event.pointerType !== 'mouse') return;
  clearTimeout(timer);
  timer = setTimeout(() => { if (entering) { if (!open.value) { kept = false; show(); } } else if (!kept) close(); }, entering ? 250 : 200);
}
onBeforeUnmount(() => { clearTimeout(timer); close(); });
</script>

<template>
  <span class="info-tip inline-flex align-middle">
    <button ref="button" type="button" class="info-tip-button" :aria-label="label" :aria-expanded="open ? 'true' : 'false'" :aria-controls="id" @click="toggle" @pointerenter="onPointer($event, true)" @pointerleave="onPointer($event, false)">
      <slot name="trigger"><AppIcon name="info" class="info-tip-icon" /></slot>
    </button>
    <Teleport :to="layer">
      <div :id="id" ref="panel" class="info-tip-panel" :class="{ 'is-open': open }" role="status" @pointerenter="onPointer($event, true)" @pointerleave="onPointer($event, false)"><slot v-if="open">{{ shown }}</slot></div>
    </Teleport>
  </span>
</template>

<style scoped>
/* The Font Awesome "circle-info" icon (Free, CC BY 4.0: credited in the About section), 16px in a 24px target. */
.info-tip-button {
  display: inline-grid; place-items: center; width: 24px; height: 24px; padding: 0;
  border: 0; border-radius: 50%; background: transparent;
  color: var(--theme-info-icon); font-size: 16px; line-height: 1; cursor: pointer;
}
.info-tip-icon { width: 16px; height: 16px; }
.info-tip-button:hover, .info-tip-button:focus-visible, .info-tip-button[aria-expanded="true"] { background: var(--theme-btn-secondary-hover); color: var(--theme-text-secondary); }
.info-tip-button:focus-visible { outline: 3px solid var(--dads-focus); outline-offset: 2px; }
.info-tip-panel {
  position: fixed; top: 0; left: 0; z-index: 300; display: none; max-width: min(22rem, calc(100vw - 16px));
  padding: 10px 12px; border: 1px solid var(--theme-border-hover); border-radius: 8px;
  background: var(--theme-bg-primary); color: var(--theme-text-primary); box-shadow: 0 8px 24px var(--theme-shadow-large);
  font-family: var(--font-sans, inherit); font-size: 14px; line-height: 1.6; white-space: pre-line;
  max-height: min(70vh, 32rem); overflow-y: auto;
}
.info-tip-panel.is-open { display: block; }
</style>
