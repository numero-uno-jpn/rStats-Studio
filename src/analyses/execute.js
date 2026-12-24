// One calculation from plain data: the same code in the page and in the worker (workers/analysis.worker.js). A job is
//   { section, dataset, options, sourceRows, locale, executionLocale, numericColumns, methods, records }
// and gives { result, options }: the settings with what the run filled in (the seed it drew).
import { createTranslator, supportedLocales } from '../i18n/messages.js';
import { loadRStats } from '../services/rstats.js';
import { analysisModuleFor, formatAnalysisResult } from './registry.js';

export async function execute({ section, dataset, options, sourceRows, locale, executionLocale, numericColumns, methods, records }) {
  const t = createTranslator(locale);
  const analysisModule = analysisModuleFor(section);
  if (!analysisModule) throw new Error(t('comingSoon'));
  const api = await loadRStats();
  const result = await analysisModule.run({
    executionDataset: dataset, getOption: (name) => options[name], rs: api.core, t, api, locale: { value: locale }, executionLocale,
    executionSection: section, executionOptions: options, numericColumnVariables: { value: numericColumns },
    forecastCompareAvailableMethods: methods, notebookRecords: records, sourceRows,
  });
  result.formattedByLocale = Object.fromEntries(supportedLocales.map(({ code }) => [code, formatAnalysisResult(section, result, code, api)]));
  return { result, options };
}
