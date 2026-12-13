export const AUDIT_LOG_LIMIT = 5000;
export const AUDIT_CHANGE_LIMIT = 10000;

function cloneAuditValue(value, seen = new WeakSet()) {
  if (value === undefined) return { __auditType: 'undefined' };
  if (typeof value === 'number' && !Number.isFinite(value)) {
    return { __auditType: 'number', value: String(value) };
  }
  if (typeof value === 'bigint') return { __auditType: 'bigint', value: String(value) };
  if (value instanceof Date) return { __auditType: 'date', value: value.toISOString() };
  if (value === null || typeof value !== 'object') return value;
  if (seen.has(value)) return { __auditType: 'circular' };
  seen.add(value);
  const cloned = Array.isArray(value)
    ? value.map((item) => cloneAuditValue(item, seen))
    : Object.fromEntries(Object.entries(value).map(([key, item]) => [key, cloneAuditValue(item, seen)]));
  seen.delete(value);
  return cloned;
}

function sameValue(before, after) {
  return JSON.stringify(cloneAuditValue(before)) === JSON.stringify(cloneAuditValue(after));
}

function descriptor(dataset) {
  return {
    id: dataset?.id ?? null,
    name: dataset?.name ?? '',
    revision: dataset?.revision ?? null,
    rowCount: dataset?.rows?.length ?? 0,
    columnCount: dataset?.variables?.length ?? 0,
  };
}

function randomId(timestamp) {
  return globalThis.crypto?.randomUUID?.() || `audit-${timestamp}-${Math.random().toString(36).slice(2)}`;
}

