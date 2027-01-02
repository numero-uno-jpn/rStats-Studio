<script setup>
import ColumnPages from './components/ColumnPages.vue';
import { MAX_COLUMNS } from './services/many-columns.js';
import { computed, defineAsyncComponent, nextTick, onBeforeUnmount, onMounted, provide, ref, shallowRef, watch } from 'vue';
import Worksheet from './components/Worksheet.vue';
import ColumnMiniDistribution from './components/ColumnMiniDistribution.vue';
import ColumnOverviewItem from './components/ColumnOverviewItem.vue';
import { analysisHelp } from './i18n/help/analysis.js';
import { beginnerGuideMessages } from './i18n/help/beginner-guide.js';
import guidesByExport from './data/beginner-guides/by-export.json';
import { pairsAsked } from './services/group-choices.js';
import { GUIDE_SETTINGS, guideConceptsFor } from './services/beginner-guides.js';
import { methodReferenceMessages } from './i18n/help/method-references.js';
import referencesByFunction from './data/references/by-function.json';
import { optionText } from './i18n/options/index.js';
import { REFERENCE_SETTINGS, fullForms, referencesFor } from './services/method-references.js';
import ReportBuilder from './components/ReportBuilder.vue';
import ResultExportMenu from './components/ResultExportMenu.vue';
import { formatPValue } from './services/statistical-format.js';
import AnalysisResultsPanels from './components/AnalysisResultsPanels.vue';
import { COMPARISON_SECTION, comparedFactors } from './services/model-comparison.js';
import RowFilterBar from './components/RowFilterBar.vue';
import AnalysisRowsField from './components/AnalysisRowsField.vue';
import { needsData, ownRowFilter, readsRows, usesNoData } from './services/analysis-rows.js';
import { withReadableRows } from './services/used-rows.js';
import ExcludedColumnsPanel from './components/ExcludedColumnsPanel.vue';
import DataTransformDialog from './components/DataTransformDialog.vue';
import CodeDialog from './components/CodeDialog.vue';
import { codeDialogText } from './i18n/code-dialog.js';
import ResultColumnsDialog from './components/ResultColumnsDialog.vue';
import { readsColumn, resultColumns, resultColumnState } from './analyses/result-columns.js';
import { resultColumnText } from './i18n/result-columns.js';
import { isResultColumn } from './services/transforms/derived-columns.js';
import DataReshapeDialog from './components/DataReshapeDialog.vue';
import { importText } from './i18n/import-warnings.js';
import { encodingChoices, importNotes, naTextNote, reshapeText } from './i18n/data-reshape.js';
import AnalysisBrowser from './components/AnalysisBrowser.vue';
import { handedOn } from './analyses/handed-on.js';
import { PLACES } from './data/analysis-areas.js';
import { bindings } from './generated/bindings/index.js';
import { notebookModels } from './generated/run.js';
import { browserText } from './i18n/analysis-browser.js';
import { usesOf } from './services/analysis-steps.js';
import ErrorBanner from './components/ErrorBanner.vue';
import PaneExpandButton from './components/PaneExpandButton.vue';
import AppIcon from './components/AppIcon.vue';
import AppToastHost from './components/AppToastHost.vue';
import InfoTip from './components/InfoTip.vue';
import { getInterfaceHelp } from './i18n/help/interface.js';
import DataMenu from './components/DataMenu.vue';
import NoDataPanel from './components/NoDataPanel.vue';
import StartGuide from './components/StartGuide.vue';
import FigureTip from './components/FigureTip.vue';
import { cardColumns, cardColumnsText } from './services/card-columns.js';
import { listWorks } from './services/work-store.js';
import TextExportDialog from './components/TextExportDialog.vue';
import { createEmptyDataset, hasNoData } from './data/empty.js';
import { dataFileText } from './i18n/data-files.js';
import { RSTATS_ENGINE_NAME, RSTATS_ENGINE_VERSION, STUDIO_VERSION } from './services/rstats.js';
import { autopilotOn, demoOn } from './autopilot/gate.js';
import { demoCopy } from './i18n/demos.js';
import { linkedDemo } from './services/demos.js';
import AppDialogHost from './components/AppDialogHost.vue';
import ChartBuilder from './components/ChartBuilder.vue';
import TableOneBuilder from './components/TableOneBuilder.vue';
import SortableList from './components/SortableList.vue';
import ResultLanguageToggle from './components/ResultLanguageToggle.vue';
import PairsGrid from './components/PairsGrid.vue';
import { PAIRS_GRID_MAX, selectableForPairs } from './services/pairs-grid.js';
import { pairsGridLabel } from './i18n/pairs-grid.js';
import { useResultLanguage } from './composables/useResultLanguage.js';
// The app's icon (public/logo-64.png, from docs/brand/rstats-studio-icon-1024.png), shown next to its name.
const logoUrl = import.meta.env.BASE_URL + 'logo-64.png';
import { createSampleDataset } from './data/sample.js';
import { createTranslator, supportedLocales } from './i18n/messages.js';
import { firstLocale } from './i18n/first-locale.js';
import { useAnalysisOptions } from './composables/useAnalysisOptions.js';
import { POINT_DRAWINGS, pointDrawing } from './composables/usePointDrawing.js';
import { showColumnTips } from './composables/useColumnTips.js';
import { columnTip } from './i18n/column-tips.js';
import { pointDrawingText } from './i18n/point-drawing.js';
import { useTheme } from './composables/useTheme.js';
import { reportItemText } from './i18n/report-items.js';
import { useCentreSettings } from './composables/useCentreSettings.js';
import { useProjectFiles } from './composables/useProjectFiles.js';
import { useAnalysisChoices } from './composables/useAnalysisChoices.js';
import { closeVariableInspector, openVariableInspector, useVariableInspector } from './composables/useVariableInspector.js';
import VariableInspectorDialog from './components/VariableInspectorDialog.vue';
import { useDataImport } from './composables/useDataImport.js';
import { useDatasetEditing } from './composables/useDatasetEditing.js';
import { useAnalysisNotebook } from './composables/useAnalysisNotebook.js';
import { useAnalysisPresets } from './composables/useAnalysisPresets.js';
import { useTestWizard } from './composables/useTestWizard.js';
import { testWizardOpenLabel } from './i18n/test-wizard-open.js';
import AnalysisPresetButton from './components/AnalysisPresetButton.vue';
import SampleDataDialog from './components/SampleDataDialog.vue';
import ReportFigureCapture from './components/ReportFigureCapture.vue';
import WorkMenu from './components/WorkMenu.vue';
import { accountPageLinks } from './i18n/account-pages.js';
import { ACCOUNT_ABOUT, ACCOUNT_LICENSE } from './i18n/account-about.js';
import BeginnerGuide from './components/BeginnerGuide.vue';
import MethodReferences from './components/MethodReferences.vue';
import CardStatusBand from './components/CardStatusBand.vue';
import ColumnMappingDialog from './components/ColumnMappingDialog.vue';
import DirectEntryPane from './components/DirectEntryPane.vue';
import PasteTableDialog from './components/PasteTableDialog.vue';
import { useDirectEntry } from './composables/useDirectEntry.js';
import { directText } from './i18n/direct-entry.js';
import { transformText } from './i18n/data-transform.js';
import { creationDataset, hasCreationDataset } from './services/dataset-versions.js';
import { buildAnalysisDataset } from './services/data-definitions.js';
import { latestUndoId, undoIfLatest } from './composables/useUndoHistory.js';
import { confirmDialog, notify } from './composables/useNotifications.js';
import { useOperationLog } from './composables/useOperationLog.js';
import { useResultExport } from './composables/useResultExport.js';
import { prepareRunner } from './services/analysis-runner.js';
import RunProgress from './components/RunProgress.vue';
import { classifyCard } from './services/analysis-signature.js';
import ResumeDialog from './components/ResumeDialog.vue';
import ReturningCover from './components/ReturningCover.vue';
import { useWorkSession } from './composables/useWorkSession.js';
import { useTabState } from './composables/useTabState.js';
import { useViewHistory } from './composables/useViewHistory.js';
import { analysisModuleFor } from './analyses/registry.js';
import { analysisFormFor } from './analyses/forms.js';
import { dataPaneToggleLabelMessages, notebookCopyMessages, centrePaneToggleLabelMessages, variableInspectorMessages, reportButtonLabels, skipToMainLabels, runStatusMessages, themeSettingMessages, uiMessages, dataMenuMessages, aboutMessages, sampleDataMessages, workMessages, cardStatusMessages } from './i18n/app-copy.js';

const dataset = ref(createSampleDataset());
const skipToMainLabel = computed(() => skipToMainLabels[locale.value] || 'Skip to main content');
const locale = ref(readLocale());
// The result language (§29): the outputs in the UI language or in English, one state for the app.
const resultLanguage = useResultLanguage(locale);
const resultLocale = resultLanguage.resultLocale;
provide('resultLanguage', resultLanguage);
const resultTx = computed(() => createTranslator(resultLocale.value));
const rt = (key) => resultTx.value(key);
const section = ref('data');
const selectedVariableId = ref('score');
const theme = useTheme();
// App-wide undo/redo timeline (data edits, definitions, Notebook operations).
// Columns made from others (components/DataTransformDialog.vue): opened from the menu of the data, the worksheet's right-click menu
// and from the column details, with the operation and the column already chosen.
const transformRequest = ref(null);
const transformCopy = computed(() => transformText(locale.value));
function openTransform(request = {}) {
  closeVariableInspector();
  transformRequest.value = request;
}
function createColumns(columns) {
  const made = createDerivedColumns(columns);
  if (!made) return;
  transformRequest.value = null;
  const entryId = latestUndoId();
  notify(transformCopy.value('added', { names: made.map(({ name }) => name).join(', ') }), { tone: 'success', action: { label: uiCopy.value.undo, handler: () => undoIfLatest(entryId) } });
  worksheetRef.value?.revealNext(made[0].id);
}
function changeColumn(id, change) {
  if (updateDerivedColumn(id, change)) transformRequest.value = null;
}
// Rows and columns deleted, or the whole table made anew (components/DataReshapeDialog.vue).
const reshapeOpen = ref(false);
function applyReshape({ op, dataset: next, count }) {
  const other = next.id !== dataset.value.id;
  reshapeOpen.value = false;
  commitDatasetChange(other ? next : keepExpressions(next));
  if (other) applyDatasetDefaults(next);
  else if (!next.variables.some(({ id }) => id === selectedVariableId.value)) selectedVariableId.value = next.variables[0].id;
  const T = reshapeText(locale.value);
  const entryId = latestUndoId();
  notify(other ? T('done.other', { what: T('op.' + op) }) : T('done.' + op, { n: count }), { tone: 'success', action: { label: uiCopy.value.undo, handler: () => undoIfLatest(entryId) } });
}
const analysisOptionState = useAnalysisOptions(dataset);
const {
  analysisVariable, outcomeVariable, groupVariable, predictorVariable, regressionConfidence, regressionFormula,
  regressionWeights, regressionNaAction, regressionContrasts, regressionLevels, regressionEmmEnabled,
  regressionEmmVariables, regressionEmmByVariable, regressionEmmWeights, regressionEmmType,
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
  coxZphTransform, coxZphGlobal, coxSurvivalProfiles, coxSurvivalConfType,
  coxSurvivalTimes, coxSubgroupExposureVariable, coxSubgroupVariables, glmResponseVariable, glmEventValue, glmPredictorVariables, glmFamily, glmLink, glmQuasiVariance, glmTheta,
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
  networkConfidence, networkSmallValues, networkExponentiate, frequencyVariable, contingencyRowVariable, contingencyColumnVariable, contingencyTest, contingencyPositive, contingencyDisease, multivariateMethod,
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
  ttestMode, pairedVariable, ttestMu, ttestAlternative, ttestConfidence, compareBy, groupsGoal, controlGroup, repeatedVariables, anovaVarEqual, anovaPostHoc,
  correlationMethod, correlationAlternative, correlationConfidence, correlationExact, correlationContinuity,
  nonparametricTwoGroupTest, nonparametricAlternative, nonparametricMu, nonparametricExact, nonparametricCorrect, nonparametricConfInt,
  nonparametricConfLevel, nonparametricTolRoot, nonparametricPostHoc, nonparametricAdjust,
  nonparametricNemenyiDist, analysisOptionRefs, analysisSpecRevision, forecastCompareDefaultMethods,
  forecastCompareAvailableMethods, etsModelChoices, networkTreatments, glmLinkChoicesByFamily, glmLinkChoices,
} = analysisOptionState;
// Columns marked "not used" are left out of every variable list (the analyses still read the full data).
const visibleVariables = computed(() => dataset.value.variables.filter((variable) => !variable.excluded));
const analysisChoiceDataset = computed(() => visibleVariables.value.length === dataset.value.variables.length
  ? dataset.value : { ...dataset.value, variables: visibleVariables.value, allVariables: dataset.value.variables });
