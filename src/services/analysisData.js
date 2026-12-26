// The columns as an analysis reads them: by their names in formulas (formula-words.js).
import { formulaName } from './formula-words.js';

/** [{ variable, alias }] of the columns shown; `alias` is the name in formulas. */
export const formulaAliases = (dataset) => dataset.variables.map((variable) => ({ variable, alias: formulaName(variable.name) }));

export function toAnalysisData(dataset) {
  // A dataset without the columns marked "not used" carries them as allVariables.
  const variables = dataset.allVariables ?? dataset.variables;
  const names = new Map(variables.map(({ id, name }) => [id, formulaName(name)]));
  return {
    data: Object.fromEntries(variables.map(({ id, name }) => [names.get(id), dataset.rows.map((row) => row[name] ?? null)])),
    keyFor(variableId) {
      const key = names.get(variableId);
      if (!key) throw new Error('Unknown variable selected for analysis.');
      return key;
    },
  };
}
