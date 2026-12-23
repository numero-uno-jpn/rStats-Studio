export function mergeWorksheetRows(cells, variables, previousRows = []) {
  const previousById = new Map(previousRows.map((row) => [row.__rowId, row]));
  return cells.map((values) => {
    const rowId = values[0];
    const previous = previousById.get(rowId);
    const row = previous ? { ...previous } : { __rowId: rowId };
    row.__rowId = rowId;
    const importMeta = { ...(previous?.__importMeta || {}) };
    variables.forEach((variable, columnIndex) => {
      // A column made from others is computed, never read from the grid (which may still show its last values).
      if (variable.derivedFrom?.live) { row[variable.name] ??= null; return; }
      const rawValue = values[columnIndex + 1] ?? '';
      const value = rawValue === ''
        ? (variable.type === 'text' ? '' : null)
        : (['number', 'integer'].includes(variable.type)
          ? (Number.isFinite(Number(rawValue)) ? Number(rawValue) : String(rawValue))
          : String(rawValue));
      const previousValue = previous?.[variable.name] ?? null;
      if (!Object.is(value, previousValue)) delete importMeta[variable.id];
      row[variable.name] = value;
    });
    if (Object.keys(importMeta).length) row.__importMeta = importMeta;
    else delete row.__importMeta;
    return row;
  });
}
