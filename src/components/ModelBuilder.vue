<script setup>
// The dialog that builds the formula of a model from choices: the shape of the effect of each column, and the combinations of
// columns; or as text, with the columns' own names. It works on a copy and gives the formula back when "Use this model" is
// pressed. What can be read into parts and what cannot: services/model-formula.js.
import { computed, nextTick, ref, useId, watch } from 'vue';
import AppIcon from './AppIcon.vue';
import { modelText } from '../i18n/model-builder.js';
import { coefficientCount, fromTitles, hasProduct, readModel, sameModel, titlesOf, toTitles, withoutColumn, writeModel, written } from '../services/model-formula.js';

const props = defineProps({
  open: { type: Boolean, required: true },
  id: { type: String, required: true }, // of the text field
  formula: { type: String, required: true },
  // All columns: [{ name (in the formula), title, column, variable }]
  columns: { type: Array, required: true },
  // The IDs of the columns that can be predictors
  allowed: { type: Array, required: true },
  rows: { type: Array, required: true }, // those the analysis will use
  locale: { type: String, default: 'en' },
  intercept: { type: Boolean, default: true }, // whether the analysis lets it be left out
});
const emit = defineEmits(['close', 'use']);
const M = computed(() => modelText(props.locale));
const uid = useId();
const element = ref(null);
const area = ref(null);
const model = ref(null); // the parts; null while they cannot express the formula
const text = ref('');
const asText = ref(false);

const byName = computed(() => new Map(props.columns.map((column) => [column.name, column])));
const titles = computed(() => titlesOf(props.columns));
const titleOf = (name) => titles.value.get(name) ?? name.replace(/^«|»$/g, '');
const isMissing = (value) => value === null || value === undefined || value === '' || (typeof value === 'number' && Number.isNaN(value));
const isNumber = (variable) => ['number', 'integer'].includes(variable?.type);

// The values of the columns are looked through once while the dialog is open.
const facts = computed(() => (props.open ? new Map() : null));
function factsOf(name) {
  if (facts.value?.has(name)) return facts.value.get(name);
  const variable = byName.value.get(name)?.variable;
  const values = variable ? [...new Set(props.rows.map((row) => row[variable.name]).filter((value) => !isMissing(value)))] : [];
  const numbers = values.map(Number);
  const found = { count: values.length, number: isNumber(variable), lowest: numbers.reduce((low, value) => Math.min(low, value), Infinity) };
  facts.value?.set(name, found);
  return found;
}
const isCategory = ({ name, shape }) => shape === 'category' || !factsOf(name).number;

const MOST_CATEGORIES = 30;
/** Why a shape cannot be used for a column, or ''. */
function hindrance(name, shape) {
  const { count, lowest } = factsOf(name);
  if (shape === 'log' && !(lowest > 0)) return 'needs.positive';
  if (shape === 'sqrt' && !(lowest >= 0)) return 'needs.notNegative';
  if (count < ({ square: 3, cube: 4, smooth: 5 }[shape] ?? 0)) return 'needs.more';
  return shape === 'category' && count > MOST_CATEGORIES ? 'needs.fewer' : '';
}
const NUMBER_SHAPES = ['line', 'square', 'cube', 'smooth', 'log', 'sqrt', 'category'];
// A drawing says it faster than the words.
const DRAWINGS = {
  line: 'M4 26 L52 6', square: 'M4 26 Q28 -10 52 22', cube: 'M4 24 C18 -8 34 40 52 6', smooth: 'M4 22 C12 4 20 6 26 16 S40 26 52 6',
  log: 'M4 28 C8 12 22 8 52 6', sqrt: 'M4 28 C12 18 28 11 52 6', category: 'M6 28 V18 H16 V28 M22 28 V8 H32 V28 M38 28 V13 H48 V28',
};

