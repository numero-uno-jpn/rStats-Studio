// The texts of the beginner guides (src/data/beginner-guides/), loaded per language when first needed.
import { guideLocale } from './beginner-guides.js';

const files = import.meta.glob('../data/beginner-guides/locales/*.json', { import: 'default' });

/** Map: concept id → texts, in one of the app's languages. */
export async function loadGuideTexts(locale) {
  const { entries } = await files[`../data/beginner-guides/locales/${guideLocale(locale)}.json`]();
  return new Map(entries.map((entry) => [entry.id, entry]));
}
