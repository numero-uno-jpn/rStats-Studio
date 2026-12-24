// The columns a saved formula means. The formulas of the regressions name the columns by their position (v1, v2, …), those of
// the generated analyses by their name: after a column is added, deleted, moved or renamed, the same text would mean another
// column. What each name stood for is therefore kept (a card's `formulaColumns`, or found in its data), and every way back to
// the settings goes through rewriteSettings: opening, recalculating, duplicating, other data, and the form while the columns change.
// A column that is not there is written «Name»: no formula can be read with it, so nothing is calculated (missingInFormula).
import { formulaNames } from '../generated/form-state.js';
import { formulaAliases } from './analysisData.js';

// Section → its formulas; settings by formula name, as JSON text.
const FORMULAS = { regression: ['regressionFormula', 'ordinalFormula'], glm: ['glmFormula'], coxph: ['coxFormula'] };
const FORMULA_KEYS = Object.values(FORMULAS).flat();
const MAPS = { regression: ['ordinalLevels', 'ordinalContrasts', 'ordinalPlotAt', 'regressionEmmAdvancedOptionsJson', 'regressionEmmAt'], glm: ['glmLevels'] };
const MAP_KEYS = Object.values(MAPS).flat();

// Quoted texts (categories) stay; «…» is a column that was not there; the rest are names and numbers.
const TOKENS = /"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`[^`]*`|«([^»]*)»|[\p{L}\p{N}._]+/gu;
const MISSING = /«([^»]*)»/g;
const isAlias = (word) => /^v\d+$/.test(word);
const markOf = (name) => `«${String(name).replace(/[«»]/g, '')}»`;
const isObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);
const parseObject = (text) => {
  try {
    const value = JSON.parse(text);
    return isObject(value) ? value : null;
  } catch { return null; }
};

/** [{ id, alias, name, label }] of all columns: `alias` and `name` as formulas write them, `label` the column's name. */
export function formulaColumns(dataset) {
  const all = dataset?.allVariables ?? dataset?.variables ?? [];
  const names = formulaNames(all);
  return formulaAliases({ ...dataset, variables: all }).map(({ variable, alias }) => ({ id: variable.id, alias, name: names.get(variable.id), label: variable.name }));
}

