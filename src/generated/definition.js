// The definition of a generated form: rstats-ui's own, made more exact where rstats-ui 0.3.0 gives several settings as one text
// ("options"). What the text holds is read from the type definitions of rStats.js (typed-choices.js); the words come from a
// function of the same area that describes the same setting on its own.
import { getVisibleUiControls, resolveUiDefinition } from '@numero-uno-jpn/rstats-ui';
import { optionText } from '../i18n/options/index.js';
import { TYPED_LISTS, TYPED_PARTS } from './typed-choices.js';

const WIDGETS = { boolean: 'checkbox', number: 'number-input', names: 'array-input', words: 'select' };

/** One member of such a text as a control. Without words for it, it is not shown (it can still be in a saved form). */
function partControl(manifest, group, { name, kind, words, from }, translator) {
  const donor = from && resolveUiDefinition(manifest, from[0], from[1], translator).controls.find((control) => control.path === 'options.' + name);
  // Filled from the columns (form-state.js levelEntries), not shown as a field of its own.
  if (kind === 'levels') return [{ path: `${group}.${name}`, widget: 'record-input', label: name, required: false }];
  const own = optionText(translator?.locale === 'zh-Hans' ? 'zh' : translator?.locale ?? 'en');
  const label = donor?.label ?? own(`gen.label.${name}`);
  if (!label) return [];
  return [{
    path: `${group}.${name}`, widget: WIDGETS[kind], label, help: donor?.help ?? own(`gen.help.${name}`), required: false,
    ...(donor?.acceptedScales ? { acceptedScales: donor.acceptedScales } : {}),
    // The default of another function is not that of this one. A switch has to show one: these mean the same everywhere.
    ...(kind === 'boolean' && donor?.defaultValue !== undefined ? { defaultValue: donor.defaultValue } : {}),
    ...(kind === 'words' ? { acceptedValues: words, choices: words.map((value) => donor?.choices?.find((choice) => choice.value === value) ?? { value }) } : {}),
  }];
}

export function formDefinition(manifest, fn, overloadId, translator) {
  const definition = resolveUiDefinition(manifest, fn, overloadId, translator);
  let initialValues = definition.initialValues;
  const controls = definition.controls.flatMap((control) => {
    if (TYPED_LISTS.has(`${fn}.${control.path}`)) return [{ ...control, listOfNumbers: true }];
    const parts = (TYPED_PARTS[`${fn}/${overloadId}.${control.path}`] ?? []).flatMap((part) => partControl(manifest, control.path, part, translator));
    if (!parts.length) return [control];
    const switches = Object.fromEntries(parts.filter((part) => part.defaultValue !== undefined).map((part) => [part.path.slice(control.path.length + 1), part.defaultValue]));
    initialValues = { ...initialValues, [control.path]: switches };
    return [{ ...control, widget: 'group', defaultValue: undefined }, ...parts];
  });
  // What an optional part needs once it is given (options.kernel.m) is not needed by the form as a whole.
  const optional = new Set(definition.controls.filter((control) => control.widget === 'group' && !control.required && control.path.includes('.')).map((control) => control.path));
  return { ...definition, initialValues, controls: controls.map((control) => (control.required && optional.has(control.path.split('.').slice(0, -1).join('.')) ? { ...control, neededInPart: true } : control)) };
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
    const whole = values[path];
    if (!whole || typeof whole !== 'object' || Array.isArray(whole)) continue;
    const known = Object.keys(whole).filter((name) => definition.controls.some((control) => control.path === `${path}.${name}`));
    for (const name of known) values[`${path}.${name}`] ??= whole[name];
    const rest = Object.fromEntries(Object.entries(whole).filter(([name]) => !known.includes(name)));
    if (Object.keys(rest).length) values[path] = rest; else delete values[path];
  }
  return { ...state, values, ...(overload.was?.includes(state.overloadId) ? { overloadId: overload.id } : {}) };
}
