<script setup>
// "Copy / save" of a table: an icon button, whose name is its tooltip, and one menu with a row per format and two actions in each, copy and save as a file. Menu button
// pattern as the "Data" menu (DataMenu.vue): Enter/Space/↓ opens, ↑/↓ move between the formats, ←/→ between copy and
// save, Home/End jump, Esc closes and returns to the button, Tab closes. It only says what was chosen.
import { computed, nextTick, onBeforeUnmount, ref } from 'vue';
import { autoUpdate, computePosition, flip, offset, shift } from '@floating-ui/dom';
import AppIcon from './AppIcon.vue';
import { canCopyImage } from '../services/chart-export.js';

const props = defineProps({ label: { type: Function, required: true } });
const emit = defineEmits(['copy', 'save']);
const open = ref(false);
const button = ref(null);
const menu = ref(null);
const formats = computed(() => [
  { id: 'tsv', name: props.label('tableOneFormatTsv') },
  { id: 'csv', name: 'CSV' },
  { id: 'markdown', name: 'Markdown' },
  { id: 'html', name: props.label('tableOneFormatHtml') },
  { id: 'png', name: props.label('tableOneFormatPng'), copyDisabled: !canCopyImage() },
  { id: 'svg', name: props.label('tableOneFormatSvg') },
]);

let stopAutoUpdate = null;
function place() {
  if (!button.value || !menu.value) return;
  computePosition(button.value, menu.value, { placement: 'bottom-start', strategy: 'fixed', middleware: [offset(4), flip(), shift({ padding: 8 })] })
    .then(({ x, y }) => Object.assign(menu.value?.style ?? {}, { left: `${x}px`, top: `${y}px` }));
}
// [row][0: copy, 1: save]; a disabled copy is passed over.
const itemAt = (row, column) => {
  const pair = [...(menu.value?.querySelectorAll('[data-format]') ?? [])].at(row)?.querySelectorAll('[role="menuitem"]') ?? [];
  return pair[column]?.disabled ? pair[1 - column] : pair[column];
};
function onDocumentPointerDown(event) {
  if (!button.value?.contains(event.target) && !menu.value?.contains(event.target)) close(false);
}
async function show(row = 0) {
  open.value = true;
  await nextTick();
  stopAutoUpdate = autoUpdate(button.value, menu.value, place);
  itemAt(row, 0)?.focus({ preventScroll: true });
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
  if (event.key === 'Tab') { close(); return; } // from the button on: the browser then moves on to what is next to it
  const current = document.activeElement;
  const count = formats.value.length;
  const row = formats.value.findIndex((format) => format.id === current?.closest('[data-format]')?.dataset.format);
  const column = current?.dataset.action === 'save' ? 1 : 0;
  const target = {
    ArrowDown: () => itemAt((row + 1) % count, column),
    ArrowUp: () => itemAt((row - 1 + count) % count, column),
    ArrowLeft: () => itemAt(row, 0),
    ArrowRight: () => itemAt(row, 1),
    Home: () => itemAt(0, column),
    End: () => itemAt(-1, column),
  }[event.key];
  if (target) { event.preventDefault(); target()?.focus(); }
  else if (event.key === 'Escape') { event.preventDefault(); close(); }
}
function choose(action, format) {
  close();
  emit(action, format);
}
onBeforeUnmount(() => close(false));
</script>

<template>
  <button ref="button" type="button" class="table-one-export ui-icon-button" :aria-label="label('tableOneExport')" :title="label('tableOneExport')" aria-haspopup="menu" :aria-expanded="open ? 'true' : 'false'"
    @click="open ? close() : show()" @keydown="onButtonKeydown"><AppIcon name="export" /></button>
  <Teleport to="body">
    <div v-if="open" ref="menu" class="table-one-export-menu" role="menu" :aria-label="label('tableOneExport')" @keydown="onMenuKeydown">
      <div v-for="format in formats" :key="format.id" class="table-one-export-row" role="group" :aria-label="format.name" :data-format="format.id">
        <span aria-hidden="true">{{ format.name }}</span>
        <button type="button" role="menuitem" tabindex="-1" data-action="copy" :disabled="format.copyDisabled" :aria-label="`${format.name}: ${label('tableOneExportCopy')}`" @click="choose('copy', format.id)">{{ label('tableOneExportCopy') }}</button>
        <button type="button" role="menuitem" tabindex="-1" data-action="save" :aria-label="`${format.name}: ${label('tableOneExportSave')}`" @click="choose('save', format.id)">{{ label('tableOneExportSave') }}</button>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.table-one-export { flex: none; }
.table-one-export-menu {
  position: fixed; top: 0; left: 0; z-index: 80; display: grid; grid-template-columns: 1fr auto auto; gap: 4px 6px; max-width: calc(100vw - 16px); max-height: 80vh; overflow: auto;
  padding: 10px 12px; border: 1px solid var(--theme-border-hover); border-radius: 8px; background: var(--theme-bg-primary); color: var(--theme-text-primary);
  box-shadow: 0 12px 28px var(--theme-shadow-large); font-size: 14px;
}
.table-one-export-row { display: grid; grid-template-columns: subgrid; grid-column: 1 / -1; align-items: center; }
.table-one-export-row > span { padding-right: 16px; }
.table-one-export-row button {
  min-height: 40px; min-width: 64px; padding: 6px 14px; border: 1px solid var(--theme-input-border); border-radius: 6px;
  background: var(--theme-bg-primary); color: inherit; font: inherit; cursor: pointer;
}
.table-one-export-row button:hover:not(:disabled), .table-one-export-row button:focus { background: var(--theme-btn-secondary-hover); }
.table-one-export-row button:focus-visible { outline: 3px solid var(--dads-focus); outline-offset: 1px; }
.table-one-export-row button:disabled { opacity: 0.5; cursor: default; }
</style>
