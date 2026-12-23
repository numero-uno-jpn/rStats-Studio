<script setup>
// "New column from the data" (docs/UI_SPECIFICATION.ja.md §39): what to do on the left, its settings in the middle, and on
// the right what comes out, beside what was there. The original column is never changed. The same dialog changes how a
// column was made (`request.editId`). Emits 'create' ([{ name, recipe }]), 'update' (id, { name, recipe }) or 'close'.
import { computed, nextTick, reactive, ref, shallowRef, watch } from 'vue';
import AnalysisVariablePicker from './AnalysisVariablePicker.vue';
import AppIcon from './AppIcon.vue';
import ColumnListPicker from './ColumnListPicker.vue';
import CombineSettings from './transforms/CombineSettings.vue';
import CutSettings from './transforms/CutSettings.vue';
import DateSettings from './transforms/DateSettings.vue';
import ExpressionSettings from './transforms/ExpressionSettings.vue';
import NumberSettings from './transforms/NumberSettings.vue';
import ParseSettings from './transforms/ParseSettings.vue';
import RecodeSettings from './transforms/RecodeSettings.vue';
import TotalSettings from './transforms/TotalSettings.vue';
import TransformPreview from './transforms/TransformPreview.vue';
import { rowFilterMessages } from '../i18n/app-copy.js';
import { TRANSFORM_OPERATIONS, groupLabels, transformText } from '../i18n/data-transform.js';
import { isUserMissing, orderedLevels } from '../services/data-definitions.js';
import { compileRowExpression } from '../services/row-filter.js';
import { dayMonthOrder, looksLikeDates, readDate } from '../services/transforms/dates.js';
import { decimalSign } from '../services/transforms/number-text.js';
import { computeDerived, dependentsOf, loadCore } from '../services/transforms/derived-columns.js';
import { numberOf, suggestBreaks } from '../services/transforms/operations.js';

const props = defineProps({
  open: { type: Boolean, default: false },
  dataset: { type: Object, required: true },
  locale: { type: String, required: true },
  request: { type: Object, default: () => ({}) }, // { op, variableId, suggested: only the selected column, not one asked for } or { editId }
});
const emit = defineEmits(['create', 'update', 'close']);
const T = computed(() => transformText(props.locale));
const OPERATIONS = TRANSFORM_OPERATIONS;
const SEVERAL_INTO_ONE = ['total', 'combine'];
const isNumeric = (variable) => ['number', 'integer'].includes(variable?.type);

const element = ref(null);
const settings = ref(null);
const core = shallowRef(null);
const op = ref('number');
const chosen = ref(false); // on a narrow screen: the operations first, then the settings
const draft = reactive({});
let opener = null;

