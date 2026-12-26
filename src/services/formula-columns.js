// The columns a saved formula means. A formula names the columns as they are called in the data (formula-words.js): after one is
// renamed or deleted, or on other data, the same text would mean another column, or none. What each name stood for is therefore
// kept (a card's `formulaColumns`, or found in its data), and every way back to the settings goes through rewriteSettings:
// opening, recalculating, duplicating, other data, and the form while the columns change.
// A column that is not there is written «Name»: no formula can be read with it, so nothing is calculated (missingInFormula).
import { formulaName } from './formula-words.js';

// Section → its formulas; settings by formula name, as JSON text.
const FORMULAS = { regression: ['regressionFormula', 'ordinalFormula'], glm: ['glmFormula'], coxph: ['coxFormula'] };
const FORMULA_KEYS = Object.values(FORMULAS).flat();
const MAPS = { regression: ['ordinalLevels', 'ordinalContrasts', 'ordinalPlotAt', 'regressionEmmAdvancedOptionsJson', 'regressionEmmAt'], glm: ['glmLevels'] };
const MAP_KEYS = Object.values(MAPS).flat();

// Quoted texts (categories) stay; «…» is a column that was not there; the rest are names and numbers.
const TOKENS = /"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`[^`]*`|«([^»]*)»|[\p{L}\p{N}._]+/gu;
const MISSING = /«([^»]*)»/g;
const markOf = (name) => `«${String(name).replace(/[«»]/g, '')}»`;
// The fields of a generated form where columns are named in a text, or in a list of texts; those where the whole text can be one
// name (elsewhere it can be a choice of the same spelling); those with a value for each column.
const NAMING = /(^|\.)(scope|scale|nominal|formula|random|mods|terms|specs|by|cterms|rvars|var|betweenVar|withinVar|contrasts)$/;
const ONE_NAME = /(^|\.)(scope|formula|random|mods|terms|specs|by|cterms|rvars|var|betweenVar|withinVar)$/;
const BY_COLUMN = /^options\.(at|contrasts)$/;
export const namesColumns = (path, text) => text.includes('~') || NAMING.test(path);
const isChosen = (value) => ['column', 'columns', 'card', 'cards'].some((key) => value?.[key] !== undefined);
/** The value of a field with `change(text, isKey)` for each text in it; what was chosen from a list stays. */
export function changeTyped(path, value, change) {
  const read = (item) => {
    if (typeof item === 'string') return change(item, false);
    if (Array.isArray(item)) return item.map(read);
    if (!item || typeof item !== 'object' || isChosen(item)) return item;
    return Object.fromEntries(Object.entries(item).map(([key, inner]) => [BY_COLUMN.test(path) ? change(key, true) : key, read(inner)]));
  };
  return read(value);
}
const isObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);
const parseObject = (text) => {
  try {
    const value = JSON.parse(text);
    return isObject(value) ? value : null;
  } catch { return null; }
};

/** [{ id, name, label }] of all columns: `name` as formulas write it, `label` as the data do. */
export const formulaColumns = (dataset) => (dataset?.allVariables ?? dataset?.variables ?? []).map(({ id, name }) => ({ id, name: formulaName(name), label: name }));

