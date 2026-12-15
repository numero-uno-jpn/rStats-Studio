<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { createTranslator } from '../i18n/messages.js';

const props = defineProps({
  fit: { type: Object, required: true },
  summary: { type: Object, required: true },
  confint: { type: Object, default: null },
  confintError: { type: String, default: '' },
  anova: { type: Object, default: null },
  anovaError: { type: String, default: '' },
  calibrationData: { type: Array, default: () => [] },
  calibrationSmooth: { type: Array, default: () => [] },
  locale: { type: String, default: 'en' },
});
const host = ref(null);
const calibrationHost = ref(null);
let plotModule = null;
let renderVersion = 0;
const t = computed(() => createTranslator(props.locale));
const nf = computed(() => new Intl.NumberFormat(props.locale, { maximumFractionDigits: 4 }));
const fmt = (value) => Number.isFinite(value) ? nf.value.format(value) : '—';
const fmtP = (value) => Number.isFinite(value) ? (value < 0.001 ? '<0.001' : nf.value.format(value)) : '—';
const coefficientRows = computed(() => {
  const fit = props.fit, summary = props.summary;
  const pivots = fit.qr?.pivot?.slice(0, summary.estimate.length) || summary.estimate.map((_, i) => i);
  return summary.estimate.map((estimate, i) => ({
    name: fit.coefNames?.[pivots[i]] || 'β' + (i + 1),
    estimate,
    stdError: summary.stdError[i],
    statistic: summary.statistic[i],
    pValue: summary.pValue[i],
    lower: props.confint?.lower?.[i],
    upper: props.confint?.upper?.[i],
  }));
});
const points = computed(() => (props.fit.fittedValues || []).map((fitted, i) => ({
  fitted,
  residual: props.fit.residuals?.[i],
  row: i + 1,
})).filter((d) => Number.isFinite(d.fitted) && Number.isFinite(d.residual)));

async function render() {
  const version = ++renderVersion;
  if (!host.value && !calibrationHost.value) return;
  try {
    if (!plotModule) plotModule = await import('@observablehq/plot');
    if (version !== renderVersion || !host.value) return;
    const Plot = plotModule;
    if (calibrationHost.value && props.calibrationData.length) {
      const values = props.calibrationData.flatMap((point) => [point.x, point.y]).filter(Number.isFinite);
      const min = Math.min(...values), max = Math.max(...values);
      const reference = min < max ? [{ x:min, y:min }, { x:max, y:max }] : [];
      const calibration = Plot.plot({
        width: Math.max(320, Math.floor(calibrationHost.value.clientWidth || 720)),
        height: 300, marginLeft:58, marginBottom:48, grid:true,
        x:{label:t.value('glmFitted')}, y:{label:t.value('glmObserved')},
        marks:[
          ...(reference.length ? [Plot.line(reference,{x:'x',y:'y',stroke:'currentColor',strokeDasharray:'4,4',strokeOpacity:.65})] : []),
          Plot.dot(props.calibrationData,{x:'x',y:'y',title:(d)=>t.value('row')+' '+d.row,r:3.5,opacity:.55}),
          ...(props.calibrationSmooth.length ? [Plot.line(props.calibrationSmooth,{x:'x',y:'y',strokeWidth:2.5})] : []),
        ],
      });
      calibration.setAttribute('role','img');
      calibration.setAttribute('aria-label',t.value('glmCalibrationPlot'));
      calibrationHost.value.replaceChildren(calibration);
      calibrationHost.value.dataset.rendered='true';
    }
    if (!host.value || !points.value.length) return;
    const svg = Plot.plot({
      width: Math.max(320, Math.floor(host.value.clientWidth || 720)),
      height: 300,
      marginLeft: 58,
      marginBottom: 48,
      grid: true,
      x: { label: t.value('glmFitted') },
      y: { label: t.value('glmWorkingResidual') },
      marks: [
        Plot.ruleY([0], { stroke: 'currentColor', strokeDasharray: '4,4', strokeOpacity: 0.7 }),
        Plot.dot(points.value, { x: 'fitted', y: 'residual', title: (d) => t.value('row') + ' ' + d.row, r: 3.5, opacity: 0.75 }),
      ],
    });
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', t.value('glmResidualPlot'));
    host.value.replaceChildren(svg);
    host.value.dataset.rendered = 'true';
    delete host.value.dataset.renderError;
  } catch (error) {
    if (version === renderVersion) {
      for (const target of [calibrationHost.value, host.value]) {
        if (!target) continue;
        target.dataset.renderError = error.message || String(error);
        target.textContent = error.message || String(error);
      }
    }
  }
}
function handleResize() { render(); }
onMounted(() => { render(); window.addEventListener('resize', handleResize); });
watch(() => [props.fit, props.locale, props.calibrationData, props.calibrationSmooth], render);
onBeforeUnmount(() => { window.removeEventListener('resize', handleResize); renderVersion += 1; });
</script>