function begin() {
  const { op: wanted, variableId, editId } = props.request;
  Object.assign(draft, {
    source: '', sources: [], name: '', named: false, shownSource: '',
    number: { fn: 'log10', add: 0, from: 'days', to: 'years' },
    cut: { method: 'count', groups: 3, breaks: [], closed: 'left', style: 'words', own: [] },
    recode: { map: {}, others: 'keep', otherValue: '' },
    expression: '',
    items: [], // the columns of a sum or a combination, in order
    total: { stat: 'sum', reversed: [], low: null, high: null, need: null },
    combine: { separator: ' × ', incomplete: 'missing' },
    dates: { first: { id: '', format: 'auto' }, second: { id: '', format: 'auto' }, source: 'column', date: '', time: '', unit: 'days', method: '1-2', whole: true },
    parse: { decimal: null },
  });
  const edited = props.dataset.variables.find((variable) => variable.id === editId);
  if (edited) {
    const { op: made, sources, params } = edited.derivedFrom;
    op.value = made;
    draft.source = sources[0] ?? '';
    draft.sources = sources.slice(0, 1);
    draft.name = edited.name;
    draft.named = true;
    if (made === 'number') Object.assign(draft.number, params);
    if (made === 'recode') draft.recode = { map: { ...params.map }, others: params.others, otherValue: params.otherValue };
    if (made === 'expression') draft.expression = params.expression;
    if (SEVERAL_INTO_ONE.includes(made)) draft.items = sources.slice();
    if (made === 'total') draft.total = { ...params, reversed: params.reversed.slice(), need: params.need < sources.length ? params.need : null };
    if (made === 'combine' || made === 'parse') draft[made] = { ...params };
    if (made === 'dates') {
      const { constant, formats, unit, method, whole } = params;
      const [, date, time] = /^(\S*-\S*)?\s*(\S*:\S*)?$/.exec(constant ?? '');
      const column = (i) => ({ id: sources[i] ?? '', format: formats[i] ?? 'auto' });
      draft.dates = { first: column(0), second: column(1), source: constant === null ? 'column' : 'constant', date: date ?? '', time: time ?? '', unit, method, whole };
    }
    if (made === 'cut') {
      const { breaks, labels, closed, style = 'words' } = params;
      const kept = style !== 'own' && groupLabels(props.locale, breaks, closed, style).join('\n') === labels.join('\n');
      draft.cut = { method: 'manual', groups: breaks.length + 1, breaks: breaks.slice(), closed, style: kept ? style : 'own', own: labels.slice() };
    }
  } else {
    const variable = choices.value.find((item) => item.id === variableId);
    op.value = wanted ?? (variable && !isNumeric(variable) ? 'recode' : 'number');
    draft.source = variable?.id ?? '';
    draft.sources = isNumeric(variable) ? [variable.id] : [];
    carryOver(op.value);
  }
  chosen.value = Boolean(wanted || edited);
}
watch(() => props.open, async (open) => {
  if (open) {
    opener = document.activeElement;
    begin();
    loadCore().then((loaded) => { core.value = loaded; });
    await nextTick();
    if (!element.value.open) element.value.showModal();
  } else if (element.value?.open) {
    element.value.close();
    if (opener?.isConnected) opener.focus();
  }
});

// ---------- the columns ----------
const editId = computed(() => props.request.editId ?? null);
const choices = computed(() => {
  const own = editId.value ? dependentsOf(props.dataset.variables, editId.value) : new Set();
  return props.dataset.variables.filter((variable) => !variable.excluded && variable.id !== editId.value && !own.has(variable.id));
});
const columnsFor = computed(() => {
  const numbers = choices.value.filter(isNumeric);
  const dates = props.open ? choices.value.filter((variable) => looksLikeDates(props.dataset.rows.map((row) => row[variable.name]))) : [];
  return { number: numbers, cut: numbers, total: numbers.filter((variable) => variable.role !== 'id'), parse: choices.value.filter((variable) => !isNumeric(variable)), dates, recode: choices.value, combine: choices.value, expression: choices.value };
});
const offered = computed(() => columnsFor.value[op.value]);
/** Why an operation cannot be used with these data; '' when it can. */
const NEEDS = { number: [1, 'needsNumbers'], cut: [1, 'needsNumbers'], total: [2, 'needsTwoNumbers'], parse: [1, 'needsText'], dates: [1, 'needsDates'], combine: [2, 'needsTwoColumns'] };
const lacks = (item) => (NEEDS[item] && columnsFor.value[item].length < NEEDS[item][0] ? T.value(NEEDS[item][1]) : '');
const variableOf = (id) => choices.value.find((variable) => variable.id === id);
const several = computed(() => op.value === 'number' && !editId.value);
function carryOver(next) {
  const usable = (id) => columnsFor.value[next].some((variable) => variable.id === id);
  if (SEVERAL_INTO_ONE.includes(next)) {
    draft.items = draft.items.filter(usable);
    if (!draft.items.length) draft.items = (draft.sources.length > 1 ? draft.sources : [draft.source]).filter((id) => usable(id) && !(props.request.suggested && id === props.request.variableId));
  } else if (next === 'dates') {
    if (!draft.dates.first.id && usable(draft.source)) draft.dates = { ...draft.dates, first: { id: draft.source, format: 'auto' } };
  } else if (!usable(draft.source)) draft.source = '';
}
function chooseOperation(next) {
  // The column chosen so far goes along, where the operation can use it.
  if (several.value) { if (draft.sources.length && !draft.sources.includes(draft.source)) [draft.source] = draft.sources; }
  op.value = next;
  if (next === 'number' && !draft.sources.includes(draft.source)) draft.sources = isNumeric(variableOf(draft.source)) ? [draft.source] : [];
  carryOver(next);
  chosen.value = true;
  nextTick(() => settings.value?.focus({ preventScroll: true }));
}
const valuesOf = (variable) => props.dataset.rows.map((row) => (isUserMissing(variable, row[variable.name]) ? null : row[variable.name]));
const shownId = computed(() => (several.value ? (draft.sources.includes(draft.shownSource) ? draft.shownSource : draft.sources[0]) : draft.source));
const source = computed(() => variableOf(shownId.value) ?? null);
const sourceValues = computed(() => (source.value ? valuesOf(source.value) : []));

