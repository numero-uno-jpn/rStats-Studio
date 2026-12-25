// The encoding of a delimited file that is not Unicode. The bytes alone do not tell Japanese from Korean or Chinese, so the
// language of the screen decides; in English, or when the file cannot be of that language, the reader is asked
// (docs/UI_SPECIFICATION.ja.md §53).
const WESTERN = ['windows-1252'];
const OF_LANGUAGE = { ja: ['shift_jis', 'euc-jp'], ko: ['euc-kr'], zh: ['gb18030'], es: WESTERN, de: WESTERN, fr: WESTERN, 'pt-BR': WESTERN };

/** The encodings to choose from, with the language of each (null: the languages of western Europe). */
export const ENCODING_CHOICES = [['shift_jis', 'ja'], ['euc-jp', 'ja'], ['euc-kr', 'ko'], ['gb18030', 'zh-Hans'], ['big5', 'zh-Hant'], ['windows-1252', null]];

const isUnicode = (encoding) => !encoding || /^utf-/i.test(encoding);
function fits(bytes, encoding) {
  try { new TextDecoder(encoding, { fatal: true }).decode(bytes); return true; } catch { return false; }
}
// What the reader says when it guessed: said on the screen in its own words, or settled by the language.
const GUESS = /is not valid UTF-8|is not UTF-8/;
const withoutGuess = (result) => ({ ...result, warnings: (result.warnings ?? []).filter((warning) => !GUESS.test(warning)) });

/**
 * A delimited file in the encoding meant. `first`: as the reader guessed it; `read(encoding)` reads it again; `asked`: the
 * encoding given in the settings. Returns { result, encoding, choose }: `encoding` when it is another than the reader's own
 * guess, `choose` when the encoding is to be offered for choice.
 */
export function readInLanguage(bytes, first, { asked, locale = 'en', read }) {
  if (asked !== undefined) return { result: first, choose: !isUnicode(first.encoding) };
  if (isUnicode(first.encoding)) return { result: first, choose: false };
  const own = OF_LANGUAGE[locale] ?? [];
  const guess = first.encoding.toLowerCase();
  const encoding = own.includes(guess) && fits(bytes, guess) ? guess : own.find((item) => fits(bytes, item));
  if (!encoding) return { result: withoutGuess(first), choose: true };
  return encoding === guess ? { result: withoutGuess(first), choose: false } : { result: read(encoding), encoding, choose: false };
}
