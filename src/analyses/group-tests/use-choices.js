// What the three forms for groups share: the choices as the data at hand allow them (services/group-choices.js), and the
// settings whose value on the screen is not simply the stored one.
import { computed, inject } from 'vue';
import { optionText } from '../../i18n/options/index.js';
import { resultTableText } from '../../i18n/result-tables.js';
import { groupChoices, GROUP_SETTINGS } from '../../services/group-choices.js';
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
  const ordered = computed({ get: () => choices.value.ordered, set: (value) => { analysisOptionRefs.groupsOrdered.value = value; } });
  const testName = computed(() => (choices.value.test ? T.value('test.' + choices.value.test) : ''));
  return { ...context, O, T, choices, by, byValues, ordered, testName };
}
