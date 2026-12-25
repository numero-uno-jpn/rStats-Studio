import { runTTestAnalysis } from '../../services/ttest-analysis.js';
import { signedTests } from '../../services/signed-tests.js';
import { orderedLevels } from '../../services/data-definitions.js';
import { variableChecks } from '../require-variables.js';

export async function run({ api, executionDataset, executionLocale, getOption, rs, t }) {
  let result;
  const check = variableChecks({ executionDataset, getOption, t, executionLocale });
  const outcome = check.variable('outcomeVariable', 'dependent', { numeric: true });
  const firstValues = executionDataset.rows.map((row) => row[outcome.name]);
  let testInfo;
  let groups = [];
  if (getOption('ttestMode') === 'independent') {
    const grouping = check.variable('groupVariable', 'group');
    const groupValues = executionDataset.rows.map((r) => r[grouping.name]);
    const missingGroupRows = groupValues.filter((v) => v === null || v === undefined || v === '').length;
    groups = orderedLevels(grouping, groupValues);
    check.groups(grouping, 'group', groups, 'exactlyTwo');
    check.emptyGroups(grouping, 'group', outcome, groups, (value) => Number.isFinite(value));
    const isBlank = (value) => value === null || value === undefined || value === '';
    const vectors = groups.map((level) => executionDataset.rows
      .filter((r) => !isBlank(r[grouping.name]) && String(r[grouping.name]) === level).map((r) => r[outcome.name]));
    testInfo = runTTestAnalysis({
      mode: 'independent', firstValues: vectors[0], secondValues: vectors[1],
      mu: getOption('ttestMu'), alternative: getOption('ttestAlternative'), confLevel: getOption('ttestConfidence'),
      varEqual: getOption('method') === 'student',
    }, rs.tTest, rs);
    testInfo.missingGroupRows = missingGroupRows;
  } else if (getOption('ttestMode') === 'oneSample') {
    testInfo = runTTestAnalysis({
      mode: 'oneSample', firstValues,
      mu: getOption('ttestMu'), alternative: getOption('ttestAlternative'), confLevel: getOption('ttestConfidence'),
    }, rs.tTest, rs);
  } else {
    const paired = check.variable('pairedVariable', 'pairedWith', { numeric: true });
    const secondValues = executionDataset.rows.map((row) => row[paired.name]);
    testInfo = runTTestAnalysis({
      mode: 'paired', firstValues, secondValues,
      mu: getOption('ttestMu'), alternative: getOption('ttestAlternative'), confLevel: getOption('ttestConfidence'),
    }, rs.tTest, rs);
  }
  // Beside the t-test of differences, on request.
  if (getOption('ttestSignedTests') && testInfo.mode !== 'independent') {
    const paired = testInfo.mode === 'paired' ? executionDataset.variables.find((variable) => variable.id === getOption('pairedVariable')) : null;
    testInfo.signed = signedTests({ first: firstValues, second: paired ? executionDataset.rows.map((row) => row[paired.name]) : null, mu: Number(getOption('ttestMu')), alternative: getOption('ttestAlternative') }, api.tests);
  }
  result = { kind: 'test', groups, values: testInfo.values, testInfo };
  return result;
}
