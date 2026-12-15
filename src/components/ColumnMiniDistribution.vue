<script setup>
import { computed, ref, watch } from 'vue';
import { loadRStats, loadRStatsPlot } from '../services/rstats.js';
import { buildFrequencyTable } from '../services/frequencies.js';

const props = defineProps({
  values: { type: Array, default: () => [] },
  locale: { type: String, default: 'en' },
  label: { type: String, default: '' },
  kind: { type: String, default: 'numeric' },
  frequencyRows: { type: Array, default: null },
});
const bars = ref([]);
const status = ref('loading');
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
const ariaLabel = computed(() => (props.kind === 'categorical' ? copy.value.categorical : copy.value.distribution) + ' ' + props.label);
const maxCount = computed(() => Math.max(1, ...bars.value.map((bar) => Number(bar.count) || 0)));

async function refresh() {
  const version = ++requestVersion;
  status.value = 'loading';
  bars.value = [];
  if (props.kind === 'categorical') {
    try {
      if (Array.isArray(props.frequencyRows)) {
        bars.value = props.frequencyRows.slice().sort((a, b) => b.count - a.count).slice(0, 12);
      } else {
        const api = await loadRStats();
        if (version !== requestVersion) return;
        const summary = buildFrequencyTable(props.values, api.core.table);
        bars.value = summary.rows.slice().sort((a, b) => b.count - a.count).slice(0, 12);
      }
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
    const api = await loadRStatsPlot();
    if (version !== requestVersion) return;
    const result = api.histPlotData(values);
    bars.value = result.layers.bars;
    status.value = bars.value.length ? 'ready' : 'empty';
  } catch {
    if (version !== requestVersion) return;
    status.value = 'unavailable';
  }
}
watch(() => [props.values, props.kind, props.frequencyRows], refresh, { deep: true, immediate: true });
</script>

<template>
  <div class="column-mini-distribution" :class="['is-' + status, 'is-' + kind]" :aria-busy="status === 'loading'">
    <svg v-if="status === 'ready'" viewBox="0 0 120 32" preserveAspectRatio="none" role="img" :aria-label="ariaLabel">
      <title>{{ ariaLabel }}</title>
      <line x1="0" y1="31.5" x2="120" y2="31.5" />
      <rect v-for="(bar, index) in bars" :key="index"
        :x="index * (120 / bars.length) + 0.5"
        :y="31 - (Number(bar.count) / maxCount) * 29"
        :width="Math.max(1, 120 / bars.length - 1)"
        :height="(Number(bar.count) / maxCount) * 29"
        rx="0.7" />
    </svg>
    <span v-else-if="status === 'unavailable'" class="column-mini-distribution-message">{{ copy.unavailable }}</span>
    <span v-else-if="status === 'loading'" class="sr-only">{{ ariaLabel }}</span>
  </div>
</template>
