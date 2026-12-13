function cloneValue(value) {
  if (Array.isArray(value)) return value.map(cloneValue);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, cloneValue(item)]));
  }
  return value;
}

export function createAnalysisInputSnapshot(dataset, dependencies) {
  if (!dataset || typeof dataset !== 'object' || !Array.isArray(dataset.variables) || !Array.isArray(dataset.rows)) return null;
  if (!dependencies || dependencies.dependencyVersion !== 1) return null;

  const datasetWide = dependencies.datasetWide === true;
  const requestedIds = Array.isArray(dependencies.columnIds) ? dependencies.columnIds : [];
  const variables = datasetWide
    ? dataset.variables
    : dataset.variables.filter((variable) => requestedIds.includes(variable.id));
  if (!variables.length || (!datasetWide && variables.length !== new Set(requestedIds).size)) return null;

  const variableNames = new Set(variables.map((variable) => variable.name));
  if (variableNames.size !== variables.length) return null;
  const rows = dataset.rows.map((row) => {
    if (!row || typeof row !== 'object' || typeof row.__rowId !== 'string' || !row.__rowId) return null;
    return {
      __rowId: row.__rowId,
      ...Object.fromEntries(variables.map((variable) => [variable.name, cloneValue(row[variable.name])])),
    };
  });
  if (rows.some((row) => row === null)) return null;
  return {
    schemaVersion: 1,
    dataset: {
      id: dataset.id ?? null,
      name: dataset.name ?? '',
      revision: dataset.revision ?? null,
      variables: variables.map(cloneValue),
      rows,
    },
    dependencies: cloneValue(dependencies),
  };
}
