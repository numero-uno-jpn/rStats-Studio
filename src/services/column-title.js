// The name of a column as the worksheet shows it. Reading a file changes names such as "年齢 (歳)" to "年齢..歳." and keeps
// the file's own as the label; that one is shown. Other labels ("Age (years)" for "Age") are descriptions.

/** Whether a column's label is its name in the file, changed on import. */
export function isFileName({ name, label }) {
  if (!label || label === name) return false;
  const changed = label.replace(/[^\p{L}\p{M}\p{N}._]/gu, '.');
  return [changed, 'X' + changed].some((text) => name === text || (name.startsWith(text + '.') && /^\.\d+$/.test(name.slice(text.length))));
}

/** The names to show, by the ID of the column: read once for all columns, as looking through all of them for each takes
 * minutes in a table with thousands. A name that another column has too is not shown. */
export function columnTitles(variables) {
  const owners = new Map(); // a name or a label → the IDs of the columns that have it (two are enough to know)
  const own = (text, id) => {
    const ids = owners.get(text);
    if (!ids) owners.set(text, [id]); else if (ids.length < 2 && ids[0] !== id) ids.push(id);
  };
  for (const { id, name, label } of variables) { own(name, id); own(label, id); }
  return new Map(variables.map((variable) => [variable.id, isFileName(variable) && owners.get(variable.label).length < 2 ? variable.label : variable.name]));
}
export const columnTitle = (variable, variables) => columnTitles(variables).get(variable.id) ?? variable.name;
