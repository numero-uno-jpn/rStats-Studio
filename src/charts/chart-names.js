// The names of single rows in a chart, and the room names take.

/** A column the user chose, or else the row numbers. */
export function namesOf(rows, variable) {
  return rows.map((row, index) => {
    const value = variable ? row[variable.name] : null;
    return value === null || value === undefined || value === '' ? String(index + 1) : String(value);
  });
}

const letterWidth = (letter) => (letter.charCodeAt(0) > 0x2e80 ? 1 : 0.58);

/** The width of a text in px, near enough to keep room for it. */
export const textWidth = (text, fontSize) => [...String(text)].reduce((sum, letter) => sum + letterWidth(letter), 0) * fontSize;

/** The widest of the names, at most `limit`. */
export const namesWidth = (names, fontSize, limit = Infinity) => Math.min(limit, names.reduce((widest, name) => Math.max(widest, textWidth(name, fontSize)), 0));

/** The name cut to a width, with "…"; empty where not even a letter fits. */
export function shortened(text, fontSize, width) {
  if (textWidth(text, fontSize) <= width) return String(text);
  let kept = '';
  let used = letterWidth('…') * fontSize;
  for (const letter of String(text)) {
    used += letterWidth(letter) * fontSize;
    if (used > width) break;
    kept += letter;
  }
  return kept ? `${kept}…` : '';
}

export const present = (value) => value !== null && value !== undefined && value !== '';
/** A number for a label: at most four figures, a real minus sign. */
export const shownNumber = (value) => String(Number.isInteger(value) ? value : Number(value.toPrecision(4))).replace('-', '−');
