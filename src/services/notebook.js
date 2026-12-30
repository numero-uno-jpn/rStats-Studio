import { markRaw } from 'vue';
import { bindingFor } from '../generated/catalog.js';
import { readsRowOrder } from '../generated/row-order.js';
import { isValidAnalysisDependencies } from './analysis-dependencies.js';
import { analysisSignature } from './analysis-signature.js';
import { withGroupSection } from './group-cards.js';

const editableFields = new Set(['title', 'comment']);

/**
 * The result of a card and the data it was calculated from are replaced as a whole, never changed in place. Vue is kept out of
 * them: with many rows, watching each value took longer than the calculation.
 */
export function withPlainParts(block) {
  for (const part of [block.result, block.inputSnapshot]) if (part && typeof part === 'object') markRaw(part);
  return block;
}

export function updateNotebookBlock(blocks, id, field, value) {
  if (!editableFields.has(field)) return blocks;
  return blocks.map((block) => block.id === id ? { ...block, [field]: value } : block);
}

export function duplicateNotebookBlock(blocks, id, {
  idFactory = () => crypto.randomUUID(),
  createdAt = new Date().toISOString(),
  copySuffix = 'copy',
} = {}) {
  const index = blocks.findIndex((block) => block.id === id);
  if (index < 0) return { blocks, block: null };
  const source = settledBlock(blocks[index]);
  const copy = {
    ...source,
    id: idFactory(),
    title: (source.title || source.label || 'Analysis') + ' — ' + copySuffix,
    comment: source.comment || '',
    createdAt,
    options: source.options ? cloneOptionValue(source.options) : {},
  };
  const next = [...blocks];
  next.splice(index + 1, 0, copy);
  return { blocks: next, block: copy };
}

export function removeNotebookBlock(blocks, id) {
  return blocks.filter((block) => block.id !== id);
}

/** A card as it was before a run that no longer goes on (it was deleted or copied while computing). */
export function settledBlock(block) {
  return block?.status === 'running' ? { ...block, status: block.statusBeforeRun || 'stale', statusBeforeRun: null, errorMessage: null } : block;
}

// Settings are plain data. Copied by hand: structuredClone refuses Vue's proxies, which a list edited in a form can hold.
export function cloneOptionValue(value) {
  if (Array.isArray(value)) return value.map(cloneOptionValue);
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, cloneOptionValue(item)]));
  return value;
}

export function snapshotAnalysisOptions(refs, unwrap = (value) => value) {
  return Object.fromEntries(Object.entries(refs).map(([key, control]) => [
    key,
    cloneOptionValue(unwrap(control.value)),
  ]));
}

const ADDED_LATER = { nonparametricTwoGroupTest: 'wilcoxon' };
export function restoreAnalysisOptions(refs, options) {
  if (!options || typeof options !== 'object' || Array.isArray(options)) return 0;
  // Settings saved before a control existed mean its default, not what the form happens to show now.
  if (Object.hasOwn(options, 'frequencyVariable')) options = { frequencyTestLevel: '', ...options };
  if (Object.hasOwn(options, 'nonparametricAlternative')) options = { ...ADDED_LATER, ...options };
  if (Object.hasOwn(options, 'contingencyRowVariable')) options = { contingencySource: 'data', ...options };
  // The event was always 1 before it could be chosen.
  if (Object.hasOwn(options, 'coxStatusVariable')) options = { coxEventValue: '1', coxSubgroupExposureVariable: '', coxSubgroupVariables: [], ...options };
  if (Object.hasOwn(options, 'survivalStatusVariable')) options = { survivalEventValue: '1', ...options };
  // The table typed by hand stays when a card that did not use it is opened.
  if (options.contingencySource !== 'direct') { const { directTable: _unused, ...others } = options; options = others; }
  let restored = 0;
  for (const [key, value] of Object.entries(options)) {
    if (!Object.hasOwn(refs, key)) continue;
    const control = refs[key];
    if (!control || typeof control !== 'object' || !('value' in control)) continue;
    control.value = cloneOptionValue(value);
    restored += 1;
  }
  return restored;
}