// ---------- the settings of each operation ----------
// `core` through a getter: a shallowRef among the sources would run this every time, equal values or not.
watch([() => core.value, op, () => draft.source, () => draft.cut?.method, () => draft.cut?.groups, () => draft.cut?.closed], () => {
  if (!core.value || op.value !== 'cut' || !source.value || draft.cut.method === 'manual') return;
  const breaks = suggestBreaks(sourceValues.value, draft.cut.method, draft.cut.groups, core.value, draft.cut.closed);
  const { style, own } = draft.cut;
  draft.cut = { ...draft.cut, breaks, ...(style === 'own' && own.length !== breaks.length + 1 ? { style: 'words' } : {}) };
});
const cutLabels = computed(() => (draft.cut.style === 'own' ? Array.from({ length: draft.cut.breaks.length + 1 }, (_, i) => draft.cut.own[i] ?? '') : groupLabels(props.locale, draft.cut.breaks, draft.cut.closed, draft.cut.style)));
const cutProblem = computed(() => {
  const { breaks } = draft.cut;
  if (!breaks.length || breaks.some((value, i) => !Number.isFinite(value) || (i > 0 && value <= breaks[i - 1]))) return T.value('badCuts');
  if (cutLabels.value.some((name) => !name.trim())) return T.value('groupName', { n: cutLabels.value.findIndex((name) => !name.trim()) + 1 }) + '?';
  return new Set(cutLabels.value).size < cutLabels.value.length ? T.value('sameNames') : '';
});
const moveBreak = ({ index, value }) => { draft.cut = { ...draft.cut, method: 'manual', breaks: draft.cut.breaks.map((item, i) => (i === index ? value : item)) }; };

const counts = computed(() => {
  if (op.value !== 'recode' || !source.value) return [];
  const found = new Map();
  for (const value of sourceValues.value) if (value !== null && value !== undefined && value !== '') found.set(String(value), (found.get(String(value)) ?? 0) + 1);
  return orderedLevels(source.value, sourceValues.value).map((value) => ({ value, count: found.get(value) }));
});
watch(() => draft.source, (id, previous) => { if (previous && op.value === 'recode') draft.recode = { ...draft.recode, map: {} }; });
// Numbers stay numbers when every new value is one.
const recodeNumeric = computed(() => {
  const { map, others, otherValue } = draft.recode;
  const results = counts.value.map(({ value }) => (Object.hasOwn(map, value) ? map[value] : others === 'keep' ? value : others === 'missing' ? null : otherValue)).filter((text) => text !== null && text !== '');
  return results.length > 0 && results.every((text) => numberOf(text) !== null) && (isNumeric(source.value) || Object.keys(map).length > 0);
});

// Several columns into one.
const items = computed(() => draft.items.map(variableOf).filter(Boolean));
const itemNumbers = computed(() => (op.value === 'total' ? new Map(items.value.map((variable) => [variable.id, valuesOf(variable).map(numberOf).filter((value) => value !== null)])) : new Map()));
const range = computed(() => {
  const all = [...itemNumbers.value.values()].flat();
  return { low: draft.total.low ?? all.reduce((a, b) => Math.min(a, b), Infinity), high: draft.total.high ?? all.reduce((a, b) => Math.max(a, b), -Infinity) };
});
const reversedItems = computed(() => draft.total.reversed.filter((id) => itemNumbers.value.has(id)));
const outsideRange = computed(() => reversedItems.value.flatMap((id) => itemNumbers.value.get(id)).filter((value) => value < range.value.low || value > range.value.high).length);
const neededAnswers = computed(() => Math.min(draft.total.need ?? items.value.length, items.value.length));
// Two combinations that become the same text: "a_b" + "c" and "a" + "b_c".
const combineClash = computed(() => {
  if (op.value !== 'combine' || items.value.length < 2) return false;
  const columns = items.value.map(valuesOf);
  const found = new Map();
  return props.dataset.rows.some((_, index) => {
    const parts = columns.map((values) => values[index] ?? '').map(String);
    if (draft.combine.incomplete === 'missing' && parts.includes('')) return false;
    const [text, key] = [parts.filter((part) => part !== '').join(draft.combine.separator), JSON.stringify(parts)];
    if (!found.has(text)) found.set(text, key);
    return found.get(text) !== key;
  });
});

