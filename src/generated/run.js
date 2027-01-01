// Run a generated analysis (section `rs:<function name>`): the form state kept in the options under
// `generatedForms[section]` becomes the values of an rstats-ui call, checked by rstats-ui and passed to
// the rStats.js function. The result is shown with rStats.js format() (the registry's default).
import { formatUiInputError, invokeUiFunction } from '@numero-uno-jpn/rstats-ui';
import { createAnalysisSeed } from '../services/analysis-seed.js';
import { loadRStats } from '../services/rstats.js';
import { loadRStatsArea } from '../services/rstats-areas.js';
import { cardStatusMessages, generatedMessages } from '../i18n/app-copy.js';
import { columnPickerLabel } from '../i18n/column-picker.js';
import { dataNoteTemplate } from '../i18n/data-notes.js';
import { columnCountProblem, columnLimits } from '../services/column-candidates.js';
import { bindingFor } from './catalog.js';
import { formDefinition, withParts } from './definition.js';
import { withDottedNames } from './dotted-names.js';
import { overloadBinding, resolveCall } from './form-state.js';
import { keepsMissing, readable } from './outcomes.js';
import { USUAL_LEVEL, levelOf } from './level.js';
import { sampleOf } from './sample.js';
import { slopesFor } from './slopes.js';
import { handedOn } from '../analyses/handed-on.js';
import { createTranslator } from '../i18n/messages.js';
import { hasAdditions, modelEffects } from '../analyses/model-effects.js';
import { BESIDE, besideOf } from './beside.js';
import { modelParts } from './model-parts.js';
// ui-metadata.js uses Vite's import.meta.glob, so it is loaded only when a call is prepared (not under Node).

/** The metadata of a function in a manifest (rstats-ui `functions[]`). */
export function functionMetadata(manifest, name) {
  return manifest.functions.find((item) => item.name === name) ?? null;
}

/** The rStats.js entry point of a function: its subpath other than the root ("./tests" → "tests"). */
export function entryPointOf(metadata) {
  return metadata.subpaths.find((path) => path !== '.')?.slice(2) ?? metadata.areas.find((area) => area !== 'root');
}

/** The fitted models the Notebook offers to a model-result-picker: cards of bindings marked `fits`, and of forms of their own (analyses/handed-on.js). */
export function notebookModels(records, locale = 'en') {
  return (records || []).flatMap((record) => {
    const model = handedOn(record);
    if (!model) return [];
    return [{
      id: record.id,
      label: record.title || createTranslator(locale)(record.section),
      fitClass: model.fn,
      value: model.value,
      ...(model.robust ? { robust: true } : {}),
      columnIds: record.dependencies?.columnIds ?? [],
    }];
  });
}

/** Fields with too few or too many columns, or with empty cells where none may be, in the words of the picker (components/ColumnListPicker.vue). */
export function columnFieldMessages({ definition, overload, state, dataset, locale }) {
  const L = columnPickerLabel(locale);
  return Object.entries(overload.columnKinds ?? {}).flatMap(([path, spec]) => {
    const control = definition.controls.find((item) => item.path === path);
    if (!control) return [];
    const ids = state.values?.[path]?.columns ?? [];
    const problem = columnCountProblem(ids.length, { ...columnLimits(spec, dataset), required: control.required });
    if (problem) return [L('inField', { field: control.label, problem: L(problem.code, { n: problem.count }) })];
    if (spec.missing !== 'stop') return [];
    const names = dataset.variables.filter((variable) => ids.includes(variable.id)).map((variable) => variable.name);
    const blanks = dataset.rows.filter((row) => names.some((name) => row[name] === null || row[name] === undefined || row[name] === '' || Number.isNaN(row[name]))).length;
    return blanks ? [L('inField', { field: control.label, problem: L('blanks', { n: blanks }) })] : [];
  });
}

