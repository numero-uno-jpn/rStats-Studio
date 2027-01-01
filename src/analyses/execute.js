// One calculation from plain data: the same code in the page and in the worker (workers/analysis.worker.js). A job is
//   { section, dataset, options, sourceRows, locale, executionLocale, numericColumns, methods, records }
// and gives { result, options }: the settings with what the run filled in (the seed it drew).
import { createTranslator, supportedLocales } from '../i18n/messages.js';
import { loadWarningTexts } from '../services/engine-warnings.js';
import { formulaName, mentions, plainText } from '../services/formula-words.js';
import { hasEscapedNames, withPlainNames } from '../services/result-names.js';
import { analysisCode } from '../services/analysis-code.js';
import { loadRCode } from '../services/r-code.js';
import { noteCalls } from '../services/rstats-areas.js';
import { loadRStats, RSTATS_ENGINE_VERSION } from '../services/rstats.js';
import { ownSettings } from '../services/section-options.js';
import { handedOn } from './handed-on.js';
import { analysisModuleFor, autoTablesOf, formatAnalysisResult } from './registry.js';

/** The code of the run, for reports. An analysis never fails for want of it. */
function codeOf(calls, { section, dataset, options, records, main, drew, r, notes }) {
  if (!calls) return null;
  try {
    // The columns in the settings, by their ids or in a formula.
    const settings = JSON.stringify(ownSettings(section, options));
    const chosen = new Set(dataset.variables.filter(({ id, name }) => settings.includes(`"${id}"`) || mentions(settings, formulaName(name))).map(({ id }) => id));
    const models = (records ?? []).map(({ result, code }) => ({ values: result?.values, code: code ?? result?.code }));
    return analysisCode(calls, { dataset, chosen, engine: RSTATS_ENGINE_VERSION, models, main, drew, r, notes });
  } catch (error) {
    console.warn('The code of the analysis could not be written.', error);
    return null;
  }
}

export async function execute({ section, dataset, options, sourceRows, locale, executionLocale, numericColumns, methods, records }) {
  const t = createTranslator(locale);
  const analysisModule = analysisModuleFor(section);
  if (!analysisModule) throw new Error(t('comingSoon'));
  const api = await loadRStats();
  const [r] = await Promise.all([loadRCode().catch(() => null), loadWarningTexts()]);
  const random = String(api.core.getRandomSeed());
  const notedCalls = noteCalls();
  const result = await analysisModule.run({
    executionDataset: dataset, getOption: (name) => options[name], rs: api.core, t, api, locale: { value: locale }, executionLocale,
    executionSection: section, executionOptions: options, numericColumnVariables: { value: numericColumns },
    forecastCompareAvailableMethods: methods, notebookRecords: records, sourceRows,
  }).catch((error) => {
    if (typeof error?.message === 'string') error.message = plainText(error.message);
    throw error;
  }).finally(notedCalls);
  const code = codeOf(notedCalls(), { section, dataset, options, records, main: result.kind === 'generated' ? result.fn : handedOn({ section, result })?.fn ?? null, drew: String(api.core.getRandomSeed()) !== random, r, notes: analysisModule.codeNotes?.(result) });
  // Cox regressions have names of their own for the changes, which are escaped as well.
  const named = section === 'coxph' || hasEscapedNames(dataset.allVariables ?? dataset.variables) ? withPlainNames(result) : result;
  result.formattedByLocale = Object.fromEntries(supportedLocales.map(({ code }) => [code, formatAnalysisResult(section, named, code, api)]));
  const autoTables = autoTablesOf(section, result, dataset, api);
  if (autoTables) result.autoTables = autoTables;
  if (named !== result && typeof result.formatted === 'string') result.formatted = result.formattedByLocale[locale] ?? result.formatted;
  // After the tables, which are made of everything else in the result.
  if (code) result.code = code;
  return { result, options };
}
