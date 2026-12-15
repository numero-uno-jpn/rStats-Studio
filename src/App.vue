<script setup>
import { computed, defineAsyncComponent, nextTick, onBeforeUnmount, onMounted, provide, ref, watch } from 'vue';
import Worksheet from './components/Worksheet.vue';
import ColumnMiniDistribution from './components/ColumnMiniDistribution.vue';
import ColumnOverviewItem from './components/ColumnOverviewItem.vue';
import { analysisHelp } from './data/analysis-help.js';
import ReportBuilder from './components/ReportBuilder.vue';
import { formatPValue } from './services/statistical-format.js';
import AnalysisResultsPanels from './components/AnalysisResultsPanels.vue';
import RowFilterBar from './components/RowFilterBar.vue';
import VariableDefinitionsEditor from './components/VariableDefinitionsEditor.vue';
import ExcludedColumnsPanel from './components/ExcludedColumnsPanel.vue';
import ComputedColumnDialog from './components/ComputedColumnDialog.vue';
import AnalysisPicker from './components/AnalysisPicker.vue';
import NotebookRail from './components/NotebookRail.vue';
import AppToastHost from './components/AppToastHost.vue';
import AppDialogHost from './components/AppDialogHost.vue';
const ApiWorkbench = defineAsyncComponent(() => import('./components/ApiWorkbench.vue'));
import ChartBuilder from './components/ChartBuilder.vue';
import { createSampleDataset } from './data/sample.js';
import { createTranslator, supportedLocales } from './i18n/messages.js';
import { analysisCatalogue, searchAnalysisCatalogue } from './data/analysis-catalogue.js';
import { normalizeNotebookBlocksOnLoad } from './services/notebook.js';
import { useAnalysisOptions } from './composables/useAnalysisOptions.js';
import { useTheme } from './composables/useTheme.js';
import { useUndoHistory } from './composables/useUndoHistory.js';
import { useProjectFiles } from './composables/useProjectFiles.js';
import { useAnalysisChoices } from './composables/useAnalysisChoices.js';
import { useColumnSummary } from './composables/useColumnSummary.js';
import { useDataImport } from './composables/useDataImport.js';
import { useDatasetEditing } from './composables/useDatasetEditing.js';
import { useAnalysisNotebook } from './composables/useAnalysisNotebook.js';
import { useExampleLoaders } from './composables/useExampleLoaders.js';
import { analysisRegistry } from './analyses/registry.js';
import { analysisForms } from './analyses/forms.js';
import { dataPaneToggleLabelMessages, exportRowNamesLabels, notebookCopyMessages, paneResizeLabelMessages, paneToggleLabelMessages, provenanceLabelMessages, reportButtonLabels, skipToMainLabels, runStatusMessages, themeSettingMessages } from './i18n/app-copy.js';

const dataset = ref(createSampleDataset());
const exportRowNamesLabel = computed(() => exportRowNamesLabels[locale.value] || 'Include source row names');
const skipToMainLabel = computed(() => skipToMainLabels[locale.value] || 'Skip to main content');
const locale = ref(readLocale());
const section = ref('data');
const selectedVariableId = ref('score');
const theme = useTheme();
// App-wide undo/redo timeline (data edits, definitions, Notebook operations).
const undoHistory = useUndoHistory();
// Worksheet right-click "New column from an expression…": the dialog asks for the name and expression.
const computedColumnDialog = ref({ open: false, position: undefined, name: '' });
function openComputedColumnDialog({ position }) {
  let index = dataset.value.variables.length + 1;
  while (dataset.value.variables.some((variable) => variable.name === 'computed_' + index)) index += 1;
  computedColumnDialog.value = { open: true, position, name: 'computed_' + index };
}
function createComputedColumn({ name, expression }) {
  if (addComputedVariable({ name, expression, position: computedColumnDialog.value.position })) computedColumnDialog.value.open = false;
}
const analysisOptionState = useAnalysisOptions(dataset);
const {
  analysisVariable, outcomeVariable, groupVariable, predictorVariable, regressionConfidence, regressionFormula,
  regressionWeights, regressionNaAction, regressionContrasts, regressionLevels, regressionEmmEnabled,
  regressionEmmVariables, regressionEmmByVariable, regressionEmmWeights, regressionEmmLevel, regressionEmmType,
  regressionEmmAdjust, regressionEmmComparisons, regressionEmmComparisonAdjust, regressionEmmAlpha,
  regressionEmmAdvancedOptionsJson, regressionIntercept, regressionModelType, ordinalResponseVariable,
  ordinalPredictorVariables, ordinalMethod, ordinalNaAction, ordinalWeights, ordinalOffset, ordinalStart,
  ordinalMaxit, ordinalReltol, ordinalContrasts, ordinalLevels, ordinalFormula, ordinalPlotVariable,
  ordinalPlotType, ordinalPlotN, ordinalPlotFrom, ordinalPlotTo, ordinalPlotAt, cumincTimeVariable,
  cumincStatusVariable, cumincGroupVariable, cumincStrataVariable, cumincCencode, cumincRho, cumincTimes,
  survivalTimeVariable, survivalStatusVariable, survivalGroupVariable, survivalFun, survivalRho, survivalCtype,
  survivalStype, survivalRobust, survivalRmean, survivalRmeanLimit, survivalConfType, survivalConfInt,
  survivalScale, survivalStartVariable, survivalIdVariable, survivalWeightsVariable, coxTimeVariable,
  coxStatusVariable, coxPredictorVariables, coxStrataVariable, coxFormula, coxTies, coxConfLevel, coxRobust,
  coxZphTransform, coxZphGlobal, coxSurvivalProfiles, coxSurvivalConfType, coxSurvivalConfInt,
  coxSurvivalTimes, glmResponseVariable, glmPredictorVariables, glmFamily, glmLink, glmQuasiVariance, glmTheta,
  glmPower, glmFormula, glmWeights, glmOffset, glmNaAction, glmStart, glmEpsilon, glmMaxit, glmFactorContrast,
  glmLevels, glmShowConfint, glmConfidence, glmConfintTest, glmShowAnova, glmAnovaTest, glmDispersion,
  blandAltmanXVariable, blandAltmanYVariable, blandAltmanTwo, blandAltmanMode, blandAltmanConfLevel,
  blandAltmanCiMethod, qualityValueVariable, qualityChartType, qualitySubgroupVariable, qualityQccType,
  qualitySizeVariable, qualityNewDataVariable, qualityNewSizeVariable, qualityLSL, qualityUSL, qualityTarget,
  qualityCapabilityConfidence, qualityStdDev, qualityStdDevValue, qualityLimits, qualityConfidenceLevel,
  qualityCenter, qualityNSigmas, qualityRunLength, qualityK, qualityHeadStart, qualityDecisionInterval,
  qualitySeShift, qualityLambda, metaEffectVariable, metaSeVariable, metaStudyVariable, metaInputMode,
  metaBinaryMethod, metaBinaryMeasure, metaBinaryUseGroupSizes, metaBinaryAiVariable, metaBinaryBiVariable,
  metaBinaryCiVariable, metaBinaryDiVariable, metaBinaryN1Variable, metaBinaryN2Variable, metaBinaryX1Variable,
  metaBinaryT1Variable, metaBinaryX2Variable, metaBinaryT2Variable, metaBinaryAdd, metaBinaryTo,
  metaBinaryDrop00, metaBinaryCorrect, metaBinaryLevel, metaBinaryFlip, metaBinaryPlim,
  metaBinaryAdvancedOptionsJson, metaModeratorVariable, metaRegExponentiate, metaSubgroupVariable,
  metaSubgroupTauCommon, metaSubgroupExponentiate, metaBiasMethod, metaBiasTrimfill, metaBiasSide,
  metaBiasMaxiter, metaBiasExponentiate, metaInfluencePooled, metaInfluenceExponentiate, metaCumulativePooled,
  metaCumulativeOrderVariable, metaCumulativeExponentiate, stationValueVariable, stationOrderVariable,
  stationFrequency, stationAlpha, stationDMax, stationDType, stationDTest, stationDSeasonalTest,
  stationDSeasonalMax, decompValueVariable, decompOrderVariable, decompMethod, decompFrequency, decompSWindow,
  decompRobust, decompSDegree, decompTDegree, decompLDegree, decompTWindow, decompLWindow, decompSJump,
  decompTJump, decompLJump, decompInner, decompOuter, tscvFamily, spectrumSeriesVariables, spectrumMethod,
  spectrumFrequency, spectrumTaper, spectrumPad, spectrumFast, spectrumDemean, spectrumDetrend,
  spectrumNaAction, spectrumLogY, spectrumCpgramEnabled, spectrumSmoothingMode, spectrumSpans,
  spectrumKernelType, spectrumKernelM, spectrumKernelR, spectrumKernelCoefficients, spectrumArMethod,
  spectrumArOrder, spectrumNFreq, forecastCompareModels, forecastCompareValueVariable,
  forecastCompareOrderVariable, forecastCompareFrequency, forecastCompareHorizon, forecastCompareInitialWindow,
  forecastCompareLevel, forecastCompareReference, forecastCompareAlternative, forecastComparePower,
  forecastCompareCrostonAlpha, forecastCompareXregVariables, forecastCompareFutureXreg,
  forecastCompareTslmTrend, forecastCompareTslmSeason, forecastCompareDrift, forecastCompareSesInitial,
  forecastCompareSesAlpha, forecastCompareHoltInitial, forecastCompareHoltDamped,
  forecastCompareHoltExponential, forecastCompareHwInitial, forecastCompareHwSeasonal, forecastCompareHwDamped,
  tscvArimaP, tscvArimaD, tscvArimaQ, tscvArimaSeasonalP, tscvArimaSeasonalD, tscvArimaSeasonalQ,
  tscvArimaMethod, tscvIncludeMean, tscvIncludeDrift, tscvArimaMode, tscvAutoIc, tscvAutoStepwise,
  tscvAutoNmodels, tscvAutoApproximation, tscvAutoMaxP, tscvAutoMaxQ, tscvAutoMaxSeasonalP,
  tscvAutoMaxSeasonalQ, tscvAutoMaxOrder, tscvAutoMaxD, tscvAutoMaxSeasonalD, tscvAutoTest,
  tscvAutoSeasonalTest, tscvAutoAlpha, tscvAutoStationary, tscvAutoAllowMean, tscvAutoAllowDrift,
  tscvValueVariable, tscvOrderVariable, tscvFrequency, tscvHorizon, tscvInitialWindow, tscvModel, tscvDamped,
  tscvIc, tscvAdditiveOnly, tscvRestrict, tscvLambda, etsValueVariable, etsOrderVariable, etsModel, etsDamped,
  etsFrequency, etsHorizon, etsLevel, etsIc, etsLambda, etsAlpha, etsBeta, etsGamma, etsPhi, etsAdditiveOnly,
  etsAllowMultiplicativeTrend, etsRestrict, etsOptCrit, etsNmse, etsNpaths, etsSeed, etsForecastBiasAdj,
  arimaValueVariable, arimaOrderVariable, arimaP, arimaD, arimaQ, arimaSeasonalP, arimaSeasonalD,
  arimaSeasonalQ, arimaFrequency, arimaHorizon, arimaLevel, arimaMethod, arimaIncludeMean, arimaIncludeDrift,
  arimaLambda, arimaBiasAdj, arimaMode, arimaApproximation, arimaSeasonal, arimaAlpha, arimaStartP,
  arimaStartQ, arimaStartSeasonalP, arimaStartSeasonalQ, arimaAutoD, arimaAutoSeasonalD, arimaIncludeConstant,
  arimaIc, arimaStepwise, arimaNmodels, arimaMaxP, arimaMaxQ, arimaMaxSeasonalP, arimaMaxSeasonalQ,
  arimaMaxOrder, arimaMaxD, arimaMaxSeasonalD, arimaTest, arimaSeasonalTest, arimaStationary, arimaAllowMean,
  arimaAllowDrift, metaTauMethod, metaTauCiMethod, metaRandomCiMethod, metaConfidence, metaExponentiate,
  metaPrediction, networkTreatment1Variable, networkTreatment2Variable, networkReferenceGroup,
  networkConfidence, networkSmallValues, networkExponentiate, frequencyVariable, multivariateMethod,
  multivariateVariables, multivariateCenter, multivariateScale, multivariateRank, multivariateTol,
  multivariatePC1, multivariatePC2, multivariatePlotScale, multivariatePcBiplot, multivariateDistance,
  multivariateMinkowskiP, multivariateLinkage, multivariateClusters, multivariateHeight, multivariateMembers,
  multivariateLabelVariable, multivariateHang, multivariateDiag, multivariateUpper, multivariateSilhouette,
  multivariateKmeansCenters, multivariateKmeansAlgorithm, multivariateKmeansIterMax, multivariateKmeansNstart,
  multivariateSeed, multivariateKmeansX, multivariateKmeansY, multivariateResponses, multivariatePredictors,
  multivariateManovaTol, multivariateManovaNaAction, multivariateManovaIntercept, multivariateLdaGrouping,
  multivariateLdaPredictors, multivariateLdaTol, multivariateLdaPrior, multivariateLdaNaAction,
  multivariateLdaDimen, multivariateLdaCV, multivariateLdaNewdata, multivariateCaRows, multivariateCaColumns,
  multivariateCaNaAction, multivariateCaDimensions, multivariateCaCoordinateType, multivariateCaSupRows,
  multivariateCaSupColumns, multivariateCaAxis1, multivariateCaAxis2, multivariateMdsDimensions,
  multivariateMdsDistance, multivariateMdsMinkowskiP, multivariateMdsAdd, multivariateMdsXRet, method,
  ttestMode, pairedVariable, ttestMu, ttestAlternative, ttestConfidence, anovaVarEqual, anovaPostHoc,
  correlationMethod, correlationAlternative, correlationConfidence, correlationExact, correlationContinuity,
  nonparametricAlternative, nonparametricMu, nonparametricExact, nonparametricCorrect, nonparametricConfInt,
  nonparametricConfLevel, nonparametricTolRoot, nonparametricPostHoc, nonparametricAdjust,
  nonparametricNemenyiDist, analysisOptionRefs, analysisSpecRevision, forecastCompareDefaultMethods,
  forecastCompareAvailableMethods, etsModelChoices, networkTreatments, glmLinkChoicesByFamily, glmLinkChoices,
} = analysisOptionState;
// Columns marked "not used" are left out of every variable list (the analyses still read the full data).
const visibleVariables = computed(() => dataset.value.variables.filter((variable) => !variable.excluded));
const analysisChoiceDataset = computed(() => visibleVariables.value.length === dataset.value.variables.length
  ? dataset.value : { ...dataset.value, variables: visibleVariables.value });