<template>
  <section class="glm-results" aria-labelledby="glm-results-title">
    <h3 id="glm-results-title">{{ t('glmCoefficients') }}</h3>
    <div class="glm-table-wrap">
      <table class="glm-table">
        <thead><tr><th scope="col">{{ t('term') }}</th><th scope="col">{{ t('estimate') }}</th><th scope="col">{{ t('stdError') }}</th><th scope="col">{{ summary.statisticName }}</th><th scope="col">{{ t('p') }}</th><th v-if="confint" scope="col">{{ t('ciLowerLimit') }}</th><th v-if="confint" scope="col">{{ t('ciUpperLimit') }}</th></tr></thead>
        <tbody>
          <tr v-for="row in coefficientRows" :key="row.name">
            <th scope="row">{{ row.name }}</th><td>{{ fmt(row.estimate) }}</td><td>{{ fmt(row.stdError) }}</td><td>{{ fmt(row.statistic) }}</td><td>{{ fmtP(row.pValue) }}</td><td v-if="confint">{{ fmt(row.lower) }}</td><td v-if="confint">{{ fmt(row.upper) }}</td>
          </tr>
        </tbody>
      </table>
    </div>
    <p v-if="confintError" class="glm-warnings">{{ t('glmConfintUnavailable') }} {{ confintError }}</p>
    <section v-if="anova || anovaError" class="glm-anova-section">
      <h3>{{ t('glmAnova') }}</h3>
      <div v-if="anova" class="glm-table-wrap">
        <table class="glm-table glm-anova-table">
          <thead><tr><th scope="col">{{ t('term') }}</th><th v-for="name in anova.colNames" :key="name" scope="col">{{ name }}</th></tr></thead>
          <tbody><tr v-for="(row, index) in anova.table" :key="index"><th scope="row">{{ anova.rowNames[index] }}</th><td v-for="(value, col) in row" :key="col">{{ fmt(value) }}</td></tr></tbody>
        </table>
      </div>
      <p v-if="anovaError" class="glm-warnings">{{ t('glmAnovaUnavailable') }} {{ anovaError }}</p>
      <ul v-if="anova?.warnings?.length" class="glm-warnings"><li v-for="(warning, index) in anova.warnings" :key="index">{{ warning }}</li></ul>
    </section>
    <h3 class="glm-plot-title">{{ t('glmCalibrationPlot') }}</h3>
    <div ref="calibrationHost" class="glm-plot-host glm-calibration-host"></div>
    <h3 class="glm-plot-title">{{ t('glmResidualPlot') }}</h3>
    <p class="glm-hint">{{ t('glmWorkingResidualHint') }}</p>
    <div ref="host" class="glm-plot-host"></div>
    <dl class="glm-meta">
      <div><dt>{{ t('glmFamily') }}</dt><dd>{{ fit.family }}</dd></div>
      <div><dt>{{ t('glmLink') }}</dt><dd>{{ fit.link }}</dd></div>
      <div><dt>{{ t('records') }}</dt><dd>{{ fit.fittedValues.length }}</dd></div>
      <div><dt>{{ t('deviance') }}</dt><dd>{{ fmt(fit.deviance) }}</dd></div>
      <div><dt>{{ t('nullDeviance') }}</dt><dd>{{ fmt(fit.nullDeviance) }}</dd></div>
      <div><dt>{{ t('dfResidual') }}</dt><dd>{{ fmt(fit.dfResidual) }}</dd></div>
      <div><dt>{{ t('aic') }}</dt><dd>{{ fmt(fit.aic) }}</dd></div>
      <div><dt>{{ t('iterations') }}</dt><dd>{{ fit.iter }}</dd></div>
      <div><dt>{{ t('converged') }}</dt><dd>{{ fit.converged ? t('yes') : t('no') }}</dd></div>
    </dl>
    <ul v-if="fit.warnings?.length || summary.warnings?.length" class="glm-warnings">
      <li v-for="(warning, index) in [...(fit.warnings || []), ...(summary.warnings || [])]" :key="index">{{ warning }}</li>
    </ul>
  </section>
</template>

<style scoped>
.glm-results { margin-top: 1.5rem; border-top: 1px solid var(--border, #d8dee8); padding-top: 1.25rem; }
.glm-results h3 { margin: 0; font-size: 1rem; }
.glm-table-wrap { overflow-x: auto; margin-top: .75rem; }
.glm-table { width: 100%; border-collapse: collapse; font-size: .875rem; font-variant-numeric: tabular-nums; }
.glm-table th, .glm-table td { padding: .5rem .65rem; border-bottom: 1px solid var(--border, #d8dee8); text-align: right; white-space: nowrap; }
.glm-table th:first-child { text-align: left; }
.glm-plot-title { margin-top: 1.4rem !important; }
.glm-anova-section { margin-top: 1.25rem; }
.glm-anova-table th, .glm-anova-table td { white-space: nowrap; }
.glm-hint { color: var(--muted, #586579); font-size: .875rem; }
.glm-plot-host { width: 100%; min-height: 280px; margin-top: .5rem; }
.glm-plot-host :deep(svg) { display: block; max-width: 100%; height: auto; }
.glm-meta { display: grid; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); gap: .5rem; margin: 1rem 0; }
.glm-meta div { padding: .6rem; background: var(--surface-muted, #f5f7fa); border-radius: .45rem; }
.glm-meta dt { color: var(--muted, #586579); font-size: .875rem; }
.glm-meta dd { margin: .2rem 0 0; font-weight: 650; font-variant-numeric: tabular-nums; }
.glm-warnings { color: var(--muted, #586579); font-size: .875rem; }
</style>