// Two dates: (1) is a column, (2) a column or a constant.
const dateColumns = computed(() => {
  const { first, second, source: from } = draft.dates;
  return [first, ...(from === 'column' ? [second] : [])].map(({ id, format }) => {
    const variable = variableOf(id);
    if (!variable) return null;
    const values = valuesOf(variable).filter((value) => value !== null && value !== undefined && value !== '');
    // Dates such as 5/12/2023: the other values of the column may tell which number is the day.
    const found = format === 'auto' ? dayMonthOrder(values) : null;
    const used = found ? found.order ?? (props.locale === 'en' ? 'mdy' : 'dmy') : format;
    const dates = values.map((value) => readDate(value, used));
    const iso = ({ ms, time }) => { const text = new Date(ms).toISOString(); return time ? text.slice(11, 16) : text.slice(0, 10) + (text.slice(11, 16) === '00:00' ? '' : ' ' + text.slice(11, 16)); };
    // How a value was understood, where it is written in another way.
    const at = dates.findIndex((date, i) => date && iso(date) !== String(values[i]));
    return {
      variable, format: used, time: Boolean(dates.find(Boolean)?.time), read: dates.filter(Boolean).length, total: values.length, ambiguous: Boolean(found && !found.order),
      example: at < 0 ? '' : `${values[at]} → ${iso(dates[at])}`,
    };
  });
});
const dateConstant = computed(() => (draft.dates.source === 'constant' ? [draft.dates.date, draft.dates.time].filter(Boolean).join(' ') : null));
const constantProblem = computed(() => {
  const [first] = dateColumns.value;
  if (!dateConstant.value || !first?.read) return '';
  if (!first.time && !draft.dates.date) return T.value('constantNeedsDate');
  return first.time && draft.dates.date ? T.value('constantNeedsTime') : '';
});
const dateNames = computed(() => [0, 1].map((i) => dateColumns.value[i]?.variable.name ?? (i === 1 && dateConstant.value ? dateConstant.value : T.value('dateTime', { n: i + 1 }))));
const decimal = computed(() => draft.parse.decimal ?? decimalSign(op.value === 'parse' ? sourceValues.value : []));

const expressionCheck = computed(() => {
  if (op.value !== 'expression' || !draft.expression.trim() || !core.value) return { columns: [], error: null };
  try {
    return { columns: compileRowExpression(draft.expression, choices.value, { rows: props.dataset.rows, core: core.value }).columns, error: null };
  } catch (error) { return { columns: [], error }; }
});

