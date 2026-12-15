<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { createTranslator } from '../i18n/messages.js';

const props = defineProps({
  fit: { type: Object, required: true },
  forestData: { type: Object, required: true },
  funnelData: { type: Object, required: true },
  exponentiate: { type: Boolean, default: false },
  locale: { type: String, default: 'en' },
});
const forestHost = ref(null);
const funnelHost = ref(null);
let plotModule = null;
let renderVersion = 0;
const t = computed(() => createTranslator(props.locale));
const nf = computed(() => new Intl.NumberFormat(props.locale, { maximumFractionDigits: 3 }));
const fmt = (value) => Number.isFinite(value) ? nf.value.format(value) : '—';
const fmtP = (value) => Number.isFinite(value) ? (value < 0.001 ? '<0.001' : nf.value.format(value)) : '—';
const studies = computed(() => props.forestData.layers.studies || []);
const pooled = computed(() => props.forestData.layers.pooled || []);
const pooledLabel = (type) => type === 'common' ? t.value('metaCommon') : type === 'random' ? t.value('metaRandom') : t.value('metaPrediction');
const displayed = (value) => value;

async function render() {
  const version = ++renderVersion;
  if (!forestHost.value || !funnelHost.value) return;
  try {
    if (!plotModule) plotModule = await import('@observablehq/plot');
    if (version !== renderVersion || !forestHost.value || !funnelHost.value) return;
    const Plot = plotModule;
    const forest = Plot.plot({
      width: Math.max(320, Math.floor(forestHost.value.clientWidth || 720)),
      height: Math.max(300, 170 + studies.value.length * 34 + pooled.value.length * 30),
      marginLeft: 20,
      marginRight: 24,
      marginBottom: 48,
      x: { label: t.value(props.exponentiate ? 'metaRatioScale' : 'metaEffectScale') },
      y: { axis: null, domain: [Math.max(...studies.value.map((d) => d.y), 1) + 0.6, Math.min(...pooled.value.map((d) => d.y), 0) - 0.6] },
      marks: [
        Plot.ruleX([props.exponentiate ? 1 : 0], { stroke: 'currentColor', strokeDasharray: '4,4', strokeOpacity: 0.65 }),
        Plot.ruleY(studies.value, { y: 'y', x1: 'lower', x2: 'upper', stroke: 'currentColor', strokeOpacity: 0.8 }),
        Plot.dot(studies.value, { x: 'estimate', y: 'y', title: (d) => d.label + ': ' + fmt(d.estimate), r: 4 }),
        Plot.ruleY(pooled.value, { y: 'y', x1: 'lower', x2: 'upper', stroke: 'currentColor', strokeWidth: 3 }),
        Plot.dot(pooled.value, { x: 'estimate', y: 'y', title: (d) => pooledLabel(d.type), r: 6, symbol: 'diamond', fill: 'currentColor' }),
      ],
    });
    forest.setAttribute('role', 'img');
    forest.setAttribute('aria-label', t.value('metaForestPlot'));
    forestHost.value.replaceChildren(forest);
    forestHost.value.dataset.rendered = 'true';
    const funnel = Plot.plot({
      width: Math.max(320, Math.floor(funnelHost.value.clientWidth || 720)),
      height: 330,
      marginLeft: 58,
      marginBottom: 48,
      grid: true,
      x: { label: t.value('metaEffectScale') },
      y: { label: t.value('metaStandardError'), reverse: true },
      marks: [
        Plot.line(props.funnelData.layers.region, { x: 'xmin', y: 'y', stroke: 'currentColor', strokeOpacity: 0.45 }),
        Plot.line(props.funnelData.layers.region, { x: 'xmax', y: 'y', stroke: 'currentColor', strokeOpacity: 0.45 }),
        Plot.ruleX([props.funnelData.meta.reference], { stroke: 'currentColor', strokeDasharray: '4,4' }),
        Plot.dot(props.funnelData.layers.studies, { x: 'x', y: 'y', title: (d, i) => t.value('study') + ' ' + (i + 1), r: 4 }),
      ],
    });
    funnel.setAttribute('role', 'img');
    funnel.setAttribute('aria-label', t.value('metaFunnelPlot'));
    funnelHost.value.replaceChildren(funnel);
    funnelHost.value.dataset.rendered = 'true';
  } catch (error) {
    if (version === renderVersion) {
      if (forestHost.value) { forestHost.value.dataset.renderError = error.message || String(error); forestHost.value.textContent = error.message || String(error); }
      if (funnelHost.value) { funnelHost.value.dataset.renderError = error.message || String(error); funnelHost.value.textContent = error.message || String(error); }
    }
  }
}
function handleResize() { render(); }
onMounted(() => { render(); window.addEventListener('resize', handleResize); });
watch(() => [props.fit, props.forestData, props.funnelData, props.exponentiate, props.locale], render);
onBeforeUnmount(() => { window.removeEventListener('resize', handleResize); renderVersion += 1; });
</script>

