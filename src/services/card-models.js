// Cards that use the fitted model of another card (a generated analysis keeps the card's id in its form). What the model was is
// kept with the dependencies (`models`: [{ id, key }]), so that the card is out of date as soon as its model is, or was
// calculated again from other data or with other settings.
import { classifyCard, contentKey } from './analysis-signature.js';

/** The ids of the cards whose models a generated analysis with these settings uses. */
export function modelCardIds(section, options) {
  const values = options?.generatedForms?.[section]?.values ?? {};
  return [...new Set(Object.values(values).flatMap((value) => [value?.card, value?.cards].flat()).filter(Boolean))];
}
const idsOf = (record) => record.dependencies?.models?.map(({ id }) => id) ?? modelCardIds(record.section, record.options);

/** Stands for a card's result: the same data, settings, models, engine and output give the same key. */
export function resultKey(record) {
  // Cards from before signatures: the time of the calculation.
  if (!record.signature) return 'at:' + (record.updatedAt ?? record.createdAt ?? '');
  return contentKey([record.signature, record.options?.generatedForms?.[record.section] ?? null, record.dependencies?.models ?? null, record.engineVersion ?? null, record.result?.formattedByLocale?.en ?? null]);
}

/** What a card about to be calculated keeps of its models. */
export const modelsUsed = (ids, records) => ids.flatMap((id) => {
  const card = records.find((record) => record.id === id);
  return card ? [{ id, key: resultKey(card) }] : [];
});

/** Is the result of the model's card another one than the one this card was calculated with? */
export function modelReplaced(record, card) {
  const used = record.dependencies?.models?.find((item) => item.id === card.id);
  return used ? used.key !== resultKey(card)
    // Saved before the key was kept: a model calculated later is not the one used.
    : (card.updatedAt ?? card.createdAt ?? '') > (record.updatedAt ?? record.createdAt ?? '');
}

const visiting = new Set();
/** Is a model that the card used out of date now, or not the one it used? (A deleted card leaves the result as it is.) */
export function modelsChanged(record, dataset, records) {
  const ids = idsOf(record);
  if (!ids.length) return false;
  // Cards that refer to each other (only in a damaged file) are never up to date.
  if (visiting.has(record.id)) return true;
  visiting.add(record.id);
  try {
    return ids.some((id) => {
      const card = records.find((item) => item.id === id);
      if (!card) return false;
      if (modelReplaced(record, card)) return true;
      const { state } = classifyCard(card.status === 'running' ? { ...card, status: card.statusBeforeRun ?? 'stale' } : card, dataset, records);
      // A model made from other data can be used for predictions on these.
      return !['latest', 'otherData'].includes(state);
    });
  } finally {
    visiting.delete(record.id);
  }
}