/** The form state, its definition and the call values of a generated section (shared by run and the dependencies). */
export async function prepareCall({ section, options, dataset, records, locale }) {
  const binding = bindingFor(section);
  const copy = generatedMessages[locale] || generatedMessages.en;
  const saved = options?.generatedForms?.[section];
  if (!binding) throw new Error(copy.unknownFunction);
  if (!saved) throw new Error(copy.notConfigured);
  const { loadUiManifest, loadUiTranslator } = await import('./ui-metadata.js');
  const manifest = await loadUiManifest(binding.area);
  const translator = await loadUiTranslator(locale, binding.area);
  const metadata = functionMetadata(manifest, binding.fn);
  const overload = overloadBinding(binding, saved.overloadId);
  const definition = formDefinition(manifest, binding.fn, overload.id, translator);
  // A record saved by an earlier version is calculated again as the form shows it.
  const state = withParts(saved, definition, overload, dataset.variables);
  const overloadMetadata = metadata.overloads.find((item) => item.id === overload.id);
  const call = resolveCall({ definition, overloadMetadata, overload, state, dataset, models: notebookModels(records, locale) });
  return { binding, metadata, definition, overload, state, translator, call, copy };
}

// What R users look at next after fitting: the summary with p-values and the intervals, shown under the fit. The result
// itself stays the fit, which the Notebook offers to other analyses. Mixed models: Wald intervals (the profile takes long).
// [area, function, its options, the option that takes the confidence level].
const FURTHER = {
  glm: [['tests', 'glmSummary'], ['tests', 'coefci', {}, 'level']], glmNb: [['tests', 'glmSummary'], ['tests', 'coefci', {}, 'level']],
  multinom: [['regression', 'multinomSummary'], ['regression', 'multinomConfint', {}, 'level']], geeglm: [['regression', 'geeSummary']],
  lmer: [['mixed', 'lmerSummary'], ['mixed', 'confintLmer', { method: 'Wald' }, 'level']], glmer: [['mixed', 'glmerSummary'], ['mixed', 'confintGlmer', { method: 'Wald' }, 'level']], clmm: [['mixed', 'clmmSummary']],
  roc: [['tests', 'ciAuc', {}, 'confLevel']],
  // Intervals from the likelihood of polr take seconds: Wald.
  lm: [['tests', 'coefci', {}, 'level']], polr: [['regression', 'polrSummary'], ['regression', 'polrConfint', { method: 'wald' }, 'level']], clm: [['regression', 'clmSummary'], ['regression', 'clmConfint', {}, 'level']],
  rlm: [['regression', 'rlmSummary']], nls: [['regression', 'nlsSummary'], ['regression', 'nlsConfint', {}, 'level']], rq: [['regression', 'rqSummary']], betareg: [['regression', 'betaregSummary'], ['regression', 'betaregConfint', {}, 'level']],
  tobit: [['regression', 'tobitSummary']], free1way: [['tests', 'free1waySummary']],
};
/**
 * Means by group are looked at to compare them: the means with their intervals, then every pair with its difference, interval and
 * p value, adjusted as chosen for the means or else by Tukey's method, the default of rStats.js. A table of comparisons alone gets its intervals and p values.
 */
function comparisons({ emmSummary, pairs }, fn, grid, adjust, level) {
  if (fn !== 'emmeans') return [emmSummary(grid, { infer: [true, true], level })];
  const means = emmSummary(grid, { level });
  const compared = emmSummary(pairs(grid, adjust ? { adjust } : {}), { infer: [true, true], level });
  return compared.data?.contrast?.length ? [means, compared] : [means];
}
const GRIDS = ['emmeans', 'pairs', 'contrast'];
// These take the level from the model they are given: { the name it has there, its value }.
const LEVEL_OF_MODEL = { metareg: (level) => ({ levelMa: level }), robustRma: (level) => ({ level: 100 * level }) };
/** The arguments of a call, with the level in the model that brings it. */
export const atLevel = (fn, given, level) => (Object.hasOwn(LEVEL_OF_MODEL, fn) ? [{ ...given[0], ...LEVEL_OF_MODEL[fn](level) }, ...given.slice(1)] : given);
/**
 * Whether the form asks for the confidence level of the intervals beside the result: the function itself has no setting for it.
 * A figure of its own counts too (btAbilities); of other models the effects of what was added to the chosen columns have intervals.
 */