<template>
  <section class="meta-results" aria-labelledby="meta-results-title">
    <h3 id="meta-results-title">{{ t('metaPooledEstimates') }}</h3>
    <div class="meta-table-wrap">
      <table class="meta-table meta-pooled-table">
        <thead><tr><th scope="col">{{ t('model') }}</th><th scope="col">{{ t('estimate') }}</th><th scope="col">{{ t('lowerCI') }}</th><th scope="col">{{ t('upperCI') }}</th><th scope="col">{{ t('p') }}</th></tr></thead>
        <tbody><tr v-for="row in pooled" :key="row.type"><th scope="row">{{ pooledLabel(row.type) }}</th><td>{{ fmt(displayed(row.estimate)) }}</td><td>{{ fmt(displayed(row.lower)) }}</td><td>{{ fmt(displayed(row.upper)) }}</td><td>{{ row.type === 'prediction' ? '—' : fmtP(row.type === 'common' ? fit['pval.common'] : fit['pval.random']) }}</td></tr></tbody>
      </table>
    </div>
    <dl class="meta-stats">
      <div><dt>{{ t('studies') }}</dt><dd>{{ fit.k }}</dd></div>
      <div><dt>{{ t('tauSquared') }}</dt><dd>{{ fmt(fit.tau2) }}</dd></div>
      <div><dt>{{ t('tauSquaredCI') }}</dt><dd>{{ fmt(fit['lower.tau2']) }}–{{ fmt(fit['upper.tau2']) }}</dd></div>
      <div><dt>{{ t('iSquared') }}</dt><dd>{{ fmt(fit.I2 * 100) }}%</dd></div>
      <div><dt>{{ t('cochranQ') }}</dt><dd>{{ fmt(fit.Q) }}</dd></div>
      <div><dt>{{ t('heterogeneityP') }}</dt><dd>{{ fmtP(fit['pval.Q']) }}</dd></div>
      <div><dt>{{ t('tauMethod') }}</dt><dd>{{ fit.methodTau }}</dd></div>
      <div><dt>{{ t('randomCiMethod') }}</dt><dd>{{ fit.methodRandomCi === 'HK' ? 'Hartung–Knapp' : 'Classic' }}</dd></div>
    </dl>
    <h3 class="meta-plot-title">{{ t('metaForestPlot') }}</h3>
    <div ref="forestHost" class="meta-plot-host meta-forest-host"></div>
    <div class="meta-study-table-wrap">
      <table class="meta-table">
        <thead><tr><th scope="col">{{ t('study') }}</th><th scope="col">{{ t('estimate') }}</th><th scope="col">{{ t('lowerCI') }}</th><th scope="col">{{ t('upperCI') }}</th><th scope="col">{{ t('weight') }}</th></tr></thead>
        <tbody><tr v-for="row in studies" :key="row.label + '-' + row.y"><th scope="row">{{ row.label }}</th><td>{{ fmt(displayed(row.estimate)) }}</td><td>{{ fmt(displayed(row.lower)) }}</td><td>{{ fmt(displayed(row.upper)) }}</td><td>{{ fmt(row.weight) }}%</td></tr></tbody>
      </table>
    </div>
    <h3 class="meta-plot-title">{{ t('metaFunnelPlot') }}</h3>
    <p class="meta-hint">{{ t('metaFunnelHint') }}</p>
    <div ref="funnelHost" class="meta-plot-host"></div>
    <ul v-if="fit.warnings?.length" class="meta-warnings"><li v-for="(warning, index) in fit.warnings" :key="index">{{ warning }}</li></ul>
  </section>
</template>

<style scoped>
.meta-results { margin-top: 1.5rem; border-top: 1px solid var(--border, #d8dee8); padding-top: 1.25rem; }
.meta-results h3 { margin: 0; font-size: 1rem; }
.meta-table-wrap, .meta-study-table-wrap { overflow-x: auto; margin-top: .75rem; }
.meta-table { width: 100%; border-collapse: collapse; font-size: .875rem; font-variant-numeric: tabular-nums; }
.meta-table th, .meta-table td { padding: .5rem .65rem; border-bottom: 1px solid var(--border, #d8dee8); text-align: right; white-space: nowrap; }
.meta-table th:first-child { text-align: left; }
.meta-stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(125px, 1fr)); gap: .5rem; margin: 1rem 0; }
.meta-stats div { padding: .6rem; background: var(--surface-muted, #f5f7fa); border-radius: .45rem; }
.meta-stats dt { color: var(--muted, #586579); font-size: .875rem; }
.meta-stats dd { margin: .2rem 0 0; font-weight: 650; font-variant-numeric: tabular-nums; }
.meta-plot-title { margin-top: 1.5rem !important; }
.meta-plot-host { width: 100%; min-height: 300px; margin-top: .5rem; }
.meta-plot-host :deep(svg) { display: block; max-width: 100%; height: auto; }
.meta-hint, .meta-warnings { color: var(--muted, #586579); font-size: .875rem; line-height: 1.5; }
</style>
