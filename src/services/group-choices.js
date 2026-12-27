// What the settings of the three forms for groups mean for the data at hand (docs/UI_SPECIFICATION.ja.md §86): the groups, how
// they are compared, whether they have an order, and the test that follows. The forms, the runs, the guides and the
// literature read it from here, so that the line "this test will run" and the test that runs are the same.
import { isOrderedWords, orderedLevels } from './data-definitions.js';
import { testOf } from './group-tests.js';

export const GROUP_SECTIONS = ['groups', 'repeated', 'one-sample'];
/** The settings read here. */
export const GROUP_SETTINGS = ['outcomeVariable', 'groupVariable', 'repeatedVariables', 'compareBy', 'groupsOrdered', 'controlGroup', 'method', 'anovaVarEqual', 'nonparametricTwoGroupTest'];

const columnsOf = (dataset, ids) => ids.map((id) => dataset.variables.find((variable) => variable.id === id)).filter(Boolean);
const isOrdinal = (column) => column?.role === 'ordinal';

/** Means of an ordered scale are not offered; `mean-always` is what cards from before 2026-12-27 have that compared them. */
export function comparedBy(columns, compareBy) {
  if (columns.some(isOrderedWords)) return 'rank';
  if (columns.some(isOrdinal)) return compareBy === 'mean-always' ? 'mean' : 'rank';
  return compareBy === 'rank' ? 'rank' : 'mean';
}

/** The setting that compares these columns by their means also where that is not offered: for what was chosen knowingly. */
export const meansOf = (columns) => (columns.some(isOrdinal) ? 'mean-always' : 'mean');

/**
 * { columns, levels, count, by, rankOnly, ordered, control, test } for a section and its settings.
 * levels: the groups, or the names of the measurements. ordered: only where three or more have an order. control: the
 * group the others are compared with ('' for none). test: see testOf (services/group-tests.js); null until enough is chosen.
 */
export function groupChoices(section, settings, dataset, rows = dataset.rows) {
  const paired = section === 'repeated';
  const columns = columnsOf(dataset, paired ? settings.repeatedVariables ?? [] : [settings.outcomeVariable]);
  const by = comparedBy(columns, settings.compareBy);
  const rankOnly = columns.some(isOrdinal);
  if (section === 'one-sample') return { columns, levels: [], count: 1, by, rankOnly, ordered: false, control: '', test: columns.length ? (by === 'mean' ? 'one-sample-t' : 'signed-rank') : null };
  const [grouping] = paired ? [] : columnsOf(dataset, [settings.groupVariable]);
  const levels = paired ? columns.map((column) => column.label || column.name) : grouping ? orderedLevels(grouping, rows.map((row) => row[grouping.name])) : [];
  const count = levels.length;
  // Until it is said, the scale of the column of the groups says whether they have an order.
  const wanted = settings.groupsOrdered === 'auto' ? isOrdinal(grouping) : settings.groupsOrdered === true;
  const ordered = count > 2 && wanted;
  const control = !paired && count > 2 && !ordered && levels.includes(String(settings.controlGroup ?? '')) ? String(settings.controlGroup) : '';
  // Dunnett's test takes the variances as equal, and so does the test of all groups beside it.
  const equal = count === 2 ? settings.method === 'student' : Boolean(settings.anovaVarEqual) || Boolean(control);
  return { columns, grouping, levels, count, by, rankOnly, ordered, control, equal,
    test: columns.length && (paired || grouping) ? testOf({ paired, count, by, ordered, equal, twoGroupTest: settings.nonparametricTwoGroupTest }) : null };
}
