<script setup>
import AppIcon from './AppIcon.vue';
// Analysis picker: a button with the current analysis that opens a dialog over the whole app (not clipped by
// the centre pane) with category cards, each listing its analyses with what they need from the data. The search
// box filters by name, synonym or research intent (data/analysis-catalogue.js). Keyboard: the search box gets
// focus, ↓/↑ move through the analyses, Enter chooses, Escape or a click outside closes and returns to the button.
// The chart builder uses it for the chart types too: its texts, item names and notes, and class prefix come as props.
import { computed, nextTick, ref } from 'vue';
import { analysisNeedMessages, variableInspectorMessages } from '../i18n/app-copy.js';

const props = defineProps({
  section: { type: String, required: true },
  groups: { type: Array, required: true }, // [{ id, icon, label, methods: [{ id }] }], already filtered by search
  search: { type: String, default: '' },
  locale: { type: String, default: 'en' },
  t: { type: Function, required: true },
  idPrefix: { type: String, default: 'analysis-picker' },
  // For another list than the analyses (the chart types): { title, search, empty }, the items' names and notes,
  // the button's text, and the class prefix (e2e and styles tell the pickers apart by it).
  texts: { type: Object, default: null },
  itemLabel: { type: Function, default: null },
  itemNote: { type: Function, default: null },
  currentLabel: { type: String, default: '' },
  classPrefix: { type: String, default: 'analysis-picker' },
});
const emit = defineEmits(['select', 'update:search']);

const open = ref(false);
const host = ref(null);
const trigger = ref(null);
const searchInput = ref(null);
const panel = ref(null);
const needs = computed(() => analysisNeedMessages[props.locale] || analysisNeedMessages.en);
const closeLabel = computed(() => (variableInspectorMessages[props.locale] || variableInspectorMessages.en).close);
const triggerLabel = computed(() => props.currentLabel || (['data', 'variables', 'chart', 'table-one'].includes(props.section) ? props.t('chooseAnalysis') : props.t(props.section)));
const text = computed(() => ({ title: props.t('analysisArea'), search: props.t('searchAnalyses'), empty: props.t('noAnalysisMatches'), ...(props.texts || {}) }));
const labelOf = (id) => (props.itemLabel ? props.itemLabel(id) : props.t(id));
const noteOf = (id) => (props.itemNote ? props.itemNote(id) : needs.value[id]);
const cls = (part) => props.classPrefix + (part ? '-' + part : '') + ' picker' + (part ? '-' + part : '');

async function show() {
  open.value = true;
  await nextTick();
  if (!panel.value?.open) panel.value?.showModal();
  searchInput.value?.focus();
}
defineExpose({ show });
function hide({ focusTrigger = true } = {}) {
  if (!open.value) return;
  if (panel.value?.open) panel.value.close();
  open.value = false;
  if (focusTrigger) trigger.value?.focus();
}
function toggle() {
  if (open.value) hide();
  else show();
}
function choose(id) {
  emit('select', id);
  hide();
}
function items() {
  return [...(panel.value?.querySelectorAll('[data-section]') || [])];
}
function moveFocus(event, step) {
  const list = items();
  if (!list.length) return;
  event.preventDefault();
  const index = list.indexOf(document.activeElement);
  const next = index < 0 ? (step > 0 ? 0 : list.length - 1) : Math.max(0, Math.min(list.length - 1, index + step));
  list[next].focus();
}
function onKeydown(event) {
  if (event.key === 'Escape') { event.preventDefault(); hide(); return; }
  if (event.key === 'ArrowDown') moveFocus(event, 1);
  else if (event.key === 'ArrowUp') {
    if (items().indexOf(document.activeElement) === 0) { event.preventDefault(); searchInput.value?.focus(); return; }
    moveFocus(event, -1);
  } else if (event.key === 'Enter' && event.target === searchInput.value) {
    const first = items()[0];
    if (first) { event.preventDefault(); choose(first.dataset.section); }
  }
}
// A click on the backdrop reaches the dialog element itself (its content covers the rest).
function onPanelClick(event) {
  if (event.target === panel.value) hide();
}
</script>

<template>
  <div ref="host" :class="cls('')" class="relative min-w-0 font-sans text-fg" @keydown="onKeydown">
    <button :id="idPrefix + '-button'" ref="trigger" type="button" :aria-expanded="open ? 'true' : 'false'" :aria-controls="idPrefix + '-panel'"
      :class="cls('button')" class="flex min-h-11 w-full min-w-0 items-center justify-between gap-2 rounded-md border border-input-line bg-surface px-3 text-left text-sm hover:bg-btn-secondary"
      @click="toggle">
      <span class="flex min-w-0 flex-col">
        <span class="text-xs text-fg-muted">{{ text.title }}</span>
        <strong class="truncate">{{ triggerLabel }}</strong>
      </span>
      <span class="text-fg-muted"><AppIcon name="open" :class="{ 'rotate-180': open }" /></span>
    </button>
    <dialog v-if="open" :id="idPrefix + '-panel'" ref="panel" :aria-label="text.title"
      :class="cls('panel')" class="m-auto h-[85vh] w-[min(64rem,calc(100vw-2rem))] flex-col gap-3 overflow-y-auto rounded-xl border border-line bg-surface p-4 text-fg shadow-xl open:flex"
      @cancel.prevent="hide()" @click="onPanelClick">
      <div class="flex items-center justify-between gap-2">
        <strong class="text-lg">{{ text.title }}</strong>
        <button type="button" class="ui-button ui-button--secondary" @click="hide()">{{ closeLabel }}</button>
      </div>
      <label class="flex flex-col gap-1 text-sm font-bold">{{ text.search }}
        <input :id="idPrefix + '-search'" ref="searchInput" :value="search" type="search" autocomplete="off" :placeholder="text.search"
          class="ui-input min-h-11 text-base font-normal" @input="emit('update:search', $event.target.value)">
      </label>
      <slot name="top" :hide="hide" />
      <p v-if="!groups.length" class="m-0 ui-help">{{ text.empty }}</p>
      <div class="grid grid-cols-[repeat(auto-fill,minmax(15rem,1fr))] gap-3">
        <section v-for="group in groups" :key="group.id" :class="cls('group')" class="flex flex-col gap-1 rounded-lg border border-line bg-surface-2 p-3" :aria-labelledby="idPrefix + '-group-' + group.id">
          <h3 :id="idPrefix + '-group-' + group.id" class="m-0 flex items-center gap-2 text-sm font-bold">
            <span aria-hidden="true" class="inline-flex size-6 items-center justify-center rounded bg-surface text-brand">{{ group.icon }}</span>{{ group.label }}
          </h3>
          <ul class="m-0 flex list-none flex-col gap-1 p-0">
            <li v-for="method in group.methods" :key="method.id">
              <button type="button" :data-section="method.id" :aria-current="method.id === section ? 'true' : undefined"
                :class="[cls('item'), method.id === section ? 'border-brand bg-surface font-bold' : 'border-transparent']" class="flex w-full flex-col items-start rounded-md border px-2 py-1 text-left hover:bg-btn-secondary"
                @click="choose(method.id)">
                <span class="text-base">{{ labelOf(method.id) }}</span>
                <span class="text-xs text-fg-muted">{{ noteOf(method.id) }}</span>
              </button>
            </li>
          </ul>
        </section>
      </div>
    </dialog>
  </div>
</template>

<style scoped>
.picker-item:focus-visible, .picker-button:focus-visible { outline: 3px solid var(--color-focus); outline-offset: 2px; }
.picker-panel::backdrop { background: rgb(0 0 0 / .25); }
</style>
