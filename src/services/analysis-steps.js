// Which analyses come first and which go on from the result of another one (residuals, predictions, …), and how the
// "Analysis" dialog keeps them apart (docs/UI_SPECIFICATION.ja.md §38). Without Vue: other apps use it too.
import { searchKey } from './analysis-search.js';

const kindsOf = (spec) => (Array.isArray(spec) ? spec : spec.kinds ?? []);

/**
 * The results an analysis cannot do without, for each of its forms: [[the functions one result may come from, …], …].
 * null for one that can start from the data. A result among the options can be left out.
 */
export function neededResults({ overloads }) {
  const forms = overloads.map(({ models }) => Object.entries(models ?? {}).filter(([path]) => !path.startsWith('options.')).map(([, spec]) => kindsOf(spec)));
  return forms.every((results) => results.length) ? forms : null;
}

/** Whether the log has the results for one of the forms. `made`: the functions whose results it holds. */
export const isReady = (needs, made) => needs.some((results) => results.every((kinds) => kinds.some((fn) => made.has(fn))));

/** Two lists of a list of analyses, each in its order: `first` start from the data, `next` go on from a result. */
export function splitSteps(items, needsOf = ({ needs }) => needs) {
  return { first: items.filter((item) => !needsOf(item)), next: items.filter((item) => needsOf(item)) };
}

/** Whether a search goes on from the one before (typed further or shortened), so that the chosen list stays; another one starts with `first`. */
export function goesOn(query, before) {
  const [now, then] = [searchKey(query), searchKey(before)];
  return Boolean(now && then) && (now.startsWith(then) || then.startsWith(now));
}