// The form of an analysis counts the rows its own condition leaves (services/analysis-rows.js).
const rowSettings = computed(() => ({ analysisRowFilters: analysisOptionState.analysisRowFilters.value, generatedForms: analysisOptionState.generatedForms.value, contingencySource: analysisOptionState.contingencySource.value }));
// The data on the left are dimmed beside an analysis of typed values (UI specification §60).
const dataUnused = computed(() => centerView.value === 'analysis' && usesNoData(section.value, rowSettings.value));
const formDataset = computed(() => withReadableRows(analysisChoiceDataset.value, ownRowFilter(section.value, rowSettings.value)));
// The data overview's pairs grid (§30): the checked cards, in the cards' order; only while the page is open.
const pairsChecked = ref([]);
const pairsIds = computed(() => visibleVariables.value.filter((variable) => pairsChecked.value.includes(variable.id) && selectableForPairs(variable)).map((variable) => variable.id));
const pairsCopy = computed(() => pairsGridLabel(locale.value));
function togglePairs(id) {
  pairsChecked.value = pairsChecked.value.includes(id) ? pairsChecked.value.filter((item) => item !== id) : [...pairsIds.value, id];
}
const {
  numericVariables, cumincStatusLevels, numericColumnVariables, categoricalVariables,
  regressionFactorVariables, coxProfileFormulaSupported, coxProfileVariables, coxProfileLevels,
  addCoxSurvivalProfile, removeCoxSurvivalProfile, groupTestChoices, applyDatasetDefaults, formulaAlias,
  buildGlmFormula, buildCoxFormula, glmFormulaOfChoice, coxFormulaOfChoice,
} = useAnalysisChoices({
  ...analysisOptionState, dataset: formDataset, locale, section, selectedVariableId,
});
const reportBuilderOpen = ref(false);
// The panes have fixed widths (main.css). The worksheet or the analysis pane can take the whole workspace with the
// expand button at the right end of its heading (one at a time; Esc restores the three panes).
const dataPaneExpanded = ref(false);
const centrePaneExpanded = ref(false);
// The worksheet pane's width: drag its edge (or use the arrow keys on it); remembered in this browser.
const LEFT_PANE_WIDTH = { min: 280, max: 900, initial: 360, step: 16 };
function clampLeftPaneWidth(value) {
  const max = Math.min(LEFT_PANE_WIDTH.max, Math.max(LEFT_PANE_WIDTH.min, (window.innerWidth || 1600) - 640));
  return Math.round(Math.max(LEFT_PANE_WIDTH.min, Math.min(max, Number(value) || LEFT_PANE_WIDTH.initial)));
}
function readLeftPaneWidth() {
  try { return clampLeftPaneWidth(localStorage.getItem('rStatsStudioLeftPaneWidth') ?? LEFT_PANE_WIDTH.initial); } catch { return LEFT_PANE_WIDTH.initial; }
}
const leftPaneWidth = ref(readLeftPaneWidth());
watch(leftPaneWidth, (width) => { try { localStorage.setItem('rStatsStudioLeftPaneWidth', String(width)); } catch { /* a preference only */ } });
let leftPaneDrag = null;
function startLeftPaneResize(event) {
  if (event.button !== 0) return;
  leftPaneDrag = { startX: event.clientX, startWidth: leftPaneWidth.value };
  event.currentTarget.setPointerCapture?.(event.pointerId);
  event.preventDefault();
}
function moveLeftPaneResize(event) {
  if (leftPaneDrag) leftPaneWidth.value = clampLeftPaneWidth(leftPaneDrag.startWidth + event.clientX - leftPaneDrag.startX);
}
function stopLeftPaneResize() { leftPaneDrag = null; }
function resizeLeftPaneWithKeyboard(event) {
  const delta = { ArrowLeft: -LEFT_PANE_WIDTH.step, ArrowRight: LEFT_PANE_WIDTH.step }[event.key];
  if (event.key === 'Home') leftPaneWidth.value = LEFT_PANE_WIDTH.min;
  else if (event.key === 'End') leftPaneWidth.value = clampLeftPaneWidth(LEFT_PANE_WIDTH.max);
  else if (delta) leftPaneWidth.value = clampLeftPaneWidth(leftPaneWidth.value + delta);
  else return;
  event.preventDefault();
}
const paneToggleLabel = (messages, expanded, fallback) => {
  const copy = messages[locale.value] || messages.en;
  return copy ? (expanded ? copy.restore : copy.expand) : fallback;
};
const dataPaneToggleLabel = computed(() => paneToggleLabel(dataPaneToggleLabelMessages, dataPaneExpanded.value, 'Expand data area'));
const paneResizeLabel = computed(() => (centrePaneToggleLabelMessages[locale.value] || centrePaneToggleLabelMessages.en).resize);
// The centre's view switch: "Data overview", "Chart", "Analysis". The analysis picker shows only in "Analysis"; with no
// analysis chosen yet, "Analysis" opens the picker (the centre keeps what it showed until one is chosen).
const centreViewCopy = computed(() => centrePaneToggleLabelMessages[locale.value] || centrePaneToggleLabelMessages.en);
const analysisPickerRef = ref(null);
const choosingAnalysis = ref(false);
const lastAnalysisSection = ref('');
const leftAnalysis = shallowRef(null); // the analysis that was left last, with its result (useViewHistory.js)
watch(section, (id) => { if (analysisModuleFor(id)) prepareRunner(); });
watch(section, (id) => {
  if (!['data', 'variables', 'chart', 'table-one'].includes(id)) { lastAnalysisSection.value = id; choosingAnalysis.value = false; }
});
const analysisViewActive = computed(() => centerView.value === 'analysis' || choosingAnalysis.value);
function showCentreView(view) {
  if (view === 'analysis') {
    if (lastAnalysisSection.value) { viewHistory.returnToAnalysis(lastAnalysisSection.value); return; }
    choosingAnalysis.value = true;
    void nextTick(() => analysisPickerRef.value?.show());
    return;
  }
  choosingAnalysis.value = false;
  navigate(['chart', 'table-one'].includes(view) ? view : 'data');
}
// Closed without choosing one: the view switch goes back to what the centre shows.
function onPickerClosed() {
  if (!choosingAnalysis.value) return;
  choosingAnalysis.value = false;
  void nextTick(() => document.querySelector('.centre-view-switch [data-view="analysis"]')?.focus());
}
// A figure of a result, or an example (useAnalysisPresets), opened in the chart builder.
const chartRequest = ref(null);
const chartView = shallowRef(null); // the open chart, or the last one
const centreSettings = useCentreSettings({ chartRequest, chartView, dataset, section });
const { centreEdits, keepChart, keepTableOne, removeReportItem, reportItems, tableOneVersion } = centreSettings;
function addReportItem(made) {
  const say = reportItemText(locale.value);
  if (centreSettings.addReportItem(made)) notify(say('added', { report: reportButtonLabel.value }), { tone: 'success' });
  else notify(say('tooMany', { n: reportItems.value.length }), { tone: 'error' });
}
provide('openResultFigure', async (request) => {
  chartRequest.value = request;
  showCentreView('chart');
  await nextTick();
  // The chart is seen from its top, not from where the result was read (the page scrolls on narrow screens, the pane on wide ones).
  document.querySelector('.centre-pane')?.scrollIntoView({ block: 'start' });
  for (let element = document.querySelector('.chart-builder')?.parentElement; element && !element.matches('.app-frame'); element = element.parentElement) element.scrollTop = 0;
});
const centrePaneToggleLabel = computed(() => paneToggleLabel(centrePaneToggleLabelMessages, centrePaneExpanded.value, 'Expand analysis area'));
function togglePaneExpanded(pane) {
  const apply = async () => {
    if (pane === 'data') { dataPaneExpanded.value = !dataPaneExpanded.value; centrePaneExpanded.value = false; }
    else { centrePaneExpanded.value = !centrePaneExpanded.value; dataPaneExpanded.value = false; }
    await nextTick();
  };
  // The pane grows smoothly where the browser has view transitions (and motion is not reduced); else at once.
  const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  if (document.startViewTransition && !reduceMotion) document.startViewTransition(apply);
  else void apply();
}
// The centre's heading stays at the top of its pane; its height (one or two lines) keeps what is scrolled to below it.
const centreNavRef = ref(null);
const centreNavHeight = ref(60);
watch(centreNavRef, (nav, _, onCleanup) => {
  if (!nav) return;
  const observer = new ResizeObserver(() => { if (nav.offsetHeight) centreNavHeight.value = nav.offsetHeight; });
  observer.observe(nav);
  onCleanup(() => observer.disconnect());
});
const mobileNavOpen = ref(false);
const codeOpen = ref(false); // "Check the code"
const mobileViewport = ref(false);
const settingsOpen = ref(false);
const settingsDialogRef = ref(null);
const settingsButtonRef = ref(null);
const mobileMenuButtonRef = ref(null);
const primaryNavigationRef = ref(null);
const importDialogRef = ref(null);
const importDialogOpener = ref(null);
const notebookOpen = ref(false);
// The right pane: the analysis log, or the demos (components/DemoPane.vue).
const DemoPane = defineAsyncComponent(() => import('./components/DemoPane.vue'));
const demosShown = ref(linkedDemo() !== null);
const rightTabs = ref(null);
function onRightTabKeydown(event) {
  if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
  event.preventDefault();
  demosShown.value = event.key === 'Home' ? false : event.key === 'End' ? true : !demosShown.value;
  void nextTick(() => rightTabs.value?.querySelector('[aria-selected="true"]')?.focus());
}
const notebookDrawerViewport = ref(false);
const notebookMobileToggleRef = ref(null);
const notebookInspectorRef = ref(null);
const worksheetRef = ref(null);

const tx = computed(() => createTranslator(locale.value));
const t = (key) => tx.value(key);
const interfaceTip = (key) => getInterfaceHelp(locale.value, key) || getInterfaceHelp('en', key);
const analysisMethodHelp = computed(() => {
  const localeHelp = analysisHelp[locale.value] || analysisHelp.en;
  const entry = localeHelp[section.value] || analysisHelp.en[section.value];
  return entry ? { label: localeHelp.label, sections: localeHelp.sections, ...entry } : null;
});
// The settings that say which method the guide and the literature are about.
const methodSettings = (names) => ({
  ...Object.fromEntries(names.map((name) => [name, analysisOptionState[name].value])),
  groupTest: groupTestChoices.value?.test ?? null, groupControl: groupTestChoices.value?.goal === 'control', ...pairsAsked(groupTestChoices.value),
  typedGroupCount: analysisOptionState.directTable.value.cells.length,
  // Events and total of one group: the test of the form is not the one used.
  ...(directEntry.active.value && directEntry.oneProportion.value ? { contingencyTest: 'binomial' } : {}),
});
const guideConcepts = computed(() => guideConceptsFor(section.value, methodSettings(GUIDE_SETTINGS), guidesByExport, analysisOptionState.generatedForms.value?.[section.value]));
const methodReferences = computed(() => referencesFor(section.value, methodSettings(REFERENCE_SETTINGS), referencesByFunction));
const methodReferenceCopy = computed(() => methodReferenceMessages[locale.value] || methodReferenceMessages.en);
const beginnerGuideCopy = computed(() => beginnerGuideMessages[locale.value] || beginnerGuideMessages.en);
// The guide's texts and the literature load when they are first opened.
const methodHelpOpen = ref(false);
const guideOpen = ref(false);
const referencesOpen = ref(false);
const reportButtonLabel = computed(() => reportButtonLabels[locale.value] || 'Create report');
const notebookCopy = computed(() => notebookCopyMessages[locale.value] || {});
const pointCopy = computed(() => pointDrawingText(locale.value));
const themeCopy = computed(() => themeSettingMessages[locale.value] || themeSettingMessages.en);
const uiCopy = computed(() => uiMessages[locale.value] || uiMessages.en);
const THIRD_PARTY_LICENSES_URL = import.meta.env.BASE_URL + 'third-party-licenses.txt';
const aboutCopy = computed(() => aboutMessages[locale.value] || aboutMessages.en);
const aboutCompanies = computed(() => (import.meta.env.VITE_ACCOUNT === '1'
  ? (ACCOUNT_ABOUT[locale.value] || ACCOUNT_ABOUT.en).replace('{notebook}', notebookCopy.value.heading) : aboutCopy.value.commercial));
