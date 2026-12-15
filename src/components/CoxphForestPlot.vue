<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { createTranslator } from '../i18n/messages.js';

const props = defineProps({
  plotData: { type: Object, required: true },
  locale: { type: String, default: 'en' },
  confLevel: { type: Number, default: 0.95 },
});
const host = ref(null);
let plotModule = null;
let renderVersion = 0;
const t = computed(() => createTranslator(props.locale));
const rows = computed(() => props.plotData.layers.rows.map((row) => ({
  ...row,
  label: row.level ? row.term + ' (' + row.level + ')' : row.term,
})));
const nf = computed(() => new Intl.NumberFormat(props.locale, { maximumFractionDigits: 3 }));
const fmt = (value) => Number.isFinite(value) ? nf.value.format(value) : '—';
const fmtP = (value) => Number.isFinite(value) ? (value < 0.001 ? '<0.001' : nf.value.format(value)) : '—';

async function render() {
  const version = ++renderVersion;
  if (!host.value) return;
  try {
    if (!plotModule) plotModule = await import('@observablehq/plot');
    if (version !== renderVersion || !host.value) return;
    const Plot = plotModule;
    const estimated = rows.value.filter((row) => !row.reference);
    const marks = [
      Plot.ruleX([1], { stroke: 'currentColor', strokeDasharray: '4,4', strokeOpacity: 0.7 }),
      Plot.ruleY(estimated, { y: 'label', x1: 'lower', x2: 'upper', stroke: 'term' }),
      Plot.dot(rows.value, { x: 'estimate', y: 'label', fill: 'term', r: 4 }),
    ];
    const output = Plot.plot({
      width: Math.max(320, Math.floor(host.value.clientWidth || 720)),
      height: Math.max(280, rows.value.length * 42 + 90),
      marginLeft: 150,
      marginBottom: 56,
      grid: true,
      x: { type: 'log', label: t.value('hazardRatio') },
      y: { label: null, domain: rows.value.map((row) => row.label) },
      color: { legend: false },
      marks,
    });
    const chartSvg = output.matches?.('svg') ? output : output.querySelectorAll?.('svg')?.item((output.querySelectorAll('svg').length || 1) - 1);
    chartSvg?.setAttribute('role', 'img');
    chartSvg?.setAttribute('aria-label', t.value('coxForestPlot'));
    host.value.replaceChildren(output);
    host.value.dataset.rendered = 'true';
    delete host.value.dataset.renderError;
  } catch (error) {
    if (version === renderVersion && host.value) {
      host.value.dataset.renderError = error.message || String(error);
      host.value.textContent = error.message || String(error);
    }
  }
}
function handleResize() { render(); }
onMounted(() => { render(); window.addEventListener('resize', handleResize); });
watch(() => [props.plotData, props.locale], render);
onBeforeUnmount(() => { window.removeEventListener('resize', handleResize); renderVersion += 1; });
</script>

<template>
  <section class="cox-forest-plot" aria-labelledby="cox-forest-title">
    <h3 id="cox-forest-title">{{ t('coxForestPlot') }}</h3>
    <div ref="host" class="cox-forest-plot-host"></div>
    <div class="cox-forest-table-wrap">
      <table class="cox-forest-table">
        <thead><tr><th>{{ t('variable') }}</th><th>{{ t('hazardRatio') }}</th><th>{{ t('coxLowerCI') }} ({{ fmt(confLevel * 100) }}%)</th><th>{{ t('coxUpperCI') }} ({{ fmt(confLevel * 100) }}%)</th><th>{{ t('p') }}</th></tr></thead>
        <tbody>
          <tr v-for="row in rows" :key="row.coef || row.label">
            <th scope="row">{{ row.label }}<span v-if="row.reference" class="cox-reference"> ({{ t('referenceLevel') }})</span></th>
            <td>{{ fmt(row.estimate) }}</td><td>{{ fmt(row.lower) }}</td><td>{{ fmt(row.upper) }}</td><td>{{ fmtP(row.pValue) }}</td>
          </tr>
        </tbody>
      </table>
    </div>
    <p class="cox-forest-meta">{{ t('records') }}: {{ plotData.meta.n }} · {{ t('events') }}: {{ plotData.meta.nevent }}</p>
  </section>
</template>

<style scoped>
.cox-forest-plot { margin-top: 1.5rem; border-top: 1px solid var(--border, #d8dee8); padding-top: 1.25rem; }
.cox-forest-plot h3 { margin: 0; font-size: 1rem; }
.cox-forest-plot-host { min-height: 260px; width: 100%; margin-top: .75rem; }
.cox-forest-plot-host :deep(svg) { display: block; max-width: 100%; height: auto; }
.cox-forest-table-wrap { overflow-x: auto; margin-top: .75rem; }
.cox-forest-table { border-collapse: collapse; width: 100%; font-size: .875rem; font-variant-numeric: tabular-nums; }
.cox-forest-table th, .cox-forest-table td { border-bottom: 1px solid var(--border, #d8dee8); padding: .45rem .6rem; text-align: right; white-space: nowrap; }
.cox-forest-table th:first-child { text-align: left; }
.cox-reference { color: var(--muted, #586579); font-weight: 400; }
.cox-forest-meta { color: var(--muted, #586579); font-size: .875rem; margin-top: .65rem; }
</style>
