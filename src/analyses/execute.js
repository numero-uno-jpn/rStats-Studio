// One calculation from plain data: the same code in the page and in the worker (workers/analysis.worker.js). A job is
//   { section, dataset, options, sourceRows, locale, executionLocale, numericColumns, methods, records }
// and gives { result, options }: the settings with what the run filled in (the seed it drew).
import { createTranslator, supportedLocales } from '../i18n/messages.js';
import { formulaAliases } from '../services/analysisData.js';
import { columnLevels, columnNames, hasShortNames, withColumnNames } from '../services/result-names.js';
import { loadRStats } from '../services/rstats.js';
import { analysisModuleFor, formatAnalysisResult } from './registry.js';

function namesOf(dataset) {
  const all = { ...dataset, variables: dataset.allVariables ?? dataset.variables };
  const columns = new Map(formulaAliases(all).map(({ variable, alias }) => [Number(alias.slice(1)), variable]));
  return { names: columnNames(columns, dataset.rows), levels: columnLevels(columns, dataset.rows) };
}

export async function execute({ section, dataset, options, sourceRows, locale, executionLocale, numericColumns, methods, records }) {
  const t = createTranslator(locale);
  const analysisModule = analysisModuleFor(section);
  if (!analysisModule) throw new Error(t('comingSoon'));
  const api = await loadRStats();
  const { names, levels } = hasShortNames(section) ? namesOf(dataset) : {};
  const result = await analysisModule.run({
    executionDataset: dataset, getOption: (name) => options[name], rs: api.core, t, api, locale: { value: locale }, executionLocale,
    executionSection: section, executionOptions: options, numericColumnVariables: { value: numericColumns },
    forecastCompareAvailableMethods: methods, notebookRecords: records, sourceRows,
  }).catch((error) => {
    if (names && typeof error?.message === 'string') error.message = withColumnNames(error.message, names, { levels });
    throw error;
  });
  const named = names && hasShortNames(section, result) ? withColumnNames(result, names, { levels }) : result;
  result.formattedByLocale = Object.fromEntries(supportedLocales.map(({ code }) => [code, formatAnalysisResult(section, named, code, api)]));
  if (named !== result && typeof result.formatted === 'string') result.formatted = result.formattedByLocale[locale] ?? result.formatted;
  return { result, options };
}
