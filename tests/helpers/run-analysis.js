// An analysis run as the app runs it: missing codes and the row filter applied first, the settings at their defaults.
import { ref } from 'vue';
import { analysisRegistry, analysisTables, formatAnalysisResult } from '../../src/analyses/registry.js';
import { useAnalysisOptions } from '../../src/composables/useAnalysisOptions.js';
import { createTranslator } from '../../src/i18n/messages.js';
import { buildAnalysisDataset } from '../../src/services/data-definitions.js';
import { loadRStats } from '../../src/services/rstats.js';

export const api = await loadRStats();
const settings = useAnalysisOptions(ref({ variables: [], rows: [] }));
const defaults = JSON.parse(JSON.stringify(settings.analysisOptionDefaults));

export const column = (name, type = 'number', role = 'continuous', more = {}) => ({ id: name, name, label: '', type, role, ...more });
export const words = (name, more) => column(name, 'text', 'nominal', more);
export const table = (variables, rows, more = {}) => ({
  id: 'd', revision: 1, variables, ...more,
  rows: rows.map((row, i) => ({ __rowId: 'r' + i, ...Object.fromEntries(variables.map((variable, j) => [variable.name, row[j]])) })),
});

export async function runAnalysis(section, dataset, options, locale = 'en') {
  const all = { ...structuredClone(defaults), ...options };
  const { dataset: executionDataset } = buildAnalysisDataset(dataset);
  const result = await analysisRegistry[section].run({
    api, rs: api.core, executionDataset, executionOptions: all, sourceRows: dataset.rows, getOption: (key) => all[key], t: createTranslator(locale), locale: { value: locale },
    executionLocale: locale, executionSection: section, numericColumnVariables: { value: executionDataset.variables.filter((v) => ['number', 'integer'].includes(v.type)) },
    forecastCompareAvailableMethods: settings.forecastCompareAvailableMethods, notebookRecords: [],
  });
  return {
    result,
    text: (code = locale) => formatAnalysisResult(section, result, code, api),
    tables: () => analysisTables({ section, options: all, result, inputSnapshot: { dataset } }, locale, dataset.variables),
  };
}