const aboutLicense = computed(() => (import.meta.env.VITE_ACCOUNT === '1' ? ACCOUNT_LICENSE[locale.value] || ACCOUNT_LICENSE.en : aboutCopy.value.license));
const aboutPages = computed(() => (import.meta.env.VITE_ACCOUNT === '1' ? accountPageLinks(locale.value) : []));
// The demo of the statistics engine (every function, for developers): linked from "About this app" only.
const RSTATS_DEMO_URL = 'https://numero-uno-jpn.github.io/rStats.js/demo/';
const selectedVariable = computed(() => dataset.value.variables.find((v) => v.id === selectedVariableId.value));
const selectedVariableValues = computed(() => (selectedVariable.value ? dataset.value.rows.map((row) => row[selectedVariable.value.name]) : []));
// Column details (components/VariableInspectorDialog.vue): opening it selects the column; switching the column
// inside selects it and shows it in the worksheet.
const { inspectorOpen, inspectorVariableId } = useVariableInspector();
const inspectorCopy = computed(() => variableInspectorMessages[locale.value] || variableInspectorMessages.en);
watch(inspectorVariableId, (id) => { if (id && inspectorOpen.value) selectedVariableId.value = id; });
function showInspectedColumn(id) {
  openVariableInspector(id);
  worksheetRef.value?.revealCell(id);
}

const navGroups = computed(() => [
  { label:'workspace', items:[{id:'data',icon:'▦',label:dataMenuCopy.value.overview},{id:'chart',icon:'◩',label:dataMenuCopy.value.chart},{id:'table-one',icon:'▤',label:dataMenuCopy.value.tableOne}] },
]);
// The side menu of narrow screens opens the same dialog as the analysis view.
async function chooseFromMenu() {
  closeMobileNavigation(false);
  if (!analysisViewActive.value) choosingAnalysis.value = true;
  await nextTick();
  void analysisPickerRef.value?.show();
}

function readLocale() {
  let chosen = null;
  try { chosen = localStorage.getItem('rStatsStudioLocale'); } catch { /* Preferences are optional. */ }
  return firstLocale(chosen, navigator.languages);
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
  analysisResult, analysisHistory, analysisError, analysisErrorDetail, analysisStatus, stale, settingsChanged,
  interruptForegroundRun, cancelRun, dropRuns, clearActiveResult, markBlocksStale, scheduleRecalculation,
  runAnalysis, keepDraft, saveResultFigure, interruptBackgroundExecution, enqueueNotebookRecalculations, drainNotebookRecalculationQueue,
  toggleNotebookFixed, updateNotebookField, duplicateNotebookBlock, deleteNotebookBlock,
  recordNotebookOrderChange, restoreNotebookOrder, moveNotebookBlockTo,
  rerunNotebookBlock, compareNotebookBlock, openComparisonSource, formatComparisonValue, openHistory, useCardSettings,
  formatDate, downloadResults, copyResults, printResults, datasetVersions, columnNames, askedKeys,
} = useAnalysisNotebook({
  ...analysisOptionState, closeMobileNavigation, closeNotebookPanel, dataset, locale, resultLocale, notebookCopy,
  numericColumnVariables, section, t,
  onRunDetached({ label, stop }) { notify(runCopy('goesOn', { name: label }), { action: { label: runCopy('stop'), handler: stop }, timeout: 9000 }); },
  onDetachedDone({ record, label, error, open }) {
    if (error) notify(runCopy('failed', { name: label, reason: error }), { tone: 'error' });
    else notify(runCopy('finished', { name: record.title || record.label }), { tone: 'success', action: { label: runCopy('open'), handler: open }, timeout: 9000 });
  },
});
const runCopy = (key, words = {}) => (runStatusMessages[locale.value] || runStatusMessages.en)[key].replace(/\{(\w+)\}/g, (_, word) => words[word]);
// The left pane: the data, or a table of counts typed by hand (§37).
const directEntry = useDirectEntry({
  ...analysisOptionState, analysisError, analysisResult, clearActiveResult, interruptForegroundRun, keepDraft, locale, runAnalysis, section, t,
});
provide('directEntry', directEntry);
const { active: directActive, examples: directExamples, isDraft: directDraft, tableHint: directHint } = directEntry;
const allSettings = computed(() => (directActive.value ? [] : fullForms(section.value, methodSettings(REFERENCE_SETTINGS))));
const directCopy = computed(() => directText(locale.value));
const leftTabs = ref(null);
function onLeftTabKeydown(event) {
  if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
  event.preventDefault();
  directEntry.show(event.key === 'Home' ? 'data' : event.key === 'End' ? 'direct' : directActive.value ? 'data' : 'direct');
  void nextTick(() => leftTabs.value?.querySelector('[aria-selected="true"]')?.focus());
}
// "Paste and import" of the Data menu: the text goes to the import dialog as a file would.
const pasteDataOpen = ref(false);
function importPasted(text) {
  pasteDataOpen.value = false;
  void importPastedText(text, directCopy.value('pastedFile'));
}
const {
  datasetHistory, datasetAudit, historyPanelOpen, hasLegacyAuditEntries, auditSearch, auditActionFilter,
  auditActionOptions, filteredDatasetAudit, commitDatasetChange, describeDatasetChange, describeAuditAction,
  exportDatasetAudit, formatAuditValue, describeAuditChange, undoDatasetEdit, redoDatasetEdit,
  handleDatasetHistoryShortcut, onWorksheetChange, addRow, addVariable, onVariableReorder, updateVariableName,
  handleVariableNameChange, keepExpressions, deleteVariable, updateVariableType, updateVariableRole, updateVariableDefinition, updateLevelOrder, setVariablesExcluded, insertVariable, createDerivedColumns, updateDerivedColumn, fixDerivedColumn, convertVariableValues,
  nameProblem, addResultColumns, updateResultColumn,
} = useDatasetEditing({
  dataset, locale, markBlocksStale, notebookCopy, scheduleRecalculation, section, selectedVariable, selectedVariableId,
  t, worksheetRef,
});
const {
  reportDrafts, exportTextFile,
  saveReportDrafts, currentProject, downloadProject, readProjectFile, applyProject,
} = useProjectFiles({
  analysisError, analysisHistory, analysisResult, analysisStatus, applyDatasetDefaults, centreSettings, dataset, datasetAudit,
  datasetHistory, datasetVersions, dropRuns, locale, t,
});
// The work in this tab and its saves in this browser ("Work" menu in the Notebook pane).
// The results other analyses can go on from, for the list of the analyses.
const madeResults = computed(() => [...new Set(notebookModels(analysisHistory.value).map(({ fitClass }) => fitClass))]);
const workSession = useWorkSession({ analysisHistory, applyProject, centreEdits, currentProject, dataset, locale, reportDrafts, reportItems, t, keptForReload: () => tabState.keptForReload() });
// A reload returns to where this tab was, with the settings of an analysis that was not run yet.
const tabState = useTabState({
  ...analysisOptionState, analysisHistory, analysisResult, analysisStatus, applyProject, askedKeys, centrePaneExpanded, centreSettings, chartRequest, chartView,
  dataPaneExpanded, dataset, datasetAudit, datasetHistory, datasetVersions, lastAnalysisSection, leftAnalysis, reportDrafts, section, selectedVariableId, workSession,
});
const { returning: tabReturning } = tabState;
const { workId, dirty: workDirty, savedAt: workSavedAt, autosave: workAutosave, saving: workSaving, resumeOpen, works: savedWorks } = workSession;
function exportProjectFile() { if (downloadProject()) workSession.markExported(); }
function openProjectFile(event) { return workSession.startFromFile(() => readProjectFile(event)); }
// Automated browsers (Playwright sets navigator.webdriver) and the autopilot (autopilot/) only: a read-only copy of the work for e2e checks, and a
// rerun of the open card with its saved settings (the reproducibility checks; the app offers a rerun only after a data change),
// and the details of the selected column (the app opens them from the column's right-click menu).
if (autopilotOn || demoOn || (typeof navigator !== 'undefined' && navigator.webdriver)) window.__rStatsStudioTest = { busy: () => analysisStatus.value === 'running' || presetBusy.value || analysisHistory.value.some(({ status }) => status === 'running'), project: () => JSON.parse(JSON.stringify(currentProject())), rerun: () => rerunNotebookBlock(), inspectSelected: () => selectedVariable.value && openVariableInspector(selectedVariable.value.id), selectedColumn: () => selectedVariable.value?.label || selectedVariable.value?.name };
const {
  pendingDataset, importMixed, numberColumns, readAsNumbers, importTooWide, pendingImportFile, importOptionsJson, appliedImportOptionsJson, importSettingsError,
  importSettingsBusy, importOptionsDirty, importReaderLabels, parsedImportOptions, importFileExtension,
  importDelimiter, importEncoding, importRowNames, importDateMode, importUserNa, importDataFile, importPastedText,
  updateImportReaderOption, updateImportDelimiter, updateImportEncoding, updateImportRowNames,
  updateImportDateMode, updateImportUserNa, parseImportOptions, applyImportSettings, changeImportSheet, changeImportEncoding, changeImportNaText,
  confirmImport, cancelImport,
} = useDataImport({
  applyDatasetDefaults, commitDatasetChange, importDialogOpener, locale, section, t,
});
// The JSON of the import settings: opened for its error, and then left as it is until the next file.
const readerAdvancedOpen = ref(false);
watch(importSettingsError, (error) => { if (error) readerAdvancedOpen.value = true; });
watch(pendingImportFile, () => { readerAdvancedOpen.value = false; });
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
// The centre shows the chosen analysis, or (from the Data menu) the data overview or the chart.
const centerView = computed(() => (['data', 'variables'].includes(section.value) ? 'overview' : ['chart', 'table-one'].includes(section.value) ? section.value : 'analysis'));
const dataMenuCopy = computed(() => dataMenuMessages[locale.value] || dataMenuMessages.en);
// "Close the data" (docs/UI_SPECIFICATION.ja.md §76): the settings stay as they are, so that Undo brings everything back.
const noData = computed(() => hasNoData(dataset.value));
const noDataHere = computed(() => noData.value && (centerView.value !== 'analysis' || (!directActive.value && needsData(section.value, rowSettings.value))));
const dataFileCopy = computed(() => dataFileText(locale.value));
const dataMenuRef = ref(null);
const textExportOpen = ref(false);
function closeData() {
  closeVariableInspector();
  commitDatasetChange(createEmptyDataset(), { auditAction: 'data-close' });
  directEntry.show('data');
  const entryId = latestUndoId();
  notify(dataFileCopy.value('closed'), { tone: 'success', action: { label: uiCopy.value.undo, handler: () => undoIfLatest(entryId) } });
}
function onTextExport(format, options) {
  exportTextFile(format, options);
  textExportOpen.value = false;
}
function onDataMenuAction(id) {
  if (id === 'rearrange') { closeVariableInspector(); reshapeOpen.value = true; return; }
  if (id === 'new-column') { openTransform({ variableId: selectedVariableId.value, suggested: true }); return; }
  const actions = {
    'export-text': () => { textExportOpen.value = true; }, 'close-data': closeData,
    'import-data': () => dataMenuRef.value?.chooseFile(),
    'add-row': addRow, 'add-variable': addVariable,
    history: () => { historyPanelOpen.value = !historyPanelOpen.value; },
    'sample-data': () => { sampleDialogOpen.value = true; },
    'paste-data': () => { pasteDataOpen.value = true; },
  };
  actions[id]?.();
}
// The first screen (components/StartGuide.vue): while the sample the app starts with is open and nothing was done yet.
const START_GUIDE_KEY = 'rStatsStudioStartGuideSeen';
const startDatasetId = dataset.value.id;
const startReady = ref(false);
const startClosed = ref(false);
const guideSeen = ref(true);
try { guideSeen.value = localStorage.getItem(START_GUIDE_KEY) === '1'; } catch { /* a preference only */ }
const startGuideShown = computed(() => startReady.value && !startClosed.value && dataset.value.id === startDatasetId && !workId.value
  && !analysisHistory.value.length && (!guideSeen.value || savedWorks.value.length > 0));
