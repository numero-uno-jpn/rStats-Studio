function cloneValue(value) {
  if (Array.isArray(value)) return value.map(cloneValue);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, cloneValue(item)]));
  }
  return value;
}

export function createAnalysisInputSnapshot(dataset, dependencies) {
  if (!dataset || typeof dataset !== 'object' || !Array.isArray(dataset.variables) || !Array.isArray(dataset.rows)) return null;
  if (!dependencies || dependencies.dependencyVersion !== 2) return null;

  const datasetWide = dependencies.datasetWide === true;
  const requestedIds = Array.isArray(dependencies.columnIds) ? dependencies.columnIds : [];
  const variables = datasetWide
    ? dataset.variables
    : dataset.variables.filter((variable) => requestedIds.includes(variable.id));
  if (!variables.length || (!datasetWide && variables.length !== new Set(requestedIds).size)) return null;

  const variableNames = new Set(variables.map((variable) => variable.name));
  if (variableNames.size !== variables.length) return null;
  const selectedVariableIds = new Set(variables.map((variable) => variable.id));
  const rows = dataset.rows.map((row) => {
    if (!row || typeof row !== 'object' || typeof row.__rowId !== 'string' || !row.__rowId) return null;
    const snapshotRow = {
      __rowId: row.__rowId,
      ...Object.fromEntries(variables.map((variable) => [variable.name, cloneValue(row[variable.name])])),
    };
    if (Object.prototype.hasOwnProperty.call(row, '__sourceRowName')) snapshotRow.__sourceRowName = cloneValue(row.__sourceRowName);
    if (row.__importMeta && typeof row.__importMeta === 'object') {
      const selectedMeta = Object.fromEntries(Object.entries(row.__importMeta)
        .filter(([variableId]) => selectedVariableIds.has(variableId))
        .map(([variableId, metadata]) => [variableId, cloneValue(metadata)]));
      if (Object.keys(selectedMeta).length) snapshotRow.__importMeta = selectedMeta;
    }
    return snapshotRow;
  });
  if (rows.some((row) => row === null)) return null;
  return {
    schemaVersion: 1,
    dataset: {
      id: dataset.id ?? null,
      name: dataset.name ?? '',
      revision: dataset.revision ?? null,
      variables: variables.map(cloneValue),
      // Only the columns used are kept, but the analysis names them by their position among all columns (v1, v2, …).
      // (Data taken from another card have them already.)
      ...(datasetWide && !dataset.columnPositions ? {} : { columnPositions: Object.fromEntries((dataset.allVariables ?? dataset.variables).flatMap(({ id }, index) => (selectedVariableIds.has(id) ? [[id, dataset.columnPositions?.[id] ?? index + 1]] : []))) }),
      rows,
      ...(dataset.rowFilter?.expression ? { rowFilter: { expression: dataset.rowFilter.expression } } : {}),
    },
    dependencies: cloneValue(dependencies),
  };
}