// ---- By choice ----
const unused = computed(() => {
  const used = new Set(model.value?.terms.map((term) => term.name));
  const allowed = new Set(props.allowed);
  return props.columns.filter((column) => allowed.has(column.variable.id) && !used.has(column.name));
});
const adding = ref('');
function addColumn() {
  const column = byName.value.get(adding.value);
  if (!column) return;
  const { variable, name } = column;
  model.value = { ...model.value, terms: [...model.value.terms, { name, shape: !isNumber(variable) || ['nominal', 'ordinal'].includes(variable.role) ? 'category' : 'line', args: '' }] };
  adding.value = '';
}
const setShape = (name, shape) => { model.value = { ...model.value, terms: model.value.terms.map((term) => (term.name === name ? { ...term, shape, args: shape === 'category' ? term.args : '' } : term)) }; };
const removeColumn = (name) => { model.value = withoutColumn(model.value, name); };

const first = ref('');
const second = ref('');
const seconds = computed(() => model.value?.terms.filter((term) => term.name !== first.value) ?? []);
// Two are always chosen, so that the example says something; the ones that are not in the model yet come first.
watch(() => JSON.stringify([model.value?.terms.map((term) => term.name), model.value?.products]), () => {
  const names = model.value?.terms.map((term) => term.name) ?? [];
  if (names.includes(first.value) && names.includes(second.value) && !hasProduct(model.value, [first.value, second.value])) return;
  const pairs = names.flatMap((a, i) => names.slice(i + 1).map((b) => [a, b]));
  [first.value, second.value] = pairs.find((pair) => !hasProduct(model.value, pair)) ?? pairs[0] ?? ['', ''];
});
watch(first, (name) => { if (name && name === second.value) second.value = seconds.value[0]?.name ?? ''; });
const pairLeft = computed(() => { const names = model.value?.terms.map((term) => term.name) ?? []; return names.some((a, i) => names.slice(i + 1).some((b) => !hasProduct(model.value, [a, b]))); });
const known = computed(() => Boolean(model.value && hasProduct(model.value, [first.value, second.value])));
const example = computed(() => {
  const [a, b] = [first.value, second.value].map((name) => model.value?.terms.find((term) => term.name === name));
  if (!a || !b) return '';
  const kind = (term) => (isCategory(term) ? 'category' : 'number');
  return M.value(`products.${kind(a)}.${kind(b)}`, { a: titleOf(a.name), b: titleOf(b.name), y: outcome.value });
});
const addProduct = () => { model.value = { ...model.value, products: [...model.value.products, [first.value, second.value]] }; };
const removeProduct = (index) => { model.value = { ...model.value, products: model.value.products.filter((_, i) => i !== index) }; };
const productText = (names) => (names.length === 2 ? M.value('products.item', { a: titleOf(names[0]), b: titleOf(names[1]) }) : M.value('products.many', { names: names.map(titleOf).join(' × ') }));
const removeFrom = (key, name) => { model.value = { ...model.value, [key]: model.value[key].filter((other) => other !== name) }; };

// ---- As text ----
const read = computed(() => fromTitles(text.value, props.columns));
const problems = computed(() => {
  if (!asText.value) return [];
  const { unknown, functions, open } = read.value;
  return [
    ...(/^[^~]*[^~\s][^~]*~\s*[^~\s]/.test(text.value) ? [] : [M.value('text.tilde')]),
    ...(open ? [M.value('text.open')] : []),
    ...(unknown.length ? [M.value('text.unknown', { names: unknown.join(', ') })] : []),
    ...(functions.length ? [M.value('text.functions', { names: functions.join(', ') })] : []),
  ];
});
const HOW = [['a + b', 'plus'], ['a:b', 'colon'], ['a * b', 'star'], ['a + I(a^2)', 'square'], ['factor(a)', 'factor'], ['log(a)', 'log'], ['a - 1', 'minus'], ['`Age (years)`', 'quote']];
async function insert(name) {
  const field = area.value;
  const [from, to] = [field?.selectionStart ?? text.value.length, field?.selectionEnd ?? text.value.length];
  const word = written(titleOf(name));
  text.value = text.value.slice(0, from) + word + text.value.slice(to);
  await nextTick();
  field?.focus();
  field?.setSelectionRange(from + word.length, from + word.length);
}
const partsOfText = computed(() => (problems.value.length ? null : readModel(read.value.formula)));
function show(way) {
  if (way === asText.value) return;
  if (way) { text.value = toTitles(formula.value, props.columns); asText.value = true; nextTick(() => area.value?.focus()); return; }
  if (!partsOfText.value) return;
  model.value = partsOfText.value;
  asText.value = false;
}