export function asksLevel(fn, formula) {
  return fn === 'btAbilities' || BESIDE.has(fn) || GRIDS.includes(fn) || Object.hasOwn(LEVEL_OF_MODEL, fn) || Boolean(FURTHER[fn]?.some(([, , , name]) => name))
    || Boolean(['clmm', 'coxme'].includes(fn) && typeof formula === 'string' && hasAdditions(formula));
}
/** `given`: the arguments the function was called with. */
export async function furtherResults(fn, fit, given = [], level = USUAL_LEVEL) {
  if (GRIDS.includes(fn)) {
    try { return comparisons(await loadRStatsArea('emmeans'), fn, fit, given[2]?.adjust, level); } catch { return []; }
  }
  const found = [];
  for (const [area, name, options, levelName] of FURTHER[fn] ?? []) {
    const functions = await loadRStatsArea(area);
    // A fit without them (perfect separation, more than two classes) still has its own output.
    try { found.push(options ? functions[name](fit, { ...options, [levelName]: level }) : functions[name](fit)); } catch { /* the fit alone */ }
  }
  return found;
}
// Functions that give one value for each value of their first argument, in the same order (the densities, probabilities and quantiles of the distributions as well).
const EACH = new Set(['pAdjust', 'rank', 'cumsum', 'cumprod', 'cummax', 'cummin', 'boxCox', 'invBoxCox', 'naInterp', 'tsclean', 'ma', 'cut', 'findInterval']);
/** What each value of a result was calculated from, to stand beside it (analyses/auto-tables/); null when they do not belong together. */
export function inputsOf({ fn, area }, value, [first] = []) {
  if (!(EACH.has(fn) || (area === 'distributions' && /^[dpq]/.test(fn)))) return null;
  return [first, value].every((list) => Array.isArray(list) || ArrayBuffer.isView(list)) && first.length === value.length && Array.from(first).every((item) => typeof item === 'number') ? Array.from(first) : null;
}
/**
 * Whether estimated means average over a factor that is part of an interaction. The engine says so among the messages of the
 * means, which its own output leaves out, and not in what is made of them: `records` are the results this one goes on from.
 */
export const averagesInteraction = (value, records = []) => [value, value?.emmeans, ...records.map(({ result }) => result?.values)]
  .some((item) => Array.isArray(item?.messages) && item.messages.some((text) => /involvement in interactions/.test(text)))
  || records.some(({ result }) => result?.dataNotes?.some(({ key }) => key === 'interactionAveraged'));
const MOST_INTERVALS = 60; // more lines than a figure can show
/** The effects of what was added to the chosen columns, as the other analyses of models have them. `given`: the arguments of the call. */
async function effectsFor(fn, fit, [formula, data, options = {}], asked) {
  const scale = modelParts(fn)?.scale;
  if (!scale || typeof formula !== 'string' || !hasAdditions(formula)) return null;
  const [emm, { core }] = await Promise.all([loadRStatsArea('emmeans'), loadRStats()]);
  const level = [options.confLevel, options.level].find((value) => value > 0 && value < 1) ?? asked;
  return modelEffects({ emm, quantile: (values, p) => core.quantile(values, p), fit, formula, data, level, categories: Object.keys(options.levels ?? {}), ...scale(fit, options) });
}
/** The intervals the figure of a grid of means shows ({ columns, data }): they need the functions of the grid, which stay where it was calculated. */
export async function gridIntervals(value, level = USUAL_LEVEL) {
  if (!value?.emmGrid || typeof value.model?.rowsOf !== 'function' || value.linfct.length > MOST_INTERVALS) return null;
  try {
    const { columns, data } = (await loadRStatsArea('emmeans')).emmConfint(value, { level });
    return { columns, data };
  } catch { return null; }
}
/** rStats.js's text of the fit, then of its summary and intervals, and a note where rows were left out before the call. */
export function format(result, code, { api, options }) {
  // The summary of a table of means repeats it, with the intervals.
  const further = result.further ?? [];
  const text = [...(GRIDS.includes(result.fn) && further.length ? [] : [result.values]), ...further].map((values) => api.formatResult(values, code, options)).join('\n\n');
  return result.leftOut ? `${text.trimEnd()}\n\n${columnPickerLabel(code)('leftOut', { n: result.leftOut, total: result.rowCount })}` : text;
}

// Matching draws among partners at the same distance. With a fixed seed the same data and settings give the same pairs,
// as in the balance plot (charts/types/balance.js); what is drawn afterwards is random again.
const MATCH_SEED = 20260101;
export async function withFixedDraws(fn, call) {
  if (fn !== 'match') return call();
  const { core } = await loadRStats();
  core.setSeed(MATCH_SEED);
  try { return call(); } finally { core.setSeed(createAnalysisSeed()); }
}

