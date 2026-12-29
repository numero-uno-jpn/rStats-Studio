import { takesStrata } from '../analyses/contingency/strata.js';
import { readsTypedTable } from './count-table.js';
import { formulaColumns, usedFormulaColumns } from './formula-columns.js';
import { ownSettings } from './section-options.js';

function requiredColumns(options, required, optional = []) {
  if (!required.every((key) => typeof options[key] === 'string' && options[key].length > 0)) return null;
  return [...required.map((key) => options[key]), ...optional.map((key) => options[key])];
}

const knownSections = new Map([
  ['descriptives', (options) => requiredColumns(options, ['analysisVariable'])],
  ['frequencies', (options) => requiredColumns(options, ['frequencyVariable'])],
  ['contingency', (options) => requiredColumns(options, ['contingencyRowVariable', 'contingencyColumnVariable'], takesStrata(options.contingencyTest) ? ['contingencyStrataVariable'] : [])],
  ['groups', (options) => requiredColumns(options, ['outcomeVariable', 'groupVariable'])],
  ['repeated', (options) => (options.repeatedVariables?.length > 1 ? [...options.repeatedVariables] : null)],
  ['one-sample', (options) => requiredColumns(options, ['outcomeVariable'])],
  ['bland-altman', (options) => requiredColumns(options, ['blandAltmanXVariable', 'blandAltmanYVariable'])],
  ['correlation', (options) => requiredColumns(options, ['outcomeVariable', 'predictorVariable'], options.correlationMethod === 'kendall' ? [] : ['correlationAdjustVariables'])],
  ['regression', (options) => {
    if (String(options.regressionFormula || '').trim()) return null;
    if (options.regressionModelType === 'ordinal') {
      const predictors = Array.isArray(options.ordinalPredictorVariables) ? options.ordinalPredictorVariables : [];
      if (!options.ordinalResponseVariable || !predictors.length || String(options.ordinalFormula || '').trim()) return null;
      return [
        options.ordinalResponseVariable,
        ...predictors,
        ...(options.ordinalWeights ? [options.ordinalWeights] : []),
        ...(options.ordinalOffset ? [options.ordinalOffset] : []),
        ...(options.ordinalPlotVariable ? [options.ordinalPlotVariable] : []),
      ];
    }
    const base = requiredColumns(options, ['outcomeVariable', 'predictorVariable'], ['regressionWeights']);
    if (!base) return null;
    return [
      ...base,
      ...(options.regressionEmmEnabled && Array.isArray(options.regressionEmmVariables) ? options.regressionEmmVariables : []),
      ...(options.regressionEmmEnabled && options.regressionEmmByVariable ? [options.regressionEmmByVariable] : []),
    ];
  }],
  ['multivariate', (options) => {
    if (options.multivariateMethod === 'manova') {
      const responses = Array.isArray(options.multivariateResponses) ? options.multivariateResponses : [];
      const predictors = Array.isArray(options.multivariatePredictors) ? options.multivariatePredictors : [];
      return responses.length && predictors.length ? [...responses, ...predictors] : null;
    }
    if (options.multivariateMethod === 'lda') {
      const predictors = Array.isArray(options.multivariateLdaPredictors) ? options.multivariateLdaPredictors : [];
      return options.multivariateLdaGrouping && predictors.length
        ? [options.multivariateLdaGrouping, ...predictors]
        : null;
    }
    if (options.multivariateMethod === 'ca') {
      return requiredColumns(options, ['multivariateCaRows', 'multivariateCaColumns']);
    }
    const listed = (first, second) => (options[first]?.length ? [...options[first], ...(options[second] ?? [])] : null);
    if (options.multivariateMethod === 'cancor') return options.multivariateCanonicalSecond?.length ? listed('multivariateCanonicalFirst', 'multivariateCanonicalSecond') : null;
    if (options.multivariateMethod === 'mca') return listed('multivariateMcaVariables', 'multivariateMcaSupplementary');
    if (['pca', 'cluster', 'kmeans', 'mds'].includes(options.multivariateMethod)) {
      return Array.isArray(options.multivariateVariables) && options.multivariateVariables.length
        ? [...options.multivariateVariables, ...(options.multivariateLabelVariable && ['cluster', 'kmeans', 'mds'].includes(options.multivariateMethod) ? [options.multivariateLabelVariable] : [])]
        : null;
    }
    return null;
  }],
  ['meta', (options) => {
    if (options.metaInputMode === 'binary') {
      const method = String(options.metaBinaryMethod || 'MH');
      const measure = String(options.metaBinaryMeasure || 'OR');
      const required = method === 'Peto'
        ? ['metaBinaryAiVariable', 'metaBinaryBiVariable', 'metaBinaryCiVariable', 'metaBinaryDiVariable']
        : ['IRR', 'IRD'].includes(measure)
          ? ['metaBinaryX1Variable', 'metaBinaryT1Variable', 'metaBinaryX2Variable', 'metaBinaryT2Variable']
          : options.metaBinaryUseGroupSizes
            ? ['metaBinaryAiVariable', 'metaBinaryCiVariable', 'metaBinaryN1Variable', 'metaBinaryN2Variable']
            : ['metaBinaryAiVariable', 'metaBinaryBiVariable', 'metaBinaryCiVariable', 'metaBinaryDiVariable'];
      return requiredColumns(options, required, ['metaStudyVariable']);
    }
    return requiredColumns(options, ['metaEffectVariable', 'metaSeVariable'], ['metaStudyVariable']);
  }],
  ['meta-regression', (options) => requiredColumns(options, ['metaEffectVariable', 'metaSeVariable', 'metaModeratorVariable'], ['metaMoreModeratorVariables'])],
  ['meta-subgroup', (options) => requiredColumns(options, ['metaEffectVariable', 'metaSeVariable', 'metaSubgroupVariable'])],
  ['publication-bias', (options) => requiredColumns(options, ['metaEffectVariable', 'metaSeVariable'])],
  ['meta-influence', (options) => requiredColumns(options, ['metaEffectVariable', 'metaSeVariable'], ['metaStudyVariable'])],
  ['meta-cumulative', (options) => requiredColumns(options, ['metaEffectVariable', 'metaSeVariable'], ['metaStudyVariable', 'metaCumulativeOrderVariable'])],
  ['stationarity', (options) => requiredColumns(options, ['stationValueVariable'], ['stationOrderVariable'])],
  ['decomposition', (options) => requiredColumns(options, ['decompValueVariable'], ['decompOrderVariable'])],
  ['spectral-analysis', (options) => Array.isArray(options.spectrumSeriesVariables) && options.spectrumSeriesVariables.length ? options.spectrumSeriesVariables : null],
  ['arima', (options) => requiredColumns(options, ['arimaValueVariable'], ['arimaOrderVariable'])],
  ['ets', (options) => requiredColumns(options, ['etsValueVariable'], ['etsOrderVariable'])],
  ['tscv', (options) => requiredColumns(options, ['tscvValueVariable'], ['tscvOrderVariable'])],
  ['forecast-comparison', (options) => {
    const selected = requiredColumns(options, ['forecastCompareValueVariable'], ['forecastCompareOrderVariable']);
    return selected ? [...selected, ...(Array.isArray(options.forecastCompareXregVariables) && ['arima', 'auto-arima'].some((id) => options.forecastCompareModels?.includes(id)) ? options.forecastCompareXregVariables : [])] : null;
  }],
  ['propensity', (options) => (options.psTreatmentVariable && options.psCovariates?.length ? [options.psTreatmentVariable, ...options.psCovariates,
    ...({ continuous: ['psOutcomeVariable'], binary: ['psBinaryVariable'], survival: ['psTimeVariable', 'psStatusVariable'] }[options.psOutcomeType] ?? []).map((key) => options[key]).filter(Boolean)] : null)],
  ['did', (options) => requiredColumns(options, ['didOutcomeVariable', 'didTimeVariable', 'didGroupVariable'], ['didClusterVariable'])?.concat(options.didCovariates ?? []) ?? null],
  ['network-meta', (options) => requiredColumns(options,
    ['metaEffectVariable', 'metaSeVariable', 'networkTreatment1Variable', 'networkTreatment2Variable'], ['metaStudyVariable'])],
  ['survival', (options) => requiredColumns(options, ['survivalTimeVariable', 'survivalStatusVariable'], ['survivalGroupVariable', 'survivalStartVariable', ...(options.survivalStartVariable ? ['survivalIdVariable'] : []), 'survivalWeightsVariable'])],
]);

