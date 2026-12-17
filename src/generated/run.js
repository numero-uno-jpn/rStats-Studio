// Run a generated analysis (section `rs:<function name>`): the form state kept in the options under
// `generatedForms[section]` becomes the values of an rstats-ui call, checked by rstats-ui and passed to
// the rStats.js function. The result is shown with rStats.js format() (the registry's default).
import { formatUiInputError, invokeUiFunction, resolveUiDefinition } from '@numero-uno-jpn/rstats-ui';
import { loadRStatsArea } from '../services/rstats-areas.js';
import { generatedMessages } from '../i18n/app-copy.js';
import { bindingFor, bindingText } from './catalog.js';
import { overloadBinding, resolveCall } from './form-state.js';
// ui-metadata.js uses Vite's import.meta.glob, so it is loaded only when a call is prepared (not under Node).

/** The metadata of a function in a manifest (rstats-ui `functions[]`). */
export function functionMetadata(manifest, name) {
  return manifest.functions.find((item) => item.name === name) ?? null;
}

/** The rStats.js entry point of a function: its subpath other than the root ("./tests" → "tests"). */
export function entryPointOf(metadata) {
  return metadata.subpaths.find((path) => path !== '.')?.slice(2) ?? metadata.areas.find((area) => area !== 'root');
}

/** The fitted models the Notebook offers to a model-result-picker: cards of bindings marked `fits`. */
export function notebookModels(records, locale = 'en') {
  return (records || []).flatMap((record) => {
    const binding = bindingFor(record.section);
    if (!binding?.fits || !record.result?.values) return [];
    return [{
      id: record.id,
      label: `${record.title || bindingText(binding.title, locale)} · ${binding.fn}`,
      fitClass: binding.fn,
      value: record.result.values,
      columnIds: record.dependencies?.columnIds ?? [],
    }];
  });
}

/** The form state, its definition and the call values of a generated section (shared by run and the dependencies). */
export async function prepareCall({ section, options, dataset, records, locale }) {
  const binding = bindingFor(section);
  const copy = generatedMessages[locale] || generatedMessages.en;
  const state = options?.generatedForms?.[section];
  if (!binding) throw new Error(copy.unknownFunction);
  if (!state) throw new Error(copy.notConfigured);
  const { loadUiManifest, loadUiTranslator } = await import('./ui-metadata.js');
  const manifest = await loadUiManifest(binding.area);
  const translator = await loadUiTranslator(locale, binding.area);
  const metadata = functionMetadata(manifest, binding.fn);
  const overload = overloadBinding(binding, state.overloadId);
  const definition = resolveUiDefinition(manifest, binding.fn, overload.id, translator);
  const overloadMetadata = metadata.overloads.find((item) => item.id === overload.id);
  const call = resolveCall({ definition, overloadMetadata, overload, state, dataset, models: notebookModels(records, locale) });
  return { binding, metadata, definition, translator, call, copy };
}

export async function run({ executionDataset, executionOptions, executionSection, executionLocale, notebookRecords }) {
  const { binding, metadata, definition, translator, call, copy } = await prepareCall({
    section: executionSection, options: executionOptions, dataset: executionDataset, records: notebookRecords, locale: executionLocale,
  });
  if (call.problems.length) {
    throw new Error(call.problems.map((problem) => copy[problem.code].replace('{path}', definition.controls.find((control) => control.path === problem.path)?.label ?? problem.path)).join('\n'));
  }
  const api = await loadRStatsArea(entryPointOf(metadata));
  const outcome = invokeUiFunction(api[binding.fn], definition, call.values, call.context);
  if (!outcome.ok) throw new Error(outcome.errors.map((error) => formatUiInputError(error, translator)).join('\n'));
  return { kind: 'generated', fn: binding.fn, overloadId: definition.overloadId, values: outcome.value };
}
