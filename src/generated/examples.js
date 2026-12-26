// Examples of the generated analyses ("Load example", docs/presets/PRESETS_BRIEF.md): each shown overload of a
// binding may have an `example` with its data and the columns and values of the form, by column name. This file
// turns them into the presets of the analysis menu and, once the data are loaded, into the form state.
import { bindingFor, bindingText } from './catalog.js';
import { createFormState, modelSpec, overloadKey } from './form-state.js';

/** The error of an example whose column is not in its data (the same as the other presets'). */
export function missingExampleColumn(name) {
  return Object.assign(new Error('Missing column: ' + name), { code: 'missing-column', column: name });
}

/** Column names an example refers to, in order, without repeats (for the menu label and the checks). */
export function exampleColumns(example) {
  const names = [];
  const add = (value) => [value].flat().forEach((name) => { if (typeof name === 'string') names.push(name); });
  Object.values(example.slots ?? {}).forEach(add);
  Object.values(example.columns ?? {}).forEach(add);
  return [...new Set(names)];
}

/**
 * The presets of a generated section: one per overload entry with an example, and those of its `moreExamples` (a list; each
 * with a `label`, the question it asks: a model with an interaction beside the plain one, say). Each has the shape of the other
 * presets (section, data, columns: the column overrides) plus `generated` (the binding, the overload entry and
 * the example). An example without data keeps the current data (functions of typed values only).
 */
export function generatedPresets(section) {
  const binding = bindingFor(section);
  if (!binding) return [];
  return binding.overloads.filter((overload) => overload.example).flatMap((overload) => [overload.example, ...(overload.moreExamples ?? [])].map((example, index) => ({
    id: `${binding.fn}:${overloadKey(overload)}${index ? `:${index + 1}` : ''}`,
    section,
    data: example.data ?? null,
    columns: example.columnRoles ? Object.fromEntries(Object.entries(example.columnRoles).map(([name, role]) => [name, { role }])) : undefined,
    generated: { binding, overload, example },
  })));
}

/** The function an entry of an example's `models` names: written as its name, or as { fn, ... } with changes to that function's own example. */
export const modelFunction = (model) => (typeof model === 'string' ? model : model.fn);

/**
 * The example that makes a fitted model for another example: the function's own, or with the formula `modelFormulas` gives (an interaction, say).
 * `{ fn, overload, slots, columns, values, ... }` changes it for this one use (two models to compare): `overload` is the key of the form,
 * the rest takes the place of what the function's own example has.
 */
export function modelPreset(example, path, wanted) {
  const { fn, overload, ...changes } = typeof wanted === 'string' ? { fn: wanted } : wanted;
  const model = generatedPresets('rs:' + fn).find((preset) => !overload || overloadKey(preset.generated.overload) === overload);
  if (!model) return undefined;
  const formula = changes.formula ?? example.modelFormulas?.[path];
  return { ...model, generated: { ...model.generated, example: { ...model.generated.example, ...changes, ...(formula ? { formula } : {}) } } };
}

/** The menu label of a generated example: its own label, or the overload's, then the columns it uses. */
export function generatedPresetLabel(preset, locale, dataName) {
  const { overload, example } = preset.generated;
  const own = bindingText(example.label, locale) || bindingText(overload.label, locale);
  const columns = exampleColumns(example);
  const shown = columns.slice(0, 3).join(', ') + (columns.length > 3 ? ', …' : '');
  const label = [own, dataName && shown ? `${dataName} — ${shown}` : dataName].filter(Boolean).join(': ');
  return label || exampleValuesLabel(example) || bindingText(preset.generated.binding.title, locale);
}

/** "x = [-4, -2, 0], location = 0" from an example's values (an example without a label or data). */
export function exampleValuesLabel(example, maxLength = 60) {
  const text = Object.entries(example.values ?? {})
    .map(([path, value]) => `${path.split('.').at(-1)} = ${JSON.stringify(value)?.replaceAll(',', ', ')}`)
    .join(', ');
  return text.length > maxLength ? `${text.slice(0, maxLength - 1)}…` : text;
}

/**
 * The form state of an example for loaded data: the overload's defaults, then the example's slots, columns
 * (names → IDs), typed values, levels (by column) and fitted models (`modelCards`: control path → card ID, or a
 * list of card IDs for a control that takes several models).
 * Throws missingExampleColumn for a column that is not in the data.
 */
export function exampleFormState({ definition, overload, example, variables, modelCards = {} }) {
  const idOf = (name) => {
    const variable = variables.find((item) => item.name === name);
    if (!variable) throw missingExampleColumn(name);
    return variable.id;
  };
  const state = createFormState(definition, overload);
  if (example.formula) state.formula = example.formula;
  for (const [slot, names] of Object.entries(example.formula ? {} : example.slots ?? {})) {
    state.slots[slot] = Array.isArray(names) ? names.map(idOf) : idOf(names);
  }
  for (const [path, names] of Object.entries(example.columns ?? {})) {
    const kind = overload.columns?.[path];
    if (['names', 'matrix', 'frame'].includes(kind)) state.values[path] = { columns: [names].flat().map(idOf) };
    else if (['values', 'name', 'position'].includes(kind)) state.values[path] = { column: idOf([names].flat()[0]) };
  }
  for (const [path, value] of Object.entries(example.values ?? {})) state.values[path] = value;
  for (const [name, levels] of Object.entries(example.formula ? {} : example.levels ?? {})) state.levels[idOf(name)] = levels;
  for (const [path, cards] of Object.entries(modelCards)) {
    const list = [cards].flat();
    state.values[path] = modelSpec(overload, path)?.multiple ? { cards: list } : { card: list[0] };
  }
  return state;
}
