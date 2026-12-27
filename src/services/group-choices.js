// What the settings of the three forms for groups mean for the data at hand (docs/UI_SPECIFICATION.ja.md §86): the groups, how
// they are compared, what is asked about them, and the test that follows. The forms, the runs, the guides and the
// literature read it from here, so that the line "this test will run" and the test that runs are the same.
import { isOrderedWords, orderedLevels } from './data-definitions.js';
import { testOf } from './group-tests.js';

export const GROUP_SECTIONS = ['groups', 'repeated', 'one-sample'];
/** The settings read here. */
export const GROUP_SETTINGS = ['outcomeVariable', 'groupVariable', 'repeatedVariables', 'compareBy', 'groupsGoal', 'controlGroup', 'repeatedControl', 'method', 'anovaVarEqual', 'nonparametricTwoGroupTest'];

const columnsOf = (dataset, ids) => ids.map((id) => dataset.variables.find((variable) => variable.id === id)).filter(Boolean);
const isOrdinal = (column) => column?.role === 'ordinal';

/** What can be asked about three or more groups or measurements; one of them at a time. */
export const GROUP_GOALS = ['pairs', 'control', 'trend', 'overall'];
/** From this many pairs on, comparing with one group is pointed out. */
export const MANY_PAIRS = 10;

/** The method that compares all pairs; `none` is left only by other forms that share the setting. */
export const pairMethod = (name, value) => (value && value !== 'none' ? value : { anovaPostHoc: 'games-howell', nonparametricPostHoc: 'dunn', repeatedMeanPostHoc: 't', repeatedRankPostHoc: 'signed-rank' }[name]);

/** Means of an ordered scale are not offered; `mean-always` is what cards from before 2026-12-27 have that compared them. */
export function comparedBy(columns, compareBy) {
  if (columns.some(isOrderedWords)) return 'rank';
  if (columns.some(isOrdinal)) return compareBy === 'mean-always' ? 'mean' : 'rank';
  return compareBy === 'rank' ? 'rank' : 'mean';
}

/** The setting that compares these columns by their means also where that is not offered: for what was chosen knowingly. */
export const meansOf = (columns) => (columns.some(isOrdinal) ? 'mean-always' : 'mean');

/**
 * { columns, levels, count, by, rankOnly, goal, ordered, control, controlOpen, comparisons, test } for a section and its settings.
 * levels: the groups, or the names of the measurements. goal: one of GROUP_GOALS, null for fewer than three. ordered: the goal is
 * the trend. control: the group (or the ID of the column) the others are compared with, '' for none; controlOpen: it is asked
 * for, but not chosen or no longer among the data. comparisons: how many pairs are compared after the test of all.
 * test: see testOf (services/group-tests.js); null until enough is chosen.
 */
export function groupChoices(section, settings, dataset, rows = dataset.rows) {
  const paired = section === 'repeated';
  const columns = columnsOf(dataset, paired ? settings.repeatedVariables ?? [] : [settings.outcomeVariable]);
  const by = comparedBy(columns, settings.compareBy);
  const rankOnly = columns.some(isOrdinal);
  if (section === 'one-sample') return { columns, levels: [], count: 1, by, rankOnly, goal: null, ordered: false, control: '', controlOpen: false, comparisons: 0, test: columns.length ? (by === 'mean' ? 'one-sample-t' : 'signed-rank') : null };
  const [grouping] = paired ? [] : columnsOf(dataset, [settings.groupVariable]);
  const levels = paired ? columns.map((column) => column.label || column.name) : grouping ? orderedLevels(grouping, rows.map((row) => row[grouping.name])) : [];
  const count = levels.length;
  // Until it is said, groups that have an order by the scale of their column are asked about a trend.
  const wanted = GROUP_GOALS.includes(settings.groupsGoal) ? settings.groupsGoal : isOrdinal(grouping) ? 'trend' : 'pairs';
  const goal = count > 2 ? wanted : null;
  const ordered = goal === 'trend';
  const chosen = String((paired ? settings.repeatedControl : settings.controlGroup) ?? '');
  const control = goal === 'control' && (paired ? columns.map(({ id }) => id) : levels).includes(chosen) ? chosen : '';
  const controlOpen = goal === 'control' && !control;
  const comparisons = goal === 'pairs' ? (count * (count - 1)) / 2 : goal === 'control' ? count - 1 : 0;
  // Dunnett's test takes the variances as equal, and so does the test of all groups beside it.
  const equal = count === 2 ? settings.method === 'student' : Boolean(settings.anovaVarEqual) || (!paired && goal === 'control');
  return { columns, grouping, levels, count, by, rankOnly, goal, ordered, control, controlOpen, comparisons, equal,
    test: columns.length && (paired || grouping) ? testOf({ paired, count, by, ordered, equal, twoGroupTest: settings.nonparametricTwoGroupTest }) : null };
}

/** For the guides and the literature: no method for the pairs where they are not asked about, the one in use against a reference. */
export const pairsAsked = (choices) => (!choices?.goal || choices.goal === 'pairs' ? {} : { anovaPostHoc: 'none', nonparametricPostHoc: 'none',
  ...(choices.goal === 'control' ? { repeatedMeanPostHoc: 't', repeatedRankPostHoc: 'signed-rank' } : { repeatedMeanPostHoc: 'none', repeatedRankPostHoc: 'none' }) });
