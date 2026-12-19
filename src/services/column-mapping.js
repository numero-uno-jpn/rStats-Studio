// Running a card's analysis on other data: the columns it used (by id, at the time it was made) are
// matched to columns of the current data, and the ids in its settings are replaced.

/** Map of the card's column ids → current column ids, matched by column name (unmatched ids are left out). */
export function columnMappingByName(record, dataset) {
  const created = record?.inputSnapshot?.dataset?.variables || [];
  const mapping = new Map();
  for (const variable of created) {
    const match = dataset?.variables?.find((current) => current.name === variable.name && !current.excluded);
    if (match) mapping.set(variable.id, match.id);
  }
  return mapping;
}

/**
 * The settings with column ids replaced (strings equal to a mapped id, also inside arrays). Other
 * values are kept. Returns { options, changedKeys }.
 */
export function remapOptionColumns(options, mapping) {
  const changedKeys = [];
  const remap = (value) => {
    if (typeof value === 'string' && mapping.has(value)) return mapping.get(value);
    if (Array.isArray(value)) return value.map(remap);
    return value;
  };
  const next = {};
  for (const [key, value] of Object.entries(options || {})) {
    const replaced = remap(value);
    if (JSON.stringify(replaced) !== JSON.stringify(value)) changedKeys.push(key);
    next[key] = replaced;
  }
  return { options: next, changedKeys };
}

// Settings whose formula uses v1, v2 … (the columns' positions): rebuilt after the columns change.
export const FORMULA_SECTIONS = { glm: 'buildGlmFormula', coxph: 'buildCoxFormula' };
