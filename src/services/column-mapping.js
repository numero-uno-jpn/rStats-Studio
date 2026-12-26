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
 * The settings with column ids replaced: strings equal to a mapped id, also inside arrays; settings kept by column (level
 * orders, contrasts, the profiles of survival curves); the forms of the generated analyses. Other values are kept. Formulas:
 * services/formula-columns.js. Returns { options, changedKeys }.
 */
export function remapOptionColumns(options, mapping) {
  const changedKeys = [];
  const remap = (value) => {
    if (typeof value === 'string' && mapping.has(value)) return mapping.get(value);
    if (Array.isArray(value)) return value.map(remap);
    return value;
  };
  const byColumn = (object) => (object && typeof object === 'object' ? Object.fromEntries(Object.entries(object).map(([id, value]) => [mapping.get(id) ?? id, value])) : object);
  const formOf = (state) => ({
    ...state,
    values: Object.fromEntries(Object.entries(state.values ?? {}).map(([path, value]) => {
      if (!value || typeof value !== 'object' || !('column' in value || 'columns' in value)) return [path, value];
      return [path, { ...value, ...('column' in value ? { column: remap(value.column) } : {}), ...('columns' in value ? { columns: remap(value.columns) } : {}) }];
    })),
    slots: Object.fromEntries(Object.entries(state.slots ?? {}).map(([slot, ids]) => [slot, remap(ids)])),
    levels: byColumn(state.levels ?? {}),
  });
  const special = {
    regressionLevels: byColumn,
    coxLevels: byColumn,
    regressionContrasts: byColumn,
    coxSurvivalProfiles: (profiles) => (Array.isArray(profiles) ? profiles.map((profile) => ({ ...profile, values: byColumn(profile?.values) })) : profiles),
    generatedForms: (forms) => Object.fromEntries(Object.entries(forms ?? {}).map(([key, state]) => [key, state && typeof state === 'object' ? formOf(state) : state])),
  };
  const next = {};
  for (const [key, value] of Object.entries(options || {})) {
    const replaced = (special[key] ?? remap)(value);
    if (JSON.stringify(replaced) !== JSON.stringify(value)) changedKeys.push(key);
    next[key] = replaced;
  }
  return { options: next, changedKeys };
}
