<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { createTranslator } from '../i18n/messages.js';

const props = defineProps({
  chartType: { type: String, required: true },
  qccType: { type: String, default: 'xbar.one' }, 
  fit: { type: Object, required: true },
  plotData: { type: Object, required: true },
  locale: { type: String, default: 'en' },
});
const host = ref(null);
let plotModule = null;
let renderVersion = 0;
const t = computed(() => createTranslator(props.locale));
const nf = computed(() => new Intl.NumberFormat(props.locale, { maximumFractionDigits: 4 }));
const fmt = (value) => Array.isArray(value) ? value.map((item) => fmt(item)).join(', ') : Number.isFinite(value) ? nf.value.format(value) : '—';
const violationCount = computed(() => {
  if (props.chartType === 'shewhart') return (props.fit.violations?.beyondLimits?.length || 0) + (props.fit.violations?.violatingRuns?.length || 0);
  if (props.chartType === 'cusum') return (props.fit.violations?.lower?.length || 0) + (props.fit.violations?.upper?.length || 0);
  return props.fit.violations?.length || 0;
});
const titleKey = computed(() => props.chartType === 'shewhart'
  ? ({ 'xbar.one': 'qualityControlQccIndividuals', xbar: 'qualityControlQccXbar', R: 'qualityControlQccR', S: 'qualityControlQccS', p: 'qualityControlQccP', np: 'qualityControlQccNp', c: 'qualityControlQccC', u: 'qualityControlQccU', g: 'qualityControlQccG' }[props.qccType] || 'qualityControlShewhart')
  : props.chartType === 'cusum' ? 'qualityControlCusum' : 'qualityControlEwma');

async function render() {
  const version = ++renderVersion;
  if (!host.value) return;
  try {
    if (!plotModule) plotModule = await import('@observablehq/plot');
    if (version !== renderVersion || !host.value) return;
    const Plot = plotModule;
    let marks = [];
    if (props.chartType === 'shewhart') {
      const limits = props.plotData.layers.limits;
      marks = [
        Plot.line(limits, { x: 'x', y: 'ucl', stroke: 'currentColor', strokeDasharray: '4,4' }),
        Plot.line(limits, { x: 'x', y: 'center', stroke: 'currentColor' }),
        Plot.line(limits, { x: 'x', y: 'lcl', stroke: 'currentColor', strokeDasharray: '4,4' }),
        Plot.dot(props.plotData.layers.points, { x: 'x', y: 'y', fill: 'status', stroke: 'phase', r: 4, title: 'label' }),
      ];
    } else if (props.chartType === 'cusum') {
      marks = [
        Plot.ruleY(props.plotData.layers.boundaries, { y: 'y', stroke: 'currentColor', strokeDasharray: '4,4' }),
        Plot.line(props.plotData.layers.sums, { x: 'x', y: 'y', stroke: 'side' }),
        Plot.dot(props.plotData.layers.sums, { x: 'x', y: 'y', fill: 'violation', r: 3 }),
      ];
    } else {
      marks = [
        Plot.line(props.plotData.layers.smooth, { x: 'x', y: 'ucl', stroke: 'currentColor', strokeDasharray: '4,4' }),
        Plot.line(props.plotData.layers.smooth, { x: 'x', y: 'lcl', stroke: 'currentColor', strokeDasharray: '4,4' }),
        Plot.ruleY(props.plotData.layers.center, { y: 'y', stroke: 'currentColor' }),
        Plot.line(props.plotData.layers.smooth, { x: 'x', y: 'y', stroke: 'currentColor' }),
        Plot.dot(props.plotData.layers.points, { x: 'x', y: 'y', fill: 'phase', r: 3 }),
      ];
    }
    const svg = Plot.plot({
      width: Math.max(320, Math.floor(host.value.clientWidth || 720)),
      height: 360,
      marginLeft: 66,
      marginBottom: 52,
      grid: true,
      x: { label: t.value('qualityControlObservation') },
      y: { label: t.value('qualityControlStatistic') },
      marks,
    });
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', t.value(titleKey.value));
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
watch(() => [props.chartType, props.qccType, props.plotData, props.locale], render);
onBeforeUnmount(() => { window.removeEventListener('resize', handleResize); renderVersion += 1; });
</script>

<template>
  <section class="quality-control-results" aria-labelledby="quality-control-title">
    <h3 id="quality-control-title">{{ t(titleKey) }}</h3>
    <p class="quality-control-meta">
      <span v-if="fit.newstatistics?.length">{{ t('qualityControlNewDataCount') }}: {{ fit.newstatistics.length }} · </span>
      {{ t('qualityControlCenter') }}: {{ fmt(fit.center) }}
      · {{ t('qualityControlStdDev') }}: {{ fmt(fit.stdDev) }}
      · {{ t('qualityControlViolations') }}: {{ violationCount }}
    </p>
    <div ref="host" class="quality-control-plot-host"></div>
    <ul v-if="fit.warnings?.length" class="quality-control-warnings"><li v-for="(warning, index) in fit.warnings" :key="index">{{ warning }}</li></ul>
  </section>
</template>

<style scoped>
.quality-control-results { margin-top: 1.5rem; border-top: 1px solid var(--border, #d8dee8); padding-top: 1.25rem; }
.quality-control-results h3 { margin: 0; font-size: 1rem; }
.quality-control-meta { color: var(--muted, #586579); font-size: .84rem; font-variant-numeric: tabular-nums; }
.quality-control-plot-host { width: 100%; min-height: 340px; margin: .75rem 0 1.25rem; }
.quality-control-plot-host :deep(svg) { display: block; max-width: 100%; height: auto; }
.quality-control-warnings { color: var(--muted, #586579); font-size: .82rem; }
</style>
