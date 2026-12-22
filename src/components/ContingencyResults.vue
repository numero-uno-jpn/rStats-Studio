<script setup>
// The cross table of a contingency-table test: counts, column percentages and the counts expected without a difference.
import { computed } from 'vue';
import { tableOneLabel } from '../i18n/table-one.js';

const props = defineProps({
  result: { type: Object, required: true },
  locale: { type: String, required: true },
  t: { type: Function, required: true },
});
const table = computed(() => props.result.contingency);
const OWN_NAMES = { 'stuart-maxwell': 'contingencyStuartMaxwell', accuracy: 'contingencyAccuracy' };
// The N−1 test holds down to expected counts of 1 (Campbell 2007), the others to 5.
const doubtful = computed(() => table.value.test === 'n-1-chisq' ? table.value.expected?.flat().some((value) => value < 1) : table.value.small && table.value.test.includes('chisq'));
const testName = computed(() => (OWN_NAMES[table.value.test] ? props.t(OWN_NAMES[table.value.test]) : tableOneLabel(props.locale)('tableOneTest.' + table.value.test)));
const totals = computed(() => table.value.columns.map((_, j) => table.value.counts.reduce((sum, row) => sum + row[j], 0)));
const format = (value, digits) => new Intl.NumberFormat(props.locale, { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(value);
</script>

<template>
  <section class="distribution-fit-panel contingency-results-panel">
    <h3>{{ testName }}</h3>
    <p v-if="table.automatic">{{ t('contingencyAutoUsed') }}</p>
    <p v-if="doubtful" class="contingency-small" role="note">⚠ {{ t('contingencySmall') }}</p>
    <div class="contingency-scroll">
      <table class="distribution-fit-table contingency-table">
        <caption>{{ table.rowName }} × {{ table.columnName }} · {{ t(table.expected ? 'contingencyCell' : 'contingencyCellPlain') }}</caption>
        <thead><tr><td></td><th v-for="column in table.columns" :key="column" scope="col">{{ column }}</th></tr></thead>
        <tbody>
          <tr v-for="(row, i) in table.rows" :key="row"><th scope="row">{{ row }}</th>
            <td v-for="(column, j) in table.columns" :key="column">{{ table.counts[i][j] }} ({{ format(100 * table.counts[i][j] / totals[j], 1) }}%)<small v-if="table.expected"> [{{ format(table.expected[i][j], 1) }}]</small></td></tr>
          <tr><th scope="row">n</th><td v-for="(total, j) in totals" :key="j">{{ total }}</td></tr>
        </tbody>
      </table>
    </div>
    <p>{{ t('validObservations') }}: {{ table.n }} · {{ t('missing') }}: {{ table.missing }}</p>
  </section>
</template>

<style scoped>
.contingency-scroll { overflow-x: auto; }
.contingency-table caption { padding: 4px 0; text-align: left; }
.contingency-table small { color: var(--theme-text-secondary); }
</style>