function closeStartGuide() {
  startClosed.value = true;
  try { localStorage.setItem(START_GUIDE_KEY, '1'); } catch { /* a preference only */ }
}
watch(() => dataset.value.id, closeStartGuide);
function onStartAction(id) {
  if (id !== 'try-sample') { onDataMenuAction(id); return; }
  closeStartGuide();
  showCentreView('analysis');
}
function navigate(id) {
  interruptForegroundRun();
  // The chart as it was left; a figure asked for comes before it.
  if (id === 'chart' && section.value !== 'chart') chartRequest.value ??= centreSettings.lastChart();
  section.value = id;
  closeMobileNavigation(false);
  void nextTick(() => {
    const heading = focusVisibleHeading(['.options-card .card-title h2', '#main-content h1', '#main-content h2']);
    // The panes lie below each other here, the data first: without this nothing seems to happen.
    if (window.matchMedia('(max-width: 1100px)').matches) heading?.scrollIntoView({ block: 'start' });
  });
  clearActiveResult();
}
const viewHistory = useViewHistory({
  analysisHistory, analysisResult, analysisStatus, chartRequest, chartView, contingencySource: analysisOptionState.contingencySource, dataset, leftAnalysis, navigate, section,
});
const runStatusAnnouncement = computed(() => {
  const copy = runStatusMessages[locale.value] || runStatusMessages.en;
  if (analysisStatus.value === 'running') return copy.running;
  return analysisStatus.value === 'done' && analysisResult.value ? copy.done : '';
});
const failedRuns = ref(0);
provide('analysisFailedRuns', failedRuns);
provide('saveResultFigure', saveResultFigure);
// Run from the button: on success, bring the results heading into view and focus it.
async function runAndShowResults() {
  await runAnalysis();
  if (analysisStatus.value === 'error') {
    await nextTick();
    failedRuns.value += 1;
    // Too few columns chosen: the field to complete, otherwise the message.
    const field = document.querySelector('.options-card .column-list-picker[data-short]');
    if (field) {
      field.scrollIntoView({ block: 'center' });
      (field.querySelector('input[type="checkbox"]:not(:checked)') ?? field.querySelector('input, button'))?.focus({ preventScroll: true });
    } else document.querySelector('.error-banner[role="alert"]')?.scrollIntoView({ block: 'center' });
    return;
  }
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
  // Esc restores the three panes, unless a dialog or a menu takes it.
  if (event.key === 'Escape' && (dataPaneExpanded.value || centrePaneExpanded.value) && !event.defaultPrevented
    && !event.target?.closest?.('dialog, [role="dialog"], [role="menu"], [role="listbox"]') && !document.querySelector('dialog[open], [role="dialog"][aria-modal="true"]')) {
    dataPaneExpanded.value = false;
    centrePaneExpanded.value = false;
    return;
  }
  // A dialog over the drawers has these keys for itself.
  if (['Escape', 'Tab'].includes(event.key) && document.querySelector('dialog[open]')) return;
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
  // Undo is of the data behind: not while a dialog is over them, except the one that changes a column at once.
  if (!document.querySelector('dialog[open]:not(.variable-inspector), [role="dialog"][aria-modal="true"]')) handleDatasetHistoryShortcut(event);
}
function onVariableSelect(id) { selectedVariableId.value = id; }


// Results → ARIMA: use the stationarity result's differencing orders in a manual ARIMA.
function applyStationarityToArima({ d, D, frequency }) {
  const options = analysisOptionState;
  options.arimaD.value = d; options.arimaSeasonalD.value = D; options.arimaFrequency.value = frequency;
  // The series of the result shown, not one chosen in the form since.
  const used = analysisResult.value?.options ?? {};
  options.arimaValueVariable.value = used.stationValueVariable ?? options.stationValueVariable.value;
  options.arimaOrderVariable.value = used.stationOrderVariable ?? options.stationOrderVariable.value;
  options.arimaMode.value = 'manual';
  section.value = 'arima';
  analysisResult.value = null; analysisError.value = ''; analysisStatus.value = 'idle';
}
const sampleDataCopy = computed(() => sampleDataMessages[locale.value] || sampleDataMessages.en);
const workCopy = computed(() => workMessages[locale.value] || workMessages.en);
// Notebook card states with the current data (services/analysis-signature.js): the band above the
// result and the badges in the Notebook list.
const cardCopy = computed(() => cardStatusMessages[locale.value] || cardStatusMessages.en);
const cardStates = computed(() => new Map(analysisHistory.value.map((record) => [record.id, classifyCard(record, dataset.value, analysisHistory.value)])));
const activeCardStatus = computed(() => (analysisResult.value ? cardStates.value.get(analysisResult.value.id) ?? classifyCard(analysisResult.value, dataset.value, analysisHistory.value) : null));
// [class, icon (components/icons.js), text key] of each card state's badge in the Notebook.
const CARD_BADGES = { latest: ['notebook-latest', 'latest', 'badgeLatest'], running: ['notebook-running', 'running', 'badgeRunning'], stale: ['notebook-stale', 'stale', 'badgeStale'], blocked: ['notebook-blocked', 'failed', 'badgeBlocked'], otherData: ['notebook-other', 'otherData', 'badgeOtherData'], error: ['notebook-error', 'failed', 'badgeError'] };
function cardBadge(record) {
  const state = cardStates.value.get(record.id)?.state ?? 'latest';
  if (record.fixed && state !== 'running') return { className: 'notebook-fixed', icon: 'fixed', text: cardCopy.value.badgeFixed, changed: state !== 'latest' };
  const [className, icon, key] = CARD_BADGES[state] || CARD_BADGES.latest;
  return { className, icon, text: cardCopy.value[key], title: state === 'error' ? record.errorMessage || '' : '' };
}
// Columns deleted in this session, and those the open card used that the current data lack (blocked or other data): the
// variable pickers show them struck through under their names at the time (components/AnalysisVariablePicker.vue).
const missingColumnNames = computed(() => {
  const present = new Set(dataset.value.variables.map((variable) => variable.id));
  const ofCard = ['blocked', 'otherData'].includes(activeCardStatus.value?.state) ? analysisResult.value?.inputSnapshot?.dataset?.variables ?? [] : [];
  return new Map([...columnNames.value, ...ofCard.map((variable) => [variable.id, variable.name])].filter(([id]) => !present.has(id)));
});
provide('analysisMissingColumns', missingColumnNames);
// "New card from the current data" / "Run the same analysis on the current data": the card's settings, run as a new card.
// A card made from other data takes the current data's columns of the same names, or the columns
// chosen in "Match columns" (mapping: card column id → current column id).
async function runCardAsNew(record, mapping = null) {
  if (!useCardSettings(record, mapping)) return;
  await nextTick();
  await runAndShowResults();
}
// "Duplicate and run" on a card whose data changed: the card keeps its result, fixed; a new card runs on the current data.
async function duplicateAndRun(record) {
  if (!record.fixed) toggleNotebookFixed(record);
  await runCardAsNew(analysisHistory.value.find((item) => item.id === record.id) || record);
}
// "Load the data it was made from" (docs/NOTEBOOK_DATA_CHANGES.ja.md §7.4): replaces the data through the
// change history (Undo goes back); cards made from that data become current again.
const canLoadCreation = computed(() => hasCreationDataset(analysisResult.value, datasetVersions.value));
async function loadCreationData(record) {
  const found = creationDataset(record, datasetVersions.value);
  if (!found) return;
  const confirmed = await confirmDialog({
    title: cardCopy.value.loadTitle, message: cardCopy.value.loadMessage,
    confirmLabel: cardCopy.value.loadConfirm, cancelLabel: cardCopy.value.cancel,
  });
  if (!confirmed) return;
  // Without all its columns, a column made from others can have lost those: it is then given a fixed value.
  commitDatasetChange(found.dataset, { auditAction: 'replace', asKept: !found.reduced });
  openHistory(analysisHistory.value.find((item) => item.id === record.id) || record);
  notify(found.reduced ? cardCopy.value.loadedReduced : cardCopy.value.loaded, { tone: found.reduced ? 'warning' : 'success' });
}
// "Match columns": choose current columns for the card's columns, then run as a new card.
const mappingRecord = ref(null);
function applyColumnMapping(mapping) {
  const record = mappingRecord.value;
  mappingRecord.value = null;
  if (record) void runCardAsNew(record, mapping);
}
function reviewCardSettings() {
  document.querySelector('.options-card select, .options-card input, .options-card textarea, .options-card button')?.focus();
}
// Report figures: drawn off screen with the result panels (components/ReportFigureCapture.vue).
const reportFigureCapture = ref(null);
const captureReportFigures = (records) => reportFigureCapture.value?.capture(records) ?? Promise.resolve(new Map());
const { operationLog } = useOperationLog({
  analysisError, analysisErrorDetail, analysisOptionRefs: analysisOptionState.analysisOptionRefs, analysisResult, analysisSpecRevision: analysisOptionState.analysisSpecRevision, analysisStatus,
  cardStatus: activeCardStatus, dataset, locale, resultLocale, section, settingsChanged,
});
const { exportBusy, exportResult } = useResultExport({ analysisHistory, analysisResult, captureFigures: captureReportFigures, copyResults, dataset, downloadResults, locale, operationLog, printResults, resultLocale, section });
const { sampleDialogOpen, presetBusy, currentPresets, openSampleDataset, loadPreset, loadChartExample } = useAnalysisPresets({
  analysisError, analysisOptionDefaults: analysisOptionState.analysisOptionDefaults, analysisOptionRefs: analysisOptionState.analysisOptionRefs, analysisResult, analysisStatus, applyDatasetDefaults,
  builders: { buildCoxFormula, buildGlmFormula }, commitDatasetChange, dataset, goQuietly: viewHistory.goQuietly, locale, runAnalysis, section, t,
  onSampleOpened: () => navigate('data'), showChart: (request) => { chartRequest.value = request; },
});
// Loaded when it is first opened, with the words of all its questions.
const TestWizard = defineAsyncComponent(() => import('./components/TestWizard.vue'));
// Not in the published app yet (.env, docs/account/PLAN.ja.md).
// A demo shows what the app does: no card about the licence in it.
const AccountArea = import.meta.env.VITE_ACCOUNT === '1' && !demoOn ? defineAsyncComponent(() => import('./components/AccountArea.vue')) : null;
const { openWithModel, testWizardOpen, testWizardData, testWizardAnswers, openTestWizard, closeTestWizard, applyTestWizard } = useTestWizard({
  analysisOptionRefs: analysisOptionState.analysisOptionRefs, dataset: analysisChoiceDataset, navigate, runAndShowResults, updateVariableDefinition,
});
// From a mixed model to the means of its groups and their comparisons (services/model-comparison.js).
const modelFactors = computed(() => comparedFactors(analysisResult.value, analysisChoiceDataset.value));
// The values of the result shown that can be added to the data as columns (analyses/result-columns.js).
const resultColumnCopy = computed(() => resultColumnText(locale.value));
const resultColumnOffer = computed(() => (analysisResult.value ? resultColumns(analysisResult.value) : null));
const resultColumnsOpen = ref(false);
watch(() => analysisResult.value?.id, () => { resultColumnsOpen.value = false; });
function addFromResult(columns) {
  const made = addResultColumns(analysisResult.value, { sources: resultColumnOffer.value.sources, columns });
  if (!made) return;
  resultColumnsOpen.value = false;
  const entryId = latestUndoId();
  notify(resultColumnCopy.value('added', { names: made.map(({ name }) => name).join(', ') }), { tone: 'success', action: { label: uiCopy.value.undo, handler: () => undoIfLatest(entryId) } });
  worksheetRef.value?.revealNext(made[0].id);
}
// Marked in the header of the sheet: the columns whose result is another one now.
const differingColumns = computed(() => dataset.value.variables
  .filter((variable) => isResultColumn(variable) && resultColumnState(variable, dataset.value, analysisHistory.value).state === 'differs').map(({ id }) => id));
