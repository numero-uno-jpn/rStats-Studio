<script setup>
import { oneSign } from '../services/statistical-format.js';
import { computed } from 'vue';
import { createTranslator } from '../i18n/messages.js';
import { warningText } from '../services/engine-warnings.js';

const props = defineProps({
  fit: { type: Object, required: true },
  subgroupName: { type: String, required: true },
  exponentiate: { type: Boolean, default: false },
  locale: { type: String, default: 'en' },
});
const t = computed(() => createTranslator(props.locale));
const nf = computed(() => new Intl.NumberFormat(props.locale, { maximumFractionDigits: 4 }));
const fmt = (value) => Number.isFinite(value) ? nf.value.format(props.exponentiate ? Math.exp(value) : value) : '—';
const raw = (value) => Number.isFinite(value) ? nf.value.format(value) : '—';
const fmtP = (value) => Number.isFinite(value) ? (value < 0.001 ? '<0.001' : nf.value.format(value)) : '—';
const rows = computed(() => props.fit.levels.map((level, index) => ({
  level,
  k: props.fit['k.w'][index],
  common: props.fit['TE.common.w'][index],
  commonSe: props.fit['seTE.common.w'][index],
  random: props.fit['TE.random.w'][index],
  randomSe: props.fit['seTE.random.w'][index],
  tau2: props.fit['tau2.w'][index],
  q: props.fit['Q.w'][index],
})));
const totalStudies = computed(() => props.fit['k.w'].reduce((sum, value) => sum + value, 0));
</script>

<template>
  <section class="meta-subgroup-results" aria-labelledby="meta-subgroup-results-title">
    <h3 id="meta-subgroup-results-title">{{ t('metaSubgroupEstimates') }}</h3>
    <p class="meta-subgroup-hint">{{ t('metaSubgroupVariable') }}: <strong>{{ subgroupName }}</strong> · {{ totalStudies }} {{ t('studies') }}</p>
    <div class="meta-subgroup-table-wrap">
      <table class="meta-subgroup-table">
        <thead><tr><th scope="col">{{ t('subgroup') }}</th><th scope="col">{{ t('studies') }}</th><th scope="col">{{ t('metaCommon') }}</th><th scope="col">{{ t('standardError') }}</th><th scope="col">{{ t('metaRandom') }}</th><th scope="col">{{ t('standardError') }}</th><th scope="col">{{ t('tauSquared') }}</th><th scope="col">{{ t('cochranQ') }}</th></tr></thead>
        <tbody>
          <tr v-for="row in rows" :key="row.level">
            <th scope="row">{{ row.level }}</th><td>{{ row.k }}</td><td>{{ fmt(row.common) }}</td><td>{{ raw(row.commonSe) }}</td><td>{{ fmt(row.random) }}</td><td>{{ raw(row.randomSe) }}</td><td>{{ raw(row.tau2) }}</td><td>{{ raw(row.q) }}</td>
          </tr>
        </tbody>
      </table>
    </div>
    <h3 class="meta-subgroup-diagnostics-title">{{ t('metaSubgroupBetweenTitle') }}</h3>
    <dl class="meta-subgroup-stats">
      <div><dt>{{ t('metaBetweenSubgroupCommon') }}</dt><dd>Q = {{ raw(fit['Q.b.common']) }}; df = {{ fit['df.Q.b'] }}; {{ oneSign(`p = ${fmtP(fit['pval.Q.b.common'])}`) }}</dd></div>
      <div><dt>{{ t('metaBetweenSubgroupRandom') }}</dt><dd>Q = {{ raw(fit['Q.b.random']) }}; df = {{ fit['df.Q.b'] }}; {{ oneSign(`p = ${fmtP(fit['pval.Q.b.random'])}`) }}</dd></div>
      <div><dt>{{ t('metaWithinSubgroupQ') }}</dt><dd>{{ raw(fit['Q.w.common']) }} (df = {{ fit['df.Q.w'] }})</dd></div>
      <div><dt>{{ t('tauSquared') }}</dt><dd>{{ raw(fit.tau2) }}</dd></div>
    </dl>
    <p class="meta-subgroup-hint">{{ t('metaSubgroupInterpretation') }}</p>
    <ul v-if="fit.warnings?.length" class="meta-subgroup-warnings"><li v-for="(warning, index) in fit.warnings" :key="index">{{ warningText(warning, locale) }}</li></ul>
  </section>
</template>

<style scoped>
.meta-subgroup-results { margin-top: 1.5rem; border-top: 1px solid var(--border, #d8dee8); padding-top: 1.25rem; }
.meta-subgroup-results h3 { margin: 0; font-size: 1rem; }
.meta-subgroup-hint, .meta-subgroup-warnings { color: var(--muted, #586579); font-size: .875rem; line-height: 1.5; }
.meta-subgroup-table-wrap { overflow-x: auto; margin-top: .75rem; }
.meta-subgroup-table { width: 100%; border-collapse: collapse; font-size: .875rem; font-variant-numeric: tabular-nums; }
.meta-subgroup-table th, .meta-subgroup-table td { padding: .55rem .6rem; border-bottom: 1px solid var(--border, #d8dee8); text-align: right; white-space: nowrap; }
.meta-subgroup-table th:first-child { text-align: left; }
.meta-subgroup-diagnostics-title { margin-top: 1.5rem !important; }
.meta-subgroup-stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: .5rem; margin: 1rem 0; }
.meta-subgroup-stats div { padding: .6rem; background: var(--surface-muted, #f5f7fa); border-radius: .45rem; }
.meta-subgroup-stats dt { color: var(--muted, #586579); font-size: .875rem; }
.meta-subgroup-stats dd { margin: .2rem 0 0; font-weight: 650; font-variant-numeric: tabular-nums; }
</style>
