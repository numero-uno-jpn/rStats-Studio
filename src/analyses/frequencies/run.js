import { buildFrequencyTable } from '../../services/frequencies.js';
import { loadRStats } from '../../services/rstats.js';
import { optionText } from '../../i18n/options/index.js';
import { orderedLevels } from '../../services/data-definitions.js';
import { goodnessOfFit, GoodnessProblem } from './goodness.js';
import { AnalysisInputError, variableChecks } from '../require-variables.js';

/** The counts with the confidence interval of each share, in per cent as the share itself. */
function withIntervals({ n, missing, rows }, binomCI, { confLevel, method }) {
  if (!n) return { n, missing, rows };
  return {
    n, missing, confLevel, method,
    rows: rows.map((row) => {
      const [lower, upper] = binomCI(row.count, n, { confLevel, method }).confInt;
      return { ...row, lower: 100 * lower, upper: 100 * upper };
    }),
  };
}

const MOST_NAMES = 10;
/** In the code of a run: the categories with the count that an interval was calculated from. */
export const codeNotes = ({ values }) => ({
  binomCI: ({ args: [count] }) => {
    const names = values.rows.filter((row) => row.count === count).map(({ level }) => JSON.stringify(String(level)));
    return names.slice(0, MOST_NAMES).join(', ') + (names.length > MOST_NAMES ? `, and ${names.length - MOST_NAMES} more` : '');
  },
});

export async function run({ executionDataset, executionLocale, getOption, t }) {
  let result;
  const variable = variableChecks({ executionDataset, getOption, t, executionLocale }).variable('frequencyVariable', 'variable');
  const values = executionDataset.rows.map((row) => row[variable.name]);
  const frequencyApi = await loadRStats();
  result = { kind: 'frequencies', variable: variable.name, values: buildFrequencyTable(values, frequencyApi.core.table, { levels: variable.levels }) };
  const confLevel = Number(getOption('frequencyTestConfidence'));
  if (!(confLevel > 0 && confLevel < 1)) throw new AnalysisInputError(t('metaConfidenceInvalid'));
  result.values = withIntervals(result.values, frequencyApi.tests.binomCI, { confLevel, method: getOption('frequencyCiMethod') });
  const level = getOption('frequencyTestLevel');
  if (level) {
    const proportion = Number(getOption('frequencyTestProportion'));
    if (!(proportion > 0 && proportion < 1)) throw new AnalysisInputError(t('frequencyTestInvalid'));
    const row = result.values.rows.find((item) => String(item.level) === level);
    if (!row) throw new AnalysisInputError(t('frequencyTestMissing'));
    result.proportionTest = { level, proportion, values: frequencyApi.core.binomTest(row.count, result.values.n, { p: proportion, alternative: getOption('frequencyTestAlternative'), confLevel }) };
  }
  const goodness = getOption('frequencyGoodness');
  if (goodness && goodness !== 'none') {
    try {
      result.goodness = goodnessOfFit(result.values.rows, orderedLevels(variable, values), goodness === 'given' ? getOption('frequencyShares') : null, frequencyApi.core);
    } catch (error) { throw error instanceof GoodnessProblem ? new AnalysisInputError(optionText(executionLocale)(`goodness.problem.${error.code}`)) : error; }
  }
  return result;
}
