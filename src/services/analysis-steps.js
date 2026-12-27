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

// Comparisons that begin with a model of one kind; the others they take can only be compared with it.
const BEGINS_WITH = { coxmeAnova: 'coxme', glmerAnova: 'glmer', clmmAnova: 'clmm' };
/**
 * The analyses a result of this function can be used in: [{ section, key, path }]. `key`: the form that takes it; `path`: its
 * field, or null where two equal fields take such a result and the reader has to say which is which (`fit` comes before those it is compared with).
 */
export function usesOf(made, bindings) {
  return bindings.filter(({ fn }) => !BEGINS_WITH[fn] || BEGINS_WITH[fn] === made).flatMap((binding) => {
    for (const { key, id, models } of binding.overloads) {
      const paths = Object.entries(models ?? {}).filter(([, spec]) => kindsOf(spec).includes(made)).map(([path]) => path);
      if (paths.length) return [{ section: `rs:${binding.fn}`, key: key ?? id, path: paths.length === 1 ? paths[0] : paths.find((path) => path === 'fit') ?? null }];
    }
    return [];
  });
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
