// The state of a generated form (docs/rstats-ui/PLAN.ja.md §A4) and its conversion into the values of an
// rstats-ui call. The state is what a Notebook card and a project file keep, so it holds references, not
// data: a column is its variable ID, a data frame is "the current data", a fitted model is a card ID. Just
// before the call, resolveCall turns them into the column values, the data frame and the fit.
import { defaultBinaryLevels, distinctLevelValues, inferColumnScales } from '@numero-uno-jpn/rstats-ui';

export const CURRENT_DATA = 'current';

const isMissing = (value) => value === null || value === undefined || value === ''
  || (typeof value === 'number' && Number.isNaN(value));

// A name rStats.js formulas read as one variable (letters of any script, digits, "." and "_"; not starting
// with a digit). rStats.js formulas have no backquotes, so other names get a stand-in.
const FORMULA_NAME = /^[\p{L}.][\p{L}\p{N}._]*$/u;

/** Variable ID → the name of the column in the data frame passed to rStats.js (usable in a formula). */
export function formulaNames(variables) {
  const used = new Set();
  const names = new Map();
  for (const variable of variables) {
    let base = FORMULA_NAME.test(variable.name) && !/^\.\d/.test(variable.name)
      ? variable.name
      : (variable.name.replace(/[^\p{L}\p{N}._]+/gu, '.').replace(/^(?=[\p{N}_]|\.\d)/u, 'X') || 'X');
    let name = base;
    for (let index = 2; used.has(name); index += 1) name = `${base}.${index}`;
    used.add(name);
    names.set(variable.id, name);
  }
  return names;
}

/**
 * The key of an overload entry of a binding: its `key`, or the overload ID. An entry with a `key` shows the same
 * rStats.js overload in another way (a union argument as a column of values in one entry, as a table of counts in
 * another).
 */
export const overloadKey = (overload) => overload.key ?? overload.id;

/** The overload entry of a binding by its key (the first one when the key is unknown). */
export function overloadBinding(binding, key) {
  return binding.overloads.find((item) => overloadKey(item) === key) ?? binding.overloads[0];
}

/**
 * How a control is filled: 'values' (a column's values), 'matrix' (several columns as rows of values), 'name' / 'names'
 * (column names), 'data', 'model', 'levels', 'formula' or 'form'.
 */
export function controlKind(control, overload) {
  if (overload.formula?.path === control.path) return 'formula';
  if (overload.columns?.[control.path]) return overload.columns[control.path];
  if (overload.models?.[control.path]) return 'model';
  if (control.widget === 'data-frame-picker' || control.widget === 'data-frame-input') return 'data';
  if (control.path === 'options.levels' && overload.levels !== false) return 'levels';
  return 'form';
}

/**
 * The fitted models a control accepts: `models: { fit: ['lm', 'glm'] }` (one card) or
 * `models: { fits: { kinds: ['lm'], multiple: true } }` (any number of cards, for a rest parameter or an array).
 */
export function modelSpec(overload, path) {
  const spec = overload.models?.[path];
  if (!spec) return null;
  return Array.isArray(spec) ? { kinds: spec, multiple: false } : { kinds: spec.kinds ?? [], multiple: Boolean(spec.multiple) };
}

/** A new form state: the documented defaults of the overload's own controls (not the data, columns or fits). */
export function createFormState(definition, overload) {
  const values = {};
  // initialValues nests the options ({ options: { ties: "efron" } }); the state is keyed by control path.
  const visit = (object, prefix) => {
    for (const [key, value] of Object.entries(object ?? {})) {
      const path = prefix + key;
      const control = definition.controls.find((item) => item.path === path);
      if (control?.widget === 'group') visit(value, path + '.');
      else if (control && controlKind(control, overload) === 'form') values[path] = value;
    }
  };
  visit(definition.initialValues, '');
  // A formula without a template is written by the user (nls, getInitial): it starts empty, in the text field.
  return { overloadId: overloadKey(overload), values, slots: {}, formula: overload.formula && !overload.formula.template ? '' : null, levels: {} };
}

/** The formula of a template such as "Surv({time}, {event}) ~ {covariates}"; '' while a slot is empty. */
export function formulaFromSlots(template, slots, names) {
  let complete = true;
  const text = template.replace(/\{(\w+)\}/g, (_, slot) => {
    const ids = [slots?.[slot]].flat().filter(Boolean);
    if (!ids.length || ids.some((id) => !names.has(id))) complete = false;
    return ids.map((id) => names.get(id)).join(' + ');
  });
  return complete ? text : '';
}

/** The formula the call uses: the one the user wrote, or the one the slots build. */
export function stateFormula(state, overload, names) {
  if (!overload.formula) return '';
  if (typeof state.formula === 'string') return state.formula;
  if (!overload.formula.template) return '';
  return formulaFromSlots(overload.formula.template, state.slots, names);
}

/** The variable IDs whose names appear in a formula as whole names. */
export function formulaColumnIds(formula, names) {
  const escape = (name) => name.replace(/[.]/g, '\\.');
  return [...names].filter(([, name]) => new RegExp(`(?<![\\p{L}\\p{N}._])${escape(name)}(?![\\p{L}\\p{N}._])`, 'u').test(formula)).map(([id]) => id);
}

