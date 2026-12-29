// The state of a generated form (docs/rstats-ui/PLAN.ja.md §A4) and its conversion into the values of an
// rstats-ui call. The state is what a Notebook card and a project file keep, so it holds references, not
// data: a column is its variable ID, a data frame is "the current data", a fitted model is a card ID. Just
// before the call, resolveCall turns them into the column values, the data frame and the fit.
import { hasCategoryOrder } from '../services/data-definitions.js';
import { changeTyped, namesColumns } from '../services/formula-columns.js';
import { formulaName } from '../services/formula-words.js';
import { sharedFrame } from './shared-data.js';
import { defaultBinaryLevels, distinctLevelValues, getVisibleUiControls, inferColumnScales } from '@numero-uno-jpn/rstats-ui';

export const CURRENT_DATA = 'current';

const isMissing = (value) => value === null || value === undefined || value === ''
  || (typeof value === 'number' && Number.isNaN(value));

/** Variable ID → the name of the column in the data frame passed to rStats.js (formula-words.js). */
export const formulaNames = (variables) => new Map(variables.map(({ id, name }) => [id, formulaName(name)]));

/**
 * The key of an overload entry of a binding: its `key`, or the overload ID. An entry with a `key` shows the same
 * rStats.js overload in another way (a union argument as a column of values in one entry, as a table of counts in
 * another).
 */
export const overloadKey = (overload) => overload.key ?? overload.id;

/** The overload entry of a binding by its key (the first one when the key is unknown). */
export function overloadBinding(binding, key) {
  // `was`: forms taken away because this one asks the same; what was saved with them is read with this one.
  return binding.overloads.find((item) => overloadKey(item) === key) ?? binding.overloads.find((item) => item.was?.includes(key)) ?? binding.overloads[0];
}

/**
 * How a control is filled: 'values' (a column's values), 'matrix' (several columns as rows of values), 'name' / 'names'
 * (column names), 'position' (which of the columns chosen in `positionIn`, counted from 0), 'frame' (several columns by name), 'data', 'model', 'levels', 'formula' or 'form'.
 */
export function controlKind(control, overload) {
  if (overload.formula?.path === control.path) return 'formula';
  if (overload.columns?.[control.path]) return overload.columns[control.path];
  if (overload.models?.[control.path]) return 'model';
  if (control.widget === 'data-frame-picker' || control.widget === 'data-frame-input') return 'data';
  if (control.path === 'options.levels' && overload.levels !== false) return 'levels';
  return 'form';
}

/** A typed list of numbers may come from a column of numbers instead: its value is then { column }. */
export const takesColumn = (control) => control.widget === 'numeric-vector-input' || (control.widget === 'union-input' && control.required && Boolean(control.valueKind));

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
  // chosenOnly: no value is held that only looks like the default (withParts in definition.js).
  return { overloadId: overloadKey(overload), values, slots: {}, formula: overload.formula && !overload.formula.template ? '' : null, levels: {}, ...(definition.wrongDefaults ? { chosenOnly: true } : {}) };
}

const isBlank = (value) => value === undefined || value === null || value === '';
/**
 * Of a calculation that finds the one value left out (`solves`: a sample size, the power or an effect), the paths of that value:
 * the one the user chose (`solve` in the state), or the first that is empty.
 */
export function solvedPaths(overload, state) {
  const groups = overload?.solves ?? [];
  return groups.find((paths) => paths[0] === state?.solve) ?? groups.find((paths) => paths.every((path) => isBlank(state?.values?.[path]))) ?? [];
}

/** The formula of a template such as "Surv({time}, {event}) ~ {covariates}"; '' while a slot is empty. */
export function formulaFromSlots(template, slots, names, terms = new Map()) {
  let complete = true;
  const text = template.replace(/\{(\w+)\}/g, (_, slot) => {
    const ids = [slots?.[slot]].flat().filter(Boolean);
    if (!ids.length || ids.some((id) => !names.has(id))) complete = false;
    return ids.map((id) => terms.get(slot)?.get(id) ?? names.get(id)).join(' + ');
  });
  return complete ? text : '';
}

const isNumber = (variable) => ['number', 'integer'].includes(variable.type);
const isCoded = (variable) => isNumber(variable) && ['nominal', 'ordinal'].includes(variable.role);
const isComplete = (row, variables) => variables.every((variable) => !isMissing(row[variable.name]));

