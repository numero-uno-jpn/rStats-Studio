function validStoredInputSnapshot(record) {
  const snapshot = record?.inputSnapshot;
  return Boolean(snapshot
    && snapshot.schemaVersion === 1
    && snapshot.dataset
    && snapshot.dataset.id === record.datasetId
    && snapshot.dataset.revision === record.inputRevision
    && Array.isArray(snapshot.dataset.variables)
    && snapshot.dataset.variables.length > 0
    && Array.isArray(snapshot.dataset.rows)
    && snapshot.dependencies?.dependencyVersion === 2);
}

export function createAnalysisExport(record, dataset, { exportedAt = new Date().toISOString() } = {}) {
  if (!record || typeof record !== 'object') throw new TypeError('An analysis record is required.');
  if (!dataset || typeof dataset !== 'object' || !Array.isArray(dataset.variables) || !Array.isArray(dataset.rows)) {
    throw new TypeError('A valid dataset is required.');
  }

  const storedSnapshotAvailable = validStoredInputSnapshot(record);
  const dependencies = storedSnapshotAvailable ? record.inputSnapshot.dependencies : record.dependencies;
  let reason = null;
  let inputSnapshot = null;

  if (storedSnapshotAvailable) {
    inputSnapshot = {
      dataset: {
        ...record.inputSnapshot.dataset,
        capturedFromRevision: record.inputSnapshot.dataset.revision,
      },
      dependencies: record.inputSnapshot.dependencies,
    };
  } else {
    const sameDataset = Boolean(record.datasetId && dataset.id === record.datasetId);
    if (dependencies?.independent) reason = ['contingency', 'summary-means'].includes(record.section) ? 'typed-table' : 'typed-values';
    else if (!sameDataset) reason = 'dataset-mismatch';
    else if (record.status !== 'latest') reason = 'analysis-not-current';
    else if (!dependencies || dependencies.dependencyVersion !== 2) reason = 'dependency-metadata-unavailable';
    else if (record.fixed && dataset.revision !== record.resultRevision) reason = 'fixed-analysis-input-not-current';
    else if (!dependencies.rowSetSensitive && dataset.revision !== record.inputRevision) reason = 'row-set-equivalence-not-proven';

    const canIncludeInput = reason === null;
    const selectedVariables = canIncludeInput
      ? (dependencies.datasetWide
        ? dataset.variables
        : dataset.variables.filter((variable) => dependencies.columnIds?.includes(variable.id)))
      : [];
    if (canIncludeInput && !selectedVariables.length) reason = 'required-columns-unavailable';

    if (reason === null) {
      inputSnapshot = {
        dataset: {
          id: dataset.id,
          revision: record.inputRevision,
          capturedFromRevision: dataset.revision,
          name: dataset.name ?? '',
          variables: selectedVariables.map((variable) => ({ ...variable })),
          rows: dataset.rows.map((row) => ({
            __rowId: row.__rowId,
            ...Object.fromEntries(selectedVariables.map((variable) => [variable.name, row[variable.name]])),
          })),
          ...(dataset.rowFilter?.expression ? { rowFilter: { expression: dataset.rowFilter.expression } } : {}),
        },
        dependencies: { ...dependencies },
      };
    }
  }

  const { inputSnapshot: _savedInputSnapshot, ...analysis } = record;
  return {
    exportSchemaVersion: 1,
    exportedAt,
    software: {
      studio: { name: 'rStats Studio', version: record.studioVersion ?? null },
      engine: { name: record.engineName ?? null, version: record.engineVersion ?? null },
    },
    reproducibility: {
      available: Boolean(inputSnapshot) || ['typed-table', 'typed-values'].includes(reason),
      reason: inputSnapshot ? null : reason,
      note: inputSnapshot
        ? (storedSnapshotAvailable
          ? 'The original input columns and rows were captured when this analysis was executed.'
          : 'Input columns and rows were reconstructed from a dataset revision compatible with the saved analysis dependencies.')
        : reason === 'typed-values' ? 'The analysis reads no data; the values typed are in its settings (options.generatedForms).' : reason === 'typed-table' ? 'The table was typed by hand; it is in the settings of the analysis (options.directTable).' : 'The original input snapshot is not available; the saved result and analysis metadata are still included.',
    },
    analysis,
    inputSnapshot,
  };
}

/** The file. JSON has no NaN or Infinity (the open end of a confidence interval): they are written as text, as in text-export.js. */
export const analysisExportText = (bundle) => JSON.stringify(bundle, (_, value) => (typeof value === 'number' && !Number.isFinite(value) ? String(value) : value), 2);
