<script setup>
// A p-value of Table 1 as a button: it opens a small panel beside it with the tests that fit the row (TestChoices).
// The choice takes effect at once and the panel stays open, so that the reason of a discouraged test can be read. Esc, a
// press outside, the close button or Tab past the end closes it; the focus goes back to the p-value.
// Positioned with Floating UI and teleported to <body>, as InfoTip, so that the scrolling panes do not clip it.
import { nextTick, onBeforeUnmount, ref, useId } from 'vue';
import { autoUpdate, computePosition, flip, offset, shift } from '@floating-ui/dom';
import TestChoices from './TestChoices.vue';

defineProps({
  // The p-value and the mark of its test, a superscript or not.
  text: { type: String, required: true },
  mark: { type: String, default: '' },
  raised: { type: Boolean, default: false },
  // The variable's name.
  name: { type: String, required: true },
  context: { type: Object, required: true },
  current: { type: String, default: 'none' },
  label: { type: Function, required: true },
});
const emit = defineEmits(['choose']);
const id = useId();
const open = ref(false);
const button = ref(null);
const panel = ref(null);
let stopAutoUpdate = null;

function place() {
  if (!button.value || !panel.value) return;
  computePosition(button.value, panel.value, { placement: 'right-start', strategy: 'fixed', middleware: [offset(8), flip({ fallbackPlacements: ['left-start', 'bottom', 'top'] }), shift({ padding: 8, crossAxis: true })] })
    .then(({ x, y }) => Object.assign(panel.value?.style ?? {}, { left: `${x}px`, top: `${y}px` }));
}
function onDocumentPointerDown(event) {
  if (!button.value?.contains(event.target) && !panel.value?.contains(event.target)) close(false);
}
async function show() {
  open.value = true;
  await nextTick();
  stopAutoUpdate = autoUpdate(button.value, panel.value, place);
  document.addEventListener('pointerdown', onDocumentPointerDown, true);
  panel.value?.querySelector('input:checked')?.focus({ preventScroll: true });
}
function close(refocus = true) {
  if (!open.value) return;
  open.value = false;
  stopAutoUpdate?.();
  stopAutoUpdate = null;
  document.removeEventListener('pointerdown', onDocumentPointerDown, true);
  if (refocus) button.value?.focus();
}
// The panel is at the end of the page: Tab out of it would leave the table behind.
function onKeydown(event) {
  const onClose = event.target.closest('.test-picker-close');
  if (event.key === 'Escape' || (event.key === 'Tab' && (event.shiftKey ? !onClose : onClose))) {
    event.preventDefault();
    event.stopPropagation();
    close();
  }
}
onBeforeUnmount(() => close(false));
</script>

<template>
  <button ref="button" type="button" class="test-picker-button" :aria-label="`${text} — ${label('tableOneChangeTest', { name })}`" aria-haspopup="dialog" :aria-expanded="open ? 'true' : 'false'" @click="open ? close() : show()">{{ text }}<component :is="raised ? 'sup' : 'span'" v-if="mark">{{ mark }}</component></button>
  <Teleport to="body">
    <div v-if="open" ref="panel" class="test-picker-panel" role="dialog" :aria-labelledby="id" @keydown="onKeydown">
      <div class="test-picker-head">
        <h3 :id="id">{{ label('tableOneChangeTest', { name }) }}</h3>
      </div>
      <TestChoices :name="id + '-test'" :context="context" :current="current" :label="label" @choose="emit('choose', $event)" />
      <button type="button" class="test-picker-close ui-button ui-button--secondary" @click="close()">{{ label('tableOneTestClose') }}</button>
    </div>
  </Teleport>
</template>

<style scoped>
/* The number itself, with a dotted line that says it can be pressed. */
.test-picker-button {
  min-width: 44px; margin: -8px -4px; padding: 8px 4px; border: 0; border-radius: 6px; background: transparent; color: inherit;
  font: inherit; text-align: right; cursor: pointer;
  text-decoration: underline dotted; text-underline-offset: 4px; text-decoration-color: var(--theme-border-hover);
}
.test-picker-button:hover, .test-picker-button[aria-expanded="true"] { color: var(--theme-brand-primary); background: var(--theme-btn-secondary-bg); text-decoration-color: currentColor; }
.test-picker-button:focus-visible { outline: 3px solid var(--dads-focus); outline-offset: 1px; }
.test-picker-panel {
  position: fixed; top: 0; left: 0; z-index: 300; display: grid; gap: 8px; width: min(24rem, calc(100vw - 16px)); max-height: calc(100vh - 16px); overflow: auto;
  padding: 14px 16px; border: 1px solid var(--theme-border-hover); border-radius: 10px;
  background: var(--theme-bg-primary); color: var(--theme-text-primary); box-shadow: 0 8px 24px var(--theme-shadow-large); font-size: 15px;
}
.test-picker-head h3 { margin: 0; font-size: 15px; font-weight: 700; overflow-wrap: anywhere; }
.test-picker-close { justify-self: end; }
</style>
