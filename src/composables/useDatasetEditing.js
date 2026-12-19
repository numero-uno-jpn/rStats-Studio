import { defaultNumericRole } from '../services/column-role.js';
import { computed, ref, toRaw } from 'vue';
import { appendDatasetAuditEntry, createDatasetAuditEntry, filterDatasetAuditEntries } from '../services/dataset-audit.js';
import { diffVariableMetadata, diffWorksheetRows } from '../services/analysis-dependencies.js';
import { recordDatasetChange, redoDatasetChange, undoDatasetChange } from '../services/dataset-history.js';
import { compileRowExpression, parseRowFilter } from '../services/row-filter.js';
import { notify } from './useNotifications.js';
import { cardStatusMessages, uiMessages, worksheetEditMessages } from '../i18n/app-copy.js';
import { latestUndoId, recordUndo, redo, registerUndoDomain, undo, undoIfLatest, updateLatestUndo } from './useUndoHistory.js';

const fill = (text, values) => text.replace(/\{(\w+)\}/g, (match, key) => values[key] ?? match);

/**
 * Dataset editing: committing changes (with undo/redo history and the audit log),
 * worksheet and variable edits. App owns the dataset ref and passes it in; Notebook
 * invalidation goes through markBlocksStale/scheduleRecalculation.
 */
