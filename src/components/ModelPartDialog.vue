<script setup>
// The dialog that decides one thing about a model: which effect may depend on which column (`kind` "product"), or the shape of
// the relationship with a column ("shape"). The drawings are examples and say so: a shape or an interaction is not to be
// picked by how well it fits the data.
import { computed, onMounted, ref, useId, watch } from 'vue';
import { modelText } from '../i18n/model-content.js';
import { hasProduct } from '../services/model-formula.js';

const props = defineProps({
  kind: { type: String, required: true },
  model: { type: Object, required: true }, // of services/model-formula.js
  // Of each column in the model: name → { title, number (whether it enters as one), numeric (its type), levels: [text], count, lowest }
  facts: { type: Function, required: true },
  names: { type: Array, required: true }, // the columns to choose from
  others: { type: Array, default: () => [] }, // columns that join the model when they are chosen
  current: { type: Object, default: null }, // what is changed: { a, b } or { name }
  locale: { type: String, required: true },
});
const emit = defineEmits(['close', 'take']);
const M = computed(() => modelText(props.locale));
const uid = useId();
const element = ref(null);
const titleOf = (name) => props.facts(name).title;
const short = (text, n = 9) => (text.length > n ? `${text.slice(0, n - 1)}…` : text);

// ---- An effect that depends on a column ----
const pair = props.names.length === 2 ? props.names : [];
const a = ref(props.current?.a ?? (props.names.length === 1 ? props.names[0] : pair[0]) ?? '');
const b = ref(props.current?.b ?? pair[1] ?? '');
watch(a, (name, before) => { if (name && name === b.value) b.value = props.names.length === 2 && props.names.includes(before) ? before : ''; });
const joining = computed(() => [a.value, b.value].filter((name) => props.others.includes(name)));
const known = computed(() => a.value && b.value && hasProduct(props.model, [a.value, b.value]) && !(props.current && [props.current.a, props.current.b].every((name) => [a.value, b.value].includes(name))));
function swap() { [a.value, b.value] = [b.value, a.value]; }
const groups = (without) => [[M.value('product.chosen'), props.names], [M.value('product.others'), props.others]]
  .map(([label, names]) => ({ label, names: names.filter((name) => name !== without) })).filter(({ names }) => names.length);
const sample = computed(() => {
  if (!a.value || !b.value) return null;
  const [first, second] = [a.value, b.value].map(props.facts);
  const [a1, a2] = first.number ? [M.value('lowShort'), M.value('highShort')] : first.levels;
  const [b1, b2] = second.number ? ['low', 'high'].map((key) => M.value(key, { name: second.title })) : second.levels;
  // Beside the lines there is room for a word only.
  const beside = second.number ? [M.value('lowShort'), M.value('highShort')] : [b1, b2 ?? '…'];
  const kind = first.number ? 'number' : 'category';
  const words = { a: first.title, a1, a2: a2 ?? '…', b1, b2: b2 ?? '…' };
  return {
    dots: !first.number,
    ends: [a1, a2 ?? '…'],
    lines: [beside[1], beside[0]],
    about: second.number ? second.title : '',
    panels: [
      { key: 'same', text: M.value(`same.${kind}`, words), y: [[56, 36], [74, 54]] },
      { key: 'differs', text: M.value(`differs.${kind}`, words), y: [[62, 32], [74, 64]] },
    ],
  };
});

// ---- The shape of a relationship ----
const column = ref(props.current?.name ?? (props.names.length === 1 ? props.names[0] : ''));
const shapeOf = (name) => props.model.terms.find((term) => term.name === name)?.shape;
const shape = ref('smooth');
const MOST_CATEGORIES = 30; // read by the watcher at once
watch(column, (name) => { shape.value = props.current?.name === name ? shapeOf(name) : 'smooth'; if (name && hindrance(shape.value)) shape.value = 'line'; }, { immediate: true });
/** Why a shape cannot be used for the column, or ''. */
function hindrance(value) {
  if (!column.value) return '';
  const { count, lowest } = props.facts(column.value);
  if (value === 'log' && !(lowest > 0)) return 'needs.positive';
  if (value === 'sqrt' && !(lowest >= 0)) return 'needs.notNegative';
  if (count < ({ square: 3, cube: 4, smooth: 5 }[value] ?? 0)) return 'needs.more';
  return value === 'category' && count > MOST_CATEGORIES ? 'needs.fewer' : '';
}
const others = ref(!['line', 'smooth'].includes(shape.value));
const DRAWINGS = {
  line: 'M8 52 L104 12', smooth: 'M8 50 C22 14 36 12 50 26 S76 42 104 10', square: 'M8 52 Q56 -26 104 44', cube: 'M8 48 C36 -18 68 84 104 10',
  log: 'M8 54 C14 22 44 16 104 11', sqrt: 'M8 54 C22 34 56 20 104 11', category: 'M14 56 V36 H34 V56 M46 56 V14 H66 V56 M78 56 V26 H98 V56',
};

