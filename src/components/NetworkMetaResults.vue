<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { createTranslator } from '../i18n/messages.js';

const props = defineProps({
  fit: { type: Object, required: true },
  graphData: { type: Object, required: true },
  ranking: { type: Object, required: true },
  split: { type: Object, required: true },
  league: { type: Array, required: true },
  smallValues: { type: String, default: 'desirable' },
  exponentiate: { type: Boolean, default: false },
  locale: { type: String, default: 'en' },
});
const host = ref(null);
let plotModule = null;
let renderVersion = 0;
const t = computed(() => createTranslator(props.locale));
const nf = computed(() => new Intl.NumberFormat(props.locale, { maximumFractionDigits: 3 }));
const fmt = (value) => Number.isFinite(value) ? nf.value.format(props.exponentiate ? Math.exp(value) : value) : '—';
const fmtRaw = (value) => Number.isFinite(value) ? nf.value.format(value) : '—';
const fmtP = (value) => Number.isFinite(value) ? (value < 0.001 ? '<0.001' : nf.value.format(value)) : '—';
const rankingRows = computed(() => Object.entries(props.ranking).map(([treatment, score]) => ({ treatment, score })).sort((a, b) => b.score - a.score));
const splitRows = computed(() => props.split['compare.random'].comparison.map((comparison, index) => ({
  comparison,
  direct: props.split['direct.random'].TE[index],
  indirect: props.split['indirect.random'].TE[index],
  difference: props.split['compare.random'].TE[index],
  lower: props.split['compare.random'].lower[index],
  upper: props.split['compare.random'].upper[index],
  p: props.split['compare.random'].p[index],
  proportion: props.split['prop.random'][index],
})));
const rows = computed(() => {
  const fit = props.fit;
  const ref = fit.referenceGroup || fit.trts[0];
  const j = fit.trts.indexOf(ref);
  return fit.trts.filter((treatment) => treatment !== ref).map((treatment) => {
    const i = fit.trts.indexOf(treatment);
    return {
      treatment,
      reference: ref,
      common: fit['TE.common'].values[i][j],
      commonLower: fit['lower.common'].values[i][j],
      commonUpper: fit['upper.common'].values[i][j],
      random: fit['TE.random'].values[i][j],
      randomLower: fit['lower.random'].values[i][j],
      randomUpper: fit['upper.random'].values[i][j],
      predictLower: fit['lower.predict'].values[i][j],
      predictUpper: fit['upper.predict'].values[i][j],
    };
  });
});
async function render() {
  const version = ++renderVersion;
  if (!host.value) return;
  try {
    if (!plotModule) plotModule = await import('@observablehq/plot');
    if (version !== renderVersion || !host.value) return;
    const Plot = plotModule;
    const nodes = props.graphData.layers.nodes;
    const edges = props.graphData.layers.edges;
    const svg = Plot.plot({
      width: Math.max(320, Math.min(640, Math.floor(host.value.clientWidth || 520))),
      height: 400,
      aspectRatio: 1,
      x: { domain: [-1.25, 1.25], axis: null },
      y: { domain: [-1.25, 1.25], axis: null },
      marks: [
        Plot.link(edges, { x1: 'x1', y1: 'y1', x2: 'x2', y2: 'y2', stroke: 'currentColor', strokeOpacity: 0.6, strokeWidth: (d) => 1 + Math.log2(d.studies), title: (d) => d.from + ' – ' + d.to + ': ' + d.studies + ' ' + t.value('studies') }),
        Plot.dot(nodes, { x: 'x', y: 'y', r: 13, fill: 'currentColor' }),
        Plot.text(nodes, { x: 'x', y: 'y', text: 'label', fill: 'white', fontWeight: 700, fontSize: 12 }),
      ],
    });
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', t.value('networkGraph'));
    host.value.replaceChildren(svg);
    host.value.dataset.rendered = 'true';
  } catch (error) {
    if (version === renderVersion && host.value) {
      host.value.dataset.renderError = error.message || String(error);
      host.value.textContent = error.message || String(error);
    }
  }
}
function handleResize() { render(); }
onMounted(() => { render(); window.addEventListener('resize', handleResize); });
watch(() => [props.fit, props.graphData, props.locale], render);
onBeforeUnmount(() => { window.removeEventListener('resize', handleResize); renderVersion += 1; });
</script>

