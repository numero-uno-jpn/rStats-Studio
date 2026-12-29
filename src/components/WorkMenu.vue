<script setup>
import AppIcon from './AppIcon.vue';
// "Work ▾" at the top of the Research Notebook: resume, save in this browser, export / open a project
// file; the autosave box and whether the work is saved. Menu button pattern as in DataMenu.vue.
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue';
import { autoUpdate, computePosition, flip, offset, shift } from '@floating-ui/dom';
import { uiMessages, workMessages } from '../i18n/app-copy.js';
import { formatExactTime, formatRelativeTime } from '../services/relative-time.js';
import InfoTip from './InfoTip.vue';

const props = defineProps({
  locale: { type: String, default: 'en' },
  dirty: { type: Boolean, default: false },
  savedAt: { type: String, default: null },
  autosave: { type: Boolean, default: false },
  saving: { type: Boolean, default: false },
});
const emit = defineEmits(['resume', 'save', 'export', 'import-project', 'update:autosave']);
const copy = computed(() => workMessages[props.locale] || workMessages.en);
const aboutAutosave = computed(() => (uiMessages[props.locale] || uiMessages.en).about.replace('{topic}', copy.value.autosave));
const open = ref(false);
const button = ref(null);
const menu = ref(null);
const projectInput = ref(null);
const now = ref(Date.now());
let clock = 0;
let stopAutoUpdate = null;

const items = computed(() => [
  { id: 'resume', label: copy.value.resume },
  { id: 'save', label: copy.value.saveBrowser },
  { id: 'export', label: copy.value.exportProject },
  { id: 'import-project', label: copy.value.importProject },
]);
const status = computed(() => {
  if (props.dirty) return { text: copy.value.unsaved, title: '', unsaved: true };
  if (!props.savedAt) return { text: copy.value.notSaved, title: '', unsaved: false };
  return { text: copy.value.savedAgo.replace('{time}', formatRelativeTime(props.savedAt, props.locale, now.value)), title: formatExactTime(props.savedAt, props.locale), unsaved: false };
});

function place() {
  if (!button.value || !menu.value) return;
  computePosition(button.value, menu.value, { placement: 'bottom-start', strategy: 'fixed', middleware: [offset(4), flip(), shift({ padding: 8 })] })
    .then(({ x, y }) => Object.assign(menu.value?.style ?? {}, { left: `${x}px`, top: `${y}px` }));
}
const menuItems = () => [...(menu.value?.querySelectorAll('[role="menuitem"]') ?? [])];
function focusItem(index) {
  const list = menuItems();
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
  const index = menuItems().indexOf(document.activeElement);
  if (event.key === 'ArrowDown') { event.preventDefault(); focusItem(index + 1); }
  else if (event.key === 'ArrowUp') { event.preventDefault(); focusItem(index - 1); }
  else if (event.key === 'Home') { event.preventDefault(); focusItem(0); }
  else if (event.key === 'End') { event.preventDefault(); focusItem(-1); }
  else if (event.key === 'Escape') { event.preventDefault(); close(); }
  else if (event.key === 'Tab') close(); // from the button on: the browser then moves on to what is next to it
}
function choose(id) {
  close();
  if (id === 'import-project') projectInput.value?.click();
  else emit(id);
}
function onFile(event) {
  emit('import-project', event);
}
onMounted(() => { clock = setInterval(() => { now.value = Date.now(); }, 30_000); });
onBeforeUnmount(() => { clearInterval(clock); stopAutoUpdate?.(); document.removeEventListener('pointerdown', onDocumentPointerDown, true); });
</script>

<template>
  <div class="work-menu">
    <div class="work-menu-row">
      <button ref="button" type="button" class="work-menu-button" aria-haspopup="menu" :aria-expanded="open ? 'true' : 'false'" :aria-label="copy.menuLabel"
        :disabled="saving" @click="open ? close() : show(0)" @keydown="onButtonKeydown">{{ copy.menu }} <AppIcon name="open" /></button>
      <label class="work-menu-autosave"><input type="checkbox" :checked="autosave" @change="emit('update:autosave', $event.target.checked)"> {{ copy.autosave }}</label>
      <InfoTip :label="aboutAutosave" :text="copy.autosaveHelp" />
    </div>
    <p class="work-menu-status" :class="{ 'work-menu-status--unsaved': status.unsaved }" :title="status.title" role="status">
      <span v-if="status.unsaved" aria-hidden="true">● </span>{{ status.text }}<span v-if="status.title" class="sr-only"> ({{ status.title }})</span>
    </p>
    <Teleport to="body">
      <div v-show="open" ref="menu" class="work-menu-list" role="menu" :aria-label="copy.menuLabel" @keydown="onMenuKeydown">
        <button v-for="item in items" :key="item.id" type="button" role="menuitem" tabindex="-1" class="work-menu-item" :data-action="item.id" @click="choose(item.id)">{{ item.label }}</button>
      </div>
    </Teleport>
    <input ref="projectInput" class="work-menu-file sr-only" type="file" tabindex="-1" aria-hidden="true" accept=".yaml,.yml,.rstatsproj,.json" @change="onFile">
  </div>
</template>

<style scoped>
.work-menu { display: flex; flex-direction: column; gap: 4px; margin: 6px 0 10px; }
.work-menu-row { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 12px; }
.work-menu-button {
  display: inline-flex; align-items: center; gap: 6px; min-height: 34px; padding: 5px 12px;
  border: 0; border-radius: 999px; background: var(--theme-btn-secondary-bg);
  color: var(--theme-text-primary); font-size: 14px; font-weight: 700; cursor: pointer;
}
.work-menu-button:hover, .work-menu-button[aria-expanded="true"] { background: var(--theme-btn-secondary-hover); }
.work-menu-autosave { display: inline-flex; align-items: center; gap: 6px; font-size: 14px; }
.work-menu-status { margin: 0; color: var(--theme-text-secondary); font-size: 14px; }
.work-menu-status--unsaved { color: var(--theme-warning-text, var(--theme-text-primary)); font-weight: 700; }
.work-menu-list {
  position: fixed; z-index: 80; top: 0; left: 0; min-width: 15rem; padding: 6px; border: 1px solid var(--theme-border-hover);
  border-radius: 8px; background: var(--theme-bg-primary); box-shadow: 0 12px 28px var(--theme-shadow-large);
}
.work-menu-item {
  display: block; width: 100%; min-height: 36px; padding: 6px 10px; border: 0; border-radius: 5px;
  background: transparent; color: var(--theme-text-primary); font-size: 14px; text-align: left; cursor: pointer;
}
.work-menu-item:hover, .work-menu-item:focus { background: var(--theme-btn-secondary-hover); outline: none; }
.work-menu-item:focus-visible { outline: 2px solid var(--dads-focus); outline-offset: -2px; }
</style>
