<script setup>
// Choosing several columns: what to choose and how many, the columns of the data that fit (services/column-candidates.js)
// with their distributions, and the ones that do not, with the reason. Where the order counts, the chosen columns are
// repeated below in a list that is reordered with SortableList (the candidates stay in place, so nothing moves under the pointer). The value is the list of variable IDs: in the order of the data, or in the
// chosen order.
import { computed, inject, onMounted, ref, useId, watch } from 'vue';
import AppIcon from './AppIcon.vue';
import ColumnRow from './ColumnRow.vue';
import ColumnsDialog from './ColumnsDialog.vue';
import SortableList from './SortableList.vue';
import { cardStatusMessages } from '../i18n/app-copy.js';
import { columnCountText, columnPickerLabel } from '../i18n/column-picker.js';
import { columnCandidates, columnCountProblem, columnLimits } from '../services/column-candidates.js';
import { useColumnPages } from '../composables/useColumnPages.js';
import { FEW_CHOSEN, MANY_COLUMNS, PAGE } from '../services/many-columns.js';
import { moveShown } from '../services/sortable.js';

const props = defineProps({
  id: { type: String, required: true },
  modelValue: { type: Array, default: () => [] },
  dataset: { type: Object, required: true },
  locale: { type: String, default: 'en' },
  label: { type: String, required: true },
  required: { type: Boolean, default: false },
  kind: { type: String, default: 'variables' },
  min: { type: Number, default: 0 },
  max: { type: Number, default: Infinity },
  // A square table: as many columns as the data have rows.
  square: { type: Boolean, default: false },
  // { ids, reason }: only these columns, the others are left out for the reason (`reason.*`).
  accepts: { type: Object, default: null },
  // What the order means (`order.*` in i18n/column-picker.js); empty where it changes nothing.
  order: { type: String, default: '' },
  hint: { type: String, default: '' }, // instead of the text of the kind
  // One that may stay empty takes one line until it is wanted.
  foldable: { type: Boolean, default: false },
});
const emit = defineEmits(['update:modelValue']);
const FILTER_FROM = 9;
const L = computed(() => columnPickerLabel(props.locale));
const hintId = useId();
const statusId = useId();
const nameOf = (variable) => variable.label || variable.name;
const opened = ref(false);
const folded = computed(() => props.foldable && !props.required && !props.modelValue.length && !opened.value);

const found = computed(() => columnCandidates(props.dataset, props.kind, props.accepts));
const limits = computed(() => columnLimits(props, props.dataset));
const reasonOf = (item) => L.value('reason.' + item.reason, { example: item.example });
const offered = computed(() => new Set(found.value.candidates.map(({ id }) => id)));
const left = computed(() => new Map(found.value.left.map((item) => [item.variable.id, item])));
// Chosen before, but not offered now: kept and marked, never dropped silently.
const missingColumns = inject('analysisMissingColumns', null);
const unfit = computed(() => props.modelValue.flatMap((id) => {
  if (offered.value.has(id)) return [];
  const item = left.value.get(id);
  return [item ? { id, variable: item.variable, note: L.value('unfit', { reason: reasonOf(item) }) } : { id, name: missingColumns?.value?.get(id) ?? (cardStatusMessages[props.locale] ?? cardStatusMessages.en).unknownColumn, note: L.value('gone') }];
}));
const byId = computed(() => new Map(props.dataset.variables.map((variable) => [variable.id, variable])));
const chosen = computed(() => props.modelValue.map((id) => byId.value.get(id)).filter(Boolean));
const { words: search, found: matches, shown, next, more } = useColumnPages(() => found.value.candidates);
// Very many columns: the field lists the chosen ones only and the choice is made in a dialog (as in rStats-Sheets). A
// field that is in a dialog already keeps its own list, with the search and a page of columns at a time.
const field = ref(null);
const inDialog = ref(false);
onMounted(() => { inDialog.value = Boolean(field.value?.closest('dialog, [role="dialog"]')); });
const many = computed(() => found.value.candidates.length > MANY_COLUMNS && !inDialog.value);
const choosing = ref(false);
const fewChosen = computed(() => (props.order ? [] : chosen.value.filter(({ id }) => offered.value.has(id)).slice(0, FEW_CHOSEN)));
const ordered = computed(() => chosen.value.slice(0, PAGE));
const moreChosen = computed(() => props.modelValue.length - unfit.value.length - fewChosen.value.length);
const problemWith = (n) => { const wrong = columnCountProblem(n + unfit.value.length, { ...limits.value, required: props.required }); return wrong ? L.value(wrong.code, { n: wrong.count }) : ''; };
function take(ids) {
  const wanted = new Set(ids);
  set([...props.modelValue.filter((id) => wanted.has(id) || !offered.value.has(id)), ...ids]);
}
const problem = computed(() => columnCountProblem(props.modelValue.length, { ...limits.value, required: props.required }));
const countText = computed(() => columnCountText(L.value, { ...limits.value, square: props.square }));
// The problem turns into an error once a run was tried with it.
const failedRuns = inject('analysisFailedRuns', ref(0));
const attempted = ref(false);
watch(failedRuns, () => { attempted.value = Boolean(problem.value); });
watch(problem, (now) => { if (!now) attempted.value = false; });