const {
  numericVariables, cumincStatusLevels, numericColumnVariables, categoricalVariables,
  regressionFactorVariables, coxProfileFormulaSupported, coxProfileVariables, coxProfileLevels,
  addCoxSurvivalProfile, removeCoxSurvivalProfile, nonparametricGroupCount, applyDatasetDefaults, formulaAlias,
  buildGlmFormula, buildCoxFormula,
} = useAnalysisChoices({
  ...analysisOptionState, dataset: analysisChoiceDataset, locale, selectedVariableId,
});
const reportBuilderOpen = ref(false);
const paneSizes = ref({ left: 360, right: 310 });
const dataPaneExpanded = ref(false);
const dataPaneToggleLabel = computed(() => {
  const copy = dataPaneToggleLabelMessages[locale.value];
  return copy ? (dataPaneExpanded.value ? copy.restore : copy.expand) : 'Expand data area';
});
const leftPaneCollapsed = ref(false);
// The Notebook starts as a thin rail; whether it is open is remembered in this browser.
function readNotebookOpen() {
  try { return localStorage.getItem('rStatsStudioNotebookOpen') === '1'; } catch { return false; }
}
const rightPaneCollapsed = ref(!readNotebookOpen());
watch(rightPaneCollapsed, (collapsed) => {
  try { localStorage.setItem('rStatsStudioNotebookOpen', collapsed ? '0' : '1'); } catch { /* a preference only */ }
});
const mobileNavOpen = ref(false);
const mobileViewport = ref(false);
const settingsOpen = ref(false);
const settingsDialogRef = ref(null);
const settingsButtonRef = ref(null);
const mobileMenuButtonRef = ref(null);
const primaryNavigationRef = ref(null);
const importDialogRef = ref(null);
const importDialogOpener = ref(null);
const notebookOpen = ref(false);
const notebookDrawerViewport = ref(false);
const notebookMobileToggleRef = ref(null);
const notebookInspectorRef = ref(null);
const analysisSearch = ref('');
const expandedAnalysisGroups = ref(['describe', 'compare']);
const worksheetRef = ref(null);

const tx = computed(() => createTranslator(locale.value));
const t = (key) => tx.value(key);
const analysisMethodHelp = computed(() => analysisHelp[locale.value]?.[section.value]
  ? { label: analysisHelp[locale.value].label, description: analysisHelp[locale.value][section.value] }
  : analysisHelp.en[section.value] ? { label: analysisHelp.en.label, description: analysisHelp.en[section.value] } : null);
const reportButtonLabel = computed(() => reportButtonLabels[locale.value] || 'Create report');
const workspaceGridStyle = computed(() => ({
  '--left-pane-width': paneSizes.value.left + 'px',
  '--right-pane-width': paneSizes.value.right + 'px',
}));
const paneResizeLabels = computed(() => paneResizeLabelMessages[locale.value] || {left:'Resize worksheet pane',right:'Resize Notebook or inspector pane'});
const paneToggleLabels = computed(() => paneToggleLabelMessages[locale.value] || {leftHide:'Hide worksheet pane',leftShow:'Show worksheet pane',rightHide:'Hide right pane',rightShow:'Show right pane'});
const notebookCopy = computed(() => notebookCopyMessages[locale.value] || {});
const themeCopy = computed(() => themeSettingMessages[locale.value] || themeSettingMessages.en);
const selectedVariable = computed(() => dataset.value.variables.find((v) => v.id === selectedVariableId.value));
const {
  selectedSummary, selectedNormality, selectedFrequencySummary, selectedRowRange, summaryStatus,
  onWorksheetRange, refreshSelectedSummary,
} = useColumnSummary({
  dataset, selectedVariable, selectedVariableId,
});
const selectedVariableValues = computed(() => {
  if (!selectedVariable.value) return [];
  const rows = selectedRowRange.value ? dataset.value.rows.slice(selectedRowRange.value.startRow, selectedRowRange.value.endRow + 1) : dataset.value.rows;
  return rows.map((row) => row[selectedVariable.value.name]);
});
const selectedLevels = computed(() => selectedVariable.value && selectedVariable.value.role !== 'continuous' && selectedVariable.value.role !== 'id' ? [...new Set(dataset.value.rows.map((row) => row[selectedVariable.value.name]).filter((value) => value !== null && value !== ''))].slice(0, 30) : []);
const provenanceLabels = computed(() => provenanceLabelMessages[locale.value] || {});
const selectedImportAnnotations = computed(() => {
  const id = selectedVariable.value?.id;
  if (!id) return [];
  return dataset.value.rows.flatMap((row) => {
    const metadata = row.__importMeta?.[id];
    return metadata ? [{ row: row.__sourceRowName ?? row.__rowId, metadata }] : [];
  });
});
const selectedOriginalMissingTags = computed(() => {
  const tags = selectedVariable.value?.source?.originalMissingTags;
  return Array.isArray(tags) ? [...new Set(tags.filter((tag) => tag !== null && tag !== undefined && tag !== ""))].slice(0, 30) : [];
});
const sourceRowNamePreview = computed(() => dataset.value.rows.filter((row) => row.__sourceRowName !== undefined).slice(0, 20));

const navGroups = computed(() => [
  { label:'workspace', items:[{id:'data',icon:'▦'},{id:'variables',icon:'⌗'},{id:'api-lab',icon:'ƒ'}] },
]);
const visibleAnalysisGroups = computed(() => searchAnalysisCatalogue(
  analysisCatalogue,
  analysisSearch.value,
  (id) => t(id),
).map((group) => ({ ...group, label: t(group.labelKey) })));
function analysisGroupExpanded(id) {
  return Boolean(analysisSearch.value.trim()) || expandedAnalysisGroups.value.includes(id);
}
function toggleAnalysisGroup(id) {
  if (analysisSearch.value.trim()) return;
  expandedAnalysisGroups.value = expandedAnalysisGroups.value.includes(id)
    ? expandedAnalysisGroups.value.filter((item) => item !== id)
    : [...expandedAnalysisGroups.value, id];
}
const isDataView = computed(() => ['data','variables'].includes(section.value));

