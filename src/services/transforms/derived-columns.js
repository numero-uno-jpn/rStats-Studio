// Columns made from other columns, which follow them (docs/UI_SPECIFICATION.ja.md §39).
//
//   variable.derivedFrom = { live: true, op, sources: [ids], params }
//
// refreshDerived() is called for every change of the data (useDatasetEditing.commitDatasetChange), so a new column never
// disagrees with its sources. { expression } alone (made before 2026-12) and live: false are plain values with their origin.
import { loadRStats, loadRStatsTimeSeries } from '../rstats.js';
import { isUserMissing } from '../data-definitions.js';
import { defaultNumericRole } from '../column-role.js';
import { OPERATIONS } from './operations.js';

export const isLive = (variable) => variable?.derivedFrom?.live === true;
// A column made from a result (analyses/result-columns.js) keeps its values until it is updated by hand:
//   variable.derivedFrom = { live: false, op: 'analysis', sourceNames, analysis: { recordId, output, what, number, title, key } }
export const isResultColumn = (variable) => Boolean(variable?.derivedFrom?.op === 'analysis' && variable.derivedFrom.analysis?.recordId);
/** Whether the values are calculated: they are not typed into the cells. */
export const isComputed = (variable) => isLive(variable) || isResultColumn(variable);
export const hasLiveColumns = (dataset) => Boolean(dataset?.variables?.some(isLive));

let core = null;
/** The engine, once loaded (null before that). */
export const loadedCore = () => core;
export async function loadCore() {
  if (!core) {
    const [{ core: main }, { boxCox, naKalman }] = await Promise.all([loadRStats(), loadRStatsTimeSeries()]);
    core = { ...main, boxCox, naKalman };
  }
  return core;
}

const isBlank = (value) => value === null || value === undefined || value === '';

/** The rows with the user-defined missing values of the given columns taken as missing. */
function readRows(rows, variables) {
  const coded = variables.filter((variable) => variable.missingCodes?.length || variable.missingRange);
  if (!coded.length) return rows;
  return rows.map((row) => {
    const copy = { ...row };
    for (const variable of coded) if (isUserMissing(variable, copy[variable.name])) copy[variable.name] = null;
    return copy;
  });
}

/**
 * The column a recipe gives: { values, type, role, levels, lost: { count, examples } }. `lost` counts the rows that have a
 * value in every source but none in the result. Throws RowFilterError for an expression that cannot be read or, unless
 * `lenient`, for a value it cannot use (which is then missing).
 */
export function computeDerived(recipe, dataset, engine, { lenient = false } = {}) {
  const sources = recipe.sources.map((id) => dataset.variables.find((variable) => variable.id === id));
  if (sources.some((variable) => !variable)) throw new Error('A source column is missing.');
  const rows = readRows(dataset.rows, sources);
  const read = sources.map((variable) => ({ variable, values: rows.map((row) => row[variable.name]) }));
  const result = OPERATIONS[recipe.op](read, recipe.params, { core: engine, rows, variables: dataset.variables, lenient });
  const lost = { count: 0, examples: [] };
  if (read.length) {
    result.values.forEach((value, index) => {
      if (!isBlank(value) || read.some(({ values }) => isBlank(values[index]))) return;
      lost.count += 1;
      const example = read.map(({ values }) => String(values[index])).join(', ');
      if (lost.examples.length < 3 && !lost.examples.includes(example)) lost.examples.push(example);
    });
  }
  return { role: ['number', 'integer'].includes(result.type) ? defaultNumericRole(result.values) : 'nominal', levels: [], ...result, lost };
}

/** The ids of the columns made, directly or not, from this one. */
export function dependentsOf(variables, id) {
  const found = new Set();
  let grew = true;
  while (grew) {
    grew = false;
    for (const variable of variables) {
      if (!isLive(variable) || found.has(variable.id)) continue;
      if (variable.derivedFrom.sources.some((source) => source === id || found.has(source))) { found.add(variable.id); grew = true; }
    }
  }
  return found;
}

/** The column with its values fixed: no longer computed. The names of its sources are kept for its origin. */
export function fixedVariable(variable, variables) {
  const { sources = [], sourceNames, ...origin } = variable.derivedFrom ?? {};
  return { ...variable, derivedFrom: { ...origin, live: false, sourceNames: sourceNames ?? sources.map((id) => variables.find((item) => item.id === id)?.name ?? '?') } };
}

const same = (a, b) => Object.is(a, b) || (isBlank(a) && isBlank(b));

/**
 * The dataset with its derived columns computed again. A column whose source is gone, or that cannot be computed any more,
 * keeps its last values as fixed ones; their names are in `fixed`. Rows and variables that stay the same are kept as they are.
 */
export function refreshDerived(dataset, engine, { previousVariables = dataset.variables } = {}) {
  let { variables, rows } = dataset;
  const fixed = [];
  const done = new Set();
  const visit = (id, path) => {
    const variable = variables.find((item) => item.id === id);
    if (!isLive(variable) || done.has(id)) return;
    const replace = (next) => { variables = variables.map((item) => (item.id === id ? next : item)); };
    const fix = () => { replace(fixedVariable(variable, [...variables, ...previousVariables])); fixed.push(variable.name); done.add(id); };
    const { sources } = variable.derivedFrom;
    if (path.includes(id) || sources.some((source) => !variables.some((item) => item.id === source))) { fix(); return; }
    for (const source of sources) visit(source, [...path, id]);
    if (done.has(id)) return;
    let result;
    try { result = computeDerived(variable.derivedFrom, { ...dataset, variables, rows }, engine, { lenient: true }); } catch { fix(); return; }
    done.add(id);
    // A whole number among decimals does not change the kind of the column.
    const type = variable.type === 'number' && result.type === 'integer' ? 'number' : result.type;
    if (type !== variable.type) replace({ ...variable, type, role: ['number', 'integer'].includes(type) === ['number', 'integer'].includes(variable.type) ? variable.role : result.role });
    // Categories that came later take their place in the order, unless the order was changed by hand.
    const kept = variables.find((item) => item.id === id);
    const computed = result.levels ?? [];
    const levels = (kept.levels ?? []).map(String);
    const missing = computed.filter((level) => !levels.includes(level));
    if (missing.length && levels.length) {
      const own = computed.filter((level) => levels.includes(level));
      const untouched = levels.filter((level) => computed.includes(level)).every((level, index) => level === own[index]);
      replace({ ...kept, levels: untouched ? [...computed, ...levels.filter((level) => !computed.includes(level))] : [...levels, ...missing] });
    }
    const { name } = variable;
    if (rows.some((row, index) => !same(row[name], result.values[index]))) {
      rows = rows.map((row, index) => (same(row[name], result.values[index]) ? row : { ...row, [name]: result.values[index] }));
    }
  };
  for (const variable of dataset.variables) visit(variable.id, []);
  return { dataset: rows === dataset.rows && variables === dataset.variables ? dataset : { ...dataset, variables, rows }, fixed };
}
