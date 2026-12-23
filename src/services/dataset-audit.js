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

/**
 * Create a privacy-preserving audit event. New events intentionally record
 * structural metadata and change counts only; cell contents, row objects,
 * before/after values, and value-label payloads are never copied.
 *
 * Older project files may still contain value-bearing audit events. They are
 * retained as imported historical records; this function does not rewrite or
 * silently delete them.
 */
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
  const push = (change, count = 1) => {
    totalChanges += count;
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

    // Only what is on both sides can have moved: added and removed lines are told of below.
    const moved = (one, other, inOne, inOther) => !sameValue(one.filter((id) => inOther.has(id)), other.filter((id) => inOne.has(id)));
    if (moved(beforeRowIds, afterRowIds, beforeRows, afterRows)) {
      push({ type: 'row-order', beforeCount: beforeRowIds.length, afterCount: afterRowIds.length });
    }
    if (moved(beforeVariableIds, afterVariableIds, beforeVariables, afterVariables)) {
      push({ type: 'column-order', beforeCount: beforeVariableIds.length, afterCount: afterVariableIds.length });
    }

    const candidateRowIds = rowDiff && !rowDiff.unknown ? new Set(rowDiff.changedRowIds || []) : null;
    const candidateColumnIds = rowDiff && !rowDiff.unknown ? new Set(rowDiff.changedColumnIds || []) : null;
    const candidateMetadataIds = metadataDiff && !metadataDiff.unknown ? new Set(metadataDiff.changedMetadataIds || []) : null;

    let removedRows = 0;
    let addedRows = 0;
    for (const rowId of beforeRows.keys()) {
      if ((!candidateRowIds || candidateRowIds.has(rowId)) && !afterRows.has(rowId)) removedRows += 1;
    }
    for (const rowId of afterRows.keys()) {
      if ((!candidateRowIds || candidateRowIds.has(rowId)) && !beforeRows.has(rowId)) addedRows += 1;
    }
    if (removedRows) push({ type: 'row-removed', count: removedRows }, removedRows);
    if (addedRows) push({ type: 'row-added', count: addedRows }, addedRows);

    const removedColumns = [...beforeVariables].filter(([id]) => !afterVariables.has(id)).map(([, variable]) => ({
      id: variable.id, name: variable.name, type: variable.type ?? null, role: variable.role ?? null,
    }));
    const addedColumns = [...afterVariables].filter(([id]) => !beforeVariables.has(id)).map(([, variable]) => ({
      id: variable.id, name: variable.name, type: variable.type ?? null, role: variable.role ?? null,
    }));
    if (removedColumns.length) push({ type: 'column-removed', columns: removedColumns }, removedColumns.length);
    if (addedColumns.length) push({ type: 'column-added', columns: addedColumns }, addedColumns.length);

    for (const [variableId, beforeVariable] of beforeVariables) {
      const afterVariable = afterVariables.get(variableId);
      if (!afterVariable || (candidateMetadataIds && !candidateMetadataIds.has(variableId))) continue;
      const fields = [...new Set([...Object.keys(beforeVariable), ...Object.keys(afterVariable)])]
        .filter((field) => field !== 'id')
        .sort()
        .filter((field) => !sameValue(beforeVariable[field], afterVariable[field]));
      if (fields.length) {
        push({
          type: 'variable-metadata',
          variableId,
          variableName: afterVariable.name || beforeVariable.name,
          fields,
        }, fields.length);
      }
    }

    let changedCells = 0;
    const affectedRows = new Set();
    const affectedColumns = new Set();
    for (const [rowId, beforeRow] of beforeRows) {
      if (candidateRowIds && !candidateRowIds.has(rowId)) continue;
      const afterRow = afterRows.get(rowId);
      if (!afterRow) continue;
      for (const [variableId, beforeVariable] of beforeVariables) {
        if (candidateColumnIds && !candidateColumnIds.has(variableId)) continue;
        const afterVariable = afterVariables.get(variableId);
        if (!afterVariable) continue;
        if (!sameValue(beforeRow[beforeVariable.name], afterRow[afterVariable.name])) {
          changedCells += 1;
          affectedRows.add(rowId);
          affectedColumns.add(variableId);
        }
      }
    }
    if (changedCells) {
      push({
        type: 'cell-changes',
        count: changedCells,
        affectedRowCount: affectedRows.size,
        affectedColumnCount: affectedColumns.size,
      }, changedCells);
    }
  }

  if (!totalChanges) push({ type: 'unclassified', before: beforeDescriptor, after: afterDescriptor });
  return {
    schemaVersion: 2,
    valuePolicy: 'metadata-only',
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
    truncated: totalChanges > changes.reduce((count, change) => count + (change.count || change.fields?.length || change.columns?.length || 1), 0),
    changes,
  };
}

function auditSearchText(entry) {
  const changeText = (entry.changes || []).map((change) => [
    change.type,
    change.variableName,
    change.variableId,
    change.field,
    Array.isArray(change.fields) ? change.fields.join(' ') : '',
    Array.isArray(change.columns)
      ? change.columns.map((column) => [column.name, column.type, column.role].filter(Boolean).join(' ')).join(' ')
      : '',
  ].filter(Boolean).join(' ')).join(' ');
  const summaryText = [
    Array.isArray(entry.summary?.changedColumnNames) ? entry.summary.changedColumnNames.join(' ') : '',
    Array.isArray(entry.summary?.changedVariableNames) ? entry.summary.changedVariableNames.join(' ') : '',
  ].filter(Boolean).join(' ');
  // Deliberately exclude row IDs and every before/after/cell value, including
  // values retained in imported legacy records.
  return [entry.action, summaryText, changeText].filter(Boolean).join(' ').toLocaleLowerCase();
}

export function filterDatasetAuditEntries(log, { query = '', action = 'all' } = {}) {
  if (!Array.isArray(log)) throw new TypeError('Audit log must be an array.');
  const normalizedQuery = String(query ?? '').trim().toLocaleLowerCase();
  return log.filter((entry) => {
    if (action && action !== 'all' && entry.action !== action) return false;
    if (!normalizedQuery) return true;
    return auditSearchText(entry).includes(normalizedQuery);
  });
}

export function appendDatasetAuditEntry(log, entry, { limit = AUDIT_LOG_LIMIT } = {}) {
  if (!Array.isArray(log)) throw new TypeError('Audit log must be an array.');
  if (!entry || typeof entry !== 'object' || !Array.isArray(entry.changes)) {
    throw new TypeError('Audit entry must contain a changes array.');
  }
  if (!Number.isInteger(limit) || limit < 1) throw new RangeError('Audit log limit must be a positive integer.');
  return [...log, cloneAuditValue(entry)].slice(-limit);
}