// Every name at once, so that v1 and v2 can change places. `replace(word, mark)` gives the new text, or undefined to keep it.
function rewriteText(text, replace) {
  return text.replace(TOKENS, (token, mark, offset) => {
    if (/^["'`]/.test(token)) return token;
    if (mark !== undefined) return replace(null, mark) ?? token;
    // A name before a bracket is a function.
    return /^\s*\(/.test(text.slice(offset + token.length)) ? token : replace(token) ?? token;
  });
}

// The names are the keys; in the options of the marginal means also inside `at`, and as the values of `by`.
function rewriteMap(text, replace, deep) {
  const object = parseObject(text);
  if (!object) return text;
  const rename = (name) => (typeof name === 'string' ? rewriteText(name, replace) : name);
  const visit = (value) => Object.fromEntries(Object.entries(value).map(([key, item]) => {
    if (deep && key === 'by') return [key, Array.isArray(item) ? item.map(rename) : rename(item)];
    return [rename(key), deep && isObject(item) ? visit(item) : item];
  }));
  const written = JSON.stringify(visit(object));
  return written === JSON.stringify(object) ? text : written;
}

/**
 * The settings with their formulas written for the columns `to`. `from`: what the names meant when the settings were saved
 * (formulaColumns or a card's); `mapping`: saved column id → id among `to`, for other data. A position that `from` does not
 * know is marked in the settings of `section`; other analyses' settings with one are left out (the form keeps what it shows).
 */
export function rewriteSettings(options, { from, to, mapping = null, section = null }) {
  const byAlias = new Map(from.map((column) => [column.alias, column]));
  const byName = new Map(from.map((column) => [column.name, column]));
  const toId = new Map(to.map((column) => [column.id, column]));
  const toLabel = new Map(to.map((column) => [column.label, column]));
  // Opened on other data without a mapping: the column of the same name, as it is found again after «Name».
  const target = (column) => toId.get(mapping?.get(column.id) ?? column.id) ?? (mapping ? undefined : toLabel.get(column.label));
  let unknown = false;
  const position = (word, mark) => {
    if (word === null) return toLabel.get(mark)?.alias;
    if (!isAlias(word)) return undefined;
    const column = byAlias.get(word);
    if (!column) { unknown = true; return markOf(word); }
    return target(column)?.alias ?? markOf(column.label);
  };
  const named = (word, mark) => {
    if (word === null) return toLabel.get(mark)?.name;
    const column = byName.get(word);
    return column ? target(column)?.name ?? markOf(column.label) : undefined;
  };
  const own = new Set([...(FORMULAS[section] ?? []), ...(MAPS[section] ?? [])]);
  const next = { ...options };
  for (const key of [...FORMULA_KEYS, ...MAP_KEYS]) {
    if (typeof options[key] !== 'string' || !options[key]) continue;
    unknown = false;
    const written = FORMULA_KEYS.includes(key) ? rewriteText(options[key], position) : rewriteMap(options[key], position, key === 'regressionEmmAdvancedOptionsJson');
    if (unknown && !own.has(key)) delete next[key];
    else next[key] = written;
  }
  if (isObject(options.generatedForms)) {
    next.generatedForms = Object.fromEntries(Object.entries(options.generatedForms).map(([key, state]) => [
      key, typeof state?.formula === 'string' ? { ...state, formula: rewriteText(state.formula, named) } : state,
    ]));
  }
  return next;
}

/** What a card keeps: the columns that the formulas in its settings can name. */
export function usedFormulaColumns(options, columns) {
  const texts = [...[...FORMULA_KEYS, ...MAP_KEYS].map((key) => options?.[key]), ...Object.values(options?.generatedForms ?? {}).map((state) => state?.formula)];
  const words = new Set(texts.flatMap((text) => (typeof text === 'string' ? text.match(/[\p{L}\p{N}._]+/gu) ?? [] : [])));
  return columns.filter(({ alias, name }) => words.has(alias) || words.has(name));
}

/** What the names in a card's settings meant, from the card or from its data; [] when it cannot be told. */
export function savedFormulaColumns(record, versions = {}, dataset = null) {
  if (Array.isArray(record?.formulaColumns)) return record.formulaColumns;
  const version = versions?.[record?.datasetVersion];
  if (version && !version.reduced) return formulaColumns(version.dataset);
  const snapshot = record?.inputSnapshot;
  if (snapshot?.dataset?.variables?.length && (snapshot.dataset.columnPositions || snapshot.dependencies?.datasetWide)) return formulaColumns(snapshot.dataset);
  // Without its data, the columns are known only while the data are the same.
  if (dataset && record?.datasetId === dataset.id && (record.inputRevision ?? record.revision) === dataset.revision) return formulaColumns(dataset);
  return [];
}

/** The columns that the formula of this run names and that are not in the data. */
export function missingInFormula(section, options) {
  const texts = section === 'regression' ? [options?.regressionModelType === 'ordinal' ? options.ordinalFormula : options?.regressionFormula]
    : FORMULAS[section] ? FORMULAS[section].map((key) => options?.[key]) : [options?.generatedForms?.[section]?.formula];
  return [...new Set(texts.flatMap((text) => (typeof text === 'string' ? [...text.matchAll(MISSING)].map(([, name]) => name) : [])))];
}

/** The settings of a run without the categories, contrasts and values of columns that are not there. */
export function withoutMissingColumns(options) {
  const next = { ...options };
  const kept = (value) => (isObject(value) ? Object.fromEntries(Object.entries(value).filter(([name]) => !name.includes('«')).map(([name, item]) => [name, kept(item)])) : value);
  for (const key of MAP_KEYS) {
    if (typeof options[key] !== 'string' || !options[key].includes('«')) continue;
    const object = parseObject(options[key]);
    if (object) next[key] = JSON.stringify(kept(object));
  }
  return next;
}