// Of the column whose details are open: how it stands to its result now.
const inspectedResultState = computed(() => {
  const variable = inspectorOpen.value ? dataset.value.variables.find(({ id }) => id === inspectorVariableId.value) : null;
  if (!isResultColumn(variable)) return null;
  const found = resultColumnState(variable, dataset.value, analysisHistory.value);
  return { ...found, circle: Boolean(found.record) && readsColumn(found.record, variable.id, dataset.value.variables, analysisHistory.value) };
});
function updateFromResult(id) {
  const { output, circle } = inspectedResultState.value ?? {};
  const variable = output && !circle ? updateResultColumn(id, output) : null;
  if (!variable) return;
  const entryId = latestUndoId();
  notify(resultColumnCopy.value('updated', { name: variable.name }), { tone: 'success', action: { label: uiCopy.value.undo, handler: () => undoIfLatest(entryId) } });
}
function openSourceRecord(record) {
  closeVariableInspector();
  openHistory(record);
}
// The analyses that go on from the result shown (analyses/handed-on.js), listed by the dialog that chooses an analysis.
const resultUses = computed(() => {
  const record = analysisResult.value;
  const model = record && !record.draft && !record.comparison ? handedOn(record) : null;
  const uses = model ? usesOf(model.fn, bindings) : [];
  if (!uses.length) return null;
  const used = new Set(uses.map(({ section: id }) => id));
  const headings = [...new Set([...PLACES].filter(([id]) => used.has(id)).map(([, { group }]) => browserText(locale.value, group)))]; // in the order of the list
  const names = headings.slice(0, 3).join(['ja', 'zh'].includes(locale.value) ? '、' : ', ');
  return { name: record.title || record.label, uses, robust: model.robust, help: headings.length > 3 ? browserText(locale.value, 'andMore', { names }) : names };
});
const openResultUses = (event) => analysisPickerRef.value?.showUses(resultUses.value, event.currentTarget);
function useResultIn({ section: id, key, path }) {
  return openWithModel({ section: id, key, path, card: analysisResult.value.id });
}
function compareMeans() {
  const { id } = analysisResult.value;
  return openWithModel({ section: COMPARISON_SECTION, key: 'sig-03', path: 'object', card: id, columns: { specs: modelFactors.value.slice(0, 1).map(({ name }) => name) } });
}
const testWizardCopy = computed(() => testWizardOpenLabel(locale.value));
function formatNumber(value) {
  return value===null||value===undefined||!Number.isFinite(value)?'—':new Intl.NumberFormat(locale.value,{maximumFractionDigits:4}).format(value);
}
// Numbers in the results follow the result language.
function formatResultNumber(value) {
  return value===null||value===undefined||!Number.isFinite(value)?'—':new Intl.NumberFormat(resultLocale.value,{maximumFractionDigits:4}).format(value);
}
function percentageWidth(value, total) {
  return (total > 0 ? (value / total) * 100 : 0) + '%';
}
// Shared with the per-analysis settings forms (src/analyses/**/Form.vue).
provide('openAnalysis', navigate);
// An order of categories moved in the form of an analysis is that of the column, for every analysis (docs/UI_SPECIFICATION.ja.md §87).
function saveLevelOrder(ids, order) {
  if (!updateLevelOrder(ids, order)) return;
  const entryId = latestUndoId();
  const names = dataset.value.variables.filter(({ id }) => ids.includes(id)).map((variable) => variable.label || variable.name).join(', ');
  notify(optionText(locale.value)('order.saved', { column: names }), { tone: 'success', timeout: 8000, action: { label: uiCopy.value.undo, handler: () => undoIfLatest(entryId) } });
}
provide('analysisContext', {
  ...analysisOptionState, saveLevelOrder,
  dataset: formDataset, locale, t, numericVariables, numericColumnVariables, categoricalVariables,
  regressionFactorVariables, cumincStatusLevels, coxProfileVariables, coxProfileLevels, coxProfileFormulaSupported,
  addCoxSurvivalProfile, removeCoxSurvivalProfile, buildCoxFormula, buildGlmFormula, glmFormulaOfChoice, coxFormulaOfChoice, section, analysisHistory,
});
onMounted(()=>{document.documentElement.lang=locale.value;updateMobileViewport();if(demosShown.value&&notebookDrawerViewport.value)openNotebookPanel();window.addEventListener('resize',updateMobileViewport);window.addEventListener('keydown',handleGlobalKeydown);void tabState.start().then(async(restored)=>{if(!restored&&!analysisResult.value&&analysisHistory.value.length)openHistory(analysisHistory.value[0]);viewHistory.start();if(!workId.value)savedWorks.value=await listWorks().catch(()=>[]);startReady.value=true;});});
onBeforeUnmount(()=>{window.removeEventListener('keydown',handleGlobalKeydown);window.removeEventListener('resize',updateMobileViewport);});
</script>