const ready = computed(() => (props.kind === 'product' ? Boolean(a.value && b.value && !known.value) : Boolean(column.value && !hindrance(shape.value))));
const take = () => emit('take', props.kind === 'product' ? { names: [a.value, b.value] } : { name: column.value, shape: shape.value });
onMounted(() => { element.value?.showModal(); element.value?.querySelector('select')?.focus(); });
</script>

<template>
  <Teleport to="body">
    <dialog ref="element" class="model-part m-auto w-[min(42rem,calc(100vw-1.5rem))] rounded-xl border border-line bg-surface p-0 font-sans text-fg" :aria-labelledby="uid + '-title'" :data-kind="kind" @cancel.prevent="emit('close')">
      <form class="part-body" @submit.prevent="ready && take()">
        <h2 :id="uid + '-title'">{{ M(kind + '.title') }}</h2>

        <div v-if="kind === 'product'" class="part-content">
          <div class="part-question">
            <label><span>{{ M('product.a') }}</span><select v-model="a" class="part-a"><option v-if="!a" value="">{{ M('choose') }}</option><template v-for="group in groups('')" :key="group.label"><optgroup :label="group.label"><option v-for="name in group.names" :key="name" :value="name">{{ titleOf(name) }}</option></optgroup></template></select></label>
            <b v-if="M('product.between')" aria-hidden="true">{{ M('product.between') }}</b>
            <label><span>{{ M('product.b') }}</span><select v-model="b" class="part-b"><option v-if="!b" value="">{{ M('choose') }}</option><template v-for="group in groups(a)" :key="group.label"><optgroup :label="group.label"><option v-for="name in group.names" :key="name" :value="name">{{ titleOf(name) }}</option></optgroup></template></select></label>
            <b v-if="M('product.after')" aria-hidden="true">{{ M('product.after') }}</b>
            <button v-if="a && b" type="button" class="ui-button ui-button--text" @click="swap">{{ M('swap') }}</button>
          </div>
          <p v-if="known" class="part-known" role="status">{{ M('product.known') }}</p>
          <p v-if="joining.length" class="part-joins" role="status">{{ M('product.joins', { names: joining.map(titleOf).join(M('say.and')) }) }}</p>
          <p v-if="!sample" class="part-note">{{ M('product.choose') }}</p>
          <template v-else>
            <p class="part-note">{{ M('sample') }}</p>
            <div class="part-panels">
              <figure v-for="panel in sample.panels" :key="panel.key">
                <strong>{{ M(panel.key) }}</strong>
                <svg viewBox="0 0 230 116" aria-hidden="true">
                  <path class="axis" d="M14 6 V90 H152" />
                  <g v-for="(y, index) in panel.y" :key="index" :class="'line-' + index">
                    <path :d="`M36 ${y[0]} L130 ${y[1]}`" />
                    <template v-if="sample.dots"><circle cx="36" :cy="y[0]" r="4.5" /><circle cx="130" :cy="y[1]" r="4.5" /></template>
                    <text x="142" :y="y[1] + 5">{{ short(sample.lines[index]) }}</text>
                  </g>
                  <text x="36" y="108" text-anchor="middle">{{ short(sample.ends[0], 10) }}</text><text x="130" y="108" text-anchor="middle">{{ short(sample.ends[1], 10) }}</text>
                  <text v-if="sample.about" x="142" y="16">{{ short(sample.about, 12) }}</text>
                </svg>
                <figcaption>{{ panel.text }}</figcaption>
              </figure>
            </div>
            <p class="part-note">{{ M('product.unneeded', { a: titleOf(a) }) }}</p>
          </template>
        </div>

        <div v-else class="part-content">
          <div class="part-question">
            <label><span>{{ M('shape.column') }}</span><select v-model="column" class="part-column" :disabled="Boolean(current)"><option v-if="!column" value="">{{ M('choose') }}</option><option v-for="name in names" :key="name" :value="name">{{ titleOf(name) }}</option></select></label>
          </div>
          <p class="part-note">{{ M('shape.sample') }}</p>
          <fieldset :aria-label="M('shape.title')">
            <div class="part-shapes">
              <label v-for="value in ['line', 'smooth']" :key="value" class="part-shape is-main" :class="{ 'is-off': hindrance(value) }">
                <input v-model="shape" type="radio" :name="uid" :value="value" :disabled="Boolean(hindrance(value))">
                <svg viewBox="0 0 112 64" aria-hidden="true"><path class="axis" d="M3 3 V60 H108" /><path :d="DRAWINGS[value]" /></svg>
                <span><strong>{{ M('shape.' + value) }}</strong>{{ M(hindrance(value) || `shape.${value}.note`) }}</span>
              </label>
            </div>
            <p class="part-advice">{{ M('shape.advice') }}</p>
            <details :open="others" @toggle="others = $event.target.open">
              <summary>{{ M('shape.others') }}</summary>
              <div class="part-shapes">
                <label v-for="value in ['square', 'cube', 'log', 'sqrt', 'category']" :key="value" class="part-shape" :class="{ 'is-off': hindrance(value) }">
                  <input v-model="shape" type="radio" :name="uid" :value="value" :disabled="Boolean(hindrance(value))">
                  <svg viewBox="0 0 112 64" aria-hidden="true"><path class="axis" d="M3 3 V60 H108" /><path :d="DRAWINGS[value]" /></svg>
                  <span><strong>{{ M('shape.' + value) }}</strong>{{ M(hindrance(value) || `shape.${value}.note`) }}</span>
                </label>
              </div>
            </details>
          </fieldset>
        </div>

        <div class="part-actions">
          <button type="button" class="ui-button ui-button--secondary" @click="emit('close')">{{ M('cancel') }}</button>
          <button type="submit" class="ui-button ui-button--primary part-take" :disabled="!ready">{{ M(kind === 'product' && !current ? 'add' : 'use') }}</button>
        </div>
      </form>
    </dialog>
  </Teleport>
