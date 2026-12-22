<script setup>
import { computed, ref, watch } from 'vue';
import { distributionOf, statisticsLines } from '../services/column-distribution.js';
import { createTranslator } from '../i18n/messages.js';

const props = defineProps({
  values: { type: Array, default: () => [] },
  locale: { type: String, default: 'en' },
  label: { type: String, default: '' },
  kind: { type: String, default: 'numeric' },
  frequencyRows: { type: Array, default: null },
  // The column (optional): its category order and whether it is ordinal (bars in that order, shaded by it).
  variable: { type: Object, default: null },
  // The calculated distribution (services/column-distribution.js), when the owner has it already; `values` are not read then.
  distribution: { type: Object, default: null },
  // Beside the column's name, with the statistics shown elsewhere: hidden from screen readers, without a title.
  decorative: { type: Boolean, default: false },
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
const ariaLabel = computed(() => (props.kind === 'categorical' ? copy.value.categorical : copy.value.distribution) + ' ' + props.label);
const maxCount = computed(() => Math.max(1, ...bars.value.map((bar) => Number(bar.count) || 0)));
const barWidth = computed(() => WIDTH / Math.max(1, bars.value.length));

// Hover tooltip: the label and the basic statistics, one group per line.
const tooltip = computed(() => [props.label || ariaLabel.value, ...statisticsLines(stats.value, translator.value, props.locale)].join('\n'));

function show(next) {
  bars.value = next.bars;
  stats.value = next.stats;
  status.value = next.status;
}
async function refresh() {
  const version = ++requestVersion;
  if (props.distribution) { show(props.distribution); return; }
  show({ status: 'loading', bars: [], stats: null });
  try {
    const next = await distributionOf(props);
    if (version === requestVersion) show(next);
  } catch {
    if (version === requestVersion) status.value = 'unavailable';
  }
}
watch(() => props.distribution, refresh);
watch(() => [props.values, props.kind, props.frequencyRows, props.variable?.role, props.variable?.levels], refresh, { deep: true, immediate: true });
</script>

<template>
  <div class="column-mini-distribution" :class="['is-' + status, 'is-' + kind]" :aria-busy="status === 'loading'" :aria-hidden="decorative || undefined">
    <svg v-if="status === 'ready'" :viewBox="`0 0 ${WIDTH} ${HEIGHT}`" role="img" :aria-label="ariaLabel">
      <title v-if="!decorative">{{ tooltip }}</title>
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
