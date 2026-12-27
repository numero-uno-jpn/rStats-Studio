// Until 2026-12-27 the tests of groups were three analyses: `ttests`, `anova` and `nonparametric`. Their cards are read as those of
// `groups`, `repeated` and `one-sample` (docs/UI_SPECIFICATION.ja.md §86): only the settings are written in the new way. The
// result, the columns it depends on and its signature stay, so that a card is as up to date as it was.
// A day later the order, the control and `none` for the pairs became one setting, what is asked (`groupsGoal`).
import { comparedBy, pairMethod } from './group-choices.js';

const OLD = ['ttests', 'anova', 'nonparametric'];
const isOld = (section) => OLD.includes(section);

const targetOf = (section, options) => (section !== 'ttests' ? 'groups' : { oneSample: 'one-sample', paired: 'repeated' }[options?.ttestMode] ?? 'groups');

const PAIRS = ['anovaPostHoc', 'nonparametricPostHoc', 'repeatedMeanPostHoc', 'repeatedRankPostHoc'];
/** The settings with what is asked as one of them. `control`: whether a control took part; one left from other columns did not count. */
function withGoal(section, options, { variables = [], control = Boolean(options?.controlGroup) } = {}) {
  if (!['groups', 'repeated'].includes(section) || !options || Object.hasOwn(options, 'groupsGoal')) return options;
  const { groupsOrdered, ...rest } = options;
  const paired = section === 'repeated';
  const has = (ids) => variables.filter(({ id }) => ids.includes(id));
  const scale = !paired && groupsOrdered === 'auto' && has([rest.groupVariable]).some(({ role }) => role === 'ordinal');
  const byRank = comparedBy(has(paired ? rest.repeatedVariables ?? [] : [rest.outcomeVariable]), rest.compareBy) === 'rank';
  const method = rest[paired ? (byRank ? 'repeatedRankPostHoc' : 'repeatedMeanPostHoc') : byRank ? 'nonparametricPostHoc' : 'anovaPostHoc'];
  const groupsGoal = groupsOrdered === true ? 'trend' : scale ? 'auto' : control && !paired ? 'control' : method === 'none' ? 'overall' : groupsOrdered === 'auto' ? 'auto' : 'pairs';
  return { ...rest, ...Object.fromEntries(PAIRS.filter((name) => rest[name] === 'none').map((name) => [name, pairMethod(name)])), groupsGoal };
}

/** The settings of an old analysis as those of the new one; `variables`: the columns of the data it was made from. */
function newSettings(section, options, variables = []) {
  const { repeatedVariables: _none, ...rest } = options ?? {};
  const target = targetOf(section, options);
  const ids = target === 'repeated' ? [rest.outcomeVariable, rest.pairedVariable].filter(Boolean) : [rest.outcomeVariable];
  const ordinal = variables.some(({ id, role }) => ids.includes(id) && role === 'ordinal');
  const filters = rest.analysisRowFilters;
  return {
    ...rest,
    // Means of an ordered scale were allowed then: a card keeps them (services/group-choices.js).
    compareBy: section === 'nonparametric' ? 'rank' : ordinal ? 'mean-always' : 'mean',
    groupsOrdered: false, controlGroup: '',
    ...(target === 'repeated' ? { repeatedVariables: ids } : {}),
    // Two groups are compared by the t-test now, which is that analysis of variance: F = t², the same p-value.
    ...(section === 'anova' ? { method: rest.anovaVarEqual ? 'student' : 'welch', ttestMu: 0, ttestAlternative: 'two.sided', ttestConfidence: 0.95 } : {}),
    // Before 0.4 there was one test of two groups by ranks.
    ...(section === 'nonparametric' ? { nonparametricTwoGroupTest: rest.nonparametricTwoGroupTest ?? 'wilcoxon' } : {}),
    ...(filters?.[section] ? { analysisRowFilters: { ...Object.fromEntries(Object.entries(filters).filter(([name]) => !isOld(name))), [target]: filters[section] } } : {}),
  };
}

export function withGroupSection(block) {
  const variables = block?.inputSnapshot?.dataset?.variables;
  const next = isOld(block?.section) ? { ...block, section: targetOf(block.section, block.options), options: newSettings(block.section, block.options, variables) } : block;
  const options = withGoal(next?.section, next?.options, { variables, control: next?.result ? Boolean(next.result.control) : undefined });
  return options === next?.options ? next : { ...next, options };
}

/** What a browser tab keeps of the forms: the page that was open, and the settings of all of them. */
export function withGroupView(view) {
  const { options } = view ?? {};
  const open = [view?.section, view?.lastAnalysisSection].find(isOld);
  const read = (section) => (isOld(section) ? targetOf(section, options) : section);
  const left = view?.leftAnalysis;
  if (!open && !isOld(left?.section)) {
    if (!Object.hasOwn(options ?? {}, 'groupsOrdered')) return view;
    const goal = withGoal([view?.section, view?.lastAnalysisSection].includes('repeated') ? 'repeated' : 'groups', options);
    return { ...view, options: goal };
  }
  return { ...view, section: read(view.section), lastAnalysisSection: read(view.lastAnalysisSection), ...(left ? { leftAnalysis: { ...left, section: read(left.section) } } : {}),
    ...(open && options ? { options: withGoal(targetOf(open, options), newSettings(open, options)) } : {}) };
}
