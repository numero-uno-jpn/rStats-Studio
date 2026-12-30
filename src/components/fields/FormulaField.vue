<script setup>
// What the model is, in a sentence, and what was added to the chosen columns: effects that depend on a column, curves. Choosing
// columns is enough for an ordinary model: what can be added, and the formula, are folded below. Each addition is decided in a small
// dialog of its own (ModelPartDialog.vue). `build` gives the formula of the chosen columns: the field follows the choice, and what was added
// stays while the columns change (services/model-formula.js followChoice). A formula that cannot be read as parts stays as it is.
import ColumnPages from '../ColumnPages.vue';
import { computed, nextTick, ref, watch } from 'vue';
import { modelText } from '../../i18n/model-content.js';
import { formulaAliases } from '../../services/analysisData.js';
import { columnCandidates } from '../../services/column-candidates.js';
import { orderedLevels } from '../../services/data-definitions.js';
import { coefficientCount, followChoice, fromTitles, hasProduct, readModel, sameModel, titlesOf, toTitles, withoutColumn, writeModel, written } from '../../services/model-formula.js';
import { settingsRestored } from '../../services/settings-restored.js';
import { usedRows } from '../../services/used-rows.js';
import ModelPartDialog from '../ModelPartDialog.vue';
import FormField from './FormField.vue';
import { fieldProps, useOption } from './use-option.js';

const props = defineProps({
  ...fieldProps,
  build: { type: Function, required: true },
  choose: { type: Function, default: null }, // takes the columns of a formula that was written
  // Whether `build` writes a column as factor(): { number, category } of the column.
  factor: { type: Function, default: ({ category }) => category },
  // Whether the analysis takes a column of numbers as categories although the formula does not say so
  coded: { type: Function, default: () => false },
  // The columns by their names in the formula: [{ name, title, column, variable }]; without them those of the data
  columns: { type: Array, default: null },
  additions: { type: Array, default: () => ['product', 'curve'] }, // what the result can answer
  slopes: { type: Boolean, default: false }, // whether a change may differ between the repeated people or sites
});
const emit = defineEmits(['update:modelValue']);
const { context, value, helpKey } = useOption(props, emit);
const locale = context.locale;
const M = computed(() => modelText(locale.value));
const columns = computed(() => props.columns ?? formulaAliases(context.dataset.value).map(({ variable, alias }) => ({ name: alias, title: variable.label || variable.name, column: variable.name, variable })));
const byName = computed(() => new Map(columns.value.map((column) => [column.name, column])));
const titles = computed(() => titlesOf(columns.value));
const titleOf = (name) => titles.value.get(name) ?? name.replace(/^«|»$/g, '');
const built = computed(() => props.build() ?? '');
const byHand = computed(() => Boolean(value.value.trim() && !sameModel(value.value, built.value)));
const model = computed(() => readModel(value.value));
const plainModel = computed(() => readModel(built.value));
const save = (next) => { value.value = writeModel(next); };

// ---- Following the choice of columns ----
// Did the field follow the choice before this change? While the columns change, a formula written by hand is written for the new
// ones first (composables/useAnalysisChoices.js) and can then read as the formula of the choice before.
let followed = true;
watch([value, built], () => { followed = !byHand.value; }, { immediate: true, flush: 'post' });
const WORD = /[\p{L}_.][\p{L}\p{N}._]*/gu;
// The choice by the columns themselves: the short names stand for other columns when one is added or deleted.
const choiceOf = (formula) => formula.replace(WORD, (name) => byName.value.get(name)?.variable.id ?? name);
const choice = computed(() => ({ formula: built.value, ids: choiceOf(built.value), names: columns.value.map(({ name, variable }) => `${name} ${variable.id}`).join('\n') }));
watch([choice, settingsRestored], ([now, restored], [was, before]) => {
  if (restored !== before || !now.formula) return;
  if (!value.value.trim() || (followed && sameModel(value.value, was.formula))) { value.value = now.formula; return; }
  if (!followed && now.ids !== was.ids && now.names === was.names && was.formula) value.value = followChoice(value.value, was.formula, now.formula) ?? value.value;
});