export function createDatasetAuditEntry(before, after, {
  action = 'edit',
  timestamp = Date.now(),
  id = randomId(timestamp),
  summary = {},
  maxChanges = AUDIT_CHANGE_LIMIT,
  rowDiff = null,
  metadataDiff = null,
  forceReplace = false,
} = {}) {
  if (!before || !after || !Array.isArray(before.rows) || !Array.isArray(after.rows)
    || !Array.isArray(before.variables) || !Array.isArray(after.variables)) {
    throw new TypeError('Audit entries require before and after datasets.');
  }
  if (!Number.isInteger(maxChanges) || maxChanges < 1) throw new RangeError('maxChanges must be a positive integer.');

  const changes = [];
  let totalChanges = 0;
  const push = (change) => {
    totalChanges += 1;
    if (changes.length < maxChanges) changes.push(change);
  };
  const beforeDescriptor = descriptor(before);
  const afterDescriptor = descriptor(after);
  const datasetReplaced = forceReplace || before.id !== after.id;

  if (datasetReplaced) {
    push({ type: 'dataset-replaced', before: beforeDescriptor, after: afterDescriptor });
  } else {
    const beforeRows = new Map(before.rows.map((row) => [row.__rowId, row]));
    const afterRows = new Map(after.rows.map((row) => [row.__rowId, row]));
    const beforeVariables = new Map(before.variables.map((variable) => [variable.id, variable]));
    const afterVariables = new Map(after.variables.map((variable) => [variable.id, variable]));
    const beforeRowIds = before.rows.map((row) => row.__rowId);
    const afterRowIds = after.rows.map((row) => row.__rowId);
    const beforeVariableIds = before.variables.map((variable) => variable.id);
    const afterVariableIds = after.variables.map((variable) => variable.id);

    if (!sameValue(beforeRowIds, afterRowIds)) {
      push({ type: 'row-order', before: cloneAuditValue(beforeRowIds), after: cloneAuditValue(afterRowIds) });
    }
    if (!sameValue(beforeVariableIds, afterVariableIds)) {
      push({ type: 'column-order', before: cloneAuditValue(beforeVariableIds), after: cloneAuditValue(afterVariableIds) });
    }

    const candidateRowIds = rowDiff && !rowDiff.unknown ? new Set(rowDiff.changedRowIds || []) : null;
    const candidateColumnIds = rowDiff && !rowDiff.unknown ? new Set(rowDiff.changedColumnIds || []) : null;
    const candidateMetadataIds = metadataDiff && !metadataDiff.unknown ? new Set(metadataDiff.changedMetadataIds || []) : null;

    for (const [rowId, row] of beforeRows) {
      if (candidateRowIds && !candidateRowIds.has(rowId)) continue;
      if (!afterRows.has(rowId)) push({ type: 'row-removed', rowId, before: cloneAuditValue(row), after: { __auditType: 'undefined' } });
    }
    for (const [rowId, row] of afterRows) {
      if (candidateRowIds && !candidateRowIds.has(rowId)) continue;
      if (!beforeRows.has(rowId)) push({ type: 'row-added', rowId, before: { __auditType: 'undefined' }, after: cloneAuditValue(row) });
    }

    for (const [variableId, variable] of beforeVariables) {
      if (!afterVariables.has(variableId)) {
        const values = before.rows.slice(0, maxChanges).map((row) => ({
          rowId: row.__rowId,
          value: cloneAuditValue(row[variable.name]),
        }));
        push({
          type: 'column-removed',
          variableId,
          variableName: variable.name,
          before: cloneAuditValue(variable),
          after: { __auditType: 'undefined' },
          values,
          valueCount: before.rows.length,
          valuesTruncated: before.rows.length > values.length,
        });
      }
    }
    for (const [variableId, variable] of afterVariables) {
      if (!beforeVariables.has(variableId)) {
        const values = after.rows.slice(0, maxChanges).map((row) => ({
          rowId: row.__rowId,
          value: cloneAuditValue(row[variable.name]),
        }));
        push({
          type: 'column-added',
          variableId,
          variableName: variable.name,
          before: { __auditType: 'undefined' },
          after: cloneAuditValue(variable),
          values,
          valueCount: after.rows.length,
          valuesTruncated: after.rows.length > values.length,
        });
      }
    }

    for (const [variableId, beforeVariable] of beforeVariables) {
      const afterVariable = afterVariables.get(variableId);
      if (!afterVariable) continue;
      const fields = [...new Set([...Object.keys(beforeVariable), ...Object.keys(afterVariable)])]
        .filter((field) => field !== 'id')
        .sort();
      if (candidateMetadataIds && !candidateMetadataIds.has(variableId)) continue;
      for (const field of fields) {
        const oldValue = beforeVariable[field];
        const newValue = afterVariable[field];
        if (!sameValue(oldValue, newValue)) {
          push({
            type: 'variable-metadata',
            variableId,
            variableName: afterVariable.name || beforeVariable.name,
            field,
            before: cloneAuditValue(oldValue),
            after: cloneAuditValue(newValue),
          });
        }
      }
    }

    for (const [rowId, beforeRow] of beforeRows) {
      if (candidateRowIds && !candidateRowIds.has(rowId)) continue;
      const afterRow = afterRows.get(rowId);
      if (!afterRow) continue;
      for (const [variableId, beforeVariable] of beforeVariables) {
        if (candidateColumnIds && !candidateColumnIds.has(variableId)) continue;
        const afterVariable = afterVariables.get(variableId);
        if (!afterVariable) continue;
        const oldValue = beforeRow[beforeVariable.name];
        const newValue = afterRow[afterVariable.name];
        if (!sameValue(oldValue, newValue)) {
          push({
            type: 'cell',
            rowId,
            variableId,
            variableName: afterVariable.name,
            before: cloneAuditValue(oldValue),
            after: cloneAuditValue(newValue),
          });
        }
      }
    }
  }

  if (!totalChanges) {
    push({ type: 'unclassified', before: beforeDescriptor, after: afterDescriptor });
  }
  return {
    id,
    action,
    timestamp,
    datasetId: after.id ?? null,
    fromRevision: before.revision ?? null,
    toRevision: after.revision ?? null,
    beforeDataset: beforeDescriptor,
    afterDataset: afterDescriptor,
    summary: cloneAuditValue(summary),
    totalChanges,
    truncated: totalChanges > changes.length,
    changes,
  };
}

export function appendDatasetAuditEntry(log, entry, { limit = AUDIT_LOG_LIMIT } = {}) {
  if (!Array.isArray(log)) throw new TypeError('Audit log must be an array.');
  if (!entry || typeof entry !== 'object' || !Array.isArray(entry.changes)) {
    throw new TypeError('Audit entry must contain a changes array.');
  }
  if (!Number.isInteger(limit) || limit < 1) throw new RangeError('Audit log limit must be a positive integer.');
  return [...log, cloneAuditValue(entry)].slice(-limit);
}
