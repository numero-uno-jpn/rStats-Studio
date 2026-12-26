// The settings of an analysis as a report shows them: its own only (a card keeps those of all analyses), with the names of
// the columns instead of their IDs, and as they are called in the data in the formulas.
import { plainText } from './formula-words.js';
import { ownSettings } from './section-options.js';

const titleOf = (variable) => variable.label || variable.name;

/** `titles`: column ID → what to write for it. */
export function withTitles(value, titles) {
  if (typeof value === 'string') return titles.get(value) ?? plainText(value);
  if (Array.isArray(value)) return value.map((item) => withTitles(item, titles));
  if (!value || typeof value !== 'object') return value;
  return Object.fromEntries(Object.entries(value).map(([key, item]) => [titles.get(key) ?? plainText(key), withTitles(item, titles)]));
}

/** `dataset`: the current data, for columns that the card did not keep. */
export function reportOptions(record, dataset = null) {
  const own = ownSettings(record.section, record.options);
  const variables = [...(dataset?.variables ?? []), ...(record.inputSnapshot?.dataset?.variables ?? [])];
  return withTitles(own, new Map(variables.map((variable) => [variable.id, titleOf(variable)])));
}
