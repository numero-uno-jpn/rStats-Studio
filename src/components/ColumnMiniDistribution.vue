<script setup>
import { computed, ref, watch } from 'vue';
import { loadRStats, loadRStatsPlot, summarize } from '../services/rstats.js';
import { buildFrequencyTable, categoryLevels, orderedPosition, orderFrequencyRows } from '../services/frequencies.js';
import { createTranslator } from '../i18n/messages.js';

const props = defineProps({
  values: { type: Array, default: () => [] },
  locale: { type: String, default: 'en' },
  label: { type: String, default: '' },
  kind: { type: String, default: 'numeric' },
  frequencyRows: { type: Array, default: null },
  // The column (optional): its category order and whether it is ordinal (bars in that order, shaded by it).
  variable: { type: Object, default: null },
});
// Drawing box: width is 1.5 x height (the CSS box has the same ratio).
const WIDTH = 48;
const HEIGHT = 32;
const bars = ref([]);
const status = ref('loading');
const stats = ref(null);
let requestVersion = 0;

const messages = {
  en: { distribution: 'Distribution of', unavailable: 'Distribution unavailable', categorical: 'Category frequencies for', top: 'Top categories' },
  ja: { distribution: '分布：', unavailable: '分布を表示できません', categorical: 'カテゴリ別度数：', top: '上位カテゴリ' },
  zh: { distribution: '分布：', unavailable: '无法显示分布', categorical: '类别频数：', top: '主要类别' },
  ko: { distribution: '분포:', unavailable: '분포를 표시할 수 없습니다', categorical: '범주별 빈도:', top: '상위 범주' },
  es: { distribution: 'Distribución de', unavailable: 'Distribución no disponible', categorical: 'Frecuencias de categorías de', top: 'Categorías principales' },
  de: { distribution: 'Verteilung von', unavailable: 'Verteilung nicht verfügbar', categorical: 'Kategoriehäufigkeiten für', top: 'Häufigste Kategorien' },
  fr: { distribution: 'Distribution de', unavailable: 'Distribution indisponible', categorical: 'Fréquences des catégories de', top: 'Catégories principales' },
  'pt-BR': { distribution: 'Distribuição de', unavailable: 'Distribuição indisponível', categorical: 'Frequências das categorias de', top: 'Categorias principais' },
};
const copy = computed(() => messages[props.locale] || messages.en);
const translator = computed(() => createTranslator(props.locale));
const t = (key) => translator.value(key);
const ariaLabel = computed(() => (props.kind === 'categorical' ? copy.value.categorical : copy.value.distribution) + ' ' + props.label);
const maxCount = computed(() => Math.max(1, ...bars.value.map((bar) => Number(bar.count) || 0)));
const barWidth = computed(() => WIDTH / Math.max(1, bars.value.length));

function formatNumber(value) {
  return value === null || value === undefined || !Number.isFinite(value)
    ? '—'
    : new Intl.NumberFormat(props.locale, { maximumFractionDigits: 2 }).format(value);
}
// Hover tooltip: the label and the basic statistics, one group per line.
const tooltip = computed(() => {
  const lines = [props.label || ariaLabel.value];
  const s = stats.value;
  if (s?.kind === 'numeric') {
    lines.push(`${t('n')} ${s.n} · ${t('missing')} ${s.missing}`);
    lines.push(`${t('mean')} ${formatNumber(s.mean)} · ${t('sd')} ${formatNumber(s.sd)}`);
    lines.push(`${t('min')} ${formatNumber(s.min)} · ${t('median')} ${formatNumber(s.median)} · ${t('max')} ${formatNumber(s.max)}`);
  } else if (s?.kind === 'categorical') {
    lines.push([`${t('n')} ${s.n}`, s.missing === null ? null : `${t('missing')} ${s.missing}`, `${t('unique')} ${s.levels}`].filter(Boolean).join(' · '));
    for (const row of s.top) lines.push(`${row.level}: ${row.count} (${formatNumber(s.n ? (row.count / s.n) * 100 : NaN)}%)`);
  }
  return lines.join('\n');
});

async function refresh() {
  const version = ++requestVersion;
  status.value = 'loading';
  bars.value = [];
  stats.value = null;
  if (props.kind === 'categorical') {
    try {
      let rows;
      let missing = null;
      if (Array.isArray(props.frequencyRows)) {
        rows = props.frequencyRows;
      } else {
        const api = await loadRStats();
        if (version !== requestVersion) return;
        const summary = buildFrequencyTable(props.values, api.core.table);
        rows = summary.rows;
        missing = summary.missing;
      }
      const sorted = rows.slice().sort((a, b) => b.count - a.count);
      // Ordered categories (a defined order, or an ordinal column) in their order; others by count.
      const levels = categoryLevels(props.variable, props.values);
      const ordinal = props.variable?.role === 'ordinal';
      const shown = (levels ? orderFrequencyRows(rows, levels) : sorted).slice(0, 12);
      bars.value = shown.map((row, index) => ({ ...row, position: ordinal ? orderedPosition(index, shown.length) : null }));
      const n = rows.reduce((total, row) => total + (Number(row.count) || 0), 0);
      stats.value = { kind: 'categorical', n, missing, levels: rows.length, top: sorted.slice(0, 5) };
      status.value = bars.value.length ? 'ready' : 'empty';
    } catch {
      if (version !== requestVersion) return;
      status.value = 'unavailable';
    }
    return;
  }
  const values = props.values
    .map((value) => value === null || value === undefined || value === '' ? NaN : Number(value))
    .filter(Number.isFinite);
  if (!values.length) {
    status.value = 'empty';
    return;
  }
  try {
    const [api, core] = await Promise.all([loadRStatsPlot(), loadRStats()]);
    if (version !== requestVersion) return;
    const result = api.histPlotData(values);
    bars.value = result.layers.bars;
    stats.value = { kind: 'numeric', ...summarize(props.values, core.core) };
    status.value = bars.value.length ? 'ready' : 'empty';
  } catch {
    if (version !== requestVersion) return;
    status.value = 'unavailable';
  }
}
watch(() => [props.values, props.kind, props.frequencyRows, props.variable?.role, props.variable?.levels], refresh, { deep: true, immediate: true });
</script>

<template>
  <div class="column-mini-distribution" :class="['is-' + status, 'is-' + kind]" :aria-busy="status === 'loading'">
    <svg v-if="status === 'ready'" :viewBox="`0 0 ${WIDTH} ${HEIGHT}`" role="img" :aria-label="ariaLabel">
      <title>{{ tooltip }}</title>
      <line x1="0" :y1="HEIGHT - 0.5" :x2="WIDTH" :y2="HEIGHT - 0.5" />
      <rect v-for="(bar, index) in bars" :key="index"
        :x="index * barWidth + 0.25"
        :y="HEIGHT - 1 - (Number(bar.count) / maxCount) * (HEIGHT - 3)"
        :width="Math.max(0.5, barWidth - 0.5)"
        :height="(Number(bar.count) / maxCount) * (HEIGHT - 3)"
        :class="{ 'is-ordered': bar.position !== null }" :style="bar.position !== null ? { '--position': bar.position * 100 + '%' } : undefined"
        rx="0.4" />
    </svg>
    <span v-else-if="status === 'unavailable'" class="column-mini-distribution-message">{{ copy.unavailable }}</span>
    <span v-else-if="status === 'loading'" class="sr-only">{{ ariaLabel }}</span>
  </div>
</template>
