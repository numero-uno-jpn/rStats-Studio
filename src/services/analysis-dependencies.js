const knownSections = new Map([
  ['descriptives', (options) => [options.analysisVariable]],
  ['frequencies', (options) => [options.frequencyVariable]],
  ['ttests', (options) => [
    options.outcomeVariable,
    options.ttestMode === 'independent' ? options.groupVariable : options.pairedVariable,
  ]],
  ['correlation', (options) => [options.outcomeVariable, options.predictorVariable]],
  ['regression', (options) => [options.outcomeVariable, options.predictorVariable]],
  ['meta', (options) => [options.metaEffectVariable, options.metaSeVariable, options.metaStudyVariable]],
  ['meta-regression', (options) => [options.metaEffectVariable, options.metaSeVariable, options.metaStudyVariable, options.metaModeratorVariable]],
  ['meta-subgroup', (options) => [options.metaEffectVariable, options.metaSeVariable, options.metaStudyVariable, options.metaSubgroupVariable]],
  ['publication-bias', (options) => [options.metaEffectVariable, options.metaSeVariable]],
  ['meta-influence', (options) => [options.metaEffectVariable, options.metaSeVariable, options.metaStudyVariable]],
  ['meta-cumulative', (options) => [options.metaEffectVariable, options.metaSeVariable, options.metaStudyVariable, options.metaCumulativeOrderVariable]],
  ['stationarity', (options) => [options.stationValueVariable, options.stationOrderVariable]],
  ['decomposition', (options) => [options.decompValueVariable, options.decompOrderVariable]],
  ['spectral-analysis', (options) => [options.spectrumSeriesVariables]],
  ['arima', (options) => [options.arimaValueVariable, options.arimaOrderVariable]],
  ['ets', (options) => [options.etsValueVariable, options.etsOrderVariable]],
  ['tscv', (options) => [options.tscvValueVariable, options.tscvOrderVariable]],
  ['survival', (options) => [options.survivalTimeVariable, options.survivalStatusVariable, options.survivalGroupVariable]],
]);

const rowOrderSensitiveSections = new Set([
  'stationarity', 'decomposition', 'spectral-analysis', 'arima', 'ets', 'tscv', 'meta-cumulative',
]);

function uniqueIds(values) {
  const flattened = (values || []).flat(Infinity);
  return [...new Set(flattened.filter((value) => typeof value === 'string' && value.length > 0))].sort();
}

function stableValue(value) {
  if (Array.isArray(value)) return value.map(stableValue);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.keys(value).sort().map((key) => [key, stableValue(value[key])]));
  }
  return value;
}

export function createAnalysisDependencies({
  section,
  options = {},
  dataset,
  columnIds,
  metadataColumnIds,
  rowSetSensitive = true,
  rowOrderSensitive = false,
  schemaSensitive = false,
  datasetWide,
} = {}) {
  const resolver = knownSections.get(section);
  const inferred = resolver ? resolver(options) : null;
  const resolvedColumns = columnIds ?? inferred;
  const canProve = Array.isArray(resolvedColumns)
    && resolvedColumns.length > 0
    && resolvedColumns.every((id) => dataset?.variables?.some((variable) => variable.id === id));
  const wide = datasetWide === true || !canProve;
  const columns = wide ? [] : uniqueIds(resolvedColumns);
  const orderSensitive = rowOrderSensitive ?? rowOrderSensitiveSections.has(section);
  return {
    datasetId: dataset?.id ?? null,
    columnIds: columns,
    metadataColumnIds: wide ? [] : uniqueIds(metadataColumnIds ?? columns),
    rowSetSensitive: wide ? true : Boolean(rowSetSensitive),
    rowOrderSensitive: wide ? true : Boolean(orderSensitive),
    schemaSensitive: wide ? true : Boolean(schemaSensitive),
    datasetWide: wide,
    dependencyVersion: 1,
  };
}

