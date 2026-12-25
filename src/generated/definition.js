// The definition of a generated form: rstats-ui's own, with what a form of Studio has to know besides.
import { getVisibleUiControls, resolveUiDefinition } from '@numero-uno-jpn/rstats-ui';
import { fieldNameOf } from '../i18n/options/field-names.js';

export function formDefinition(manifest, fn, overloadId, translator) {
  const definition = resolveUiDefinition(manifest, fn, overloadId, translator);
  // What an optional part needs once it is given (options.kernel.m) is not needed by the form as a whole.
  const optional = new Set(definition.controls.filter((control) => control.widget === 'group' && !control.required && control.path.includes('.')).map((control) => control.path));
  const named = (control) => ({ ...control, label: fieldNameOf(fn, control.path, translator?.locale) ?? control.label });
  return { ...definition, controls: definition.controls.map((control) => (control.required && optional.has(control.path.split('.').slice(0, -1).join('.')) ? { ...named(control), neededInPart: true } : named(control))) };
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
export function withParts(state, definition, overload = {}, variables = []) {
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
  return { ...state, values, ...(overload.was?.includes(state.overloadId) ? { overloadId: overload.id } : {}) };
}