function readLocale() {
  try { return localStorage.getItem('rStatsStudioLocale') || 'en'; } catch { return 'en'; }
}
function setLocale(value) {
  if (!supportedLocales.some((item) => item.code === value)) return;
  locale.value = value;
  try { localStorage.setItem('rStatsStudioLocale', value); } catch { /* Preferences are optional. */ }
  document.documentElement.lang = value;
}
function openSettings() {
  settingsOpen.value = true;
  void nextTick(() => getFocusableElements(settingsDialogRef.value)[0]?.focus());
}
function closeSettings(restoreFocus = true) {
  const wasOpen = settingsOpen.value;
  settingsOpen.value = false;
  if (wasOpen && restoreFocus) void nextTick(() => settingsButtonRef.value?.focus());
}
function handleSettingsDialogKeydown(event) {
  if (event.key === 'Escape') {
    event.preventDefault();
    closeSettings(true);
    return;
  }
  if (event.key !== 'Tab') return;
  const focusable = getFocusableElements(settingsDialogRef.value);
  if (!focusable.length) {
    event.preventDefault();
    settingsDialogRef.value?.focus();
    return;
  }
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (!settingsDialogRef.value?.contains(document.activeElement)) {
    event.preventDefault();
    (event.shiftKey ? last : first).focus();
  } else if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}
const {
  analysisResult, analysisHistory, analysisError, analysisStatus, stale,
  draggedNotebookBlockId, dragOverNotebookBlockId,
  interruptForegroundRun, clearActiveResult, markBlocksStale, scheduleRecalculation,
  runAnalysis, interruptBackgroundExecution, enqueueNotebookRecalculations, drainNotebookRecalculationQueue,
  toggleNotebookFixed, updateNotebookField, duplicateNotebookBlock, deleteNotebookBlock,
  recordNotebookOrderChange, restoreNotebookOrder, moveNotebookBlock,
  startNotebookBlockDrag, reorderNotebookBlockOnDragEnter, dropNotebookBlock, endNotebookBlockDrag,
  rerunNotebookBlock, compareNotebookBlock, openComparisonSource, formatComparisonValue, openHistory,
  formatDate, downloadResults, copyResults, printResults,
} = useAnalysisNotebook({
  ...analysisOptionState, closeMobileNavigation, closeNotebookPanel, dataset, locale, notebookCopy,
  numericColumnVariables, section, t,
});
const {
  datasetHistory, datasetAudit, historyPanelOpen, hasLegacyAuditEntries, auditSearch, auditActionFilter,
  auditActionOptions, filteredDatasetAudit, commitDatasetChange, describeDatasetChange, describeAuditAction,
  exportDatasetAudit, formatAuditValue, describeAuditChange, undoDatasetEdit, redoDatasetEdit,
  handleDatasetHistoryShortcut, onWorksheetChange, addRow, addVariable, onVariableReorder, updateVariableName,
  handleVariableNameChange, deleteVariable, updateVariableType, updateVariableRole, updateVariableDefinition, setVariablesExcluded, insertVariable, addComputedVariable, convertVariableValues,
} = useDatasetEditing({
  dataset, locale, markBlocksStale, notebookCopy, scheduleRecalculation, section, selectedVariable, selectedVariableId,
  t, worksheetRef,
});
const {
  includeSourceRowNames, reportDrafts, downloadDelimitedData, exportCsv, exportTsv, saveLocal,
  saveReportDrafts, downloadProject, importProjectFile, loadLocal,
} = useProjectFiles({
  analysisError, analysisHistory, analysisResult, analysisStatus, applyDatasetDefaults, dataset, datasetAudit,
  datasetHistory, enqueueNotebookRecalculations, locale, refreshSelectedSummary, setLocale, t,
});
const {
  pendingDataset, pendingImportFile, importOptionsJson, appliedImportOptionsJson, importSettingsError,
  importSettingsBusy, importOptionsDirty, importReaderLabels, parsedImportOptions, importFileExtension,
  importDelimiter, importEncoding, importRowNames, importDateMode, importUserNa, importDataFile,
  updateImportReaderOption, updateImportDelimiter, updateImportEncoding, updateImportRowNames,
  updateImportDateMode, updateImportUserNa, parseImportOptions, applyImportSettings, changeImportSheet,
  confirmImport, cancelImport,
} = useDataImport({
  applyDatasetDefaults, commitDatasetChange, importDialogOpener, locale, t,
});
// Move focus to the first visible heading of the shown view (the page h1 is hidden in the
// data and analysis views), so keyboard and screen-reader users land on the new content.
function focusVisibleHeading(selectors) {
  const heading = selectors.map((selector) => document.querySelector(selector))
    .find((element) => element && element.getClientRects().length > 0);
  if (!heading) return null;
  if (!heading.hasAttribute('tabindex')) heading.setAttribute('tabindex', '-1');
  heading.focus({ preventScroll: true });
  return heading;
}
// The dataset row filter: stored with the data definitions and recorded in the change history.
function applyRowFilter(expression) {
  const { rowFilter: _previousFilter, ...rest } = dataset.value;
  commitDatasetChange(expression ? { ...rest, rowFilter: { expression } } : rest, { auditAction: 'row-filter' });
}
// Header switch between the three areas; "Analysis" returns to the last analysis opened.
const lastAnalysisSection = ref('descriptives');
watch(section, (id) => { if (!['data', 'variables', 'api-lab'].includes(id)) lastAnalysisSection.value = id; });
const currentView = computed(() => (['data', 'variables'].includes(section.value) ? 'data' : section.value === 'api-lab' ? 'api-lab' : 'analysis'));
const viewTabs = computed(() => [
  { id: 'data', target: 'data', label: t('data') },
  { id: 'analysis', target: lastAnalysisSection.value, label: t('analysisArea') },
  { id: 'api-lab', target: 'api-lab', label: t('apiLab') },
]);
function navigate(id) {
  interruptForegroundRun();
  section.value = id;
  closeMobileNavigation(false);
  void nextTick(() => focusVisibleHeading(['.options-card .card-title h2', '#main-content h1', '#main-content h2']));
  clearActiveResult();
}
const runStatusAnnouncement = computed(() => {
  const copy = runStatusMessages[locale.value] || runStatusMessages.en;
  if (analysisStatus.value === 'running') return copy.running;
  return analysisStatus.value === 'done' && analysisResult.value ? copy.done : '';
});
// Run from the button: on success, bring the results heading into view and focus it.
async function runAndShowResults() {
  await runAnalysis();
  if (analysisStatus.value !== 'done' || !analysisResult.value) return;
  await nextTick();
  const heading = focusVisibleHeading(['.results-card .results-heading h2']);
  const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  heading?.scrollIntoView({ block: 'start', behavior: reduceMotion ? 'auto' : 'smooth' });
}
function getFocusableElements(root) {
  if (!root) return [];
  return [...root.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), summary, [contenteditable="true"], [tabindex]:not([tabindex="-1"])')]
    .filter((element) => !element.hasAttribute('hidden') && element.getClientRects().length > 0);
}
function openMobileNavigation() {
  mobileNavOpen.value = true;
  void nextTick(() => getFocusableElements(primaryNavigationRef.value)[0]?.focus());
}
function closeMobileNavigation(restoreFocus = true) {
  const wasOpen = mobileNavOpen.value;
  mobileNavOpen.value = false;
  if (wasOpen && restoreFocus) void nextTick(() => mobileMenuButtonRef.value?.focus());
}
function updateMobileViewport() {
  mobileViewport.value = window.matchMedia('(max-width: 720px)').matches;
  notebookDrawerViewport.value = window.matchMedia('(max-width: 1180px)').matches;
  if (!mobileViewport.value) mobileNavOpen.value = false;
  if (!notebookDrawerViewport.value) notebookOpen.value = false;
}
function openNotebookPanel() {
  notebookOpen.value = true;
  void nextTick(() => requestAnimationFrame(() => {
    const first = getFocusableElements(notebookInspectorRef.value)[0];
    (first || notebookInspectorRef.value)?.focus();
  }));
}
function closeNotebookPanel(restoreFocus = true) {
  const wasOpen = notebookOpen.value;
  notebookOpen.value = false;
  if (wasOpen && restoreFocus) void nextTick(() => notebookMobileToggleRef.value?.focus());
}
function handleImportDialogKeydown(event) {
  if (event.key === 'Escape') {
    event.preventDefault();
    cancelImport();
    return;
  }
  if (event.key !== 'Tab') return;
  const focusable = getFocusableElements(importDialogRef.value);
  if (!focusable.length) {
    event.preventDefault();
    importDialogRef.value?.focus();
    return;
  }
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (!importDialogRef.value?.contains(document.activeElement)) {
    event.preventDefault();
    (event.shiftKey ? last : first).focus();
  } else if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}
watch(pendingDataset, async (next, previous) => {
  if (next && !previous) {
    await nextTick();
    getFocusableElements(importDialogRef.value)[0]?.focus();
  } else if (!next && previous) {
    await nextTick();
    const opener = importDialogOpener.value;
    if (opener?.isConnected) opener.focus();
    else document.querySelector('.page-heading h1')?.focus();
    importDialogOpener.value = null;
  }
});
function handleGlobalKeydown(event) {
  if (settingsOpen.value) {
    if (event.key === 'Escape') {
      event.preventDefault();
      closeSettings(true);
    } else if (event.key === 'Tab') {
      handleSettingsDialogKeydown(event);
    }
    return;
  }
  if (notebookOpen.value && notebookDrawerViewport.value) {
    if (event.key === 'Escape') {
      event.preventDefault();
      closeNotebookPanel(true);
      return;
    }
    if (event.key === 'Tab') {
      const focusable = getFocusableElements(notebookInspectorRef.value);
      if (focusable.length) {
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && (document.activeElement === first || !notebookInspectorRef.value?.contains(document.activeElement))) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
      return;
    }
  }
  if (mobileNavOpen.value) {
    if (event.key === 'Escape') {
      event.preventDefault();
      closeMobileNavigation(true);
      return;
    }
    if (event.key === 'Tab') {
      const focusable = getFocusableElements(primaryNavigationRef.value);
      if (focusable.length) {
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && (document.activeElement === first || !primaryNavigationRef.value?.contains(document.activeElement))) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
      return;
    }
  }
  handleDatasetHistoryShortcut(event);
}
function onVariableSelect(id) { selectedVariableId.value = id; }