/** The names of the columns chosen for x, and then for y, in the order in which they were chosen. */
const chosenNames = (state, { variables }) => ['x', 'y'].flatMap((path) => state.values?.[path]?.columns ?? []).map((id) => variables.find((variable) => variable.id === id)).filter(Boolean).map(({ label, name }) => label || name);

export async function run({ executionDataset, executionOptions, executionSection, executionLocale, notebookRecords }) {
  const { binding, metadata, definition, overload, state, translator, call, copy } = await prepareCall({
    section: executionSection, options: executionOptions, dataset: executionDataset, records: notebookRecords, locale: executionLocale,
  });
  const fields = columnFieldMessages({ definition, overload, state, dataset: executionDataset, locale: executionLocale });
  if (fields.length) throw new Error(fields.join('\n'));
  if (call.problems.length) {
    const excluded = (cardStatusMessages[executionLocale] ?? cardStatusMessages.en).reasonExcluded;
    throw new Error(call.problems.map((problem) => (problem.code === 'columnExcluded' ? excluded.replace('{name}', problem.column) : copy[problem.code]).replace(/\{(column|chosen|values)\}/g, (_, key) => problem[key] ?? '').replace('{path}', () => definition.controls.find((control) => control.path === problem.path)?.label ?? problem.path)).join('\n'));
  }
  const level = levelOf(state);
  if (!(level > 0 && level < 1)) throw new Error(createTranslator(executionLocale)('metaConfidenceInvalid'));
  const api = await loadRStatsArea(entryPointOf(metadata));
  let given;
  const missingKept = keepsMissing(definition, call.values);
  let outcome;
  try {
    outcome = await withFixedDraws(binding.fn, () => invokeUiFunction((...args) => { given = atLevel(binding.fn, withDottedNames(binding.fn, args), level); return api[binding.fn](...given); }, definition, call.values, call.context));
  } catch (error) {
    if (missingKept && /missing|NaN|partial/i.test(error?.message)) throw new Error(dataNoteTemplate('missingRefused', executionLocale));
    throw error;
  }
  if (!outcome.ok) throw new Error(outcome.errors.map((error) => formatUiInputError(error, translator)).join('\n'));
  const slopes = await slopesFor(binding.fn, given, outcome.value, loadRStatsArea);
  const intervals = await gridIntervals(outcome.value, level);
  const effects = await effectsFor(binding.fn, outcome.value, given ?? [], level);
  const inputs = inputsOf(binding, outcome.value, given);
  const { core } = await loadRStats();
  const items = executionDataset.variables.filter(({ id }) => state.values?.x?.columns?.includes(id));
  const sample = sampleOf(binding.fn, outcome.value, given, { columns: items, rows: executionDataset.rows, quantile: (values, p) => core.quantile(values, p) });
  const beside = BESIDE.has(binding.fn) ? besideOf(binding.fn, outcome.value, given ?? [], { names: chosenNames(state, executionDataset), level, tests: await loadRStatsArea('tests'), qnorm: core.qnorm }) : undefined;
  const drawn = binding.fn === 'match' ? outcome.value.tieSizes.length : 0;
  const dataNotes = [...(missingKept ? [{ key: 'missingKept' }] : []), ...(drawn ? [{ key: 'matchDrawn', values: { count: drawn } }] : []), ...(averagesInteraction(outcome.value, notebookRecords) ? [{ key: 'interactionAveraged' }] : [])];
  return { kind: 'generated', fn: binding.fn, ...(slopes ? { slopes } : {}), ...(effects ? { effects, formula: given[0] } : {}), ...(intervals ? { intervals } : {}), ...(inputs ? { inputs } : {}), ...(sample ? { sample } : {}), ...(beside ? { beside } : {}), ...(given?.some((item) => item?.contrasts) ? { contrasts: true } : {}), overloadId: definition.overloadId, values: readable(outcome.value, given), ...(dataNotes.length ? { dataNotes } : {}), further: await furtherResults(binding.fn, outcome.value, given, level), leftOut: call.leftOut, rowCount: executionDataset.rows.length };
}
