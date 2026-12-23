import { isValidAnalysisDependencies } from './analysis-dependencies.js';

const editableFields = new Set(['title', 'comment']);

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
  const source = blocks[index];
  const copy = {
    ...source,
    id: idFactory(),
    title: (source.title || source.label || 'Analysis') + ' — ' + copySuffix,
    comment: source.comment || '',
    createdAt,
    options: source.options ? structuredClone(source.options) : {},
  };
  const next = [...blocks];
  next.splice(index + 1, 0, copy);
  return { blocks: next, block: copy };
}

export function removeNotebookBlock(blocks, id) {
  return blocks.filter((block) => block.id !== id);
}

function cloneOptionValue(value) {
  if (value === null || value === undefined || typeof value !== 'object') return value;
  return structuredClone(value);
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
  const allowed = ['dataDefinitions', 'options', 'result', 'revision', 'inputRevision', 'resultRevision', 'updatedAt', 'engineName', 'engineVersion', 'studioVersion', 'locale', 'datasetId', 'dependencies', 'inputSnapshot', 'signature', 'errorSignature', 'recalculated', 'datasetVersion', 'comparisonOf', 'comparison', 'status', 'statusBeforeRun', 'fixed', 'fixedAtRevision', 'staleRevision', 'errorMessage', 'errorDetail', 'figure'];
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

export function normalizeNotebookBlocksOnLoad(blocks, {
  datasetId,
  revision,
  dependencyVersion = 2,
} = {}) {
  if (!Array.isArray(blocks)) return [];
  return blocks.map((block) => {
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