let paneDrag = null;
function applyPaneSize(side, value) {
  const limits = side === 'left' ? [280, 520] : [260, 460];
  paneSizes.value = { ...paneSizes.value, [side]: Math.max(limits[0], Math.min(limits[1], Math.round(value))) };
}
function movePaneResize(event) {
  if (!paneDrag || event.pointerId !== paneDrag.pointerId) return;
  const delta = event.clientX - paneDrag.startX;
  applyPaneSize(paneDrag.side, paneDrag.startValue + (paneDrag.side === 'left' ? delta : -delta));
}
function stopPaneResize(event) {
  if (paneDrag && event.pointerId !== paneDrag.pointerId) return;
  paneDrag = null;
  document.removeEventListener('pointermove', movePaneResize, true);
  document.removeEventListener('pointerup', stopPaneResize, true);
  document.removeEventListener('pointercancel', stopPaneResize, true);
}
function startPaneResize(side, event) {
  if (event.button !== 0) return;
  paneDrag = { side, pointerId: event.pointerId, startX: event.clientX, startValue: paneSizes.value[side] };
  event.currentTarget?.focus?.();
  // Capture-phase document listeners continue tracking even when the pointer leaves
  // the narrow separator or the browser retargets events during pointer capture.
  document.addEventListener('pointermove', movePaneResize, true);
  document.addEventListener('pointerup', stopPaneResize, true);
  document.addEventListener('pointercancel', stopPaneResize, true);
  event.preventDefault();
}
function resizePaneWithKeyboard(side, event) {
  if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
  event.preventDefault();
  const delta = event.key === 'ArrowRight' ? 16 : -16;
  applyPaneSize(side, paneSizes.value[side] + (side === 'left' ? delta : -delta));
}
const {
  loadNetworkMetaExample, loadMetaRegressionExample, loadMetaSubgroupExample, loadPublicationBiasExample,
  loadMetaInfluenceExample, applyStationarityToArima, loadStationarityExample, loadDecompositionExample,
  loadTscvExample, loadEtsExample, loadSpectrumExample, loadForecastComparisonExample,
  loadArimaXregComparisonExample, loadArimaComparisonExample, loadEtsComparisonExample, loadTslmExample,
  loadCrostonExample, loadArimaExample, loadMetaCumulativeExample, loadMetaExample, loadBinaryMetaExample,
} = useExampleLoaders({
  ...analysisOptionState, analysisError, analysisResult, analysisStatus, applyDatasetDefaults,
  commitDatasetChange, dataset, section,
});
function formatNumber(value) {
  return value===null||value===undefined||!Number.isFinite(value)?'—':new Intl.NumberFormat(locale.value,{maximumFractionDigits:4}).format(value);
}
function regressionCoefficientRows(fit, confidenceInterval, variables) {
  let tableIndex = 0;
  return (fit.coefNames || []).map((term, index) => {
    const match = /^(?:factor\()?v(\d+)\)?(.*)$/.exec(term);
    const variable = match ? variables?.[Number(match[1]) - 1] : null;
    const suffix = match?.[2] || '';
    const name = term === '(Intercept)' ? term : variable
      ? (variable.label || variable.name) + (suffix ? ' (' + suffix + ')' : '')
      : term;
    if (!Number.isFinite(fit.coefficients?.[index])) {
      return { name, term, aliased: true, estimate: null, stdError: null, tValue: null, pValue: null };
    }
    const row = {
      name, term, aliased: false,
      estimate: fit.coefTable.estimate[tableIndex],
      stdError: fit.coefTable.stdError[tableIndex],
      lowerCI: confidenceInterval?.lower?.[index] ?? null,
      upperCI: confidenceInterval?.upper?.[index] ?? null,
      tValue: fit.coefTable.tValue[tableIndex],
      pValue: fit.coefTable.pValue[tableIndex],
    };
    tableIndex += 1;
    return row;
  });
}
function percentageWidth(value, total) {
  return (total > 0 ? (value / total) * 100 : 0) + '%';
}
// Shared with the per-analysis settings forms (src/analyses/**/Form.vue).
provide('analysisContext', {
  ...analysisOptionState,
  dataset: analysisChoiceDataset, locale, t, numericVariables, numericColumnVariables, categoricalVariables, nonparametricGroupCount,
  regressionFactorVariables, cumincStatusLevels, coxProfileVariables, coxProfileLevels, coxProfileFormulaSupported,
  addCoxSurvivalProfile, removeCoxSurvivalProfile, buildCoxFormula, buildGlmFormula,
  loadArimaExample, loadArimaComparisonExample, loadArimaXregComparisonExample, loadBinaryMetaExample, loadCrostonExample,
  loadDecompositionExample, loadEtsExample, loadEtsComparisonExample, loadForecastComparisonExample,
  loadMetaExample, loadMetaCumulativeExample, loadMetaInfluenceExample, loadMetaRegressionExample, loadMetaSubgroupExample,
  loadNetworkMetaExample, loadPublicationBiasExample, loadSpectrumExample, loadStationarityExample, loadTscvExample,
  loadTslmExample,
});
onMounted(()=>{
  try {
    const saved = JSON.parse(localStorage.getItem('rStatsStudioPaneSizes') || 'null');
    if (saved && Number.isFinite(saved.left) && Number.isFinite(saved.right)) {
      applyPaneSize('left', saved.left);
      applyPaneSize('right', saved.right);
    }
  } catch {}
});
watch(paneSizes, (sizes) => {
  try { localStorage.setItem('rStatsStudioPaneSizes', JSON.stringify(sizes)); } catch {}
}, { deep: true });
onBeforeUnmount(() => stopPaneResize());
onMounted(()=>{document.documentElement.lang=locale.value;updateMobileViewport();window.addEventListener('resize',updateMobileViewport);window.addEventListener('keydown',handleGlobalKeydown);loadLocal();try{const saved=localStorage.getItem('rStatsStudioNotebook');if(saved&&!analysisHistory.value.length){const parsed=JSON.parse(saved);if(Array.isArray(parsed))analysisHistory.value=parsed;}}catch{/* Ignore malformed optional notebook cache. */}analysisHistory.value=normalizeNotebookBlocksOnLoad(analysisHistory.value,{datasetId:dataset.value.id,revision:dataset.value.revision});if(!analysisResult.value&&analysisHistory.value.length)openHistory(analysisHistory.value[0]);enqueueNotebookRecalculations(analysisHistory.value.filter((record)=>record.status==='stale'&&!record.fixed&&record.datasetId===dataset.value.id).map((record)=>record.id));refreshSelectedSummary();});
onBeforeUnmount(()=>{window.removeEventListener('keydown',handleGlobalKeydown);window.removeEventListener('resize',updateMobileViewport);});
</script>

