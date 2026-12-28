// The answers of the wizard kept until it is opened again (composables/useTestWizard.js), without the parts of the wizard
// that are loaded with its dialog. An order of categories holds only for the categories it was confirmed for.
import { orderedLevels } from '../data-definitions.js';

/** The key of a confirmed order: this and the id of the column. */
export const LEVELS = 'levels.';

/** The categories, in their order in the data, of the columns whose order was confirmed: { key: [level] }. */
export function categoriesAsked(answers, dataset) {
  return Object.fromEntries(Object.keys(answers).filter((key) => key.startsWith(LEVELS)).map((key) => {
    const variable = dataset.variables.find(({ id }) => id === key.slice(LEVELS.length));
    return [key, variable ? orderedLevels(variable, dataset.rows.map((row) => row[variable.name])) : []];
  }));
}

/** The answers without the orders of columns whose categories, or their order, have changed since: these are asked again. */
export function withCurrentOrders(answers, before, dataset) {
  const now = categoriesAsked(answers, dataset);
  const changed = Object.keys(now).filter((key) => JSON.stringify(now[key]) !== JSON.stringify(before[key]));
  if (!changed.length) return answers;
  return Object.fromEntries(Object.entries(answers).filter(([key]) => key !== 'test' && !changed.includes(key)));
}