// The columns chosen in the forms of the analyses whose cards depend on the whole data (those in a formula: formula-columns.js).
const chosenBeside = {
  cuminc: () => ['cumincTimeVariable', 'cumincStatusVariable', 'cumincGroupVariable', 'cumincStrataVariable'],
  coxph: (options) => ['coxWeights', 'coxChangeVariables', ...(options.coxSubgroupVariables?.length ? ['coxSubgroupExposureVariable', 'coxSubgroupVariables'] : [])],
  glm: (options) => ['glmResponseVariable', ['binomial', 'quasibinomial'].includes(options.glmFamily) && options.glmTrialsVariable ? 'glmTrialsVariable' : 'glmWeights', 'glmOffset', ...(options.glmErrors === 'cluster' ? ['glmClusterVariable'] : []), ...(['logit', 'log'].includes(options.glmLink) && options.glmSubgroupVariables?.length ? ['glmSubgroupExposureVariable', 'glmSubgroupVariables'] : [])],
  regression: (options) => (options.regressionModelType === 'ordinal'
    ? ['ordinalResponseVariable', 'ordinalPredictorVariables', 'ordinalWeights', 'ordinalOffset']
    : ['outcomeVariable', 'regressionWeights', ...(options.regressionErrors === 'cluster' ? ['regressionClusterVariable'] : []), ...(options.regressionEmmEnabled ? ['regressionEmmVariables', 'regressionEmmByVariable'] : [])]),
  'quality-control': (options) => {
    const sized = options.qualitySubgroupVariable && ['p', 'np', 'u'].includes(options.qualityQccType);
    return ['qualityValueVariable', ...(options.qualityChartType === 'shewhart' ? ['qualitySubgroupVariable', 'qualityNewDataVariable',
      ...(sized ? ['qualitySizeVariable', ...(options.qualityNewDataVariable ? ['qualityNewSizeVariable'] : [])] : [])] : [])];
  },
};

