<script setup>
// "Rearrange the data" (docs/UI_SPECIFICATION.ja.md §40): what to do on the left, its settings in the middle, and on the
// right the data as they are and as they will be. Emits 'apply' ({ op, dataset, count }) or 'close'.
import { computed, nextTick, reactive, ref, shallowRef, watch } from 'vue';
import AppIcon from './AppIcon.vue';
import ColumnListPicker from './ColumnListPicker.vue';
import ExpressionSettings from './transforms/ExpressionSettings.vue';
import JoinSettings from './transforms/JoinSettings.vue';
import RowPicker from './transforms/RowPicker.vue';
import TablePreview from './transforms/TablePreview.vue';
import { rowFilterMessages } from '../i18n/app-copy.js';
import { MAX_COLUMNS } from '../services/many-columns.js';
import { reshapeText } from '../i18n/data-reshape.js';
import { compileRowExpression, parseRowFilter } from '../services/row-filter.js';
import { workMessages } from '../i18n/app-copy.js';
import { loadCore } from '../services/transforms/derived-columns.js';
import { DUPLICATE_RULES, RESHAPE_OPERATIONS, SUMMARY_STATS, joined, repeatedRows, rowsWithMissing, toLong, toSummary, toWide, withoutColumns, withoutRows } from '../services/transforms/reshape.js';

const props = defineProps({
  open: { type: Boolean, default: false },
  dataset: { type: Object, required: true },
  locale: { type: String, required: true },
});
const emit = defineEmits(['apply', 'close']);
const T = computed(() => reshapeText(props.locale));
const OPERATIONS = RESHAPE_OPERATIONS;
const element = ref(null);
const settings = ref(null);
const core = shallowRef(null);
const loadError = ref(false);
const partMissing = computed(() => (workMessages[props.locale] ?? workMessages.en).partMissing);
const op = ref('rows');
const chosen = ref(false); // on a narrow screen: the operations first, then the settings
const draft = reactive({});
let opener = null;

const variables = computed(() => props.dataset.variables);
const isNumeric = (variable) => ['number', 'integer'].includes(variable.type);
const namesOf = (ids) => ids.map((id) => variables.value.find((variable) => variable.id === id)?.name).join(', ');

function begin() {
  const all = variables.value.map(({ id }) => id);
  const ids = variables.value.filter(({ role }) => role === 'id').map(({ id }) => id);
  op.value = 'rows';
  chosen.value = false;
  Object.assign(draft, {
    rows: { by: 'missing', missing: all, how: 'any', repeated: all, condition: '', picked: [] },
    columns: [],
    longer: { values: [], ids, others: true, namesTo: T.value('default.names'), valuesTo: T.value('default.values'), dropMissing: false },
    wider: { ids, names: [], values: [], prefix: false, rule: '' },
    summary: { groups: [], values: [], stats: ['mean', 'sd'] },
    join: { other: null, keys: [['', '']], keep: 'left' },
  });
}
begin();
watch(() => props.open, async (open) => {
  if (open) {
    opener = document.activeElement;
    begin();
    loadError.value = false;
    loadCore().then((loaded) => { core.value = loaded; }, () => { loadError.value = true; });
    await nextTick();
    if (!element.value.open) element.value.showModal();
  } else if (element.value?.open) {
    element.value.close();
    if (opener?.isConnected) opener.focus();
  }
});
function chooseOperation(next) {
  op.value = next;
  chosen.value = true;
  nextTick(() => settings.value?.focus({ preventScroll: true }));
}

