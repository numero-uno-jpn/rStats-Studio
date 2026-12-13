export function createAnalysisExport(record, dataset, { exportedAt = new Date().toISOString() } = {}) {
  if (!record || typeof record !== 'object') throw new TypeError('An analysis record is required.');
  if (!dataset || typeof dataset !== 'object' || !Array.isArray(dataset.variables) || !Array.isArray(dataset.rows)) {
    throw new TypeError('A valid dataset is required.');
  }

  const dependencies = record.dependencies;
  const sameDataset = Boolean(record.datasetId && dataset.id === record.datasetId);
  let reason = null;
  if (!sameDataset) reason = 'dataset-mismatch';
  else if (record.status !== 'latest') reason = 'analysis-not-current';
  else if (!dependencies || dependencies.dependencyVersion !== 1) reason = 'dependency-metadata-unavailable';
  else if (record.fixed && dataset.revision !== record.resultRevision) reason = 'fixed-analysis-input-not-current';
  else if (!dependencies.rowSetSensitive && dataset.revision !== record.inputRevision) reason = 'row-set-equivalence-not-proven';

  const canIncludeInput = reason === null;
  const selectedVariables = canIncludeInput
    ? (dependencies.datasetWide
      ? dataset.variables
      : dataset.variables.filter((variable) => dependencies.columnIds?.includes(variable.id)))
    : [];
  if (canIncludeInput && !selectedVariables.length) reason = 'required-columns-unavailable';

  const inputSnapshot = reason === null ? {
    dataset: {
      id: dataset.id,
      revision: record.inputRevision,
      capturedFromRevision: dataset.revision,
      variables: selectedVariables.map((variable) => ({ ...variable })),
      rows: dataset.rows.map((row) => ({
        __rowId: row.__rowId,
        ...Object.fromEntries(selectedVariables.map((variable) => [variable.name, row[variable.name]])),
      })),
    },
    dependencies: { ...dependencies },
  } : null;

  return {
    exportSchemaVersion: 1,
    exportedAt,
    software: {
      studio: { name: 'rStats Studio', version: record.studioVersion ?? null },
      engine: { name: record.engineName ?? null, version: record.engineVersion ?? null },
    },
    reproducibility: {
      available: Boolean(inputSnapshot),
      reason: inputSnapshot ? null : reason,
      note: inputSnapshot
        ? 'Input columns and rows were captured from a dataset revision compatible with the saved analysis dependencies.'
        : 'The original input snapshot is not available from the current dataset state; the saved result and analysis metadata are still included.',
    },
    analysis: record,
    inputSnapshot,
  };
}
