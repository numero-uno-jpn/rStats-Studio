<script setup>
// The cross table of a contingency-table test: counts, column percentages and the counts expected without a difference.
import { computed } from 'vue';
import { contingencyTestName } from '../i18n/contingency-tests.js';
import { approximationDoubtful } from '../services/contingency.js';
import { transposed } from '../services/count-table.js';

const props = defineProps({
  result: { type: Object, required: true },
  locale: { type: String, required: true },
  t: { type: Function, required: true },
});
// The groups in the columns, also for a typed table that has them in the rows.
const table = computed(() => {
  const shown = props.result.contingency;
  if (shown.groups !== 'rows') return shown;
  const { rowName: columnName, columnName: rowName, expected } = shown;
  return { ...transposed(shown), rowName, columnName, expected: expected && transposed({ ...shown, counts: expected }).counts };
});
const doubtful = computed(() => approximationDoubtful(table.value));
const testName = computed(() => contingencyTestName(props.locale, table.value.test));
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
