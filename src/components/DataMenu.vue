<script setup>
// The "Data" menu at the top of the worksheet pane: files (read, write, save), editing (rows,
// variables, change history) and the centre views about the data (overview, chart). It replaces the
// separate Data screen. Menu button pattern: Enter/Space/↓ opens and focuses the first item, ↑/↓
// move, Home/End jump, Esc closes and returns to the button, Tab closes.
import { computed, nextTick, onBeforeUnmount, ref } from 'vue';
import { autoUpdate, computePosition, flip, offset, shift } from '@floating-ui/dom';
import { dataMenuMessages, sampleDataMessages } from '../i18n/app-copy.js';
import InfoTip from './InfoTip.vue';
import { getInterfaceHelp } from '../i18n/help/interface.js';

const props = defineProps({
  locale: { type: String, default: 'en' },
  t: { type: Function, required: true },
  historyLabel: { type: String, required: true },
  expandLabel: { type: String, required: true },
  showRowNamesToggle: { type: Boolean, default: false },
  rowNamesLabel: { type: String, default: '' },
  includeRowNames: { type: Boolean, default: false },
});
const emit = defineEmits(['action', 'import-data', 'import-project', 'update:includeRowNames']);
const copy = computed(() => dataMenuMessages[props.locale] || dataMenuMessages.en);
const helpKey = (id) => ({ 'import-data': 'dataImport', 'sample-data': 'sampleData', 'export-csv': 'dataExport', 'export-tsv': 'dataExport', 'add-row': 'dataEdit', 'add-variable': 'dataEdit', history: 'dataHistory', overview: 'dataView', chart: 'dataView', expand: 'dataView' })[id] || null;
const help = (id) => getInterfaceHelp(props.locale, helpKey(id)) || getInterfaceHelp('en', helpKey(id));
const open = ref(false);
const button = ref(null);
const menu = ref(null);
const dataInput = ref(null);
const projectInput = ref(null);
// The list is teleported to <body> and fixed to the viewport (Floating UI), so the worksheet pane's
// scroll box and the pane resizers do not clip or cover it.
let stopAutoUpdate = null;
function place() {
  if (!button.value || !menu.value) return;
  computePosition(button.value, menu.value, { placement: 'bottom-start', strategy: 'fixed', middleware: [offset(4), flip(), shift({ padding: 8 })] })
    .then(({ x, y }) => Object.assign(menu.value?.style ?? {}, { left: `${x}px`, top: `${y}px` }));
}

const groups = computed(() => [
  { label: copy.value.files, items: [
    { id: 'import-data', label: props.t('importData') },
    { id: 'import-project', label: props.t('importProject') },
    { id: 'sample-data', label: (sampleDataMessages[props.locale] || sampleDataMessages.en).menuItem },
    { id: 'export-csv', label: props.t('exportCsv') },
    { id: 'export-tsv', label: props.t('exportTsv') },
    { id: 'export-project', label: props.t('exportProject') },
    { id: 'save-local', label: props.t('saveLocal') },
  ] },
  { label: copy.value.edit, items: [
    { id: 'add-row', label: props.t('addRow') },
    { id: 'add-variable', label: props.t('addColumn') },
    { id: 'history', label: props.historyLabel },
  ] },
  { label: copy.value.view, items: [
    { id: 'overview', label: copy.value.overview },
    { id: 'chart', label: copy.value.chart },
    { id: 'expand', label: props.expandLabel },
  ] },
]);

const items = () => [...(menu.value?.querySelectorAll('[role="menuitem"], [role="menuitemcheckbox"]') ?? [])];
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
  const list = items();
  const index = list.indexOf(document.activeElement);
  if (event.key === 'ArrowDown') { event.preventDefault(); focusItem(index + 1); }
  else if (event.key === 'ArrowUp') { event.preventDefault(); focusItem(index - 1); }
  else if (event.key === 'Home') { event.preventDefault(); focusItem(0); }
  else if (event.key === 'End') { event.preventDefault(); focusItem(-1); }
  else if (event.key === 'Escape') { event.preventDefault(); close(); }
  else if (event.key === 'Tab') { if (event.target.closest('.info-tip-button')) return; close(false); }
}
function choose(id) {
  close();
  // Files are chosen with the hidden inputs; everything else is handled by the app.
  if (id === 'import-data') dataInput.value?.click();
  else if (id === 'import-project') projectInput.value?.click();
  else emit('action', id);
}
function onFile(kind, event) {
  emit(kind, event);
  event.target.value = '';
}
onBeforeUnmount(() => { stopAutoUpdate?.(); document.removeEventListener('pointerdown', onDocumentPointerDown, true); });
</script>