// Categories without an order of their own: numbers by size, words by the alphabet ("5 mg" before "10 mg"), never by the order of the rows.
const inOrder = (values) => (values.every((value) => typeof value === 'number') ? [...values].sort((a, b) => a - b)
  : [...values].sort((a, b) => String(a).localeCompare(String(b), 'en', { numeric: true })));
const orderedValues = (variable, observed) => {
  const defined = (variable.levels ?? []).filter((level) => observed.some((value) => String(value) === String(level)));
  return [...defined, ...inOrder(observed.filter((value) => !defined.some((level) => String(level) === String(value))))];
};

/**
 * Slot → variable ID → the term of a predictor, for functions without a `levels` option (`factorTerms` in the binding): coded
 * numbers and categories with an order of their own are written as factor(...), which would otherwise be a slope or lose the order.
 */
export function slotTerms(state, overload, dataset, names) {
  if (!overload.factorTerms) return new Map();
  return new Map(Object.entries(overload.formula.slots).filter(([, slot]) => slot.role === 'predictor').map(([slot]) => [slot, new Map([state.slots?.[slot]].flat().filter(Boolean).flatMap((id) => {
    const variable = dataset.variables.find((item) => item.id === id);
    if (!variable || !(isCoded(variable) || (!isNumber(variable) && variable.levels?.length))) return [];
    const observed = distinctLevelValues(dataset.rows.map((row) => row[variable.name]).filter((value) => !isMissing(value)));
    const levels = variable.levels?.length ? `, levels = c(${orderedValues(variable, observed).map((level) => (isNumber(variable) ? Number(level) : JSON.stringify(String(level)))).join(', ')})` : '';
    return [[id, `factor(${names.get(id)}${levels})`]];
  }))]));
}

/** The formula the call uses: the one the user wrote, or the one the slots build. */
export function stateFormula(state, overload, names, dataset) {
  if (!overload.formula) return '';
  if (typeof state.formula === 'string') return state.formula;
  if (!overload.formula.template) return '';
  return formulaFromSlots(overload.formula.template, state.slots, names, dataset ? slotTerms(state, overload, dataset, names) : undefined);
}

