<script setup>
import { computed } from 'vue';
import { createTranslator } from '../i18n/messages.js';
import { warningText } from '../services/engine-warnings.js';

const props = defineProps({
  test: { type: Object, required: true },
  trimfill: { type: Object, default: null },
  filledSide: { type: String, default: null },
  method: { type: String, default: 'Egger' },
  exponentiate: { type: Boolean, default: false },
  locale: { type: String, default: 'en' },
});
const t = computed(() => createTranslator(props.locale));
const nf = computed(() => new Intl.NumberFormat(props.locale, { maximumFractionDigits: 4 }));
const raw = (value) => Number.isFinite(value) ? nf.value.format(value) : '—';
const effect = (value) => Number.isFinite(value) ? nf.value.format(props.exponentiate ? Math.exp(value) : value) : '—';
const p = (value) => Number.isFinite(value) ? (value < 0.001 ? '<0.001' : nf.value.format(value)) : '—';
const filledSide = computed(() => props.filledSide ?? (props.trimfill?.side === 'left' ? 'right' : 'left'));
const methodLabel = computed(() => t.value(props.method === 'Begg' ? 'metaBiasBegg' : props.method === 'Thompson' ? 'metaBiasThompson' : 'metaBiasEgger'));
</script>

<template>
  <section class="publication-bias-results" aria-labelledby="publication-bias-results-title">
    <h3 id="publication-bias-results-title">{{ t('metaBiasTestResult') }}</h3>
    <p class="publication-bias-method">{{ t('metaBiasMethod') }}: <strong>{{ methodLabel }}</strong></p>
    <dl class="publication-bias-stats">
      <div><dt>{{ t('metaBiasStatistic') }}</dt><dd>{{ raw(test.statistic) }}</dd></div>
      <div><dt>{{ t('degreesFreedom') }}</dt><dd>{{ test.df === null ? '—' : test.df }}</dd></div>
      <div><dt>{{ t('pValue') }}</dt><dd>{{ p(test.pValue) }}</dd></div>
      <div><dt>{{ t('metaBiasEstimateAndSe') }}</dt><dd>{{ raw(test.estimate[0]) }} / {{ raw(test.estimate[1]) }}</dd></div>
    </dl>
    <section v-if="trimfill" class="publication-bias-trimfill">
      <h3>{{ t('metaTrimfill') }}</h3>
      <!-- Results of before 1.49.2 have no `filledSide`: their `side` is the one opposite to the added studies. -->
      <p class="publication-bias-method">{{ t('metaTrimfillAdded') }}: <strong>{{ trimfill.k0 }}</strong> · {{ t('metaTrimfillSide') }}: <strong>{{ t(filledSide === 'right' ? 'metaTrimfillRight' : 'metaTrimfillLeft') }}</strong> · {{ t('studies') }}: {{ trimfill.meta.k }}</p>
      <div class="publication-bias-table-wrap">
        <table class="publication-bias-table">
          <thead><tr><th scope="col">{{ t('model') }}</th><th scope="col">{{ t('estimate') }}</th><th scope="col">{{ t('lowerCI') }}</th><th scope="col">{{ t('upperCI') }}</th><th scope="col">{{ t('p') }}</th></tr></thead>
          <tbody>
            <tr><th scope="row">{{ t('metaCommon') }}</th><td>{{ effect(trimfill.meta['TE.common']) }}</td><td>{{ effect(trimfill.meta['lower.common']) }}</td><td>{{ effect(trimfill.meta['upper.common']) }}</td><td>{{ p(trimfill.meta['pval.common']) }}</td></tr>
            <tr><th scope="row">{{ t('metaRandom') }}</th><td>{{ effect(trimfill.meta['TE.random']) }}</td><td>{{ effect(trimfill.meta['lower.random']) }}</td><td>{{ effect(trimfill.meta['upper.random']) }}</td><td>{{ p(trimfill.meta['pval.random']) }}</td></tr>
          </tbody>
        </table>
      </div>
    </section>
    <p class="publication-bias-caution">{{ t('metaBiasCaution') }}</p>
    <ul v-if="test.warnings?.length || trimfill?.warnings?.length" class="publication-bias-warnings">
      <li v-for="(warning, index) in [...new Set([...(test.warnings || []), ...(trimfill?.warnings || [])])]" :key="index">{{ warningText(warning, locale) }}</li>
    </ul>
  </section>
</template>

<style scoped>
.publication-bias-results { margin-top: 1.5rem; border-top: 1px solid var(--border, #d8dee8); padding-top: 1.25rem; }
.publication-bias-results h3 { margin: 0; font-size: 1rem; }
.publication-bias-method, .publication-bias-caution, .publication-bias-warnings { color: var(--muted, #586579); font-size: .875rem; line-height: 1.5; }
.publication-bias-stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: .5rem; margin: 1rem 0; }
.publication-bias-stats div { padding: .6rem; background: var(--surface-muted, #f5f7fa); border-radius: .45rem; }
.publication-bias-stats dt { color: var(--muted, #586579); font-size: .875rem; }
.publication-bias-stats dd { margin: .2rem 0 0; font-weight: 650; font-variant-numeric: tabular-nums; }
.publication-bias-trimfill { margin-top: 1.5rem; }
.publication-bias-table-wrap { overflow-x: auto; margin-top: .75rem; }
.publication-bias-table { width: 100%; border-collapse: collapse; font-size: .875rem; font-variant-numeric: tabular-nums; }
.publication-bias-table th, .publication-bias-table td { padding: .55rem .6rem; border-bottom: 1px solid var(--border, #d8dee8); text-align: right; white-space: nowrap; }
.publication-bias-table th:first-child { text-align: left; }
.publication-bias-caution { margin-top: 1rem; }
</style>