function set(ids) {
  opened.value = true; // clearing the choice does not fold the list under the pointer
  const wanted = new Set(ids);
  const known = props.dataset.variables.filter((variable) => wanted.has(variable.id)).map((variable) => variable.id);
  emit('update:modelValue', props.order ? [...wanted] : [...known, ...[...wanted].filter((id) => !byId.value.has(id))]);
}
const toggle = (id) => set(props.modelValue.includes(id) ? props.modelValue.filter((item) => item !== id) : [...props.modelValue, id]);
const selectAll = () => set([...props.modelValue, ...matches.value.map((variable) => variable.id)]);
// Arrow keys step through the checkboxes of a long list; Tab and Space work as usual.
function onListKeydown(event) {
  const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
  if (!step || event.altKey || event.target.type !== 'checkbox') return;
  event.preventDefault();
  const boxes = [...event.currentTarget.querySelectorAll('input[type="checkbox"]')];
  boxes[boxes.indexOf(event.target) + step]?.focus();
}
</script>

<template>
  <fieldset :id="id" ref="field" class="column-list-picker" :class="{ 'is-invalid': attempted && problem }" :aria-describedby="`${hintId} ${statusId}`" :data-short="problem ? '' : undefined">
    <legend>{{ label }}<span v-if="required" aria-hidden="true"> *</span></legend>
    <button v-if="folded" type="button" class="ui-button ui-button--text column-list-open" :aria-label="`${L('open')}: ${label}`" @click="opened = true">{{ L('open') }}</button>
    <template v-else>
    <p :id="hintId" class="column-list-hint">{{ hint || L('kind.' + kind) }} <strong v-if="countText">{{ countText }}</strong></p>

    <div class="column-list-tools">
      <input v-if="!many && found.candidates.length >= FILTER_FROM" v-model="search" type="search" :aria-label="L('filter')" :placeholder="L('filter')">
      <span class="column-list-count">{{ L('selected', { n: modelValue.length }) }}</span>
      <button v-if="!many && limits.max === Infinity && matches.length > 1" type="button" class="ui-button ui-button--text" @click="selectAll">{{ L('all') }}</button>
      <button v-if="modelValue.length" type="button" class="ui-button ui-button--text" @click="set([])">{{ L('none') }}</button>
    </div>

    <ul v-if="many ? unfit.length || fewChosen.length : matches.length || unfit.length" class="column-list-options" @keydown="onListKeydown">
      <template v-for="item in unfit" :key="item.id">
        <li v-if="!item.variable"><label class="column-list-gone"><input type="checkbox" checked @change="toggle(item.id)"> <s>{{ item.name }}</s> <small>{{ item.note }}</small></label></li>
        <li v-else><ColumnRow :variable="item.variable" :dataset="dataset" :locale="locale" :note="item.note"><input type="checkbox" checked @change="toggle(item.id)"></ColumnRow></li>
      </template>
      <li v-for="variable in many ? fewChosen : shown" :key="variable.id">
        <ColumnRow :variable="variable" :dataset="dataset" :locale="locale">
          <template #default="{ describedBy }"><input type="checkbox" :value="variable.id" :checked="modelValue.includes(variable.id)" :aria-describedby="describedBy" @change="toggle(variable.id)"></template>
        </ColumnRow>
      </li>
      <li v-if="!many && next > 0"><button type="button" class="ui-button ui-button--secondary column-list-more" @click="more">{{ L('more', { n: next }) }}</button></li>
    </ul>
    <p v-else-if="!many && search" class="column-list-empty">{{ L('noMatch') }}</p>
    <p v-else-if="!found.candidates.length" class="column-list-empty">{{ L('noCandidates') }}</p>

    <template v-if="many">
      <p v-if="!order && fewChosen.length && moreChosen > 0" class="column-list-hint">{{ L('others', { n: moreChosen }) }}</p>
      <button type="button" class="ui-button ui-button--secondary column-list-choose" aria-haspopup="dialog" :aria-label="`${label}: ${L('from', { n: found.candidates.length })}`" @click="choosing = true">{{ L('from', { n: found.candidates.length }) }}</button>
      <ColumnsDialog v-if="choosing" :title="label" :hint="[hint || L('kind.' + kind), countText].filter(Boolean).join(' ')" multiple :variables="found.candidates" :dataset="dataset" :locale="locale"
        :chosen="modelValue.filter((id) => offered.has(id))" :problem-of="problemWith" @apply="take" @close="choosing = false" />
    </template>

    <template v-if="order && chosen.length">
      <p class="column-list-heading">{{ L('chosen') }} <span>({{ L('order.' + order) }})</span></p>
      <SortableList :items="ordered" :item-key="(variable) => variable.id" :item-label="nameOf" :label="L('chosen')" :locale="locale" numbered list-class="column-list-chosen"
        @move="(from, to) => emit('update:modelValue', moveShown(modelValue, ordered.map((variable) => variable.id), from, to))">
        <template #default="{ item: variable }">
          <ColumnRow :variable="variable" :dataset="dataset" :locale="locale" tag="div" :note="unfit.find((item) => item.id === variable.id)?.note">
            <template #action><button type="button" class="column-list-remove" :aria-label="L('remove', { name: nameOf(variable) })" @click="toggle(variable.id)"><AppIcon name="close" /></button></template>
          </ColumnRow>
        </template>
      </SortableList>
      <p v-if="chosen.length > ordered.length" class="column-list-hint">{{ L('others', { n: chosen.length - ordered.length }) }}</p>
    </template>

    <p :id="statusId" class="column-list-status" role="status">{{ problem ? L(problem.code, { n: problem.count }) : '' }}</p>
    <details v-if="found.left.length" class="column-list-left">
      <summary>{{ L('left', { n: found.left.length }) }}</summary>
      <ul><li v-for="item in found.left" :key="item.variable.id"><b>{{ nameOf(item.variable) }}</b>: {{ reasonOf(item) }}</li></ul>
    </details>
    <details v-if="$slots.help" class="column-list-left"><summary>{{ L('details') }}</summary><div><slot name="help" /></div></details>
    </template>
  </fieldset>
