import { runTTestAnalysis } from '../../services/ttest-analysis.js';
import { orderedLevels } from '../../services/data-definitions.js';

export async function run({ executionDataset, getOption, rs, t }) {
  let result;
  const outcome = executionDataset.variables.find((v) => v.id === getOption('outcomeVariable'));
  if (!outcome || !['number', 'integer'].includes(outcome.type)) throw new Error(t('noNumeric'));
  const firstValues = executionDataset.rows.map((row) => row[outcome.name]);
  let testInfo;
  let groups = [];
  if (getOption('ttestMode') === 'independent') {
    const grouping = executionDataset.variables.find((v) => v.id === getOption('groupVariable'));
    if (!grouping) throw new Error(t('needTwoGroups'));
    const groupValues = executionDataset.rows.map((r) => r[grouping.name]);
    const missingGroupRows = groupValues.filter((v) => v === null || v === undefined || v === '').length;
    groups = orderedLevels(grouping, groupValues);
    if (groups.length !== 2) throw new Error(t('needTwoGroups'));
    const isBlank = (value) => value === null || value === undefined || value === '';
    const vectors = groups.map((level) => executionDataset.rows
      .filter((r) => !isBlank(r[grouping.name]) && String(r[grouping.name]) === level).map((r) => r[outcome.name]));
    testInfo = runTTestAnalysis({
      mode: 'independent', firstValues: vectors[0], secondValues: vectors[1],
      mu: getOption('ttestMu'), alternative: getOption('ttestAlternative'), confLevel: getOption('ttestConfidence'),
      varEqual: getOption('method') === 'student',
    }, rs.tTest);
    testInfo.missingGroupRows = missingGroupRows;
  } else if (getOption('ttestMode') === 'oneSample') {
    testInfo = runTTestAnalysis({
      mode: 'oneSample', firstValues,
      mu: getOption('ttestMu'), alternative: getOption('ttestAlternative'), confLevel: getOption('ttestConfidence'),
    }, rs.tTest);
  } else {
    const paired = executionDataset.variables.find((v) => v.id === getOption('pairedVariable'));
    if (!paired || !['number', 'integer'].includes(paired.type) || paired.id === outcome.id) throw new Error(t('noNumeric'));
    const secondValues = executionDataset.rows.map((row) => row[paired.name]);
    testInfo = runTTestAnalysis({
      mode: 'paired', firstValues, secondValues,
      mu: getOption('ttestMu'), alternative: getOption('ttestAlternative'), confLevel: getOption('ttestConfidence'),
    }, rs.tTest);
  }
  result = { kind: 'test', groups, values: testInfo.values, testInfo };
  return result;
}
