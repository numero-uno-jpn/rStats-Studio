<script setup>
// What the settings give, beside what was there: the distributions, the missing values and the first rows.
import { computed } from 'vue';
import ValueHistogram from './ValueHistogram.vue';
import { transformText } from '../../i18n/data-transform.js';
import { numberOf } from '../../services/transforms/operations.js';
import { summarize } from '../../services/rstats.js';

const props = defineProps({
  locale: { type: String, required: true },
  core: { type: Object, required: true },
  sources: { type: Array, required: true }, // [{ name, values, numeric }]; the first one is drawn
  result: { type: Object, default: null }, // computeDerived()
  resultName: { type: String, default: '' },
  breaks: { type: Array, default: null },
  drawSource: { type: Boolean, default: true },
});
const emit = defineEmits(['move']);
const T = computed(() => transformText(props.locale));
const isBlank = (value) => value === null || value === undefined || value === '';
const number = (value) => (Number.isFinite(value) ? new Intl.NumberFormat(props.locale, { maximumSignificantDigits: 4 }).format(value) : '—');
function numericView(values) {
  const { mean, sd, skewness } = summarize(values, props.core);
  return { numbers: values.map(numberOf).filter((value) => value !== null), text: T.value('summary', { mean: number(Math.abs(mean) < 1e-10 * sd ? 0 : mean), sd: number(sd), skew: number(skewness) }) };
}
const SHOWN = 12;
function categoryView(values, levels = []) {
  const counts = new Map(levels.map((level) => [level, 0]));
  let n = 0;
  for (const value of values) {
    if (isBlank(value)) continue;
    n += 1;
    counts.set(String(value), (counts.get(String(value)) ?? 0) + 1);
  }
  let rows = [...counts].map(([level, count]) => ({ level, count }));
  if (!levels.length) rows.sort((a, b) => b.count - a.count);
  const more = rows.length - SHOWN;
  rows = rows.slice(0, SHOWN);
  return { rows, more, most: Math.max(1, ...rows.map(({ count }) => count)), n };
}
const percent = (count, n) => new Intl.NumberFormat(props.locale, { style: 'percent', maximumFractionDigits: 1 }).format(count / (n || 1));
const first = computed(() => props.sources[0]);
const before = computed(() => (props.drawSource && first.value ? (first.value.numeric ? { numeric: numericView(first.value.values) } : { categories: categoryView(first.value.values, first.value.levels) }) : null));
const after = computed(() => {
  if (!props.result) return null;
  return ['number', 'integer'].includes(props.result.type) ? { numeric: numericView(props.result.values) } : { categories: categoryView(props.result.values, props.result.levels) };
});
const sections = computed(() => [['before', before.value, first.value?.name], ['after', after.value, props.resultName]].filter(([, view]) => view));
const blanks = (values) => values.reduce((n, value) => n + (isBlank(value) ? 1 : 0), 0);
const shown = (value) => (isBlank(value) ? '—' : typeof value === 'number' ? String(Number(value.toPrecision(6))) : String(value));
const firstRows = computed(() => (props.result ? props.result.values.slice(0, 5).map((value, index) => ({ index, from: props.sources.slice(0, 3).map((source) => shown(source.values[index])), to: shown(value) })) : []));
</script>

<template>
  <section v-for="[kind, view, name] in sections" :key="kind" class="preview-part" :data-part="kind">
    <h3>{{ T(kind) }} <small>{{ name }}</small></h3>
    <template v-if="view.numeric">
      <ValueHistogram :numbers="view.numeric.numbers" :label="`${T(kind)}: ${name}`" :breaks="kind === 'before' ? breaks : null" :line-label="(index) => T('cutPoint', { n: index + 1 })" @move="emit('move', $event)" />
      <p class="transform-note">{{ kind === 'before' && breaks ? T('dragHint') : view.numeric.text }}</p>
    </template>
    <table v-else class="preview-counts">
      <tbody><tr v-for="{ level, count } in view.categories.rows" :key="level"><th scope="row">{{ level }}</th><td class="preview-bar" aria-hidden="true"><span :style="{ width: (count / view.categories.most) * 100 + '%' }"></span></td><td>{{ count }}</td><td>{{ percent(count, view.categories.n) }}</td></tr>
        <tr v-if="view.categories.more > 0"><th scope="row">… +{{ view.categories.more }}</th></tr></tbody>
    </table>
  </section>
  <template v-if="result">
    <p class="preview-missing">{{ T('missingCount', { after: blanks(result.values), before: sources.length ? Math.max(...sources.map((source) => blanks(source.values))) : 0 }) }}</p>
    <p v-if="result.lost.count" class="preview-lost" role="status">{{ T('lost', { n: result.lost.count, examples: result.lost.examples.join(' / ') }) }}</p>
    <section class="preview-part">
      <h3>{{ T('firstRows') }}</h3>
      <table class="preview-rows">
        <thead><tr><th scope="col">{{ T('row') }}</th><th v-for="source in sources.slice(0, 3)" :key="source.name" scope="col">{{ source.name }}</th><th scope="col">{{ resultName }}</th></tr></thead>
        <tbody><tr v-for="row in firstRows" :key="row.index"><td>{{ row.index + 1 }}</td><td v-for="(value, i) in row.from" :key="i">{{ value }}</td><td><strong>{{ row.to }}</strong></td></tr></tbody>
      </table>
    </section>
  </template>
</template>

<style scoped>
.preview-part h3 { margin: 0 0 6px; font-size: 15px; font-weight: 700; }
.preview-part h3 small { margin-left: 6px; color: var(--theme-text-secondary); font-size: 14px; font-weight: 400; overflow-wrap: anywhere; }
.preview-counts, .preview-rows { width: 100%; border-collapse: collapse; font-size: 14px; font-variant-numeric: tabular-nums; }
.preview-counts th { max-width: 11rem; padding: 3px 8px 3px 0; font-weight: 400; text-align: left; overflow-wrap: anywhere; }
.preview-counts td { padding: 3px 0 3px 8px; text-align: right; white-space: nowrap; }
.preview-counts .preview-bar { width: 45%; padding-left: 0; }
.preview-bar span { display: block; height: 14px; border-radius: 0 3px 3px 0; background: var(--theme-chart-categorical); }
.preview-rows th, .preview-rows td { padding: 4px 8px; border-bottom: 1px solid var(--theme-border); text-align: left; overflow-wrap: anywhere; }
.preview-missing { margin: 0; font-size: 14px; }
.preview-lost { margin: 0; padding: 8px 12px; border-left: 4px solid var(--theme-warning, var(--theme-error)); background: var(--theme-bg-secondary); font-size: 14px; }
</style>
