// The name of a column as the worksheet shows it. Reading a file changes names such as "年齢 (歳)" to "年齢..歳." and keeps
// the file's own as the label; that one is shown. Other labels ("Age (years)" for "Age") are descriptions.

/** Whether a column's label is its name in the file, changed on import. */
export function isFileName({ name, label }) {
  if (!label || label === name) return false;
  const changed = label.replace(/[^\p{L}\p{M}\p{N}._]/gu, '.');
  return [changed, 'X' + changed].some((text) => name === text || (name.startsWith(text + '.') && /^\.\d+$/.test(name.slice(text.length))));
}

/** The name to show, unless another column has it too. */
export function columnTitle(variable, variables) {
  const shared = variables.some((item) => item.id !== variable.id && (item.label === variable.label || item.name === variable.label));
  return isFileName(variable) && !shared ? variable.label : variable.name;
}
