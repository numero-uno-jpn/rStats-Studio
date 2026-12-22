/** [{ variable, alias }] of the columns shown; the numbers count all columns, as in toAnalysisData. */
export function formulaAliases(dataset) {
  const all = dataset.allVariables ?? dataset.variables;
  return dataset.variables.map((variable) => ({ variable, alias: `v${all.findIndex((item) => item.id === variable.id) + 1}` }));
}

export function toAnalysisData(dataset) {
  const data = {};
  const keyByVariableId = {};
  // Runs count all columns; a dataset without the columns marked "not used" carries them as allVariables.
  (dataset.allVariables ?? dataset.variables).forEach((variable, index) => {
    const key = 'v' + (index + 1);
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
