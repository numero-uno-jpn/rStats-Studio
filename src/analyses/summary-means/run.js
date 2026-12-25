import { directNames, directText } from '../../i18n/direct-entry.js';
import { runAnovaAnalysis } from '../../services/anova-analysis.js';
import { tableNames } from '../../services/count-table.js';
import { summaryGroups, summaryHint, valuesLike } from '../../services/summary-table.js';
import { runTTestAnalysis } from '../../services/ttest-analysis.js';
import { AnalysisInputError } from '../require-variables.js';

/** The tests of typed means, SDs and sizes: one group against a value, two groups, or three and more. */
export async function run({ api, executionLocale, getOption, rs, t }) {
  const table = getOption('directTable');
  const names = directNames(executionLocale, table.kind);
  const problem = summaryHint(table, directText(executionLocale), tableNames(table, names).rows);
  if (problem) throw new AnalysisInputError(problem);
  const groups = summaryGroups(table, names);
  const samples = groups.map(valuesLike);
  const typed = groups.map(({ mean, sd, n }) => ({ n, mean, sd }));
  // The interval of each mean, for the figure.
  const withIntervals = (confLevel) => groups.map((group, index) => ({ ...group, confInt: rs.tTest(samples[index], { confLevel }).confInt }));

  if (groups.length > 2) {
    const anova = runAnovaAnalysis({
      values: samples.flat(), groups: groups.flatMap(({ name, n }) => Array(n).fill(name)), levels: groups.map(({ name }) => name),
      varEqual: getOption('anovaVarEqual'), postHoc: getOption('anovaPostHoc'),
    }, api.tests, t, rs);
    return {
      kind: 'anova', values: anova.values, groupSummary: anova.groupSummary.map((item, index) => ({ ...item, ...typed[index] })), pairwise: anova.pairwise,
      sampleInfo: anova.sampleInfo, postHocChoice: anova.postHocChoice, varEqual: anova.varEqual, typedGroups: withIntervals(0.95), typedLevel: 0.95,
    };
  }
  const [mu, confLevel] = [getOption('ttestMu'), Number(getOption('ttestConfidence'))];
  const mode = groups.length === 1 ? 'oneSample' : 'independent';
  const info = runTTestAnalysis({
    mode, firstValues: samples[0], secondValues: samples[1] ?? [], mu, confLevel,
    alternative: getOption('ttestAlternative'), varEqual: getOption('method') === 'student',
  }, rs.tTest, rs);
  // Two groups: of the difference itself, whatever difference is tested. Its warnings are about the values made here.
  const effect = groups.length === 1 ? rs.cohensD(samples[0], undefined, { mu: Number(mu), ci: confLevel }) : rs.cohensD(samples[0], samples[1], { ci: confLevel });
  return {
    kind: 'test', groups: groups.map(({ name }) => name), values: info.values, testInfo: { ...info, summary: typed },
    effect: { value: effect.value, confInt: [effect.ciLow, effect.ciHigh], confLevel }, typedGroups: withIntervals(confLevel), typedLevel: confLevel,
  };
}
