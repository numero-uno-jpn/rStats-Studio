import { buildFrequencyTable } from '../../services/frequencies.js';
import { loadRStats } from '../../services/rstats.js';
import { variableChecks } from '../require-variables.js';

export async function run({ executionDataset, executionLocale, getOption, t }) {
  let result;
  const variable = variableChecks({ executionDataset, getOption, t, executionLocale }).variable('frequencyVariable', 'variable');
  const values = executionDataset.rows.map((row) => row[variable.name]);
  const frequencyApi = await loadRStats();
  result = { kind: 'frequencies', variable: variable.name, values: buildFrequencyTable(values, frequencyApi.core.table, { levels: variable.levels }) };
  return result;
}