export function useDatasetEditing(ctx) {
  const {
    dataset, markBlocksStale, notebookCopy, scheduleRecalculation, section, selectedVariable,
    selectedVariableId, t, worksheetRef, locale,
  } = ctx;
  const datasetHistory = ref({ undo: [], redo: [] });

  const datasetAudit = ref([]);

  const historyPanelOpen = ref(false);

  const hasLegacyAuditEntries = computed(() => datasetAudit.value.some((entry) => entry.schemaVersion !== 2));

  const auditSearch = ref('');

  const auditActionFilter = ref('all');

  const auditActionOptions = computed(() => [...new Set(datasetAudit.value.map((entry) => entry.action).filter(Boolean))].sort());

  const filteredDatasetAudit = computed(() => filterDatasetAuditEntries(datasetAudit.value, {
    query: auditSearch.value,
    action: auditActionFilter.value,
  }).slice().reverse());

  function commitDatasetChange(nextDataset, { recordHistory = true, historyGroup = null, auditAction = null } = {}) {
    const previous = dataset.value;
    const nextRevision = previous.revision + 1;
    const timestamp = Date.now();
    const rowDiff = diffWorksheetRows(previous.rows, nextDataset.rows, previous.variables);
    const metadataDiff = diffVariableMetadata(previous.variables, nextDataset.variables);
    const datasetReplaced = previous.id !== nextDataset.id;
    const previousFilter = previous.rowFilter?.expression?.trim() || '';
    const nextFilter = nextDataset.rowFilter?.expression?.trim() || '';
    const rowFilterChanged = previousFilter !== nextFilter;
    const hasNoChanges = !datasetReplaced && !rowFilterChanged
      && !rowDiff.unknown && !rowDiff.rowSetChanged && !rowDiff.rowOrderChanged
      && !(rowDiff.changedRowIds || []).length && !(rowDiff.changedColumnIds || []).length
      && !metadataDiff.unknown && !metadataDiff.schemaChanged && !metadataDiff.columnOrderChanged
      && !(metadataDiff.changedMetadataIds || []).length;
    if (hasNoChanges) return;
    const changedColumnIds = [...new Set([
      ...(rowDiff.changedColumnIds || []),
      ...(metadataDiff.changedMetadataIds || []),
    ])];
    const changedColumnNames = [...new Set(changedColumnIds.map((id) => {
      const before = previous.variables.find((variable) => variable.id === id);
      const after = nextDataset.variables.find((variable) => variable.id === id);
      if (before && after && before.name !== after.name) return `${before.name} → ${after.name}`;
      return after?.name || before?.name || id;
    }))];
    const historySummary = {
      datasetReplaced,
      rowSetChanged: rowDiff.rowSetChanged,
      rowOrderChanged: rowDiff.rowOrderChanged,
      changedRowIds: rowDiff.changedRowIds || [],
      changedColumnIds,
      changedColumnNames,
      changedMetadataIds: metadataDiff.changedMetadataIds || [],
      changedRows: rowDiff.changedRowIds?.length || 0,
      changedColumns: rowDiff.changedColumnIds?.length || 0,
      changedMetadata: metadataDiff.changedMetadataIds?.length || 0,
      schemaChanged: metadataDiff.schemaChanged,
      columnOrderChanged: metadataDiff.columnOrderChanged,
      rowFilterChanged,
      rowFilter: nextFilter,
    };
    if (recordHistory) {
      const latest = datasetHistory.value.undo[datasetHistory.value.undo.length - 1];
      // Same rule as recordDatasetChange: a change in the same group within 400 ms extends the last step.
      const merged = Boolean(historyGroup && latest?.group === historyGroup && timestamp - latest.timestamp <= 400);
      datasetHistory.value = recordDatasetChange(datasetHistory.value, toRaw(previous), toRaw(nextDataset), {
        group: historyGroup, now: timestamp, summary: historySummary,
      });
      const label = describeDatasetChange({ summary: historySummary });
      if (!merged || !updateLatestUndo((entry) => entry.domain === 'dataset', { label })) {
        recordUndo({ domain: 'dataset', label });
      }
    }
    // The audit log keeps no cell values, so it records which columns a new filter reads, not the expression.
    const { rowFilter: _filterExpression, ...auditSummary } = historySummary;
    if (rowFilterChanged) {
      try {
        auditSummary.rowFilterColumns = nextFilter ? parseRowFilter(nextFilter).columns : [];
      } catch { auditSummary.rowFilterColumns = []; }
    }
    const auditEntry = createDatasetAuditEntry(toRaw(previous), toRaw({ ...nextDataset, revision: nextRevision }), {
      action: auditAction || (datasetReplaced ? 'replace' : rowFilterChanged ? 'row-filter' : 'edit'), timestamp, summary: auditSummary, rowDiff, metadataDiff,
    });
    datasetAudit.value = appendDatasetAuditEntry(datasetAudit.value, auditEntry);
    const change = {
      ...rowDiff,
      ...metadataDiff,
      unknown: rowDiff.unknown || metadataDiff.unknown || datasetReplaced,
      rowSetChanged: rowDiff.rowSetChanged || rowFilterChanged,
      changedColumnIds: [...new Set([...(rowDiff.changedColumnIds || []), ...(metadataDiff.changedColumnIds || [])])],
      changedMetadataIds: metadataDiff.changedMetadataIds || [],
      revision: nextRevision,
    };
    const invalidated = markBlocksStale(change, previous.id);
    dataset.value = { ...nextDataset, revision: nextRevision };
    const reclassified = scheduleRecalculation({ datasetReplaced, affectedIds: invalidated.affectedIds, datasetId: nextDataset.id });
    notifyNewlyBlocked(reclassified?.newlyBlocked || [], recordHistory);
  }

  // Cards that this edit made impossible to compute again (state ④): one notice, with Undo.
  function notifyNewlyBlocked(newlyBlocked, undoable) {
    if (!newlyBlocked.length) return;
    const copy = cardStatusMessages[locale.value] || cardStatusMessages.en;
    const keys = { missing: 'reasonMissing', notNumeric: 'reasonNotNumeric', excluded: 'reasonExcluded' };
    const reason = newlyBlocked[0].reasons[0];
    const reasonText = reason ? (copy[keys[reason.kind]] || reason.kind).replace('{name}', reason.name) : '';
    const message = copy.toastBlocked.replace('{n}', newlyBlocked.length).replace('{reason}', reasonText);
    const entryId = latestUndoId();
    const ui = uiMessages[locale.value] || uiMessages.en;
    notify(message, { tone: 'warning', action: undoable ? { label: ui.undo, handler: () => undoIfLatest(entryId) } : null });
  }

  function describeDatasetChange(entry) {
    const summary = entry.summary || {};
    const parts = [];
    if (summary.datasetReplaced) parts.push(notebookCopy.value.datasetReplaced);
    if (summary.changedRows) parts.push(`${notebookCopy.value.changedRows}: ${summary.changedRows}`);
    if (summary.changedColumns) parts.push(`${notebookCopy.value.changedColumns}: ${(summary.changedColumnNames || []).join(', ') || summary.changedColumns}`);
    if (summary.changedMetadata) parts.push(`${notebookCopy.value.changedMetadata}: ${summary.changedMetadata}`);
    if (summary.schemaChanged) parts.push(notebookCopy.value.schemaChanged);
    if (summary.rowOrderChanged) parts.push(notebookCopy.value.rowOrderChanged);
    if (summary.columnOrderChanged) parts.push(notebookCopy.value.columnOrderChanged);
    if (summary.rowFilterChanged) parts.push(summary.rowFilter ? `${notebookCopy.value.rowFilterChanged}: ${summary.rowFilter}` : notebookCopy.value.rowFilterCleared);
    return parts.join(' · ') || notebookCopy.value.dataChanged;
  }

  function describeAuditAction(entry) {
    const keys = {
      edit: 'auditActionEdit', replace: 'auditActionReplace', 'data-import': 'auditActionImport',
      undo: 'auditActionUndo', redo: 'auditActionRedo', 'project-import': 'auditActionProjectImport',
    };
    return t(keys[entry.action] || 'auditActionEdit');
  }

  function exportDatasetAudit() {
    const entries = filteredDatasetAudit.value;
    if (!entries.length) return;
    const containsLegacyEntries = entries.some((entry) => entry.schemaVersion !== 2);
    const payload = {
      format: 'rStats-Studio-dataset-audit',
      exportedAt: new Date().toISOString(),
      retentionLimit: 5000,
      containsLegacyEntries,
      legacyEntriesMayContainCellValues: containsLegacyEntries,
      entries,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `rstats-studio-audit-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function formatAuditValue(value) {
    if (value && typeof value === 'object' && value.__auditType === 'undefined') return t('missing');
    if (value && typeof value === 'object' && value.__auditType === 'number') return value.value;
    if (typeof value === 'string') return value;
    const serialized = JSON.stringify(value);
    if (serialized === undefined) return '—';
    return serialized.length > 120 ? serialized.slice(0, 117) + '…' : serialized;
  }

  function describeAuditChange(change) {
    const keys = {
      cell: 'auditChangeCell', 'cell-changes': 'auditChangeCell',
      'row-added': 'auditChangeRowAdded', 'row-removed': 'auditChangeRowRemoved',
      'column-added': 'auditChangeColumnAdded', 'column-removed': 'auditChangeColumnRemoved',
      'variable-metadata': 'auditChangeVariableMetadata', 'row-order': 'auditChangeRowOrder',
      'column-order': 'auditChangeColumnOrder', 'dataset-replaced': 'auditChangeDatasetReplaced',
      unclassified: 'auditChangeUnclassified',
    };
    const label = t(keys[change.type] || 'auditChangeUnclassified');
    if (change.type === 'cell-changes') return `${label} · ${change.count} · ${change.affectedRowCount} ${t('rows')}`;
    if (change.type === 'cell') return `${label} · ${change.variableName} (${change.rowId}): ${formatAuditValue(change.before)} → ${formatAuditValue(change.after)}`;
    if (change.type === 'variable-metadata') {
      if (Array.isArray(change.fields)) return `${label} · ${change.variableName} / ${change.fields.join(', ')}`;
      return `${label} · ${change.variableName} / ${change.field}: ${formatAuditValue(change.before)} → ${formatAuditValue(change.after)}`;
    }
    if (change.type === 'row-added' || change.type === 'row-removed') return `${label} · ${change.count ?? change.rowId ?? 1}`;
    if (change.type === 'column-added' || change.type === 'column-removed') {
      const count = change.columns?.length ?? change.valueCount ?? 0;
      return `${label} · ${count}`;
    }
    if (change.type === 'dataset-replaced') return `${label} · ${change.before?.name || '—'} → ${change.after?.name || '—'}`;
    if (change.type === 'row-order' || change.type === 'column-order') return `${label} · ${change.afterCount ?? 0}`;
    return label;
  }

  function undoDatasetEdit() {
    const transition = undoDatasetChange(datasetHistory.value);
    if (!transition.dataset) return false;
    datasetHistory.value = transition.history;
    commitDatasetChange(transition.dataset, { recordHistory: false, auditAction: 'undo' });
    return true;
  }

  function redoDatasetEdit() {
    const transition = redoDatasetChange(datasetHistory.value);
    if (!transition.dataset) return false;
    datasetHistory.value = transition.history;
    commitDatasetChange(transition.dataset, { recordHistory: false, auditAction: 'redo' });
    return true;
  }
  // The dataset history is one area of the app-wide undo timeline (useUndoHistory).
  registerUndoDomain('dataset', {
    undo: () => undoDatasetEdit(),
    redo: () => redoDatasetEdit(),
    clearRedo: () => { datasetHistory.value = { ...datasetHistory.value, redo: [] }; },
  });

  function handleDatasetHistoryShortcut(event) {
    if (!(event.ctrlKey || event.metaKey) || event.altKey) return;
    const key = event.key.toLowerCase();
    if (key !== 'z' && key !== 'y') return;
    const target = event.target;
    const inWorksheet = Boolean(worksheetRef.value?.$el?.contains(target));
    const editingText = target?.isContentEditable
      || target?.matches?.('input, textarea, select, [contenteditable="true"]');
    if (editingText && !inWorksheet) return;
    event.preventDefault();
    if (key === 'y' || (key === 'z' && event.shiftKey)) redo();
    else undo();
  }

  function onWorksheetChange(rows) {
    commitDatasetChange({ ...dataset.value, rows }, { historyGroup: 'worksheet' });
  }

  function addRow() {
    worksheetRef.value?.insertRow();
  }

  function addVariable() {
    insertVariable();
  }

  function unusedVariableName(base = 'Variable') {
    let index = dataset.value.variables.length + 1;
    while (dataset.value.variables.some((variable) => variable.name === base + ' ' + index)) index += 1;
    return base + ' ' + index;
  }

  // A new column at position (default: last). values: one value per row (default: empty).
  function insertVariable({ position = dataset.value.variables.length, name = unusedVariableName(), type = 'text', values = null,
    role = ['number', 'integer'].includes(type) ? defaultNumericRole(values ?? []) : 'nominal', derivedFrom = null } = {}) {
    const variable = { id: crypto.randomUUID(), name, type, role, label: name, ...(derivedFrom ? { derivedFrom } : {}) };
    const variables = dataset.value.variables.slice();
    variables.splice(Math.max(0, Math.min(position, variables.length)), 0, variable);
    const rows = dataset.value.rows.map((row, index) => ({ ...row, [name]: values ? values[index] ?? null : null }));
    commitDatasetChange({ ...dataset.value, variables, rows });
    selectedVariableId.value = variable.id;
    return variable;
  }

  // A column computed once from an expression (services/row-filter.js language). The values are
  // stored like any other column; the expression is kept in variable.derivedFrom for provenance.
  function addComputedVariable({ name, expression, position }) {
    const trimmed = name.trim();
    if (!trimmed || trimmed === '__rowId' || dataset.value.variables.some((item) => item.name === trimmed)) {
      notify(t(trimmed === '__rowId' ? 'reservedName' : 'duplicateName'), { tone: 'error' });
      return null;
    }
    const { value } = compileRowExpression(expression, dataset.value.variables);
    const raw = dataset.value.rows.map((row) => value(row));
    const present = raw.filter((item) => item !== null);
    const numeric = present.every((item) => typeof item === 'number');
    const values = raw.map((item) => (item === null ? null : typeof item === 'boolean' ? (item ? 'TRUE' : 'FALSE') : numeric ? item : String(item)));
    const type = numeric && present.length ? (present.every(Number.isInteger) ? 'integer' : 'number') : 'text';
    return insertVariable({ position, name: trimmed, type, values, derivedFrom: { expression: expression.trim() } });
  }

  // Convert a column's stored values. To numbers: text such as "1,234" or full-width digits is
  // read as a number; values that cannot be read become missing (the count is reported).
  function convertVariableValues(variableId, nextType) {
    const variable = dataset.value.variables.find((item) => item.id === variableId);
    if (!variable || !['number', 'text'].includes(nextType)) return;
    let lost = 0;
    const toNumber = (value) => {
      if (value === null || value === undefined || value === '') return null;
      if (typeof value === 'number') return Number.isFinite(value) ? value : null;
      const text = String(value).trim().replace(/[０-９．－＋]/g, (char) => String.fromCharCode(char.charCodeAt(0) - 0xFEE0)).replace(/,/g, '');
      const number = text === '' ? NaN : Number(text);
      if (Number.isFinite(number)) return number;
      lost += 1;
      return null;
    };
    const convert = nextType === 'number' ? toNumber : (value) => (value === null || value === undefined || value === '' ? null : String(value));
    const values = dataset.value.rows.map((row) => convert(row[variable.name]));
    const type = nextType === 'number' ? (values.every((value) => value === null || Number.isInteger(value)) ? 'integer' : 'number') : 'text';
    const role = ['id', 'ordinal'].includes(variable.role) ? variable.role : (type === 'text' ? 'nominal' : defaultNumericRole(values));
    commitDatasetChange({
      ...dataset.value,
      variables: dataset.value.variables.map((item) => item.id === variable.id ? { ...item, type, role } : item),
      rows: dataset.value.rows.map((row, index) => ({ ...row, [variable.name]: values[index] })),
    });
    if (lost) notify(fill((worksheetEditMessages[locale.value] || worksheetEditMessages.en).convertedToMissing, { n: lost, name: variable.name }), { tone: 'warning' });
  }

  function onVariableReorder(ids) {
    const ordered = ids.map((id) => dataset.value.variables.find((variable) => variable.id === id)).filter(Boolean);
    if (ordered.length !== dataset.value.variables.length) return;
    commitDatasetChange({ ...dataset.value, variables: ordered });
  }

  function updateVariableName(nextName) {
    const variable = selectedVariable.value;
    const name = nextName.trim();
    if (!variable || !name || name === '__rowId' || dataset.value.variables.some((item) => item.id !== variable.id && item.name === name)) {
      notify(t(name === '__rowId' ? 'reservedName' : 'duplicateName'), { tone: 'error' });
      return;
    }
    if (name === variable.name) return;
    const oldName = variable.name;
    const rows = dataset.value.rows.map((row) => {
      const updated = { ...row, [name]: row[oldName] };
      delete updated[oldName];
      return updated;
    });
    commitDatasetChange({
      ...dataset.value,
      variables: dataset.value.variables.map((item) => item.id === variable.id ? { ...item, name, label: item.label === oldName ? name : item.label } : item),
      rows,
    });
  }

  function handleVariableNameChange(event) {
    updateVariableName(event.target.value);
    event.target.value = selectedVariable.value?.name || '';
  }

  function deleteVariable(variableId = selectedVariable.value?.id) {
    const variable = dataset.value.variables.find((item) => item.id === variableId);
    if (!variable || dataset.value.variables.length <= 1) return;
    const variables = dataset.value.variables.filter((item) => item.id !== variable.id);
    const rows = dataset.value.rows.map((row) => {
      const updated = { ...row };
      delete updated[variable.name];
      if (updated.__importMeta) {
        const importMeta = { ...updated.__importMeta };
        delete importMeta[variable.id];
        if (Object.keys(importMeta).length) updated.__importMeta = importMeta;
        else delete updated.__importMeta;
      }
      return updated;
    });
    commitDatasetChange({ ...dataset.value, variables, rows });
    selectedVariableId.value = variables[0].id;
    const entryId = latestUndoId();
    const ui = uiMessages[locale.value] || uiMessages.en;
    notify(ui.deleted + ': ' + variable.name, { action: { label: ui.undo, handler: () => undoIfLatest(entryId) } });
  }

  function updateVariableType(nextType) {
    const variable = selectedVariable.value;
    if (!variable || !['number', 'integer', 'factor', 'text'].includes(nextType)) return;
    const values = dataset.value.rows.map((row) => row[variable.name]);
    if (['number', 'integer'].includes(nextType)) {
      const invalid = values.some((value) => value !== null && value !== '' &&
        (!Number.isFinite(Number(value)) || (nextType === 'integer' && !Number.isInteger(Number(value)))));
      if (invalid) {
        notify(nextType === 'integer' ? t('invalidInteger') : t('invalidNumber'), { tone: 'error' });
        return;
      }
    }
    // id and ordinal are kept (an ordinal scale may be stored as numbers or as text).
    const role = ['id', 'ordinal'].includes(variable.role) ? variable.role : (['number', 'integer'].includes(nextType) ? defaultNumericRole(values) : 'nominal');
    const rows = dataset.value.rows.map((row) => {
      const value = row[variable.name];
      const converted = value === null || value === '' ? null :
        ['number', 'integer'].includes(nextType) ? Number(value) : String(value);
      const updated = { ...row, [variable.name]: converted };
      if (updated.__importMeta) {
        const importMeta = { ...updated.__importMeta };
        delete importMeta[variable.id];
        if (Object.keys(importMeta).length) updated.__importMeta = importMeta;
        else delete updated.__importMeta;
      }
      return updated;
    });
    commitDatasetChange({
      ...dataset.value,
      variables: dataset.value.variables.map((item) => item.id === variable.id ? { ...item, type: nextType, role } : item),
      rows,
    });
  }

  function updateVariableRole(nextRole, variableId = selectedVariable.value?.id) {
    const variable = dataset.value.variables.find((item) => item.id === variableId);
    if (!variable || !['id', 'nominal', 'ordinal', 'continuous'].includes(nextRole)) return;
    if (nextRole === 'continuous' && !['number', 'integer'].includes(variable.type)) return;
    commitDatasetChange({
      ...dataset.value,
      variables: dataset.value.variables.map((item) => item.id === variable.id ? { ...item, role: nextRole } : item),
    });
  }
  // Data definitions of one variable (missing codes, missing range, category order). An empty
  // list or null removes the definition, so the stored variable stays minimal.
  function updateVariableDefinition(patch, variableId = selectedVariable.value?.id) {
    const variable = dataset.value.variables.find((item) => item.id === variableId);
    if (!variable) return;
    const next = { ...variable, ...patch };
    for (const key of ['missingCodes', 'levels']) if (Array.isArray(next[key]) && !next[key].length) delete next[key];
    if (next.missingRange === null) delete next.missingRange;
    commitDatasetChange({
      ...dataset.value,
      variables: dataset.value.variables.map((item) => item.id === variable.id ? next : item),
    });
  }

  // Columns not used: hidden from the worksheet and the analysis variable lists; the data stay.
  function setVariablesExcluded(ids, excluded) {
    const targets = new Set(ids);
    const variables = dataset.value.variables.map((item) => {
      if (!targets.has(item.id) || Boolean(item.excluded) === excluded) return item;
      const next = { ...item };
      if (excluded) next.excluded = true;
      else delete next.excluded;
      return next;
    });
    if (variables.every((item, index) => item === dataset.value.variables[index])) return;
    commitDatasetChange({ ...dataset.value, variables });
  }
  return {
    updateVariableDefinition, setVariablesExcluded, insertVariable, addComputedVariable, convertVariableValues,
    datasetHistory, datasetAudit, historyPanelOpen, hasLegacyAuditEntries, auditSearch, auditActionFilter,
    auditActionOptions, filteredDatasetAudit, commitDatasetChange, describeDatasetChange, describeAuditAction,
    exportDatasetAudit, formatAuditValue, describeAuditChange, undoDatasetEdit, redoDatasetEdit,
    handleDatasetHistoryShortcut, onWorksheetChange, addRow, addVariable, onVariableReorder,
    updateVariableName, handleVariableNameChange, deleteVariable, updateVariableType, updateVariableRole,
  };
}