// ---------- the recipe and what it gives ----------
const recipeFor = (id) => {
  if (op.value === 'number') {
    const { fn, add, from, to } = draft.number;
    return { op: 'number', sources: [id], params: { fn, ...(['log10', 'ln', 'log2'].includes(fn) && add ? { add } : {}), ...(fn === 'timeUnit' ? { from, to } : {}) } };
  }
  if (op.value === 'cut') return { op: 'cut', sources: [id], params: { breaks: draft.cut.breaks.slice(), labels: cutLabels.value.map((name) => name.trim()), closed: draft.cut.closed, style: draft.cut.style } };
  if (op.value === 'recode') return { op: 'recode', sources: [id], params: { map: { ...draft.recode.map }, others: draft.recode.others, otherValue: draft.recode.otherValue, numeric: recodeNumeric.value } };
  if (op.value === 'parse') return { op: 'parse', sources: [id], params: { decimal: decimal.value } };
  if (op.value === 'total') return { op: 'total', sources: items.value.map((variable) => variable.id), params: { stat: draft.total.stat, reversed: reversedItems.value.slice(), ...(reversedItems.value.length ? range.value : { low: null, high: null }), need: neededAnswers.value } };
  if (op.value === 'combine') return { op: 'combine', sources: items.value.map((variable) => variable.id), params: { ...draft.combine } };
  if (op.value === 'dates') {
    const { unit, method, whole } = draft.dates;
    return { op: 'dates', sources: dateColumns.value.map(({ variable }) => variable.id), params: { constant: dateConstant.value, formats: dateColumns.value.map(({ format }) => format), unit, method, whole } };
  }
  return { op: 'expression', sources: expressionCheck.value.columns.map((name) => choices.value.find((variable) => variable.name === name).id), params: { expression: draft.expression.trim() } };
};
const recodeEmpty = computed(() => op.value === 'recode' && !Object.keys(draft.recode.map).length && draft.recode.others === 'keep');
/** What is still to be chosen; '' when the new column can be computed. */
const unchosen = computed(() => {
  if (op.value === 'expression') return '';
  if (SEVERAL_INTO_ONE.includes(op.value)) return items.value.length < 2 ? T.value('chooseTwo') : '';
  if (op.value === 'dates') {
    const missing = dateColumns.value.findIndex((column) => !column);
    if (missing >= 0) return T.value('chooseDate', { n: missing + 1 });
    return dateConstant.value === '' ? T.value('chooseConstant') : constantProblem.value;
  }
  return source.value ? '' : T.value('chooseColumn');
});
const outcome = computed(() => {
  if (!core.value || !props.open) return { result: null, error: null };
  if (op.value === 'expression') { if (!draft.expression.trim() || expressionCheck.value.error) return { result: null, error: expressionCheck.value.error }; }
  else if (unchosen.value || (op.value === 'cut' && cutProblem.value)) return { result: null, error: null };
  try { return { result: computeDerived(recipeFor(shownId.value), props.dataset, core.value), error: null }; } catch (error) {
    if (!error.code) throw error;
    return { result: null, error };
  }
});
const expressionProblem = computed(() => {
  const { error } = outcome.value;
  if (!error) return '';
  const copy = rowFilterMessages[props.locale] || rowFilterMessages.en;
  const fill = (text, values) => text.replace(/\{(\w+)\}/g, (_, key) => values[key] ?? '');
  return fill(copy.errorAt, { position: error.position + 1 }) + fill(copy[error.code] || error.code, { detail: error.detail });
});
const previewSources = computed(() => {
  const variables = op.value === 'expression' ? expressionCheck.value.columns.map((name) => choices.value.find((variable) => variable.name === name))
    : SEVERAL_INTO_ONE.includes(op.value) ? items.value : op.value === 'dates' ? dateColumns.value.filter(Boolean).map(({ variable }) => variable) : source.value ? [source.value] : [];
  return variables.map((variable) => {
    const values = valuesOf(variable);
    return { name: variable.name, values, numeric: isNumeric(variable) && op.value !== 'recode', levels: orderedLevels(variable, values) };
  });
});

