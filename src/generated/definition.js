// The definition of a generated form: rstats-ui's own, with what a form of Studio has to know besides.
import { getVisibleUiControls, resolveUiDefinition } from '@numero-uno-jpn/rstats-ui';
import { fieldNameOf } from '../i18n/options/field-names.js';
import { LEFT_OUT_FIELDS } from './left-out-fields.js';
import { isNumeric, NO_SINGLE_DEFAULT, savedForm } from './saved-forms.js';

/** Without the settings of LEFT_OUT_FIELDS: neither shown nor given to the function. */
function withoutFields(definition, paths) {
  if (!paths) return definition;
  const initialValues = structuredClone(definition.initialValues ?? {});
  for (const path of paths) {
    const names = path.split('.');
    delete names.slice(0, -1).reduce((part, name) => part?.[name], initialValues)?.[names.at(-1)];
  }
  return { ...definition, initialValues, controls: definition.controls.filter(({ path }) => !paths.includes(path)) };
}
function withoutDefaults(definition, paths) {
  const initialValues = structuredClone(definition.initialValues ?? {});
  const controls = definition.controls.map((control) => {
    if (!paths.includes(control.path) || control.defaultValue === undefined) return control;
    const { defaultValue, ...rest } = control;
    const names = control.path.split('.');
    delete names.slice(0, -1).reduce((part, name) => part?.[name], initialValues)?.[names.at(-1)];
    // On and off leave no place for "as the function decides".
    return rest.widget === 'checkbox' ? { ...rest, widget: 'select', choices: [{ value: true }, { value: false }] } : rest;
  });
  return { ...definition, controls, initialValues, chosenOnly: true };
}
// Choices that are numbers (the definition of a quantile, 1 to 9) are given as words, which the function does not take.
const withNumbers = (control) => (typeof control.defaultValue === 'number' && control.options?.length && control.options.every(isNumeric)
  ? { ...control, options: control.options.map(Number) } : control);

// Fields that start with a choice although the function has no single default for it: with a scope `step` goes both ways, and
// without one backward. Studio always starts with both, and gives it (ALWAYS_GIVEN in dotted-names.js).
const STARTS = { step: { 'options.direction': 'both' }, stepAIC: { 'options.direction': 'both' } };
function withStarts(definition, starts) {
  const initialValues = structuredClone(definition.initialValues ?? {});
  for (const [path, value] of Object.entries(starts)) {
    const names = path.split('.');
    names.slice(0, -1).reduce((part, name) => (part[name] ??= {}), initialValues)[names.at(-1)] = value;
  }
  return { ...definition, initialValues, controls: definition.controls.map((control) => (control.path in starts ? { ...control, defaultValue: starts[control.path] } : control)) };
}

export function formDefinition(manifest, fn, overloadId, translator) {
  const resolved = withoutFields(resolveUiDefinition(manifest, fn, overloadId, translator), LEFT_OUT_FIELDS[fn]);
  const started = STARTS[fn] ? withStarts(resolved, STARTS[fn]) : resolved;
  const numbered = { ...started, controls: started.controls.map(withNumbers) };
  const definition = NO_SINGLE_DEFAULT[fn] ? withoutDefaults(numbered, Object.keys(NO_SINGLE_DEFAULT[fn])) : numbered;
  // What an optional part needs once it is given (options.kernel.m) is not needed by the form as a whole.
  const optional = new Set(definition.controls.filter((control) => control.widget === 'group' && !control.required && control.path.includes('.')).map((control) => control.path));
  const named = (control) => ({ ...control, label: fieldNameOf(fn, control.path, translator?.locale) ?? control.label });
  return { ...definition, fn, controls: definition.controls.map((control) => (control.required && optional.has(control.path.split('.').slice(0, -1).join('.')) ? { ...named(control), neededInPart: true } : named(control))) };
}

/**
 * The controls that apply now. rstats-ui shows one whose condition cannot be decided yet; what depends on a choice still to be
 * made (the columns an effect measure needs) comes once it is made.
 */
export function controlsInSight(definition, values, context = {}) {
  const open = definition.controls.filter((control) => control.required && control.widget === 'select' && values[control.path] === undefined).map((control) => control.path);
  const waits = (condition) => (condition.match(/[A-Za-z_][\w.]*/g) ?? []).some((word) => open.includes(word));
  return getVisibleUiControls(definition, values, context).filter((control) => !control.visibleWhen || !waits(control.visibleWhen));
}

/** A form saved by an earlier version, so that this one shows it: settings that were one text at their own paths, columns that were numbers. */
export function withParts(before, definition, overload = {}, variables = []) {
  const state = savedForm(definition.fn, before);
  const values = { ...state.values };
  for (const path of Object.keys(overload.columns ?? {}).filter((item) => overload.columns[item] === 'name' && typeof values[item] === 'string')) {
    // A name no column has stays as it is, and is given as it was.
    const column = variables.find((variable) => variable.name === values[path])?.id;
    if (column) values[path] = { column };
  }
  for (const path of Object.keys(overload.columns ?? {}).filter((item) => overload.columns[item] === 'position' && typeof values[item] === 'number')) {
    const column = values[overload.positionIn]?.columns?.[values[path]];
    values[path] = column && { column };
  }
  for (const { path } of definition.controls.filter((control) => control.widget === 'group')) {
    // The method of pAdjust was the whole setting.
    const whole = typeof values[path] === 'string' && definition.controls.some((control) => control.path === `${path}.method`) ? { method: values[path] } : values[path];
    if (!whole || typeof whole !== 'object' || Array.isArray(whole)) continue;
    const known = Object.keys(whole).filter((name) => definition.controls.some((control) => control.path === `${path}.${name}`));
    for (const name of known) values[`${path}.${name}`] ??= whole[name];
    const rest = Object.fromEntries(Object.entries(whole).filter(([name]) => !known.includes(name)));
    if (Object.keys(rest).length) values[path] = rest; else delete values[path];
  }
  for (const { path, options } of definition.controls) if (options?.every((item) => typeof item === 'number') && isNumeric(values[path])) values[path] = Number(values[path]);
  return { ...state, values, ...(overload.was?.includes(state.overloadId) ? { overloadId: overload.id } : {}) };
}
