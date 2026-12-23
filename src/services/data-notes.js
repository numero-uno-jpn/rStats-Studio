// Notes of a result about its data: `result.dataNotes` is [{ key, values }], put into words in the language it is read in.
import { dataNoteTemplate } from '../i18n/data-notes.js';

const SHOWN = 20;

/** The note of a list of names or numbers; a long list is cut, with the number of all in it. */
export const listNote = (key, items) => ({ key, values: { names: items.slice(0, SHOWN).join(', ') + (items.length > SHOWN ? `, … (${items.length})` : '') } });

export function dataNoteTexts(result, locale) {
  return (Array.isArray(result?.dataNotes) ? result.dataNotes : [])
    .map(({ key, values = {} }) => dataNoteTemplate(key, locale).replace(/\{(\w+)\}/g, (_, name) => values[name] ?? '')).filter(Boolean);
}
