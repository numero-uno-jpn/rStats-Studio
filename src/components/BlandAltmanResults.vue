<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { createTranslator } from '../i18n/messages.js';

const props = defineProps({
  fit: { type: Object, required: true },
  plotData: { type: Object, required: true },
  locale: { type: String, default: 'en' },
});
const host = ref(null);
let plotModule = null;
let renderVersion = 0;
const t = computed(() => createTranslator(props.locale));
const nf = computed(() => new Intl.NumberFormat(props.locale, { maximumFractionDigits: 4 }));
const fmt = (value) => Number.isFinite(value) ? nf.value.format(value) : '—';
const intervalRows = computed(() => props.plotData.layers.intervals.map((interval) => ({
  kind: interval.kind,
  lower: interval.lower,
  upper: interval.upper,
})));
const points = computed(() => props.plotData.layers.points.map((point, index) => ({ ...point, index: index + 1 })));
const lineRows = computed(() => props.plotData.layers.lines.map((line) => ({
  kind: line.kind,
  kindKey: line.kind === 'lower limit' ? 'blandAltmanLower' : line.kind === 'upper limit' ? 'blandAltmanUpper' : 'blandAltmanMeanDifference',
  value: line.y,
})));

async function render() {
  const version = ++renderVersion;
  if (!host.value || !points.value.length) return;
  try {
    if (!plotModule) plotModule = await import('@observablehq/plot');
    if (version !== renderVersion || !host.value) return;
    const Plot = plotModule;
    const svg = Plot.plot({
      width: Math.max(320, Math.floor(host.value.clientWidth || 720)),
      height: 360,
      marginLeft: 66,
      marginBottom: 54,
      grid: true,
      x: { label: t.value('blandAltmanMean') },
      y: { label: t.value('blandAltmanDifference') },
      marks: [
        Plot.ruleY(lineRows.value, { y: 'value', stroke: 'kind', strokeDasharray: (d) => d.kind === 'mean difference' ? null : '5,4', strokeWidth: 1.6 }),
        Plot.dot(points.value, { x: 'x', y: 'y', r: 3.5, opacity: 0.75, title: (d) => t.value('blandAltmanPair') + ' ' + (d.index ?? '') }),
      ],
    });
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', t.value('blandAltmanPlot'));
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
watch(() => [props.plotData, props.locale], render);
onBeforeUnmount(() => { window.removeEventListener('resize', handleResize); renderVersion += 1; });
</script>

<template>
  <section class="bland-altman-results" aria-labelledby="bland-altman-title">
    <h3 id="bland-altman-title">{{ t('blandAltmanPlot') }}</h3>
    <p class="bland-altman-meta">{{ t('records') }}: {{ fit.n }} · {{ t('blandAltmanConfidence') }}: {{ fmt(fit.confLevel * 100) }}%</p>
    <div ref="host" class="bland-altman-plot-host"></div>
    <h3>{{ t('blandAltmanLimits') }}</h3>
    <div class="bland-altman-table-wrap">
      <table class="bland-altman-table">
        <thead><tr><th scope="col">{{ t('blandAltmanMeasure') }}</th><th scope="col">{{ t('estimate') }}</th><th scope="col">{{ t('ciLowerLimit') }}</th><th scope="col">{{ t('ciUpperLimit') }}</th></tr></thead>
        <tbody>
          <tr v-for="row in lineRows" :key="row.kind">
            <th scope="row">{{ t(row.kindKey) }}</th>
            <td>{{ fmt(row.value) }}</td>
            <td>{{ fmt(intervalRows.find((item) => item.kind === row.kind)?.lower) }}</td>
            <td>{{ fmt(intervalRows.find((item) => item.kind === row.kind)?.upper) }}</td>
          </tr>
        </tbody>
      </table>
    </div>
    <p v-if="fit.warnings?.length" class="bland-altman-warnings">{{ fit.warnings.join(' · ') }}</p>
  </section>
</template>

<style scoped>
.bland-altman-results { margin-top: 1.5rem; border-top: 1px solid var(--border, #d8dee8); padding-top: 1.25rem; }
.bland-altman-results h3 { margin: 0; font-size: 1rem; }
.bland-altman-meta { color: var(--muted, #586579); font-size: .875rem; }
.bland-altman-plot-host { width: 100%; min-height: 340px; margin: .75rem 0 1.25rem; }
.bland-altman-plot-host :deep(svg) { display: block; max-width: 100%; height: auto; }
.bland-altman-table-wrap { overflow-x: auto; margin-top: .75rem; }
.bland-altman-table { width: 100%; border-collapse: collapse; font-size: .875rem; font-variant-numeric: tabular-nums; }
.bland-altman-table th, .bland-altman-table td { padding: .5rem .65rem; border-bottom: 1px solid var(--border, #d8dee8); text-align: right; white-space: nowrap; }
.bland-altman-table th:first-child { text-align: left; }
.bland-altman-warnings { color: var(--muted, #586579); font-size: .875rem; }
</style>
