// What the (i) of a generated field says. In this order: Studio's own text (i18n/options/generated-help.js), then rstats-ui's,
// with the names of the choices in place of their code words, unless it only repeats the label (docs/UI_SPECIFICATION.ja.md §61).
import { adviceOf, generatedHelpOf, helpText } from '../i18n/options/generated-help.js';

// Settings inside a group that have the name of another one of the function: their entries have the whole path.
const INNER = new Set(['structTS.optimControl.type', 'smoothSpline.controlSpar.tol']);
const QUOTES = { ja: ['「', '」'], zh: ['“', '”'], ko: ['‘', '’'], es: ['«', '»'], de: ['„', '“'], fr: ['« ', ' »'] };
const escaped = (text) => text.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
// Letters and digits only, without the articles and the Japanese copula: what is left of a text that says no more than a label.
const bare = (text) => text.toLowerCase().replace(/(です|である)(?=[。.\s]|$)/gu, '').replace(/^(the|an?|el|la|los|las|le|les|l['’]|der|die|das|o|os|as)\s+/u, '').replace(/[^\p{L}\p{N}]/gu, '');

/** rstats-ui's text with the choices called as they are in the field. */
export function withChoiceNames(text, choices, locale) {
  const [open, close] = QUOTES[locale] ?? ['“', '”'];
  return choices.reduce((result, { value, label }) => (String(label) === String(value) || typeof value !== 'string' ? result
    : result.replace(new RegExp(`\`"${escaped(value)}"\`|"${escaped(value)}"|\`${escaped(value)}\``, 'g'), () => `${open}${label}${close}`)), text);
}

/**
 * @param choices those of choiceNames() ({ value, label, note })
 * @returns {{ what: string, advice: string, choices: { value, name: string, note: string }[], own: boolean }}
 */
export function helpOf(control, fn, locale, choices = []) {
  const path = `${fn}.${control.path.replace('options.', '')}`;
  const field = INNER.has(path) ? path : `${fn}.${control.path.split('.').at(-1)}`;
  const entry = generatedHelpOf(field);
  const what = helpText(entry?.what, locale);
  const own = Boolean(what);
  const text = own ? what : withChoiceNames(control.help ?? '', choices, locale);
  const explained = choices.map(({ value, label, note }) => ({ value, name: label, note: (own && entry.choices ? helpText(entry.choices[value], locale) : note) ?? '' })).filter((choice) => choice.note);
  return { what: bare(text) === bare(control.label ?? '') ? '' : text, advice: ((own || choices.length > 2) && helpText(adviceOf(field), locale)) || '', choices: explained, own };
}
