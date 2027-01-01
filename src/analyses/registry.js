import { columnsByName, hasEscapedNames, withPlainNames } from '../services/result-names.js';
import { run as arimaRun } from './arima/run.js';
import { bindingFor } from '../generated/catalog.js';
import { generatedFigures } from '../generated/figures.js';
import { besideTables } from '../generated/beside.js';
import { sampleTables } from '../generated/sample.js';
import { format as generatedFormat, run as generatedRun } from '../generated/run.js';
import { format as arimaFormat } from './arima/format.js';
import { run as blandAltmanRun } from './bland-altman/run.js';
import { blandAltmanTables } from './bland-altman/table.js';
import { run as contingencyRun } from './contingency/run.js';
import { contingencyTables } from './contingency/table.js';
import { run as correlationRegressionRun } from './correlation-regression/run.js';
import { format as correlationRegressionFormat, ordinalParts } from './correlation-regression/format.js';
import { effectFigures, effectTables } from './model-effects-output.js';
import { autoTables, makeAutoTables, partsOf } from './auto-tables/index.js';
import { correlationTables, regressionTables } from './correlation-regression/table.js';
import { run as coxphRun } from './coxph/run.js';
import { format as coxphFormat } from './coxph/format.js';
import { coxTables } from './coxph/table.js';
import { figures as coxFigures } from './coxph/figures.js';
import { run as propensityRun } from './propensity/run.js';
import { format as propensityFormat } from './propensity/format.js';
import { propensityTables } from './propensity/table.js';
import { figures as propensityFigures } from './propensity/figures.js';
import { run as didRun } from './did/run.js';
import { didTables } from './did/table.js';
import { figures as didFigures } from './did/figures.js';
import { run as cumincRun } from './cuminc/run.js';
import { format as cumincFormat } from './cuminc/format.js';
import { run as decompositionRun } from './decomposition/run.js';
import { run as descriptivesRun } from './descriptives/run.js';
import { run as etsRun } from './ets/run.js';
import { format as etsFormat } from './ets/format.js';
import { run as forecastComparisonRun } from './forecast-comparison/run.js';
import { forecastComparisonTables } from './forecast-comparison/table.js';
import { format as frequenciesFormat } from './frequencies/format.js';
import { codeNotes as frequenciesNotes, run as frequenciesRun } from './frequencies/run.js';
import { run as glmRun } from './glm/run.js';
import { figures as glmFigures } from './glm/figures.js';
import { glmTables } from './glm/table.js';
import { groupsFigures, oneSampleFigures, repeatedFigures } from './group-tests/figures.js';
import { format as groupTestsFormat, runGroups, runOneSample, runRepeated } from './group-tests/run.js';
import { groupsTables, oneSampleTables, repeatedTables } from './group-tests/table.js';
import { run as metaRun } from './meta/run.js';
import { run as metaCumulativeRun } from './meta-cumulative/run.js';
import { format as metaCumulativeFormat } from './meta-cumulative/format.js';
import { run as metaInfluenceRun } from './meta-influence/run.js';
import { format as metaInfluenceFormat } from './meta-influence/format.js';
import { run as metaRegressionRun } from './meta-regression/run.js';
import { format as metaRegressionFormat } from './meta-regression/format.js';
import { run as metaSubgroupRun } from './meta-subgroup/run.js';
import { run as multivariateRun } from './multivariate/run.js';
import { format as multivariateFormat } from './multivariate/format.js';
import { multivariateFigures } from './multivariate/figures.js';
import { multivariateTables } from './multivariate/table.js';
import { run as networkMetaRun } from './network-meta/run.js';
import { run as publicationBiasRun } from './publication-bias/run.js';
import { format as publicationBiasFormat } from './publication-bias/format.js';
import { run as qualityControlRun } from './quality-control/run.js';
import { run as spectralAnalysisRun } from './spectral-analysis/run.js';
import { spectralTables } from './spectral-analysis/table.js';
import { run as stationarityRun } from './stationarity/run.js';
import { run as survivalRun } from './survival/run.js';
import { format as survivalFormat } from './survival/format.js';
import { followUpTables } from './survival/table.js';
import { run as tscvRun } from './tscv/run.js';
import { run as summaryMeansRun } from './summary-means/run.js';
import { tables as summaryMeansTables } from './summary-means/table.js';
import { figures as summaryMeansFigures } from './summary-means/figures.js';
import { figures as contingencyFigures } from './contingency/figures.js';
import { correlationFigures, regressionFigures } from './correlation-regression/figures.js';
import { figures as descriptivesFigures } from './descriptives/figures.js';
import { descriptivesTables } from './descriptives/table.js';
import { tables as frequenciesTables } from './frequencies/table.js';
import { figures as frequenciesFigures } from './frequencies/figures.js';
import { createTranslator } from '../i18n/messages.js';
import { RESULT_TABLE_LOCALES, resultTableText } from '../i18n/result-tables.js';
import { resultFigureText } from '../i18n/result-figures.js';
import { dataNoteTexts } from '../services/data-notes.js';
import { oneSign } from '../services/statistical-format.js';
import { createResultFormatter, resultMatrix } from '../services/result-table.js';