// ---- What comes out ----
const formula = computed(() => (asText.value ? read.value.formula.trim() : model.value ? writeModel(model.value) : ''));
const shown = computed(() => (asText.value ? partsOfText.value : model.value));
const outcome = computed(() => {
  const response = (shown.value ?? model.value)?.response ?? '';
  return titles.value.get(response) ?? toTitles(response, props.columns).replace(/`/g, '');
});
const shapeName = (term) => (isCategory(term) ? '' : term.shape === 'line' ? '' : ` (${M.value(`say.${term.shape}`)})`);
const sentences = computed(() => {
  if (!shown.value) return [];
  const { terms, products, intercept } = shown.value;
  const y = outcome.value;
  return [
    terms.length ? M.value('say.plain', { y, list: terms.map((term) => titleOf(term.name) + shapeName(term)).join(M.value('say.and')) }) : M.value('say.none', { y }),
    ...products.map((names) => (names.length === 2 ? M.value('say.product', { a: titleOf(names[0]), b: titleOf(names[1]) }) : `${productText(names)}.`)),
    ...(intercept ? [] : [M.value('say.noIntercept')]),
  ];
});
const size = computed(() => {
  if (!shown.value || shown.value.terms.some((term) => !byName.value.has(term.name))) return null;
  const names = new Set(shown.value.terms.map((term) => term.name));
  for (const { name } of props.columns) if (new RegExp(`(?<![\\p{L}\\p{N}._])${name.replace(/\./g, '\\.')}(?![\\p{L}\\p{N}._])`, 'u').test(shown.value.response)) names.add(name);
  const used = [...names].map((name) => byName.value.get(name).variable.name);
  return {
    k: coefficientCount(shown.value, (name, shape) => (isCategory({ name, shape }) ? factsOf(name).count : null)),
    n: props.rows.filter((row) => used.every((name) => !isMissing(row[name]))).length,
  };
});
const canUse = computed(() => Boolean(formula.value) && !problems.value.length && !(shown.value?.terms.some((term) => !byName.value.has(term.name))));
function use() {
  // Nothing was changed: the formula stays as it was written.
  const same = sameModel(formula.value, props.formula) || (!asText.value && sameModel(writeModel(readModel(props.formula) ?? model.value), formula.value) && Boolean(readModel(props.formula)));
  emit('use', { formula: same ? props.formula : formula.value, columns: shown.value ? shown.value.terms.map((term) => byName.value.get(term.name).variable.id) : null });
}

watch(() => props.open, async (open) => {
  if (!open) { if (element.value?.open) element.value.close(); return; }
  model.value = readModel(props.formula);
  text.value = toTitles(props.formula, props.columns);
  asText.value = !model.value;
  adding.value = '';
  await nextTick();
  if (!element.value?.open) element.value?.showModal();
  element.value?.querySelector('.model-ways button[aria-pressed="true"]')?.focus();
}, { immediate: true });
</script>

<template>
  <Teleport to="body">
    <dialog ref="element" class="model-builder m-auto w-[min(52rem,calc(100vw-1.5rem))] rounded-xl border border-line bg-surface p-0 font-sans text-fg" :aria-labelledby="uid + '-title'" @cancel.prevent="emit('close')">
      <div v-if="open" class="model-body">
        <div class="model-head">
          <h2 :id="uid + '-title'">{{ M('title') }}</h2>
          <div class="model-ways" role="group" :aria-label="M('title')">
            <button type="button" :aria-pressed="asText ? 'false' : 'true'" :disabled="asText && !partsOfText" @click="show(false)">{{ M('byParts') }}</button>
            <button type="button" :aria-pressed="asText ? 'true' : 'false'" @click="show(true)">{{ M('byText') }}</button>
          </div>
        </div>

        <div v-if="!asText" class="model-parts">
          <p class="model-outcome"><span>{{ M('outcome') }}</span> <strong>{{ outcome }}</strong></p>

          <section :aria-labelledby="uid + '-terms'">
            <h3 :id="uid + '-terms'">{{ M('predictors') }}</h3>
            <p class="model-help">{{ M(model.terms.length ? 'predictors.help' : 'predictors.none') }}</p>
            <ul class="model-terms">
              <li v-for="term in model.terms" :key="term.name" class="model-term" :data-column="byName.get(term.name)?.variable.id">
                <svg viewBox="0 0 56 32" class="model-drawing" aria-hidden="true"><path class="axis" d="M2 2 V30 H54" /><path :d="DRAWINGS[isCategory(term) ? 'category' : term.shape]" /></svg>
                <div class="model-term-main">
                  <strong>{{ titleOf(term.name) }}</strong>
                  <p v-if="!byName.has(term.name)" class="model-problem">{{ M('gone') }}</p>
                  <template v-else-if="factsOf(term.name).number">
                    <select :value="term.shape" :aria-label="M('shapeOf', { name: titleOf(term.name) })" :aria-describedby="uid + '-shape-' + term.name" @change="setShape(term.name, $event.target.value)">
                      <option v-for="shape in NUMBER_SHAPES" :key="shape" :value="shape" :disabled="shape !== term.shape && Boolean(hindrance(term.name, shape))">{{ M('shape.' + shape) }}{{ shape !== term.shape && hindrance(term.name, shape) ? ` — ${M(hindrance(term.name, shape))}` : '' }}</option>
                    </select>
                    <p :id="uid + '-shape-' + term.name">{{ M(`shape.${term.shape}.note`) }}</p>
                  </template>
                  <p v-else>{{ M('shape.text.note') }}</p>
                </div>
                <button type="button" class="model-remove" :aria-label="M('remove', { name: titleOf(term.name) })" :title="M('remove', { name: titleOf(term.name) })" @click="removeColumn(term.name)"><AppIcon name="close" /></button>
              </li>
            </ul>
            <div v-if="unused.length" class="model-add">
              <label :for="uid + '-add'">{{ M('addColumn') }}</label>
              <select :id="uid + '-add'" v-model="adding" class="model-add-column">
                <option value="">{{ M('chooseColumn') }}</option>
                <option v-for="column in unused" :key="column.name" :value="column.name">{{ titleOf(column.name) }}</option>
              </select>
              <button type="button" class="ui-button ui-button--secondary" :disabled="!adding" @click="addColumn">{{ M('add') }}</button>
            </div>
          </section>

          <section :aria-labelledby="uid + '-products'">
            <h3 :id="uid + '-products'">{{ M('products') }}</h3>
            <p class="model-help">{{ M('products.help') }}</p>
            <ul v-if="model.products.length" class="model-products">
              <li v-for="(names, index) in model.products" :key="names.join()"><span>{{ productText(names) }}</span>
                <button type="button" class="model-remove" :aria-label="M('remove', { name: names.map(titleOf).join(' × ') })" :title="M('remove', { name: names.map(titleOf).join(' × ') })" @click="removeProduct(index)"><AppIcon name="close" /></button>
              </li>
            </ul>
            <p v-if="model.terms.length < 2" class="model-help">{{ M('products.two') }}</p>
            <div v-else-if="pairLeft" class="model-pair">
              <label><span>{{ M('products.first') }}</span>
                <select v-model="first" class="model-first"><option v-for="term in model.terms" :key="term.name" :value="term.name">{{ titleOf(term.name) }}</option></select></label>
              <label><span>{{ M('products.second') }}</span>
                <select v-model="second" class="model-second"><option v-for="term in seconds" :key="term.name" :value="term.name">{{ titleOf(term.name) }}</option></select></label>
              <button type="button" class="ui-button ui-button--secondary model-add-product" :disabled="known" @click="addProduct">{{ M('add') }}</button>
              <p class="model-example" role="status">{{ known ? M('products.known') : example }}</p>
            </div>
          </section>

          <section v-if="intercept || model.strata.length || model.offsets.length" :aria-labelledby="uid + '-more'">
            <h3 :id="uid + '-more'">{{ M('more') }}</h3>
            <ul v-if="model.strata.length || model.offsets.length" class="model-products">
              <template v-for="[key, word] in [['strata', 'strata'], ['offsets', 'offset']]" :key="key">
                <li v-for="name in model[key]" :key="name"><span>{{ M(word, { name: titleOf(name) }) }}</span>
                  <button type="button" class="model-remove" :aria-label="M('remove', { name: titleOf(name) })" @click="removeFrom(key, name)"><AppIcon name="close" /></button>
                </li>
              </template>
            </ul>
            <template v-if="intercept">
              <label class="model-check"><input v-model="model.intercept" type="checkbox"> <span>{{ M('intercept') }}</span></label>
              <p class="model-help">{{ M('intercept.note') }}</p>
            </template>
          </section>
        </div>

        <div v-else class="model-parts">
          <p v-if="!partsOfText && !problems.length" class="model-help">{{ M('text.only') }}</p>
          <label class="model-text"><span>{{ M('text.label') }}</span>
            <textarea :id="id" ref="area" v-model="text" rows="3" spellcheck="false" autocomplete="off" :aria-invalid="problems.length ? 'true' : undefined" :aria-describedby="problems.length ? uid + '-problems' : undefined"></textarea></label>
          <ul v-if="problems.length" :id="uid + '-problems'" class="model-problem" role="alert"><li v-for="problem in problems" :key="problem">{{ problem }}</li></ul>
          <section>
            <h3>{{ M('text.columns') }}</h3>
            <div class="model-names"><button v-for="column in columns" :key="column.name" type="button" @click="insert(column.name)">{{ titleOf(column.name) }}</button></div>
          </section>
          <section>
            <h3>{{ M('text.how') }}</h3>
            <dl class="model-how"><div v-for="[code, key] in HOW" :key="key"><dt><code>{{ code }}</code></dt><dd>{{ M(`text.how.${key}`) }}</dd></div></dl>
          </section>
        </div>

        <div class="model-result" role="status">
          <strong>{{ M('result') }}</strong>
          <p v-if="sentences.length" class="model-sentence">{{ sentences.join(locale === 'ja' || locale === 'zh' ? '' : ' ') }}</p>
          <p v-if="size" :class="{ 'model-many': size.n < size.k * 10 }">{{ M('size.count', size) }}<template v-if="size.n <= size.k">{{ ' ' + M('size.tooMany') }}</template><template v-else-if="size.n < size.k * 10">{{ ' ' + M('size.many') }}</template></p>
          <p class="model-formula"><code>{{ toTitles(formula, columns) }}</code></p>
        </div>
        <div class="model-actions">
          <button type="button" class="ui-button ui-button--secondary" @click="emit('close')">{{ M('cancel') }}</button>
          <button type="button" class="ui-button ui-button--primary model-use" :disabled="!canUse" @click="use">{{ M('use') }}</button>
        </div>
      </div>
    </dialog>
  </Teleport>
</template>

<style scoped>
.model-body { display: flex; flex-direction: column; gap: 12px; box-sizing: border-box; height: min(46rem, 92vh); padding: 20px 24px; line-height: 1.6; }
.model-body p, .model-body ul, .model-body dl { margin: 0; padding: 0; }
.model-body ul { list-style: none; }
.model-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px 16px; }
.model-head h2 { margin: 0; font-size: 20px; }
.model-ways { display: inline-flex; border: 1px solid var(--theme-input-border); border-radius: 999px; overflow: hidden; }
.model-ways button { min-height: 40px; padding: 4px 16px; border: 0; background: var(--theme-bg-primary); color: var(--theme-text-primary); font: inherit; font-size: 14px; cursor: pointer; }
.model-ways button[aria-pressed="true"] { background: var(--theme-brand-primary); color: var(--dads-on-brand); font-weight: 700; }
.model-ways button:disabled { cursor: not-allowed; opacity: .45; }
.model-parts { flex: 1 1 auto; display: grid; align-content: start; gap: 20px; min-height: 0; padding: 4px 8px 8px 4px; overflow-y: auto; }
.model-parts h3 { margin: 0 0 2px; font-size: 16px; }
.model-outcome span { color: var(--theme-text-secondary); font-size: 14px; }
.model-help, .model-example { color: var(--theme-text-secondary); font-size: 14px; }
.model-terms { display: grid; gap: 8px; margin-top: 8px !important; }
.model-term { display: grid; grid-template-columns: 64px minmax(0, 1fr) auto; gap: 12px; align-items: start; padding: 10px 8px 10px 12px; border: 1px solid var(--theme-border); border-radius: 8px; }
.model-term-main { display: grid; gap: 4px; font-size: 14px; }
.model-term-main strong { font-size: 15px; overflow-wrap: anywhere; }
.model-drawing { width: 64px; height: 37px; margin-top: 4px; fill: none; stroke: var(--theme-brand-primary); stroke-width: 2.5; stroke-linecap: round; stroke-linejoin: round; }
.model-drawing .axis { stroke: var(--theme-text-secondary); stroke-width: 1; }
.model-body select { box-sizing: border-box; width: 100%; max-width: 26rem; min-height: 44px; padding: 8px 12px; border: 1px solid var(--theme-input-border); border-radius: 8px; background: var(--theme-input-bg); color: var(--theme-text-primary); font: inherit; font-size: 15px; }
.model-remove { display: grid; place-items: center; width: 40px; height: 40px; border: 0; border-radius: 999px; background: transparent; color: var(--theme-text-secondary); font-size: 16px; cursor: pointer; }
.model-remove:hover { background: var(--theme-btn-secondary-hover); }
.model-add { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-top: 12px; font-size: 14px; }
.model-add label { font-weight: 700; }
.model-add select { flex: 0 1 16rem; }
.model-products { display: grid; gap: 6px; margin: 8px 0 !important; }
.model-products li { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 2px 8px 2px 12px; border-left: 3px solid var(--theme-brand-primary); background: var(--theme-bg-secondary); font-size: 15px; overflow-wrap: anywhere; }
.model-pair { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) auto; gap: 6px 12px; align-items: end; margin-top: 8px; }
.model-pair label { display: grid; gap: 4px; font-size: 14px; }
.model-example { grid-column: 1 / -1; }
.model-check { display: flex; align-items: center; gap: 8px; min-height: 40px; font-size: 15px; }
.model-check input { flex: none; width: 20px; height: 20px; }
.model-text { display: grid; gap: 4px; font-size: 14px; font-weight: 700; }
.model-text textarea { box-sizing: border-box; width: 100%; padding: 10px 12px; border: 1px solid var(--theme-input-border); border-radius: 8px; background: var(--theme-input-bg); color: var(--theme-text-primary); font: 400 16px/1.6 ui-monospace, Consolas, monospace; resize: vertical; }
.model-text textarea[aria-invalid] { border: 2px solid var(--theme-error); }
.model-problem { color: var(--theme-error); font-size: 14px; font-weight: 700; }
.model-names { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 6px; }
.model-names button { min-height: 36px; padding: 4px 12px; border: 1px solid var(--theme-input-border); border-radius: 999px; background: var(--theme-bg-primary); color: var(--theme-text-primary); font: inherit; font-size: 14px; cursor: pointer; }
.model-names button:hover { background: var(--theme-btn-secondary-hover); }
.model-how { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 20rem), 1fr)); gap: 4px 20px; margin-top: 6px !important; font-size: 14px; }
.model-how div { display: flex; gap: 10px; }
.model-how dt { flex: 0 0 9rem; }
.model-how dd { margin: 0; }
.model-result { display: grid; gap: 2px; padding: 10px 14px; border-left: 4px solid var(--theme-brand-primary); background: var(--theme-bg-secondary); font-size: 14px; max-height: 38%; flex: none; overflow-y: auto; overflow-wrap: anywhere; }
.model-sentence { font-size: 15px; }
.model-formula { color: var(--theme-text-secondary); }
.model-formula code { font-size: 14px; font-family: ui-monospace, Consolas, monospace; }
.model-many { color: var(--theme-warning-text); font-weight: 700; }
.model-actions { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 8px; }
.model-body :is(button, select, textarea, input):focus-visible { outline: 3px solid var(--dads-focus); outline-offset: 2px; }
@media (max-width: 40rem) {
  .model-body { height: 94vh; padding: 14px 12px; gap: 10px; }
  .model-term { grid-template-columns: 44px minmax(0, 1fr) auto; gap: 8px; }
  .model-drawing { width: 44px; height: 26px; }
  .model-pair { grid-template-columns: minmax(0, 1fr); }
  .model-pair button { justify-self: start; }
}
</style>
