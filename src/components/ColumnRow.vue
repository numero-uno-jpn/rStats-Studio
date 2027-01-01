<script setup>
// One column in a list of columns: its control (a checkbox, a handle), its name, the mini distribution of the worksheet
// header, and the button for the column details. The basic statistics show in a tooltip while the pointer or the focus is on
// the row (Floating UI, as InfoTip.vue); Esc closes it. The figure is calculated when the row first comes into view.
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useId, watch } from 'vue';
import { autoUpdate, computePosition, flip, offset, shift } from '@floating-ui/dom';
import ColumnMiniDistribution from './ColumnMiniDistribution.vue';
import { variableInspectorMessages } from '../i18n/app-copy.js';
import { createTranslator } from '../i18n/messages.js';
import { focusReturns, openVariableInspector } from '../composables/useVariableInspector.js';
import { columnDistribution, statisticsLines } from '../services/column-distribution.js';
import { distributionKind } from '../services/mini-distribution.js';
import { layerOf } from '../services/dialog-layer.js';

const props = defineProps({
  variable: { type: Object, required: true },
  dataset: { type: Object, required: true },
  locale: { type: String, default: 'en' },
  // 'label' makes the whole row the label of the control in the slot.
  tag: { type: String, default: 'label' },
  pressed: { type: Boolean, default: false }, // with the tag 'button': the one that is chosen
  note: { type: String, default: '' },
  // The active option of a listbox, which never has the focus itself: shows the statistics as the focus does elsewhere.
  active: { type: Boolean, default: false },
});
const emit = defineEmits(['inspect', 'choose']);
const row = ref(null);
const tip = ref(null);
const tipId = useId();
const open = ref(false);
const layer = ref('body'); // a modal dialog covers the page: its tooltip belongs inside it
const distribution = ref(null);
const t = computed(() => createTranslator(props.locale));
const name = computed(() => props.variable.label || props.variable.name);
// The name in the data, unless it only differs from the label in signs (spaces turned into dots on import).
const letters = (text) => text.replace(/[^\p{L}\p{N}]/gu, '').toLowerCase();
const dataName = computed(() => (props.variable.label && letters(props.variable.label) !== letters(props.variable.name) ? props.variable.name : ''));
const kind = computed(() => distributionKind(props.variable));
const typeText = computed(() => `${t.value(props.variable.type === 'number' ? 'numeric' : props.variable.type)} · ${t.value(props.variable.role)}`);
const lines = computed(() => [typeText.value, ...statisticsLines(distribution.value?.stats, t.value, props.locale)]);
const inspectLabel = computed(() => (variableInspectorMessages[props.locale] || variableInspectorMessages.en).openFor.replace('{name}', name.value));

let seen = false;
let version = 0;
async function load() {
  const current = ++version;
  try {
    const next = await columnDistribution(props.dataset, props.variable);
    if (current === version) distribution.value = next;
  } catch {
    if (current === version) distribution.value = { status: 'unavailable', bars: [], stats: null };
  }
}
let observer = null;
onMounted(() => {
  const start = () => { seen = true; observer?.disconnect(); load(); };
  if (typeof IntersectionObserver === 'undefined') { start(); return; }
  observer = new IntersectionObserver((entries) => { if (entries.some((entry) => entry.isIntersecting)) start(); }, { rootMargin: '80px 0px' });
  observer.observe(row.value);
});
watch(() => [props.dataset.rows, props.dataset.revision, props.variable.name, props.variable.type, props.variable.role, props.variable.levels], () => { if (seen) load(); });

let timer = 0;
let stopPlacing = null;
const place = () => row.value && tip.value && computePosition(row.value, tip.value, { placement: 'right', strategy: 'fixed', middleware: [offset(8), flip({ fallbackPlacements: ['left', 'bottom', 'top'] }), shift({ padding: 8 })] })
  .then(({ x, y }) => Object.assign(tip.value?.style ?? {}, { left: `${x}px`, top: `${y}px` }));
