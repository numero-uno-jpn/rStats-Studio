<script setup>
import { oneSign } from '../services/statistical-format.js';
import { computed } from 'vue';
import { createTranslator } from '../i18n/messages.js';
import { warningText } from '../services/engine-warnings.js';

const props = defineProps({
  fit: { type: Object, required: true },
  moderatorName: { type: String, required: true },
  exponentiate: { type: Boolean, default: false },
  locale: { type: String, default: 'en' },
});
const t = computed(() => createTranslator(props.locale));
const nf = computed(() => new Intl.NumberFormat(props.locale, { maximumFractionDigits: 4 }));
const fmt = (value) => Number.isFinite(value) ? nf.value.format(props.exponentiate ? Math.exp(value) : value) : '—';
const fmtRaw = (value) => Number.isFinite(value) ? nf.value.format(value) : '—';
const fmtP = (value) => Number.isFinite(value) ? (value < 0.001 ? '<0.001' : nf.value.format(value)) : '—';
const asArray = (value) => Array.isArray(value) ? value : [value];
const rows = computed(() => {
  const fit = props.fit;
  const se = asArray(fit.se), z = asArray(fit.zval), p = asArray(fit.pval);
  const lower = asArray(fit['ci.lb']), upper = asArray(fit['ci.ub']);
  return fit.beta.rows.map((row, index) => ({
    // Results saved before there could be several moderators have one, with its name beside them.
    name: index === 0 ? t.value('intercept') : fit.beta.rows.length === 2 ? props.moderatorName : fit.beta.rowNames[index],
    estimate: row[0], se: se[index], z: z[index], p: p[index], lower: lower[index], upper: upper[index],
  }));
});
</script>

<template>
  <section class="meta-regression-results" aria-labelledby="meta-regression-results-title">
    <h3 id="meta-regression-results-title">{{ t('metaRegressionCoefficients') }}</h3>
    <p class="meta-regression-hint">{{ t('metaRegressionModerator') }}: <strong>{{ moderatorName }}</strong></p>
    <div class="meta-regression-table-wrap">
      <table class="meta-regression-table">
        <thead><tr><th scope="col">{{ t('term') }}</th><th scope="col">{{ t('estimate') }}</th><th scope="col">{{ t('standardError') }}</th><th scope="col">{{ t('zStatistic') }}</th><th scope="col">{{ t('lowerCI') }}</th><th scope="col">{{ t('upperCI') }}</th><th scope="col">{{ t('p') }}</th></tr></thead>
        <tbody>
          <tr v-for="row in rows" :key="row.name">
            <th scope="row">{{ row.name }}</th><td>{{ fmt(row.estimate) }}</td><td>{{ fmtRaw(row.se) }}</td><td>{{ fmtRaw(row.z) }}</td><td>{{ fmt(row.lower) }}</td><td>{{ fmt(row.upper) }}</td><td>{{ fmtP(row.p) }}</td>
          </tr>
        </tbody>
      </table>
    </div>
    <h3 class="meta-regression-diagnostics-title">{{ t('metaRegressionDiagnostics') }}</h3>
    <dl class="meta-regression-stats">
      <div><dt>{{ t('studies') }}</dt><dd>{{ fit.k }}</dd></div>
      <div><dt>{{ t('metaResidualHeterogeneity') }}</dt><dd>Q = {{ fmtRaw(fit.QE) }}; {{ oneSign(`p = ${fmtP(fit.QEp)}`) }}</dd></div>
      <div><dt>{{ t('metaModeratorTest') }}</dt><dd>QM = {{ fmtRaw(fit.QM) }}; {{ oneSign(`p = ${fmtP(fit.QMp)}`) }}</dd></div>
      <div><dt>{{ t('tauSquared') }}</dt><dd>{{ fmtRaw(fit.tau2) }}</dd></div>
      <div><dt>{{ t('iSquared') }}</dt><dd>{{ Number.isFinite(fit.I2) ? `${fmtRaw(fit.I2)}%` : '—' }}</dd></div>
      <div><dt>{{ t('metaR2') }}</dt><dd>{{ Number.isFinite(fit.R2) ? fmtRaw(fit.R2) + '%' : '—' }}</dd></div>
    </dl>
    <p class="meta-regression-hint">{{ t('metaRegressionR2Hint') }}</p>
    <ul v-if="fit.warnings?.length" class="meta-regression-warnings"><li v-for="(warning, index) in fit.warnings" :key="index">{{ warningText(warning, locale) }}</li></ul>
  </section>
</template>

<style scoped>
.meta-regression-results { margin-top: 1.5rem; border-top: 1px solid var(--border, #d8dee8); padding-top: 1.25rem; }
.meta-regression-results h3 { margin: 0; font-size: 1rem; }
.meta-regression-hint, .meta-regression-warnings { color: var(--muted, #586579); font-size: .875rem; line-height: 1.5; }
.meta-regression-table-wrap { overflow-x: auto; margin-top: .75rem; }
.meta-regression-table { width: 100%; border-collapse: collapse; font-size: .875rem; font-variant-numeric: tabular-nums; }
.meta-regression-table th, .meta-regression-table td { padding: .55rem .6rem; border-bottom: 1px solid var(--border, #d8dee8); text-align: right; white-space: nowrap; }
.meta-regression-table th:first-child { text-align: left; }
.meta-regression-diagnostics-title { margin-top: 1.5rem !important; }
.meta-regression-stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: .5rem; margin: 1rem 0; }
.meta-regression-stats div { padding: .6rem; background: var(--surface-muted, #f5f7fa); border-radius: .45rem; }
.meta-regression-stats dt { color: var(--muted, #586579); font-size: .875rem; }
.meta-regression-stats dd { margin: .2rem 0 0; font-weight: 650; font-variant-numeric: tabular-nums; }
</style>