<template>
<ReturningCover v-if="tabReturning" :locale="locale" />
<div class="app-frame" :inert="tabReturning" :style="{ '--left-pane-width': leftPaneWidth + 'px' }" :class="{'app-frame-analysis':true,'data-pane-expanded':dataPaneExpanded,'centre-pane-expanded':centrePaneExpanded}">
  <a class="skip-link" href="#main-content">{{ skipToMainLabel }}</a>
  <aside id="primary-navigation" ref="primaryNavigationRef" class="sidebar" role="navigation" :aria-label="t('menu')" :aria-hidden="((mobileViewport && !mobileNavOpen) || (notebookDrawerViewport && notebookOpen) || Boolean(pendingDataset) || settingsOpen) ? 'true' : undefined" :inert="(mobileViewport && !mobileNavOpen) || (notebookDrawerViewport && notebookOpen) || Boolean(pendingDataset) || settingsOpen" :class="{'sidebar-open':mobileNavOpen}">
    <div class="brand"><img class="brand-mark brand-logo" :src="logoUrl" alt="" width="32" height="32"><div><strong>rStats Studio</strong><small>Statistical workbench</small></div></div>
    <div class="sidebar-scroll">
      <section v-for="group in navGroups" :key="group.label" class="nav-group">
        <h2>{{ t(group.label) }}</h2>
        <button v-for="item in group.items" :key="item.id" class="nav-item" :class="{active:section===item.id}" :aria-current="section===item.id ? 'page' : undefined" @click="navigate(item.id)">
          <span class="nav-icon" aria-hidden="true">{{ item.icon }}</span><span>{{ item.label }}</span>
        </button>
      </section>
      <section class="nav-group">
        <h2>{{ t('analyses') }}</h2>
        <button type="button" class="nav-item" :class="{ active: analysisViewActive }" aria-haspopup="dialog" @click="chooseFromMenu"><span class="nav-icon" aria-hidden="true">∑</span><span>{{ t('chooseAnalysis') }}</span></button>
      </section>
    </div>
    <div class="sidebar-bottom"><div class="privacy-icon">◈</div><p>{{ t('privacy') }}</p><small>rStats Studio {{ STUDIO_VERSION }}</small></div>
  </aside>
  <div v-if="mobileNavOpen" class="mobile-scrim" @click="closeMobileNavigation(true)"></div>
  <main id="main-content" class="main-column" tabindex="-1" :aria-hidden="mobileNavOpen || (notebookDrawerViewport && notebookOpen) || Boolean(pendingDataset) || settingsOpen ? 'true' : undefined" :inert="mobileNavOpen || (notebookDrawerViewport && notebookOpen) || Boolean(pendingDataset) || settingsOpen">
    <header class="topbar">
      <div class="topbar-left"><button ref="mobileMenuButtonRef" class="mobile-menu" type="button" :aria-label="t('menu')" aria-controls="primary-navigation" :aria-expanded="mobileNavOpen" @click="openMobileNavigation"><AppIcon name="menu" /></button><a class="topbar-home" :href="`/${locale}/`" target="_blank" rel="noopener" :aria-label="`rStats Studio ${STUDIO_VERSION}, ${t('home')} (${uiCopy.newTab})`" :title="`${t('home')} (${uiCopy.newTab})`"><img class="topbar-brand-mark brand-logo" :src="logoUrl" alt="" width="29" height="29"><strong>rStats Studio</strong><span class="app-version">{{ STUDIO_VERSION }}</span></a></div>
      <div class="topbar-right">
        <InfoTip class="privacy-state" :label="uiCopy.about.replace('{topic}', uiCopy.privacy)" :text="t('privacy') + ' ' + sampleDataCopy.privacyNote"><template #trigger><i aria-hidden="true"></i></template></InfoTip><button ref="settingsButtonRef" type="button" class="topbar-icon settings-button" :aria-label="t('settings')" :title="t('settings')" aria-haspopup="dialog" :aria-expanded="settingsOpen" @click="openSettings"><AppIcon name="settings" /></button>
        <button ref="notebookMobileToggleRef" type="button" class="notebook-mobile-toggle" aria-controls="research-notebook" :aria-expanded="notebookOpen" @click="notebookOpen ? closeNotebookPanel(true) : openNotebookPanel()">{{ notebookCopy.heading }}</button>
      </div>
    </header>

    <section v-if="historyPanelOpen" class="workspace-card dataset-history-panel" :aria-label="notebookCopy.history">
      <div class="dataset-history-heading">
        <strong>{{ notebookCopy.history }}</strong>
        <button type="button" class="button button-secondary" :aria-label="notebookCopy.close" @click="historyPanelOpen = false"><AppIcon name="close" /></button>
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
      <div><div class="eyebrow">{{ centerView==='analysis'?t('analyses'):t('workspace') }}</div><h1 tabindex="-1">{{ centerView==='overview'?dataMenuCopy.overview:centerView==='chart'?dataMenuCopy.chart:centerView==='table-one'?dataMenuCopy.tableOne:t(section) }}</h1><p>{{ centerView==='analysis'?t('analysisTitle'):t('dataSubtitle') }}</p></div>
    </div>
    <section class="analysis-layout" :aria-label="t('analyses')">
      <aside class="analysis-worksheet-pane" :aria-label="t('dataTitle')">
        <div class="analysis-worksheet-heading"><div><strong>{{ noData ? dataFileCopy('none') : dataset.name }}</strong><small v-if="!noData">{{ dataset.rows.length }} {{ t('rows') }} · {{ dataset.variables.length }} {{ t('variables') }}</small></div><PaneExpandButton :expanded="dataPaneExpanded" :label="dataPaneToggleLabel" @toggle="togglePaneExpanded('data')" /></div>
        <div class="left-pane-tab-row">
        <div ref="leftTabs" class="left-pane-tabs" role="tablist" :aria-label="directCopy('tabs')" @keydown="onLeftTabKeydown">
          <button id="left-tab-data" type="button" role="tab" aria-controls="left-panel-data" :aria-selected="directActive ? 'false' : 'true'" :tabindex="directActive ? -1 : 0" @click="directEntry.show('data')">{{ directCopy('tabData') }}</button>
          <button id="left-tab-direct" type="button" role="tab" aria-controls="left-panel-direct" :aria-selected="directActive ? 'true' : 'false'" :tabindex="directActive ? 0 : -1" @click="directEntry.show('direct')">{{ directCopy('tabDirect') }}</button>
        </div>
        <div class="left-pane-menu"><DataMenu ref="dataMenuRef" :new-columns="!directActive" :locale="locale" :t="t" :history-label="notebookCopy.history" :no-data="noData" @action="onDataMenuAction" @import-data="importDataFile" /></div>
        </div>
        <div v-if="directActive" id="left-panel-direct" role="tabpanel" aria-labelledby="left-tab-direct"><DirectEntryPane :entry="directEntry" :locale="locale" /></div>
        <div v-show="!directActive" id="left-panel-data" role="tabpanel" aria-labelledby="left-tab-data">
        <NoDataPanel v-if="noData" start :locale="locale" :t="t" @action="onDataMenuAction" />
        <template v-else>
        <p v-if="dataUnused" class="data-unused-note">{{ directCopy('dataUnused') }}</p>
        <div class="left-panel-sheet" :class="{ 'is-unused': dataUnused }" :inert="dataUnused">
        <Worksheet ref="worksheetRef" :dataset="dataset" :locale="locale" :differing="differingColumns" @change="onWorksheetChange" @select-variable="onVariableSelect" @inspect-variable="(id) => { onVariableSelect(id); openVariableInspector(id); }" @reorder-variables="onVariableReorder" @insert-variable="insertVariable" @delete-variable="deleteVariable" @convert-variable="convertVariableValues" @set-role="(id, role) => updateVariableRole(role, id)" @exclude-variable="(id) => setVariablesExcluded([id], true)" @transform-variable="(variableId, op) => openTransform({ variableId, op })" @edit-transform="(editId) => openTransform({ editId })" @fix-transform="fixDerivedColumn" />
        <RowFilterBar :dataset="dataset" :locale="locale" id-prefix="analysis-row-filter" @apply="applyRowFilter" />
        <ExcludedColumnsPanel :variables="dataset.variables" :locale="locale" @set="setVariablesExcluded" />
        </div>
        </template>
        </div>
      </aside>
      <div class="pane-resizer" role="separator" tabindex="0" aria-orientation="vertical" :aria-label="paneResizeLabel" :aria-valuemin="LEFT_PANE_WIDTH.min" :aria-valuemax="LEFT_PANE_WIDTH.max" :aria-valuenow="leftPaneWidth"
        @pointerdown="startLeftPaneResize" @pointermove="moveLeftPaneResize" @pointerup="stopLeftPaneResize" @pointercancel="stopLeftPaneResize" @keydown="resizeLeftPaneWithKeyboard"></div>
      <div class="centre-pane" :style="{ '--centre-nav-height': centreNavHeight + 'px' }">
      <nav ref="centreNavRef" class="analysis-top-nav" :aria-label="t('workspace')">
      <div class="centre-view-switch" role="group" :aria-label="centreViewCopy.view">
        <button type="button" data-view="overview" :aria-pressed="centerView==='overview' && !choosingAnalysis" @click="showCentreView('overview')">{{ dataMenuCopy.overview }}</button>
        <button type="button" data-view="chart" :aria-pressed="centerView==='chart' && !choosingAnalysis" @click="showCentreView('chart')">{{ dataMenuCopy.chart }}</button>
        <button type="button" data-view="table-one" :aria-pressed="centerView==='table-one' && !choosingAnalysis" @click="showCentreView('table-one')">{{ dataMenuCopy.tableOne }}</button>
        <button type="button" data-view="analysis" :aria-pressed="analysisViewActive" @click="showCentreView('analysis')">{{ centreViewCopy.analysis }}</button>
      </div>
      <div id="centre-nav-picker" class="centre-nav-picker">
        <AnalysisBrowser v-if="analysisViewActive" ref="analysisPickerRef" :section="section" :locale="locale" :t="t" :made="madeResults" @select="navigate" @use="useResultIn" @closed="onPickerClosed">
          <template #top="{ hide }"><button type="button" class="test-wizard-open ui-button ui-button--primary self-start" @click="hide(); openTestWizard()">{{ testWizardCopy }}</button></template>
        </AnalysisBrowser>
      </div>
      <PaneExpandButton :expanded="centrePaneExpanded" :label="centrePaneToggleLabel" @toggle="togglePaneExpanded('centre')" />
      </nav>
      <section v-if="centerView==='overview'" class="data-centre data-overview" :aria-label="dataMenuCopy.overview">
        <h2 class="data-centre-title">{{ dataMenuCopy.overview }}</h2>
        <StartGuide v-if="startGuideShown" :locale="locale" :guide="!guideSeen" :works="savedWorks" @action="onStartAction" @resume="workSession.resumeWork($event)" @others="workSession.openResume()" @close="closeStartGuide" />
        <NoDataPanel v-if="noData" :locale="locale" :t="t" />
        <section v-else class="column-overview" :aria-label="t('variables')">
          <div class="column-overview-header"><strong>{{ t('variables') }}</strong><span>{{ visibleVariables.length }}</span></div>
          <p class="pairs-grid-hint">{{ pairsIds.length >= PAIRS_GRID_MAX ? pairsCopy('max', { max: PAIRS_GRID_MAX }) : pairsCopy('hint', { max: PAIRS_GRID_MAX }) }}
            <button v-if="pairsIds.length" type="button" class="ui-button ui-button--text pairs-grid-clear" @click="pairsChecked = []">{{ pairsCopy('clear') }}</button></p>
          <ColumnPages v-slot="{ items }" :items="visibleVariables" :locale="locale" height="70vh"><div class="column-overview-grid">
            <!-- The checkbox sits on the card's corner, beside its button (not inside it): checking does not open the details. -->
            <div v-for="variable in items" :key="variable.id" class="column-overview-cell">
              <ColumnOverviewItem :variable="variable" :rows="dataset.rows" :dataset-revision="dataset.revision" :locale="locale" @select="(id) => { onVariableSelect(id); openVariableInspector(id); }" />
              <input v-if="selectableForPairs(variable)" type="checkbox" class="pairs-grid-check" :checked="pairsIds.includes(variable.id)"
                :disabled="!pairsIds.includes(variable.id) && pairsIds.length >= PAIRS_GRID_MAX" :aria-label="pairsCopy('select', { name: variable.label || variable.name })" @change="togglePairs(variable.id)">
            </div>
          </div></ColumnPages>
          <PairsGrid :dataset="analysisChoiceDataset" :ids="pairsIds" :locale="locale" />
        </section>
      </section>
      <section v-else-if="centerView==='chart'" class="data-centre data-chart" :aria-label="dataMenuCopy.chart">
        <NoDataPanel v-if="noData" :locale="locale" :t="t" />
        <ChartBuilder v-else :dataset="analysisChoiceDataset" :locale="locale" :type-picker="!analysisViewActive" :request="chartRequest" :example-busy="presetBusy" @request-done="chartRequest = null" @view="keepChart" @report="addReportItem" @load-example="loadChartExample" @select-rows="(ids) => worksheetRef?.markRows(ids)"
          @reveal-row="({ variableId, rowId }) => worksheetRef?.revealCell(variableId, rowId)" @row-filter="applyRowFilter" />
      </section>
      <section v-else-if="centerView==='table-one'" class="data-centre data-table-one" :aria-label="dataMenuCopy.tableOne">
        <NoDataPanel v-if="noData" :locale="locale" :t="t" />
        <TableOneBuilder v-else :dataset="analysisChoiceDataset" :locale="locale" :version="tableOneVersion" @change="keepTableOne" @report="addReportItem" />
      </section>
      <template v-else>
      <!-- About this analysis: the short text of a dedicated analysis with the detailed guide folded below it;
           a generated form has the guide only. Below them, the literature. -->
      <details v-if="analysisMethodHelp || guideConcepts.length || methodReferences.length" class="analysis-method-help" :open="methodHelpOpen" @toggle="methodHelpOpen = $event.currentTarget.open">
        <summary>{{ analysisHelp[locale]?.label || analysisHelp.en.label }}</summary>
        <dl v-if="analysisMethodHelp" class="analysis-help-sections">
          <template v-for="key in ['use', 'data', 'assumptions', 'reading', 'cautions']" :key="key">
            <dt>{{ analysisMethodHelp.sections[key] }}</dt>
            <dd>{{ analysisMethodHelp[key] }}</dd>
          </template>
        </dl>
        <details v-if="analysisMethodHelp && guideConcepts.length" class="beginner-guide-fold" :open="guideOpen" @toggle="guideOpen = $event.currentTarget.open">
          <summary>{{ beginnerGuideCopy.title }}</summary>
          <BeginnerGuide v-if="methodHelpOpen && guideOpen" :concepts="guideConcepts" :locale="locale" />
        </details>
        <BeginnerGuide v-else-if="methodHelpOpen && guideConcepts.length" :concepts="guideConcepts" :locale="locale" />
        <details v-if="methodReferences.length" class="method-references-fold" :open="referencesOpen" @toggle="referencesOpen = $event.currentTarget.open">
          <summary>{{ methodReferenceCopy.title }}</summary>
          <MethodReferences v-if="methodHelpOpen && referencesOpen" :references="methodReferences" :locale="locale" />
        </details>
      </details>
      <aside class="options-card">
        <div class="card-title"><div><span class="eyebrow">{{ t('options') }}</span><div class="heading-with-tip"><h2>{{ t(section) }}</h2><FigureTip v-if="['groups', 'repeated'].includes(section)" name="pairing" :locale="locale" /></div></div>
          <AnalysisPresetButton :presets="directActive ? directExamples : currentPresets" :busy="!directActive && presetBusy" :label="sampleDataCopy.loadExample" :menu-label="sampleDataCopy.exampleMenuLabel" @choose="(preset) => directActive ? directEntry.loadExample(preset) : loadPreset(preset)">
            <InfoTip :label="interfaceTip('loadExample').label" :text="directActive ? directCopy('exampleHelp') : interfaceTip('loadExample').text" />
          </AnalysisPresetButton></div>
        <NoDataPanel v-if="noDataHere" :locale="locale" :t="t" />
        <component v-else-if="analysisFormFor(section)" :is="analysisFormFor(section)" :key="section" />
        <div v-else class="coming-soon">{{ t('comingSoon') }}</div>
        <AnalysisRowsField v-if="!noData && !directActive && analysisFormFor(section) && readsRows(section, rowSettings)" :key="'rows:' + section" :dataset="analysisChoiceDataset" />
        <!-- A typed table is calculated at every change: what is left to do is to keep the result. -->
        <div v-if="directActive" class="direct-keep">
          <p v-if="directHint" class="direct-hint" role="status">{{ directHint }}</p>
          <p v-else-if="directDraft" class="ui-help">{{ directCopy('notKept') }}</p>
          <button type="button" class="button button-primary direct-keep-button" :disabled="!directDraft" @click="directEntry.keep()">{{ directCopy('keep') }}</button>
        </div>
        <button v-else-if="!noDataHere" class="button button-primary run-button" :disabled="analysisStatus==='running'||presetBusy||!analysisModuleFor(section)" @click="runAndShowResults">{{ t('run') }} <span>→</span></button>
        <p v-if="settingsChanged && !directActive && !noDataHere" class="settings-changed">{{ cardCopy.settingsChanged }}</p>
        <RunProgress v-if="analysisStatus==='running' && !directActive" :locale="locale" @cancel="cancelRun" />
        <div id="run-note"></div>
        <p v-if="allSettings.length" class="all-settings">{{ optionText(locale)('allSettings') }}: <button v-for="id in allSettings" :key="id" type="button" class="ui-button ui-button--text" @click="navigate(id)">{{ t(id) }}</button></p>
      </aside>
      <p class="sr-only" aria-live="polite">{{ runStatusAnnouncement }}</p>
      <!-- The results area shows only once there is something in it: a result, an error, or a run under way. -->
      <div v-if="analysisResult || analysisError || analysisStatus==='running'" class="results-card">
        <div class="results-heading"><div><span class="eyebrow">{{ t('output') }}</span><h2>{{ t(section) }}</h2></div><div v-if="analysisResult || analysisError" class="results-actions"><ResultLanguageToggle v-if="analysisResult" /><button v-if="analysisResult?.result" type="button" class="button button-secondary check-code-button" aria-haspopup="dialog" @click="codeOpen = true">{{ codeDialogText(locale)('open') }}</button><ResultExportMenu :locale="locale" :t="t" :busy="exportBusy" :has-result="Boolean(analysisResult?.result)" @choose="exportResult" /></div></div>
        <CardStatusBand v-if="analysisResult && activeCardStatus" :record="analysisResult" :status="activeCardStatus" :settings-changed="settingsChanged" @run-changed="runAndShowResults" @restore-settings="openHistory(analysisResult)" :locale="locale" :format-date="formatDate" :can-load-creation="canLoadCreation" @load-creation="loadCreationData(analysisResult)" @map-columns="mappingRecord = analysisResult" @unfix="toggleNotebookFixed()" @rerun="rerunNotebookBlock()" @fix="toggleNotebookFixed()" @duplicate-run="duplicateAndRun(analysisResult)" @new-card="runCardAsNew(analysisResult)" @compare="compareNotebookBlock()" @run-on-current="runCardAsNew(analysisResult)" @review-settings="reviewCardSettings" />
        <div v-if="analysisResult && !analysisResult.draft" class="notebook-editor">
          <label>{{ notebookCopy.title }}<input :value="analysisResult.title || analysisResult.label" maxlength="160" @input="updateNotebookField('title',$event.target.value)"></label>
          <details class="notebook-notes" :open="Boolean(analysisResult.comment)"><summary>{{ notebookCopy.comment }}</summary><label class="sr-only" for="notebook-comment">{{ notebookCopy.comment }}</label><textarea id="notebook-comment" :value="analysisResult.comment || ''" rows="4" :placeholder="notebookCopy.placeholder" @input="updateNotebookField('comment',$event.target.value)"></textarea></details>
          <div class="notebook-editor-actions">
            <template v-if="analysisResult.fixed && analysisResult.inputSnapshot && analysisResult.result">
              <button v-if="analysisResult.fixed && analysisResult.inputSnapshot && analysisResult.result" type="button" class="button button-secondary" :disabled="analysisStatus==='running'" @click="compareNotebookBlock()">{{ notebookCopy.compare }}</button>
              <InfoTip :label="interfaceTip('notebookCompare').label" :text="interfaceTip('notebookCompare').text" />
             </template>
          </div>
        </div>
        <ErrorBanner v-if="analysisError" :message="analysisError" :detail="analysisErrorDetail" :locale="locale" /><ErrorBanner v-else-if="analysisResult?.status==='error' && analysisResult.errorMessage" :message="analysisResult.errorMessage" :detail="analysisResult.errorDetail || ''" :locale="locale" />
        <p v-if="modelFactors" class="compare-means"><button type="button" class="ui-button ui-button--secondary" @click="compareMeans">{{ optionText(locale)('compareMeans') }}</button> <span class="ui-help">{{ optionText(locale)('compareMeans.help') }}</span></p>
        <p v-if="resultUses" class="compare-means result-uses"><button type="button" class="ui-button ui-button--secondary" aria-haspopup="dialog" @click="openResultUses">{{ browserText(locale, 'useResult') }}</button> <span class="ui-help">{{ resultUses.help }}</span></p>
        <p v-if="resultColumnOffer" class="compare-means result-columns-open">
          <template v-if="activeCardStatus?.state === 'latest'"><button type="button" class="ui-button ui-button--secondary" @click="resultColumnsOpen = true">{{ resultColumnCopy('open') }}</button> <span class="ui-help">{{ resultColumnCopy('help') }}</span></template>
          <span v-else class="ui-help">{{ resultColumnCopy('notLatest') }}</span>
        </p>
        <AnalysisResultsPanels v-if="analysisResult?.result" :analysis-result="analysisResult" :apply-stationarity-to-arima="applyStationarityToArima" :dataset="dataset" :format-date="formatDate" :format-number="formatResultNumber" :format-pvalue="formatPValue" :locale="resultLocale" :notebook-copy="notebookCopy" :percentage-width="percentageWidth" :t="rt" :ui-t="t" :ui-locale="locale" />
        <section v-if="analysisResult?.comparison" class="analysis-comparison" aria-live="polite">
          <h3>{{ notebookCopy.comparison }}</h3>
          <p>{{ analysisResult.comparison.equivalent ? notebookCopy.equivalent : notebookCopy.different }}</p>
          <p>{{ notebookCopy.differences }}: {{ analysisResult.comparison.differenceCount }}</p>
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
      </div>
      </template>
      </div>
    </section>
    <div v-if="centerView!=='analysis'" class="mobile-inspector"><strong>{{ t('inspector') }}</strong><span v-if="selectedVariable">{{ selectedVariable.name }} · {{ t(selectedVariable.type) }}</span></div>
    <footer class="app-footer"><span>rStats Studio · {{ STUDIO_VERSION }}</span><span>PolyForm Noncommercial 1.0.0 · <a href="https://github.com/numero-uno-jpn/rStats-Studio">Source</a></span></footer>
  </main>
  <div v-if="notebookOpen" class="notebook-mobile-scrim" @click="closeNotebookPanel(true)"></div>
  <aside id="research-notebook" ref="notebookInspectorRef" tabindex="-1" class="inspector notebook-inspector" data-history-pane-host :aria-hidden="(notebookDrawerViewport && !notebookOpen) || Boolean(pendingDataset) || settingsOpen ? 'true' : undefined" :inert="(notebookDrawerViewport && !notebookOpen) || Boolean(pendingDataset) || settingsOpen" :aria-label="notebookCopy.heading" :class="{'notebook-open':notebookOpen}">
    <h2 class="sr-only">{{ notebookCopy.heading }}</h2>
    <div ref="rightTabs" class="left-pane-tabs right-pane-tabs" role="tablist" :aria-label="demoCopy(locale).tabs" @keydown="onRightTabKeydown">
      <button id="right-tab-records" type="button" role="tab" aria-controls="right-panel-records" :aria-selected="demosShown ? 'false' : 'true'" :tabindex="demosShown ? -1 : 0" @click="demosShown = false">{{ notebookCopy.heading }}</button>
      <button id="right-tab-demos" type="button" role="tab" aria-controls="right-panel-demos" :aria-selected="demosShown ? 'true' : 'false'" :tabindex="demosShown ? 0 : -1" @click="demosShown = true">{{ demoCopy(locale).tab }}</button>
    </div>
    <div v-if="demosShown" id="right-panel-demos" class="right-pane-panel" role="tabpanel" aria-labelledby="right-tab-demos"><DemoPane :locale="locale" :narrow="mobileViewport" /></div>
    <div v-show="!demosShown" id="right-panel-records" class="right-pane-panel" role="tabpanel" aria-labelledby="right-tab-records">
    <WorkMenu :locale="locale" :dirty="workDirty" :saved-at="workSavedAt" :autosave="workAutosave" :saving="workSaving"
      @resume="workSession.openResume()" @save="workSession.saveToBrowser()" @export="exportProjectFile" @import-project="openProjectFile" @update:autosave="workSession.setAutosave($event)" />
    <div class="notebook-order-controls">
      <button type="button" class="notebook-report-button" @click="reportBuilderOpen=true">{{ reportButtonLabel }}</button>
       <InfoTip :label="interfaceTip('reportBuilder').label" :text="interfaceTip('reportBuilder').text" />
    </div>
    <div class="notebook-count">{{ analysisHistory.length }} {{ notebookCopy.count }}</div>
    <div v-if="!analysisHistory.length" class="notebook-empty">{{ notebookCopy.empty }}</div>
    <SortableList v-else :items="analysisHistory" :item-key="(record) => record.id" :item-label="(record) => record.title || record.label"
      :label="notebookCopy.heading" :locale="locale" custom-handle list-class="notebook-block-list" @move="moveNotebookBlockTo">
      <template #default="{ item: record, handleProps }">
      <div class="notebook-block" :class="{active:analysisResult?.id===record.id}">
        <button type="button" class="notebook-drag-handle" :title="notebookCopy.drag" v-bind="handleProps"><AppIcon name="drag" /></button>
        <button class="notebook-block-open" @click="openHistory(record)">
          <strong>{{ record.title || record.label }}</strong>
          <small v-if="cardColumns(record, dataset).length" class="notebook-columns">{{ cardColumnsText(cardColumns(record, dataset)) }}</small>
          <small>{{ (record.title || record.label) === t(record.section) ? '' : t(record.section) + ' · ' }}{{ formatDate(record.createdAt) }}</small>
          <small class="notebook-badge" :class="cardBadge(record).className" :title="cardBadge(record).title || undefined"><AppIcon :name="cardBadge(record).icon" /> {{ cardBadge(record).text }}</small>
          <small v-if="cardBadge(record).changed" class="notebook-changed">{{ cardCopy.badgeChanged }}</small>
        </button>
        <div class="notebook-block-actions">
          <button v-if="!record.comparisonOf" type="button" :aria-label="record.fixed ? notebookCopy.unfix : notebookCopy.fix" :title="record.fixed ? notebookCopy.unfix : notebookCopy.fix" :disabled="record.status==='running' || !record.result" @click="toggleNotebookFixed(record)"><AppIcon :name="record.fixed ? 'unfix' : 'fix'" /></button>
          <button type="button" :aria-label="notebookCopy.duplicate" :title="notebookCopy.duplicate" @click="duplicateNotebookBlock(record)"><AppIcon name="duplicate" /></button>
          <button type="button" :aria-label="notebookCopy.remove" :title="notebookCopy.remove" @click="deleteNotebookBlock(record)"><AppIcon name="close" /></button>
        </div>
      </div>
      </template>
    </SortableList>
    </div>
    <component :is="AccountArea" v-if="AccountArea" :locale="locale" :settings-open="settingsOpen" @close-settings="closeSettings(true)" />
  </aside>
  <div v-if="pendingDataset" class="modal-scrim" role="presentation" @click.self="cancelImport">
    <section ref="importDialogRef" class="import-dialog" role="dialog" aria-modal="true" aria-labelledby="import-preview-title" aria-describedby="import-preview-description" @keydown="handleImportDialogKeydown">
      <div class="results-heading"><div><span class="eyebrow">{{ t('importData') }}</span><h2 id="import-preview-title">{{ t('importPreview') }}</h2></div><button class="icon-close" :aria-label="t('cancel')" @click="cancelImport"><AppIcon name="close" /></button></div>
      <p id="import-preview-description" class="preview-summary">{{ pendingDataset.name }} · {{ pendingDataset.rows.length }} {{ t('rows') }} · {{ pendingDataset.variables.length }} {{ t('variables') }}</p>
      <label v-if="pendingDataset.importMetadata?.availableSheets?.length > 1" class="import-sheet-select">{{ t('excelSheet') }} <select :value="pendingDataset.importMetadata.sheet" :disabled="importSettingsBusy" @change="changeImportSheet($event.target.value)"><option v-for="sheet in pendingDataset.importMetadata.availableSheets" :key="sheet" :value="sheet">{{ sheet }}</option></select></label>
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
          <details class="import-advanced" :open="readerAdvancedOpen" @toggle="readerAdvancedOpen = $event.target.open">
          <summary>{{ reshapeText(locale)('readerAdvanced') }}</summary>
          <label for="import-options-json">{{ t('importOptionsJson') }}</label>
          <textarea id="import-options-json" v-model="importOptionsJson" rows="5" spellcheck="false" :aria-invalid="Boolean(importSettingsError)"></textarea>
          <small>{{ t('importOptionsHint') }}</small>
          </details>
          <p v-if="importSettingsError" class="import-settings-error" role="alert">{{ importSettingsError }}</p>
          <button class="button button-secondary" :disabled="importSettingsBusy || (!importOptionsDirty && !importSettingsError)" @click="applyImportSettings">{{ importSettingsBusy ? t('loading') : t('applyImportSettings') }}</button>
        </div>
      </details>
      <p v-if="pendingDataset.importMetadata" class="preview-summary">{{ pendingDataset.importMetadata.sourceFormat }}<span v-if="pendingDataset.importMetadata.encoding"> · {{ pendingDataset.importMetadata.encoding }}</span><span v-if="pendingDataset.importMetadata.sheet"> · {{ pendingDataset.importMetadata.sheet }}</span><span v-if="pendingDataset.importMetadata.rowNames?.length"> · {{ t('sourceRowNames') }}: {{ pendingDataset.importMetadata.rowNames.length }}</span></p>
      <div v-if="pendingDataset.importMetadata?.chooseEncoding" class="import-encoding">
        <p id="import-encoding-note">{{ reshapeText(locale)('encodingNote') }}</p>
        <label class="import-sheet-select">{{ reshapeText(locale)('encoding') }} <select data-import="encoding" aria-describedby="import-encoding-note" :value="pendingDataset.importMetadata.encoding" :disabled="importSettingsBusy" @change="changeImportEncoding($event.target.value)"><option v-for="choice in encodingChoices(pendingDataset.importMetadata.encoding, locale)" :key="choice.value" :value="choice.value">{{ choice.label }}</option></select></label>
      </div>
      <ul v-if="importNotes(pendingDataset.importMetadata, locale).length" class="import-warnings"><li v-for="note in importNotes(pendingDataset.importMetadata, locale)" :key="note">{{ note }}</li></ul>
      <template v-if="naTextNote(pendingDataset.importMetadata, locale)">
        <ul class="import-warnings" role="status"><li>{{ naTextNote(pendingDataset.importMetadata, locale) }}</li></ul>
        <label class="import-sheet-select"><input type="checkbox" data-import="na-text" :checked="pendingDataset.importMetadata.naText.kept" :disabled="importSettingsBusy" @change="changeImportNaText($event.target.checked)"> {{ reshapeText(locale)('naOption') }}</label>
      </template>
      <ul v-if="pendingDataset.importMetadata?.warnings?.length" class="import-warnings"><li v-for="(warning,index) in pendingDataset.importMetadata.warnings" :key="index">{{ importText(warning, locale) }}</li></ul>
      <div v-for="column in importMixed.slice(0, 10)" :key="column.id" class="import-mixed">
        <p :id="'import-mixed-' + column.id">{{ reshapeText(locale)('mixedColumn', { name: column.name, n: column.count.toLocaleString(locale), examples: column.examples.slice(0, 3).join(', ') + (column.examples.length > 3 ? ', …' : '') }) }}</p>
        <label class="import-sheet-select"><input type="checkbox" data-import="as-numbers" :aria-describedby="'import-mixed-' + column.id" :checked="numberColumns.includes(column.id)" :disabled="importSettingsBusy" @change="readAsNumbers(column.id, $event.target.checked)"> {{ reshapeText(locale)('readAsNumbers') }}</label>
      </div>
      <p v-if="importMixed.length > 10" class="preview-summary">{{ reshapeText(locale)('mixedMore', { n: (importMixed.length - 10).toLocaleString(locale) }) }}</p>
      <div class="preview-table-wrap"><table class="preview-table"><thead><tr><th v-for="v in pendingDataset.variables.slice(0,8)" :key="v.id" :title="v.label || v.name"><span>{{ v.label || v.name }}</span><small v-if="v.label && v.label !== v.name">{{ v.name }}</small><small>{{ t(v.type === 'number' ? 'numeric' : v.type) }} · {{ t(v.role) }}</small></th></tr></thead><tbody><tr v-for="(row,index) in pendingDataset.rows.slice(0,6)" :key="row.__rowId || index"><td v-for="v in pendingDataset.variables.slice(0,8)" :key="v.id">{{ row[v.name] === null ? '—' : row[v.name] }}</td></tr></tbody></table></div>
      <p class="preview-summary">{{ t('privacy') }}</p>
      <p v-if="importTooWide" id="import-too-wide" class="import-settings-error" role="alert">{{ reshapeText(locale)('tooManyColumns', { n: pendingDataset.variables.length.toLocaleString(locale), max: MAX_COLUMNS.toLocaleString(locale) }) }}</p>
      <div class="dialog-actions"><button class="button button-secondary" @click="cancelImport">{{ t('cancel') }}</button><button class="button button-primary" :aria-describedby="importTooWide ? 'import-too-wide' : undefined" :disabled="importTooWide || importOptionsDirty || importSettingsBusy || Boolean(importSettingsError)" @click="confirmImport">{{ t('confirm') }}</button></div>
    </section>
  </div>
  <div v-if="settingsOpen" class="modal-scrim settings-scrim" @click.self="closeSettings(true)">
    <section ref="settingsDialogRef" class="settings-dialog" role="dialog" aria-modal="true" aria-labelledby="settings-dialog-title" aria-describedby="settings-dialog-description">
      <div class="settings-dialog-heading"><div><span class="eyebrow">rStats Studio</span><h2 id="settings-dialog-title">{{ t('settings') }}</h2></div><button type="button" class="icon-close" :aria-label="t('closeSettings')" @click="closeSettings(true)"><AppIcon name="close" /></button></div>
      <p id="settings-dialog-description" class="settings-dialog-description">{{ t('settingsDescription') }}</p>
      <div class="settings-section"><h3>{{ t('displaySettings') }}</h3><label class="settings-language" for="settings-locale">{{ t('language') }}<select id="settings-locale" :value="locale" @change="setLocale($event.target.value)"><option v-for="item in supportedLocales" :key="item.code" :value="item.code">{{ item.label }}</option></select></label><p class="settings-hint">{{ t('settingsLanguageHint') }}</p><template v-if="theme.selectionEnabled"><label class="settings-language settings-theme" for="settings-theme">{{ themeCopy.label }}<select id="settings-theme" v-model="theme.preference.value"><option v-for="item in ['system', ...theme.themes]" :key="item" :value="item">{{ themeCopy[item] }}</option></select></label><InfoTip :label="interfaceTip('theme').label" :text="interfaceTip('theme').text" /><p class="settings-hint">{{ themeCopy.hint }}</p></template>
        <label class="settings-language settings-theme" for="settings-points">{{ pointCopy.label }}<select id="settings-points" v-model="pointDrawing" aria-describedby="settings-points-hint"><option v-for="item in POINT_DRAWINGS" :key="item" :value="item">{{ pointCopy[item] }}</option></select></label><p id="settings-points-hint" class="settings-hint">{{ pointCopy.hint }}</p>
        <label class="settings-check"><input v-model="showColumnTips" type="checkbox" aria-describedby="settings-column-tips-hint"> {{ columnTip(locale)('setting.label') }}</label><p id="settings-column-tips-hint" class="settings-hint">{{ columnTip(locale)('setting.hint') }}</p></div>
      <section class="settings-section settings-about"><h3>{{ aboutCopy.title }}</h3>
        <p class="settings-about-check">{{ aboutCopy.check }}</p>
        <dl class="settings-about-versions"><dt>{{ aboutCopy.studio }}</dt><dd>{{ STUDIO_VERSION }}</dd><dt>{{ aboutCopy.engine }}</dt><dd>{{ RSTATS_ENGINE_NAME }} {{ RSTATS_ENGINE_VERSION }}</dd></dl>
        <ul class="settings-about-links">
          <li><a :href="RSTATS_DEMO_URL" target="_blank" rel="noopener">{{ aboutCopy.demo }} <AppIcon name="external" /><span class="sr-only"> ({{ uiCopy.newTab }})</span></a></li>
          <li><a href="https://github.com/numero-uno-jpn/rStats-Studio" target="_blank" rel="noopener">{{ aboutCopy.source }} <AppIcon name="external" /><span class="sr-only"> ({{ uiCopy.newTab }})</span></a> · {{ aboutLicense }}</li>
          <li>{{ aboutCompanies }} (<a href="mailto:emuyn.llc@emuyn.net">emuyn.llc@emuyn.net</a>)</li>
          <li v-for="item in aboutPages" :key="item.page"><a :href="item.href" target="_blank" rel="noopener">{{ item.name }} <AppIcon name="external" /><span class="sr-only"> ({{ uiCopy.newTab }})</span></a></li>
          <li><a :href="THIRD_PARTY_LICENSES_URL" target="_blank" rel="noopener">{{ aboutCopy.thirdParty }} <AppIcon name="external" /><span class="sr-only"> ({{ uiCopy.newTab }})</span></a></li>
          <li><a href="https://fontawesome.com/license/free" target="_blank" rel="noopener">{{ aboutCopy.icons }} <AppIcon name="external" /><span class="sr-only"> ({{ uiCopy.newTab }})</span></a></li>
        </ul>
      </section>
      <div v-if="AccountArea" id="settings-account"></div>
      <div class="dialog-actions"><button type="button" class="button button-primary" @click="closeSettings(true)">{{ t('closeSettings') }}</button></div>
    </section>
  </div>