<template>
<div class="app-frame" :style="workspaceGridStyle" :class="{'app-frame-api':section==='api-lab','app-frame-data':isDataView,'app-frame-analysis':!isDataView && section!=='api-lab','pane-left-collapsed':leftPaneCollapsed,'pane-right-collapsed':rightPaneCollapsed,'data-pane-expanded':dataPaneExpanded}">
  <a class="skip-link" href="#main-content">{{ skipToMainLabel }}</a>
  <aside id="primary-navigation" ref="primaryNavigationRef" class="sidebar" role="navigation" :aria-label="t('menu')" :aria-hidden="((mobileViewport && !mobileNavOpen) || (notebookDrawerViewport && notebookOpen) || Boolean(pendingDataset) || settingsOpen) ? 'true' : undefined" :inert="(mobileViewport && !mobileNavOpen) || (notebookDrawerViewport && notebookOpen) || Boolean(pendingDataset) || settingsOpen" :class="{'sidebar-open':mobileNavOpen}">
    <div class="brand"><div class="brand-mark">r</div><div><strong>rStats Studio</strong><small>Statistical workbench</small></div></div>
    <div class="sidebar-scroll">
      <section v-for="group in navGroups" :key="group.label" class="nav-group">
        <h2>{{ t(group.label) }}</h2>
        <button v-for="item in group.items" :key="item.id" class="nav-item" :class="{active:section===item.id}" :aria-current="section===item.id ? 'page' : undefined" @click="navigate(item.id)">
          <span class="nav-icon" aria-hidden="true">{{ item.icon }}</span><span>{{ item.id==='api-lab' ? t('apiLab') : t(item.id) }}</span>
        </button>
      </section>
      <section class="nav-group analysis-catalogue">
        <h2>{{ t('analyses') }}</h2>
        <label class="analysis-search"><span class="sr-only">{{ t('searchAnalyses') }}</span><input v-model="analysisSearch" type="search" :placeholder="t('searchAnalyses')" /></label>
        <div v-for="group in visibleAnalysisGroups" :key="group.id" class="analysis-category">
          <button class="analysis-category-toggle" :aria-expanded="analysisGroupExpanded(group.id)" @click="toggleAnalysisGroup(group.id)">
            <span class="analysis-category-icon" aria-hidden="true">{{ group.icon }}</span><span>{{ group.label }}</span><span class="analysis-category-count">{{ group.methods.length }}</span><span class="analysis-category-chevron" aria-hidden="true">{{ analysisGroupExpanded(group.id) ? '−' : '+' }}</span>
          </button>
          <div v-if="analysisGroupExpanded(group.id)" class="analysis-category-items">
            <button v-for="item in group.methods" :key="item.id" class="nav-item analysis-method" :class="{active:section===item.id}" :aria-current="section===item.id ? 'page' : undefined" @click="navigate(item.id)">
              <span>{{ t(item.id) }}</span>
            </button>
          </div>
        </div>
        <p v-if="!visibleAnalysisGroups.length" class="analysis-search-empty">{{ t('noAnalysisMatches') }}</p>
      </section>
    </div>
    <div class="sidebar-bottom"><div class="privacy-icon">◈</div><p>{{ t('privacy') }}</p><small>rStats.js · MIT</small></div>
  </aside>
  <div v-if="mobileNavOpen" class="mobile-scrim" @click="closeMobileNavigation(true)"></div>
  <main id="main-content" class="main-column" tabindex="-1" :aria-hidden="mobileNavOpen || (notebookDrawerViewport && notebookOpen) || Boolean(pendingDataset) || settingsOpen ? 'true' : undefined" :inert="mobileNavOpen || (notebookDrawerViewport && notebookOpen) || Boolean(pendingDataset) || settingsOpen">
    <header class="topbar">
      <div class="topbar-left"><button ref="mobileMenuButtonRef" class="mobile-menu" type="button" :aria-label="t('menu')" aria-controls="primary-navigation" :aria-expanded="mobileNavOpen" @click="openMobileNavigation">☰</button><button type="button" class="topbar-home" :aria-label="t('home')" :title="t('home')" @click="navigate('data')"><span class="topbar-brand-mark" aria-hidden="true">r</span><strong>rStats Studio</strong></button><nav class="view-switch flex items-center gap-1 font-sans" :aria-label="t('workspace')">
        <button v-for="view in viewTabs" :key="view.id" type="button" :data-view="view.id" :aria-current="currentView===view.id ? 'page' : undefined"
          class="view-switch-tab min-h-9 whitespace-nowrap rounded-md border px-2 text-sm sm:px-3" :class="currentView===view.id ? 'border-brand bg-surface-2 font-bold text-fg' : 'border-transparent text-fg-muted hover:bg-btn-secondary'"
          @click="navigate(view.target)">{{ view.label }}</button>
      </nav></div>
      <div class="topbar-right">
        <button type="button" class="button button-secondary history-action" :disabled="!undoHistory.canUndo.value" :title="undoHistory.undoLabel.value ? notebookCopy.undo + ': ' + undoHistory.undoLabel.value : notebookCopy.undo" @click="undoHistory.undo()">{{ notebookCopy.undo }}</button>
        <button type="button" class="button button-secondary history-action" :disabled="!undoHistory.canRedo.value" :title="undoHistory.redoLabel.value ? notebookCopy.redo + ': ' + undoHistory.redoLabel.value : notebookCopy.redo" @click="undoHistory.redo()">{{ notebookCopy.redo }}</button>
        <button v-if="isDataView" type="button" class="button button-secondary history-action" :aria-expanded="historyPanelOpen" :title="notebookCopy.history" @click="historyPanelOpen = !historyPanelOpen">{{ notebookCopy.history }}</button>
        <span class="privacy-state" :title="t('privacy')" :aria-label="t('privacy')"><i></i></span><button ref="settingsButtonRef" type="button" class="settings-button" :aria-label="t('settings')" :title="t('settings')" aria-haspopup="dialog" :aria-expanded="settingsOpen" @click="openSettings"><span aria-hidden="true">⚙</span></button>
        <button v-if="section!=='api-lab'" ref="notebookMobileToggleRef" type="button" class="notebook-mobile-toggle" aria-controls="research-notebook" :aria-expanded="notebookOpen" @click="notebookOpen ? closeNotebookPanel(true) : openNotebookPanel()">{{ notebookCopy.heading }}</button>
      </div>
    </header>

    <section v-if="isDataView && historyPanelOpen" class="workspace-card dataset-history-panel" :aria-label="notebookCopy.history">
      <div class="dataset-history-heading">
        <strong>{{ notebookCopy.history }}</strong>
        <button type="button" class="button button-secondary" :aria-label="notebookCopy.close" @click="historyPanelOpen = false">×</button>
      </div>
      <div v-if="!datasetHistory.undo.length && !datasetHistory.redo.length" class="empty-state">{{ notebookCopy.noHistory }}</div>
      <div v-if="datasetHistory.undo.length">
        <h4>{{ notebookCopy.undo }}</h4>
        <ol><li v-for="(entry,index) in datasetHistory.undo.slice().reverse().slice(0,10)" :key="'u-'+index">
          <time>{{ formatDate(entry.timestamp) }}</time><span>{{ describeDatasetChange(entry) }}</span>
        </li></ol>
      </div>
      <div v-if="datasetHistory.redo.length">
        <h4>{{ notebookCopy.redo }}</h4>
        <ol><li v-for="(entry,index) in datasetHistory.redo.slice().reverse().slice(0,10)" :key="'r-'+index">
          <time>{{ formatDate(entry.timestamp) }}</time><span>{{ describeDatasetChange(entry) }}</span>
        </li></ol>
      </div>
      <div class="dataset-audit-section">
        <h4>{{ t('datasetAuditTitle') }}</h4>
        <p class="dataset-audit-disclaimer">{{ t('datasetAuditDescription') }}</p>
        <p v-if="hasLegacyAuditEntries" class="dataset-audit-disclaimer">{{ t('datasetAuditLegacyWarning') }}</p>
        <div class="dataset-audit-toolbar">
          <label><span>{{ t('datasetAuditSearch') }}</span><input v-model="auditSearch" type="search" :placeholder="t('datasetAuditSearchPlaceholder')"></label>
          <label><span>{{ t('datasetAuditActionFilter') }}</span><select v-model="auditActionFilter">
            <option value="all">{{ t('datasetAuditAllActions') }}</option>
            <option v-for="action in auditActionOptions" :key="action" :value="action">{{ describeAuditAction({ action }) }}</option>
          </select></label>
          <button class="button button-secondary" :disabled="!filteredDatasetAudit.length" @click="exportDatasetAudit">{{ t('datasetAuditExport') }}</button>
        </div>
        <p v-if="datasetAudit.length && !filteredDatasetAudit.length" class="empty-state">{{ t('datasetAuditNoMatches') }}</p>
        <p v-else-if="!datasetAudit.length" class="empty-state">{{ t('noDatasetAudit') }}</p>
        <ol v-else class="dataset-audit-list">
          <li v-for="entry in filteredDatasetAudit.slice(0,20)" :key="entry.id">
            <div class="dataset-audit-meta"><time>{{ formatDate(entry.timestamp) }}</time><strong>{{ describeAuditAction(entry) }}</strong><span>{{ entry.totalChanges }} {{ t('auditChanges') }}</span></div>
            <p>{{ describeDatasetChange({ summary: entry.summary }) }}</p>
            <details v-if="entry.changes.length">
              <summary>{{ t('auditViewDetails') }}</summary>
              <ul><li v-for="(change,index) in entry.changes.slice(0,20)" :key="entry.id+'-'+index">{{ describeAuditChange(change) }}</li></ul>
              <p v-if="entry.truncated" class="dataset-audit-truncated">{{ t('auditTruncated') }}</p>
            </details>
          </li>
        </ol>
      </div>
    </section>
    <div class="page-heading">
      <div><div class="eyebrow">{{ isDataView||section==='api-lab'?t('workspace'):t('analyses') }}</div><h1 tabindex="-1">{{ isDataView?t('dataTitle'):(section==='api-lab'?t('apiLab'):t(section)) }}</h1><p>{{ isDataView?t('dataSubtitle'):(section==='api-lab'?t('apiLabSubtitle'):t('analysisTitle')) }}</p></div>
    </div>
    <section v-if="isDataView" class="content-grid">
      <div class="workspace-card" role="region" :aria-label="t('dataTitle')">
        <div class="pane-resizer left-pane-resizer" role="separator" tabindex="0" aria-orientation="vertical" :aria-valuemin="280" :aria-valuemax="520" :aria-valuenow="paneSizes.left" :aria-label="paneResizeLabels.left" @pointerdown="startPaneResize('left',$event)" @keydown="resizePaneWithKeyboard('left',$event)"></div>
        <div class="card-toolbar"><div><strong>{{ dataset.name }}</strong><span>{{ dataset.rows.length }} {{ t('rows') }} · {{ dataset.variables.length }} {{ t('variables') }}</span></div>
      <div class="heading-actions">
        <label v-if="section==='data'" class="button button-secondary file-button">{{ t('importData') }}<input type="file" accept=".csv,.csv2,.tsv,.tab,.txt,.xlsx,.sas7bdat,.xpt,.sav,.zsav,.por,.dta" @change="importDataFile"></label>
        <button v-if="section==='data'" class="button button-secondary" @click="exportCsv">{{ t('exportCsv') }}</button>
        <button v-if="section==='data'" class="button button-secondary" @click="exportTsv">{{ t('exportTsv') }}</button>
        <label v-if="section==='data' && dataset.rows.some(row => row.__sourceRowName !== undefined)" class="export-row-names-toggle"><input v-model="includeSourceRowNames" type="checkbox"> {{ exportRowNamesLabel }}</label>
        <button v-if="section==='data'" class="button button-secondary" @click="saveLocal">{{ t('saveLocal') }}</button>
        <button v-if="section==='data'" class="button button-secondary" @click="downloadProject">{{ t('exportProject') }}</button>
        <label v-if="section==='data'" class="button button-secondary file-button">{{ t('importProject') }}<input type="file" accept=".rstatsproj,.json,application/json" @change="importProjectFile"></label>
        <button v-if="section==='data'" class="button button-primary" @click="addRow">＋ {{ t('addRow') }}</button>
      </div>