// ---------- the choices ----------
const without = (...lists) => ({ ...props.dataset, variables: variables.value.filter(({ id }) => !lists.flat().includes(id)) });
const longOthers = computed(() => variables.value.filter(({ id }) => !draft.longer.values.includes(id) && !draft.longer.ids.includes(id)));
const longRepeated = computed(() => {
  if (op.value !== 'longer' || !draft.longer.ids.length) return '';
  const found = repeatedRows(props.dataset, draft.longer.ids);
  const row = props.dataset.rows.find(({ __rowId }) => found.has(__rowId));
  return row ? draft.longer.ids.map((id) => row[variables.value.find((variable) => variable.id === id)?.name] ?? '—').join(', ') : '';
});
// Means and the like need numbers.
const rules = computed(() => {
  const numeric = draft.wider.values.every((id) => isNumeric(variables.value.find((variable) => variable.id === id) ?? {}));
  return numeric ? DUPLICATE_RULES : ['first', 'last', 'concat'];
});
watch(rules, (list) => { if (draft.wider.rule && !list.includes(draft.wider.rule)) draft.wider.rule = ''; });

// ---------- the rows to delete ----------
const condition = computed(() => {
  if (!core.value || !draft.rows.condition.trim()) return { found: new Set(), error: null };
  try {
    const { value } = compileRowExpression(draft.rows.condition, variables.value, { rows: props.dataset.rows, core: core.value });
    const results = props.dataset.rows.map((row) => [row.__rowId, value(row)]);
    if (results.some(([, result]) => result !== null && typeof result !== 'boolean')) throw Object.assign(new Error('notLogical'), { code: 'notLogical', position: 0 });
    return { found: new Set(results.filter(([, result]) => result === true).map(([id]) => id)), error: null };
  } catch (error) { return { found: new Set(), error }; }
});
const conditionProblem = computed(() => {
  const { error } = condition.value;
  if (!error) return '';
  const copy = rowFilterMessages[props.locale] || rowFilterMessages.en;
  const fill = (text, values) => text.replace(/\{(\w+)\}/g, (_, key) => values[key] ?? '');
  return (error.position === undefined ? '' : fill(copy.errorAt, { position: error.position + 1 })) + fill(copy[error.code] || error.message, { detail: error.detail });
});
const rowsToDelete = computed(() => {
  const { by, missing, how, repeated, picked } = draft.rows;
  if (by === 'missing') return rowsWithMissing(props.dataset, missing, how);
  if (by === 'repeated') return repeatedRows(props.dataset, repeated);
  return by === 'condition' ? condition.value.found : new Set(picked);
});
const deletedRows = computed(() => (op.value === 'rows' ? props.dataset.rows.filter(({ __rowId }) => rowsToDelete.value.has(__rowId)) : []));

