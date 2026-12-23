import { ref, watch } from 'vue';
import { valuesInUse } from '../services/data-definitions.js';
import { buildFrequencyTable } from '../services/frequencies.js';
import { loadRStats, runNormalitySuite, summarize } from '../services/rstats.js';

/**
 * Summary of the selected worksheet column (descriptives, normality tests, frequencies),
 * optionally limited to the selected row range; recomputed when the dataset, the selected
 * variable or the range changes.
 */
export function useColumnSummary(ctx) {
  const {
    dataset, selectedVariable, selectedVariableId,
  } = ctx;
  const selectedSummary = ref(null);

  const selectedNormality = ref(null);

  const selectedFrequencySummary = ref(null);

  const selectedRowRange = ref(null);

  const summaryStatus = ref('idle');

  let summaryRequest = 0;

  function onWorksheetRange(range) { selectedRowRange.value = range; }

  async function refreshSelectedSummary() {
    const request = ++summaryRequest;
    const variable = selectedVariable.value;
    const isContinuous = variable && ['number', 'integer'].includes(variable.type) && variable.role === 'continuous';
    const isCategorical = variable && variable.role !== 'id'
      && (['nominal', 'ordinal'].includes(variable.role) || ['factor', 'text'].includes(variable.type));
    if (!isContinuous && !isCategorical) {
      selectedSummary.value = null;
      selectedNormality.value = null;
      selectedFrequencySummary.value = null;
      summaryStatus.value = 'idle';
      return;
    }
    summaryStatus.value = 'loading';
    try {
      const api = await loadRStats();
      if (request !== summaryRequest) return;
      const rows = selectedRowRange.value
        ? dataset.value.rows.slice(selectedRowRange.value.startRow, selectedRowRange.value.endRow + 1)
        : dataset.value.rows;
      const values = valuesInUse(variable, rows);
      if (isContinuous) {
        selectedSummary.value = summarize(values, api.core);
        selectedNormality.value = runNormalitySuite(values, api.tests);
        selectedFrequencySummary.value = null;
      } else {
        selectedSummary.value = null;
        selectedNormality.value = null;
        selectedFrequencySummary.value = buildFrequencyTable(values, api.core.table);
      }
      summaryStatus.value = 'ready';
    } catch (error) {
      if (request !== summaryRequest) return;
      selectedSummary.value = null;
      selectedNormality.value = null;
      selectedFrequencySummary.value = null;
      summaryStatus.value = 'error';
    }
  }

  watch(() => [dataset.value.revision, selectedVariableId.value, selectedRowRange.value?.startRow, selectedRowRange.value?.endRow], refreshSelectedSummary);
  return {
    selectedSummary, selectedNormality, selectedFrequencySummary, selectedRowRange, summaryStatus,
    onWorksheetRange, refreshSelectedSummary,
  };
}
