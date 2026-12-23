// The data kept with a card hold only the columns used, with their positions among all columns then (columnPositions).
const aliasAt = (dataset, id, index) => `v${dataset.columnPositions?.[id] ?? index + 1}`;

/** [{ variable, alias }] of the columns shown; the numbers count all columns, as in toAnalysisData. */
export function formulaAliases(dataset) {
  const places = new Map((dataset.allVariables ?? dataset.variables).map(({ id }, index) => [id, index]));
  return dataset.variables.map((variable) => ({ variable, alias: aliasAt(dataset, variable.id, places.get(variable.id)) }));
}

export function toAnalysisData(dataset) {
  const data = {};
  const keyByVariableId = {};
  // Runs count all columns; a dataset without the columns marked "not used" carries them as allVariables.
  (dataset.allVariables ?? dataset.variables).forEach((variable, index) => {
    const key = aliasAt(dataset, variable.id, index);
    keyByVariableId[variable.id] = key;
    data[key] = dataset.rows.map((row) => row[variable.name] ?? null);
  });
  return {
    data,
    keyFor(variableId) {
      const key = keyByVariableId[variableId];
      if (!key) throw new Error('Unknown variable selected for analysis.');
      return key;
    },
  };
}