// ---------- the name ----------
const SUFFIX = { log10: 'log10', ln: 'ln', log2: 'log2', sqrt: 'sqrt', square: 'sq', reciprocal: 'inv', abs: 'abs', center: 'centered', standardize: 'z', divideSd: 'perSD', range01: '01', rank: 'rank' };
function freeName(wanted) {
  const taken = new Set(props.dataset.variables.map(({ name }) => name));
  let name = wanted;
  for (let n = 2; taken.has(name); n += 1) name = `${wanted}_${n}`;
  return name;
}
/** What the names begin with, without the number that follows: Q1, Q2 → Q. The first name when they have nothing in common. */
function commonStart(names) {
  if (!names.length) return '';
  let start = names[0];
  for (const item of names) while (!item.startsWith(start)) start = start.slice(0, -1);
  return start.replace(/[\s_.\-\d]+$/, '') || names[0];
}
const autoName = (id) => {
  if (op.value === 'expression') return freeName('computed_' + (props.dataset.variables.length + 1));
  if (op.value === 'total') return freeName(`${commonStart(items.value.map((variable) => variable.name))}_${T.value('suffix.' + draft.total.stat)}`);
  if (op.value === 'combine') return items.value.length ? freeName(items.value.map((variable) => variable.name).join('_')) : '';
  if (op.value === 'dates') return dateColumns.value[0] ? freeName([T.value('suffix.dates'), ...dateColumns.value.filter(Boolean).map(({ variable }) => variable.name), ...(draft.dates.source === 'constant' ? [T.value('suffix.constant')] : [])].join('_')) : '';
  const base = variableOf(id)?.name;
  if (!base) return '';
  const { fn, to } = draft.number;
  if (op.value === 'number') return freeName(`${base}_${fn === 'timeUnit' ? to : SUFFIX[fn]}`);
  if (op.value === 'parse') return freeName(`${base}_${T.value('suffix.parse')}`);
  return freeName(`${base}_${op.value === 'cut' ? T.value('suffix.groups', { n: draft.cut.breaks.length + 1 }) : T.value('suffix.recode')}`);
};
const severalNames = computed(() => (several.value && draft.sources.length > 1 ? draft.sources.map(autoName) : null));
const name = computed(() => (draft.named ? draft.name : autoName(shownId.value)));
const nameTaken = computed(() => !severalNames.value && props.dataset.variables.some((variable) => variable.id !== editId.value && variable.name === name.value.trim()));
const hint = computed(() => {
  if (outcome.value.result) return recodeEmpty.value ? T.value('noChange') : nameTaken.value ? T.value('nameTaken') : '';
  return unchosen.value;
});
const ready = computed(() => Boolean(outcome.value.result) && !recodeEmpty.value && (Boolean(severalNames.value) || (name.value.trim() && !nameTaken.value)));
function submit() {
  if (!ready.value) return;
  if (editId.value) emit('update', editId.value, { name: name.value.trim(), recipe: recipeFor(draft.source) });
  else emit('create', (severalNames.value ? draft.sources.map((id, i) => ({ name: severalNames.value[i], recipe: recipeFor(id) })) : [{ name: name.value.trim(), recipe: recipeFor(shownId.value) }]));
}
</script>

