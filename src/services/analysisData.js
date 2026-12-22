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