// The columns chosen for a formula. The form still shows them as chosen when they are gone from the data (and so from the formula).
const chosenForFormula = {
  coxph: { formula: 'coxFormula', keys: ['coxTimeVariable', 'coxStatusVariable', 'coxPredictorVariables', 'coxStrataVariable'] },
  glm: { formula: 'glmFormula', keys: ['glmPredictorVariables'] },
};

/**
 * The columns that a run was asked to read and cannot: [{ kind: 'missing' | 'excluded', id, name }]. Nothing is calculated
 * then: left out without a word, they would give the result of another question. Settings that are not shown do not count.
 * `names`: id → name of the columns there were before.
 */
export function unusableColumns(section, options, dataset, names = new Map()) {
  const ids = knownSections.get(section)?.(options) ?? chosenBeside[section]?.(options).map((key) => options[key]) ?? [];
  const { formula, keys = [] } = chosenForFormula[section] ?? {};
  const inFormula = uniqueIds(keys.map((key) => options[key]));
  const read = new Set(formula ? usedFormulaColumns({ [formula]: options[formula] }, formulaColumns(dataset)).map(({ id }) => id) : []);
  return uniqueIds([...ids, ...inFormula]).flatMap((id) => {
    const variable = dataset.variables.find((item) => item.id === id);
    // A column that the formula does not have is not read, whatever is chosen beside it.
    if (variable && (!variable.excluded || (inFormula.includes(id) && !ids.flat().includes(id) && !read.has(id)))) return [];
    return [{ kind: variable ? 'excluded' : 'missing', id, name: variable?.name ?? names.get(id) ?? '?' }];
  });
}

