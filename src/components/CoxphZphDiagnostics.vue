<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { createTranslator } from '../i18n/messages.js';

const props = defineProps({
  diagnostics: { type: Object, default: null },
  error: { type: String, default: '' },
  locale: { type: String, default: 'en' },
});
const host = ref(null);
let plotModule = null;
let renderVersion = 0;
const t = computed(() => createTranslator(props.locale));
const terms = computed(() => (props.diagnostics?.rowNames || []).filter((name) => name !== 'GLOBAL'));
const tests = computed(() => {
  const d = props.diagnostics;
  if (!d) return [];
  return d.rowNames.map((term, i) => ({
    term,
    chisq: d.chisq?.[i],
    df: d.df?.[i],
    p: d.p?.[i],
    global: term === 'GLOBAL',
  }));
});
const points = computed(() => {
  const d = props.diagnostics;
  if (!d || !Array.isArray(d.y)) return [];
  const rows = [];
  d.y.forEach((values, i) => values.forEach((value, j) => {
    if (Number.isFinite(value) && Number.isFinite(d.x?.[i])) {
      rows.push({ time: d.x[i], residual: value, term: terms.value[j] || 'Term ' + (j + 1) });
    }
  }));
  return rows;
});
const nf = computed(() => new Intl.NumberFormat(props.locale, { maximumFractionDigits: 3 }));
const fmt = (value) => Number.isFinite(value) ? nf.value.format(value) : '—';
const fmtP = (value) => Number.isFinite(value) ? (value < 0.001 ? '<0.001' : nf.value.format(value)) : '—';

async function render() {
  const version = ++renderVersion;
  if (!host.value || !props.diagnostics || !points.value.length) return;
  try {
    if (!plotModule) plotModule = await import('@observablehq/plot');
    if (version !== renderVersion || !host.value) return;
    const Plot = plotModule;
    const svg = Plot.plot({
      width: Math.max(320, Math.floor(host.value.clientWidth || 720)),
      height: 300,
      marginLeft: 58,
      marginBottom: 48,
      grid: true,
      x: { label: t.value('phTransformedTime') },
      y: { label: t.value('phScaledSchoenfeld') },
      color: { legend: true },
      marks: [
        Plot.ruleY([0], { stroke: 'currentColor', strokeDasharray: '4,4', strokeOpacity: 0.7 }),
        Plot.dot(points.value, { x: 'time', y: 'residual', fill: 'term', title: (d) => d.term + ': ' + fmt(d.residual), r: 3.5, opacity: 0.75 }),
      ],
    });
    const chartSvg = svg.matches?.('svg') ? svg : svg.querySelectorAll?.('svg')?.item((svg.querySelectorAll('svg').length || 1) - 1);
    chartSvg?.setAttribute('role', 'img');
    chartSvg?.setAttribute('aria-label', t.value('phResidualPlot'));
    host.value.replaceChildren(svg);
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
watch(() => [props.diagnostics, props.locale], render);
onBeforeUnmount(() => { window.removeEventListener('resize', handleResize); renderVersion += 1; });
</script>

<template>
  <section class="cox-zph-diagnostics" aria-labelledby="cox-zph-title">
    <h3 id="cox-zph-title">{{ t('phDiagnosticsTitle') }}</h3>
    <p v-if="error" class="cox-zph-message" role="status">{{ t('phDiagnosticsUnavailable') }} {{ error }}</p>
    <template v-else-if="diagnostics">
      <p class="cox-zph-description">{{ t('phDiagnosticsHint') }}</p>
      <div ref="host" class="cox-zph-plot-host"></div>
      <div class="cox-zph-table-wrap">
        <table class="cox-zph-table">
          <thead><tr><th scope="col">{{ t('term') }}</th><th scope="col">{{ t('chiSquare') }}</th><th scope="col">{{ t('df') }}</th><th scope="col">{{ t('p') }}</th></tr></thead>
          <tbody>
            <tr v-for="row in tests" :key="row.term" :class="{ 'cox-zph-global': row.global }">
              <th scope="row">{{ row.term === 'GLOBAL' ? t('global') : row.term }}</th>
              <td>{{ fmt(row.chisq) }}</td><td>{{ fmt(row.df) }}</td><td>{{ fmtP(row.p) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <ul v-if="diagnostics.warnings?.length" class="cox-zph-warnings">
        <li v-for="(warning, index) in diagnostics.warnings" :key="index">{{ warning }}</li>
      </ul>
      <p class="cox-zph-footnote">{{ t('phDiagnosticsInterpretation') }}</p>
    </template>
    <p v-else class="cox-zph-message">{{ t('phDiagnosticsUnavailable') }}</p>
  </section>
</template>

<style scoped>
.cox-zph-diagnostics { margin-top: 1.5rem; border-top: 1px solid var(--border, #d8dee8); padding-top: 1.25rem; }
.cox-zph-diagnostics h3 { margin: 0; font-size: 1rem; }
.cox-zph-description, .cox-zph-footnote, .cox-zph-message { color: var(--muted, #586579); font-size: .875rem; line-height: 1.55; }
.cox-zph-plot-host { width: 100%; min-height: 280px; margin-top: .75rem; }
.cox-zph-plot-host :deep(svg) { display: block; max-width: 100%; height: auto; }
.cox-zph-table-wrap { overflow-x: auto; margin-top: .75rem; }
.cox-zph-table { width: 100%; border-collapse: collapse; font-size: .875rem; font-variant-numeric: tabular-nums; }
.cox-zph-table th, .cox-zph-table td { padding: .5rem .65rem; border-bottom: 1px solid var(--border, #d8dee8); text-align: right; white-space: nowrap; }
.cox-zph-table th:first-child { text-align: left; }
.cox-zph-global { font-weight: 700; }
.cox-zph-warnings { color: var(--muted, #586579); font-size: .875rem; }
</style>
