import { runAnovaAnalysis } from '../../services/anova-analysis.js';
import { runNonparametricAnalysis } from '../../services/nonparametric-analysis.js';

export async function run({ api, executionDataset, executionSection, getOption, locale, rs, t }) {
  let result;
  const outcome = executionDataset.variables.find((v) => v.id === getOption('outcomeVariable'));
  const grouping = executionDataset.variables.find((v) => v.id === getOption('groupVariable'));
  if (!outcome || !grouping || !['number', 'integer'].includes(outcome.type)) throw new Error(t('noNumeric'));
  const levels = [...new Set(executionDataset.rows.map((r) => r[grouping.name]).filter((v) => v !== null && v !== undefined && v !== ''))];
  if (levels.length < 2) throw new Error(t('needTwoGroups'));
  if (executionSection === 'anova') {
    const anova = runAnovaAnalysis({
      values: executionDataset.rows.map((row) => row[outcome.name]),
      groups: executionDataset.rows.map((row) => row[grouping.name]),
      varEqual: getOption('anovaVarEqual'),
      postHoc: getOption('anovaPostHoc'),
      levels: grouping.levels,
    }, api.tests, t, rs);
    result = { kind: 'anova', values: anova.values, groupSummary: anova.groupSummary, pairwise: anova.pairwise,
      sampleInfo: anova.sampleInfo, postHocChoice: anova.postHocChoice, varEqual: anova.varEqual };
  } else {
    const nonparametric = runNonparametricAnalysis({
      values: executionDataset.rows.map((row) => row[outcome.name]),
      groups: executionDataset.rows.map((row) => row[grouping.name]),
      alternative: getOption('nonparametricAlternative'),
      mu: getOption('nonparametricMu'),
      exact: getOption('nonparametricExact') === 'auto' ? null : getOption('nonparametricExact') === 'exact',
      correct: getOption('nonparametricCorrect') === 'true' ? true : getOption('nonparametricCorrect') === 'false' ? false : Number(getOption('nonparametricCorrect')),
      confInt: getOption('nonparametricConfInt'),
      confLevel: getOption('nonparametricConfLevel'),
      tolRoot: getOption('nonparametricTolRoot'),
      postHoc: getOption('nonparametricPostHoc'),
      pAdjustMethod: getOption('nonparametricAdjust'),
      nemenyiDist: getOption('nonparametricNemenyiDist'),
      levels: grouping.levels,
    }, api.tests);
    result = {
      kind: 'formatted',
      values: nonparametric.values,
      detail: t(nonparametric.kind === 'wilcoxon' ? 'wilcoxonRankSum' : 'kruskalWallis'),
      formatted: api.formatResult(nonparametric.values, locale.value),
      nonparametricInfo: { ...nonparametric.sampleInfo, kind: nonparametric.kind, alternative: nonparametric.alternative },
      groupSummary: nonparametric.groupSummary,
      pairwise: nonparametric.pairwise,
      postHoc: nonparametric.postHoc,
    };
  }
  return result;
}
