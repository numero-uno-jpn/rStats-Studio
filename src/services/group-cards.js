// Until 2026-12-27 the tests of groups were three analyses: `ttests`, `anova` and `nonparametric`. Their cards are read as those of
// `groups`, `repeated` and `one-sample` (docs/UI_SPECIFICATION.ja.md §86): only the settings are written in the new way. The
// result, the columns it depends on and its signature stay, so that a card is as up to date as it was.
const OLD = ['ttests', 'anova', 'nonparametric'];
const isOld = (section) => OLD.includes(section);

const targetOf = (section, options) => (section !== 'ttests' ? 'groups' : { oneSample: 'one-sample', paired: 'repeated' }[options?.ttestMode] ?? 'groups');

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
  if (!isOld(block?.section)) return block;
  return { ...block, section: targetOf(block.section, block.options), options: newSettings(block.section, block.options, block.inputSnapshot?.dataset?.variables) };
}

/** What a browser tab keeps of the forms: the page that was open, and the settings of all of them. */
export function withGroupView(view) {
  const { options } = view ?? {};
  const open = [view?.section, view?.lastAnalysisSection].find(isOld);
  const read = (section) => (isOld(section) ? targetOf(section, options) : section);
  const left = view?.leftAnalysis;
  if (!open && !isOld(left?.section)) return view;
  return { ...view, section: read(view.section), lastAnalysisSection: read(view.lastAnalysisSection), ...(left ? { leftAnalysis: { ...left, section: read(left.section) } } : {}),
    ...(open && options ? { options: newSettings(open, options) } : {}) };
}
