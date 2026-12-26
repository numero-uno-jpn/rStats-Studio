// From a mixed model to the means of its groups and their comparisons: what the button at its result opens.
import { bindingFor } from '../generated/catalog.js';
import { formulaNames } from '../generated/form-state.js';
import { isByHand } from '../generated/model-parts.js';

const MODELS = ['rs:lmer', 'rs:glmer'];
export const COMPARISON_SECTION = 'rs:emmeans';

/** The groups that can be compared in the model of a card: its predictors that are categories; null when there is nothing to offer. */
export function comparedFactors(record, dataset) {
  if (!MODELS.includes(record?.section) || !record.result?.values || record.comparison || record.draft) return null;
  const state = record.options?.generatedForms?.[record.section];
  const overload = bindingFor(record.section)?.overloads.find(({ id }) => id === state?.overloadId);
  // A formula written by hand: the reader chooses.
  if (!overload?.formula || isByHand(state, overload, formulaNames(dataset.variables), dataset)) return [];
  const ids = Object.entries(overload.formula.slots).filter(([, slot]) => slot.role === 'predictor').flatMap(([name]) => state.slots?.[name] ?? []);
  const factors = ids.map((id) => dataset.variables.find((variable) => variable.id === id))
    .filter((variable) => variable && (!['number', 'integer'].includes(variable.type) || ['nominal', 'ordinal'].includes(variable.role)));
  return factors.length ? factors : null;
}