export function replaceNotebookBlock(blocks, id, patch) {
  const allowed = ['dataDefinitions', 'options', 'result', 'revision', 'inputRevision', 'resultRevision', 'updatedAt', 'engineName', 'engineVersion', 'studioVersion', 'locale', 'datasetId', 'dependencies', 'inputSnapshot', 'formulaColumns', 'signature', 'errorSignature', 'recalculated', 'datasetVersion', 'comparisonOf', 'comparison', 'status', 'statusBeforeRun', 'fixed', 'fixedAtRevision', 'staleRevision', 'errorMessage', 'errorDetail', 'figure'];
  if (!patch || typeof patch !== 'object') return blocks;
  const changes = Object.fromEntries(allowed.filter((key) => Object.hasOwn(patch, key)).map((key) => [key, patch[key]]));
  if (!Object.keys(changes).length) return blocks;
  return blocks.map((block) => block.id === id ? { ...block, ...changes } : block);
}

export function isNotebookExecutionCurrent(start, current) {
  return Boolean(start && current)
    && start.executionId === current.executionId
    && start.datasetRevision === current.datasetRevision
    && start.specRevision === current.specRevision;
}


export function isNotebookBackgroundExecutionCurrent(start, current) {
  return Boolean(start && current)
    && start.executionId === current.executionId
    && start.recordId === current.recordId
    && current.status === 'running';
}

// A generated analysis that reads the rows in their order, saved before that was known: from now on it does. Its signature is
// made again from the data kept with it; without them the card is out of date.
function withRowOrder(block) {
  const binding = bindingFor(block.section);
  const { dependencies, signature } = block;
  if (!binding || !signature || !dependencies || dependencies.datasetWide || dependencies.independent || dependencies.rowOrderSensitive || !readsRowOrder(binding)) return block;
  const next = { ...dependencies, rowOrderSensitive: true };
  const data = block.inputSnapshot?.dataset;
  const known = Boolean(data) && analysisSignature(data, dependencies) === signature;
  return { ...block, dependencies: next, signature: known ? analysisSignature(data, next) : 'unknown-row-order' };
}

export function normalizeNotebookBlocksOnLoad(blocks, {
  datasetId,
  revision,
  dependencyVersion = 2,
} = {}) {
  if (!Array.isArray(blocks)) return [];
  return blocks.map(withGroupSection).map(withRowOrder).map(withPlainParts).map((block) => {
    const sameDataset = block.datasetId === datasetId;
    const interrupted = block.status === 'running';
    const currentDependencies = isValidAnalysisDependencies(block.dependencies, dependencyVersion);
    const outdatedDependencies = !block.fixed && !currentDependencies;
    if (!interrupted && !outdatedDependencies) return block;

    const canRestorePreviousLatest = interrupted
      && block.statusBeforeRun === 'latest'
      && sameDataset
      && block.revision === revision
      && (block.fixed || currentDependencies);
    if (canRestorePreviousLatest) {
      return { ...block, status: 'latest', statusBeforeRun: null, errorMessage: null, staleRevision: null };
    }
    return {
      ...block,
      status: 'stale',
      statusBeforeRun: null,
      errorMessage: null,
      staleRevision: sameDataset ? revision : (block.staleRevision ?? null),
    };
  });
}


export function createNotebookFailurePatch(errorMessage, {
  inputsChanged = false,
  currentRevision = null,
  detail = '',
} = {}) {
  return {
    status: inputsChanged ? 'stale' : 'error',
    statusBeforeRun: null,
    staleRevision: inputsChanged ? currentRevision : null,
    errorMessage: inputsChanged ? null : String(errorMessage || 'Analysis failed'),
    // The engine's own words, shown folded under the message.
    errorDetail: inputsChanged ? null : detail || null,
  };
}
