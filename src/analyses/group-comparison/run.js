import { runAnovaAnalysis } from '../../services/anova-analysis.js';
import { runNonparametricAnalysis } from '../../services/nonparametric-analysis.js';
import { isOrderedWords, orderCodes, orderedLevels } from '../../services/data-definitions.js';
import { variableChecks } from '../require-variables.js';

const NONPARAMETRIC_NAMES = { wilcoxon: 'wilcoxonRankSum', 'brunner-munzel': 'brunnerMunzel', kruskal: 'kruskalWallis' };

export async function run({ api, executionDataset, executionLocale, executionSection, getOption, locale, rs, t }) {
  let result;
  const check = variableChecks({ executionDataset, getOption, t, executionLocale });
  // The rank tests also take an ordinal column of words: its categories count 1, 2, 3, … in their order.
  const chosen = executionDataset.variables.find((item) => item.id === getOption('outcomeVariable'));
  const ranked = executionSection === 'nonparametric' && isOrderedWords(chosen);
  const outcome = check.variable('outcomeVariable', 'dependent', { numeric: !ranked });
  if (ranked) check.orderSet(outcome, 'dependent');
  const valuesOf = () => (ranked ? orderCodes(outcome, executionDataset.rows.map((row) => row[outcome.name])) : executionDataset.rows.map((row) => row[outcome.name]));
  const grouping = check.variable('groupVariable', 'group');
  const levels = orderedLevels(grouping, executionDataset.rows.map((row) => row[grouping.name]));
  check.groups(grouping, 'group', levels, 'atLeastTwo');
  const isMeasured = (value) => value !== null && value !== undefined && value !== '' && (ranked || Number.isFinite(value));
  check.emptyGroups(grouping, 'group', outcome, levels, isMeasured);
  if (executionSection === 'anova') {
    const anova = runAnovaAnalysis({
      values: executionDataset.rows.map((row) => row[outcome.name]),
      groups: executionDataset.rows.map((row) => row[grouping.name]),
      varEqual: getOption('anovaVarEqual'),
      postHoc: getOption('anovaPostHoc'),
      levels: grouping.levels,
      confLevel: Number(getOption('ttestConfidence') ?? 0.95),
    }, api.tests, t, rs);
    result = { kind: 'anova', values: anova.values, groupSummary: anova.groupSummary, pairwise: anova.pairwise,
      sampleInfo: anova.sampleInfo, postHocChoice: anova.postHocChoice, varEqual: anova.varEqual, effects: anova.effects, confLevel: anova.confLevel };
  } else {
    const nonparametric = runNonparametricAnalysis({
      values: valuesOf(),
      groups: executionDataset.rows.map((row) => row[grouping.name]),
      twoGroupTest: getOption('nonparametricTwoGroupTest') ?? 'wilcoxon',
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
    }, api.tests, rs);
    result = {
      kind: 'formatted',
      values: nonparametric.values,
      detail: t(NONPARAMETRIC_NAMES[nonparametric.kind]),
      formatted: api.formatResult(nonparametric.values, locale.value),
      nonparametricInfo: { ...nonparametric.sampleInfo, kind: nonparametric.kind, alternative: nonparametric.alternative,
        ...(ranked ? { outcomeLevels: orderedLevels(outcome, executionDataset.rows.map((row) => row[outcome.name])) } : {}) },
      groupSummary: nonparametric.groupSummary,
      pairwise: nonparametric.pairwise,
      postHoc: nonparametric.postHoc,
    };
  }
  return result;
}
