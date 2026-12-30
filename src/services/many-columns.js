// Tables with very many columns: how many are listed where, and how a column is found by its name. The numbers and the way
// a name matches are those of rStats-Sheets (src/taskpane/many-columns.js), so that both apps behave alike.
export const MANY_COLUMNS = 25; // more than this: chosen in a dialog of their own, or in a list with a search
export const FEW_CHOSEN = 10; // the chosen columns that a field lists
export const PAGE = 100; // the columns drawn at a time
// The most columns of a table that is read or made (the user, 2026-12-30): the worksheet draws every column, and one of
// 16 384 did not open within minutes. A saved work is opened whatever its size.
export const MAX_COLUMNS = 5000;

const plain = (text) => String(text ?? '').normalize('NFKC').toLowerCase();
/** Whether one of the names has every word of a search; upper and lower case, full and half width are alike. */
export function nameMatcher(search) {
  const words = plain(search).split(/\s+/).filter(Boolean);
  return (...names) => {
    if (!words.length) return true;
    const text = names.map(plain).join('\n');
    return words.every((word) => text.includes(word));
  };
}
