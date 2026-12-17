import { computed, nextTick, ref, toRaw, watch } from 'vue';
import { RSTATS_ENGINE_NAME, RSTATS_ENGINE_VERSION, STUDIO_VERSION, loadRStats } from '../services/rstats.js';
import { analysisModuleFor, formatAnalysisResult } from '../analyses/registry.js';
import { bindingFor } from '../generated/catalog.js';
import { overloadBinding, stateColumnIds } from '../generated/form-state.js';
import { compareAnalysisResults } from '../services/analysis-comparison.js';
import { createAnalysisDependencies, markAffectedNotebookBlocksStale, mergeRecalculationQueue, withRowFilterDependencies } from '../services/analysis-dependencies.js';
import { buildAnalysisDataset } from '../services/data-definitions.js';
import { parseRowFilter } from '../services/row-filter.js';
import { createAnalysisExport } from '../services/analysis-export.js';
import { createAnalysisInputSnapshot } from '../services/analysis-input-snapshot.js';
import { analysisSignature, classifyCard } from '../services/analysis-signature.js';
import { addVersion } from '../services/dataset-versions.js';
import { createNotebookFailurePatch, duplicateNotebookBlock as duplicateBlock, isNotebookBackgroundExecutionCurrent, isNotebookExecutionCurrent, moveNotebookBlock as moveBlock, removeNotebookBlock, replaceNotebookBlock, restoreAnalysisOptions, snapshotAnalysisOptions, updateNotebookBlock } from '../services/notebook.js';
import { supportedLocales } from '../i18n/messages.js';
import { validateDataset } from '../data/validation.js';
import { isRStatsError } from '../services/rstats-areas.js';
import { fillMessage, inputErrorCopy } from '../analyses/require-variables.js';
import { notify } from './useNotifications.js';
import { recordUndo, registerUndoDomain, undoIfLatest, updateLatestUndo } from './useUndoHistory.js';
import { uiMessages } from '../i18n/app-copy.js';

/**
 * The research Notebook: its blocks, the selected result, foreground/background execution of
 * analyses (runAnalysis) and the block operations. Moved from App.vue; App passes the dataset,
 * locale, section, translators and analysis option state through ctx.
 */