<AppToastHost :locale="locale" />
<ColumnMappingDialog :open="Boolean(mappingRecord)" :record="mappingRecord" :dataset="dataset" :locale="locale" :type-label="(variable) => t(variable.type)" @apply="applyColumnMapping" @close="mappingRecord = null" />
<ResumeDialog :open="resumeOpen" :works="savedWorks" :current-id="workId" :locale="locale" @open-work="workSession.resumeWork($event)" @rename="(work, name) => workSession.renameSavedWork(work, name)" @delete="workSession.deleteSavedWork($event)" @close="resumeOpen = false" />
<TextExportDialog :open="textExportOpen" :dataset="dataset" :locale="locale" :project-item="(workMessages[locale] || workMessages.en).exportProject" @save="onTextExport" @close="textExportOpen = false" />
<PasteTableDialog :open="pasteDataOpen" mode="data" :locale="locale" @text="importPasted" @close="pasteDataOpen = false" />
  <SampleDataDialog :open="sampleDialogOpen" :busy="presetBusy" :locale="locale" @open="openSampleDataset" @close="sampleDialogOpen = false" />
<AppDialogHost :locale="locale" />
<TestWizard v-if="testWizardOpen" :dataset="testWizardData" :locale="locale" :initial="testWizardAnswers" @close="closeTestWizard" @open="applyTestWizard" />
<VariableInspectorDialog :open="inspectorOpen" :dataset="dataset" :variable-id="inspectorVariableId" :locale="locale" @close="closeVariableInspector()"
  @select="showInspectedColumn" @reveal="({ variableId, rowId }) => worksheetRef?.revealCell(variableId, rowId)"
  @rename="updateVariableName" :change-type="updateVariableType" @make-numbers="(id) => convertVariableValues(id, 'number')" @set-role="(role) => updateVariableRole(role, inspectorVariableId)"
  @update-definition="(patch) => updateVariableDefinition(patch, inspectorVariableId)" @set-excluded="(excluded) => setVariablesExcluded([inspectorVariableId], excluded)"
  @edit-transform="(editId) => openTransform({ editId })" @fix-transform="fixDerivedColumn"
  :result-state="inspectedResultState" @open-record="openSourceRecord" @update-result="updateFromResult" />
