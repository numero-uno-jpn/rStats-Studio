// What the three forms for groups share: the choices as the data at hand allow them (services/group-choices.js), and the
// settings whose value on the screen is not simply the stored one.
import { computed, inject } from 'vue';
import { optionText } from '../../i18n/options/index.js';
import { resultTableText } from '../../i18n/result-tables.js';
import { groupChoices, GROUP_SETTINGS, MANY_PAIRS, pairMethod } from '../../services/group-choices.js';
import { ADJUSTMENTS } from './table.js';
import { usedRows } from '../../services/used-rows.js';

export function useGroupChoices(section) {
  const context = inject('analysisContext');
  const { analysisOptionRefs, dataset, locale } = context;
  const O = computed(() => optionText(locale.value));
  const T = computed(() => resultTableText(locale.value));
  const settings = computed(() => Object.fromEntries(GROUP_SETTINGS.map((name) => [name, analysisOptionRefs[name].value])));
  const choices = computed(() => groupChoices(section, settings.value, dataset.value, usedRows(dataset.value)));
  // `mean-always`: a card from before ordered scales were compared by ranks only keeps its means until ranks are chosen.
  const kept = computed(() => choices.value.rankOnly && analysisOptionRefs.compareBy.value === 'mean-always');
  const by = computed({ get: () => choices.value.by, set: (value) => { analysisOptionRefs.compareBy.value = value === 'mean' && kept.value ? 'mean-always' : value; } });
  const byValues = computed(() => (choices.value.rankOnly && !kept.value ? ['rank'] : ['mean', 'rank']));
  const goal = computed({ get: () => choices.value.goal, set: (value) => { analysisOptionRefs.groupsGoal.value = value; } });
  const testName = computed(() => (choices.value.test ? T.value('test.' + choices.value.test) : ''));
  // The comparisons that follow the test of all, with how many there are.
  const method = computed(() => {
    const [paired, mean, control] = [section === 'repeated', by.value === 'mean', goal.value === 'control'];
    const value = (name) => pairMethod(name, analysisOptionRefs[name].value);
    const named = (words, adjust) => (ADJUSTMENTS[adjust] ? `${words} (${ADJUSTMENTS[adjust]})` : words);
    if (paired) {
      const pairs = control ? (mean ? 't' : 'signed-rank') : value(mean ? 'repeatedMeanPostHoc' : 'repeatedRankPostHoc');
      return named(T.value('repeatedPairs.' + pairs), pairs === 'nemenyi' ? '' : analysisOptionRefs.repeatedAdjust.value);
    }
    if (control) return mean ? T.value('control.dunnett') : named(T.value('control.' + analysisOptionRefs.controlTest.value), analysisOptionRefs.controlTest.value === 'dunn' ? 'holm' : '');
    if (mean) return context.t(value('anovaPostHoc') === 'tukey' ? 'anovaTukey' : 'anovaGamesHowell');
    const [pairs, adjust] = [value('nonparametricPostHoc'), analysisOptionRefs.nonparametricAdjust.value];
    return named(T.value('posthoc.' + pairs), pairs === 'nemenyi' ? '' : adjust === 'auto' ? (pairs === 'dunn' ? 'holm' : '') : adjust);
  });
  const plan = computed(() => {
    const { comparisons, controlOpen } = choices.value;
    if (!testName.value || controlOpen) return [];
    return [O.value('groups.willRun', { test: testName.value }),
      ...(comparisons ? [O.value(goal.value === 'control' ? 'groups.thenControl' : 'groups.thenPairs', { n: comparisons, method: method.value })] : []),
      ...(goal.value === 'pairs' && comparisons >= MANY_PAIRS ? [O.value('groups.manyPairs', { n: comparisons })] : [])];
  });
  return { ...context, O, T, choices, by, byValues, goal, plan };
}