</template>

<style scoped>
.column-list-picker { min-width: 0; max-width: 40rem; margin: 0 0 16px; padding: 0; border: 0; color: var(--theme-text-primary); font-size: 14px; line-height: 1.6; }
.column-list-picker > legend { padding: 0; font-size: 14px; font-weight: 700; }
.column-list-picker p { margin: 0; }
.column-list-hint { color: var(--theme-text-secondary); }
.column-list-hint strong { color: var(--theme-text-primary); white-space: nowrap; }
.column-list-heading { margin-top: 8px !important; font-weight: 700; }
.column-list-heading span { color: var(--theme-text-secondary); font-weight: 400; }
.column-list-tools { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 12px; margin: 6px 0; }
.column-list-tools input { flex: 1 1 10rem; min-width: 0; min-height: 40px; padding: 6px 10px; border: 1px solid var(--theme-input-border); border-radius: 6px; background: var(--theme-bg-primary); color: var(--theme-text-primary); font: inherit; }
.column-list-count { margin-right: auto; font-variant-numeric: tabular-nums; }
.column-list-options { max-height: 22rem; margin: 0; padding: 4px; overflow-y: auto; border: 1px solid var(--theme-input-border); border-radius: 8px; list-style: none; }
.column-list-picker { container-type: inline-size; }
/* A narrow panel: the names of the chosen columns first; their distributions are in the list above. */
@container (max-width: 300px) { .column-list-picker :deep(.column-list-chosen .column-row-main > :last-child:not(.column-row-name)) { display: none; } }
.column-list-choose { margin-top: 8px; }
.column-list-more { display: block; margin: 6px auto; }
.column-list-picker :deep(.column-list-chosen) { max-height: 22rem; overflow-y: auto; padding: 4px; border: 1px solid var(--theme-input-border); border-radius: 8px; }
.column-list-options input[type="checkbox"] { flex: none; width: 20px; height: 20px; margin: 0; accent-color: var(--theme-brand-primary); }
.column-list-picker :is(input, summary, button):focus-visible { outline: 3px solid var(--dads-focus); outline-offset: 2px; }
.column-list-remove { display: inline-grid; place-items: center; flex: none; width: 28px; height: 28px; padding: 0; border: 0; border-radius: 50%; background: transparent; color: var(--theme-text-secondary); cursor: pointer; }
.column-list-remove:hover { background: var(--theme-btn-secondary-hover); color: var(--theme-text-primary); }
.column-list-open { padding-left: 0; }
.column-list-gone { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 10px; min-height: 44px; padding: 4px 8px; }
.column-list-gone small, .is-invalid .column-list-status { color: var(--theme-error); }
.is-invalid .column-list-options { border: 2px solid var(--theme-error); }
.is-invalid .column-list-status { font-weight: 700; }
.column-list-status { min-height: 1.6em; margin-top: 4px !important; }
.column-list-empty { padding: 8px 0; color: var(--theme-text-secondary); }
.column-list-left summary { color: var(--theme-text-secondary); cursor: pointer; }
.column-list-left ul, .column-list-left div { margin: 4px 0 8px; padding-left: 1.4rem; overflow-wrap: anywhere; }
</style>