/** The variable IDs whose names appear in a formula as whole names. */
export function formulaColumnIds(formula, names) {
  const escape = (name) => name.replace(/[.]/g, '\\.');
  // Category names in quotes are no column names.
  const code = formula.replace(/"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'/g, '""');
  return [...names].filter(([, name]) => new RegExp(`(?<![\\p{L}\\p{N}._])${escape(name)}(?![\\p{L}\\p{N}._])`, 'u').test(code)).map(([id]) => id);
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

/**
 * The variables a field for one column offers. A field that takes numbers alone offers no words, which rstats-ui would refuse
 * when the analysis runs, whether or not the metadata name its scales.
 */
export function fieldVariables(dataset, control, { scales = variableScales(dataset), accepted = control.acceptedScales } = {}) {
  const numbersOnly = control.widget === 'numeric-vector-input' && control.valueKind === 'numbers';
  return compatibleVariables(dataset, scales, accepted).filter((variable) => !numbersOnly || ['number', 'integer'].includes(variable.type));
}

/** The columns that stand alone in a formula: { response, predictor }. Not those inside a function or after "|" (random parts). */
function writtenColumns(formula, names) {
  const at = formula.indexOf('~');
  const alone = (text) => { let now = text; for (let was = ''; was !== now;) { was = now; now = now.replace(/[\p{L}\p{N}._]+\s*\([^()]*\)|\([^()]*\|[^()]*\)/gu, ' ').replace(/\(([^()|]*)\)/g, ' $1 '); } return formulaColumnIds(now, names); };
  return { response: alone(formula.slice(0, at)), predictor: alone(formula.slice(at + 1)) };
}
// The level lists of the overload's `levels` option: each key with the column it is about.
function levelKeys(overloadMetadata, overload, state, names) {
  const option = overloadMetadata?.contractArguments?.find((item) => item.id === 'options')?.options?.find((item) => item.id === 'levels');
  const keys = [];
  // In a formula written by hand the columns are those it names, not those that were chosen before it was changed.
  const byHand = overload.formula && typeof state.formula === 'string' && state.formula.includes('~') ? writtenColumns(state.formula, names) : null;
  // One plain list (jonckheereTest, multiclassRoc) instead of a list per column.
  if (option?.type === 'level-list') {
    const columnId = state.values?.[option.typeParameters?.valuesFrom]?.column;
    return columnId ? [{ key: null, plain: true, columnId, meaning: option.typeParameters?.meaning }] : [];
  }
  for (const key of option?.keys ?? []) {
    const meaning = key.typeParameters?.meaning;
    const path = key.typeParameters?.valuesFrom ?? key.key;
    const source = state.values?.[path];
    // Several columns with the same answers (kappa2): one list for all of them.
    if (key.keysFrom !== 'data' && source?.columns?.length) {
      if (overload.columns?.[path] === 'matrix' && meaning === 'ordered' && overload.key !== 'table') keys.push({ key: key.key, columnId: source.columns[0], columnIds: source.columns, meaning });
      continue;
    }
    const columnIds = key.keysFrom === 'data' && byHand && (key.role === 'response' || ['predictor', undefined].includes(key.role))
      ? byHand[key.role ?? 'predictor']
      : key.keysFrom === 'data'
      ? Object.entries(overload.formula?.slots ?? {}).filter(([, slot]) => slot.role === (key.role ?? 'predictor') || (!key.role && slot.categories)).flatMap(([name]) => [state.slots?.[name]].flat())
      : [source?.column];
    for (const columnId of columnIds.filter(Boolean)) keys.push({ key: key.key, columnId, meaning, role: key.role, ofModel: key.keysFrom === 'data' && (key.role === 'response' ? meaning !== 'ordered' : ['predictor', undefined].includes(key.role)) });
  }
  // Predictors that take level lists although the metadata does not name them (coxph).
  for (const slot of overload.levelSlots ?? []) {
    for (const columnId of byHand ? byHand.predictor : [state.slots?.[slot]].flat().filter(Boolean)) keys.push({ columnId, meaning: 'reference-first', role: 'predictor', ofModel: true });
  }
  return keys;
}

/** The two values chosen before. The event stays the event when the other value is another one now (a missing code taken out). */
function binaryLevels(stored, ordered) {
  if (stored?.length !== 2 || ordered.length !== 2) return stored;
  const event = ordered.find((value) => String(value) === String(stored[1]));
  return event === undefined ? stored : [ordered.find((value) => value !== event), event];
}

/** The level lists the form shows: one per column a `levels` key is about, with its observed values. */
export function levelEntries(overloadMetadata, overload, state, dataset) {
  if (overload.levels === false) return [];
  const entries = levelKeys(overloadMetadata, overload, state, formulaNames(dataset.allVariables ?? dataset.variables));
  const columnOf = (id) => dataset.variables.find((item) => item.id === id);
  // Only the rows of the calculation: a category found nowhere else would add an empty group.
  const inCall = overload.keepsMissing ? [] : overload.formula
    ? (typeof state.formula === 'string' ? formulaColumnIds(state.formula, formulaNames(dataset.allVariables ?? dataset.variables)) : Object.values(state.slots ?? {}).flat())
    : Object.entries(overload.columns ?? {}).filter(([path, kind]) => !path.startsWith('options.') && ['values', 'matrix'].includes(kind)).flatMap(([path]) => state.values?.[path]?.columns ?? [state.values?.[path]?.column]);
  const needed = inCall.map(columnOf).filter(Boolean);
  const rows = dataset.rows.filter((row) => isComplete(row, needed));
  const binomial = /binomial/.test(JSON.stringify(state.values?.['options.family'] ?? '').replace('negative.binomial', ''));
  // Two answers of the same people (`sameLevels`): one list for both columns, in the order of the first.
  const shared = overload.sameLevels && entries.length > 1 && entries.every((entry) => columnOf(entry.columnId)) ? entries[0] : null;
  return entries.flatMap((entry) => {
    const variable = columnOf(shared?.columnId ?? entry.columnId);
    if (!variable) return [];
    // In a model, a list of levels makes categories of a number: amounts get none.
    if (entry.ofModel && entry.meaning !== 'binary' && isNumber(variable) && !isCoded(variable) && !state.levels?.[variable.id]?.length) return [];
    // A count or an amount as the outcome stays a number, whatever its measurement level.
    const outcome = entry.role === 'response' && entry.meaning === 'reference-first';
    if (outcome && isNumber(variable) && !binomial) return [];
    const columns = (shared ? entries.map((item) => item.columnId) : entry.columnIds ?? [variable.id]).map(columnOf).filter(Boolean);
    const observed = distinctLevelValues(columns.flatMap((column) => rows.map((row) => row[column.name])).filter((value) => !isMissing(value)));
    const ordered = orderedValues(columns.find((column) => column.levels?.length) ?? variable, observed);
    // A stored order follows the data: categories no longer there go, new ones come last. An empty one means: no categories.
    const has = (list, value) => list.some((item) => String(item) === String(value));
    const stored = state.levels?.[variable.id];
    const kept = entry.meaning === 'binary' ? binaryLevels(stored, ordered) : stored?.filter((level) => has(ordered, level));
    const chosen = kept?.length && entry.meaning !== 'binary' ? [...(entry.meaning === 'ordered' ? kept : kept.slice(0, 1)), ...ordered.filter((value) => !has(entry.meaning === 'ordered' ? kept : kept.slice(0, 1), value))] : kept;
    const fallback = entry.meaning === 'binary' ? defaultBinaryLevels(ordered) : ordered;
    // The second of two outcome categories is the event a binomial model is about.
    const event = entry.meaning === 'binary' || (outcome && binomial && ordered.length === 2);
    // The whole order is that of the column (the form changes it there); one of the analysis alone is from earlier work.
    const inColumns = entry.meaning === 'ordered' && columns.every(hasCategoryOrder) ? columns.map(({ id }) => id) : null;
    const differs = Boolean(inColumns && kept?.length && chosen.some((level, index) => String(level) !== String(ordered[index])));
    return [{ ...entry, variable, inColumns, differs, candidates: ordered, levels: (stored && !stored.length ? stored : chosen?.length ? chosen : fallback) ?? null, event, ...(shared && entry !== shared ? { linked: true } : {}) }];
  });
}

// Arguments that say to whom or to what group a row belongs.
const LABELLING = /(^|\.)(id|g|groups?|arm|tr|treat[12]|subject|ySubject|clusters?|strata|blocks?|studlab|slab)$/;
const textsIn = (value) => (typeof value === 'string' ? [value] : value && typeof value === 'object' ? Object.values(value).flatMap(textsIn) : []);
/** Those texts as the calculation reads them: a column as the data call it, alone or in backquotes within a formula (`weight (kg)`). */
function withFormulaNames(path, value, variables) {
  const byText = new Map([...variables.map(({ label, name }) => [label, name]), ...variables.map(({ name }) => [name, name])]);
  return changeTyped(path, value, (item, isKey) => {
    if (!isKey && !namesColumns(path, item)) return item;
    if (byText.has(item.trim())) return formulaName(byText.get(item.trim()));
    return isKey ? item : item.replace(/`([^`]+)`/g, (quoted, text) => (byText.has(text) ? formulaName(byText.get(text)) : quoted));
  });
}
/** The columns named in the fields for formulas and names (the scale of an ordinal model, the terms to be added). */
const namedColumnIds = (values, names, variables) => Object.entries(values ?? {}).filter(([, value]) => !value?.column && !value?.columns && !value?.card && !value?.cards)
  .flatMap(([path, value]) => textsIn(withFormulaNames(path, value, variables)).filter((text) => namesColumns(path, text)).flatMap((text) => formulaColumnIds(text, names)));

/** Whether a form state reads all columns: a table that is reshaped or joined, or "." in a formula. */
export const readsWholeData = (overload, state) => Boolean(overload?.wholeData) || [state?.formula, ...Object.values(state?.values ?? {}).flatMap(textsIn).filter((text) => text.includes('~'))]
  .some((text) => typeof text === 'string' && /(?<![\p{L}\p{N}._])\.(?![\p{L}\p{N}._])/u.test(text.slice(text.indexOf('~') + 1)));

/** Whether an analysis has typed values only (a distribution, a sample size): no change of the data concerns its result. */
export const readsNoData = (overload, state) => !['formula', 'columns', 'models', 'wholeData'].some((key) => overload?.[key])
  && !Object.values(state?.values ?? {}).some((value) => value?.column || value?.columns);

/**
 * The values of the rstats-ui call for a form state, with the columns it reads. `models` lists the fitted
 * models the Notebook offers ({ id, fitClass, value }). Problems found here (a column or card no longer there)
 * are returned in `problems` as { path, code, column? } and leave the value out.
 */
export function resolveCall({ definition, overloadMetadata, overload, state, dataset, models = [] }) {
  const names = formulaNames(dataset.allVariables ?? dataset.variables);
  const variableById = new Map(dataset.variables.map((variable) => [variable.id, variable]));
  // Samples in words (groups, answers) take no missing value: a row without one is left out of all the samples of the call.
  // Only of the fields shown: what a hidden one still holds is not passed (rstats-ui) and leaves no row out.
  const card = definition.controls.filter((control) => controlKind(control, overload) === 'model').flatMap((control) => [state.values?.[control.path]?.card, ...(state.values?.[control.path]?.cards ?? [])]).filter(Boolean)[0];
  const shownClass = models.find((item) => item.id === card)?.fitClass;
  const shown = new Set(getVisibleUiControls(definition, state.values ?? {}, shownClass ? { fitClass: shownClass } : {}).map((control) => control.path));
  const sampleIds = definition.controls.filter((control) => shown.has(control.path) && ['values', 'matrix'].includes(controlKind(control, overload)))
    .flatMap((control) => [state.values?.[control.path]?.columns ?? state.values?.[control.path]?.column].flat()).filter((id) => variableById.has(id));
  // Nor do groups, people and clusters written as numbers: an empty cell would be one more of them.
  const labelling = new Set(definition.controls.filter((control) => shown.has(control.path) && LABELLING.test(control.path) && controlKind(control, overload) === 'values').map((control) => state.values?.[control.path]?.column));
  const words = [...new Set(sampleIds)].map((id) => variableById.get(id)).filter((variable) => !['number', 'integer'].includes(variable.type) || labelling.has(variable.id));
  const entries = levelEntries(overloadMetadata, overload, state, dataset).filter((entry) => entry.levels?.length);
  // Nor a row without a value in another sample whose category is found in no complete row, so that no list has it.
  const samples = [...new Set(sampleIds)].map((id) => variableById.get(id));
  const lists = entries.filter((entry) => sampleIds.includes(entry.columnId)).flatMap((entry) => (entry.columnIds ?? [entry.columnId]).map((id) => ({ variable: variableById.get(id), known: new Set(entry.levels.map(String)) })));
  const isUnlisted = (row) => lists.some(({ variable, known }) => !isMissing(row[variable.name]) && !known.has(String(row[variable.name])));
  // A function that refuses missing values gets the rows complete in all the samples of the call (`missing: 'leaveOut'`,
  // of a field of several columns or of the whole call).
  const completeOnly = overload.missing === 'leaveOut' || Object.entries(overload.columnKinds ?? {}).some(([path, spec]) => spec.missing === 'leaveOut' && shown.has(path) && state.values?.[path]?.columns?.length);
  // A fitted model has its own rows, and a column given with it has as many: none is left out here.
  const sampleRows = shownClass ? dataset.rows : dataset.rows.filter((row) => isComplete(row, completeOnly ? samples : words) && !(isUnlisted(row) && !isComplete(row, samples)));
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
  // Columns marked as not used are not in the lists: one that was chosen before is reported, not used all the same.
  const notUsed = (path, ids) => ids.map((id) => variableById.get(id)).filter((variable) => variable?.excluded)
    .forEach((variable) => problems.push({ path, code: 'columnExcluded', column: variable.name }));
  for (const control of definition.controls) {
    const kind = controlKind(control, overload);
    const stored = state.values?.[control.path];
    if (kind === 'form' && takesColumn(control) && stored?.column) {
      // A list of numbers taken from a column: down to its last value, so that a list shorter than the data has no blanks.
      const variable = variableById.get(stored.column);
      if (!shown.has(control.path)) continue;
      if (!variable) { problems.push({ path: control.path, code: 'columnMissing' }); continue; }
      notUsed(control.path, [stored.column]);
      columnIds.add(stored.column);
      const column = columnValues(stored.column, dataset.rows);
      values[control.path] = column.slice(0, column.findLastIndex((value) => !Number.isNaN(value)) + 1);
    } else if (kind === 'form') {
      if (stored !== undefined) values[control.path] = withFormulaNames(control.path, stored, dataset.allVariables ?? dataset.variables);
    } else if (['values', 'matrix', 'name', 'names', 'position', 'frame'].includes(kind)) {
      const ids = [['names', 'matrix', 'frame'].includes(kind) ? stored?.columns : stored?.column].flat().filter(Boolean);
      // What a form holds that was saved while the field was typed: the number of a column, or its name.
      if ((kind === 'position' && typeof stored === 'number') || (kind === 'name' && typeof stored === 'string' && stored)) values[control.path] = stored;
      // A field that is not shown keeps its columns for later: they are not of this call, also when they are gone.
      if (!ids.length || !shown.has(control.path)) continue;
      if (ids.some((id) => !variableById.has(id))) { problems.push({ path: control.path, code: 'columnMissing' }); continue; }
      notUsed(control.path, ids);
      ids.forEach((id) => columnIds.add(id));
      if (kind === 'frame') {
        // Not the treatment itself among the covariates.
        const elsewhere = new Set(Object.entries(state.values ?? {}).filter(([path]) => path !== control.path && shown.has(path)).map(([, value]) => value?.column));
        ids.filter((id) => elsewhere.has(id)).forEach((id) => problems.push({ path: control.path, code: 'columnTwice', column: variableById.get(id).name }));
        values[control.path] = Object.fromEntries(ids.map((id) => {
          const column = columnValues(id);
          // Codes other than 0 and 1 are categories, not amounts: given as words.
          const coded = isCoded(variableById.get(id)) && column.some((value) => !isMissing(value) && ![0, 1].includes(value));
          return [names.get(id), coded ? column.map((value) => (isMissing(value) ? null : String(value))) : column];
        }));
      } else if (kind === 'position') {
        const at = (state.values?.[overload.positionIn]?.columns ?? []).indexOf(ids[0]);
        if (at < 0) problems.push({ path: control.path, code: 'columnMissing' });
        else values[control.path] = at;
      } else if (kind === 'matrix') {
        const columns = ids.map((id) => columnValues(id));
        // rStats.js takes several time series as rows (`transpose`), everything else with the observations in rows.
        values[control.path] = overload.columnKinds?.[control.path]?.transpose ? columns : sampleRows.map((_, row) => columns.map((column) => column[row]));
      } else {
        values[control.path] = kind === 'values' ? columnValues(ids[0]) : kind === 'name' ? names.get(ids[0]) : ids.map((id) => names.get(id));
      }
    } else if (kind === 'data') {
      wholeData = !overload.formula;
      // The same rows as the columns given beside the data frame.
      values[control.path] = sharedFrame(Object.fromEntries(dataset.variables.filter((variable) => !variable.excluded).map((variable) => [names.get(variable.id), columnValues(variable.id)])));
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
      const formula = stateFormula(state, overload, names, dataset);
      notUsed(control.path, typeof state.formula === 'string' ? formulaColumnIds(state.formula, names) : Object.values(state.slots ?? {}).flat().filter(Boolean));
      if (!formula) continue;
      values[control.path] = formula;
      formulaColumnIds(formula, names).forEach((id) => columnIds.add(id));
    }
  }
  // Two values are named to the function: the rows with a third one would be left out without a word.
  for (const { variable, meaning, event, levels, candidates } of entries) {
    if (meaning === 'binary' && event && levels?.length && candidates.some((value) => !levels.some((level) => String(level) === String(value)))) {
      problems.push({ path: variable.name, code: 'binaryValues', column: variable.name, chosen: levels.join(', '), values: candidates.join(', ') });
    }
  }
  if (entries.length) {
    values['options.levels'] = entries[0].plain ? entries[0].levels : Object.fromEntries(entries.map((entry) => [entry.key ?? names.get(entry.columnId), entry.levels]));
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
  const names = formulaNames(dataset.allVariables ?? dataset.variables);
  namedColumnIds(state?.values, names, dataset.allVariables ?? dataset.variables).forEach((id) => ids.add(id));
  if (overload?.formula) {
    if (typeof state.formula === 'string') formulaColumnIds(state.formula, names).forEach((id) => ids.add(id));
    else Object.values(state.slots ?? {}).flat().filter(Boolean).forEach((id) => ids.add(id));
  }
  return [...ids].filter((id) => dataset.variables.some((variable) => variable.id === id)).sort();
}