// The effects by condition and the curves of a model stand above its coefficients.
const withEffects = (tables, figures) => ({
  tables: (record, tools) => [...effectTables(record, tools), ...tables(record, tools)],
  figures: (record, tools) => [...effectFigures(record, tools), ...figures(record, tools)],
});

/**
 * Analysis modules by section id.
 *
 * - `run(ctx)` executes the analysis and returns the result object. `ctx` is built by
 *   runAnalysis in App.vue (execution dataset, options, rStats.js API, translator, locale).
 * - `format(result, code, { api, options })` (optional) returns the formatted output for one locale;
 *   `options` are the format() options of the result (formatOptionsFor), for the parts that take them.
 *   Without it the rStats.js formatter is used on `result.values`, with `options`.
 * - `tables(record, { T, t, format })` (optional) returns the result as tables for an article (services/result-table.js),
 *   shown above the formatted output, which is then folded.
 *   An analysis without `tables` gets them from the parts of its result (auto-tables/), as does one whose `auto(result)`
 *   is true; its own then stand above them. `parts(result)`: the results of the engine they are made of, where the
 *   output shows fewer. `below(record, tools)`: tables that stand under all of these.
 * - `figures(record, { T, W, t })` (optional; the words of the figures, of the tables and of the app) returns the figures of the result (analyses/figures-shared.js), shown below the
 *   tables (components/ResultFigures.vue).
 *
 * groups, repeated and one-sample share group-tests/, which calls ttests/ and group-comparison/ (analyses of their own
 * until 2026-12-27; their cards are read as the new ones, services/group-cards.js). correlation/regression share
 * correlation-regression/, as they did in the original runAnalysis branches.
 */
export const analysisRegistry = {
  'arima': { run: arimaRun, format: arimaFormat },
  'bland-altman': { run: blandAltmanRun, tables: blandAltmanTables },
  'contingency': { run: contingencyRun, tables: contingencyTables, figures: contingencyFigures },
  'correlation': { run: correlationRegressionRun, format: correlationRegressionFormat, tables: correlationTables, auto: () => true, figures: correlationFigures },
  'coxph': { run: coxphRun, format: coxphFormat, ...withEffects(coxTables, coxFigures) },
  'cuminc': { run: cumincRun, format: cumincFormat },
  'decomposition': { run: decompositionRun },
  'descriptives': { run: descriptivesRun, tables: descriptivesTables, auto: () => true, figures: descriptivesFigures },
  'ets': { run: etsRun, format: etsFormat },
  'forecast-comparison': { run: forecastComparisonRun, tables: forecastComparisonTables },
  'frequencies': { run: frequenciesRun, format: frequenciesFormat, figures: frequenciesFigures, tables: frequenciesTables, auto: ({ proportionTest }) => Boolean(proportionTest), parts: ({ proportionTest }) => [proportionTest.values], codeNotes: frequenciesNotes },
  'glm': { run: glmRun, ...withEffects(glmTables, glmFigures) },
  'groups': { run: runGroups, format: groupTestsFormat, tables: groupsTables, figures: groupsFigures },
  'meta': { run: metaRun },
  'meta-cumulative': { run: metaCumulativeRun, format: metaCumulativeFormat },
  'meta-influence': { run: metaInfluenceRun, format: metaInfluenceFormat },
  'meta-regression': { run: metaRegressionRun, format: metaRegressionFormat },
  'meta-subgroup': { run: metaSubgroupRun },
  'multivariate': { run: multivariateRun, format: multivariateFormat, tables: multivariateTables, figures: multivariateFigures },
  'network-meta': { run: networkMetaRun },
  'one-sample': { run: runOneSample, format: groupTestsFormat, tables: oneSampleTables, figures: oneSampleFigures },
  'propensity': { run: propensityRun, format: propensityFormat, tables: propensityTables, figures: propensityFigures },
  'did': { run: didRun, tables: didTables, figures: didFigures },
  'publication-bias': { run: publicationBiasRun, format: publicationBiasFormat },
  'quality-control': { run: qualityControlRun },
  'regression': { run: correlationRegressionRun, format: correlationRegressionFormat, auto: ({ kind }) => kind === 'ordinal-regression', parts: ordinalParts, ...withEffects(regressionTables, regressionFigures) },
  'repeated': { run: runRepeated, format: groupTestsFormat, tables: repeatedTables, figures: repeatedFigures },
  'spectral-analysis': { run: spectralAnalysisRun, tables: spectralTables },
  'stationarity': { run: stationarityRun },
  // Only from the direct input (composables/useDirectEntry.js): a `typed` one is not in the list of analyses and has no example.
  'summary-means': { run: summaryMeansRun, tables: summaryMeansTables, figures: summaryMeansFigures, typed: true },
  'survival': { run: survivalRun, format: survivalFormat, below: followUpTables },
  'tscv': { run: tscvRun },
};