<template>
  <div class="data-menu relative">
    <button ref="button" type="button" class="data-menu-button" aria-haspopup="menu" :aria-expanded="open ? 'true' : 'false'" :aria-label="copy.menuLabel"
      @click="open ? close() : show(0)" @keydown="onButtonKeydown">{{ copy.menu }} <span aria-hidden="true">▾</span></button>
    <Teleport to="body">
      <div v-show="open" ref="menu" class="data-menu-list" role="menu" :aria-label="copy.menuLabel" @keydown="onMenuKeydown">
        <div v-for="group in groups" :key="group.label" role="group" :aria-label="group.label" class="data-menu-group">
          <div class="data-menu-group-label" aria-hidden="true">{{ group.label }}</div>
          <div v-for="item in group.items" :key="item.id" class="data-menu-entry">
            <button type="button" role="menuitem" tabindex="-1" class="data-menu-item" :data-action="item.id" @click="choose(item.id)">{{ item.label }}</button>
            <InfoTip v-if="helpKey(item.id)" :label="help(item.id).label" :text="help(item.id).text" />
          </div>
          <button v-if="group.label === copy.files && showRowNamesToggle" type="button" role="menuitemcheckbox" tabindex="-1" class="data-menu-item"
            :aria-checked="includeRowNames ? 'true' : 'false'" @click="emit('update:includeRowNames', !includeRowNames)"><span aria-hidden="true">{{ includeRowNames ? '☑' : '☐' }}</span> {{ rowNamesLabel }}</button>
        </div>
      </div>
    </Teleport>
    <input ref="dataInput" class="data-menu-file sr-only" type="file" tabindex="-1" aria-hidden="true" data-kind="data"
      accept=".csv,.csv2,.tsv,.tab,.txt,.xlsx,.sas7bdat,.xpt,.sav,.zsav,.por,.dta" @change="onFile('import-data', $event)">
    <input ref="projectInput" class="data-menu-file sr-only" type="file" tabindex="-1" aria-hidden="true" data-kind="project"
      accept=".rstatsproj,.json,application/json" @change="onFile('import-project', $event)">
  </div>
</template>

<style scoped>
.data-menu-button {
  display: inline-flex; align-items: center; gap: 6px; min-height: 34px; padding: 5px 12px;
  border: 1px solid var(--theme-input-border); border-radius: 6px; background: var(--theme-bg-primary);
  color: var(--theme-text-primary); font-size: 14px; font-weight: 700; cursor: pointer;
}
.data-menu-button:hover, .data-menu-button[aria-expanded="true"] { background: var(--theme-btn-secondary-hover); }
.data-menu-list {
  position: fixed; z-index: 80; top: 0; left: 0; min-width: 15rem; max-height: 70vh; overflow-y: auto;
  padding: 6px; border: 1px solid var(--theme-border-hover); border-radius: 8px; background: var(--theme-bg-primary);
  box-shadow: 0 12px 28px var(--theme-shadow-large);
}
.data-menu-entry { display: flex; align-items: center; gap: 4px; }
.data-menu-entry .data-menu-item { flex: 1; }
.data-menu-group + .data-menu-group { margin-top: 4px; padding-top: 4px; border-top: 1px solid var(--theme-border); }
.data-menu-group-label { padding: 4px 10px 2px; color: var(--theme-text-secondary); font-size: 14px; font-weight: 700; }
.data-menu-item {
  display: block; width: 100%; min-height: 36px; padding: 6px 10px; border: 0; border-radius: 5px;
  background: transparent; color: var(--theme-text-primary); font-size: 14px; text-align: left; cursor: pointer;
}
.data-menu-item:hover, .data-menu-item:focus { background: var(--theme-btn-secondary-hover); outline: none; }
.data-menu-item:focus-visible { outline: 2px solid var(--dads-focus); outline-offset: -2px; }
</style>