<div class="data-pane-actions"><button class="text-button" @click="addVariable">＋ {{ t('addColumn') }}</button><button type="button" class="text-button data-pane-expand" :aria-pressed="dataPaneExpanded" :aria-label="dataPaneToggleLabel" :title="dataPaneToggleLabel" @click="dataPaneExpanded=!dataPaneExpanded">{{ dataPaneExpanded ? '↙' : '⤢' }} {{ dataPaneToggleLabel }}</button></div></div>
        <RowFilterBar :dataset="dataset" :locale="locale" id-prefix="data-row-filter" @apply="applyRowFilter" />
        <Worksheet ref="worksheetRef" :dataset="dataset" :locale="locale" @change="onWorksheetChange" @select-variable="onVariableSelect" @select-range="onWorksheetRange" @reorder-variables="onVariableReorder" @insert-variable="insertVariable" @delete-variable="deleteVariable" @convert-variable="convertVariableValues" @exclude-variable="(id) => setVariablesExcluded([id], true)" @compute-variable="openComputedColumnDialog"/>
        <ExcludedColumnsPanel :variables="dataset.variables" :locale="locale" @set="setVariablesExcluded" />
        <nav v-if="section!=='api-lab'" class="analysis-top-nav" :aria-label="t('workspace')">
        <AnalysisPicker v-model:search="analysisSearch" :section="section" :groups="visibleAnalysisGroups" :locale="locale" :t="t" id-prefix="data-analysis-picker" @select="navigate" />
        <div class="pane-toggle-controls">
          <button type="button" :aria-label="leftPaneCollapsed ? paneToggleLabels.leftShow : paneToggleLabels.leftHide" :aria-pressed="leftPaneCollapsed" @click="leftPaneCollapsed=!leftPaneCollapsed">{{ leftPaneCollapsed ? '↔' : '⇤' }}</button>
          <button type="button" :aria-label="rightPaneCollapsed ? paneToggleLabels.rightShow : paneToggleLabels.rightHide" :aria-pressed="rightPaneCollapsed" @click="rightPaneCollapsed=!rightPaneCollapsed">{{ rightPaneCollapsed ? '↔' : '⇥' }}</button>
        </div>
        </nav>
        <div v-if="selectedVariable" class="worksheet-stat-summary">
          <div class="worksheet-stat-heading"><strong>{{ selectedVariable.label || selectedVariable.name }}</strong><span>{{ t('columnSummary') }}</span><ColumnMiniDistribution v-if="selectedVariable.role !== 'id'" :kind="['number','integer'].includes(selectedVariable.type) && selectedVariable.role==='continuous' ? 'numeric' : 'categorical'" :values="selectedVariableValues" :locale="locale" :label="selectedVariable.label || selectedVariable.name" /></div>
          <p v-if="selectedRowRange" class="worksheet-selection-meta">{{ t('selectedRows') }} {{ selectedRowRange.endRow - selectedRowRange.startRow + 1 }}</p>
          <div v-if="summaryStatus==='loading'" class="worksheet-stat-loading">{{ t('calculating') }}</div>
          <div v-else-if="selectedSummary" class="worksheet-stat-grid">
            <div v-for="key in ['n','missing','invalid','mean','sd','median','min','q1','q3','max','iqr','mad','skewness','kurtosis','outlierCount']" :key="key"><span>{{ t(key) }}</span><strong>{{ ['n','missing','invalid'].includes(key) ? selectedSummary[key] : formatNumber(selectedSummary[key]) }}</strong></div>
          </div>
          <div v-if="selectedNormality" class="worksheet-normality">
            <strong>{{ t('normalitySuiteTitle') }}</strong>
            <p>{{ t('n') }} = {{ selectedNormality.n }} · {{ t('missing') }} = {{ selectedNormality.missing }} · {{ t('invalid') }} = {{ selectedNormality.invalid }}</p>
            <div class="normality-test-grid">
              <div v-for="item in selectedNormality.tests" :key="item.id">
                <span>{{ t(item.labelKey) }}</span>
                <span v-if="item.available">{{ item.result.statisticName }} = {{ formatNumber(item.result.statistic) }} · {{ t('p') }} = {{ formatPValue(item.result.pValue, locale) }}<small v-if="item.result.warnings?.length">{{ t('normalityApproximationWarning') }}</small></span>
                <span v-else>{{ t(item.reason === 'constant' ? 'normalityConstant' : 'normalityTestSampleSize') }}</span>
              </div>
            </div>
            <p>{{ t('normalitySuiteHint') }}</p>
          </div>
          <div v-else-if="summaryStatus==='error'" class="worksheet-stat-loading">{{ t('summaryError') }}</div>
          <div v-else-if="selectedFrequencySummary" class="worksheet-stat-grid">
            <div><span>{{ t('n') }}</span><strong>{{ selectedFrequencySummary.n }}</strong></div>
            <div><span>{{ t('missing') }}</span><strong>{{ selectedFrequencySummary.missing }}</strong></div>
            <div><span>{{ t('unique') }}</span><strong>{{ selectedFrequencySummary.rows.length }}</strong></div>
            <div v-for="row in selectedFrequencySummary.rows.slice(0,3)" :key="row.level"><span>{{ row.level }}</span><strong>{{ row.count }}</strong></div>
          </div>
          <div v-else class="worksheet-stat-loading">{{ t('selectNumericSummary') }}</div>
        </div>
        <section class="column-overview" :aria-label="t('variables')">
          <div class="column-overview-header"><strong>{{ t('variables') }}</strong><span>{{ visibleVariables.length }}</span></div>
          <div class="column-overview-grid">
            <ColumnOverviewItem v-for="variable in visibleVariables" :key="variable.id" :variable="variable" :rows="dataset.rows" :dataset-revision="dataset.revision" :locale="locale" :selected="selectedVariableId===variable.id" @select="onVariableSelect" />
          </div>
        </section>
        <ChartBuilder :dataset="analysisChoiceDataset" :locale="locale" />
        <section v-if="isDataView" class="data-variable-details" :aria-hidden="settingsOpen ? 'true' : undefined" :inert="settingsOpen">
    <div class="inspector-heading"><span class="eyebrow">{{ t('inspector') }}</span><h2>{{ t('selectedVariable') }}</h2></div>
    <template v-if="selectedVariable">
      <div class="variable-symbol">ƒ</div>
      <label class="inspector-control"><span>{{ t('variableName') }}</span><input class="inspector-input" :value="selectedVariable.name" @change="handleVariableNameChange"></label>
      <p class="variable-label">{{ selectedVariable.label }}</p>
      <label class="inspector-control"><span>{{ t('type') }}</span><select :value="selectedVariable.type" @change="updateVariableType($event.target.value)"><option value="number">{{ t('numeric') }}</option><option value="integer">{{ t('integer') }}</option><option value="factor">{{ t('factor') }}</option><option value="text">{{ t('text') }}</option></select></label>
      <label class="inspector-control"><span>{{ t('role') }}</span><select :value="selectedVariable.role" @change="updateVariableRole($event.target.value)"><option value="id">{{ t('id') }}</option><option value="nominal">{{ t('nominal') }}</option><option value="ordinal">{{ t('ordinal') }}</option><option value="continuous" :disabled="!['number', 'integer'].includes(selectedVariable.type)">{{ t('continuous') }}</option></select></label>
      <VariableDefinitionsEditor :key="selectedVariable.id" :variable="selectedVariable" :rows="dataset.rows" :locale="locale" @update="updateVariableDefinition" />
      <button class="button button-danger delete-variable" @click="deleteVariable()" :disabled="dataset.variables.length <= 1">{{ t('deleteVariable') }}</button>
      
<div v-if="selectedLevels.length" class="level-list"><span>{{ t('frequencies') }}</span><div v-for="level in selectedLevels" :key="level">{{ level }}</div></div>
<details v-if="selectedVariable.source || selectedImportAnnotations.length || sourceRowNamePreview.length" class="import-provenance">
  <summary>{{ provenanceLabels.title }}</summary>
  <dl v-if="selectedVariable.source" class="provenance-fields">
    <template v-if="selectedVariable.sourceName"><dt>{{ provenanceLabels.sourceName }}</dt><dd>{{ selectedVariable.sourceName }}</dd></template>
    <template v-if="selectedVariable.source.type"><dt>{{ provenanceLabels.sourceType }}</dt><dd>{{ selectedVariable.source.type }}</dd></template>
    <template v-if="selectedVariable.source.format"><dt>{{ provenanceLabels.format }}</dt><dd>{{ selectedVariable.source.format }}</dd></template>
    <template v-if="selectedVariable.source.valueLabels"><dt>{{ provenanceLabels.valueLabels }}</dt><dd><pre>{{ JSON.stringify(selectedVariable.source.valueLabels, null, 2) }}</pre><p class="provenance-more">{{ provenanceLabels.valueLabelsNote }}</p></dd></template>
  </dl>
  <section v-if="selectedOriginalMissingTags.length"><h4>{{ provenanceLabels.missingTags }}</h4><ul><li v-for="tag in selectedOriginalMissingTags" :key="String(tag)">{{ tag }}</li></ul></section>
  <section v-if="selectedImportAnnotations.length"><h4>{{ provenanceLabels.cellNotes }}</h4><ul><li v-for="(item,index) in selectedImportAnnotations.slice(0,20)" :key="index">{{ provenanceLabels.row }} {{ item.row }}: <code>{{ JSON.stringify(item.metadata) }}</code></li></ul><p v-if="selectedImportAnnotations.length>20" class="provenance-more">{{ provenanceLabels.more }} ({{ selectedImportAnnotations.length-20 }})</p></section>
  <section v-if="sourceRowNamePreview.length"><h4>{{ provenanceLabels.rowNames }}</h4><ul><li v-for="(row,index) in sourceRowNamePreview" :key="row.__rowId">{{ index+1 }}. {{ row.__sourceRowName }}</li></ul><p v-if="dataset.rows.filter(row => row.__sourceRowName !== undefined).length>20" class="provenance-more">+{{ dataset.rows.filter(row => row.__sourceRowName !== undefined).length-20 }}</p></section>