/** The scales a slot accepts, from the overload's column roles (rstats-ui `columnRoles`). */
export function slotScales(overloadMetadata, slot) {
  if (slot.scales) return slot.scales;
  const rule = overloadMetadata?.columnRoles?.find((item) => item.role === slot.role);
  return rule?.acceptedScales ?? [];
}

// The scale of each measurement level a person sets in Studio's variable definitions.
const ROLE_SCALES = { continuous: ['continuous'], nominal: ['nominal'], ordinal: ['ordinal'] };

/**
 * The scales of each variable for the column pickers: those rstats-ui infers from the values, and the one of
 * the variable's measurement level in Studio (rstats-ui reads integer scores and ages as counts only).
 */
export function variableScales(dataset) {
  const columns = dataset.variables.map((variable) => ({ name: variable.id, values: dataset.rows.map((row) => row[variable.name]) }));
  const roles = new Map(dataset.variables.map((variable) => [variable.id, ROLE_SCALES[variable.role] ?? []]));
  return new Map(inferColumnScales(columns).map((item) => [item.column, [...new Set([...item.scales, ...roles.get(item.column)])]]));
}

/** Variables whose scales meet the accepted ones (a variable with no inferred scale stays a candidate). */
export function compatibleVariables(dataset, scales, accepted) {
  if (!accepted?.length) return dataset.variables;
  return dataset.variables.filter((variable) => {
    const observed = scales.get(variable.id) ?? [];
    return !observed.length || observed.some((scale) => accepted.includes(scale));
  });
}

// The level lists of the overload's `levels` option: each key with the column it is about.
function levelKeys(overloadMetadata, overload, state) {
  const option = overloadMetadata?.contractArguments?.find((item) => item.id === 'options')?.options?.find((item) => item.id === 'levels');
  const keys = [];
  // One plain list (jonckheereTest, multiclassRoc) instead of a list per column.
  if (option?.type === 'level-list') {
    const columnId = state.values?.[option.typeParameters?.valuesFrom]?.column;
    return columnId ? [{ key: null, plain: true, columnId, meaning: option.typeParameters?.meaning }] : [];
  }
  for (const key of option?.keys ?? []) {
    const meaning = key.typeParameters?.meaning;
    const columnIds = key.keysFrom === 'data'
      ? Object.entries(overload.formula?.slots ?? {}).filter(([, slot]) => slot.role === (key.role ?? 'predictor')).flatMap(([name]) => [state.slots?.[name]].flat())
      : [state.values?.[key.typeParameters?.valuesFrom ?? key.key]?.column];
    for (const columnId of columnIds.filter(Boolean)) keys.push({ key: key.key, columnId, meaning, role: key.role, ofModel: key.keysFrom === 'data' && (key.role === 'response' ? meaning !== 'ordered' : ['predictor', undefined].includes(key.role)) });
  }
  return keys;
}

/** The level lists the form shows: one per column a `levels` key is about, with its observed values. */
export function levelEntries(overloadMetadata, overload, state, dataset) {
  if (overload.levels === false) return [];
  const entries = levelKeys(overloadMetadata, overload, state);
  const columnOf = (id) => dataset.variables.find((item) => item.id === id);
  // Two answers of the same people (`sameLevels`): one list for both columns, in the order of the first.
  const shared = overload.sameLevels && entries.length > 1 && entries.every((entry) => columnOf(entry.columnId)) ? entries[0] : null;
  return entries.flatMap((entry) => {
    const variable = columnOf(shared?.columnId ?? entry.columnId);
    if (!variable) return [];
    // In a model, a list of levels makes categories of a number: amounts get none.
    if (entry.ofModel && entry.meaning !== 'binary' && ['number', 'integer'].includes(variable.type) && !['nominal', 'ordinal'].includes(variable.role) && !state.levels?.[variable.id]?.length) return [];
    const names = shared ? entries.map((item) => columnOf(item.columnId).name) : [variable.name];
    const observed = distinctLevelValues(names.flatMap((name) => dataset.rows.map((row) => row[name])).filter((value) => !isMissing(value)));
    if (['number', 'integer'].includes(variable.type)) observed.sort((a, b) => a - b);
    const ordered = variable.levels?.length
      ? [...variable.levels.filter((level) => observed.some((value) => String(value) === String(level))), ...observed.filter((value) => !variable.levels.some((level) => String(level) === String(value)))]
      : observed;
    const chosen = state.levels?.[variable.id];
    const fallback = entry.meaning === 'binary' ? defaultBinaryLevels(ordered) : ordered;
    return [{ ...entry, variable, candidates: ordered, levels: chosen ?? fallback ?? null, ...(shared && entry !== shared ? { linked: true } : {}) }];
  });
}

/**
 * The values of the rstats-ui call for a form state, with the columns it reads. `models` lists the fitted
 * models the Notebook offers ({ id, fitClass, value }). Problems found here (a column or card no longer there)
 * are returned in `problems` as { path, code } and leave the value out.
 */