// Every name at once, so that two columns can exchange their names. `replace(word, mark)` gives the new text, or undefined to keep it.
function rewriteText(text, replace) {
  return text.replace(TOKENS, (token, mark, offset) => {
    if (/^["'`]/.test(token)) return token;
    if (mark !== undefined) return replace(null, mark) ?? token;
    // A name before a bracket is a function.
    return /^\s*\(/.test(text.slice(offset + token.length)) ? token : replace(token) ?? token;
  });
}

// The names are the keys; in the options of the marginal means those inside `at`, and the values of `by`.
function rewriteMap(text, replace, options) {
  const object = parseObject(text);
  if (!object) return text;
  const rename = (name) => (typeof name === 'string' ? rewriteText(name, replace) : name);
  const keys = (value) => Object.fromEntries(Object.entries(value).map(([key, item]) => [rename(key), item]));
  const next = options ? {
    ...object,
    ...(isObject(object.at) ? { at: keys(object.at) } : {}),
    ...(object.by === undefined ? {} : { by: Array.isArray(object.by) ? object.by.map(rename) : rename(object.by) }),
  } : keys(object);
  const written = JSON.stringify(next);
  return written === JSON.stringify(object) ? text : written;
}

// Typed by the user: the names are those of the data, in backquotes where a formula cannot have them (`weight (kg)`).
const typedName = (label) => (formulaName(label) === label || label.includes('`') ? formulaName(label) : `\`${label}\``);
function rewriteTyped(path, value, { byName, byLabel, target, toLabel }) {
  return changeTyped(path, value, (text, isKey) => {
    const whole = text.trim();
    if (isKey || (ONE_NAME.test(path) && !text.includes('~'))) {
      const column = byLabel.get(whole);
      if (column) return target(column)?.label ?? markOf(column.label);
      const mark = /^«([^»]*)»$/.exec(whole)?.[1];
      if (mark !== undefined) return toLabel.get(mark)?.label ?? text;
      if (isKey) return text;
    }
    if (!text.includes('~') && !ONE_NAME.test(path)) return text;
    return text.replace(TOKENS, (token, mark, offset) => {
      if (/^["']/.test(token)) return token;
      if (mark !== undefined) return toLabel.has(mark) ? typedName(mark) : token;
      const column = token.startsWith('`') ? byLabel.get(token.slice(1, -1)) : byName.get(token);
      if (!column || /^\s*\(/.test(text.slice(offset + token.length))) return token;
      const label = target(column)?.label;
      return label === undefined ? markOf(column.label) : typedName(label);
    });
  });
}
function typedTexts(state) {
  const texts = [];
  for (const [path, value] of Object.entries(state?.values ?? {})) {
    changeTyped(path, value, (text, isKey) => { if (isKey || namesColumns(path, text)) texts.push(text); return text; });
  }
  return texts;
}

/**
 * The settings with their formulas written for the columns `to`. `from`: what the names meant when the settings were saved
 * (formulaColumns or a card's); `mapping`: saved column id → id among `to`, for other data.
 */
export function rewriteSettings(options, { from, to, mapping = null }) {
  const byName = new Map(from.map((column) => [column.name, column]));
  const byLabel = new Map(from.map((column) => [column.label, column]));
  const toId = new Map(to.map((column) => [column.id, column]));
  const toLabel = new Map(to.map((column) => [column.label, column]));
  // Opened on other data without a mapping: the column of the same name, as it is found again after «Name».
  const target = (column) => toId.get(mapping?.get(column.id) ?? column.id) ?? (mapping ? undefined : toLabel.get(column.label));
  const named = (word, mark) => {
    if (word === null) return toLabel.get(mark)?.name;
    const column = byName.get(word);
    return column ? target(column)?.name ?? markOf(column.label) : undefined;
  };
  const next = { ...options };
  for (const key of [...FORMULA_KEYS, ...MAP_KEYS]) {
    if (typeof options[key] !== 'string' || !options[key]) continue;
    next[key] = FORMULA_KEYS.includes(key) ? rewriteText(options[key], named) : rewriteMap(options[key], named, key === 'regressionEmmAdvancedOptionsJson');
  }
  if (isObject(options.generatedForms)) {
    next.generatedForms = Object.fromEntries(Object.entries(options.generatedForms).map(([key, state]) => [
      key, isObject(state) ? {
        ...state,
        ...(typeof state.formula === 'string' ? { formula: rewriteText(state.formula, named) } : {}),
        ...(isObject(state.values) ? { values: Object.fromEntries(Object.entries(state.values).map(([path, value]) => [path, rewriteTyped(path, value, { byName, byLabel, target, toLabel })])) } : {}),
      } : state,
    ]));
  }
  return next;
}

/** What a card keeps: the columns that the formulas in its settings can name. */
export function usedFormulaColumns(options, columns) {
  const forms = Object.values(options?.generatedForms ?? {});
  const typed = forms.flatMap(typedTexts);
  const texts = [...[...FORMULA_KEYS, ...MAP_KEYS].map((key) => options?.[key]), ...forms.map((state) => state?.formula), ...typed];
  const words = new Set(texts.flatMap((text) => (typeof text === 'string' ? text.match(/[\p{L}\p{N}._]+/gu) ?? [] : [])));
  const labels = new Set(typed.flatMap((text) => [text.trim(), ...[...text.matchAll(/`([^`]+)`/g)].map(([, name]) => name)]));
  return columns.filter(({ name, label }) => words.has(name) || labels.has(label));
}

/** What the names in a card's settings meant, from the card or from its data; [] when it cannot be told. */
export function savedFormulaColumns(record, versions = {}, dataset = null) {
  if (Array.isArray(record?.formulaColumns)) return record.formulaColumns;
  const version = versions?.[record?.datasetVersion];
  if (version && !version.reduced) return formulaColumns(version.dataset);
  const snapshot = record?.inputSnapshot;
  if (snapshot?.dataset?.variables?.length) return formulaColumns(snapshot.dataset);
  // Without its data, the columns are known only while the data are the same.
  if (dataset && record?.datasetId === dataset.id && (record.inputRevision ?? record.revision) === dataset.revision) return formulaColumns(dataset);
  return [];
}

/** The columns that the formula of this run names and that are not in the data. */
export function missingInFormula(section, options) {
  const texts = section === 'regression' ? [options?.regressionModelType === 'ordinal' ? options.ordinalFormula : options?.regressionFormula]
    : FORMULAS[section] ? FORMULAS[section].map((key) => options?.[key]) : [options?.generatedForms?.[section]?.formula, ...typedTexts(options?.generatedForms?.[section])];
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