export function useAnalysisNotebook(ctx) {
  const {
    analysisOptionRefs, analysisSpecRevision, closeMobileNavigation, closeNotebookPanel, dataset,
    forecastCompareAvailableMethods, locale, notebookCopy, numericColumnVariables, section, t,
  } = ctx;
  const analysisResult = ref(null);
  const analysisHistory = ref([]);
  // The data each card was computed from, once per version (services/dataset-versions.js).
  const datasetVersions = ref({});
  const analysisError = ref('');
  const analysisStatus = ref('idle');
  const draggedNotebookBlockId = ref(null);
  const dragOverNotebookBlockId = ref(null);
  // Execution bookkeeping (plain object, not reactive).
  const executionState = {
    analysisExecutionSequence: 0,
    backgroundExecutionSequence: 0,
    pendingNotebookRecalculationIds: [],
    backgroundQueueRunning: false,
    activeBackgroundRecordId: null,
  };
  const stale = computed(() => analysisResult.value && (analysisResult.value.status === 'stale' || (!analysisResult.value.dependencies && !analysisResult.value.status && analysisResult.value.revision !== dataset.value.revision)));
  function settleInterruptedNotebookExecution() {
    const id = analysisResult.value?.id;
    if (!id) return;
    if (executionState.activeBackgroundRecordId === id) return;
    const block = analysisHistory.value.find((record) => record.id === id);
    if (!block || block.status !== 'running') return;
    const status = block.statusBeforeRun || (block.revision === dataset.value.revision ? 'latest' : 'stale');
    analysisHistory.value = replaceNotebookBlock(analysisHistory.value, id, {
      status, statusBeforeRun: null, errorMessage: null,
    });
    analysisResult.value = analysisHistory.value.find((record) => record.id === id) || analysisResult.value;
  }

  /** Leaving the current analysis: settle a running foreground block and invalidate its run. */
  function interruptForegroundRun() {
    settleInterruptedNotebookExecution();
    executionState.analysisExecutionSequence += 1;
  }
  /** Clear the shown result and resume queued background recalculations. */
  function clearActiveResult() {
    analysisResult.value = null;
    analysisError.value = '';
    analysisStatus.value = 'idle';
    void drainNotebookRecalculationQueue();
  }
  /** Mark blocks that depend on a dataset change as stale (call before replacing the dataset). */
  // Cards made before signatures existed: the dataset change marks them stale as before.
  function markBlocksStale(change, previousDatasetId) {
    const unsigned = analysisHistory.value.filter((block) => !block.signature);
    const invalidated = markAffectedNotebookBlocksStale(unsigned, change, previousDatasetId);
    if (invalidated.affectedCount) {
      const byId = new Map(invalidated.blocks.map((block) => [block.id, block]));
      invalidated.blocks = analysisHistory.value.map((block) => byId.get(block.id) || block);
    }
    if (invalidated.affectedCount) {
      analysisHistory.value = invalidated.blocks;
      const selectedId = analysisResult.value?.id;
      if (selectedId) {
        analysisResult.value = analysisHistory.value.find((block) => block.id === selectedId) || analysisResult.value;
      }
    }
    return invalidated;
  }
  /**
   * Cards with a signature, after the data changed: each gets its state with the new data
   * (services/analysis-signature.js). Cards back to their data (Undo) become latest without a run;
   * changed cards that are not fixed are recalculated; blocked cards and cards of other data are not.
   * Returns the cards that became blocked by this change (for the notice).
   */
  function reclassifyCards() {
    const newlyBlocked = [];
    const toRun = [];
    let changed = false;
    const next = analysisHistory.value.map((block) => {
      // Fixed cards keep their stored status (their live state is shown, not stored).
      if (!block.signature || block.fixed) return block;
      // A card computing while the data change computes stale data: its run is dropped (it is no longer
      // 'running') and the card is queued again, as before signatures.
      if (block.status === 'running') {
        if (block.fixed || block.datasetId !== dataset.value.id) return block;
        changed = true;
        toRun.push(block.id);
        return { ...block, status: 'stale', statusBeforeRun: null, staleRevision: dataset.value.revision, errorMessage: null };
      }
      const { state, reasons } = classifyCard(block, dataset.value);
      const status = state === 'otherData' ? block.status : state;
      if (state === 'blocked' && block.status !== 'blocked' && !block.fixed) newlyBlocked.push({ block, reasons });
      if (state === 'stale' && !block.fixed && block.datasetId === dataset.value.id) toRun.push(block.id);
      if (status === block.status) return block;
      changed = true;
      return { ...block, status, statusBeforeRun: null, errorMessage: state === 'error' ? block.errorMessage : null, ...(state === 'stale' ? { staleRevision: dataset.value.revision } : {}) };
    });
    if (changed) {
      analysisHistory.value = next;
      const selectedId = analysisResult.value?.id;
      if (selectedId) analysisResult.value = analysisHistory.value.find((block) => block.id === selectedId) || analysisResult.value;
    }
    enqueueNotebookRecalculations(toRun);
    return { newlyBlocked };
  }
  /** After the dataset changed: reset the queue on replacement, else queue live affected blocks. */
  function scheduleRecalculation({ datasetReplaced, affectedIds, datasetId }) {
    if (datasetReplaced) {
      executionState.backgroundExecutionSequence += 1;
      executionState.activeBackgroundRecordId = null;
      executionState.pendingNotebookRecalculationIds = [];
    } else {
      const recalculableIds = affectedIds.filter((id) =>
        analysisHistory.value.some((record) => record.id === id && record.datasetId === datasetId && !record.fixed),
      );
      enqueueNotebookRecalculations(recalculableIds);
    }
    return reclassifyCards();
  }
  // An error raised inside rStats.js keeps its message and is marked as coming from rStats.js, with a hint
  // to review the inputs; Studio's own checks already say what to fix.
  function runErrorMessage(error, messageLocale = locale.value) {
    const message = error?.message || String(error);
    return isRStatsError(error) ? fillMessage(inputErrorCopy(messageLocale).fromRStats, { message }) : message;
  }

  async function runAnalysis({ targetRecordId = null, background = false, datasetOverride = null, comparisonSourceId = null, comparisonSourceRecord = null, localeOverride = null } = {}) {
    const initialTarget = targetRecordId
      ? analysisHistory.value.find((record) => record.id === targetRecordId)
      : null;
    if (targetRecordId && !initialTarget) {
      return;
    }
    if (background && !initialTarget) {
      return;
    }
    if (!background) interruptBackgroundExecution();
    const executionId = background ? ++executionState.backgroundExecutionSequence : ++executionState.analysisExecutionSequence;
    const isolatedExecution = Boolean(datasetOverride);
    const comparisonSource = comparisonSourceRecord || (comparisonSourceId ? analysisHistory.value.find((record) => record.id === comparisonSourceId) : null);
    if ((comparisonSourceId || comparisonSourceRecord) && (!comparisonSource?.result || !isolatedExecution)) return;
    // The source data (as stored); the data definitions are applied just before the analysis runs.
    const sourceDataset = datasetOverride || dataset.value;
    let executionDataset = sourceDataset;
    const executionSection = background ? initialTarget.section : section.value;
    const executionOptions = background
      ? structuredClone(toRaw(initialTarget.options || {}))
      : snapshotAnalysisOptions(analysisOptionRefs, toRaw);
    const getOption = (name) => executionOptions[name];
    const startingDatasetRevision = executionDataset.revision;
    const generatedBinding = bindingFor(executionSection);
    const generatedState = executionOptions.generatedForms?.[executionSection];
    const executionDependencies = createAnalysisDependencies({
      section: executionSection,
      options: executionOptions,
      dataset: executionDataset,
      ...(generatedBinding ? {
        columnIds: stateColumnIds(generatedState, overloadBinding(generatedBinding, generatedState?.overloadId), executionDataset, analysisHistory.value),
        rowOrderSensitive: generatedBinding.rowOrder ?? generatedBinding.area === 'timeseries',
      } : {}),
    });
    let filterColumnNames = [];
    try {
      if (sourceDataset.rowFilter?.expression?.trim()) filterColumnNames = parseRowFilter(sourceDataset.rowFilter.expression).columns;
    } catch { /* reported when the analysis runs */ }
    const rowFilterDependencies = withRowFilterDependencies(executionDependencies, sourceDataset, filterColumnNames);
    const executionInputSnapshot = createAnalysisInputSnapshot(sourceDataset, rowFilterDependencies);
    const executionSignature = analysisSignature(sourceDataset, rowFilterDependencies);
    const startingSpecRevision = analysisSpecRevision.value;
    const isCurrentExecution = () => {
      if (background) {
        const currentBlock = analysisHistory.value.find((record) => record.id === targetRecordId);
        return isNotebookBackgroundExecutionCurrent(
          { executionId, recordId: targetRecordId },
          { executionId: executionState.backgroundExecutionSequence, recordId: currentBlock?.id, status: currentBlock?.status },
        );
      }
      if (isolatedExecution) return executionId === executionState.analysisExecutionSequence;
      return isNotebookExecutionCurrent(
        { executionId, datasetRevision: startingDatasetRevision, specRevision: startingSpecRevision },
        { executionId: executionState.analysisExecutionSequence, datasetRevision: dataset.value.revision, specRevision: analysisSpecRevision.value },
      );
    };
    if (!background) {
      analysisStatus.value = 'running';
      analysisError.value = '';
    }
    if (targetRecordId) {
      const previousBlock = analysisHistory.value.find((record) => record.id === targetRecordId);
      const statusBeforeRun = previousBlock?.status === 'running'
        ? previousBlock.statusBeforeRun
        : (previousBlock?.status || (previousBlock?.revision === dataset.value.revision ? 'latest' : 'stale'));
      analysisHistory.value = replaceNotebookBlock(analysisHistory.value, targetRecordId, {
        status: 'running', statusBeforeRun, errorMessage: null,
      });
      if (!background || analysisResult.value?.id === targetRecordId) {
        analysisResult.value = analysisHistory.value.find((record) => record.id === targetRecordId) || analysisResult.value;
      }
    } else if (!background) {
      analysisResult.value = null;
    }
    try {
      const validationErrors = validateDataset(sourceDataset);
      if (validationErrors.length) throw new Error(t('datasetInvalid'));
      let definitions;
      try {
        definitions = buildAnalysisDataset(sourceDataset);
      } catch (error) {
        if (error.code) throw new Error(t('rowFilterInvalidForAnalysis'));
        throw error;
      }
      executionDataset = definitions.dataset;
      const dataDefinitions = structuredClone(definitions.info);
      const api = await loadRStats();
      const engineName = RSTATS_ENGINE_NAME;
      const engineVersion = RSTATS_ENGINE_VERSION;
      const studioVersion = STUDIO_VERSION;
      const executionLocale = localeOverride || locale.value;
      const rs = api.core;
      let result;
      const analysisModule = analysisModuleFor(executionSection);
      if (analysisModule) {
        result = await analysisModule.run({
          executionDataset, getOption, rs, t, api, locale, executionLocale, executionSection, executionOptions,
          numericColumnVariables, forecastCompareAvailableMethods, notebookRecords: analysisHistory.value,
        });
      } else {
        throw new Error(t('comingSoon'));
      }
      result.formattedByLocale = Object.fromEntries(supportedLocales.map(({ code }) => [code, formatAnalysisResult(executionSection, result, code, api)]));
      if (!isCurrentExecution()) {
        if (!background && executionId === executionState.analysisExecutionSequence) {
          analysisError.value = notebookCopy.value.changedDuringRun;
          analysisStatus.value = 'error';
          if (targetRecordId) {
            analysisHistory.value = replaceNotebookBlock(analysisHistory.value, targetRecordId, {
              status: 'stale', statusBeforeRun: null, staleRevision: dataset.value.revision, errorMessage: null,
            });
            analysisResult.value = analysisHistory.value.find((record) => record.id === targetRecordId) || analysisResult.value;
            enqueueNotebookRecalculations([targetRecordId]);
          }
          void drainNotebookRecalculationQueue();
        }
        return;
      }
      const existing = targetRecordId
        ? analysisHistory.value.find((record) => record.id === targetRecordId)
        : null;
      if (targetRecordId && !existing) {
        if (!background && executionId === executionState.analysisExecutionSequence) {
          analysisStatus.value = 'idle';
          void drainNotebookRecalculationQueue();
        }
        return;
      }
      const timestamp = new Date().toISOString();
      const savedOptions = structuredClone(executionOptions);
      const version = addVersion(datasetVersions.value, toRaw(sourceDataset), analysisHistory.value, { dependencies: rowFilterDependencies, recordId: targetRecordId });
      datasetVersions.value = version.versions;
      const dependencies = rowFilterDependencies;
      const record = existing
        ? {
            ...existing,
            revision: startingDatasetRevision,
            inputRevision: startingDatasetRevision,
            resultRevision: startingDatasetRevision,
            updatedAt: timestamp,
            engineName,
            engineVersion,
            studioVersion,
            locale: executionLocale,
            options: savedOptions,
            dependencies,
            inputSnapshot: executionInputSnapshot,
            signature: executionSignature,
            errorSignature: null,
            datasetVersion: version.key,
            recalculated: background,
            dataDefinitions,
            datasetId: executionDataset.id,
            status: 'latest',
            fixedAtRevision: existing?.fixed ? startingDatasetRevision : null,
            staleRevision: null,
            result,
          }
        : {
            id: crypto.randomUUID(), section: executionSection, label: t(executionSection),
            title: comparisonSource ? (notebookCopy.value.comparison + ': ' + (comparisonSource.title || comparisonSource.label)) : t(executionSection),
            comment: comparisonSource ? (notebookCopy.value.before + ': ' + (comparisonSource.title || comparisonSource.label)) : '',
            revision: startingDatasetRevision, inputRevision: startingDatasetRevision, resultRevision: startingDatasetRevision, createdAt: timestamp,
            engineName,
            engineVersion,
            studioVersion,
            locale: executionLocale,
            options: savedOptions,
            dependencies,
            inputSnapshot: executionInputSnapshot,
            signature: executionSignature,
            errorSignature: null,
            datasetVersion: version.key,
            dataDefinitions,
            datasetId: executionDataset.id,
            status: 'latest',
            fixed: Boolean(comparisonSource),
            fixedAtRevision: comparisonSource ? startingDatasetRevision : null,
            comparisonOf: comparisonSource?.id || null,
            comparison: comparisonSource ? {
              ...compareAnalysisResults(comparisonSource.result, result),
              sourceEngineName: comparisonSource.engineName || null,
              sourceEngineVersion: comparisonSource.engineVersion || null,
              currentEngineName: engineName,
              currentEngineVersion: engineVersion,
              sourceStudioVersion: comparisonSource.studioVersion || null,
              currentStudioVersion: studioVersion,
            } : null,
            result,
          };
      if (existing) {
        analysisHistory.value = replaceNotebookBlock(analysisHistory.value, targetRecordId, {
          revision: record.revision, inputRevision: record.inputRevision, resultRevision: record.resultRevision, updatedAt: record.updatedAt, engineName: record.engineName, engineVersion: record.engineVersion, studioVersion: record.studioVersion, locale: record.locale, options: record.options, result: record.result,
          dependencies: record.dependencies, inputSnapshot: record.inputSnapshot, signature: record.signature, errorSignature: null, datasetVersion: record.datasetVersion, recalculated: record.recalculated, dataDefinitions: record.dataDefinitions, datasetId: record.datasetId, status: record.status, statusBeforeRun: null, fixedAtRevision: record.fixedAtRevision, staleRevision: null,
        });
      } else {
        analysisHistory.value = [record, ...analysisHistory.value];
      }
      if (!background || analysisResult.value?.id === record.id) {
        analysisResult.value = analysisHistory.value.find((item) => item.id === record.id) || record;
      }
      if (!background) analysisStatus.value = 'done';
    } catch (error) {
      if (background ? executionId !== executionState.backgroundExecutionSequence : executionId !== executionState.analysisExecutionSequence) {
        return;
      }
      const currentTarget = targetRecordId ? analysisHistory.value.find((record) => record.id === targetRecordId) : null;
      const inputsChanged = background
        ? !currentTarget || currentTarget.status !== 'running'
        : isolatedExecution
          ? false
          : dataset.value.revision !== startingDatasetRevision || analysisSpecRevision.value !== startingSpecRevision;
      if (!background) {
        analysisError.value = inputsChanged ? notebookCopy.value.changedDuringRun : runErrorMessage(error, localeOverride || locale.value);
      }
      if (targetRecordId && currentTarget) {
        const failurePatch = {
          ...createNotebookFailurePatch(runErrorMessage(error, localeOverride || locale.value), {
            inputsChanged,
            currentRevision: dataset.value.revision,
          }),
          errorSignature: inputsChanged || isolatedExecution ? null : executionSignature,
        };
        analysisHistory.value = replaceNotebookBlock(analysisHistory.value, targetRecordId, failurePatch);
        if (!background || analysisResult.value?.id === targetRecordId) {
          analysisResult.value = analysisHistory.value.find((record) => record.id === targetRecordId) || analysisResult.value;
        }
      }
      if (!background) analysisStatus.value = 'error';
    }
    if (!background) void drainNotebookRecalculationQueue();
  }
  function interruptBackgroundExecution() {
    executionState.backgroundExecutionSequence += 1;
    const id = executionState.activeBackgroundRecordId;
    if (!id) {
      return;
    }
    const block = analysisHistory.value.find((record) => record.id === id);
    if (block?.status === 'running') {
      const status = block.statusBeforeRun || 'stale';
      analysisHistory.value = replaceNotebookBlock(analysisHistory.value, id, {
        status, statusBeforeRun: null, errorMessage: null,
      });
      if (analysisResult.value?.id === id) {
        analysisResult.value = analysisHistory.value.find((record) => record.id === id) || analysisResult.value;
      }
    }
    executionState.pendingNotebookRecalculationIds = mergeRecalculationQueue(executionState.pendingNotebookRecalculationIds, [id]);
    executionState.activeBackgroundRecordId = null;
  }
  function enqueueNotebookRecalculations(ids) {
    if (!ids?.length) return;
    executionState.pendingNotebookRecalculationIds = mergeRecalculationQueue(executionState.pendingNotebookRecalculationIds, ids);
    if (!executionState.backgroundQueueRunning && analysisStatus.value !== 'running') void drainNotebookRecalculationQueue();
  }
  async function drainNotebookRecalculationQueue() {
    if (executionState.backgroundQueueRunning || analysisStatus.value === 'running') {
      return;
    }
    executionState.backgroundQueueRunning = true;
    try {
      while (executionState.pendingNotebookRecalculationIds.length && analysisStatus.value !== 'running') {
        const id = executionState.pendingNotebookRecalculationIds.shift();
        const block = analysisHistory.value.find((record) => record.id === id);
        if (!block || block.fixed || block.status !== 'stale') continue;
        executionState.activeBackgroundRecordId = id;
        try {
          await runAnalysis({ targetRecordId: id, background: true });
        } catch (error) {
          const current = analysisHistory.value.find((record) => record.id === id);
          if (current?.status === 'running') {
            analysisHistory.value = replaceNotebookBlock(analysisHistory.value, id, {
              status: 'error', statusBeforeRun: null, errorMessage: runErrorMessage(error),
              errorSignature: current.dependencies ? analysisSignature(dataset.value, current.dependencies) : null,
            });
          }
        } finally {
          if (executionState.activeBackgroundRecordId === id) executionState.activeBackgroundRecordId = null;
        }
      }
    } finally {
      executionState.backgroundQueueRunning = false;
      if (executionState.pendingNotebookRecalculationIds.length && analysisStatus.value !== 'running') {
        void drainNotebookRecalculationQueue();
      }
    }
  }
  function toggleNotebookFixed(record = analysisResult.value, { recordStep = true } = {}) {
    if (!record || record.comparisonOf || record.status === 'running' || !record.result) return;
    const fixed = !record.fixed;
    const current = analysisHistory.value.find((item) => item.id === record.id) || record;
    const resultRevision = current.resultRevision ?? current.revision;
    const datasetMatches = current.datasetId === dataset.value.id;
    // Back to live: a signed card takes its state with the current data; older cards compare revisions.
    const liveState = current.signature ? classifyCard({ ...current, fixed: false }, dataset.value).state : null;
    const needsRefresh = !fixed && (liveState ? liveState === 'stale' || liveState === 'otherData' : (!datasetMatches || resultRevision !== dataset.value.revision));
    const status = fixed ? (liveState && liveState !== 'otherData' ? liveState : 'latest')
      : liveState === 'blocked' || liveState === 'error' ? liveState
        : needsRefresh ? 'stale' : 'latest';
    const patch = {
      fixed,
      fixedAtRevision: fixed ? (resultRevision ?? dataset.value.revision) : null,
      status,
      staleRevision: status === 'stale' ? dataset.value.revision : null,
      statusBeforeRun: null,
      errorMessage: null,
    };
    analysisHistory.value = replaceNotebookBlock(analysisHistory.value, record.id, patch);
    if (analysisResult.value?.id === record.id) {
      analysisResult.value = analysisHistory.value.find((item) => item.id === record.id) || analysisResult.value;
    }
    if (needsRefresh && datasetMatches) enqueueNotebookRecalculations([record.id]);
    if (recordStep) recordUndo({ domain: 'notebook', kind: 'fixed', id: record.id, label: (fixed ? notebookCopy.value.fix : notebookCopy.value.unfix) + ': ' + blockName(current) });
  }
  function updateNotebookField(field, value) {
    const id = analysisResult.value?.id;
    if (!id || !['title', 'comment'].includes(field)) return;
    const before = analysisHistory.value.find((record) => record.id === id)?.[field] ?? '';
    analysisHistory.value = updateNotebookBlock(analysisHistory.value, id, field, value);
    const now = Date.now();
    const continuing = updateLatestUndo(
      (entry) => entry.domain === 'notebook' && entry.kind === 'field' && entry.id === id && entry.field === field && now - entry.time < 1500,
      { after: value, time: now },
    );
    if (!continuing) recordUndo({ domain: 'notebook', kind: 'field', id, field, before, after: value, time: now, label: notebookCopy.value[field] });
    analysisResult.value = analysisHistory.value.find((record) => record.id === id) || null;
  }
  function duplicateNotebookBlock(record = analysisResult.value) {
    if (!record) return;
    const duplicated = duplicateBlock(toRaw(analysisHistory.value), record.id, { copySuffix: notebookCopy.value.copySuffix });
    if (!duplicated.block) return;
    analysisHistory.value = duplicated.blocks;
    openHistory(duplicated.block);
    recordUndo({ domain: 'notebook', kind: 'insert', block: toRaw(duplicated.block), index: duplicated.blocks.findIndex((item) => item.id === duplicated.block.id), label: notebookCopy.value.duplicate + ': ' + blockName(duplicated.block) });
  }
  function deleteNotebookBlock(record = analysisResult.value) {
    if (!record) return;
    const index = analysisHistory.value.findIndex((item) => item.id === record.id);
    const removedBlock = toRaw(analysisHistory.value[index] || record);
    if (analysisStatus.value === 'running' && analysisResult.value?.id === record.id) {
      executionState.analysisExecutionSequence += 1;
      analysisStatus.value = 'idle';
    }
    removeBlockById(record.id);
    const label = notebookCopy.value.remove + ': ' + blockName(removedBlock);
    const entryId = recordUndo({ domain: 'notebook', kind: 'remove', block: removedBlock, index, label });
    const ui = uiMessages[locale.value] || uiMessages.en;
    notify(ui.deleted + ': ' + blockName(removedBlock), { action: { label: ui.undo, handler: () => undoIfLatest(entryId) } });
  }
  function removeBlockById(id) {
    analysisHistory.value = removeNotebookBlock(analysisHistory.value, id);
    if (analysisResult.value?.id === id) {
      const next = analysisHistory.value[0] || null;
      if (next) openHistory(next);
      else {
        analysisResult.value = null;
        analysisStatus.value = 'idle';
        void drainNotebookRecalculationQueue();
      }
    }
  }
  function insertBlockAt(block, index) {
    if (analysisHistory.value.some((item) => item.id === block.id)) return;
    const blocks = analysisHistory.value.slice();
    blocks.splice(Math.max(0, Math.min(index, blocks.length)), 0, block);
    analysisHistory.value = blocks;
    openHistory(block);
  }
  const blockName = (block) => block?.title || block?.label || '';
  function recordNotebookOrderChange() {
    recordUndo({ domain: 'notebook', kind: 'order', before: analysisHistory.value.map((record) => record.id), label: notebookCopy.value.drag });
  }
  function restoreNotebookOrder(order) {
    const byId = new Map(analysisHistory.value.map((record) => [record.id, record]));
    const restored = order.map((id) => byId.get(id)).filter(Boolean);
    const included = new Set(restored.map((record) => record.id));
    return [...restored, ...analysisHistory.value.filter((record) => !included.has(record.id))];
  }
  // Undo/redo of Notebook operations, replayed from what each operation recorded (not from
  // snapshots of the whole Notebook, which would revert results recalculated in the meantime).
  function setBlockField(id, field, value) {
    analysisHistory.value = updateNotebookBlock(analysisHistory.value, id, field, value);
    if (analysisResult.value?.id === id) analysisResult.value = analysisHistory.value.find((record) => record.id === id) || null;
  }
  registerUndoDomain('notebook', {
    undo(entry) {
      if (entry.kind === 'order') {
        entry.after = analysisHistory.value.map((record) => record.id);
        analysisHistory.value = restoreNotebookOrder(entry.before);
      } else if (entry.kind === 'remove') insertBlockAt(entry.block, entry.index);
      else if (entry.kind === 'insert') removeBlockById(entry.block.id);
      else if (entry.kind === 'field') setBlockField(entry.id, entry.field, entry.before);
      else if (entry.kind === 'fixed') {
        const block = analysisHistory.value.find((record) => record.id === entry.id);
        if (!block) return false;
        toggleNotebookFixed(block, { recordStep: false });
      }
      return true;
    },
    redo(entry) {
      if (entry.kind === 'order') analysisHistory.value = restoreNotebookOrder(entry.after);
      else if (entry.kind === 'remove') removeBlockById(entry.block.id);
      else if (entry.kind === 'insert') insertBlockAt(entry.block, entry.index);
      else if (entry.kind === 'field') setBlockField(entry.id, entry.field, entry.after);
      else if (entry.kind === 'fixed') {
        const block = analysisHistory.value.find((record) => record.id === entry.id);
        if (!block) return false;
        toggleNotebookFixed(block, { recordStep: false });
      }
      return true;
    },
  });
  function moveNotebookBlock(record, direction) {
    if (!record) return;
    const next = moveBlock(analysisHistory.value, record.id, direction);
    if (next === analysisHistory.value) return;
    recordNotebookOrderChange();
    analysisHistory.value = next;
  }
  let notebookDragOrderRecorded = false;
  function startNotebookBlockDrag(record, event) {
    if (!record) return;
    draggedNotebookBlockId.value = record.id;
    dragOverNotebookBlockId.value = null;
    notebookDragOrderRecorded = false;
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData('text/plain', record.id);
    }
  }
  function reorderNotebookBlockOnDragEnter(target) {
    const draggedId = draggedNotebookBlockId.value;
    if (!draggedId || !target || draggedId === target.id || dragOverNotebookBlockId.value === target.id) return;
    dragOverNotebookBlockId.value = target.id;
    let from = analysisHistory.value.findIndex((item) => item.id === draggedId);
    const to = analysisHistory.value.findIndex((item) => item.id === target.id);
    if (from < 0 || to < 0 || from === to) return;
    if (!notebookDragOrderRecorded) {
      recordNotebookOrderChange();
      notebookDragOrderRecorded = true;
    }
    const direction = from < to ? 1 : -1;
    while (from !== to) {
      analysisHistory.value = moveBlock(analysisHistory.value, draggedId, direction);
      from += direction;
    }
  }
  function dropNotebookBlock(target, event) {
    const draggedId = draggedNotebookBlockId.value || event.dataTransfer?.getData('text/plain');
    const orderAlreadyUpdatedDuringDrag = notebookDragOrderRecorded;
    draggedNotebookBlockId.value = null;
    dragOverNotebookBlockId.value = null;
    notebookDragOrderRecorded = false;
    // Drag-enter performs the live reorder. Do not apply a second reorder against
    // the target's new index on drop, which would undo a move to an earlier card.
    if (orderAlreadyUpdatedDuringDrag) return;
    if (!draggedId || !target || draggedId === target.id) return;
    let from = analysisHistory.value.findIndex((item) => item.id === draggedId);
    const to = analysisHistory.value.findIndex((item) => item.id === target.id);
    if (from < 0 || to < 0 || from === to) return;
    const direction = from < to ? 1 : -1;
    recordNotebookOrderChange();
    while (from !== to) {
      analysisHistory.value = moveBlock(analysisHistory.value, draggedId, direction);
      from += direction;
    }
  }
  function endNotebookBlockDrag() {
    dragOverNotebookBlockId.value = null;
    const draggedId = draggedNotebookBlockId.value;
    if (!draggedId) return;
    requestAnimationFrame(() => {
      if (draggedNotebookBlockId.value === draggedId) draggedNotebookBlockId.value = null;
      notebookDragOrderRecorded = false;
    });
  }
  function rerunNotebookBlock(record = analysisResult.value) {
    if (!record || record.fixed || analysisStatus.value === 'running') return;
    openHistory(record);
    runAnalysis({ targetRecordId: record.id });
  }
  function compareNotebookBlock(record = analysisResult.value) {
    if (analysisStatus.value === 'running') return;
    const snapshot = record?.inputSnapshot;
    if (!record?.fixed || !record?.result || !snapshot || snapshot.schemaVersion !== 1
      || !Array.isArray(snapshot.dataset?.variables) || !snapshot.dataset.variables.length
      || !Array.isArray(snapshot.dataset?.rows)) {
      analysisError.value = notebookCopy.value.compareUnavailable;
      return;
    }
    openHistory(record);
    const originalDataset = structuredClone(toRaw(snapshot.dataset));
    const savedOptions = record.options || {};
    restoreAnalysisOptions(analysisOptionRefs, toRaw(savedOptions));
    section.value = record.section;
    runAnalysis({
      datasetOverride: originalDataset,
      comparisonSourceId: record.id,
      comparisonSourceRecord: record,
      localeOverride: record.locale || locale.value,
    });
  }
  function openComparisonSource(record = analysisResult.value) {
    if (!record?.comparisonOf) return;
    const source = analysisHistory.value.find((item) => item.id === record.comparisonOf);
    if (source) openHistory(source);
  }
  function formatComparisonValue(value) {
    if (value === undefined) return '∅';
    if (value === null) return 'null';
    if (typeof value === 'string') return value;
    if (typeof value !== 'object') return String(value);
    try {
      const text = JSON.stringify(value);
      return text.length > 240 ? text.slice(0, 237) + '…' : text;
    } catch {
      return '[unavailable]';
    }
  }
  function openHistory(record) {
    settleInterruptedNotebookExecution();
    const currentRecord = analysisHistory.value.find((item) => item.id === record.id) || record;
    executionState.analysisExecutionSequence += 1;
    restoreAnalysisOptions(analysisOptionRefs, toRaw(currentRecord.options));
    section.value = currentRecord.section;
    analysisResult.value = currentRecord;
    analysisError.value = '';
    analysisStatus.value = 'done';
    closeMobileNavigation(false);
    closeNotebookPanel(false);
    void nextTick(() => document.querySelector('#main-content h1')?.focus());
    void drainNotebookRecalculationQueue();
  }
  function formatDate(value) {
    return new Intl.DateTimeFormat(locale.value, { dateStyle: 'short', timeStyle: 'short' }).format(new Date(value));
  }
  function downloadResults() {
    if (!analysisResult.value) return;
    const bundle = createAnalysisExport(analysisResult.value, dataset.value);
    const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `rstats-studio-${analysisResult.value.section}-reproducibility.json`;
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  function copyResults(){if(analysisResult.value)navigator.clipboard?.writeText(analysisResult.value.result.formattedByLocale?.[locale.value] ?? analysisResult.value.result.formatted ?? '');}
  function printResults(){window.print();}
  return {
    datasetVersions,
    analysisResult, analysisHistory, analysisError, analysisStatus, stale,
    draggedNotebookBlockId, dragOverNotebookBlockId,
    interruptForegroundRun, clearActiveResult, markBlocksStale, scheduleRecalculation,
    runAnalysis, interruptBackgroundExecution, enqueueNotebookRecalculations, drainNotebookRecalculationQueue,
    toggleNotebookFixed, updateNotebookField, duplicateNotebookBlock, deleteNotebookBlock,
    recordNotebookOrderChange, restoreNotebookOrder, moveNotebookBlock,
    startNotebookBlockDrag, reorderNotebookBlockOnDragEnter, dropNotebookBlock, endNotebookBlockDrag,
    rerunNotebookBlock, compareNotebookBlock, openComparisonSource, formatComparisonValue, openHistory,
    formatDate, downloadResults, copyResults, printResults,
  };
}