export function resolveCall({ definition, overloadMetadata, overload, state, dataset, models = [] }) {
  const names = formulaNames(dataset.variables);
  const variableById = new Map(dataset.variables.map((variable) => [variable.id, variable]));
  // Samples in words (groups, answers) take no missing value: a row without one is left out of all the samples of the call.
  const sampleIds = definition.controls.filter((control) => ['values', 'matrix'].includes(controlKind(control, overload)))
    .flatMap((control) => [state.values?.[control.path]?.columns ?? state.values?.[control.path]?.column].flat()).filter((id) => variableById.has(id));
  const words = [...new Set(sampleIds)].map((id) => variableById.get(id)).filter((variable) => !['number', 'integer'].includes(variable.type));
  const sampleRows = words.length ? dataset.rows.filter((row) => words.every((variable) => !isMissing(row[variable.name]))) : dataset.rows;
  // A missing value is NaN in a numeric column (rStats.js samples are numbers) and null in other columns.
  const columnValues = (id, rows = sampleRows) => {
    const variable = variableById.get(id);
    const missing = ['number', 'integer'].includes(variable.type) ? NaN : null;
    return rows.map((row) => {
      const value = row[variable.name];
      return isMissing(value) ? missing : value;
    });
  };
  const values = {};
  const columnIds = new Set();
  const problems = [];
  let fitClass;
  let wholeData = false;
  for (const control of definition.controls) {
    const kind = controlKind(control, overload);
    const stored = state.values?.[control.path];
    if (kind === 'form') {
      if (stored !== undefined) values[control.path] = stored;
    } else if (['values', 'matrix', 'name', 'names'].includes(kind)) {
      const ids = [['names', 'matrix'].includes(kind) ? stored?.columns : stored?.column].flat().filter(Boolean);
      if (!ids.length) continue;
      if (ids.some((id) => !variableById.has(id))) { problems.push({ path: control.path, code: 'columnMissing' }); continue; }
      ids.forEach((id) => columnIds.add(id));
      if (kind === 'matrix') {
        const columns = ids.map((id) => columnValues(id));
        values[control.path] = sampleRows.map((_, row) => columns.map((column) => column[row]));
      } else {
        values[control.path] = kind === 'values' ? columnValues(ids[0]) : kind === 'name' ? names.get(ids[0]) : ids.map((id) => names.get(id));
      }
    } else if (kind === 'data') {
      wholeData = !overload.formula;
      values[control.path] = Object.fromEntries(dataset.variables.map((variable) => [names.get(variable.id), columnValues(variable.id, dataset.rows)]));
    } else if (kind === 'model') {
      const multiple = modelSpec(overload, control.path).multiple;
      const ids = multiple ? stored?.cards ?? [] : [stored?.card].filter(Boolean);
      if (!ids.length) continue;
      const chosen = ids.map((id) => models.find((item) => item.id === id));
      if (chosen.some((model) => !model)) { problems.push({ path: control.path, code: 'modelMissing' }); continue; }
      values[control.path] = multiple ? chosen.map((model) => model.value) : chosen[0].value;
      fitClass ??= chosen[0].fitClass;
      chosen.forEach((model) => (model.columnIds ?? []).forEach((id) => columnIds.add(id)));
    } else if (kind === 'formula') {
      const formula = stateFormula(state, overload, names);
      if (!formula) continue;
      values[control.path] = formula;
      formulaColumnIds(formula, names).forEach((id) => columnIds.add(id));
    }
  }
  const levels = levelEntries(overloadMetadata, overload, state, dataset).filter((entry) => entry.levels?.length);
  if (levels.length) {
    values['options.levels'] = levels[0].plain ? levels[0].levels : Object.fromEntries(levels.map((entry) => [entry.key ?? names.get(entry.columnId), entry.levels]));
  }
  return { values, context: fitClass ? { fitClass } : {}, columnIds: [...columnIds].sort(), wholeData, problems, leftOut: dataset.rows.length - sampleRows.length };
}

/**
 * The columns a form state reads, without the metadata (for the card's dependencies when the run starts):
 * the chosen columns, the slots or the columns named in a written formula, and the columns of a chosen
 * model's card. An empty list makes the card depend on the whole data (analysis-dependencies.js).
 */
export function stateColumnIds(state, overload, dataset, records = []) {
  const ids = new Set();
  for (const value of Object.values(state?.values ?? {})) {
    [value?.column, value?.columns].flat().filter(Boolean).forEach((id) => ids.add(id));
    for (const card of [value?.card, value?.cards].flat().filter(Boolean)) {
      (records.find((record) => record.id === card)?.dependencies?.columnIds ?? []).forEach((id) => ids.add(id));
    }
  }
  if (overload?.formula) {
    if (typeof state.formula === 'string') formulaColumnIds(state.formula, formulaNames(dataset.variables)).forEach((id) => ids.add(id));
    else Object.values(state.slots ?? {}).flat().filter(Boolean).forEach((id) => ids.add(id));
  }
  return [...ids].filter((id) => dataset.variables.some((variable) => variable.id === id)).sort();
}
