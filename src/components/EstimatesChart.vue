<script setup>
// Pooled estimates with their intervals, a line each: a cumulative meta-analysis, or one without each study in turn.
import { computed } from 'vue';
import { createTranslator } from '../i18n/messages.js';
import { figureWords } from '../i18n/figure-words.js';
import { resultTableText } from '../i18n/result-tables.js';
import { estimateText } from '../analyses/contingency/figures.js';
import ResultFigure from './ResultFigure.vue';
import { Y_AXIS } from '../charts/figure-look.js';
import { chartBuilderSpec } from '../charts/chart-builder.js';

const props = defineProps({
  // [{ name, estimate, lower, upper }] on the scale of the model; `exponentiate` shows ratios.
  rows: { type: Array, required: true },
  exponentiate: { type: Boolean, default: false },
  level: { type: Number, default: 0.95 },
  title: { type: String, required: true },
  filename: { type: String, required: true },
  locale: { type: String, default: 'en' },
});
const t = computed(() => createTranslator(props.locale));
const shown = computed(() => {
  const scale = (value) => (props.exponentiate && Number.isFinite(value) ? Math.exp(value) : value);
  const seen = new Map();
  return props.rows.map(({ name, estimate, lower, upper }) => {
    // Two studies of the same name keep a line each.
    const count = (seen.get(name) ?? 0) + 1;
    seen.set(name, count);
    const row = { name: count > 1 ? `${name} (${count})` : name, estimate: scale(estimate), lower: scale(lower), upper: scale(upper) };
    return { ...row, text: Number.isFinite(row.estimate) ? estimateText(row) : '' };
  });
});
const xLabel = computed(() => {
  const name = props.exponentiate ? figureWords(props.locale)('effectRatio') : t.value('metaEffectScale');
  return `${name} (${resultTableText(props.locale)('ci', { level: Number((100 * props.level).toFixed(2)) })})`;
});
const spec = computed(() => {
  const data = { kind: 'estimates', needsNumericX: true, xScaleType: 'linear', yScaleType: 'linear', layers: { rows: shown.value, reference: props.exponentiate ? 1 : 0, log: props.exponentiate }, xLabel: xLabel.value, yLabel: '', options: {} };
  return (Plot, context) => chartBuilderSpec(Plot, context, { ...data, options: { fontSize: context.look?.fontSize ?? 12 } });
});
const table = computed(() => ({
  columns: [{ key: 'name', label: t.value('study') }, { key: 'estimate', label: t.value('estimate') }, { key: 'lower', label: t.value('lowerCI') }, { key: 'upper', label: t.value('upperCI') }],
  rows: shown.value,
}));
</script>

<template>
  <ResultFigure :figure-id="filename" shape="rows" :rows-height="Math.max(200, 80 + 30 * shown.length)" :without="Y_AXIS" :spec="spec" :title="title" :table="table" :locale="locale" host-class="estimates-plot-host" :filename="filename" />
</template>