<template>
  <dialog ref="element" class="transform-dialog m-auto rounded-xl border border-line bg-surface p-0 font-sans text-fg" aria-labelledby="transform-title" @cancel.prevent="emit('close')">
    <form v-if="open" class="transform-layout" :data-chosen="chosen ? '' : undefined" @submit.prevent="submit">
      <header>
        <h2 id="transform-title">{{ editId ? T('editTitle', { name: draft.name }) : T('title') }}</h2>
        <button type="button" class="ui-button ui-button--secondary" @click="emit('close')">{{ T('close') }}</button>
      </header>
      <nav class="transform-operations" :aria-label="T('operations')">
        <button v-for="item in OPERATIONS" :key="item" type="button" :data-operation="item" :aria-current="item === op ? 'true' : undefined" :disabled="Boolean(lacks(item))" @click="chooseOperation(item)">
          <strong>{{ T('op.' + item) }}</strong><small>{{ lacks(item) || T(`op.${item}.note`) }}</small></button>
      </nav>
      <div class="transform-body">
        <div ref="settings" class="transform-settings" tabindex="-1" role="group" :aria-label="T('op.' + op)">
          <button type="button" class="transform-back ui-button ui-button--text" @click="chosen = false"><AppIcon name="previous" /> {{ T('back') }}</button>
          <header class="transform-heading"><h3>{{ T('op.' + op) }}</h3><p class="transform-note">{{ T(`op.${op}.about`) }}</p></header>
          <ColumnListPicker v-if="several" id="transform-sources" v-model="draft.sources" :dataset="{ ...dataset, variables: offered }" :locale="locale" :label="T('sources')" required />
          <ColumnListPicker v-else-if="SEVERAL_INTO_ONE.includes(op)" id="transform-items" :key="op" v-model="draft.items" :dataset="{ ...dataset, variables: offered }" :locale="locale" :label="T('sources')" :kind="op === 'combine' ? 'columns' : 'variables'" :min="2" required :order="op === 'combine' ? 'output' : ''" />
          <div v-else-if="!['expression', 'dates'].includes(op)" class="transform-field">
            <label for="transform-source">{{ T('source') }}</label>
            <AnalysisVariablePicker id="transform-source" v-model="draft.source" :variables="offered" :dataset="dataset" :locale="locale" :preview="false" />
          </div>
          <NumberSettings v-if="op === 'number'" v-model="draft.number" :locale="locale" />
          <CutSettings v-else-if="op === 'cut' && source" v-model="draft.cut" :locale="locale" :labels="cutLabels" :problem="draft.cut.breaks.length ? cutProblem : ''" />
          <RecodeSettings v-else-if="op === 'recode' && source" v-model="draft.recode" :locale="locale" :counts="counts" />
          <ParseSettings v-else-if="op === 'parse' && source" v-model="draft.parse" :locale="locale" :values="sourceValues" :decimal="decimal" />
          <TotalSettings v-else-if="op === 'total'" v-model="draft.total" :locale="locale" :columns="items" v-bind="reversedItems.length ? range : {}" :need="neededAnswers" :outside="outsideRange" />
          <CombineSettings v-else-if="op === 'combine'" v-model="draft.combine" :locale="locale" :clash="combineClash" />
          <DateSettings v-else-if="op === 'dates'" v-model="draft.dates" :locale="locale" :dataset="dataset" :variables="offered" :readings="{ first: dateColumns[0], second: dateColumns[1] ?? null }" :names="dateNames" :problem="constantProblem" />
          <ExpressionSettings v-else-if="op === 'expression'" v-model="draft.expression" :locale="locale" :variables="choices" :problem="expressionProblem" />
        </div>
        <div class="transform-preview" aria-live="off">
          <p v-if="!core" class="transform-note">{{ T('loading') }}</p>
          <template v-else>
            <label v-if="several && draft.sources.length > 1" class="transform-field">{{ T('before') }}
              <select class="transform-input" :value="shownId" @change="draft.shownSource = $event.target.value"><option v-for="id in draft.sources" :key="id" :value="id">{{ variableOf(id)?.name }}</option></select></label>
            <TransformPreview :core="core" :locale="locale" :sources="previewSources" :result="outcome.result" :result-name="severalNames ? autoName(shownId) : name" :breaks="op === 'cut' ? draft.cut.breaks : null"
              :draw-source="['number', 'cut', 'recode'].includes(op)" @move="moveBreak" />
          </template>
        </div>
      </div>
      <footer>
        <p v-if="severalNames" class="transform-names">{{ T('newNames', { names: severalNames.join(', ') }) }}</p>
        <label v-else class="transform-field">{{ T('newName') }}
          <input id="transform-name" class="transform-input" type="text" autocomplete="off" :value="name" :aria-invalid="nameTaken ? 'true' : 'false'" aria-describedby="transform-hint" @input="draft.name = $event.target.value; draft.named = true"></label>
        <p id="transform-hint" class="transform-note" :class="{ 'is-problem': nameTaken }" role="status">{{ hint || T('keepsSource') }}</p>
        <button type="submit" class="ui-button ui-button--primary transform-submit" :disabled="!ready">{{ editId ? T('saveChange') : severalNames ? T('addColumns', { n: severalNames.length }) : T('addColumn') }}</button>
      </footer>
    </form>
  </dialog>
</template>