async function show() {
  if (open.value) return;
  layer.value = layerOf(row.value);
  open.value = true;
  await nextTick();
  if (tip.value) stopPlacing = autoUpdate(row.value, tip.value, place);
  document.addEventListener('keydown', onKeydown, true);
}
function hide() {
  clearTimeout(timer);
  open.value = false;
  stopPlacing?.();
  stopPlacing = null;
  document.removeEventListener('keydown', onKeydown, true);
}
function onKeydown(event) {
  if (event.key !== 'Escape') return;
  // The panes behind it stay; a dialog it is in closes with it, since the tip comes with the focus.
  if (!row.value?.closest('dialog')) event.preventDefault();
  hide();
}
function soon(action, wait) { clearTimeout(timer); timer = setTimeout(action, wait); }
// Back from the column details, neither the focus nor a pointer that stayed where it pressed the button asks for the tooltip.
let returned = false;
let pressedAt = null;
const stayed = ({ clientX, clientY }) => pressedAt && Math.abs(clientX - pressedAt.x) < 1 && Math.abs(clientY - pressedAt.y) < 1;
const onEnter = (event) => { if (event.pointerType !== 'touch' && !stayed(event)) soon(show, open.value ? 0 : 250); };
// Time to move the pointer onto the tooltip, which stays open under it.
// Reached with the keyboard, it stays until the focus leaves.
const onLeave = () => { if (returned || !row.value?.querySelector(':focus-visible')) soon(hide, 120); };
const onFocus = (event) => { returned = focusReturns(); if (!returned && event.target.matches(':focus-visible')) soon(show, 0); };
function inspect({ clientX: x, clientY: y }) { pressedAt = { x, y }; hide(); emit('inspect'); openVariableInspector(props.variable.id); }
watch(() => props.active, (now) => soon(now ? show : hide, now ? 250 : 0));
onBeforeUnmount(() => { version += 1; observer?.disconnect(); hide(); });
</script>

<template>
  <div ref="row" class="column-row" :class="{ 'has-note': note }" :data-column="variable.id" @pointerenter="onEnter" @pointerleave="onLeave" @focusin="onFocus" @focusout="hide">
    <component :is="tag" class="column-row-main" v-bind="tag === 'button' ? { type: 'button', 'aria-pressed': pressed, 'aria-describedby': open ? tipId : undefined, onClick: () => emit('choose') } : {}">
      <slot :described-by="open ? tipId : undefined" />
      <span class="column-row-name"><span>{{ name }}</span><small v-if="dataName">{{ dataName }}</small><small v-if="note" class="column-row-note">{{ note }}</small></span>
      <ColumnMiniDistribution v-if="kind" :variable="variable" :kind="kind" :locale="locale" :label="name" :distribution="distribution ?? { status: 'loading', bars: [], stats: null }" decorative />
      <small v-else class="column-row-type">{{ typeText }}</small>
    </component>
    <slot name="action" />
    <button type="button" class="variable-combobox-inspect" :aria-label="inspectLabel" @click="inspect">ⓘ</button>
    <Teleport :to="layer">
      <div v-if="open" :id="tipId" ref="tip" class="column-row-tip" role="tooltip" @pointerenter="soon(show, 0)" @pointerleave="onLeave">
        <strong>{{ name }}</strong><span v-for="line in lines" :key="line">{{ line }}</span>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
.column-row { display: flex; flex: 1; align-items: center; gap: 6px; min-width: 0; padding-right: 6px; border-radius: 6px; }
.column-row:hover { background: color-mix(in srgb, var(--theme-brand-primary) 8%, var(--theme-bg-primary)); }
.column-row-main { display: flex; flex: 1; align-items: center; gap: 10px; min-width: 0; min-height: 44px; margin: 0; padding: 4px 0 4px 8px; color: var(--theme-text-primary); font-size: 14px; font-weight: 400; }
label.column-row-main { cursor: pointer; }
button.column-row-main { border: 0; background: transparent; font-family: inherit; text-align: left; cursor: pointer; }
.column-row-name { flex: 1; min-width: 0; line-height: 1.4; overflow-wrap: anywhere; }
.column-row-name > span { display: -webkit-box; overflow: hidden; -webkit-box-orient: vertical; -webkit-line-clamp: 2; }
.column-row-name small { display: block; margin: 0; color: var(--theme-text-secondary); font-size: 14px; }
.column-row-name .column-row-note { color: var(--theme-error); }
.column-row-type { color: var(--theme-text-secondary); font-size: 14px; }
.column-row .variable-combobox-inspect { border-color: transparent; background: transparent; }
.column-row-tip {
  position: fixed; top: 0; left: 0; z-index: 300; display: grid; gap: 2px; max-width: min(22rem, calc(100vw - 16px)); padding: 10px 12px;
  border: 1px solid var(--theme-border-hover); border-radius: 8px; background: var(--theme-bg-primary); color: var(--theme-text-primary);
  box-shadow: 0 8px 24px var(--theme-shadow-large); font-size: 14px; line-height: 1.5; overflow-wrap: anywhere; font-variant-numeric: tabular-nums;
}
</style>
