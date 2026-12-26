// The names of columns within a formula: every analysis is calculated with them. The engine reads letters of any script, digits,
// "." and "_". Any other character is written by its code, as %20 is in an address: "weight (kg)" → weight_x20__x28_kg_x29_. The
// name depends on the column alone, two columns never share one, and plainText gives back what the user wrote.

// "_x20_" in a name of the data is itself escaped (its first "_"), so that it is not read as a space.
const CODE = '_x[1-9a-f][0-9a-f]*_';
const OUTSIDE = new RegExp(`[^\\p{L}\\p{N}._]|_(?=${CODE.slice(1)})`, 'gu');
const codeOf = (character) => `_x${character.codePointAt(0).toString(16)}_`;
// Words that a formula does not read as a name.
const RESERVED = /^(TRUE|FALSE|T|F|NULL|NA|NaN|Inf)$/;

/** A column's name → its name in formulas. */
export function formulaName(name) {
  const text = String(name);
  // A name begins with a letter: any other first character is escaped too, after a dot (one of the data's own is escaped).
  if (/^\p{L}/u.test(text) && !RESERVED.test(text)) return text.replace(OUTSIDE, codeOf);
  const [first = '', ...rest] = text;
  return `.${first && codeOf(first)}${rest.join('').replace(OUTSIDE, codeOf)}`;
}

/**
 * The name of a column made for one category of another ("group: B"), or, without a category, that of a column of categories to
 * which the engine adds each of them. ": " has a no-break space: no column of the data has it, and one name never begins another.
 */
export const categoryName = (name, category = '') => formulaName(`${name}:\u00a0${category}`);

/** A text with the names of the data instead of those of formulas. */
export const plainText = (text) => String(text)
  .replace(new RegExp(`(?<![\\p{L}\\p{N}._])\\.(?=${CODE})`, 'gu'), '')
  .replace(new RegExp(CODE, 'gu'), (code) => {
    const point = Number.parseInt(code.slice(2, -1), 16);
    return point <= 0x10ffff ? String.fromCodePoint(point) : code;
  });

/** One name, as the source of a regular expression with the flag u. */
export const NAME = '[\\p{L}.][\\p{L}\\p{N}._]*';
const PART = '[\\p{L}\\p{N}._]';
const escape = (text) => String(text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Whether a text has the name as a word of its own: "age" is not in "age2" or "mean.age". */
export const mentions = (text, name) => new RegExp(`(?<!${PART})${escape(name)}(?!${PART})`, 'u').test(text);
/** `factor(name)`, wherever it stands. */
export const factorOf = (name) => new RegExp(`(?<!${PART})factor\\s*\\(\\s*${escape(name)}\\s*\\)`, 'gu');
export const isFactor = (text, name) => factorOf(name).test(text);
/** A text with every word replaced by what `change` makes of it (undefined: as it is). */
export const changeWords = (text, change) => String(text).replace(new RegExp(`(?<!${PART})${NAME}`, 'gu'), (word) => change(word) ?? word);
