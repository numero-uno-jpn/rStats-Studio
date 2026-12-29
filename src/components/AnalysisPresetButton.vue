<script setup>
import AppIcon from './AppIcon.vue';
// "Load example" next to the analysis settings heading: a menu of this analysis's examples
// (data/analysis-presets.js). Same menu button pattern as DataMenu.vue. It stands at the right end of its heading on every
// screen; what explains it (the slot) is to its left, so that the button itself is always at the same place.
import { nextTick, onBeforeUnmount, ref } from 'vue';
import { autoUpdate, computePosition, flip, offset, shift, size } from '@floating-ui/dom';

const props = defineProps({
  presets: { type: Array, default: () => [] }, // { preset, label, card } (data/example-cards.js)
  busy: { type: Boolean, default: false },
  label: { type: String, required: true },
  menuLabel: { type: String, required: true },
});
const emit = defineEmits(['choose']);
const open = ref(false);
const button = ref(null);
const menu = ref(null);
let stopAutoUpdate = null;

function place() {
  if (!button.value || !menu.value) return;
  computePosition(button.value, menu.value, { placement: 'bottom-end', strategy: 'fixed', middleware: [offset(4), flip(), shift({ padding: 8 }), size({ padding: 8, apply: ({ availableHeight }) => { if (menu.value) menu.value.style.maxHeight = `min(70vh, ${Math.max(160, availableHeight)}px)`; } })] })
    .then(({ x, y }) => Object.assign(menu.value?.style ?? {}, { left: `${x}px`, top: `${y}px` }));
}
const items = () => [...(menu.value?.querySelectorAll('[role="menuitem"]') ?? [])];
function focusItem(index) {
  const list = items();
  list[(index + list.length) % list.length]?.focus();
}
function onDocumentPointerDown(event) {
  if (!button.value?.contains(event.target) && !menu.value?.contains(event.target)) close(false);
}
async function show(focusIndex = 0) {
  open.value = true;
  await nextTick();
  stopAutoUpdate = autoUpdate(button.value, menu.value, place);
  focusItem(focusIndex);
  document.addEventListener('pointerdown', onDocumentPointerDown, true);
}
function close(returnFocus = true) {
  if (!open.value) return;
  open.value = false;
  stopAutoUpdate?.();
  stopAutoUpdate = null;
  document.removeEventListener('pointerdown', onDocumentPointerDown, true);
  if (returnFocus) button.value?.focus();
}
function onButtonKeydown(event) {
  if (['ArrowDown', 'Enter', ' '].includes(event.key)) { event.preventDefault(); show(0); }
  else if (event.key === 'ArrowUp') { event.preventDefault(); show(-1); }
}
function onMenuKeydown(event) {
  const index = items().indexOf(document.activeElement);
  if (event.key === 'ArrowDown') { event.preventDefault(); focusItem(index + 1); }
  else if (event.key === 'ArrowUp') { event.preventDefault(); focusItem(index - 1); }
  else if (event.key === 'Home') { event.preventDefault(); focusItem(0); }
  else if (event.key === 'End') { event.preventDefault(); focusItem(-1); }
  else if (event.key === 'Escape') { event.preventDefault(); close(); }
  else if (event.key === 'Tab') close(); // from the button on: the browser then moves on to what is next to it
}
function choose(preset) {
  close();
  emit('choose', preset);
}
onBeforeUnmount(() => { stopAutoUpdate?.(); document.removeEventListener('pointerdown', onDocumentPointerDown, true); });
</script>

<template>
  <div v-if="presets.length" class="analysis-preset">
    <slot />
    <button ref="button" type="button" class="analysis-preset-button" aria-haspopup="menu" :aria-expanded="open ? 'true' : 'false'" :disabled="busy"
      @click="open ? close() : show(0)" @keydown="onButtonKeydown">{{ label }} <AppIcon name="open" /></button>
    <Teleport to="body">
      <div v-show="open" ref="menu" class="analysis-preset-list" role="menu" :aria-label="menuLabel" @keydown="onMenuKeydown">
        <button v-for="item in presets" :key="item.preset.id" type="button" role="menuitem" tabindex="-1" class="analysis-preset-item"
          :data-preset="item.preset.id" @click="choose(item.preset)">
          <span class="analysis-preset-title">{{ item.card.title }}</span>
          <span class="analysis-preset-data">{{ item.card.description }}</span>
          <span v-if="item.card.uses" class="analysis-preset-uses">{{ item.card.uses.name }}: {{ item.card.uses.text }}</span>
        </button>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
.analysis-preset { display: flex; flex: none; align-items: center; gap: 4px; margin-left: auto; }
.analysis-preset-button {
  display: inline-flex; align-items: center; gap: 6px; min-height: 34px; padding: 5px 12px;
  border: 1px solid var(--theme-success); border-radius: 6px; background: color-mix(in srgb, var(--theme-success) 9%, var(--theme-bg-primary));
  color: var(--theme-success); font-size: 14px; font-weight: 700; cursor: pointer; white-space: nowrap;
}
.analysis-preset-button:hover, .analysis-preset-button[aria-expanded="true"] { background: var(--theme-success); color: var(--theme-bg-primary); }
.analysis-preset-button:focus-visible { outline: 3px solid var(--dads-focus); outline-offset: 2px; }
.analysis-preset-button:disabled { cursor: progress; opacity: 0.7; }
.analysis-preset-list {
  position: fixed; z-index: 80; top: 0; left: 0; width: min(28rem, calc(100vw - 16px)); max-height: 70vh; overflow-y: auto;
  padding: 6px; border: 1px solid var(--theme-border-hover); border-radius: 8px; background: var(--theme-bg-primary);
  box-shadow: 0 12px 28px var(--theme-shadow-large);
}
.analysis-preset-item {
  display: grid; gap: 4px; width: 100%; min-height: 44px; padding: 12px 14px; border: 1px solid var(--theme-input-border); border-radius: 6px;
  background: transparent; color: var(--theme-text-primary); font-size: 14px; line-height: 1.5; text-align: left; overflow-wrap: anywhere; cursor: pointer;
}
.analysis-preset-item + .analysis-preset-item { margin-top: 6px; }
.analysis-preset-title { font-size: 16px; font-weight: 700; }
.analysis-preset-uses { color: var(--theme-text-secondary); }
.analysis-preset-item:hover, .analysis-preset-item:focus { background: var(--theme-btn-secondary-hover); outline: none; }
.analysis-preset-item:focus-visible { outline: 2px solid var(--dads-focus); outline-offset: -2px; }
</style>
