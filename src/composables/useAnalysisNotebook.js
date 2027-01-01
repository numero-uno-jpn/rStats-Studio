import { computed, nextTick, ref, shallowRef, toRaw, watch } from 'vue';
import { moveItem } from '../services/sortable.js';
import { printPage } from './usePrinting.js';
import { RSTATS_ENGINE_NAME, RSTATS_ENGINE_VERSION, STUDIO_VERSION } from '../services/rstats.js';
import { analysisModuleFor } from '../analyses/registry.js';
import { RunCancelled, cancelRuns, isLiveModel, runJob } from '../services/analysis-runner.js';
import { bindingFor } from '../generated/catalog.js';
import { engineProblem } from '../i18n/engine-problems.js';
import { inputProblem } from '../i18n/input-problems.js';
import { overloadBinding, stateColumnIds, readsNoData, readsWholeData } from '../generated/form-state.js';
import { readsRowOrder } from '../generated/row-order.js';
import { compareAnalysisResults } from '../services/analysis-comparison.js';
import { createAnalysisDependencies, markAffectedNotebookBlocksStale, mergeRecalculationQueue, unusableColumns, withRowFilterDependencies } from '../services/analysis-dependencies.js';
import { buildAnalysisDataset } from '../services/data-definitions.js';
import { parseRowFilter } from '../services/row-filter.js';
import { followedRowFilters, ownRowFilter, rowFilterProblem, withOwnRows } from '../services/analysis-rows.js';
import { analysisRowsText } from '../i18n/analysis-rows.js';
import { analysisExportText, createAnalysisExport } from '../services/analysis-export.js';
import { createAnalysisInputSnapshot } from '../services/analysis-input-snapshot.js';
import { analysisSignature, classifyCard } from '../services/analysis-signature.js';
import { handedOn, mayHandOn } from '../analyses/handed-on.js';
import { modelCardIds, modelReplaced, modelsUsed, resultKey } from '../services/card-models.js';
import { columnMappingByName, remapOptionColumns } from '../services/column-mapping.js';
import { addVersion } from '../services/dataset-versions.js';
import { formulaColumns, missingInFormula, rewriteSettings, savedFormulaColumns, usedFormulaColumns, withoutMissingColumns } from '../services/formula-columns.js';
import { followedFormulas, rebuiltFormulas } from '../services/model-formulas.js';
import { settingsKey } from '../services/section-options.js';
import { settingsRestored } from '../services/settings-restored.js';
import { withAddedSettings } from '../services/added-settings.js';
import { cloneOptionValue, createNotebookFailurePatch, duplicateNotebookBlock as duplicateBlock, isNotebookBackgroundExecutionCurrent, isNotebookExecutionCurrent, removeNotebookBlock, replaceNotebookBlock, withPlainParts, restoreAnalysisOptions, settledBlock, snapshotAnalysisOptions, updateNotebookBlock } from '../services/notebook.js';
import { validateDataset } from '../data/validation.js';
import { isRStatsError } from '../services/rstats-areas.js';
import { fillMessage, inputErrorCopy } from '../analyses/require-variables.js';
import { notify } from './useNotifications.js';
import { recordUndo, registerUndoDomain, undoIfLatest, updateLatestUndo } from './useUndoHistory.js';
import { cardStatusMessages, uiMessages } from '../i18n/app-copy.js';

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
  // Copies follow the result language (§29); without one, the UI's.
  const resultLocale = ctx.resultLocale ?? locale;
  const analysisResult = ref(null);
  const analysisHistory = ref([]);
  // The data each card was computed from, once per version (services/dataset-versions.js).
  const datasetVersions = shallowRef({}); // replaced as a whole
  const analysisError = ref('');
  // The engine's own words behind analysisError ('' when Studio's message says it all).
  const analysisErrorDetail = ref('');
  watch(analysisError, (message) => { if (!message) analysisErrorDetail.value = ''; });
  const analysisStatus = ref('idle');
  // Execution bookkeeping (plain object, not reactive).
  const executionState = {
    analysisExecutionSequence: 0,
    backgroundExecutionSequence: 0,
    pendingNotebookRecalculationIds: [],
    backgroundQueueRunning: false,
    activeBackgroundRecordId: null,
    queuedRecordId: null, // the card of the queue under way: its models may be the ones being calculated
    foreground: null, // the run under way: { id, section, draft, goesOn, target: the card run again }
  };
  // Runs that go on after the reader went to another analysis: their results go into the log.
  const detachedRuns = new Map(); // id → { told: whether the reader was told, target: the card run again }
  const stale = computed(() => analysisResult.value && (analysisResult.value.status === 'stale' || (!analysisResult.value.dependencies && !analysisResult.value.status && analysisResult.value.revision !== dataset.value.revision)));
  function settleInterruptedNotebookExecution() {
    const id = analysisResult.value?.id;
    if (!id) return;
    if (executionState.activeBackgroundRecordId === id) return;
    if ([...detachedRuns.values()].some(({ target }) => target === id)) return;
    settleCard(id);
  }
  /** A card whose run ended without a result is what it was before. */
  function settleCard(id) {
    const block = analysisHistory.value.find((record) => record.id === id);
    if (!block || block.status !== 'running') return;
    const status = block.statusBeforeRun || (block.revision === dataset.value.revision ? 'latest' : 'stale');
    analysisHistory.value = replaceNotebookBlock(analysisHistory.value, id, {
      status, statusBeforeRun: null, errorMessage: null,
    });
    if (analysisResult.value?.id === id) analysisResult.value = analysisHistory.value.find((record) => record.id === id) || analysisResult.value;
  }
  /** Ends a run that was left to go on. */
  function endDetachedRun(id) {
    const target = detachedRuns.get(id)?.target;
    detachedRuns.delete(id);
    cancelRuns((owner) => owner === id);
    if (target) settleCard(target);
  }

  /** Leaving the current analysis: settle a running foreground block and invalidate its run. */
  function interruptForegroundRun() {
    const { foreground } = executionState;
    if (foreground && analysisStatus.value === 'running') {
      if (foreground.goesOn) {
        const { id, section: left, target } = foreground;
        detachedRuns.set(id, { told: false, target });
        // One that ends in a moment needs no words.
        setTimeout(() => {
          if (!detachedRuns.has(id)) return;
          detachedRuns.set(id, { told: true, target });
          ctx.onRunDetached?.({ label: t(left), stop: () => endDetachedRun(id) });
        }, 800);
      } else if (!foreground.draft) cancelRuns((owner) => !detachedRuns.has(owner));
    }
    executionState.foreground = null;
    settleInterruptedNotebookExecution();
    executionState.analysisExecutionSequence += 1;
  }
  /** The button beside a run under way: nothing is recorded of it. Runs that were left to go on do. */
  function cancelRun() {
    if (analysisStatus.value !== 'running') return;
    executionState.foreground = null;
    executionState.analysisExecutionSequence += 1;
    interruptBackgroundExecution();
    executionState.pendingNotebookRecalculationIds = [];
    settleInterruptedNotebookExecution();
    cancelRuns((owner) => !detachedRuns.has(owner));
    analysisError.value = '';
    analysisStatus.value = 'idle';
  }
  /** Another work takes the place of this one: its runs end. */
  function dropRuns() {
    revivedModels.clear();
    detachedRuns.clear();
    executionState.foreground = null;
    executionState.analysisExecutionSequence += 1;
    cancelRuns();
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
   * changed cards become stale and wait for the user (the band offers rerun, duplicate and run, or fix):
   * nothing is recalculated without being asked.
   * Returns the cards that became blocked by this change (for the notice).
   * dataChanged false: after a card was calculated, for the cards that use its model.
   */
  function reclassifyCards({ dataChanged = true } = {}) {
    const newlyBlocked = [];
    let changed = false;
    const next = analysisHistory.value.map((block) => {
      // Fixed cards keep their stored status (their live state is shown, not stored).
      if (!block.signature || block.fixed) return block;
      // A card computing while the data change computes stale data: its run is dropped (it is no longer
      // 'running') and the card waits as stale.
      if (block.status === 'running') {
        if (!dataChanged || block.fixed || block.datasetId !== dataset.value.id) return block;
        changed = true;
        return { ...block, status: 'stale', statusBeforeRun: null, staleRevision: dataset.value.revision, errorMessage: null };
      }
      const { state, reasons } = classifyCard(block, dataset.value, analysisHistory.value);
      const status = state === 'otherData' ? block.status : state;
      if (state === 'blocked' && block.status !== 'blocked' && !block.fixed) newlyBlocked.push({ block, reasons });
      if (status === block.status) return block;
      changed = true;
      return { ...block, status, statusBeforeRun: null, errorMessage: state === 'error' ? block.errorMessage : null, ...(state === 'stale' ? { staleRevision: dataset.value.revision } : {}) };
    });
    if (changed) {
      analysisHistory.value = next;
      const selectedId = analysisResult.value?.id;
      if (selectedId) analysisResult.value = analysisHistory.value.find((block) => block.id === selectedId) || analysisResult.value;
    }
    return { newlyBlocked };
  }
  /** After the dataset changed: drop queued runs on replacement; cards take their state (nothing runs by itself). */
  function scheduleRecalculation({ datasetReplaced }) {
    if (datasetReplaced) {
      executionState.backgroundExecutionSequence += 1;
      executionState.activeBackgroundRecordId = null;
      executionState.pendingNotebookRecalculationIds = [];
    }
    return reclassifyCards();
  }
  // An error raised inside rStats.js: what to do next, and its own words as the detail (shown folded).
  // Studio's own checks already say what to fix.
  function runErrorMessage(error, messageLocale = locale.value) {
    const message = error?.message || String(error);
    if (!isRStatsError(error)) return { message: error instanceof RangeError || error instanceof TypeError ? inputProblem(message, messageLocale) : message, detail: '' };
    // "Cannot read properties of undefined": a column or a setting that was not given, in words that help nobody.
    if (error instanceof TypeError && /^Cannot (read|set) propert|is not (a function|iterable)/.test(message)) return { message: inputErrorCopy(messageLocale).settingsIncomplete, detail: '' };
    return { message: engineProblem(message, messageLocale) || inputErrorCopy(messageLocale).notCalculated, detail: message };
  }

  // The settings of a card, its formulas written for the present columns (services/formula-columns.js).
  function presentSettings(record, { mapping = null, options = record.options, data = dataset.value } = {}) {
    if (!options) return options;
    const written = rewriteSettings(withAddedSettings(options, record.section), { from: savedFormulaColumns(record, datasetVersions.value, dataset.value), to: formulaColumns(data), mapping });
    // Built from the chosen columns: also for the types and scales they have now (services/model-formulas.js).
    const before = datasetVersions.value?.[record.datasetVersion]?.dataset ?? record.inputSnapshot?.dataset;
    if (before?.variables?.length) {
      const known = mapping ? before.variables.map((variable) => ({ ...variable, id: mapping.get(variable.id) ?? variable.id })) : before.variables;
      written.analysisRowFilters = followedRowFilters(written.analysisRowFilters, known, data.allVariables ?? data.variables);
    }
    if (mapping || !before?.variables?.length || !record.options) return written;
    return { ...written, ...rebuiltFormulas(followedFormulas(record.options, before), record.options, written, before, data) };
  }

  // The models of other cards (services/card-models.js). A saved work holds what a model shows, not the parts that further
  // analyses calculate with: a model that was not made in this session is calculated again from the data kept with its card.
  const revivedModels = new Map();
  const cardOf = (id) => analysisHistory.value.find((record) => record.id === id);

  // Settings changed after the result was calculated. The form is compared with the settings of the card as they are written
  // for the present data, and with those that were asked for: a run can add to them (a seed that it drew).
  const askedSettings = new Map(); // record id → settingsKey at the start of its last run in this session
  const formSettings = computed(() => settingsKey(section.value, withoutMissingColumns(snapshotAnalysisOptions(analysisOptionRefs))));
  const resultSettings = computed(() => {
    const record = analysisResult.value;
    if (!record?.options) return null;
    try { return settingsKey(record.section, withoutMissingColumns(presentSettings(record))); } catch { return null; }
  });
  const settingsChanged = computed(() => {
    const record = analysisResult.value;
    // A typed table is calculated at every change.
    if (!record?.result || record.draft || record.section !== section.value || resultSettings.value === null) return false;
    if (record.datasetId && record.datasetId !== dataset.value.id) return false;
    return formSettings.value !== resultSettings.value && formSettings.value !== askedSettings.get(record.id);
  });
  // The names of all columns there were in this session: a setting can still hold one that was deleted.
  const columnNames = ref(new Map());
  watch(dataset, ({ id, variables }, before) => {
    columnNames.value = new Map([...(before?.id === id ? columnNames.value : []), ...variables.map((variable) => [variable.id, variable.name])]);
  }, { immediate: true, flush: 'sync' });
  const modelError = (key, card) => new Error(fillMessage(inputErrorCopy(locale.value)[key], { name: card?.title || card?.label || '' }));
  /** A calculation as plain data (analyses/execute.js); of the log, only the models it uses. */
  const jobOf = ({ section: id, dataset: data, options, sourceRows, executionLocale, records }) => ({
    section: id, dataset: { ...toRaw(data), variables: toRaw(data.variables), rows: toRaw(data.rows) }, options, sourceRows: toRaw(sourceRows), locale: locale.value, executionLocale,
    numericColumns: toRaw(numericColumnVariables.value), methods: forecastCompareAvailableMethods,
    records: records.map((record) => ({ record, model: handedOn(record) })).map(({ record, model }) => ({ id: record.id, section: record.section, title: record.title, handed: model?.fn ?? null, result: { values: toRaw(model?.value), dataNotes: (record.result?.dataNotes ?? []).map(({ key }) => ({ key })) }, code: toRaw(record.result?.code) ?? null, dependencies: { columnIds: record.dependencies?.columnIds ?? [] } })),
  });
  /** The card with its model as it can be calculated with. */
  const withModel = (card, values) => ({ ...toRaw(card), handed: handedOn(card).fn, result: { ...toRaw(card.result), values } });
  async function liveModel(card) {
    const saved = toRaw(handedOn(card)?.value);
    if (!saved || typeof saved !== 'object' || isLiveModel(saved)) return { of: saved, values: saved };
    const known = revivedModels.get(card.id);
    if (known?.of === saved && isLiveModel(known.values)) return known;
    const kept = card.inputSnapshot?.dataset;
    if (!kept?.variables?.length) return null;
    try {
      const data = cloneOptionValue(kept);
      const options = cloneOptionValue(presentSettings(card, { data }));
      const records = [];
      for (const id of modelCardIds(card.section, options)) {
        const model = cardOf(id);
        const used = card.dependencies?.models?.find((item) => item.id === id);
        const live = model && (!used || used.key === resultKey(model)) ? await liveModel(model) : null;
        if (!live) return null;
        records.push(withModel(model, live.values));
      }
      const { result } = await runJob(jobOf({ section: card.section, dataset: buildAnalysisDataset(data).dataset, options, sourceRows: data.rows, executionLocale: card.locale || locale.value, records }), { keep: true });
      // The same model, or none: a random part or another version of the engine would give other numbers than the card shows.
      // A note below the output that the version which made the card did not write yet is no difference.
      const [now, then] = [result, card.result].map(({ formattedByLocale }) => formattedByLocale?.en);
      if (now !== then && !now.startsWith(`${then}\n\n`)) return null;
      const live = { of: saved, values: toRaw(handedOn({ section: card.section, result })?.value) };
      for (const id of revivedModels.keys()) if (!cardOf(id)) revivedModels.delete(id); // cards deleted since
      revivedModels.set(card.id, live);
      return live;
    } catch { return null; }
  }
  async function recalculateModel(id, path) {
    const card = cardOf(id);
    await readyModels(modelCardIds(card.section, card.options), { path });
    const ownsQueue = !executionState.backgroundQueueRunning;
    const activeBefore = executionState.activeBackgroundRecordId;
    executionState.backgroundQueueRunning = true;
    executionState.activeBackgroundRecordId = id;
    try {
      await runAnalysis({ targetRecordId: id, background: true });
    } finally {
      if (executionState.activeBackgroundRecordId === id) executionState.activeBackgroundRecordId = activeBefore;
      if (ownsQueue) {
        executionState.backgroundQueueRunning = false;
        if (analysisStatus.value !== 'running') void drainNotebookRecalculationQueue();
      }
    }
    if (cardOf(id)?.status !== 'latest') throw modelError('modelFailed', card);
  }
  /**
   * The Notebook with the models of these cards ready to be used. A model that is out of date is calculated first; a fixed one
   * stays as it is, so nothing is calculated with it. A background run cannot start another one (`recalculate` false): the
   * queue has made its models ready. `comparedTo`: a saved result calculated again needs the models it had.
   */
  async function readyModels(ids, { path = [], comparedTo = null, recalculate = true } = {}) {
    const values = new Map();
    for (const id of ids) {
      const card = cardOf(id);
      if (!card) continue; // The form says that the model is missing.
      if (path.includes(id)) throw modelError('modelFailed', card);
      const next = [...path, id];
      if (comparedTo) {
        if (modelReplaced(comparedTo, card)) throw modelError('modelFailed', card);
      } else {
        // A model made from other data can be chosen for its predictions on these.
        const { state } = classifyCard(card, dataset.value, analysisHistory.value);
        if (!['latest', 'otherData'].includes(state)) {
          if (card.fixed) throw modelError('modelFixed', card);
          if (!recalculate || state === 'blocked') throw modelError('modelFailed', card);
          await recalculateModel(id, next);
        }
      }
      let live = await liveModel(cardOf(id) ?? card);
      if (!live && recalculate && !comparedTo && !card.fixed && card.datasetId === dataset.value.id) {
        await recalculateModel(id, next);
        live = await liveModel(cardOf(id) ?? card);
      }
      if (!live) throw modelError('modelFailed', card);
      values.set(id, live.values);
    }
    return analysisHistory.value.map((record) => (values.has(record.id) ? withModel(record, values.get(record.id)) : record));
  }

  // `draft`: the result is shown but not put into the Notebook (keepDraft does), and the one before stays until then.
  async function runAnalysis({ draft = false, targetRecordId = null, background = false, datasetOverride = null, comparisonSourceId = null, comparisonSourceRecord = null, localeOverride = null } = {}) {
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
    const storedDataset = toRaw(datasetOverride || dataset.value);
    let sourceDataset = storedDataset;
    let executionDataset = sourceDataset;
    const executionSection = background ? initialTarget.section : section.value;
    const executionColumns = formulaColumns(sourceDataset);
    // A comparison calculates the saved settings on the saved data: the form keeps them written for the present data.
    const executionOptions = withoutMissingColumns(background || isolatedExecution
      ? cloneOptionValue(presentSettings(initialTarget ?? comparisonSource, { options: toRaw((initialTarget ?? comparisonSource).options) || {}, data: sourceDataset }))
      : snapshotAnalysisOptions(analysisOptionRefs, toRaw));
    const getOption = (name) => executionOptions[name];
    const askedKey = background || isolatedExecution ? null : settingsKey(executionSection, executionOptions);
    const startingDatasetRevision = executionDataset.revision;
    const generatedBinding = bindingFor(executionSection);
    const generatedState = executionOptions.generatedForms?.[executionSection];
    const modelIds = generatedBinding ? modelCardIds(executionSection, executionOptions) : [];
    const executionDependencies = createAnalysisDependencies({
      section: executionSection,
      options: executionOptions,
      dataset: executionDataset,
      ...(generatedBinding ? {
        columnIds: stateColumnIds(generatedState, overloadBinding(generatedBinding, generatedState?.overloadId), executionDataset, analysisHistory.value),
        rowOrderSensitive: readsRowOrder(generatedBinding),
        independent: readsNoData(overloadBinding(generatedBinding, generatedState?.overloadId), generatedState),
        datasetWide: readsWholeData(overloadBinding(generatedBinding, generatedState?.overloadId), generatedState) || modelIds.some((id) => cardOf(id)?.dependencies?.datasetWide),
      } : {}),
    });
    // A table or values typed by hand: neither the data nor the row filter has a part in it.
    const independent = Boolean(executionDependencies.independent);
    // The condition of this analysis on its rows. A saved result is compared on its own data, which have it already.
    const rowCondition = independent ? '' : ownRowFilter(executionSection, executionOptions);
    // By itself: beside the row filter of the data, a number would do for a condition.
    const conditionProblem = rowCondition && !isolatedExecution ? rowFilterProblem(toRaw(storedDataset), rowCondition) : null;
    if (rowCondition && !isolatedExecution && !conditionProblem) sourceDataset = executionDataset = withOwnRows(storedDataset, rowCondition);
    let filterColumnNames = [];
    try {
      if (sourceDataset.rowFilter?.expression?.trim()) filterColumnNames = parseRowFilter(sourceDataset.rowFilter.expression, { variables: sourceDataset.allVariables ?? sourceDataset.variables }).columns;
    } catch { /* reported when the analysis runs */ }
    const rowFilterDependencies = { ...withRowFilterDependencies(executionDependencies, sourceDataset, filterColumnNames), ...(rowCondition ? { rowCondition } : {}) };
    const executionInputSnapshot = independent ? null : createAnalysisInputSnapshot(sourceDataset, rowFilterDependencies);
    // As classifyCard will read it: from the data as they are stored.
    const executionSignature = isolatedExecution && rowCondition ? comparisonSource.signature : analysisSignature(storedDataset, rowFilterDependencies);
    const startingSpecRevision = analysisSpecRevision.value;
    const isDetached = () => detachedRuns.has(executionId) && !background;
    const goesOn = !background && !draft && !isolatedExecution;
    const isCurrentExecution = () => {
      // Left to go on: recorded as it was asked for, with the state it has on the data of now.
      if (isDetached()) return true;
      if (background) {
        const currentBlock = analysisHistory.value.find((record) => record.id === targetRecordId);
        return isNotebookBackgroundExecutionCurrent(
          { executionId, recordId: targetRecordId },
          { executionId: executionState.backgroundExecutionSequence, recordId: currentBlock?.id, status: currentBlock?.status },
        );
      }
      if (isolatedExecution) return executionId === executionState.analysisExecutionSequence;
      return isNotebookExecutionCurrent(
        // The card keeps the settings it was calculated with: those of the form can be changed meanwhile.
        { executionId, datasetRevision: independent ? dataset.value.revision : startingDatasetRevision, specRevision: draft ? startingSpecRevision : analysisSpecRevision.value },
        { executionId: executionState.analysisExecutionSequence, datasetRevision: dataset.value.revision, specRevision: analysisSpecRevision.value },
      );
    };
    const shownFigure = draft && analysisResult.value?.draft && analysisResult.value.section === executionSection ? toRaw(analysisResult.value.figure) : null;
    if (!background) {
      executionState.foreground = { id: executionId, section: executionSection, draft, goesOn, target: targetRecordId };
      analysisStatus.value = 'running';
      analysisError.value = '';
    }
    if (targetRecordId) {
      // The same card, asked for again: only the last run counts.
      for (const [id, { target }] of [...detachedRuns]) if (target === targetRecordId) endDetachedRun(id);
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
    } else if (!background && !(draft && analysisResult.value?.draft)) {
      analysisResult.value = null;
    }
    try {
      const validationErrors = independent ? [] : validateDataset(sourceDataset);
      if (validationErrors.length) throw new Error(t('datasetInvalid'));
      if (conditionProblem) throw new Error(analysisRowsText(localeOverride || locale.value)('invalid'));
      let definitions;
      try {
        definitions = independent ? { dataset: { id: null, variables: [], rows: [] }, info: null } : buildAnalysisDataset(sourceDataset);
      } catch (error) {
        if (error.code) throw new Error(t('rowFilterInvalidForAnalysis'));
        throw error;
      }
      executionDataset = definitions.dataset;
      const dataDefinitions = structuredClone(definitions.info);
      const engineName = RSTATS_ENGINE_NAME;
      const engineVersion = RSTATS_ENGINE_VERSION;
      const studioVersion = STUDIO_VERSION;
      const executionLocale = localeOverride || locale.value;
      const absent = missingInFormula(executionSection, executionOptions);
      if (absent.length && !independent) throw new Error(fillMessage(inputErrorCopy(executionLocale).formulaColumnsMissing, { columns: absent.join(', ') }));
      const unusable = independent || isolatedExecution ? [] : unusableColumns(executionSection, executionOptions, sourceDataset, columnNames.value);
      if (unusable.length) {
        const words = cardStatusMessages[executionLocale] ?? cardStatusMessages.en;
        const reasons = unusable.map(({ kind, name }) => fillMessage(kind === 'missing' ? words.reasonMissing : words.reasonExcluded, { name }));
        throw new Error(fillMessage(inputErrorCopy(executionLocale).columnsUnusable, { reasons: reasons.join(', ') }));
      }
      const notebookRecords = modelIds.length ? await readyModels(modelIds, { path: targetRecordId ? [targetRecordId] : [], comparedTo: isolatedExecution ? comparisonSource : null, recalculate: !background }) : analysisHistory.value;
      const dependencies = modelIds.length ? { ...rowFilterDependencies, models: modelsUsed(modelIds, analysisHistory.value) } : rowFilterDependencies;
      if (!analysisModuleFor(executionSection)) throw new Error(t('comingSoon'));
      const { result, options: optionsAfter } = await runJob(jobOf({
        section: executionSection, dataset: executionDataset, options: executionOptions, sourceRows: sourceDataset.rows, executionLocale,
        records: notebookRecords.filter((item) => modelIds.includes(item.id)),
      }), { keep: mayHandOn(executionSection), owner: background ? null : executionId });
      // A seed drawn by the run.
      Object.assign(executionOptions, optionsAfter);
      if (!isCurrentExecution()) {
        // A newer change of the typed table is about to be calculated.
        if (draft) {
          if (executionId === executionState.analysisExecutionSequence) analysisStatus.value = 'idle';
          return;
        }
        if (!background && executionId === executionState.analysisExecutionSequence) {
          analysisError.value = notebookCopy.value.changedDuringRun;
          analysisErrorDetail.value = '';
          analysisStatus.value = 'error';
          if (targetRecordId) {
            analysisHistory.value = replaceNotebookBlock(analysisHistory.value, targetRecordId, {
              status: 'stale', statusBeforeRun: null, staleRevision: dataset.value.revision, errorMessage: null,
            });
            analysisResult.value = analysisHistory.value.find((record) => record.id === targetRecordId) || analysisResult.value;
          }
          void drainNotebookRecalculationQueue();
        }
        return;
      }
      const existing = targetRecordId
        ? analysisHistory.value.find((record) => record.id === targetRecordId)
        : null;
      if (targetRecordId && !existing) {
        detachedRuns.delete(executionId);
        if (!background && executionId === executionState.analysisExecutionSequence) {
          analysisStatus.value = 'idle';
          void drainNotebookRecalculationQueue();
        }
        return;
      }
      const timestamp = new Date().toISOString();
      const savedOptions = structuredClone(executionOptions);
      const usedColumns = usedFormulaColumns(savedOptions, executionColumns);
      // A comparison reads the columns kept with the card: its data are those of that card, not another version.
      const version = independent || comparisonSource ? { versions: datasetVersions.value, key: independent ? null : comparisonSource.datasetVersion ?? null } : addVersion(datasetVersions.value, toRaw(storedDataset), analysisHistory.value, { dependencies: rowFilterDependencies, recordId: targetRecordId });
      datasetVersions.value = version.versions;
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
            formulaColumns: usedColumns,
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
            formulaColumns: usedColumns,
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
              ...compareAnalysisResults(comparisonSource.result, result, { isUnusedName: (name) => formulaColumns(dataset.value).some((column) => column.name === name) && !executionColumns.some((column) => column.name === name) }),
              sourceEngineName: comparisonSource.engineName || null,
              sourceEngineVersion: comparisonSource.engineVersion || null,
              currentEngineName: engineName,
              currentEngineVersion: engineVersion,
              sourceStudioVersion: comparisonSource.studioVersion || null,
              currentStudioVersion: studioVersion,
            } : null,
            result,
          };
      withPlainParts(record);
      if (existing) {
        analysisHistory.value = replaceNotebookBlock(analysisHistory.value, targetRecordId, {
          revision: record.revision, inputRevision: record.inputRevision, resultRevision: record.resultRevision, updatedAt: record.updatedAt, engineName: record.engineName, engineVersion: record.engineVersion, studioVersion: record.studioVersion, locale: record.locale, options: record.options, result: record.result,
          dependencies: record.dependencies, inputSnapshot: record.inputSnapshot, formulaColumns: record.formulaColumns, signature: record.signature, errorSignature: null, datasetVersion: record.datasetVersion, recalculated: record.recalculated, dataDefinitions: record.dataDefinitions, datasetId: record.datasetId, status: record.status, statusBeforeRun: null, fixedAtRevision: record.fixedAtRevision, staleRevision: null,
        });
      } else if (draft) {
        record.draft = true;
        // The figure chosen for the typed table stays while its numbers change.
        if (shownFigure) record.figure = shownFigure;
      } else {
        analysisHistory.value = [record, ...analysisHistory.value];
      }
      if (askedKey) askedSettings.set(record.id, askedKey);
      const detached = isDetached();
      const told = detachedRuns.get(executionId)?.told;
      detachedRuns.delete(executionId);
      if ((!background && !detached) || analysisResult.value?.id === record.id) {
        analysisResult.value = analysisHistory.value.find((item) => item.id === record.id) || record;
      }
      if (!background && !detached) analysisStatus.value = 'done';
      if (!draft) reclassifyCards({ dataChanged: detached });
      if (detached) {
        if (told) ctx.onDetachedDone?.({ record: cardOf(record.id), open: () => openHistory(record) });
        return;
      }
    } catch (error) {
      if (error instanceof RunCancelled) return;
      if (isDetached()) {
        const { told } = detachedRuns.get(executionId);
        detachedRuns.delete(executionId);
        const { message, detail } = runErrorMessage(error);
        if (cardOf(targetRecordId)) {
          analysisHistory.value = replaceNotebookBlock(analysisHistory.value, targetRecordId, {
            ...createNotebookFailurePatch(message, { detail, inputsChanged: false, currentRevision: dataset.value.revision }), errorSignature: executionSignature,
          });
          if (analysisResult.value?.id === targetRecordId) analysisResult.value = cardOf(targetRecordId);
        }
        // The card tells it; without one there is no other place.
        if (told || !targetRecordId) ctx.onDetachedDone?.({ label: t(executionSection), error: message });
        return;
      }
      if (background ? executionId !== executionState.backgroundExecutionSequence : executionId !== executionState.analysisExecutionSequence) {
        return;
      }
      const currentTarget = targetRecordId ? analysisHistory.value.find((record) => record.id === targetRecordId) : null;
      const inputsChanged = background
        ? !currentTarget || currentTarget.status !== 'running'
        : isolatedExecution
          ? false
          : (!independent && dataset.value.revision !== startingDatasetRevision) || (draft && analysisSpecRevision.value !== startingSpecRevision);
      const failure = runErrorMessage(error, localeOverride || locale.value);
      if (draft) analysisResult.value = null;
      if (!background) {
        analysisError.value = inputsChanged ? notebookCopy.value.changedDuringRun : failure.message;
        analysisErrorDetail.value = inputsChanged ? '' : failure.detail;
      }
      if (targetRecordId && currentTarget) {
        const failurePatch = {
          ...createNotebookFailurePatch(failure.message, {
            detail: failure.detail,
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
  /** The figure shown with a result and its settings (components/ResultFigures.vue): how it is shown, not a new result. */
  function saveResultFigure(id, figure) {
    analysisHistory.value = replaceNotebookBlock(analysisHistory.value, id, { figure });
    if (analysisResult.value?.id === id) analysisResult.value = analysisHistory.value.find((record) => record.id === id) ?? { ...analysisResult.value, figure };
  }
  /** Puts the shown draft into the Notebook. */
  function keepDraft() {
    if (!analysisResult.value?.draft) return;
    const { draft: _draft, ...record } = toRaw(analysisResult.value);
    analysisHistory.value = [record, ...analysisHistory.value];
    analysisResult.value = analysisHistory.value[0];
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
    executionState.pendingNotebookRecalculationIds = mergeRecalculationQueue(executionState.pendingNotebookRecalculationIds, [id, executionState.queuedRecordId].filter(Boolean));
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
        executionState.queuedRecordId = id;
        try {
          // The models first: a background run in a background run would end this one.
          const models = modelCardIds(block.section, block.options);
          try { if (models.length) await readyModels(models, { path: [id] }); } catch { /* the run says why */ }
          // Interrupted meanwhile by a run of the reader: the card waits in the queue again.
          if (executionState.activeBackgroundRecordId !== id || cardOf(id)?.status !== 'stale') continue;
          await runAnalysis({ targetRecordId: id, background: true });
        } catch (error) {
          const current = analysisHistory.value.find((record) => record.id === id);
          if (current?.status === 'running') {
            const { message, detail } = runErrorMessage(error);
            analysisHistory.value = replaceNotebookBlock(analysisHistory.value, id, {
              status: 'error', statusBeforeRun: null, errorMessage: message, errorDetail: detail || null,
              errorSignature: current.dependencies ? analysisSignature(dataset.value, current.dependencies) : null,
            });
          }
        } finally {
          if (executionState.activeBackgroundRecordId === id) executionState.activeBackgroundRecordId = null;
          executionState.queuedRecordId = null;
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
    const liveState = current.signature ? classifyCard({ ...current, fixed: false }, dataset.value, analysisHistory.value).state : null;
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
    blocks.splice(Math.max(0, Math.min(index, blocks.length)), 0, settledBlock(block));
    analysisHistory.value = blocks;
    if (dataset.value) reclassifyCards({ dataChanged: false });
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
  // The list (components/SortableList.vue) says where a block goes; the move is one undo step.
  function moveNotebookBlockTo(from, to) {
    if (from === to || !analysisHistory.value[from] || to < 0 || to >= analysisHistory.value.length) return;
    recordNotebookOrderChange();
    analysisHistory.value = moveItem(analysisHistory.value, from, to);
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
    const originalDataset = cloneOptionValue(toRaw(snapshot.dataset));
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
  // Of the conditions on the rows, only that of the card's analysis: those written for other analyses since then stay.
  function putBackSettings(record, settings) {
    const { [record.section]: _now, ...others } = toRaw(analysisOptionRefs.analysisRowFilters.value) ?? {};
    const own = settings?.analysisRowFilters?.[record.section];
    restoreAnalysisOptions(analysisOptionRefs, settings && { ...settings, analysisRowFilters: own ? { ...others, [record.section]: own } : others });
  }
  function openHistory(record) {
    interruptForegroundRun();
    const currentRecord = analysisHistory.value.find((item) => item.id === record.id) || record;
    putBackSettings(currentRecord, presentSettings(currentRecord));
    settingsRestored.value += 1;
    section.value = currentRecord.section;
    analysisResult.value = currentRecord;
    analysisError.value = '';
    analysisStatus.value = 'done';
    closeMobileNavigation(false);
    closeNotebookPanel(false);
    void nextTick(() => document.querySelector('#main-content h1')?.focus());
    void drainNotebookRecalculationQueue();
  }
  /**
   * Put a card's settings into the form for the present data, to run them as a new card. Made from other data, or with
   * `mapping` (the card's column id → a present one): its columns become the present ones, of the same names when not mapped.
   * False when it cannot be run on them: its model was made from the other data.
   */
  function useCardSettings(record, mapping = null) {
    openHistory(record);
    if (!mapping && (!record.datasetId || record.datasetId === dataset.value.id)) return true;
    const columns = mapping ?? columnMappingByName(record, dataset.value);
    const { options } = remapOptionColumns(toRaw(record.options), columns);
    putBackSettings(record, presentSettings(record, { mapping: columns, options }));
    settingsRestored.value += 1;
    const model = record.datasetId !== dataset.value.id && modelCardIds(record.section, record.options).map(cardOf).find((card) => card?.datasetId === record.datasetId);
    if (!model) return true;
    analysisError.value = modelError('modelOtherData', model).message;
    analysisStatus.value = 'error';
    return false;
  }
  function formatDate(value) {
    return new Intl.DateTimeFormat(locale.value, { dateStyle: 'short', timeStyle: 'short' }).format(new Date(value));
  }
  function downloadResults() {
    if (!analysisResult.value) return;
    const bundle = createAnalysisExport(analysisResult.value, dataset.value);
    const blob = new Blob([analysisExportText(bundle)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `rstats-studio-${analysisResult.value.section}-reproducibility.json`;
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  async function copyResults(){if(analysisResult.value)await navigator.clipboard.writeText(analysisResult.value.result.formattedByLocale?.[resultLocale.value] ?? analysisResult.value.result.formatted ?? '');}
  const printResults = printPage;
  return {
    datasetVersions, columnNames, askedKeys: askedSettings,
    analysisResult, analysisHistory, analysisError, analysisErrorDetail, analysisStatus, stale, settingsChanged,
    interruptForegroundRun, cancelRun, dropRuns, clearActiveResult, markBlocksStale, scheduleRecalculation,
    runAnalysis, keepDraft, saveResultFigure, interruptBackgroundExecution, enqueueNotebookRecalculations, drainNotebookRecalculationQueue,
    toggleNotebookFixed, updateNotebookField, duplicateNotebookBlock, deleteNotebookBlock,
    recordNotebookOrderChange, restoreNotebookOrder, moveNotebookBlockTo,
    rerunNotebookBlock, compareNotebookBlock, openComparisonSource, formatComparisonValue, openHistory, useCardSettings,
    formatDate, downloadResults, copyResults, printResults,
  };
}