/**
 * The ids of the columns a card is about, also when it depends on the whole data (a model with a formula): those chosen and those
 * the formula names. Without those that only the row filter reads.
 */
export function columnsRead({ section, options, dependencies, formulaColumns: named }) {
  if (dependencies && !dependencies.datasetWide) return (dependencies.columnIds ?? []).filter((id) => !dependencies.filterOnlyColumnIds?.includes(id));
  if (!options) return [];
  const chosen = chosenBeside[section]?.(options).flatMap((key) => options[key] ?? []) ?? [];
  const written = usedFormulaColumns(ownSettings(section, options), named ?? []).map(({ id }) => id);
  return [...new Set([...chosen, ...written])].filter((id) => typeof id === 'string' && id);
}

const rowOrderSensitiveSections = new Set([
  'stationarity', 'decomposition', 'spectral-analysis', 'arima', 'ets', 'tscv', 'meta-cumulative', 'forecast-comparison', 'multivariate',
  // Partners are looked for from the first row on.
  'propensity',
]);
// Studies without a column of names are called by the number of their row: sorted, the names are other ones.
const namedByRow = { meta: 'metaStudyVariable', 'meta-influence': 'metaStudyVariable', 'network-meta': 'metaStudyVariable', 'publication-bias': 'metaStudyVariable' };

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
  rowOrderSensitive,
  schemaSensitive = false,
  datasetWide,
  independent = false,
} = {}) {
  // A table or values typed by hand are kept in the settings: no change of the data concerns the result.
  if (independent || readsTypedTable(section, options)) {
    return { datasetId: null, columnIds: [], metadataColumnIds: [], rowSetSensitive: false, rowOrderSensitive: false, schemaSensitive: false, datasetWide: false, independent: true, dependencyVersion: 2 };
  }
  const resolver = knownSections.get(section);
  const inferred = resolver ? resolver(options) : null;
  const resolvedColumns = columnIds ?? inferred;
  const flattenedColumns = Array.isArray(resolvedColumns) ? resolvedColumns.flat(Infinity).filter((id) => typeof id === 'string' && id.length > 0) : null;
  const canProve = Array.isArray(flattenedColumns)
    && flattenedColumns.length > 0
    && flattenedColumns.every((id) => typeof id === 'string' && dataset?.variables?.some((variable) => variable.id === id));
  const wide = datasetWide === true || !dataset?.id || !canProve;
  const columns = wide ? [] : uniqueIds(flattenedColumns);
  const orderSensitive = rowOrderSensitive ?? (rowOrderSensitiveSections.has(section) || (Object.hasOwn(namedByRow, section) && !options[namedByRow[section]]));
  return {
    datasetId: dataset?.id ?? null,
    columnIds: columns,
    metadataColumnIds: wide ? [] : uniqueIds(metadataColumnIds ?? columns),
    rowSetSensitive: wide ? true : Boolean(rowSetSensitive),
    rowOrderSensitive: wide ? true : Boolean(orderSensitive),
    schemaSensitive: wide ? true : Boolean(schemaSensitive),
    datasetWide: wide,
    dependencyVersion: 2,
  };
}

/**
 * Add the columns read by the dataset row filter to an analysis' dependencies: the analysis'
 * rows depend on them. An unparsable filter leaves the dependencies unchanged (the run fails
 * on the filter anyway).
 */