export function diffWorksheetRows(beforeRows, afterRows, variables = []) {
  if (!Array.isArray(beforeRows) || !Array.isArray(afterRows)) {
    return { unknown: true, rowSetChanged: true, rowOrderChanged: true, changedRowIds: [], changedColumnIds: [] };
  }
  const beforeIds = beforeRows.map((row) => row?.__rowId);
  const afterIds = afterRows.map((row) => row?.__rowId);
  if ([...beforeIds, ...afterIds].some((id) => typeof id !== 'string' || !id)
      || new Set(beforeIds).size !== beforeIds.length
      || new Set(afterIds).size !== afterIds.length) {
    return { unknown: true, rowSetChanged: true, rowOrderChanged: true, changedRowIds: [], changedColumnIds: [] };
  }
  const beforeMap = new Map(beforeRows.map((row) => [row.__rowId, row]));
  const afterMap = new Map(afterRows.map((row) => [row.__rowId, row]));
  const beforeSet = new Set(beforeIds);
  const afterSet = new Set(afterIds);
  const rowSetChanged = beforeIds.length !== afterIds.length || beforeIds.some((id) => !afterSet.has(id));
  const rowOrderChanged = !rowSetChanged && beforeIds.some((id, index) => id !== afterIds[index]);
  const changedRowIds = [];
  const changedColumnIds = new Set();
  const variableById = new Map(variables.map((variable) => [variable.id, variable]));
  for (const id of beforeIds) {
    if (!afterSet.has(id)) continue;
    const before = beforeMap.get(id);
    const after = afterMap.get(id);
    for (const variable of variables) {
      if (!Object.is(before[variable.name], after[variable.name])) {
        changedRowIds.push(id);
        changedColumnIds.add(variable.id);
      }
    }
  }
  for (const id of afterIds) {
    if (!beforeSet.has(id)) changedRowIds.push(id);
  }
  return {
    unknown: false,
    rowSetChanged,
    rowOrderChanged,
    changedRowIds: uniqueIds(changedRowIds),
    changedColumnIds: uniqueIds([...changedColumnIds].filter((id) => variableById.has(id))),
  };
}

export function diffVariableMetadata(beforeVariables, afterVariables) {
  if (!Array.isArray(beforeVariables) || !Array.isArray(afterVariables)) {
    return { unknown: true, schemaChanged: true, changedMetadataIds: [], changedColumnIds: [] };
  }
  const before = new Map(beforeVariables.map((variable) => [variable.id, variable]));
  const after = new Map(afterVariables.map((variable) => [variable.id, variable]));
  const changedMetadataIds = new Set();
  const changedColumnIds = new Set();
  let schemaChanged = before.size !== after.size;
  for (const id of new Set([...before.keys(), ...after.keys()])) {
    const oldVariable = before.get(id);
    const newVariable = after.get(id);
    if (!oldVariable || !newVariable) {
      schemaChanged = true;
      changedMetadataIds.add(id);
      changedColumnIds.add(id);
      continue;
    }
    if (oldVariable.type !== newVariable.type) schemaChanged = true;
    if (JSON.stringify(stableValue(oldVariable)) !== JSON.stringify(stableValue(newVariable))) {
      changedMetadataIds.add(id);
      if (oldVariable.name !== newVariable.name || oldVariable.type !== newVariable.type) changedColumnIds.add(id);
    }
  }
  return {
    unknown: false,
    schemaChanged,
    changedMetadataIds: uniqueIds([...changedMetadataIds]),
    changedColumnIds: uniqueIds([...changedColumnIds]),
  };
}

export function isAnalysisAffected(dependencies, change, datasetId = null) {
  if (!dependencies || !change || change.unknown) return true;
  if (datasetId && dependencies.datasetId && datasetId !== dependencies.datasetId) return true;
  if (dependencies.datasetWide || dependencies.dependencyVersion !== 1) return true;
  if (change.schemaChanged && dependencies.schemaSensitive) return true;
  if (change.rowSetChanged && dependencies.rowSetSensitive) return true;
  if (change.rowOrderChanged && dependencies.rowOrderSensitive) return true;
  const columns = new Set(dependencies.columnIds || []);
  if ((change.changedColumnIds || []).some((id) => columns.has(id))) return true;
  const metadata = new Set(dependencies.metadataColumnIds || []);
  if ((change.changedMetadataIds || []).some((id) => metadata.has(id))) return true;
  return false;
}

export function markAffectedNotebookBlocksStale(blocks, change, datasetId) {
  let affectedCount = 0;
  const next = blocks.map((block) => {
    if (!isAnalysisAffected(block.dependencies, change, datasetId)) return block;
    if (block.status === 'stale' && block.staleRevision === change.revision) return block;
    affectedCount += 1;
    return { ...block, status: 'stale', staleRevision: change.revision };
  });
  return { blocks: next, affectedCount };
}