// ---- The columns of the model ----
const isMissing = (item) => item === null || item === undefined || item === '' || (typeof item === 'number' && Number.isNaN(item));
const rows = computed(() => usedRows(context.dataset.value));
const seen = computed(() => { void rows.value; void columns.value; return new Map(); });
function valuesOf(name) {
  if (!seen.value.has(name)) {
    const variable = byName.value.get(name)?.variable;
    const all = variable ? rows.value.map((row) => row[variable.name]).filter((item) => !isMissing(item)) : [];
    seen.value.set(name, { count: new Set(all).size, lowest: all.reduce((low, item) => Math.min(low, Number(item)), Infinity), levels: variable ? orderedLevels(variable, all).map(String) : [] });
  }
  return seen.value.get(name);
}
const numeric = (name) => ['number', 'integer'].includes(byName.value.get(name)?.variable.type);
const coded = (name) => { const { variable } = byName.value.get(name) ?? {}; return Boolean(variable) && props.coded(variable); };
// What a column enters as when it joins the model: as the form writes the ones chosen there.
function newTerm(name) {
  const { variable } = byName.value.get(name);
  const number = numeric(name);
  return { name, shape: props.factor({ number, category: !number || ['nominal', 'ordinal'].includes(variable.role) }) ? 'category' : 'line', args: '' };
}
const facts = (name) => ({ ...valuesOf(name), title: titleOf(name), numeric: numeric(name), number: numeric(name) && !coded(name) && (model.value?.terms.find((term) => term.name === name) ?? newTerm(name)).shape !== 'category' });

