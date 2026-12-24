// The analyses as the "Analysis" dialog lists and searches them: name, note, search terms and descriptions.
import { COMMON_SECTIONS, PLACES, SAME_AS } from '../data/analysis-areas.js';
import { analysisCatalogue } from '../data/analysis-catalogue.js';
import { SEARCH_WORDS } from '../data/search-words.js';
import { bindingFor } from '../generated/catalog.js';
import { browserText } from '../i18n/analysis-browser.js';
import { analysisNeedMessages } from '../i18n/app-copy.js';
import { DEDICATED_GUIDES } from './beginner-guides.js';
import { DEDICATED_FUNCTIONS } from './method-references.js';

const dedicatedTerms = new Map(analysisCatalogue.flatMap((group) => group.methods.map(({ id, terms }) => [id, terms])));
// A function → the dedicated analysis that calls it.
const dedicatedOf = new Map(Object.entries(DEDICATED_FUNCTIONS).flatMap(([id, functions]) => functions.map((fn) => [fn, id])));
// Two words for the same thing, both in use: a term with one of them is found by the other too.
const SAME = [['標本サイズ', 'サンプルサイズ'], ['メタ解析', 'メタ分析'], ['メタアナリシス', 'メタ分析']];
const bothWords = (terms) => [...terms, ...SAME.flatMap(([word, other]) => terms.filter((term) => term.includes(word)).map((term) => term.replace(word, other)))];
// Every form of these starts from the result of another analysis.
const needsResult = ({ overloads }) => overloads.every(({ models }) => Object.keys(models ?? {}).length > 0);

function conceptsOf(id, byExport) {
  if (id.startsWith('rs:')) return byExport[id.slice(3)] ?? [];
  const guide = DEDICATED_GUIDES[id] ?? [];
  // Whatever the settings: the search is about the analysis as a whole.
  return [...new Set([...(typeof guide === 'function' ? guide({}) : guide), ...(DEDICATED_FUNCTIONS[id] ?? []).flatMap((fn) => byExport[fn] ?? [])])];
}

function noteOf(id, locale, t) {
  if (!id.startsWith('rs:')) return (analysisNeedMessages[locale] ?? analysisNeedMessages.en)[id] ?? '';
  const fn = id.slice(3);
  const own = browserText(locale, `note.${fn}`);
  if (own) return own;
  if (dedicatedOf.has(fn)) return browserText(locale, 'alsoIn', { name: t(dedicatedOf.get(fn)) });
  return needsResult(bindingFor(id)) ? browserText(locale, 'needsResult') : '';
}

/**
 * Every analysis, the common ones first, then in the order of the areas (which is also the order of equal matches).
 * @param {string} locale
 * @param {(id: string) => string} t the translator, for the names
 * @param {object} byExport src/data/beginner-guides/by-export.json
 * @param {Map<string, object>} guides concept id → texts (services/guide-texts.js); empty until loaded
 */
export function analysisItems(locale, t, byExport, guides) {
  const ordered = [...new Set([...COMMON_SECTIONS.filter((id) => dedicatedTerms.has(id)), ...COMMON_SECTIONS, ...PLACES.keys()])];
  const common = new Set([...COMMON_SECTIONS, ...dedicatedTerms.keys()]);
  return ordered.map((id) => {
    const binding = bindingFor(id);
    return {
      id,
      name: t(id),
      note: noteOf(id, locale, t),
      // Only its function's name finds it.
      ...(SAME_AS.has(id) ? { only: id.slice(3) } : {}),
      ...(common.has(id) ? { common: true } : {}),
      terms: bothWords([...(dedicatedTerms.get(id) ?? [binding.fn, ...Object.values(binding.terms ?? {}).flat()]), ...(SEARCH_WORDS.get(id) ?? [])]),
      texts: conceptsOf(id, byExport).map((concept) => guides.get(concept)).filter(Boolean)
        .flatMap(({ title, summary, question, whenToUse }) => [summary, question, title, ...(whenToUse ?? [])]),
    };
  });
}