// ---------- the result ----------
const outcome = computed(() => {
  const problem = (key, values) => ({ problem: key ? T.value(key, values) : '', result: null });
  if (!core.value) return loadError.value ? { problem: partMissing.value, result: null } : problem('loading');
  const { dataset } = props;
  const name = `${dataset.name} (${T.value('op.' + op.value)})`;
  if (op.value === 'rows') {
    if (draft.rows.by === 'missing' && !draft.rows.missing.length) return problem('chooseColumns');
    if (draft.rows.by === 'repeated' && !draft.rows.repeated.length) return problem('chooseColumns');
    if (draft.rows.by === 'condition' && condition.value.error) return problem('');
    if (!rowsToDelete.value.size) return problem('noRows');
    return rowsToDelete.value.size >= dataset.rows.length ? problem('allRows') : { problem: '', result: withoutRows(dataset, rowsToDelete.value) };
  }
  if (op.value === 'columns') {
    if (!draft.columns.length) return problem('chooseColumns');
    if (draft.columns.length >= variables.value.length) return problem('allColumns');
    let filtered = [];
    try { filtered = dataset.rowFilter?.expression ? parseRowFilter(dataset.rowFilter.expression, { variables: variables.value }).columns : []; } catch { /* a filter that cannot be read uses none */ }
    const used = variables.value.filter((variable) => draft.columns.includes(variable.id) && filtered.includes(variable.name));
    return used.length ? problem('usedByFilter', { names: used.map((variable) => variable.name).join(', ') }) : { problem: '', result: withoutColumns(dataset, draft.columns) };
  }
  if (op.value === 'longer') {
    const { values, namesTo, valuesTo } = draft.longer;
    if (values.length < 2) return problem('chooseColumns');
    if (!namesTo.trim() || !valuesTo.trim() || namesTo.trim() === valuesTo.trim()) return problem('sameNames');
    return { problem: '', result: toLong(dataset, { ...draft.longer, namesTo: namesTo.trim(), valuesTo: valuesTo.trim(), name }, core.value) };
  }
  if (op.value === 'wider') {
    const { ids, names, values, prefix, rule } = draft.wider;
    if (!ids.length || !names.length || !values.length) return problem('chooseColumns');
    const result = toWide(dataset, { ids, names, values, prefix, rule: rule || null, name }, core.value);
    return { problem: result.dataset ? '' : T.value(result.duplicates.count ? 'chooseRule' : 'noRows'), result };
  }
  if (op.value === 'summary') {
    const { groups, values, stats } = draft.summary;
    if (!groups.length) return problem('chooseColumns');
    if (values.length && !stats.length) return problem('chooseStats');
    const result = toSummary(dataset, { groups, values, stats: SUMMARY_STATS.filter((stat) => stats.includes(stat)), statNames: Object.fromEntries(SUMMARY_STATS.map((stat) => [stat, T.value('stat.' + stat)])), countName: T.value('countName'), name }, core.value);
    return { problem: result.dataset ? '' : T.value('noRows'), result };
  }
  const { other, keys, keep, reading } = draft.join;
  if (reading) return problem('reading');
  if (!other) return problem('chooseFile');
  if (keys.some((pair) => !pair[0] || !pair[1])) return problem('chooseColumns');
  const result = joined(dataset, other, { keys, keep, name }, core.value);
  return { problem: result.matched ? '' : T.value('noMatch'), result };
});
const result = computed(() => outcome.value.result);
// One column for each of many categories soon makes more of them than the worksheet takes.
const tooWide = computed(() => {
  const n = result.value?.dataset?.variables.length ?? 0;
  return n > MAX_COLUMNS && n > variables.value.length ? T.value('tooManyColumns', { n: n.toLocaleString(props.locale), max: MAX_COLUMNS.toLocaleString(props.locale) }) : '';
});
const next = computed(() => (outcome.value.problem || tooWide.value ? null : result.value?.dataset ?? null));
const replaces = computed(() => !['rows', 'columns'].includes(op.value));
const notes = computed(() => {
  const made = result.value;
  if (!made) return [];
  const list = [];
  if (op.value === 'wider') {
    if (made.skipped) list.push(['skippedWide', { n: made.skipped }]);
    if (made.lost.length) list.push(['lost', { names: made.lost.join(', ') }]);
  }
  if (op.value === 'summary' && made.skipped) list.push(['skippedSummary', { n: made.skipped }]);
  if (op.value === 'join') {
    list.push(['matched', { n: made.matched, total: props.dataset.rows.length }]);
    for (const side of ['unmatched', 'extra']) if (made[side].count) list.push([side, { n: made[side].count, examples: made[side].examples.join(' / ') }]);
    if (made.repeated) list.push(['repeatedKeys', { n: made.repeated }]);
  }
  if (props.dataset.rowFilter?.expression?.trim()) list.push(['filterEnds', {}]);
  return replaces.value ? list.map(([key, values]) => T.value(key, values)) : [];
});
const count = computed(() => (op.value === 'rows' ? rowsToDelete.value.size : draft.columns.length));
function submit() {
  if (next.value) emit('apply', { op: op.value, dataset: next.value, count: count.value });
}
</script>