<template>
  <section class="network-meta-results" aria-labelledby="network-meta-title">
    <h3 id="network-meta-title">{{ t('networkComparisons') }}</h3>
    <p class="network-meta-hint">{{ t('networkReference') }}: <strong>{{ fit.referenceGroup || fit.trts[0] }}</strong></p>
    <div class="network-meta-table-wrap">
      <table class="network-meta-table network-meta-estimates">
        <thead><tr><th scope="col">{{ t('treatment') }}</th><th scope="col">{{ t('metaCommon') }}</th><th scope="col">{{ t('metaRandom') }}</th><th scope="col">{{ t('metaPrediction') }}</th></tr></thead>
        <tbody>
          <tr v-for="row in rows" :key="row.treatment">
            <th scope="row">{{ row.treatment }} {{ t('versus') }} {{ row.reference }}</th>
            <td>{{ fmt(row.common) }} ({{ fmt(row.commonLower) }}, {{ fmt(row.commonUpper) }})</td>
            <td>{{ fmt(row.random) }} ({{ fmt(row.randomLower) }}, {{ fmt(row.randomUpper) }})</td>
            <td>{{ fmt(row.predictLower) }}–{{ fmt(row.predictUpper) }}</td>
          </tr>
        </tbody>
      </table>
    </div>
    <h3 class="network-meta-diagnostics-title">{{ t('networkRankingTitle') }}</h3>
    <p class="network-meta-hint">{{ t('networkRankingHint') }} {{ t(props.smallValues === 'desirable' ? 'networkLowerDesirable' : 'networkHigherDesirable') }}</p>
    <div class="network-meta-table-wrap">
      <table class="network-meta-table network-meta-ranking">
        <thead><tr><th scope="col">{{ t('treatment') }}</th><th scope="col">{{ t('networkPScore') }}</th><th scope="col">{{ t('networkRank') }}</th></tr></thead>
        <tbody><tr v-for="(row, index) in rankingRows" :key="row.treatment"><th scope="row">{{ row.treatment }}</th><td>{{ fmtRaw(row.score) }}</td><td>{{ index + 1 }}</td></tr></tbody>
      </table>
    </div>
    <h3 class="network-meta-diagnostics-title">{{ t('networkSplitTitle') }}</h3>
    <p class="network-meta-hint">{{ t('networkSplitHint') }}</p>
    <div class="network-meta-table-wrap">
      <table class="network-meta-table network-meta-split">
        <thead><tr><th scope="col">{{ t('networkComparisonHeading') }}</th><th scope="col">{{ t('networkDirect') }}</th><th scope="col">{{ t('networkIndirect') }}</th><th scope="col">{{ t('networkDifference') }}</th><th scope="col">{{ t('networkPValue') }}</th><th scope="col">{{ t('networkDirectProportion') }}</th></tr></thead>
        <tbody><tr v-for="row in splitRows" :key="row.comparison"><th scope="row">{{ row.comparison }}</th><td>{{ fmt(row.direct) }}</td><td>{{ fmt(row.indirect) }}</td><td>{{ fmt(row.difference) }} ({{ fmt(row.lower) }}, {{ fmt(row.upper) }})</td><td>{{ fmtP(row.p) }}</td><td>{{ fmtRaw(row.proportion) }}</td></tr></tbody>
      </table>
    </div>
    <h3 class="network-meta-diagnostics-title">{{ t('networkLeagueTitle') }}</h3>
    <p class="network-meta-hint">{{ t('networkLeagueHint') }}</p>
    <div class="network-meta-table-wrap">
      <table class="network-meta-table network-meta-league">
        <thead><tr><th scope="col">{{ t('networkLeagueRow') }}</th><th v-for="treatment in fit.trts" :key="treatment" scope="col">{{ treatment }}</th></tr></thead>
        <tbody><tr v-for="(row, index) in league" :key="fit.trts[index]"><th scope="row">{{ fit.trts[index] }}</th><td v-for="(value, j) in row" :key="fit.trts[j]">{{ value }}</td></tr></tbody>
      </table>
    </div>
    <h3 class="network-meta-graph-title">{{ t('networkGraph') }}</h3>
    <p class="network-meta-hint">{{ t('networkGraphHint') }}</p>
    <div ref="host" class="network-meta-graph"></div>
    <dl class="network-meta-stats">
      <div><dt>{{ t('studies') }}</dt><dd>{{ fit.k }}</dd></div>
      <div><dt>{{ t('comparisons') }}</dt><dd>{{ fit.m }}</dd></div>
      <div><dt>{{ t('treatments') }}</dt><dd>{{ fit.n }}</dd></div>
      <div><dt>{{ t('tauSquared') }}</dt><dd>{{ fmtRaw(fit.tau2) }}</dd></div>
      <div><dt>{{ t('iSquared') }}</dt><dd>{{ fmtRaw(fit.I2 * 100) }}%</dd></div>
      <div><dt>{{ t('cochranQ') }}</dt><dd>{{ fmtRaw(fit.Q) }}</dd></div>
      <div><dt>{{ t('withinDesignQ') }}</dt><dd>{{ fmtRaw(fit['Q.heterogeneity']) }}</dd></div>
      <div><dt>{{ t('betweenDesignQ') }}</dt><dd>{{ fmtRaw(fit['Q.inconsistency']) }}</dd></div>
    </dl>
    <ul v-if="fit.warnings?.length" class="network-meta-warnings"><li v-for="(warning, index) in fit.warnings" :key="index">{{ warning }}</li></ul>
  </section>
</template>

<style scoped>
.network-meta-results { margin-top: 1.5rem; border-top: 1px solid var(--border, #d8dee8); padding-top: 1.25rem; }
.network-meta-results h3 { margin: 0; font-size: 1rem; }
.network-meta-hint, .network-meta-warnings { color: var(--muted, #586579); font-size: .875rem; line-height: 1.5; }
.network-meta-table-wrap { overflow-x: auto; margin-top: .75rem; }
.network-meta-table { width: 100%; border-collapse: collapse; font-size: .875rem; font-variant-numeric: tabular-nums; }
.network-meta-table th, .network-meta-table td { padding: .55rem .6rem; border-bottom: 1px solid var(--border, #d8dee8); text-align: right; white-space: nowrap; }
.network-meta-table th:first-child { text-align: left; }
.network-meta-graph-title, .network-meta-diagnostics-title { margin-top: 1.5rem !important; }
.network-meta-graph { width: 100%; max-width: 640px; min-height: 360px; margin: .5rem auto 1rem; }
.network-meta-graph :deep(svg) { display: block; max-width: 100%; height: auto; }
.network-meta-stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(125px, 1fr)); gap: .5rem; margin: 1rem 0; }
.network-meta-stats div { padding: .6rem; background: var(--surface-muted, #f5f7fa); border-radius: .45rem; }
.network-meta-stats dt { color: var(--muted, #586579); font-size: .875rem; }
.network-meta-stats dd { margin: .2rem 0 0; font-weight: 650; font-variant-numeric: tabular-nums; }
</style>
