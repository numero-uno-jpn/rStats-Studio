<script setup>
// "Save / copy" of the result shown: the result itself, a report of this analysis alone, and printing, in one menu.
// Menu button pattern as the "Data" menu (DataMenu.vue). It only says what was chosen.
import { computed, nextTick, onBeforeUnmount, ref } from 'vue';
import { autoUpdate, computePosition, flip, offset, shift } from '@floating-ui/dom';
import AppIcon from './AppIcon.vue';
import { reportCodeText } from '../i18n/report-code.js';
import { resultExportText } from '../i18n/result-export.js';

const props = defineProps({
  locale: { type: String, default: 'en' },
  // The words the app already has for the result (i18n/messages.js).
  t: { type: Function, required: true },
  busy: { type: Boolean, default: false },
  // Without one (a run that failed) there is only the log.
  hasResult: { type: Boolean, default: true },
});
const emit = defineEmits(['choose']);
const text = computed(() => resultExportText(props.locale));
const LOG = { id: 'log', items: [{ id: 'copy-log', note: 'logNote' }, { id: 'save-log', note: '' }] };
const groups = computed(() => [
  ...(props.hasResult ? resultGroups.value : []),
  { id: LOG.id, label: text.value('log'), items: LOG.items.map(({ id, note }) => ({ id, name: text.value(id), note: note && text.value(note) })) },
]);
const resultGroups = computed(() => [
  { id: 'result', label: text.value('result'), items: [
    { id: 'copy-result', name: props.t('copy'), note: text.value('copyResultNote') },
    { id: 'save-result', name: props.t('download'), note: text.value('saveResultNote') },
  ] },
  { id: 'report', label: text.value('report'), items: [
    { id: 'copy-report', name: text.value('copyReport'), note: text.value('copyReportNote') },
    { id: 'save-report', name: text.value('saveReport'), note: text.value('saveReportNote') },
    { id: 'save-rmd', name: reportCodeText(props.locale)('rmd'), note: reportCodeText(props.locale)('rmdNote') },
  ] },
  { id: 'print', label: '', items: [{ id: 'print', name: props.t('printResults'), note: '' }] },
]);
const open = ref(false);
const button = ref(null);
const menu = ref(null);

let stopAutoUpdate = null;
function place() {
  if (!button.value || !menu.value) return;
  computePosition(button.value, menu.value, { placement: 'bottom-end', strategy: 'fixed', middleware: [offset(4), flip(), shift({ padding: 8, crossAxis: true })] })
    .then(({ x, y }) => Object.assign(menu.value?.style ?? {}, { left: `${x}px`, top: `${y}px` }));
}
const items = () => [...(menu.value?.querySelectorAll('[role="menuitem"]') ?? [])];
function onDocumentPointerDown(event) {
  if (!button.value?.contains(event.target) && !menu.value?.contains(event.target)) close(false);
}
async function show(at = 0) {
  open.value = true;
  await nextTick();
  stopAutoUpdate = autoUpdate(button.value, menu.value, place);
  items().at(at)?.focus({ preventScroll: true });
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
  if (event.key === 'Tab') { close(false); return; }
  if (event.key === 'Escape') { event.preventDefault(); close(); return; }
  const list = items();
  const now = list.indexOf(document.activeElement);
  const target = { ArrowDown: (now + 1) % list.length, ArrowUp: (now - 1 + list.length) % list.length, Home: 0, End: list.length - 1 }[event.key];
  if (target === undefined) return;
  event.preventDefault();
  list[target]?.focus();
}
function choose(id) {
  close();
  emit('choose', id);
}
onBeforeUnmount(() => close(false));
</script>

<template>
  <button ref="button" type="button" class="button button-secondary result-export-button" :disabled="busy" aria-haspopup="menu" :aria-expanded="open ? 'true' : 'false'"
    @click="open ? close() : show()" @keydown="onButtonKeydown"><AppIcon name="export" />{{ text(busy ? 'busy' : 'menu') }}</button>
  <Teleport to="body">
    <div v-if="open" ref="menu" class="result-export-menu" role="menu" :aria-label="text('menu')" @keydown="onMenuKeydown">
      <div v-for="group in groups" :key="group.id" class="result-export-group" role="group" :aria-label="group.label || undefined">
        <div v-if="group.label" class="result-export-label" aria-hidden="true">{{ group.label }}</div>
        <button v-for="item in group.items" :key="item.id" type="button" role="menuitem" tabindex="-1" :data-export="item.id" @click="choose(item.id)">
          <span>{{ item.name }}</span><small v-if="item.note">{{ item.note }}</small>
        </button>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.result-export-button { display: inline-flex; align-items: center; justify-content: center; gap: 6px; }
.result-export-menu {
  position: fixed; z-index: 80; top: 0; left: 0; width: max-content; max-width: min(24rem, calc(100vw - 16px)); max-height: 80vh; overflow-y: auto;
  padding: 6px; border: 1px solid var(--theme-border-hover); border-radius: 8px; background: var(--theme-bg-primary);
  color: var(--theme-text-primary); box-shadow: 0 12px 28px var(--theme-shadow-large);
}
.result-export-group + .result-export-group { margin-top: 4px; padding-top: 4px; border-top: 1px solid var(--theme-border); }
.result-export-label { padding: 4px 10px 2px; color: var(--theme-text-secondary); font-size: 14px; font-weight: 700; }
.result-export-menu button {
  display: block; width: 100%; min-height: 44px; padding: 6px 10px; border: 0; border-radius: 5px;
  background: transparent; color: inherit; font: inherit; font-size: 14px; text-align: left; cursor: pointer;
}
.result-export-menu button:hover, .result-export-menu button:focus { background: var(--theme-btn-secondary-hover); outline: none; }
.result-export-menu button:focus-visible { outline: 2px solid var(--dads-focus); outline-offset: -2px; }
.result-export-menu small { display: block; color: var(--theme-text-secondary); font-size: 14px; line-height: 1.45; }
</style>
