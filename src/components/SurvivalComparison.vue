<script setup>
import { computed } from 'vue';
import { createTranslator } from '../i18n/messages.js';
import { resultTableText } from '../i18n/result-tables.js';
import { warningText } from '../services/engine-warnings.js';

const props = defineProps({
  comparison: { type: Object, required: true },
  rho: { type: Number, default: 0 },
  // The test for trend over ordered groups (analyses/survival/trend.js).
  trend: { type: Object, default: null },
  locale: { type: String, default: 'en' },
});
const T = computed(() => resultTableText(props.locale));
const t = computed(() => createTranslator(props.locale));
const nf = computed(() => new Intl.NumberFormat(props.locale, { maximumFractionDigits: 3 }));
function fmt(value) {
  return Number.isFinite(value) ? nf.value.format(value) : '—';
}
function fmtP(value) {
  if (!Number.isFinite(value)) return '—';
  return value < 0.001 ? '<0.001' : nf.value.format(value);
}
const methodKey = computed(() => props.rho === 0 ? 'survivalLogRank' : props.rho === 1 ? 'survivalPetoPeto' : 'survivalGRho');
</script>

<template>
  <section class="survival-comparison" aria-labelledby="survival-comparison-title">
    <h3 id="survival-comparison-title">{{ t('survivalComparison') }}</h3>
    <p class="survival-comparison-method">{{ t(methodKey) }} · ρ = {{ fmt(rho) }}</p>
    <div class="survival-comparison-table-wrap">
      <table class="survival-comparison-table">
        <thead><tr><th scope="col">{{ t('group') }}</th><th scope="col">{{ t('records') }}</th><th scope="col">{{ t('observedEvents') }}</th><th scope="col">{{ t('expectedEvents') }}</th></tr></thead>
        <tbody>
          <tr v-for="(group, index) in comparison.groups" :key="group">
            <th scope="row">{{ group }}</th>
            <td>{{ comparison.n[index] }}</td>
            <td>{{ fmt(comparison.obs[index]) }}</td>
            <td>{{ fmt(comparison.exp[index]) }}</td>
          </tr>
        </tbody>
      </table>
    </div>
    <table class="survival-comparison-statistics">
      <tbody>
        <tr><th scope="row">{{ t('chiSquare') }}</th><td>{{ fmt(comparison.chisq) }}</td></tr>
        <tr><th scope="row">{{ t('df') }}</th><td>{{ fmt(comparison.df) }}</td></tr>
        <tr><th scope="row">{{ t('p') }}</th><td>{{ fmtP(comparison.pValue) }}</td></tr>
      </tbody>
    </table>
    <template v-if="trend">
      <h4>{{ T('survivalTrend') }}</h4>
      <p class="survival-comparison-method">{{ trend.order.join(' < ') }}</p>
      <table class="survival-comparison-statistics" data-survival-trend>
        <tbody>
          <tr><th scope="row">{{ t('chiSquare') }}</th><td>{{ fmt(trend.statistic) }}</td></tr>
          <tr><th scope="row">{{ t('df') }}</th><td>{{ fmt(trend.df) }}</td></tr>
          <tr><th scope="row">{{ t('p') }}</th><td>{{ fmtP(trend.p) }}</td></tr>
        </tbody>
      </table>
    </template>
    <ul v-if="comparison.warnings?.length" class="survival-comparison-warnings">
      <li v-for="(warning, index) in comparison.warnings" :key="index">{{ warningText(warning, locale) }}</li>
    </ul>
  </section>
</template>

<style scoped>
.survival-comparison { margin-top: 1.25rem; border-top: 1px solid var(--border, #d8dee8); padding-top: 1rem; }
.survival-comparison h3 { margin: 0; font-size: 1rem; }
.survival-comparison-method { margin: .35rem 0 .6rem; color: var(--muted, #586579); font-size: .875rem; }
.survival-comparison-table-wrap { overflow-x: auto; }
.survival-comparison-table, .survival-comparison-statistics { border-collapse: collapse; width: 100%; font-size: .875rem; font-variant-numeric: tabular-nums; }
.survival-comparison-table th, .survival-comparison-table td, .survival-comparison-statistics th, .survival-comparison-statistics td { padding: .45rem .6rem; border-bottom: 1px solid var(--border, #d8dee8); text-align: right; white-space: nowrap; }
.survival-comparison-table th:first-child, .survival-comparison-statistics th { text-align: left; }
.survival-comparison-statistics { margin-top: .65rem; max-width: 28rem; }
.survival-comparison-warnings { color: var(--muted, #586579); font-size: .875rem; }
</style>
