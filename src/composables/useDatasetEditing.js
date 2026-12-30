import { isReservedName } from '../data/reserved-names.js';
import { dataFileText } from '../i18n/data-files.js';
import { defaultNumericRole } from '../services/column-role.js';
import { computed, ref, toRaw, watch } from 'vue';
import { appendDatasetAuditEntry, createDatasetAuditEntry, filterDatasetAuditEntries } from '../services/dataset-audit.js';
import { diffVariableMetadata, diffWorksheetRows } from '../services/analysis-dependencies.js';
import { recordDatasetChange, redoDatasetChange, undoDatasetChange } from '../services/dataset-history.js';
import { outputKey } from '../analyses/result-columns.js';
import { followNames, parseRowFilter } from '../services/row-filter.js';
import { convertedDefinitions, hasCategoryOrder, isUserMissing, mergedOrder, orderedLevels } from '../services/data-definitions.js';
import { decimalSign, isPlainNumber, readNumber } from '../services/transforms/number-text.js';
import { columnTitle, columnTitles, isFileName } from '../services/column-title.js';
import { computeDerived, dependentsOf, fixedVariable, hasLiveColumns, isComputed, isLive, isResultColumn, loadCore, loadedCore, refreshDerived } from '../services/transforms/derived-columns.js';
import { transformText } from '../i18n/data-transform.js';
import { notify } from './useNotifications.js';
import { cardStatusMessages, uiMessages, workMessages, worksheetEditMessages } from '../i18n/app-copy.js';
import { latestUndoDomain, latestUndoId, recordUndo, redo, registerUndoDomain, undo, undoIfLatest, updateLatestUndo } from './useUndoHistory.js';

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

  // Columns made from others are computed again before every change is recorded, so that they, the cards that use them and
  // the history agree. Until the engine is loaded the change is taken as it is, and followed by the calculation.
  let waiting = false;
  function followSources(next, previous) {
    if (!hasLiveColumns(next)) return next;
    const engine = loadedCore();
    if (!engine) {
      if (!waiting) {
        waiting = true;
        loadCore().then(() => { waiting = false; commitDatasetChange(dataset.value, { recordHistory: false }); }, () => {
          waiting = false;
          // The columns made from others still have the values from before this change.
          notify((workMessages[locale.value] ?? workMessages.en).partMissing, { tone: 'error', timeout: 0 });
        });
      }
      return next;
    }
    const { dataset: refreshed, fixed } = refreshDerived({ ...next, variables: toRaw(next.variables), rows: toRaw(next.rows) }, engine, { previousVariables: previous.variables });
    if (fixed.length) notify(transformText(locale.value)('nowFixed', { names: fixed.join(', ') }), { tone: 'warning' });
    return refreshed;
  }
  watch(() => hasLiveColumns(dataset.value), (live) => { if (live) loadCore().catch(() => {}); }, { immediate: true });

  /** asKept: the data as they were kept, with the values the columns made from others had then (another version of the engine can give others). */
  function commitDatasetChange(nextDataset, { recordHistory = true, historyGroup = null, auditAction = null, asKept = false } = {}) {
    const previous = dataset.value;
    if (!asKept) nextDataset = followSources(nextDataset, previous);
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
      return after?.name || before?.name;
    }).filter(Boolean))];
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
      // Same rule as recordDatasetChange: a change in the same group within 400 ms extends the last step, unless something
      // else was done in between: each step of the timeline is one step of the data history.
      const merged = Boolean(historyGroup && latestUndoDomain() === 'dataset' && latest?.group === historyGroup && timestamp - latest.timestamp <= 400);
      datasetHistory.value = recordDatasetChange(datasetHistory.value, toRaw(previous), toRaw(nextDataset), {
        group: historyGroup, now: timestamp, summary: historySummary, ...(merged ? {} : { mergeWindow: -1 }),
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
        auditSummary.rowFilterColumns = nextFilter ? parseRowFilter(nextFilter, { variables: nextDataset.variables }).columns : [];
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
    const reasonText = reason ? (copy[keys[reason.kind]] || reason.kind).replace('{name}', reason.name || copy.unknownColumn) : '';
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
    if (entry.action === 'data-close') return dataFileText(locale.value)('close');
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
    const editingText = target?.isContentEditable
      || target?.matches?.('input, textarea, select, [contenteditable="true"]');
    // Text being typed (a cell, the search above the grid) is undone by the browser. While cells are selected,
    // the grid keeps the keyboard in a hidden field of its own.
    if (editingText && !target.matches('.jss_textarea')) return;
    event.preventDefault();
    if (key === 'y' || (key === 'z' && event.shiftKey)) redo();
    else undo();
  }

  function onWorksheetChange(rows) {
    // What was typed has to fit its column: 2.5 makes a column of whole numbers one of decimals; words in a numeric column
    // (other than its codes for missing values) become missing, with a notice.
    const lost = new Map();
    const variables = toRaw(dataset.value.variables).map(toRaw).map((variable) => {
      if (!['number', 'integer'].includes(variable.type) || isLive(variable)) return variable;
      let decimals = false;
      rows.forEach((row, index) => {
        const value = row[variable.name];
        if (value === null || value === undefined) return;
        if (typeof value === 'string' && !isUserMissing(variable, value) && !(isPlainNumber(value) && Number.isFinite(Number(value)))) {
          rows[index] = { ...rows[index], [variable.name]: null };
          lost.set(variable, (lost.get(variable) ?? 0) + 1);
        } else if (variable.type === 'integer' && Number.isFinite(Number(value)) && !Number.isInteger(Number(value))) decimals = true;
      });
      return decimals ? { ...variable, type: 'number' } : variable;
    });
    commitDatasetChange({ ...dataset.value, variables, rows }, { historyGroup: 'worksheet' });
    for (const [variable, n] of lost) notify(fill((worksheetEditMessages[locale.value] || worksheetEditMessages.en).convertedToMissing, { n, name: columnTitle(variable, variables) }), { tone: 'warning' });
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
    role = ['number', 'integer'].includes(type) ? defaultNumericRole(values ?? []) : 'nominal' } = {}) {
    const variable = { id: crypto.randomUUID(), name, type, role, label: name };
    const variables = dataset.value.variables.slice();
    variables.splice(Math.max(0, Math.min(position, variables.length)), 0, variable);
    const rows = dataset.value.rows.map((row, index) => ({ ...row, [name]: values ? values[index] ?? null : null }));
    commitDatasetChange(keepExpressions({ ...dataset.value, variables, rows }));
    selectedVariableId.value = variable.id;
    return variable;
  }

  // ---------- columns made from others (services/transforms/) ----------
  function nameProblem(name, exceptId = null) {
    if (!name || isReservedName(name)) return t('reservedName');
    // Nor the name another column is shown with.
    const { variables } = dataset.value;
    const titles = columnTitles(variables);
    return variables.some((item) => item.id !== exceptId && (item.name === name || titles.get(item.id) === name)) ? t('duplicateName') : '';
  }
  // The row filter and the calculated columns read columns by their names: after a new name, or a new column, each
  // expression is written so that it reads the same columns as before.
  function keepExpressions(next) {
    const before = dataset.value.variables;
    const expression = next.rowFilter?.expression;
    return {
      ...next,
      ...(expression ? { rowFilter: { ...next.rowFilter, expression: followNames(expression, before, next.variables) } } : {}),
      variables: next.variables.map((variable) => {
        if (!isLive(variable) || variable.derivedFrom.op !== 'expression') return variable;
        const { params } = variable.derivedFrom;
        const followed = followNames(params.expression, before, next.variables);
        return followed === params.expression ? variable : { ...variable, derivedFrom: { ...variable.derivedFrom, params: { ...params, expression: followed } } };
      }),
    };
  }
  const derivedVariable = (base, recipe, result) => {
    const { levels: _old, ...rest } = base;
    return { ...rest, type: result.type, role: result.role, ...(result.levels.length ? { levels: result.levels } : {}), derivedFrom: { live: true, ...recipe } };
  };
  /** New columns, each to the right of its source: [{ name, recipe }]. One step of the change history. */
  function createDerivedColumns(columns) {
    const engine = loadedCore();
    let { variables, rows } = toRaw(dataset.value);
    const made = [];
    for (const { name, recipe } of columns) {
      const problem = nameProblem(name) || (made.some((item) => item.name === name) ? t('duplicateName') : '');
      if (problem) { notify(problem, { tone: 'error' }); return null; }
      const result = computeDerived(recipe, dataset.value, engine);
      const variable = derivedVariable({ id: crypto.randomUUID(), name, label: name }, recipe, result);
      const at = Math.max(-1, ...recipe.sources.map((id) => variables.findIndex((item) => item.id === id)));
      variables = variables.slice();
      variables.splice(at < 0 ? variables.length : at + 1, 0, variable);
      rows = rows.map((row, index) => ({ ...row, [name]: result.values[index] }));
      made.push(variable);
    }
    commitDatasetChange(keepExpressions({ ...dataset.value, variables, rows }));
    selectedVariableId.value = made[0].id;
    return made;
  }
  /** Columns from a result (analyses/result-columns.js), to the right of those it read: [{ name, output }]. One step of the change history. */
  function addResultColumns(record, { sources, columns }) {
    let { variables, rows } = toRaw(dataset.value);
    const made = [];
    let at = Math.max(-1, ...sources.map((id) => variables.findIndex((item) => item.id === id)));
    if (at < 0) at = variables.length - 1;
    const sourceNames = sources.map((id) => variables.find((item) => item.id === id)?.name ?? '?');
    variables = variables.slice();
    for (const { name, output } of columns) {
      const problem = nameProblem(name) || (made.some((item) => item.name === name) ? t('duplicateName') : '');
      if (problem) { notify(problem, { tone: 'error' }); return null; }
      const { id, what, number, type, role } = output;
      const variable = {
        id: crypto.randomUUID(), name, label: name, type, role,
        derivedFrom: {
          live: false, op: 'analysis', sourceNames,
          analysis: { recordId: record.id, output: id, what, ...(number ? { number } : {}), title: record.title || record.label || '', key: outputKey(output) },
        },
      };
      at += 1;
      variables.splice(at, 0, variable);
      rows = rows.map((row) => ({ ...row, [name]: output.values.get(row.__rowId) ?? null }));
      made.push(variable);
    }
    if (!made.length) return null;
    commitDatasetChange(keepExpressions({ ...dataset.value, variables, rows }));
    selectedVariableId.value = made[0].id;
    return made;
  }
  /** The values the result has now. */
  function updateResultColumn(id, output) {
    const variable = dataset.value.variables.find((item) => item.id === id);
    if (!isResultColumn(variable)) return null;
    const { derivedFrom } = variable;
    const next = { ...variable, derivedFrom: { ...derivedFrom, analysis: { ...derivedFrom.analysis, key: outputKey(output) } } };
    commitDatasetChange({
      ...dataset.value,
      variables: dataset.value.variables.map((item) => (item.id === id ? next : item)),
      rows: dataset.value.rows.map((row) => ({ ...row, [variable.name]: output.values.get(row.__rowId) ?? null })),
    });
    return next;
  }
  /** Another way of making a derived column (and perhaps another name). */
  function updateDerivedColumn(id, { name, recipe }) {
    const variable = dataset.value.variables.find((item) => item.id === id);
    if (!variable) return null;
    const problem = nameProblem(name, id);
    if (problem) { notify(problem, { tone: 'error' }); return null; }
    if (recipe.sources.some((source) => source === id || dependentsOf(dataset.value.variables, id).has(source))) return null;
    const result = computeDerived(recipe, dataset.value, loadedCore());
    const base = { ...variable, name, label: variable.label === variable.name ? name : variable.label };
    const variables = dataset.value.variables.map((item) => (item.id === id ? derivedVariable(base, recipe, result) : item));
    const rows = dataset.value.rows.map((row, index) => {
      const next = { ...row };
      delete next[variable.name];
      next[name] = result.values[index];
      return next;
    });
    commitDatasetChange(keepExpressions({ ...dataset.value, variables, rows }));
    return variable;
  }
  /** Keep the values of a derived column as they are now: its cells can be edited and it no longer follows its sources. */
  function fixDerivedColumn(id) {
    const { variables } = dataset.value;
    commitDatasetChange({ ...dataset.value, variables: variables.map((item) => (item.id === id && isLive(item) ? fixedVariable(item, variables) : item)) });
  }

  // Convert a column's stored values. To numbers: text such as "1,234", "1,5" (where the column writes decimals so) or
  // full-width digits is read as a number; values that cannot be read become missing (the count is reported).
  /** The variables with the type of one changed: its definitions, and the values replaced from it, are found by the new values. */
  function convertedVariables(variable, before, convert, { type, role }) {
    const toNumbers = ['number', 'integer'].includes(type);
    // Each old text and what it is now. Two texts that become one ("01" and "1") may have been replaced by different ones.
    const written = new Map(before.filter((value) => value !== null && value !== undefined && value !== '').map((value) => [String(value), convert(value)]));
    return dataset.value.variables.map((item) => {
      if (item.id === variable.id) return { ...convertedDefinitions(item, before, convert, toNumbers), type, role };
      if (!isLive(item) || item.derivedFrom.op !== 'recode' || !item.derivedFrom.sources.includes(variable.id)) return item;
      const map = {};
      for (const [text, value] of Object.entries(item.derivedFrom.params.map)) {
        const now = written.has(text) ? written.get(text) : text;
        const key = now === null || now === undefined ? text : String(now);
        if (Object.hasOwn(map, key) && map[key] !== value) return fixedVariable(item, dataset.value.variables);
        map[key] = value;
      }
      return { ...item, derivedFrom: { ...item.derivedFrom, params: { ...item.derivedFrom.params, map } } };
    });
  }
  function convertVariableValues(variableId, nextType) {
    const variable = dataset.value.variables.find((item) => item.id === variableId);
    if (!variable || isComputed(variable) || !['number', 'text'].includes(nextType)) return;
    const decimal = decimalSign(dataset.value.rows.map((row) => row[variable.name]));
    const toNumber = (value) => {
      if (value === null || value === undefined || String(value).trim() === '') return null;
      if (typeof value === 'number') return Number.isFinite(value) ? value : null;
      // Only a number: one with a unit or words around it is for "Take the number out of a text".
      const text = String(value).normalize('NFKC').trim();
      const number = /^[-+−]?[\d.,'’ ]+(e[-+]?\d+)?$/i.test(text) ? readNumber(text, decimal) : null;
      return Number.isFinite(number) ? number : null;
    };
    const convert = nextType === 'number' ? toNumber : (value) => (value === null || value === undefined || value === '' ? null : String(value));
    const before = dataset.value.rows.map((row) => row[variable.name]);
    const values = before.map(convert);
    const lost = before.filter((value, index) => values[index] === null && value !== null && value !== undefined && String(value).trim() !== '').length;
    const type = nextType === 'number' ? (values.every((value) => value === null || Number.isInteger(value)) ? 'integer' : 'number') : 'text';
    const role = ['id', 'ordinal'].includes(variable.role) ? variable.role : (type === 'text' ? 'nominal' : defaultNumericRole(values));
    commitDatasetChange({
      ...dataset.value,
      variables: convertedVariables(variable, before, convert, { type, role }),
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
    if (!variable) return;
    const problem = nameProblem(name, variable.id);
    if (problem) { notify(problem, { tone: 'error' }); return; }
    if (name === variable.name) return;
    const oldName = variable.name;
    const rows = dataset.value.rows.map((row) => {
      const updated = { ...row, [name]: row[oldName] };
      delete updated[oldName];
      return updated;
    });
    commitDatasetChange(keepExpressions({
      ...dataset.value,
      variables: dataset.value.variables.map((item) => item.id === variable.id ? { ...item, name, label: item.label === oldName || isFileName(variable) ? name : item.label } : item),
      rows,
    }), { auditAction: 'edit' });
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
    commitDatasetChange(keepExpressions({ ...dataset.value, variables, rows }));
    selectedVariableId.value = variables[0].id;
    const entryId = latestUndoId();
    const ui = uiMessages[locale.value] || uiMessages.en;
    notify(ui.deleted + ': ' + variable.name, { action: { label: ui.undo, handler: () => undoIfLatest(entryId) } });
  }

  function updateVariableType(nextType) {
    const variable = selectedVariable.value;
    if (!variable || isComputed(variable) || !['number', 'integer', 'factor', 'text'].includes(nextType)) return;
    const isEmpty = (value) => value === null || value === undefined || String(value).trim() === '';
    const values = dataset.value.rows.map((row) => row[variable.name]);
    if (['number', 'integer'].includes(nextType)) {
      const invalid = values.some((value) => !isEmpty(value) &&
        (!isPlainNumber(value) || !Number.isFinite(Number(value)) || (nextType === 'integer' && !Number.isInteger(Number(value)))));
      if (invalid) {
        notify(nextType === 'integer' ? t('invalidInteger') : t('invalidNumber'), { tone: 'error' });
        return;
      }
    }
    // id and ordinal are kept (an ordinal scale may be stored as numbers or as text).
    const role = ['id', 'ordinal'].includes(variable.role) ? variable.role : (['number', 'integer'].includes(nextType) ? defaultNumericRole(values) : 'nominal');
    const convert = (value) => (isEmpty(value) ? null : ['number', 'integer'].includes(nextType) ? Number(value) : String(value));
    const rows = dataset.value.rows.map((row) => {
      const converted = convert(row[variable.name]);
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
      variables: convertedVariables(variable, values, convert, { type: nextType, role }),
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
  // The order of the categories, moved in the form of an analysis: there is one order, that of the column. Several columns
  // with the same answers get it together, as one step of Undo. True when something changed.
  function updateLevelOrder(ids, order) {
    const { variables, rows } = dataset.value;
    let changed = false;
    const next = variables.map((variable) => {
      if (!ids.includes(variable.id) || !hasCategoryOrder(variable)) return variable;
      const values = rows.map((row) => row[variable.name]).filter((value) => !isUserMissing(variable, value));
      const full = orderedLevels(variable, values, { includeUnobserved: true });
      const levels = mergedOrder(full, order);
      if (JSON.stringify(levels) === JSON.stringify(full)) return variable;
      changed = true;
      return { ...variable, levels };
    });
    if (changed) commitDatasetChange({ ...dataset.value, variables: next });
    return changed;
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
    updateVariableDefinition, updateLevelOrder, setVariablesExcluded, insertVariable, createDerivedColumns, updateDerivedColumn, fixDerivedColumn, convertVariableValues,
    nameProblem, addResultColumns, updateResultColumn,
    datasetHistory, datasetAudit, historyPanelOpen, hasLegacyAuditEntries, auditSearch, auditActionFilter,
    auditActionOptions, filteredDatasetAudit, commitDatasetChange, describeDatasetChange, describeAuditAction,
    exportDatasetAudit, formatAuditValue, describeAuditChange, undoDatasetEdit, redoDatasetEdit,
    handleDatasetHistoryShortcut, onWorksheetChange, addRow, addVariable, onVariableReorder,
    updateVariableName, handleVariableNameChange, keepExpressions, deleteVariable, updateVariableType, updateVariableRole,
  };
}