<template>
  <dialog ref="element" class="transform-dialog reshape-dialog m-auto rounded-xl border border-line bg-surface p-0 font-sans text-fg" aria-labelledby="reshape-title" @cancel.prevent="emit('close')">
    <form v-if="open" class="transform-layout" :data-chosen="chosen ? '' : undefined" @submit.prevent="submit">
      <header>
        <h2 id="reshape-title">{{ T('open') }}</h2>
        <button type="button" class="ui-button ui-button--secondary" @click="emit('close')">{{ T('close') }}</button>
      </header>
      <nav class="transform-operations" :aria-label="T('operations')">
        <button v-for="item in OPERATIONS" :key="item" type="button" :data-operation="item" :aria-current="item === op ? 'true' : undefined" @click="chooseOperation(item)">
          <strong>{{ T('op.' + item) }}</strong><small>{{ T(`op.${item}.note`) }}</small></button>
      </nav>
      <div class="transform-body">
        <div ref="settings" class="transform-settings" tabindex="-1" role="group" :aria-label="T('op.' + op)">
          <button type="button" class="transform-back ui-button ui-button--text" @click="chosen = false"><AppIcon name="previous" /> {{ T('back') }}</button>
          <header class="transform-heading"><h3>{{ T('op.' + op) }}</h3><p class="transform-note">{{ T(`op.${op}.about`) }}</p></header>

          <template v-if="op === 'rows'">
            <fieldset class="transform-choices">
              <legend>{{ T('which') }}</legend>
              <label v-for="by in ['missing', 'repeated', 'condition', 'pick']" :key="by"><input v-model="draft.rows.by" type="radio" name="reshape-rows" :value="by"> {{ T('rows.' + by) }}</label>
            </fieldset>
            <template v-if="draft.rows.by === 'missing'">
              <ColumnListPicker id="reshape-missing" v-model="draft.rows.missing" :dataset="dataset" :locale="locale" kind="anyColumn" :label="T('missingIn')" :hint="T('missingHint')" required />
              <div class="transform-choices is-list" role="radiogroup" :aria-label="T('rows.missing')">
                <label v-for="how in ['any', 'all']" :key="how"><input v-model="draft.rows.how" type="radio" name="reshape-how" :value="how"> {{ T('missing.' + how) }}</label>
              </div>
            </template>
            <ColumnListPicker v-else-if="draft.rows.by === 'repeated'" id="reshape-repeated" v-model="draft.rows.repeated" :dataset="dataset" :locale="locale" kind="anyColumn" :label="T('repeatedIn')" :hint="T('repeatedHint')" required />
            <ExpressionSettings v-else-if="draft.rows.by === 'condition'" v-model="draft.rows.condition" :locale="locale" :variables="variables" :problem="conditionProblem" :label="T('condition')" :hint="T('conditionHint')" />
            <RowPicker v-else v-model="draft.rows.picked" :locale="locale" :dataset="dataset" />
          </template>

          <ColumnListPicker v-else-if="op === 'columns'" id="reshape-columns" v-model="draft.columns" :dataset="dataset" :locale="locale" kind="anyColumn" :label="T('columnsToDelete')" required />

          <template v-else-if="op === 'longer'">
            <ColumnListPicker id="reshape-long-values" v-model="draft.longer.values" :dataset="without(draft.longer.ids)" :locale="locale" kind="anyColumn" :min="2" :label="T('longValues')" :hint="T('longValuesHint')" required />
            <ColumnListPicker id="reshape-long-ids" v-model="draft.longer.ids" :dataset="without(draft.longer.values)" :locale="locale" kind="anyColumn" :label="T('idColumns')" :hint="T('idHintLong')" />
            <p v-if="longRepeated" class="transform-problem" role="status">{{ T('repeatedIds', { example: longRepeated }) }}</p>
            <div class="transform-pair">
              <label class="transform-field">{{ T('namesTo') }}<input id="reshape-names-to" v-model="draft.longer.namesTo" class="transform-input" type="text" autocomplete="off"></label>
              <label class="transform-field">{{ T('valuesTo') }}<input id="reshape-values-to" v-model="draft.longer.valuesTo" class="transform-input" type="text" autocomplete="off"></label>
            </div>
            <div class="transform-choices is-list">
              <label v-if="longOthers.length"><input v-model="draft.longer.others" type="checkbox"> {{ T('keepOthers', { names: namesOf(longOthers.map(({ id }) => id)) }) }}</label>
              <label><input v-model="draft.longer.dropMissing" type="checkbox"> {{ T('dropMissing') }}</label>
            </div>
          </template>

          <template v-else-if="op === 'wider'">
            <ColumnListPicker id="reshape-wide-ids" v-model="draft.wider.ids" :dataset="without(draft.wider.names, draft.wider.values)" :locale="locale" kind="columns" :label="T('idColumns')" :hint="T('idHintWide')" required />
            <ColumnListPicker id="reshape-wide-names" v-model="draft.wider.names" :dataset="without(draft.wider.ids, draft.wider.values)" :locale="locale" kind="factors" :label="T('wideNames')" :hint="T('wideNamesHint')" required />
            <ColumnListPicker id="reshape-wide-values" v-model="draft.wider.values" :dataset="without(draft.wider.ids, draft.wider.names)" :locale="locale" kind="columns" :label="T('wideValues')" :hint="T('wideValuesHint')" required />
            <div class="transform-choices is-list"><label><input v-model="draft.wider.prefix" type="checkbox"> {{ T('prefix') }}</label></div>
            <div v-if="result?.duplicates?.count" class="transform-field">
              <p class="transform-problem" role="status">{{ T('duplicates', { n: result.duplicates.count, example: result.duplicates.example }) }}</p>
              <label for="reshape-rule">{{ T('rule') }}</label>
              <select id="reshape-rule" v-model="draft.wider.rule" class="transform-input"><option value="">—</option><option v-for="rule in rules" :key="rule" :value="rule">{{ T((['first', 'last', 'concat'].includes(rule) ? 'rule.' : 'stat.') + rule) }}</option></select>
            </div>
          </template>

          <template v-else-if="op === 'summary'">
            <ColumnListPicker id="reshape-groups" v-model="draft.summary.groups" :dataset="without(draft.summary.values)" :locale="locale" kind="columns" :label="T('groups')" :hint="T('groupsHint')" required />
            <ColumnListPicker id="reshape-summary-values" v-model="draft.summary.values" :dataset="without(draft.summary.groups)" :locale="locale" kind="variables" :label="T('summaryValues')" :hint="T('summaryValuesHint')" />
            <fieldset v-if="draft.summary.values.length" class="transform-choices">
              <legend>{{ T('stats') }}</legend>
              <label v-for="stat in SUMMARY_STATS" :key="stat"><input v-model="draft.summary.stats" type="checkbox" :value="stat"> {{ T('stat.' + stat) }}</label>
            </fieldset>
          </template>

          <JoinSettings v-else v-model="draft.join" :locale="locale" :dataset="dataset" />
        </div>
        <div class="transform-preview" aria-live="off">
          <template v-if="op === 'rows'">
            <TablePreview v-if="deletedRows.length" :locale="locale" :title="`${T('which')} (${deletedRows.length})`" :variables="variables" :rows="deletedRows" :size="false" />
            <TablePreview v-if="next" :locale="locale" :title="T('after')" :variables="next.variables" :rows="next.rows" />
          </template>
          <template v-else>
            <TablePreview :locale="locale" :title="T('now')" :variables="variables" :rows="dataset.rows" :shown="5" />
            <ul v-if="notes.length" class="reshape-notes" role="status"><li v-for="note in notes" :key="note">{{ note }}</li></ul>
            <TablePreview v-if="next" :locale="locale" :title="T('after')" :variables="next.variables" :rows="next.rows" :shown="10" />
          </template>
          <p v-if="!next" class="transform-note">{{ T('waiting') }}</p>
        </div>
      </div>
      <footer>
        <p id="reshape-hint" class="transform-note" role="status">{{ outcome.problem || tooWide || T(replaces ? 'replaces' : 'canUndo') }}</p>
        <button type="submit" class="ui-button ui-button--primary transform-submit" :disabled="!next" aria-describedby="reshape-hint">{{ replaces ? T('replace') : T(op === 'rows' ? 'deleteRows' : 'deleteColumns', { n: count }) }}</button>
      </footer>
    </form>
  </dialog>
</template>

<style src="../styles/transform-dialog.css"></style>
<style scoped>
.reshape-notes { margin: 0; padding: 10px 14px 10px 30px; border-left: 4px solid var(--theme-brand-primary); background: var(--theme-bg-primary); font-size: 14px; line-height: 1.6; list-style: disc; overflow-wrap: anywhere; }
</style>