// ---- What it says ----
const outcome = computed(() => {
  const response = model.value?.response ?? '';
  // Several columns together: the time and the event, or the outcomes of a multivariate model.
  const several = /^(?:Surv|cbind)\((.*)\)$/.exec(response)?.[1].split(',').map((name) => titles.value.get(name.trim().replace(/^`|`$/g, '')) ?? toTitles(name.trim(), columns.value).replace(/`/g, ''));
  return several?.join(' / ') ?? titles.value.get(response) ?? toTitles(response, columns.value).replace(/`/g, '');
});
const names = computed(() => model.value?.terms.map((term) => term.name) ?? []);
const missing = computed(() => names.value.some((name) => !byName.value.has(name)));
const additions = computed(() => {
  if (!model.value) return [];
  const usual = new Map(plainModel.value?.terms.map((term) => [term.name, term.shape]));
  const { terms, products, strata, offsets, intercept, random } = model.value;
  return [
    ...products.map((pair, index) => ({
      key: `product ${pair.join(' ')}`, kind: 'product', pair, index, change: pair.length === 2,
      text: pair.length === 2 ? M.value('row.product', { a: titleOf(pair[0]), b: titleOf(pair[1]) }) : M.value('row.many', { names: pair.map(titleOf).join(' × ') }),
    })),
    ...terms.filter(({ name, shape }) => numeric(name) && shape !== (usual.get(name) ?? 'line')).map(({ name, shape }) => ({ key: `shape ${name}`, kind: 'shape', name, usual: usual.get(name) ?? 'line', change: true, text: M.value(`row.${shape}`, { a: titleOf(name) }) })),
    ...names.value.filter((name) => !byName.value.has(name)).map((name) => ({ key: `gone ${name}`, kind: 'gone', name, text: titleOf(name) })),
    ...(random.length && !simple.value ? [{ key: 'random', kind: 'random', text: M.value('row.random') }] : []),
    ...(intercept || plainModel.value?.intercept === false ? [] : [{ key: 'intercept', kind: 'intercept', text: M.value('row.intercept') }]),
    ...strata.map((name) => ({ key: `strata ${name}`, kind: 'strata', name, text: M.value('row.strata', { a: titleOf(name) }) })),
    ...offsets.filter((name) => !plainModel.value?.offsets.includes(name)).map((name) => ({ key: `offset ${name}`, kind: 'offsets', name, text: M.value('row.offset', { a: titleOf(name) }) })),
  ];
});
// Strata chosen in a field of their own are taken out there.
const removable = (item) => item.kind !== 'strata' || !plainModel.value?.strata.includes(item.name);
function remove(item) {
  const now = model.value;
  if (item.kind === 'product') save({ ...now, products: now.products.filter((_, i) => i !== item.index) });
  else if (item.kind === 'shape') setShape(item.name, item.usual);
  else if (item.kind === 'gone') save(withoutColumn(now, item.name));
  else if (item.kind === 'intercept') save({ ...now, intercept: true });
  else if (item.kind === 'random') save({ ...now, random: plainModel.value?.random ?? [] });
  else save({ ...now, [item.kind]: now[item.kind].filter((name) => name !== item.name) });
}
const setShape = (name, shape) => save({ ...model.value, terms: model.value.terms.map((term) => (term.name === name ? { ...term, shape, args: shape === 'category' ? term.args : '' } : term)) });
const size = computed(() => {
  if (!model.value || missing.value || !names.value.length) return null;
  const used = names.value.map((name) => byName.value.get(name).variable.name);
  const n = rows.value.filter((row) => used.every((name) => !isMissing(row[name]))).length;
  const k = coefficientCount(model.value, (name) => (facts(name).number ? null : facts(name).count));
  return n <= k ? { n, k } : null;
});

// ---- Repeated measurements ----
const groupOf = computed(() => plainModel.value?.random[0]?.groups[0] ?? '');
// The one part most people need: what differs between them, and perhaps how they change. The rest is shown as it is written.
const simple = computed(() => (model.value?.random.length === 1 && model.value.random[0].groups.length === 1 && model.value.random[0].groups[0] === groupOf.value && model.value.random[0].intercept ? model.value.random[0] : null));
const repeated = computed(() => {
  const group = byName.value.get(groupOf.value)?.variable;
  if (!group) return null;
  const people = new Map();
  for (const row of rows.value) if (!isMissing(row[group.name])) people.set(String(row[group.name]), [...(people.get(String(row[group.name])) ?? []), row]);
  return [...people.values()];
});
/** A column that takes three values or more in most of the people: otherwise there is no change of each to tell apart. */
const changesWithin = (name) => {
  const column = byName.value.get(name)?.variable.name;
  return repeated.value.filter((own) => new Set(own.map((row) => row[column]).filter((item) => !isMissing(item))).size > 2).length * 2 > repeated.value.length;
};
const slopeChoices = computed(() => (props.slopes && simple.value && repeated.value ? model.value.terms.filter(({ name, shape }) => simple.value.slopes.includes(name) || (shape === 'line' && facts(name).number && changesWithin(name))).map(({ name }) => name) : []));
function setSlope(name, on) {
  const { slopes } = simple.value;
  save({ ...model.value, random: [{ ...simple.value, slopes: on ? [...slopes, name] : slopes.filter((item) => item !== name) }] });
}
const groupProblem = computed(() => {
  if (!repeated.value || !names.value.length) return '';
  if (repeated.value.every((own) => own.length < 2)) return M.value('repeats.single', { g: titleOf(groupOf.value) });
  return repeated.value.length < 5 ? M.value('repeats.few', { g: titleOf(groupOf.value), n: repeated.value.length }) : '';
});

// ---- Adding ----
// The columns that could join, for the second column of a difference between effects.
const others = computed(() => {
  if (!model.value || !props.choose) return [];
  const taken = new Set([...names.value, ...(model.value.response.match(WORD) ?? []), ...model.value.strata, ...model.value.offsets, ...model.value.random.flatMap(({ groups }) => groups)]);
  const fit = new Set(columnCandidates(context.dataset.value, 'predictors', null).candidates.map(({ id }) => id));
  return columns.value.filter(({ name, variable }) => fit.has(variable.id) && !taken.has(name)).map(({ name }) => name);
});
const pairLeft = computed(() => props.additions.includes('product') && (others.value.length > 0 || names.value.some((a, i) => names.value.slice(i + 1).some((b) => !hasProduct(model.value, [a, b])))));
const straight = computed(() => (props.additions.includes('curve') ? model.value?.terms ?? [] : []).filter(({ name, shape }) => numeric(name) && !coded(name) && ['line', 'category'].includes(shape) && valuesOf(name).count > 2).map(({ name }) => name));
const dialog = ref(null); // { kind, names, current, index }
let opener = null;
function open(event, next) { opener = event.currentTarget; dialog.value = next; }
function change(event, item) {
  open(event, item.kind === 'product' ? { kind: 'product', names: names.value, others: others.value, current: { a: item.pair[0], b: item.pair[1] }, index: item.index } : { kind: 'shape', names: [item.name], current: { name: item.name } });
}
async function close() {
  dialog.value = null;
  await nextTick();
  if (opener?.isConnected) opener.focus(); else document.getElementById(`${props.id}-content`)?.focus();
}
async function take(part) {
  const { products } = model.value;
  if (dialog.value.kind === 'shape') setShape(part.name, part.shape);
  else {
    const joining = part.names.filter((name) => !names.value.includes(name));
    const terms = [...model.value.terms, ...joining.map(newTerm)];
    save({ ...model.value, terms, products: dialog.value.index === undefined ? [...products, part.names] : products.map((pair, i) => (i === dialog.value.index ? part.names : pair)) });
    if (joining.length) {
      props.choose(terms.map(({ name }) => byName.value.get(name).variable.id));
      await nextTick();
      // As the form writes them: with the order of the categories.
      const usual = new Map(plainModel.value?.terms.map((term) => [term.name, term]));
      if (joining.some((name) => usual.get(name)?.args)) save({ ...model.value, terms: model.value.terms.map((term) => (joining.includes(term.name) ? usual.get(term.name) ?? term : term)) });
    }
  }
  close();
}

// ---- The formula as text ----
const area = ref(null);
const text = ref('');
const kept = computed(() => toTitles(value.value, columns.value));
watch(kept, (now) => { text.value = now; }, { immediate: true });
const changed = computed(() => text.value !== kept.value);
const read = computed(() => fromTitles(text.value, columns.value));
const problems = computed(() => {
  if (!changed.value) return [];
  const { unknown, functions, open: unclosed } = read.value;
  return [
    ...(/^[^~]*[^~\s][^~]*~\s*[^~\s]/.test(text.value) ? [] : [M.value('text.tilde')]),
    ...(unclosed ? [M.value('text.open')] : []),
    ...(unknown.length ? [M.value('text.unknown', { names: unknown.join(', ') })] : []),
    ...(functions.length ? [M.value('text.functions', { names: functions.join(', ') })] : []),
  ];
});
const HOW = [['a + b', 'plus'], ['a:b', 'colon'], ['a * b', 'star'], ['a + I(a^2)', 'square'], ['factor(a)', 'factor'], ['log(a)', 'log'], ['a - 1', 'minus'], ['`Age (years)`', 'quote']];
async function insert(name) {
  const [from, to] = [area.value?.selectionStart ?? text.value.length, area.value?.selectionEnd ?? text.value.length];
  const word = written(titleOf(name));
  text.value = text.value.slice(0, from) + word + text.value.slice(to);
  await nextTick();
  area.value?.focus();
  area.value?.setSelectionRange(from + word.length, from + word.length);
}
function useText() {
  const formula = read.value.formula.trim();
  value.value = formula;
  const ids = readModel(formula)?.terms.map(({ name }) => byName.value.get(name)?.variable.id);
  if (ids?.length && ids.every(Boolean)) props.choose?.(ids);
}
</script>

<template>
  <FormField :id="id + '-content'" :label="M('title')" :help="helpKey" group>
    <div :id="id + '-content'" class="model-content" tabindex="-1">
      <template v-if="model">
        <p>{{ names.length ? M('say.plain', { y: outcome, list: names.map(titleOf).join(M('say.and')) }) : M('say.none') }}</p>
        <p v-if="names.length && simple">{{ M('say.repeats', { g: titleOf(groupOf) }) }}</p>
        <ul v-if="additions.length">
          <li v-for="item in additions" :key="item.key" :data-part="item.kind"><span>{{ item.text }}</span>
            <span class="model-row-actions">
              <button v-if="item.change" type="button" class="ui-button ui-button--text" :aria-label="`${M('change')}: ${item.text}`" @click="change($event, item)">{{ M('change') }}</button>
              <button v-if="removable(item)" type="button" class="ui-button ui-button--text model-remove" :aria-label="`${M('remove')}: ${item.text}`" @click="remove(item)">{{ M('remove') }}</button>
            </span>
          </li>
        </ul>
      </template>
      <p v-else-if="!value.trim()">{{ M('say.none') }}</p>
      <template v-else>
        <p role="status">{{ M('asText') }}</p>
        <p><code>{{ kept }}</code></p>
        <button type="button" class="ui-button ui-button--text model-plain" @click="value = built">{{ M('plain') }}</button>
      </template>
    </div>
    <div v-if="slopeChoices.length" class="model-slopes">
      <label v-for="name in slopeChoices" :key="name"><input type="checkbox" :checked="simple.slopes.includes(name)" :value="name" @change="setSlope(name, $event.target.checked)"> <span>{{ M('slope', { a: titleOf(name), g: titleOf(groupOf) }) }}</span></label>
      <p class="model-small">{{ M('slope.when') }}</p>
    </div>
    <p v-if="groupProblem" class="field-warning model-warning" role="status">{{ groupProblem }}</p>
    <p v-if="missing" class="field-warning model-warning" role="status">{{ M('gone') }}</p>
    <p v-else-if="size" class="field-warning model-warning" role="status">{{ M('tooMany', size) }}</p>
    <details v-if="value.trim() || (model && names.length && !missing)" class="model-more">
      <summary>{{ M('more') }}</summary>
      <div class="model-more-body">
        <div v-if="model && names.length && !missing" class="model-wishes" role="group" :aria-labelledby="id + '-wish'">
          <p class="model-ready"><span class="model-mark" aria-hidden="true">✓</span> {{ M(additions.length ? 'ready.added' : 'ready', { y: outcome }) }}</p>
          <strong v-if="pairLeft || straight.length" :id="id + '-wish'">{{ M('wish') }}</strong>
          <button v-if="pairLeft" type="button" class="model-wish model-add-product" @click="open($event, { kind: 'product', names, others })">
            <span class="model-mark" aria-hidden="true">＋</span>
            <span><b>{{ M('addProduct') }}</b><span class="model-small">{{ M('addProduct.example') }}</span></span>
          </button>
          <button v-if="straight.length" type="button" class="model-wish model-add-curve" @click="open($event, { kind: 'shape', names: straight })">
            <span class="model-mark" aria-hidden="true">＋</span>
            <span><b>{{ M('addCurve') }}</b><span class="model-small">{{ M('addCurve.example') }}</span></span>
          </button>
          <p v-if="pairLeft || straight.length" class="model-small">{{ M('wish.when') }}</p>
        </div>
        <details v-if="value.trim()" class="model-text">
          <summary>{{ M('formula') }}</summary>
          <textarea :id="id" ref="area" v-model="text" rows="3" spellcheck="false" autocomplete="off" :aria-label="M('text.label')" :aria-invalid="problems.length ? 'true' : undefined" :aria-describedby="problems.length ? id + '-problems' : undefined"></textarea>
          <ul v-if="problems.length" :id="id + '-problems'" class="model-problem" role="alert"><li v-for="problem in problems" :key="problem">{{ problem }}</li></ul>
          <div v-if="changed" class="model-add">
            <button type="button" class="ui-button ui-button--primary model-use-text" :disabled="problems.length > 0" @click="useText">{{ M('text.use') }}</button>
            <button type="button" class="ui-button ui-button--text" @click="text = kept">{{ M('text.undo') }}</button>
          </div>
          <strong>{{ M('text.columns') }}</strong>
          <ColumnPages v-slot="{ items }" :items="columns" :names-of="(column) => [column.name, titleOf(column.name)]" :locale="locale" height="12rem"><div class="model-names"><button v-for="column in items" :key="column.name" type="button" @click="insert(column.name)">{{ titleOf(column.name) }}</button></div></ColumnPages>
          <strong>{{ M('text.how') }}</strong>
          <dl><div v-for="[code, key] in HOW" :key="key"><dt><code>{{ code }}</code></dt><dd>{{ M(`text.how.${key}`) }}</dd></div></dl>
        </details>
      </div>
    </details>
    <ModelPartDialog v-if="dialog" :kind="dialog.kind" :names="dialog.names" :others="dialog.others" :current="dialog.current" :model="model" :facts="facts" :locale="locale" @close="close" @take="take" />
  </FormField>
</template>

<style scoped>
.model-content { padding: 10px 14px; border-left: 4px solid var(--theme-brand-primary); background: var(--theme-bg-secondary); font-size: 15px; line-height: 1.6; overflow-wrap: anywhere; }
.model-content p, .model-content ul, .model-add p, .model-text dl { margin: 0; padding: 0; }
.model-content ul { list-style: none; }
.model-content li { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0 12px; margin-top: 6px; padding-top: 6px; border-top: 1px solid var(--theme-border); }
.model-content li > span:first-child { flex: 1 1 12rem; }
.model-row-actions { display: inline-flex; gap: 4px; }
.model-small { color: var(--theme-text-secondary); font-size: 14px; }
.model-warning { margin: 8px 0 0; }
.model-add { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-top: 10px; }
.model-more { margin-top: 10px; border: 1px solid var(--theme-border); border-radius: 8px; }
.model-more > summary { min-height: 44px; padding: 10px 12px; font-size: 15px; line-height: 1.6; cursor: pointer; }
.model-more > summary:focus-visible { outline: 3px solid var(--dads-focus); outline-offset: 2px; }
.model-more-body { padding: 0 12px 12px; }
.model-wishes { display: grid; gap: 8px; margin-top: 4px; }
.model-wishes p { margin: 0; }
.model-wish { display: grid; grid-template-columns: 24px minmax(0, 1fr); gap: 10px; width: 100%; padding: 10px 14px; border: 1px solid var(--theme-input-border); border-radius: 8px; background: var(--theme-bg-primary); color: var(--theme-text-primary); font: inherit; font-size: 14px; line-height: 1.6; text-align: left; }
.model-wish b, .model-wish b ~ span { display: block; }
.model-wish b { font-size: 15px; }
.model-mark { color: var(--theme-brand-primary); font-size: 18px; font-weight: 700; text-align: center; }
.model-slopes { display: grid; gap: 6px; margin-top: 12px; font-size: 15px; line-height: 1.6; }
.model-slopes label { display: flex; gap: 8px; cursor: pointer; }
.model-slopes input { flex: none; width: 20px; height: 20px; margin: 2px 0 0; }
.model-slopes p { margin: 0; }
.model-ready { font-weight: 700; }
button.model-wish { cursor: pointer; }
button.model-wish:hover { background: var(--theme-btn-secondary-hover); }
button.model-wish:focus-visible { outline: 3px solid var(--dads-focus); outline-offset: 2px; }
.model-text { margin-top: 10px; font-size: 14px; }
.model-text summary { min-height: 32px; cursor: pointer; }
.model-text strong { display: block; margin-top: 12px; }
.model-text textarea { box-sizing: border-box; width: 100%; padding: 10px 12px; border: 1px solid var(--theme-input-border); border-radius: 8px; background: var(--theme-input-bg); color: var(--theme-text-primary); font: 15px/1.6 ui-monospace, Consolas, monospace; resize: vertical; }
.model-text textarea[aria-invalid] { border: 2px solid var(--theme-error); }
.model-problem { margin: 6px 0 0; padding: 0; list-style: none; color: var(--theme-error); font-weight: 700; }
.model-names { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 6px; }
.model-names button { min-height: 36px; padding: 4px 12px; border: 1px solid var(--theme-input-border); border-radius: 999px; background: var(--theme-bg-primary); color: var(--theme-text-primary); font: inherit; cursor: pointer; }
.model-names button:hover { background: var(--theme-btn-secondary-hover); }
.model-names button:focus-visible { outline: 3px solid var(--dads-focus); outline-offset: 2px; }
.model-text dl div { display: flex; gap: 10px; }
.model-text dt { flex: 0 0 9rem; }
.model-text dd { margin: 0; }
</style>