</details>
    </template>
    <div v-else class="inspector-empty">{{ t('noSelection') }}</div>
    <div class="inspector-bottom"><div class="privacy-dot"></div><p>{{ t('privacy') }}</p></div>
        </section>

        <div class="card-footer"><span>{{ t('sampleNotice') }}</span><span>rStats.js 1.44.7 · Observable Plot</span></div>
      </div>
    </section>
    <ApiWorkbench v-else-if="section==='api-lab'" :dataset="dataset" :locale="locale" />
    <section v-else class="analysis-layout" :aria-label="t('analyses')">
      <div class="pane-resizer left-pane-resizer" role="separator" tabindex="0" aria-orientation="vertical" :aria-valuemin="280" :aria-valuemax="520" :aria-valuenow="paneSizes.left" :aria-label="paneResizeLabels.left" @pointerdown="startPaneResize('left',$event)" @keydown="resizePaneWithKeyboard('left',$event)"></div>
      <aside class="analysis-worksheet-pane" :aria-label="t('dataTitle')">
        <div class="analysis-worksheet-heading"><div><span class="eyebrow">{{ t('workspace') }}</span><strong>{{ dataset.name }}</strong><small>{{ dataset.rows.length }} {{ t('rows') }} · {{ dataset.variables.length }} {{ t('variables') }}</small></div><div class="data-pane-actions"><button type="button" class="text-button" @click="addRow">＋ {{ t('addRow') }}</button><button type="button" class="text-button data-pane-expand" :aria-pressed="dataPaneExpanded" :aria-label="dataPaneToggleLabel" :title="dataPaneToggleLabel" @click="dataPaneExpanded=!dataPaneExpanded">{{ dataPaneExpanded ? '↙' : '⤢' }} {{ dataPaneToggleLabel }}</button></div></div>
        <RowFilterBar :dataset="dataset" :locale="locale" id-prefix="analysis-row-filter" @apply="applyRowFilter" />
        <Worksheet :dataset="dataset" :locale="locale" @change="onWorksheetChange" @select-variable="onVariableSelect" @select-range="onWorksheetRange" @reorder-variables="onVariableReorder" @insert-variable="insertVariable" @delete-variable="deleteVariable" @convert-variable="convertVariableValues" @exclude-variable="(id) => setVariablesExcluded([id], true)" @compute-variable="openComputedColumnDialog"/>
        <ExcludedColumnsPanel :variables="dataset.variables" :locale="locale" @set="setVariablesExcluded" />
        <div class="analysis-column-overview">
          <div class="column-overview-header"><strong>{{ t('variables') }}</strong><span>{{ visibleVariables.length }}</span></div>
          <div class="column-overview-grid">
            <ColumnOverviewItem v-for="variable in visibleVariables" :key="variable.id" :variable="variable" :rows="dataset.rows" :dataset-revision="dataset.revision" :locale="locale" :selected="selectedVariableId===variable.id" @select="onVariableSelect" />
          </div>
        </div>
        <div v-if="selectedVariable" class="analysis-worksheet-selection">
          <strong>{{ selectedVariable.label || selectedVariable.name }}</strong><span>{{ t('columnSummary') }}</span>
          <ColumnMiniDistribution v-if="selectedVariable.role !== 'id'" :kind="['number','integer'].includes(selectedVariable.type) && selectedVariable.role==='continuous' ? 'numeric' : 'categorical'" :values="selectedVariableValues" :locale="locale" :label="selectedVariable.label || selectedVariable.name" />
        </div>
      </aside>
      <nav v-if="section!=='api-lab'" class="analysis-top-nav" :aria-label="t('workspace')">
      <AnalysisPicker v-model:search="analysisSearch" :section="section" :groups="visibleAnalysisGroups" :locale="locale" :t="t" id-prefix="analysis-picker" @select="navigate" />
      <div class="pane-toggle-controls">
        <button type="button" :aria-label="leftPaneCollapsed ? paneToggleLabels.leftShow : paneToggleLabels.leftHide" :aria-pressed="leftPaneCollapsed" @click="leftPaneCollapsed=!leftPaneCollapsed">{{ leftPaneCollapsed ? '↔' : '⇤' }}</button>
        <button type="button" :aria-label="rightPaneCollapsed ? paneToggleLabels.rightShow : paneToggleLabels.rightHide" :aria-pressed="rightPaneCollapsed" @click="rightPaneCollapsed=!rightPaneCollapsed">{{ rightPaneCollapsed ? '↔' : '⇥' }}</button>
      </div>
      </nav>
      <details v-if="analysisMethodHelp" class="analysis-method-help">
        <summary>{{ analysisMethodHelp.label }}</summary>
        <p>{{ analysisMethodHelp.description }}</p>
      </details>
      <aside class="options-card">
        <div class="card-title"><span class="eyebrow">{{ t('options') }}</span><h2>{{ t(section) }}</h2></div>
        <component v-if="analysisForms[section]" :is="analysisForms[section]" />
        <div v-else class="coming-soon">{{ t('comingSoon') }}</div>
        <button class="button button-primary run-button" :disabled="analysisStatus==='running'||!analysisRegistry[section]" @click="runAndShowResults">{{ t('run') }} <span>→</span></button>
      </aside>
      <div class="results-card">
        <p class="sr-only" aria-live="polite">{{ runStatusAnnouncement }}</p>
        <div class="results-heading"><div><span class="eyebrow">{{ t('output') }}</span><h2>{{ t(section) }}</h2></div><div v-if="analysisResult" class="results-actions"><button class="button button-secondary" @click="downloadResults">{{ t('download') }}</button><button class="button button-secondary" @click="copyResults">{{ t('copy') }}</button><button class="button button-secondary" @click="printResults">{{ t('printResults') }}</button></div></div>
        <div v-if="stale" class="stale-banner">{{ t('stale') }}</div><div v-if="analysisError" class="error-banner" role="alert">{{ analysisError }}</div><div v-else-if="analysisResult?.status==='error' && analysisResult.errorMessage" class="error-banner" role="alert">{{ analysisResult.errorMessage }}</div>
        <AnalysisResultsPanels v-if="analysisResult" :analysis-result="analysisResult" :apply-stationarity-to-arima="applyStationarityToArima" :dataset="dataset" :format-date="formatDate" :format-number="formatNumber" :format-pvalue="formatPValue" :locale="locale" :notebook-copy="notebookCopy" :percentage-width="percentageWidth" :regression-coefficient-rows="regressionCoefficientRows" :t="t" />
        <div v-else-if="!analysisError" class="empty-state"><div class="empty-icon">∑</div><strong>{{ t('ready') }}</strong><p>{{ t('noResult') }}</p></div>
      </div>
    </section>
    <div v-if="isDataView" class="mobile-inspector"><strong>{{ t('inspector') }}</strong><span v-if="selectedVariable">{{ selectedVariable.name }} · {{ t(selectedVariable.type) }}</span></div>
    <footer class="app-footer"><span>rStats Studio · 0.2.0</span><span>MIT License · <a href="https://github.com/numero-uno-jpn/rStats-Studio">Source</a></span></footer>
  </main>
  <div v-if="notebookOpen" class="notebook-mobile-scrim" @click="closeNotebookPanel(true)"></div>
  <NotebookRail v-if="section!=='api-lab' && rightPaneCollapsed" :records="analysisHistory" :label="notebookCopy.railOpen || 'Open the Research Notebook (blocks: {n})'" :title-text="notebookCopy.heading" @open="rightPaneCollapsed=false" />
  <aside v-if="section!=='api-lab'" id="research-notebook" ref="notebookInspectorRef" tabindex="-1" class="inspector notebook-inspector" data-history-pane-host :aria-hidden="(notebookDrawerViewport && !notebookOpen) || Boolean(pendingDataset) || settingsOpen ? 'true' : undefined" :inert="(notebookDrawerViewport && !notebookOpen) || Boolean(pendingDataset) || settingsOpen" :aria-label="notebookCopy.heading" :class="{'notebook-open':notebookOpen}">
    <div class="inspector-heading"><span class="eyebrow">rStats Studio</span><h2>{{ notebookCopy.heading }}</h2></div>
    <div class="notebook-order-controls">
      <button type="button" class="notebook-report-button" @click="reportBuilderOpen=true">{{ reportButtonLabel }}</button>
    </div>
    <div class="notebook-count">{{ analysisHistory.length }} {{ notebookCopy.count }}</div>
    <div v-if="!analysisHistory.length" class="notebook-empty">{{ notebookCopy.empty }}</div>
    <div v-else class="notebook-block-list" :aria-label="notebookCopy.heading + ' blocks'">
      <div v-for="(record,index) in analysisHistory" :key="record.id" class="notebook-block" :class="{active:analysisResult?.id===record.id,'drop-target':dragOverNotebookBlockId===record.id}" @dragenter.prevent="reorderNotebookBlockOnDragEnter(record)" @dragover.prevent="dragOverNotebookBlockId=record.id" @drop.stop.prevent="dropNotebookBlock(record,$event)">
        <button type="button" class="notebook-drag-handle" draggable="true" :aria-label="notebookCopy.drag" :title="notebookCopy.drag" @dragstart.stop="startNotebookBlockDrag(record,$event)" @dragend="endNotebookBlockDrag">⠿</button>
        <button class="notebook-block-open" @click="openHistory(record)">
          <strong>{{ record.title || record.label }}</strong>
          <small>{{ t(record.section) }} · {{ formatDate(record.createdAt) }}</small>
          <small v-if="record.status==='stale' || (!record.dependencies && !record.status && record.revision!==dataset.revision)" class="notebook-stale" :title="record.errorMessage || notebookCopy.stale">{{ notebookCopy.stale }}</small>
          <small v-else-if="record.status==='running'" class="notebook-running">{{ notebookCopy.running }}</small>
          <small v-else-if="record.status==='error'" class="notebook-error" :title="record.errorMessage || notebookCopy.error">{{ notebookCopy.error }}</small>
          <small v-else-if="record.fixed" class="notebook-fixed">{{ notebookCopy.fixed }}</small>
          <small v-else-if="record.status==='latest'" class="notebook-latest">{{ notebookCopy.latest }}</small>
        </button>
        <div class="notebook-block-actions">
          <button type="button" :aria-label="notebookCopy.up" :title="notebookCopy.up" :disabled="index===0" @click="moveNotebookBlock(record,-1)">↑</button>
          <button type="button" :aria-label="notebookCopy.down" :title="notebookCopy.down" :disabled="index===analysisHistory.length-1" @click="moveNotebookBlock(record,1)">↓</button>
          <button v-if="!record.comparisonOf" type="button" :aria-label="record.fixed ? notebookCopy.unfix : notebookCopy.fix" :title="record.fixed ? notebookCopy.unfix : notebookCopy.fix" :disabled="record.status==='running' || !record.result" @click="toggleNotebookFixed(record)">{{ record.fixed ? '◆' : '◇' }}</button>
          <button type="button" :aria-label="notebookCopy.duplicate" :title="notebookCopy.duplicate" @click="duplicateNotebookBlock(record)">＋</button>
          <button type="button" :aria-label="notebookCopy.remove" :title="notebookCopy.remove" @click="deleteNotebookBlock(record)">×</button>
        </div>
      </div>
    </div>
    <div v-if="analysisResult" class="notebook-editor">
      <label>{{ notebookCopy.title }}<input :value="analysisResult.title || analysisResult.label" maxlength="160" @input="updateNotebookField('title',$event.target.value)"></label>
      <label>{{ notebookCopy.comment }}<textarea :value="analysisResult.comment || ''" rows="6" :placeholder="notebookCopy.placeholder" @input="updateNotebookField('comment',$event.target.value)"></textarea></label>
      <div class="notebook-editor-actions">
        <button type="button" class="button button-secondary" :disabled="analysisStatus==='running' || analysisResult.fixed" @click="rerunNotebookBlock()">{{ notebookCopy.rerun }}</button>
        <button v-if="analysisResult.fixed && analysisResult.inputSnapshot && analysisResult.result" type="button" class="button button-secondary" :disabled="analysisStatus==='running'" @click="compareNotebookBlock()">{{ notebookCopy.compare }}</button>
        <button v-if="!analysisResult.comparisonOf" type="button" class="button button-secondary" :disabled="analysisResult.status==='running' || !analysisResult.result" @click="toggleNotebookFixed()">{{ analysisResult.fixed ? notebookCopy.unfix : notebookCopy.fix }}</button>
        <button type="button" class="button button-secondary" @click="duplicateNotebookBlock()">{{ notebookCopy.duplicate }}</button>
        <button type="button" class="button button-secondary" @click="deleteNotebookBlock()">{{ notebookCopy.remove }}</button>
      </div>
      <small v-if="analysisResult.inputSnapshot && !analysisResult.fixed" class="comparison-requires-fixed">{{ notebookCopy.compareRequiresFixed }}</small>
    </div>
    <section v-if="analysisResult?.comparison" class="analysis-comparison" aria-live="polite">
      <h3>{{ notebookCopy.comparison }}</h3>
      <p>{{ analysisResult.comparison.equivalent ? notebookCopy.equivalent : notebookCopy.different }}</p>
      <p>{{ notebookCopy.differences }}: {{ analysisResult.comparison.differenceCount }}</p>
      <div class="comparison-provenance">
        <p>{{ notebookCopy.sourceEngine }}: {{ analysisResult.comparison.sourceEngineName || '—' }} {{ analysisResult.comparison.sourceEngineVersion || '—' }}</p>
        <p>{{ notebookCopy.currentEngine }}: {{ analysisResult.comparison.currentEngineName || '—' }} {{ analysisResult.comparison.currentEngineVersion || '—' }}</p>
        <p>{{ notebookCopy.sourceStudio }}: {{ analysisResult.comparison.sourceStudioVersion || '—' }} · {{ notebookCopy.currentStudio }}: {{ analysisResult.comparison.currentStudioVersion || '—' }}</p>
      </div>
      <button v-if="analysisResult.comparisonOf" type="button" class="button button-secondary" @click="openComparisonSource()">{{ notebookCopy.openSource }}</button>
      <div v-if="analysisResult.comparison.differences.length" class="comparison-table-wrap">
        <table class="comparison-table">
          <thead><tr><th>{{ notebookCopy.path }}</th><th>{{ notebookCopy.before }}</th><th>{{ notebookCopy.after }}</th><th>{{ notebookCopy.absoluteDifference }}</th><th>{{ notebookCopy.relativeDifference }}</th></tr></thead>
          <tbody><tr v-for="difference in analysisResult.comparison.differences" :key="difference.path">
            <td><code>{{ difference.path }}</code></td>
            <td>{{ formatComparisonValue(difference.before) }}</td>
            <td>{{ formatComparisonValue(difference.after) }}</td>
            <td>{{ difference.absoluteDifference === undefined ? '—' : formatComparisonValue(difference.absoluteDifference) }}</td>
            <td>{{ difference.relativeDifference === undefined || difference.relativeDifference === null ? '—' : (difference.relativeDifference * 100).toFixed(2) + '%' }}</td>
          </tr></tbody>
        </table>
      </div>
      <p v-if="analysisResult.comparison.truncated">{{ analysisResult.comparison.differences.length }} shown; list truncated.</p>
    </section>
    <div class="inspector-bottom"><div class="privacy-dot"></div><p>{{ t('privacy') }}</p></div>
  </aside>
  <div v-if="pendingDataset" class="modal-scrim" role="presentation" @click.self="cancelImport">
    <section ref="importDialogRef" class="import-dialog" role="dialog" aria-modal="true" aria-labelledby="import-preview-title" aria-describedby="import-preview-description" @keydown="handleImportDialogKeydown">
      <div class="results-heading"><div><span class="eyebrow">{{ t('importData') }}</span><h2 id="import-preview-title">{{ t('importPreview') }}</h2></div><button class="icon-close" :aria-label="t('cancel')" @click="cancelImport">×</button></div>
      <p id="import-preview-description" class="preview-summary">{{ pendingDataset.name }} · {{ pendingDataset.rows.length }} {{ t('rows') }} · {{ pendingDataset.variables.length }} {{ t('variables') }}</p>
      <label v-if="pendingDataset.importMetadata?.availableSheets?.length > 1" class="import-sheet-select">{{ t('excelSheet') }} <select :value="pendingDataset.importMetadata.sheet" @change="changeImportSheet($event.target.value)"><option v-for="sheet in pendingDataset.importMetadata.availableSheets" :key="sheet" :value="sheet">{{ sheet }}</option></select></label>
      <details class="import-settings">
        <summary>{{ t('importSettings') }}</summary>
        <div v-if="['csv','csv2','tsv','tab','txt'].includes(importFileExtension)" class="import-reader-controls">
          <strong>{{ importReaderLabels.common }}</strong>
          <label>{{ importReaderLabels.delimiter }} <select :value="importDelimiter" @change="updateImportDelimiter($event.target.value)"><option value="">{{ importReaderLabels.automatic }}</option><option value=",">{{ importReaderLabels.comma }}</option><option value=";">{{ importReaderLabels.semicolon }}</option><option value="&#9;">{{ importReaderLabels.tab }}</option></select></label>
          <label>{{ importReaderLabels.encoding }} <input :value="importEncoding" placeholder="UTF-8" @change="updateImportEncoding($event.target.value)"></label>
          <label>{{ importReaderLabels.rowNames }} <input type="number" min="0" step="1" :value="importRowNames" @change="updateImportRowNames($event.target.value)"></label>
        </div>
        <div v-if="['xlsx','sas7bdat','xpt','sav','zsav','por','dta'].includes(importFileExtension)" class="import-reader-controls">
          <strong>{{ importReaderLabels.common }}</strong>
          <label>{{ importReaderLabels.dates }} <select :value="importDateMode" @change="updateImportDateMode($event.target.value)"><option value="iso">{{ importReaderLabels.iso }}</option><option value="number">{{ importReaderLabels.number }}</option></select></label>
          <label v-if="['sav','zsav','por'].includes(importFileExtension)" class="import-reader-checkbox"><input type="checkbox" :checked="importUserNa" @change="updateImportUserNa($event.target.checked)"> {{ importReaderLabels.userNa }}</label>
        </div>
        <div class="form-field">
          <label for="import-options-json">{{ t('importOptionsJson') }}</label>
          <textarea id="import-options-json" v-model="importOptionsJson" rows="5" spellcheck="false" :aria-invalid="Boolean(importSettingsError)"></textarea>
          <small>{{ t('importOptionsHint') }}</small>
          <p v-if="importSettingsError" class="import-settings-error" role="alert">{{ importSettingsError }}</p>
          <button class="button button-secondary" :disabled="importSettingsBusy || (!importOptionsDirty && !importSettingsError)" @click="applyImportSettings">{{ importSettingsBusy ? t('loading') : t('applyImportSettings') }}</button>
        </div>
      </details>
      <p v-if="pendingDataset.importMetadata" class="preview-summary">{{ pendingDataset.importMetadata.sourceFormat }}<span v-if="pendingDataset.importMetadata.encoding"> · {{ pendingDataset.importMetadata.encoding }}</span><span v-if="pendingDataset.importMetadata.sheet"> · {{ pendingDataset.importMetadata.sheet }}</span><span v-if="pendingDataset.importMetadata.rowNames?.length"> · {{ t('sourceRowNames') }}: {{ pendingDataset.importMetadata.rowNames.length }}</span></p>
      <ul v-if="pendingDataset.importMetadata?.warnings?.length" class="import-warnings"><li v-for="(warning,index) in pendingDataset.importMetadata.warnings" :key="index">{{ warning }}</li></ul>
      <div class="preview-table-wrap"><table class="preview-table"><thead><tr><th v-for="v in pendingDataset.variables.slice(0,8)" :key="v.id" :title="v.label || v.name"><span>{{ v.label || v.name }}</span><small v-if="v.label && v.label !== v.name">{{ v.name }}</small><small>{{ t(v.type === 'number' ? 'numeric' : v.type) }} · {{ t(v.role) }}</small></th></tr></thead><tbody><tr v-for="(row,index) in pendingDataset.rows.slice(0,6)" :key="row.__rowId || index"><td v-for="v in pendingDataset.variables.slice(0,8)" :key="v.id">{{ row[v.name] === null ? '—' : row[v.name] }}</td></tr></tbody></table></div>
      <p class="preview-summary">{{ t('sampleNotice') }}</p>
      <div class="dialog-actions"><button class="button button-secondary" @click="cancelImport">{{ t('cancel') }}</button><button class="button button-primary" :disabled="importOptionsDirty || importSettingsBusy || Boolean(importSettingsError)" @click="confirmImport">{{ t('confirm') }}</button></div>
    </section>
  </div>
  <div v-if="settingsOpen" class="modal-scrim settings-scrim" @click.self="closeSettings(true)">
    <section ref="settingsDialogRef" class="settings-dialog" role="dialog" aria-modal="true" aria-labelledby="settings-dialog-title" aria-describedby="settings-dialog-description">
      <div class="settings-dialog-heading"><div><span class="eyebrow">rStats Studio</span><h2 id="settings-dialog-title">{{ t('settings') }}</h2></div><button type="button" class="icon-close" :aria-label="t('closeSettings')" @click="closeSettings(true)">×</button></div>
      <p id="settings-dialog-description" class="settings-dialog-description">{{ t('settingsDescription') }}</p>
      <div class="settings-section"><h3>{{ t('displaySettings') }}</h3><label class="settings-language" for="settings-locale">{{ t('language') }}<select id="settings-locale" :value="locale" @change="setLocale($event.target.value)"><option v-for="item in supportedLocales" :key="item.code" :value="item.code">{{ item.label }}</option></select></label><p class="settings-hint">{{ t('settingsLanguageHint') }}</p><template v-if="theme.selectionEnabled"><label class="settings-language settings-theme" for="settings-theme">{{ themeCopy.label }}<select id="settings-theme" v-model="theme.preference.value"><option v-for="item in ['system', ...theme.themes]" :key="item" :value="item">{{ themeCopy[item] }}</option></select></label><p class="settings-hint">{{ themeCopy.hint }}</p></template></div>
      <div class="dialog-actions"><button type="button" class="button button-primary" @click="closeSettings(true)">{{ t('closeSettings') }}</button></div>
    </section>
  </div>
<div v-if="isDataView || section!=='api-lab'" class="pane-resizer right-pane-resizer" role="separator" tabindex="0" aria-orientation="vertical" :aria-valuemin="260" :aria-valuemax="460" :aria-valuenow="paneSizes.right" :aria-label="paneResizeLabels.right" @pointerdown="startPaneResize('right',$event)" @keydown="resizePaneWithKeyboard('right',$event)"></div>
<AppToastHost :locale="locale" />
<AppDialogHost :locale="locale" />
<ComputedColumnDialog :open="computedColumnDialog.open" :dataset="dataset" :locale="locale" :default-name="computedColumnDialog.name" @create="createComputedColumn" @close="computedColumnDialog.open = false" />
<ReportBuilder :open="reportBuilderOpen" :reports="reportDrafts" :blocks="analysisHistory" :dataset="dataset" :locale="locale" @close="reportBuilderOpen=false" @save="saveReportDrafts" />
</div>
</template>