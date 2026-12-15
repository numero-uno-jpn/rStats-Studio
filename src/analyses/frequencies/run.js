import { buildFrequencyTable } from '../../services/frequencies.js';
import { loadRStats } from '../../services/rstats.js';

export async function run({ executionDataset, getOption, t }) {
  let result;
  const variable = executionDataset.variables.find((v) => v.id === getOption('frequencyVariable'));
  if (!variable) throw new Error(t('noNumeric'));
  const values = executionDataset.rows.map((row) => row[variable.name]);
  const frequencyApi = await loadRStats();
  result = { kind: 'frequencies', variable: variable.name, values: buildFrequencyTable(values, frequencyApi.core.table, { levels: variable.levels }) };
  return result;
}