</template>

<style scoped>
.part-body { display: flex; flex-direction: column; gap: 14px; box-sizing: border-box; height: min(37rem, 92vh); padding: 22px 24px; line-height: 1.6; }
.part-body h2 { margin: 0; font-size: 20px; }
.part-body p { margin: 0; }
.part-content { flex: 1 1 auto; display: grid; align-content: start; gap: 12px; min-height: 0; padding: 4px; overflow-y: auto; }
.part-question { display: flex; flex-wrap: wrap; align-items: end; gap: 8px 10px; }
.part-question label { display: grid; gap: 2px; min-width: 0; font-size: 14px; color: var(--theme-text-secondary); }
.part-question b { padding-bottom: 9px; font-size: 16px; }
.part-question .ui-button { margin-bottom: 2px; }
.part-body select { box-sizing: border-box; max-width: min(15rem, 80vw); min-height: 44px; padding: 8px 12px; border: 1px solid var(--theme-input-border); border-radius: 8px; background: var(--theme-input-bg); color: var(--theme-text-primary); font: inherit; font-size: 16px; font-weight: 700; }
.part-note, .part-advice { font-size: 14px; color: var(--theme-text-secondary); }
.part-joins { font-size: 14px; }
.part-known { font-size: 14px; font-weight: 700; color: var(--theme-warning-text); }
.part-panels, .part-shapes { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 15rem), 1fr)); gap: 12px; }
figure { display: grid; gap: 4px; margin: 0; padding: 10px 14px; border: 1px solid var(--theme-border); border-radius: 8px; }
figure strong { font-size: 16px; }
figcaption { font-size: 14px; overflow-wrap: anywhere; }
svg { width: 100%; fill: none; stroke: var(--theme-brand-primary); stroke-width: 3; stroke-linecap: round; stroke-linejoin: round; }
svg .axis { stroke: var(--theme-text-secondary); stroke-width: 1; }
svg text { fill: var(--theme-text-primary); stroke: none; font-size: 13px; }
svg circle { fill: var(--theme-brand-primary); stroke: none; }
svg .line-0 path { stroke-dasharray: 7 6; stroke: var(--theme-warning-text); }
svg .line-0 circle { fill: var(--theme-warning-text); }
fieldset { display: grid; gap: 12px; margin: 0; padding: 0; border: 0; min-width: 0; }
.part-shape { display: grid; grid-template-columns: 20px 76px minmax(0, 1fr); align-items: center; gap: 10px; padding: 10px 12px; border: 1px solid var(--theme-border); border-radius: 8px; font-size: 14px; cursor: pointer; }
.part-shape strong { display: block; font-size: 16px; }
.part-shape input { width: 20px; height: 20px; margin: 0; }
.part-shape:has(input:checked) { border-color: var(--theme-brand-primary); box-shadow: inset 0 0 0 1px var(--theme-brand-primary); background: var(--theme-bg-secondary); }
.part-shape.is-off { cursor: not-allowed; }
.part-shape.is-off svg { opacity: .4; }
summary { min-height: 32px; font-size: 15px; cursor: pointer; }
details .part-shapes { margin-top: 6px; }
.part-actions { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 8px; }
.part-body :is(button, select, input, summary):focus-visible { outline: 3px solid var(--dads-focus); outline-offset: 2px; }
@media (max-width: 40rem) { .part-body { padding: 16px 14px; height: 92vh; } }
</style>