<CodeDialog :open="codeOpen" :record="analysisResult" :name="t(section)" :locale="locale" @close="codeOpen = false" />
<ResultColumnsDialog :open="resultColumnsOpen" :offer="resultColumnOffer" :dataset="dataset" :name-problem="nameProblem" :locale="locale" @add="addFromResult" @close="resultColumnsOpen = false" />
<DataTransformDialog :open="Boolean(transformRequest)" :request="transformRequest ?? undefined" :dataset="dataset" :locale="locale" @create="createColumns" @update="changeColumn" @close="transformRequest = null" />
<DataReshapeDialog :open="reshapeOpen" :dataset="dataset" :locale="locale" @apply="applyReshape" @close="reshapeOpen = false" />
<ReportBuilder :open="reportBuilderOpen" :reports="reportDrafts" :blocks="analysisHistory" :items="reportItems" :dataset="dataset" :locale="locale" @remove-item="removeReportItem" :capture-figures="captureReportFigures" @close="reportBuilderOpen=false" @save="saveReportDrafts" />
<ReportFigureCapture ref="reportFigureCapture" :panel-props="{ applyStationarityToArima, dataset, formatDate, formatNumber: formatResultNumber, formatPvalue: formatPValue, locale: resultLocale, notebookCopy, percentageWidth, t: rt, uiT: t }" />
</div>
</template>