// Generated analyses (sections `rs:<function name>`, src/generated/) share one module.
const generatedModule = { below: (record, tools) => [...besideTables(record, tools), ...sampleTables(record, tools)], run: generatedRun, format: generatedFormat, auto: () => true, ...withEffects(() => [], generatedFigures) };

/** The run/format module of a section: a dedicated analysis or a generated one. */
export function analysisModuleFor(section) {
  return analysisRegistry[section] ?? (bindingFor(section) ? generatedModule : undefined);
}

/**
 * The meta-analysis forms' "exponentiate" box as a format() option: checked, the estimates and limits on the ratio
 * scale whatever `sm` ("always"); unchecked, as estimated ("never"). rStats.js rejects it on results without such
 * values (metareg, metabias), so each analysis passes it only to the parts that take it.
 */
function formatOptionsFor(result) {
  return typeof result.exponentiate === 'boolean' ? { exponentiate: result.exponentiate ? 'always' : 'never' } : {};
}

// What an analysis made of its result, with the names of the columns as they are in the data.
const plain = (record, made) => (hasEscapedNames(record.inputSnapshot?.dataset?.variables) ? withPlainNames(made) : made);

/** The tables of a Notebook record in one language; [] for an analysis without them, or a result they cannot be read from. */
export function analysisTables(record, locale, variables = []) {
  const { tables, below } = (record && analysisModuleFor(record.section)) || {};
  if ((!tables || !record.result?.values) && !record?.result?.autoTables) return [];
  try {
    const made = (from) => (from && record.result.values ? from({ ...record, tableLocale: locale, tableVariables: variables }, { T: resultTableText(locale), t: createTranslator(locale), format: createResultFormatter(locale) }) : []);
    return plain(record, [...made(tables), ...autoTables(record.result, locale), ...made(below)]
      .map((table) => (table.notes?.length ? { ...table, notes: table.notes.map(oneSign) } : table)));
  } catch (error) {
    console.warn('The result tables could not be made; the detailed output is shown instead.', error);
    return [];
  }
}

/**
 * The tables made of the parts of a result (auto-tables/), to be kept in it; undefined for an analysis that has its own, or
 * when they cannot be made. `result`: with the names as formulas write them.
 */
export function autoTablesOf(section, result, dataset, api) {
  const module = analysisModuleFor(section);
  if (!module || (module.tables && !module.auto?.(result))) return undefined;
  const format = module.format ?? (({ values }, code, tools) => tools.api.formatResult(values, code, tools.options));
  try {
    const { parts, lines } = partsOf(format, result, 'en', { api, options: formatOptionsFor(result) });
    const own = module.parts?.(result);
    const variables = dataset.allVariables ?? dataset.variables;
    // With contrasts of its own the number behind a name is not a category.
    const valuesOf = result.contrasts ? null : ({ name }) => [...new Set(dataset.rows.map((row) => row[name]).filter((value) => value !== null && value !== undefined && value !== ''))].map(String);
    return makeAutoTables({
      parts: own?.length ? own.map((value) => ({ value, options: {} })) : parts,
      lines: (locale) => (lines.length ? partsOf(format, result, locale, { api, options: formatOptionsFor(result) }).lines : []),
      title: (locale) => createTranslator(locale)(section), fn: result.fn, section, inputs: result.inputs, level: result.levelMa, ciBy: result.ciBy, columns: columnsByName(variables), valuesOf, api,
    });
  } catch (error) {
    console.warn('The result tables could not be made; the detailed output is shown instead.', error);
    return undefined;
  }
}

/** The figures of a Notebook record in one language; [] for an analysis without them, or a result without its data. */
export function analysisFigures(record, locale) {
  const figures = record ? analysisModuleFor(record.section)?.figures : null;
  if (!figures || (record.result?.values ?? null) === null) return [];
  try {
    return plain(record, figures(record, { T: resultFigureText(locale), W: resultTableText(locale), t: createTranslator(locale), format: createResultFormatter(locale), locale }));
  } catch (error) {
    console.warn('The figures of the result could not be made.', error);
    return [];
  }
}

/** The tables as text in every language, for a report: { [locale]: [{ title, header, body, pads, notes, text }] }; null without tables. */
export function analysisTableTexts(record) {
  if (!analysisTables(record, 'en').length) return null;
  return Object.fromEntries(RESULT_TABLE_LOCALES.map((locale) => [locale, analysisTables(record, locale).map((table) => {
    const { header, body, pads, notes } = resultMatrix(table, locale);
    return { title: table.title, header, body, pads, notes, text: table.columns.map((column) => column.type === 'text') };
  })]));
}

export function formatAnalysisResult(section, result, code, api) {
  const options = formatOptionsFor(result);
  const format = analysisModuleFor(section)?.format;
  const text = format ? format(result, code, { api, options }) : api.formatResult(result.values, code, options);
  // What was done with the data (services/data-notes.js) goes wherever the text goes: the copy, the report.
  return [text, ...dataNoteTexts(result, code)].join('\n\n');
}
