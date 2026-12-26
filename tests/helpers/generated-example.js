// Runs the examples of the generated analyses under Node, as "Load example" and a run would (the metadata from disk).
import { readFileSync } from 'node:fs';
import { invokeUiFunction } from '@numero-uno-jpn/rstats-ui';
import { formDefinition } from '../../src/generated/definition.js';
import { withDottedNames } from '../../src/generated/dotted-names.js';
import { exampleFormState, modelFunction, modelPreset } from '../../src/generated/examples.js';
import { resolveCall } from '../../src/generated/form-state.js';
import { entryPointOf, functionMetadata, gridIntervals, notebookModels } from '../../src/generated/run.js';
import { slopesFor } from '../../src/generated/slopes.js';
import { builtinDatasets } from '../../src/data/analysis-presets.js';
import { presetDatasetToData, presetDatasets } from '../../src/data/preset-datasets/index.js';
import { sampleDataset } from './sample-data.js';

const metadataDir = new URL('../../node_modules/@numero-uno-jpn/rstats-ui/metadata/', import.meta.url);
const manifests = {};
export const manifest = (area) => (manifests[area] ??= JSON.parse(readFileSync(new URL(area + '.json', metadataDir), 'utf8')));
const apis = {};
const api = async (entry) => (apis[entry] ??= await import('@numero-uno-jpn/rstats/' + entry));
const datasets = new Map();

export async function exampleData(data) {
  if (!data) return { id: 'none', variables: [], rows: [] };
  const key = JSON.stringify(data);
  if (!datasets.has(key)) {
    if (data.sample) datasets.set(key, await sampleDataset(data.sample));
    else if (data.builtin) datasets.set(key, builtinDatasets[data.builtin]());
    else if (data.dataset) datasets.set(key, presetDatasetToData(presetDatasets[data.dataset]));
    else throw new Error('Unknown data: ' + key);
  }
  return datasets.get(key);
}

// Run one example on `dataset`: its fitted models first (as Notebook cards), then the call.
export async function runExample({ binding, overload, example }, dataset, depth = 0, made = {}) {
  const records = [];
  const modelCards = {};
  for (const [path, names] of Object.entries(example.models ?? {})) {
    if (depth > 3) throw new Error('fitted models refer to each other');
    modelCards[path] = [];
    for (const wanted of [names].flat()) {
      const fn = modelFunction(wanted);
      const model = modelPreset(example, path, wanted);
      if (!model) throw new Error(`models.${path}: ${fn} has no example`);
      const value = await runExample(model.generated, dataset, depth + 1, { note: made.note });
      const id = `card-${path}-${modelCards[path].length}-${fn}`;
      records.push({ id, section: 'rs:' + fn, result: { values: value }, dependencies: { columnIds: [] } });
      modelCards[path].push(id);
    }
  }
  const data = manifest(binding.area);
  const definition = formDefinition(data, binding.fn, overload.id);
  const overloadMetadata = functionMetadata(data, binding.fn).overloads.find((item) => item.id === overload.id);
  const state = exampleFormState({ definition, overload, example, variables: dataset.variables, modelCards });
  made.state = state;
  const resolved = resolveCall({ definition, overloadMetadata, overload, state, dataset, models: notebookModels(records) });
  if (resolved.problems.length) throw new Error(JSON.stringify(resolved.problems));
  const fn = (await api(entryPointOf(functionMetadata(data, binding.fn))))[binding.fn];
  let given;
  const outcome = invokeUiFunction((...args) => { given = withDottedNames(binding.fn, args); return fn(...given); }, definition, resolved.values, resolved.context);
  if (!outcome.ok) throw new Error(JSON.stringify(outcome.errors.map((item) => item.message)));
  made.given = given;
  made.note?.({ binding, example }, given, outcome.value, records.map(({ result }) => result.values));
  made.intervals = await gridIntervals(outcome.value);
  made.slopes = await slopesFor(binding.fn, given, outcome.value, api);
  return outcome.value;
}