export function withRowFilterDependencies(dependencies, dataset, filterColumnNames = []) {
  if (!dependencies || dependencies.datasetWide || dependencies.independent || !filterColumnNames.length) return dependencies;
  const ids = filterColumnNames
    .map((name) => dataset?.variables?.find((variable) => variable.name === name)?.id)
    .filter(Boolean);
  if (!ids.length) return dependencies;
  return {
    ...dependencies,
    columnIds: uniqueIds([...dependencies.columnIds, ...ids]),
    metadataColumnIds: uniqueIds([...dependencies.metadataColumnIds, ...ids]),
    // Read by the row filter only, which also reads columns marked as not used (analysis-signature.js blockingReasons).
    filterOnlyColumnIds: ids.filter((id) => !dependencies.columnIds.includes(id)),
  };
}

export function diffWorksheetRows(beforeRows, afterRows, variables = []) {
  if (!Array.isArray(beforeRows) || !Array.isArray(afterRows) || !Array.isArray(variables)) {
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
    if (!afterSet.has(id)) {
      changedRowIds.push(id);
      continue;
    }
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
  const beforeOrder = beforeVariables.map((variable) => variable.id);
  const afterOrder = afterVariables.map((variable) => variable.id);
  const columnOrderChanged = beforeOrder.length === afterOrder.length
    && beforeOrder.some((id, index) => id !== afterOrder[index]);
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
    columnOrderChanged,
    changedMetadataIds: uniqueIds([...changedMetadataIds]),
    changedColumnIds: uniqueIds([...changedColumnIds]),
  };
}

export function isValidAnalysisDependencies(dependencies, expectedVersion = 2) {
  if (!dependencies || dependencies.dependencyVersion !== expectedVersion || typeof dependencies.datasetWide !== 'boolean') return false;
  if (dependencies.datasetWide || dependencies.independent === true) return true;
  const columns = dependencies.columnIds;
  const metadataColumns = dependencies.metadataColumnIds;
  return typeof dependencies.datasetId === 'string'
    && dependencies.datasetId.length > 0
    && Array.isArray(columns)
    && columns.length > 0
    && Array.isArray(metadataColumns)
    && columns.every((id) => typeof id === 'string' && id.length > 0 && metadataColumns.includes(id))
    && typeof dependencies.rowSetSensitive === 'boolean'
    && typeof dependencies.rowOrderSensitive === 'boolean'
    && typeof dependencies.schemaSensitive === 'boolean';
}

export function isAnalysisAffected(dependencies, change, datasetId = null) {
  if (dependencies?.independent === true) return false;
  if (!change || change.unknown || !isValidAnalysisDependencies(dependencies)) return true;
  if (datasetId && dependencies.datasetId && datasetId !== dependencies.datasetId) return true;
  if (dependencies.datasetWide) return true;
  if (change.schemaChanged && dependencies.schemaSensitive) return true;
  if (change.columnOrderChanged && dependencies.schemaSensitive) return true;
  if (change.rowSetChanged && dependencies.rowSetSensitive) return true;
  if (change.rowOrderChanged && dependencies.rowOrderSensitive) return true;
  const columns = new Set(dependencies.columnIds || []);
  if ((change.changedColumnIds || []).some((id) => columns.has(id))) return true;
  const metadata = new Set(dependencies.metadataColumnIds || []);
  if ((change.changedMetadataIds || []).some((id) => metadata.has(id))) return true;
  return false;
}

export function mergeRecalculationQueue(pendingIds, affectedIds) {
  return [...new Set([...(pendingIds || []), ...(affectedIds || [])])];
}

export function markAffectedNotebookBlocksStale(blocks, change, datasetId) {
  let affectedCount = 0;
  const affectedIds = [];
  const next = blocks.map((block) => {
    if (block.fixed || !isAnalysisAffected(block.dependencies, change, datasetId)) return block;
    if (block.status === 'stale' && block.staleRevision === change.revision) return block;
    affectedCount += 1;
    affectedIds.push(block.id);
    return { ...block, status: 'stale', statusBeforeRun: null, staleRevision: change.revision, errorMessage: null };
  });
  return { blocks: next, affectedCount, affectedIds };
}