<style scoped>
.transform-dialog { width: min(78rem, calc(100vw - 2rem)); max-width: none; max-height: none; overflow: hidden; box-shadow: 0 24px 60px var(--theme-shadow-large); }
.transform-dialog::backdrop { background: rgb(13 28 47 / 0.45); }
.transform-layout { display: grid; grid-template: auto minmax(0, 1fr) auto / 15rem minmax(0, 1fr); height: min(54rem, 90vh); }
.transform-layout > header, .transform-layout > footer { grid-column: 1 / -1; display: flex; align-items: center; gap: 12px 20px; padding: 14px 20px; }
.transform-layout > header { justify-content: space-between; border-bottom: 1px solid var(--theme-border); }
.transform-layout > header .ui-button { flex: none; white-space: nowrap; }
.transform-layout > header h2 { margin: 0; font-size: 20px; overflow-wrap: anywhere; }
.transform-layout > footer { border-top: 1px solid var(--theme-border); }
.transform-layout > footer .transform-field { flex: 0 1 20rem; }
.transform-layout > footer .transform-note { flex: 1; }
.transform-names { flex: 1; margin: 0; font-size: 14px; overflow-wrap: anywhere; }
.transform-operations { display: flex; flex-direction: column; gap: 4px; padding: 12px 8px; overflow-y: auto; border-right: 1px solid var(--theme-border); }
.transform-operations button { flex: none; padding: 10px 12px; border: 0; border-radius: 8px; background: none; color: var(--theme-text-primary); text-align: left; cursor: pointer; }
.transform-operations button:hover:not(:disabled) { background: var(--theme-btn-secondary-hover); }
.transform-operations button[aria-current] { background: var(--theme-bg-secondary); box-shadow: inset 3px 0 0 var(--theme-brand-primary); }
.transform-operations button:disabled { cursor: not-allowed; opacity: .6; }
.transform-operations strong { display: block; font-size: 15px; }
.transform-operations small { display: block; margin-top: 2px; color: var(--theme-text-secondary); font-size: 13px; line-height: 1.5; }
.transform-body { display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr); min-height: 0; }
.transform-settings, .transform-preview { display: flex; flex-direction: column; gap: 16px; min-width: 0; padding: 16px 20px 24px; overflow-y: auto; }
.transform-settings > :deep(*), .transform-preview > :deep(*) { flex: none; }
.transform-settings:focus { outline: none; }
.transform-heading { position: sticky; z-index: 2; top: -16px; margin: -16px -20px 0; padding: 16px 20px 10px; border-bottom: 1px solid var(--theme-border); background: var(--theme-bg-primary); }
.transform-heading h3 { margin: 0; font-size: 20px; }
.transform-preview { background: var(--theme-bg-secondary); }
.transform-back { display: none; align-self: flex-start; }
.transform-layout :deep(.transform-field) { display: flex; flex-direction: column; gap: 4px; min-width: 0; margin: 0; font-size: 14px; font-weight: 700; }
.transform-layout :deep(.transform-pair) { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 12rem), 1fr)); align-items: end; gap: 12px 16px; font-size: 14px; }
.transform-layout :deep(.transform-input) { box-sizing: border-box; min-height: 40px; padding: 6px 10px; border: 1px solid var(--theme-input-border); border-radius: 8px; background: var(--theme-input-bg); color: var(--theme-text-primary); font-size: 15px; font-weight: 400; }
.transform-layout :deep(.transform-input:focus-visible) { outline: 3px solid var(--dads-focus); outline-offset: 2px; }
.transform-layout :deep(.transform-input.is-number) { width: 9rem; font-variant-numeric: tabular-nums; }
.transform-layout :deep(.transform-note) { margin: 0; color: var(--theme-text-secondary); font-size: 14px; font-weight: 400; line-height: 1.6; }
.transform-layout :deep(.transform-problem), .transform-note.is-problem { margin: 0; color: var(--theme-error); font-size: 14px; font-weight: 400; }
.transform-layout :deep(h4) { margin: 0; color: var(--theme-text-secondary); font-size: 14px; font-weight: 700; }
.transform-layout :deep(legend) { margin-bottom: 6px; padding: 0; font-size: 14px; font-weight: 700; }
.transform-layout :deep(.transform-choices) { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 13rem), 1fr)); gap: 12px 16px; margin: 0; padding: 0; border: 0; }
.transform-layout :deep(.transform-choices label) { display: flex; align-items: center; gap: 8px; min-height: 34px; margin: 0; font-size: 15px; font-weight: 400; cursor: pointer; }
.transform-layout :deep(.column-list-options) { max-height: 13rem; overflow-y: auto; }
@media (max-width: 900px) {
  .transform-layout { grid-template: auto minmax(0, 1fr) auto / minmax(0, 1fr); height: calc(100dvh - 2rem); }
  .transform-body { display: none; }
  .transform-operations { border-right: 0; }
  .transform-layout[data-chosen] .transform-operations { display: none; }
  .transform-layout[data-chosen] .transform-body { display: block; overflow-y: auto; }
  .transform-settings, .transform-preview { overflow: visible; }
  .transform-heading { top: 0; margin-top: 0; padding-top: 4px; }
  .transform-back { display: inline-flex; }
  .transform-layout > footer { flex-wrap: wrap; padding: 10px 16px; }
  .transform-layout:not([data-chosen]) > footer { display: none; }
  .transform-layout > footer .transform-field { flex: 1 1 100%; }
  .transform-layout > footer .transform-note { flex: 1 1 10rem; font-size: 13px; }
}
</style>
