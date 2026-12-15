<script setup>
import { computed, defineAsyncComponent, nextTick, onBeforeUnmount, onMounted, provide, ref, toRaw, watch } from 'vue';
import Worksheet from './components/Worksheet.vue';
import ColumnMiniDistribution from './components/ColumnMiniDistribution.vue';
import ColumnOverviewItem from './components/ColumnOverviewItem.vue';
import { analysisHelp } from './data/analysis-help.js';
import ReportBuilder from './components/ReportBuilder.vue';
const ApiWorkbench = defineAsyncComponent(() => import('./components/ApiWorkbench.vue'));
import ChartBuilder from './components/ChartBuilder.vue';
import MultivariateResults from './components/MultivariateResults.vue';
import ManovaResults from './components/ManovaResults.vue';
import LdaResults from './components/LdaResults.vue';
import CorrespondenceAnalysisResults from './components/CorrespondenceAnalysisResults.vue';
import MdsResults from './components/MdsResults.vue';
import LinearRegressionResults from './components/LinearRegressionResults.vue';
import OrdinalRegressionResults from './components/OrdinalRegressionResults.vue';
import AnalysisDiagnostics from './components/AnalysisDiagnostics.vue';
import SurvivalPlot from './components/SurvivalPlot.vue';
import SurvivalComparison from './components/SurvivalComparison.vue';
import CoxphForestPlot from './components/CoxphForestPlot.vue';
import CoxphZphDiagnostics from './components/CoxphZphDiagnostics.vue';
import GlmResults from './components/GlmResults.vue';
import BlandAltmanResults from './components/BlandAltmanResults.vue';
import QualityControlResults from './components/QualityControlResults.vue';
import MetaAnalysisResults from './components/MetaAnalysisResults.vue';
import LabbePlotResults from './components/LabbePlotResults.vue';
import EmmResults from './components/EmmResults.vue';
import NetworkMetaResults from './components/NetworkMetaResults.vue';
import MetaRegressionResults from './components/MetaRegressionResults.vue';
import MetaSubgroupResults from './components/MetaSubgroupResults.vue';
import PublicationBiasResults from './components/PublicationBiasResults.vue';
import MetaInfluenceResults from './components/MetaInfluenceResults.vue';
import MetaCumulativeResults from './components/MetaCumulativeResults.vue';
import ArimaResults from './components/ArimaResults.vue';
import EtsResults from './components/EtsResults.vue';
import TsCvResults from './components/TsCvResults.vue';
import ForecastComparisonResults from './components/ForecastComparisonResults.vue';
import SpectrumResults from './components/SpectrumResults.vue';
import DecompositionResults from './components/DecompositionResults.vue';
import StationarityResults from './components/StationarityResults.vue';
import { createSampleDataset, createMetaSampleDataset, createBinaryMetaSampleDataset, createMetaRegressionSampleDataset, createMetaSubgroupSampleDataset, createArimaSampleDataset, createArimaXregSampleDataset, createArimaXregFutureValues, createEtsSampleDataset, createSpectrumSampleDataset, createCrostonSampleDataset, createTslmSampleDataset, createNetworkMetaSampleDataset } from './data/sample.js';
import { createTranslator, supportedLocales } from './i18n/messages.js';
import { serializeCsv, serializeTsv } from './data/csv.js';
import { readDataFile } from './services/rstats-io.js';
import { validateDataset } from './data/validation.js';
import { toAnalysisData } from './services/analysisData.js';
import { buildFrequencyTable } from './services/frequencies.js';
import { RSTATS_ENGINE_NAME, RSTATS_ENGINE_VERSION, STUDIO_VERSION, loadRStats, runNormalitySuite, summarize } from './services/rstats.js';
import { formatPValue } from './services/statistical-format.js';
import { createAnalysisExport } from './services/analysis-export.js';
import { createAnalysisInputSnapshot } from './services/analysis-input-snapshot.js';
import { compareAnalysisResults } from './services/analysis-comparison.js';
import { createProjectSnapshot, parseProjectSnapshot } from './services/project-file.js';
import { analysisCatalogue, searchAnalysisCatalogue } from './data/analysis-catalogue.js';
import { createNotebookFailurePatch, duplicateNotebookBlock as duplicateBlock, isNotebookBackgroundExecutionCurrent, isNotebookExecutionCurrent, moveNotebookBlock as moveBlock, normalizeNotebookBlocksOnLoad, removeNotebookBlock, replaceNotebookBlock, restoreAnalysisOptions, snapshotAnalysisOptions, updateNotebookBlock } from './services/notebook.js';
import { useAnalysisOptions } from './composables/useAnalysisOptions.js';
import { analysisRegistry, formatAnalysisResult } from './analyses/registry.js';
import { analysisForms } from './analyses/forms.js';
import { createAnalysisDependencies, diffVariableMetadata, diffWorksheetRows, markAffectedNotebookBlocksStale, mergeRecalculationQueue } from './services/analysis-dependencies.js';
import { recordDatasetChange, redoDatasetChange, undoDatasetChange } from './services/dataset-history.js';
import { appendDatasetAuditEntry, createDatasetAuditEntry, filterDatasetAuditEntries } from './services/dataset-audit.js';

const dataset = ref(createSampleDataset());
const includeSourceRowNames = ref(false);
const exportRowNamesLabel = computed(() => ({ en:'Include source row names', ja:'元の行名を含める', zh:'包含源行名', ko:'원본 행 이름 포함', es:'Incluir nombres de fila originales', de:'Ursprüngliche Zeilennamen einschließen', fr:'Inclure les noms de lignes d’origine', 'pt-BR':'Incluir nomes originais das linhas' }[locale.value] || 'Include source row names'));
const skipToMainLabel = computed(() => ({ en:'Skip to main content', ja:'メインコンテンツへスキップ', zh:'跳至主要内容', ko:'주요 콘텐츠로 건너뛰기', es:'Saltar al contenido principal', de:'Zum Hauptinhalt springen', fr:'Aller au contenu principal', 'pt-BR':'Pular para o conteúdo principal' }[locale.value] || 'Skip to main content'));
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
const locale = ref(readLocale());
const section = ref('data');
const selectedVariableId = ref('score');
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
const analysisResult = ref(null);
const analysisHistory = ref([]);
const reportDrafts = ref([]);
const reportBuilderOpen = ref(false);
const paneSizes = ref({ left: 360, right: 310 });
const dataPaneExpanded = ref(false);
const dataPaneToggleLabel = computed(() => ({ en: dataPaneExpanded.value ? 'Restore three panes' : 'Expand data area', ja: dataPaneExpanded.value ? '3ペイン表示に戻す' : 'データ領域を拡大', zh: dataPaneExpanded.value ? '恢复三栏视图' : '展开数据区域', ko: dataPaneExpanded.value ? '3개 패널로 복원' : '데이터 영역 확대', es: dataPaneExpanded.value ? 'Restaurar tres paneles' : 'Ampliar área de datos', de: dataPaneExpanded.value ? 'Drei Bereiche wiederherstellen' : 'Datenbereich erweitern', fr: dataPaneExpanded.value ? 'Rétablir les trois volets' : 'Agrandir la zone de données', 'pt-BR': dataPaneExpanded.value ? 'Restaurar três painéis' : 'Expandir área de dados' }[locale.value] || 'Expand data area'));
const leftPaneCollapsed = ref(false);
const rightPaneCollapsed = ref(false);
const notebookOrderUndo = ref([]);
const notebookOrderRedo = ref([]);
const draggedNotebookBlockId = ref(null);
const dragOverNotebookBlockId = ref(null);
const analysisError = ref('');
const analysisStatus = ref('idle');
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
const pendingDataset = ref(null);
const pendingImportFile = ref(null);
const importOptionsJson = ref('{}');
const appliedImportOptionsJson = ref('{}');
const importSettingsError = ref('');
const importSettingsBusy = ref(false);
const importOptionsDirty = computed(() => importOptionsJson.value.trim() !== appliedImportOptionsJson.value.trim());
const importReaderLabels = computed(() => ({
en:{common:"Common reader options",delimiter:"Delimiter",automatic:"Automatic",comma:"Comma",semicolon:"Semicolon",tab:"Tab",encoding:"Text encoding",rowNames:"Row-name column (0 = none)",dates:"Date handling",iso:"ISO text",number:"Numeric dates",userNa:"Retain user-missing codes"},
ja:{common:"基本的な読み込み設定",delimiter:"区切り文字",automatic:"自動",comma:"カンマ",semicolon:"セミコロン",tab:"タブ",encoding:"文字コード",rowNames:"行名の列（0は無効）",dates:"日付の扱い",iso:"ISO形式の文字列",number:"数値日付",userNa:"ユーザー欠損コードを保持"},
zh:{common:"常用读取选项",delimiter:"分隔符",automatic:"自动",comma:"逗号",semicolon:"分号",tab:"制表符",encoding:"文本编码",rowNames:"行名列（0表示无）",dates:"日期处理",iso:"ISO文本",number:"数值日期",userNa:"保留用户缺失代码"},
ko:{common:"일반 읽기 옵션",delimiter:"구분자",automatic:"자동",comma:"쉼표",semicolon:"세미콜론",tab:"탭",encoding:"텍스트 인코딩",rowNames:"행 이름 열 (0은 없음)",dates:"날짜 처리",iso:"ISO 텍스트",number:"숫자 날짜",userNa:"사용자 결측 코드 유지"},
es:{common:"Opciones habituales de lectura",delimiter:"Delimitador",automatic:"Automático",comma:"Coma",semicolon:"Punto y coma",tab:"Tabulación",encoding:"Codificación de texto",rowNames:"Columna de nombres de fila (0 = ninguna)",dates:"Tratamiento de fechas",iso:"Texto ISO",number:"Fechas numéricas",userNa:"Conservar códigos de valores ausentes definidos por el usuario"},
de:{common:"Häufige Leseoptionen",delimiter:"Trennzeichen",automatic:"Automatisch",comma:"Komma",semicolon:"Semikolon",tab:"Tabulator",encoding:"Textkodierung",rowNames:"Spalte für Zeilennamen (0 = keine)",dates:"Datumsbehandlung",iso:"ISO-Text",number:"Numerische Datumswerte",userNa:"Benutzerdefinierte Fehlwertcodes beibehalten"},
fr:{common:"Options de lecture courantes",delimiter:"Délimiteur",automatic:"Automatique",comma:"Virgule",semicolon:"Point-virgule",tab:"Tabulation",encoding:"Encodage du texte",rowNames:"Colonne des noms de lignes (0 = aucune)",dates:"Traitement des dates",iso:"Texte ISO",number:"Dates numériques",userNa:"Conserver les codes de valeurs manquantes utilisateur"},
"pt-BR":{common:"Opções comuns de leitura",delimiter:"Delimitador",automatic:"Automático",comma:"Vírgula",semicolon:"Ponto e vírgula",tab:"Tabulação",encoding:"Codificação de texto",rowNames:"Coluna de nomes das linhas (0 = nenhuma)",dates:"Tratamento de datas",iso:"Texto ISO",number:"Datas numéricas",userNa:"Manter códigos de valores ausentes definidos pelo usuário"}
})[locale.value] || {});
const parsedImportOptions = computed(() => { try { return JSON.parse(importOptionsJson.value || "{}"); } catch { return {}; } });
const importFileExtension = computed(() => (pendingImportFile.value?.name?.split(".").pop() || "").toLowerCase());
const importDelimiter = computed(() => parsedImportOptions.value.delimited?.sep ?? "");
const importEncoding = computed(() => parsedImportOptions.value.delimited?.encoding ?? "");
const importRowNames = computed(() => parsedImportOptions.value.delimited?.rowNames ?? 0);
const importDateMode = computed(() => (importFileExtension.value === "xlsx" ? parsedImportOptions.value.xlsx?.dates : parsedImportOptions.value.statistical?.dates) ?? "iso");
const importUserNa = computed(() => parsedImportOptions.value.statistical?.userNa === true);

const selectedSummary = ref(null);
const selectedNormality = ref(null);
const selectedFrequencySummary = ref(null);
const selectedRowRange = ref(null);
const summaryStatus = ref('idle');
let summaryRequest = 0;
let analysisExecutionSequence = 0;
let backgroundExecutionSequence = 0;
let pendingNotebookRecalculationIds = [];
let backgroundQueueRunning = false;
let activeBackgroundRecordId = null;
const tx = computed(() => createTranslator(locale.value));
const t = (key) => tx.value(key);
const analysisMethodHelp = computed(() => analysisHelp[locale.value]?.[section.value]
  ? { label: analysisHelp[locale.value].label, description: analysisHelp[locale.value][section.value] }
  : analysisHelp.en[section.value] ? { label: analysisHelp.en.label, description: analysisHelp.en[section.value] } : null);
const reportButtonLabel = computed(() => ({
  en:'Create report', ja:'レポート作成', zh:'创建报告', ko:'보고서 만들기',
  es:'Crear informe', de:'Bericht erstellen', fr:'Créer un rapport', 'pt-BR':'Criar relatório',
}[locale.value] || 'Create report'));
const workspaceGridStyle = computed(() => ({
  '--left-pane-width': paneSizes.value.left + 'px',
  '--right-pane-width': paneSizes.value.right + 'px',
}));
const paneResizeLabels = computed(() => ({
  en:{left:'Resize worksheet pane',right:'Resize Notebook or inspector pane'},
  ja:{left:'ワークシート幅を変更',right:'Notebook／Inspector幅を変更'},
  zh:{left:'调整工作表窗格宽度',right:'调整Notebook或检查器宽度'},
  ko:{left:'워크시트 패널 너비 조절',right:'Notebook 또는 검사기 너비 조절'},
  es:{left:'Cambiar el ancho de la hoja',right:'Cambiar el ancho del Notebook o inspector'},
  de:{left:'Breite des Arbeitsblatts ändern',right:'Breite von Notebook oder Inspektor ändern'},
  fr:{left:'Redimensionner le volet feuille',right:'Redimensionner le Notebook ou l’inspecteur'},
  'pt-BR':{left:'Redimensionar painel da planilha',right:'Redimensionar Notebook ou inspetor'},
}[locale.value] || {left:'Resize worksheet pane',right:'Resize Notebook or inspector pane'}));
const paneToggleLabels = computed(() => ({
  en:{leftHide:'Hide worksheet pane',leftShow:'Show worksheet pane',rightHide:'Hide right pane',rightShow:'Show right pane'},
  ja:{leftHide:'ワークシートを折りたたむ',leftShow:'ワークシートを表示',rightHide:'右ペインを折りたたむ',rightShow:'右ペインを表示'},
  zh:{leftHide:'折叠工作表窗格',leftShow:'显示工作表窗格',rightHide:'折叠右侧窗格',rightShow:'显示右侧窗格'},
  ko:{leftHide:'워크시트 패널 접기',leftShow:'워크시트 패널 표시',rightHide:'오른쪽 패널 접기',rightShow:'오른쪽 패널 표시'},
  es:{leftHide:'Ocultar hoja',leftShow:'Mostrar hoja',rightHide:'Ocultar panel derecho',rightShow:'Mostrar panel derecho'},
  de:{leftHide:'Arbeitsblatt ausblenden',leftShow:'Arbeitsblatt anzeigen',rightHide:'Rechten Bereich ausblenden',rightShow:'Rechten Bereich anzeigen'},
  fr:{leftHide:'Masquer la feuille',leftShow:'Afficher la feuille',rightHide:'Masquer le volet droit',rightShow:'Afficher le volet droit'},
  'pt-BR':{leftHide:'Ocultar planilha',leftShow:'Mostrar planilha',rightHide:'Ocultar painel direito',rightShow:'Mostrar painel direito'},
}[locale.value] || {leftHide:'Hide worksheet pane',leftShow:'Show worksheet pane',rightHide:'Hide right pane',rightShow:'Show right pane'}));
const notebookCopy = computed(() => ({
  en: { heading:'Research Notebook', undo:'Undo', redo:'Redo', history:'Change history', noHistory:'No changes recorded', changedRows:'Rows changed', changedColumns:'Columns changed', changedMetadata:'Metadata changed', datasetReplaced:'Dataset replaced', schemaChanged:'Schema changed', rowOrderChanged:'Row order changed', columnOrderChanged:'Column order changed', dataChanged:'Data changed', close:'Close', title:'Block title', comment:'Research notes', placeholder:'Record purpose, interpretation, limitations, or next steps…', duplicate:'Duplicate', remove:'Delete', up:'Move up', down:'Move down', drag:'Drag to reorder', empty:'Run an analysis to add the first Notebook block.', count:'blocks', confirm:'Delete this Notebook block?', copySuffix:'copy', rerun:'Rerun this block', stale:'Outdated', running:'Running', error:'Error', latest:'Up to date', fixed:'Fixed', fix:'Fix result', unfix:'Resume live updates', compare:'Compare with current engine', comparison:'Engine comparison', equivalent:'No differences detected', different:'Differences detected', differences:'Differences', path:'Result path', before:'Saved result', after:'Current engine', compareRequiresFixed:"Fix the result first to protect it from automatic recalculation.", absoluteDifference:'Absolute Δ', relativeDifference:'Relative Δ', compareUnavailable:'This result does not contain a usable saved input snapshot.', sourceEngine:'Source engine', currentEngine:'Current engine', sourceStudio:'Source Studio', currentStudio:'Current Studio', openSource:'Open source result', randomSeed:'Random seed', seedUsed:'Used for simulation', seedUnused:'Recorded; analytic intervals do not use simulation', changedDuringRun:'The dataset or analysis settings changed during execution. Run again.' },
  ja: { heading:'Research Notebook', undo:'元に戻す', redo:'やり直す', history:'変更履歴', noHistory:'変更履歴はありません', changedRows:'変更行', changedColumns:'変更列', changedMetadata:'変更メタデータ', datasetReplaced:'データセットを置換', schemaChanged:'スキーマ変更', rowOrderChanged:'行順変更', columnOrderChanged:'列順変更', dataChanged:'データ変更', close:'閉じる', title:'ブロックのタイトル', comment:'研究メモ・解釈', placeholder:'目的、結果の解釈、限界、次の手順などを記録します…', duplicate:'複製', remove:'削除', up:'上へ', down:'下へ', drag:'ドラッグして並べ替え', empty:'解析を実行すると、ここにNotebookブロックが追加されます。', count:'ブロック', confirm:'このNotebookブロックを削除しますか？', copySuffix:'コピー', rerun:'このブロックを再実行', stale:'要再計算', running:'再計算中', error:'エラー', latest:'最新', fixed:'固定', fix:'結果を固定', unfix:'ライブ更新に戻す', compare:'現行エンジンと比較', comparison:'エンジン比較', equivalent:'差は検出されませんでした', different:'差が検出されました', differences:'差分', path:'結果の項目', before:'保存済み結果', after:'現行エンジン', compareRequiresFixed:"自動再計算で元の結果が変わらないよう、先に結果を固定してください。", absoluteDifference:'絶対差', relativeDifference:'相対差', compareUnavailable:'この解析結果には、比較に使用できる保存済み入力データがありません。', sourceEngine:'元のエンジン', currentEngine:'現行エンジン', sourceStudio:'元のStudio', currentStudio:'現行Studio', openSource:'元の解析結果を開く', randomSeed:'乱数シード', seedUsed:'シミュレーションに使用', seedUnused:'記録済み（解析的区間では未使用）', changedDuringRun:'実行中にデータまたは解析設定が変更されました。もう一度実行してください。' },
  zh: { heading:'研究笔记本', undo:'撤销', redo:'重做', history:'更改历史', noHistory:'暂无更改记录', changedRows:'更改行', changedColumns:'更改列', changedMetadata:'更改元数据', datasetReplaced:'替换数据集', schemaChanged:'架构更改', rowOrderChanged:'行顺序更改', columnOrderChanged:'列顺序更改', dataChanged:'数据更改', close:'关闭', title:'区块标题', comment:'研究备注', placeholder:'记录研究目的、结果解释、局限性或后续步骤…', duplicate:'复制', remove:'删除', up:'上移', down:'下移', drag:'拖动以重新排序', empty:'运行分析后，结果将添加到研究笔记本。', count:'个区块', confirm:'删除此笔记本区块？', copySuffix:'副本', rerun:'重新运行此区块', stale:'需要重新计算', running:'运行中', error:'错误', latest:'最新', fixed:'已固定', fix:'固定结果', unfix:'恢复实时更新', compare:'与当前引擎比较', comparison:'引擎比较', equivalent:'未检测到差异', different:'检测到差异', differences:'差异', path:'结果路径', before:'已保存结果', after:'当前引擎', compareRequiresFixed:"请先固定结果，以防自动重新计算更改原始结果。", absoluteDifference:'绝对差', relativeDifference:'相对差', compareUnavailable:'此结果不包含可用于比较的已保存输入快照。', sourceEngine:'原始引擎', currentEngine:'当前引擎', sourceStudio:'原始Studio', currentStudio:'当前Studio', openSource:'打开原始结果', randomSeed:'随机种子', seedUsed:'用于模拟', seedUnused:'已记录；解析区间未使用模拟', changedDuringRun:'执行期间数据或分析设置发生变化。请重新运行。' },
  ko: { heading:'Research Notebook', undo:'실행 취소', redo:'다시 실행', history:'변경 기록', noHistory:'기록된 변경 사항이 없습니다', changedRows:'변경된 행', changedColumns:'변경된 열', changedMetadata:'변경된 메타데이터', datasetReplaced:'데이터셋 교체', schemaChanged:'스키마 변경', rowOrderChanged:'행 순서 변경', columnOrderChanged:'열 순서 변경', dataChanged:'데이터 변경', close:'닫기', title:'블록 제목', comment:'연구 메모', placeholder:'연구 목적, 결과 해석, 한계 또는 다음 단계를 기록하세요…', duplicate:'복제', remove:'삭제', up:'위로', down:'아래로', drag:'드래그하여 순서 변경', empty:'분석을 실행하면 Notebook 블록이 추가됩니다.', count:'개 블록', confirm:'이 Notebook 블록을 삭제할까요?', copySuffix:'복사본', rerun:'이 블록 다시 실행', stale:'재계산 필요', running:'실행 중', error:'오류', latest:'최신', fixed:'고정됨', fix:'결과 고정', unfix:'실시간 업데이트 재개', compare:'현재 엔진과 비교', comparison:'엔진 비교', equivalent:'차이가 없습니다', different:'차이가 감지되었습니다', differences:'차이', path:'결과 경로', before:'저장된 결과', after:'현재 엔진', compareRequiresFixed:"자동 재계산으로 원래 결과가 바뀌지 않도록 먼저 결과를 고정하세요.", absoluteDifference:'절대 차이', relativeDifference:'상대 차이', compareUnavailable:'이 결과에는 비교에 사용할 수 있는 저장된 입력 스냅샷이 없습니다.', sourceEngine:'원본 엔진', currentEngine:'현재 엔진', sourceStudio:'원본 Studio', currentStudio:'현재 Studio', openSource:'원본 결과 열기', randomSeed:'난수 시드', seedUsed:'시뮬레이션에 사용', seedUnused:'기록됨; 해석적 구간에서는 시뮬레이션을 사용하지 않음', changedDuringRun:'실행 중 데이터 또는 분석 설정이 변경되었습니다. 다시 실행하세요.' },
  es: { heading:'Cuaderno de investigación', undo:'Deshacer', redo:'Rehacer', history:'Historial de cambios', noHistory:'No hay cambios registrados', changedRows:'Filas modificadas', changedColumns:'Columnas modificadas', changedMetadata:'Metadatos modificados', datasetReplaced:'Conjunto de datos reemplazado', schemaChanged:'Esquema modificado', rowOrderChanged:'Orden de filas modificado', columnOrderChanged:'Orden de columnas modificado', dataChanged:'Datos modificados', close:'Cerrar', title:'Título del bloque', comment:'Notas de investigación', placeholder:'Registre el propósito, la interpretación, las limitaciones o los siguientes pasos…', duplicate:'Duplicar', remove:'Eliminar', up:'Subir', down:'Bajar', drag:'Arrastrar para reordenar', empty:'Ejecute un análisis para añadir el primer bloque.', count:'bloques', confirm:'¿Eliminar este bloque?', copySuffix:'copia', rerun:'Reejecutar este bloque', stale:'Desactualizado', running:'En ejecución', error:'Error', latest:'Actualizado', fixed:'Fijado', fix:'Fijar resultado', unfix:'Reanudar actualizaciones', compare:'Comparar con el motor actual', comparison:'Comparación del motor', equivalent:'No se detectaron diferencias', different:'Se detectaron diferencias', differences:'Diferencias', path:'Ruta del resultado', before:'Resultado guardado', after:'Motor actual', compareRequiresFixed:"Fije primero el resultado para protegerlo de los recálculos automáticos.", absoluteDifference:'Diferencia absoluta', relativeDifference:'Diferencia relativa', compareUnavailable:'Este resultado no contiene una instantánea de entrada guardada utilizable.', sourceEngine:'Motor de origen', currentEngine:'Motor actual', sourceStudio:'Studio de origen', currentStudio:'Studio actual', openSource:'Abrir resultado de origen', randomSeed:'Semilla aleatoria', seedUsed:'Usada para la simulación', seedUnused:'Registrada; los intervalos analíticos no usan simulación', changedDuringRun:'Los datos o la configuración cambiaron durante la ejecución. Vuelva a ejecutar.' },
  de: { heading:'Research-Notizbuch', undo:'Rückgängig', redo:'Wiederholen', history:'Änderungsverlauf', noHistory:'Keine Änderungen gespeichert', changedRows:'Geänderte Zeilen', changedColumns:'Geänderte Spalten', changedMetadata:'Geänderte Metadaten', datasetReplaced:'Datensatz ersetzt', schemaChanged:'Schema geändert', rowOrderChanged:'Zeilenreihenfolge geändert', columnOrderChanged:'Spaltenreihenfolge geändert', dataChanged:'Daten geändert', close:'Schließen', title:'Blocktitel', comment:'Forschungsnotizen', placeholder:'Zweck, Interpretation, Einschränkungen oder nächste Schritte festhalten…', duplicate:'Duplizieren', remove:'Löschen', up:'Nach oben', down:'Nach unten', drag:'Zum Neuordnen ziehen', empty:'Führen Sie eine Analyse aus, um den ersten Block hinzuzufügen.', count:'Blöcke', confirm:'Diesen Notizbuchblock löschen?', copySuffix:'Kopie', rerun:'Diesen Block erneut ausführen', stale:'Veraltet', running:'Wird ausgeführt', error:'Fehler', latest:'Aktuell', fixed:'Fixiert', fix:'Ergebnis fixieren', unfix:'Live-Aktualisierung fortsetzen', compare:'Mit aktueller Engine vergleichen', comparison:'Engine-Vergleich', equivalent:'Keine Unterschiede erkannt', different:'Unterschiede erkannt', differences:'Unterschiede', path:'Ergebnispfad', before:'Gespeichertes Ergebnis', after:'Aktuelle Engine', compareRequiresFixed:"Fixieren Sie zuerst das Ergebnis, damit es nicht automatisch neu berechnet wird.", absoluteDifference:'Absolute Differenz', relativeDifference:'Relative Differenz', compareUnavailable:'Dieses Ergebnis enthält keinen verwendbaren gespeicherten Eingabe-Snapshot.', sourceEngine:'Ursprüngliche Engine', currentEngine:'Aktuelle Engine', sourceStudio:'Ursprüngliches Studio', currentStudio:'Aktuelles Studio', openSource:'Ursprüngliches Ergebnis öffnen', randomSeed:'Zufalls-Seed', seedUsed:'Für Simulation verwendet', seedUnused:'Gespeichert; analytische Intervalle benötigen keine Simulation', changedDuringRun:'Daten oder Einstellungen wurden während der Ausführung geändert. Bitte erneut ausführen.' },
  fr: { heading:'Carnet de recherche', undo:'Annuler', redo:'Rétablir', history:'Historique des modifications', noHistory:'Aucune modification enregistrée', changedRows:'Lignes modifiées', changedColumns:'Colonnes modifiées', changedMetadata:'Métadonnées modifiées', datasetReplaced:'Jeu de données remplacé', schemaChanged:'Schéma modifié', rowOrderChanged:'Ordre des lignes modifié', columnOrderChanged:'Ordre des colonnes modifié', dataChanged:'Données modifiées', close:'Fermer', title:'Titre du bloc', comment:'Notes de recherche', placeholder:'Consignez l’objectif, l’interprétation, les limites ou les prochaines étapes…', duplicate:'Dupliquer', remove:'Supprimer', up:'Monter', down:'Descendre', drag:'Faire glisser pour réorganiser', empty:'Exécutez une analyse pour ajouter le premier bloc.', count:'blocs', confirm:'Supprimer ce bloc du carnet ?', copySuffix:'copie', rerun:'Relancer ce bloc', stale:'Obsolète', running:'En cours', error:'Erreur', latest:'À jour', fixed:'Figé', fix:'Figer le résultat', unfix:'Reprendre les mises à jour', compare:'Comparer avec le moteur actuel', comparison:'Comparaison du moteur', equivalent:'Aucune différence détectée', different:'Des différences ont été détectées', differences:'Différences', path:'Chemin du résultat', before:'Résultat enregistré', after:'Moteur actuel', compareRequiresFixed:"Figez d’abord le résultat pour le protéger des recalculs automatiques.", absoluteDifference:'Différence absolue', relativeDifference:'Différence relative', compareUnavailable:'Ce résultat ne contient aucun instantané d’entrée enregistré utilisable.', sourceEngine:'Moteur d’origine', currentEngine:'Moteur actuel', sourceStudio:'Studio d’origine', currentStudio:'Studio actuel', openSource:'Ouvrir le résultat d’origine', randomSeed:'Graine aléatoire', seedUsed:'Utilisée pour la simulation', seedUnused:'Enregistrée ; les intervalles analytiques ne nécessitent pas de simulation', changedDuringRun:'Les données ou les paramètres ont changé pendant l’exécution. Relancez l’analyse.' },
  'pt-BR': { heading:'Caderno de pesquisa', undo:'Desfazer', redo:'Refazer', history:'Histórico de alterações', noHistory:'Nenhuma alteração registrada', changedRows:'Linhas alteradas', changedColumns:'Colunas alteradas', changedMetadata:'Metadados alterados', datasetReplaced:'Conjunto de dados substituído', schemaChanged:'Esquema alterado', rowOrderChanged:'Ordem das linhas alterada', columnOrderChanged:'Ordem das colunas alterada', dataChanged:'Dados alterados', close:'Fechar', title:'Título do bloco', comment:'Notas de pesquisa', placeholder:'Registre objetivo, interpretação, limitações ou próximas etapas…', duplicate:'Duplicar', remove:'Excluir', up:'Mover para cima', down:'Mover para baixo', drag:'Arraste para reordenar', empty:'Execute uma análise para adicionar o primeiro bloco.', count:'blocos', confirm:'Excluir este bloco do caderno?', copySuffix:'cópia', rerun:'Executar este bloco novamente', stale:'Desatualizado', running:'Em execução', error:'Erro', latest:'Atualizado', fixed:'Fixado', fix:'Fixar resultado', unfix:'Retomar atualizações', compare:'Comparar com o mecanismo atual', comparison:'Comparação do mecanismo', equivalent:'Nenhuma diferença detectada', different:'Diferenças detectadas', differences:'Diferenças', path:'Caminho do resultado', before:'Resultado salvo', after:'Mecanismo atual', compareRequiresFixed:"Fixe primeiro o resultado para protegê-lo de recálculos automáticos.", absoluteDifference:'Diferença absoluta', relativeDifference:'Diferença relativa', compareUnavailable:'Este resultado não contém um instantâneo de entrada salvo utilizável.', sourceEngine:'Mecanismo de origem', currentEngine:'Mecanismo atual', sourceStudio:'Studio de origem', currentStudio:'Studio atual', openSource:'Abrir resultado de origem', randomSeed:'Semente aleatória', seedUsed:'Usada na simulação', seedUnused:'Registrada; intervalos analíticos não usam simulação', changedDuringRun:'Os dados ou as configurações mudaram durante a execução. Execute novamente.' },
})[locale.value] || {});
watch(analysisHistory, (records) => {
  try { localStorage.setItem('rStatsStudioNotebook', JSON.stringify(records)); } catch { /* Project export remains available when browser storage is full. */ }
}, { deep: true });
const selectedVariable = computed(() => dataset.value.variables.find((v) => v.id === selectedVariableId.value));
const selectedVariableValues = computed(() => {
  if (!selectedVariable.value) return [];
  const rows = selectedRowRange.value ? dataset.value.rows.slice(selectedRowRange.value.startRow, selectedRowRange.value.endRow + 1) : dataset.value.rows;
  return rows.map((row) => row[selectedVariable.value.name]);
});
const numericVariables = computed(() => dataset.value.variables.filter((v) => ['number', 'integer'].includes(v.type) && v.role === 'continuous'));
const cumincStatusLevels = computed(() => {
  const status = dataset.value.variables.find((variable) => variable.id === cumincStatusVariable.value);
  if (!status) return [];
  return [...new Set(dataset.value.rows.map((row) => row[status.name]).filter((value) => value !== null && value !== undefined && value !== '' && !(typeof value === 'number' && Number.isNaN(value))).map((value) => String(value)))];
});
watch(cumincStatusLevels, (levels) => {
  if (!levels.includes(String(cumincCencode.value))) cumincCencode.value = levels.includes('0') ? '0' : (levels[0] || '');
}, { immediate: true });
const numericColumnVariables = computed(() => dataset.value.variables.filter((v) => ['number', 'integer'].includes(v.type)));
const categoricalVariables = computed(() => dataset.value.variables.filter((v) => v.role !== 'id' && (['nominal', 'ordinal'].includes(v.role) || ['factor', 'text'].includes(v.type))));
const regressionFactorVariables = computed(() => categoricalVariables.value);
const coxProfileFormulaSupported = computed(() => !/\b(?:strata|cluster|offset)\s*\(/i.test(coxFormula.value) && !/\bSurv\s*\([^)]*,[^)]*,/.test(coxFormula.value));
const coxProfileVariables = computed(() => {
  const formula = coxFormula.value || '';
  const response = formula.match(/\bSurv\s*\(\s*(v\d+)\s*,\s*(v\d+)/i);
  const responseNames = new Set(response ? [response[1], response[2]] : []);
  const referenced = new Set([...formula.matchAll(/\bv\d+\b/g)].map((match) => match[0]));
  const factorTerms = new Set([...formula.matchAll(/\bfactor\s*\(\s*(v\d+)\s*\)/gi)].map((match) => match[1]));
  return dataset.value.variables.map((variable, index) => {
    const formulaName = 'v' + (index + 1);
    const isCategorical = categoricalVariables.value.some((candidate) => candidate.id === variable.id) || ['factor', 'text'].includes(variable.type) || factorTerms.has(formulaName);
    return { ...variable, formulaName, profileKind: isCategorical ? 'categorical' : 'numeric' };
  }).filter((variable) => referenced.has(variable.formulaName) && !responseNames.has(variable.formulaName));
});
function coxProfileLevels(variable) {
  return [...new Set(dataset.value.rows.map((row) => row[variable.name]).filter((value) => value !== null && value !== undefined && value !== '').map((value) => String(value)))];
}
function addCoxSurvivalProfile() {
  const index = coxSurvivalProfiles.value.length + 1;
  const values = Object.fromEntries(coxProfileVariables.value.map((variable) => [variable.id, '']));
  coxSurvivalProfiles.value.push({ id: 'profile-' + Date.now() + '-' + index, label: createTranslator(locale.value)('coxProfile') + ' ' + index, values });
}
function removeCoxSurvivalProfile(index) {
  coxSurvivalProfiles.value.splice(index, 1);
}
const nonparametricGroupCount = computed(() => {
  const variable = dataset.value.variables.find((v) => v.id === groupVariable.value);
  if (!variable) return 0;
  return new Set(dataset.value.rows.map((row) => row[variable.name]).filter((value) => value !== null && value !== undefined && value !== '')).size;
});
const selectedLevels = computed(() => selectedVariable.value && selectedVariable.value.role !== 'continuous' && selectedVariable.value.role !== 'id' ? [...new Set(dataset.value.rows.map((row) => row[selectedVariable.value.name]).filter((value) => value !== null && value !== ''))].slice(0, 30) : []);
const provenanceLabels = computed(() => ({
  en:{title:"Import provenance",sourceName:"Source variable",sourceType:"Source type",format:"Source format",valueLabels:"Value labels",valueLabelsNote:"Original source labels are shown as metadata; editing a cell does not rewrite this mapping.",missingTags:"Tagged missing values",cellNotes:"Cell-level source annotations",rowNames:"Original row names",row:"Row",more:"Additional annotations not shown"},
  ja:{title:"インポート元情報",sourceName:"元の変数名",sourceType:"元の型",format:"元の形式",valueLabels:"値ラベル",valueLabelsNote:"元ファイルのラベル情報です。セルを編集しても、この対応表は変更されません。",missingTags:"タグ付き欠損値",cellNotes:"セル単位の元データ注釈",rowNames:"元の行名",row:"行",more:"以下の注釈は省略されています"},
  zh:{title:"导入来源信息",sourceName:"源变量名",sourceType:"源类型",format:"源格式",valueLabels:"值标签",valueLabelsNote:"显示的是源文件标签元数据；编辑单元格不会更改此映射。",missingTags:"带标签的缺失值",cellNotes:"单元格来源注释",rowNames:"原始行名",row:"行",more:"其余注释未显示"},
  ko:{title:"가져오기 출처 정보",sourceName:"원본 변수명",sourceType:"원본 유형",format:"원본 형식",valueLabels:"값 레이블",valueLabelsNote:"원본 파일의 레이블 메타데이터입니다. 셀을 편집해도 이 매핑은 변경되지 않습니다.",missingTags:"태그가 있는 결측값",cellNotes:"셀별 원본 주석",rowNames:"원본 행 이름",row:"행",more:"나머지 주석은 표시되지 않음"},
  es:{title:"Procedencia de importación",sourceName:"Variable de origen",sourceType:"Tipo de origen",format:"Formato de origen",valueLabels:"Etiquetas de valores",valueLabelsNote:"Se muestran las etiquetas originales; editar una celda no modifica esta correspondencia.",missingTags:"Valores ausentes etiquetados",cellNotes:"Anotaciones de origen por celda",rowNames:"Nombres de fila originales",row:"Fila",more:"No se muestran las anotaciones restantes"},
  de:{title:"Importherkunft",sourceName:"Quellvariable",sourceType:"Quelltyp",format:"Quellformat",valueLabels:"Wertelabels",valueLabelsNote:"Dies sind ursprüngliche Quellmetadaten; Zelländerungen ändern diese Zuordnung nicht.",missingTags:"Markierte fehlende Werte",cellNotes:"Zellbezogene Quellenhinweise",rowNames:"Ursprüngliche Zeilennamen",row:"Zeile",more:"Weitere Hinweise werden nicht angezeigt"},
  fr:{title:"Provenance de l’importation",sourceName:"Variable source",sourceType:"Type source",format:"Format source",valueLabels:"Étiquettes de valeurs",valueLabelsNote:"Les étiquettes d’origine sont des métadonnées ; modifier une cellule ne change pas cette correspondance.",missingTags:"Valeurs manquantes balisées",cellNotes:"Annotations source par cellule",rowNames:"Noms de lignes d’origine",row:"Ligne",more:"Les autres annotations ne sont pas affichées"},
  "pt-BR":{title:"Proveniência da importação",sourceName:"Variável de origem",sourceType:"Tipo de origem",format:"Formato de origem",valueLabels:"Rótulos de valores",valueLabelsNote:"Os rótulos originais são metadados; editar uma célula não altera esse mapeamento.",missingTags:"Valores ausentes identificados",cellNotes:"Anotações de origem por célula",rowNames:"Nomes originais das linhas",row:"Linha",more:"As demais anotações não são exibidas"}
})[locale.value] || {});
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

const stale = computed(() => analysisResult.value && (analysisResult.value.status === 'stale' || (!analysisResult.value.dependencies && !analysisResult.value.status && analysisResult.value.revision !== dataset.value.revision)));
const analysisIds = ['stationarity','decomposition','tscv','forecast-comparison','spectral-analysis','ets','descriptives','ttests','anova','nonparametric','correlation','regression','glm','meta','meta-regression','meta-subgroup','publication-bias','meta-influence','meta-cumulative','arima','network-meta','frequencies','survival','coxph','multivariate'];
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
function settleInterruptedNotebookExecution() {
  const id = analysisResult.value?.id;
  if (!id) return;
  if (activeBackgroundRecordId === id) return;
  const block = analysisHistory.value.find((record) => record.id === id);
  if (!block || block.status !== 'running') return;
  const status = block.statusBeforeRun || (block.revision === dataset.value.revision ? 'latest' : 'stale');
  analysisHistory.value = replaceNotebookBlock(analysisHistory.value, id, {
    status, statusBeforeRun: null, errorMessage: null,
  });
  analysisResult.value = analysisHistory.value.find((record) => record.id === id) || analysisResult.value;
}
function navigate(id) {
  settleInterruptedNotebookExecution();
  analysisExecutionSequence += 1;
  section.value = id;
  closeMobileNavigation(false);
  void nextTick(() => document.querySelector('#main-content h1')?.focus());
  analysisResult.value = null;
  analysisError.value = '';
  analysisStatus.value = 'idle';
  void drainNotebookRecalculationQueue();
}
function commitDatasetChange(nextDataset, { recordHistory = true, historyGroup = null, auditAction = null } = {}) {
  const previous = dataset.value;
  const nextRevision = previous.revision + 1;
  const timestamp = Date.now();
  const rowDiff = diffWorksheetRows(previous.rows, nextDataset.rows, previous.variables);
  const metadataDiff = diffVariableMetadata(previous.variables, nextDataset.variables);
  const datasetReplaced = previous.id !== nextDataset.id;
  const hasNoChanges = !datasetReplaced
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
  };
  if (recordHistory) {
    datasetHistory.value = recordDatasetChange(datasetHistory.value, toRaw(previous), toRaw(nextDataset), {
      group: historyGroup, now: timestamp, summary: historySummary,
    });
  }
  const auditEntry = createDatasetAuditEntry(toRaw(previous), toRaw({ ...nextDataset, revision: nextRevision }), {
    action: auditAction || (datasetReplaced ? 'replace' : 'edit'), timestamp, summary: historySummary, rowDiff, metadataDiff,
  });
  datasetAudit.value = appendDatasetAuditEntry(datasetAudit.value, auditEntry);
  const change = {
    ...rowDiff,
    ...metadataDiff,
    unknown: rowDiff.unknown || metadataDiff.unknown || datasetReplaced,
    changedColumnIds: [...new Set([...(rowDiff.changedColumnIds || []), ...(metadataDiff.changedColumnIds || [])])],
    changedMetadataIds: metadataDiff.changedMetadataIds || [],
    revision: nextRevision,
  };
  const invalidated = markAffectedNotebookBlocksStale(analysisHistory.value, change, previous.id);
  if (invalidated.affectedCount) {
    analysisHistory.value = invalidated.blocks;
    const selectedId = analysisResult.value?.id;
    if (selectedId) {
      analysisResult.value = analysisHistory.value.find((block) => block.id === selectedId) || analysisResult.value;
    }
  }
  dataset.value = { ...nextDataset, revision: nextRevision };
  if (datasetReplaced) {
    backgroundExecutionSequence += 1;
    activeBackgroundRecordId = null;
    pendingNotebookRecalculationIds = [];
  } else {
    const recalculableIds = invalidated.affectedIds.filter((id) =>
      analysisHistory.value.some((record) => record.id === id && record.datasetId === nextDataset.id && !record.fixed),
    );
    enqueueNotebookRecalculations(recalculableIds);
  }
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
  if (!transition.dataset) return;
  datasetHistory.value = transition.history;
  commitDatasetChange(transition.dataset, { recordHistory: false, auditAction: 'undo' });
}
function redoDatasetEdit() {
  const transition = redoDatasetChange(datasetHistory.value);
  if (!transition.dataset) return;
  datasetHistory.value = transition.history;
  commitDatasetChange(transition.dataset, { recordHistory: false, auditAction: 'redo' });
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
function handleDatasetHistoryShortcut(event) {
  if (!(event.ctrlKey || event.metaKey) || event.altKey) return;
  const key = event.key.toLowerCase();
  if (key !== 'z' && key !== 'y') return;
  if (!['data', 'variables'].includes(section.value)) return;
  const target = event.target;
  const inWorksheet = Boolean(worksheetRef.value?.$el?.contains(target));
  const editingText = target?.isContentEditable
    || target?.matches?.('input, textarea, select, [contenteditable="true"]');
  if (editingText && !inWorksheet) return;
  event.preventDefault();
  if (key === 'y' || (key === 'z' && event.shiftKey)) redoDatasetEdit();
  else undoDatasetEdit();
}
function onWorksheetChange(rows) {
  commitDatasetChange({ ...dataset.value, rows }, { historyGroup: 'worksheet' });
}
function onVariableSelect(id) { selectedVariableId.value = id; }
function onWorksheetRange(range) { selectedRowRange.value = range; }
async function refreshSelectedSummary() {
  const request = ++summaryRequest;
  const variable = selectedVariable.value;
  const isContinuous = variable && ['number', 'integer'].includes(variable.type) && variable.role === 'continuous';
  const isCategorical = variable && variable.role !== 'id'
    && (['nominal', 'ordinal'].includes(variable.role) || ['factor', 'text'].includes(variable.type));
  if (!isContinuous && !isCategorical) {
    selectedSummary.value = null;
    selectedNormality.value = null;
    selectedFrequencySummary.value = null;
    summaryStatus.value = 'idle';
    return;
  }
  summaryStatus.value = 'loading';
  try {
    const api = await loadRStats();
    if (request !== summaryRequest) return;
    const rows = selectedRowRange.value
      ? dataset.value.rows.slice(selectedRowRange.value.startRow, selectedRowRange.value.endRow + 1)
      : dataset.value.rows;
    const values = rows.map((row) => row[variable.name]);
    if (isContinuous) {
      selectedSummary.value = summarize(values, api.core);
      selectedNormality.value = runNormalitySuite(values, api.tests);
      selectedFrequencySummary.value = null;
    } else {
      selectedSummary.value = null;
      selectedNormality.value = null;
      selectedFrequencySummary.value = buildFrequencyTable(values, api.core.table);
    }
    summaryStatus.value = 'ready';
  } catch (error) {
    if (request !== summaryRequest) return;
    selectedSummary.value = null;
    selectedNormality.value = null;
    selectedFrequencySummary.value = null;
    summaryStatus.value = 'error';
  }
}
watch(() => [dataset.value.revision, selectedVariableId.value, selectedRowRange.value?.startRow, selectedRowRange.value?.endRow], refreshSelectedSummary);
function addRow() {
  worksheetRef.value?.insertRow();
}
function addVariable() {
  let index = dataset.value.variables.length + 1;
  while (dataset.value.variables.some((variable) => variable.name === 'Variable ' + index)) index += 1;
  const name = 'Variable ' + index;
  const variable = { id:crypto.randomUUID(), name, type:'text', role:'nominal', label:name };
  commitDatasetChange({ ...dataset.value, variables:[...dataset.value.variables,variable], rows:dataset.value.rows.map((r)=>({...r,[name]:null})) });
  selectedVariableId.value = variable.id;
}
function downloadDelimitedData(lines, filename, mimeType) {
  const blob = new Blob(['\ufeff', lines.join('\r\n')], { type: mimeType + ';charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function exportCsv() { downloadDelimitedData(serializeCsv(dataset.value, { includeRowNames: includeSourceRowNames.value }), 'rstats-studio-data.csv', 'text/csv'); }
function exportTsv() { downloadDelimitedData(serializeTsv(dataset.value, { includeRowNames: includeSourceRowNames.value }), 'rstats-studio-data.tsv', 'text/tab-separated-values'); }
async function importDataFile(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  const trigger = event.target.closest('.file-button');
  if (trigger) {
    trigger.setAttribute('tabindex', '-1');
    importDialogOpener.value = trigger;
  }
  importOptionsJson.value = '{}';
  appliedImportOptionsJson.value = '{}';
  importSettingsError.value = '';
  try {
    pendingImportFile.value = file;
    pendingDataset.value = await readDataFile(file, {});
  } catch (error) {
    pendingImportFile.value = null;
    window.alert(t('importError') + ' ' + error.message);
  } finally {
    event.target.value = '';
  }
}

function updateImportReaderOption(section, key, value) {
  let options;
  try { options = parseImportOptions(); } catch { return; }
  const current = { ...(options[section] || {}) };
  if (value === "" || value === null || value === undefined || (value === 0 && key === "rowNames")) delete current[key];
  else current[key] = value;
  if (Object.keys(current).length) options[section] = current;
  else delete options[section];
  importOptionsJson.value = JSON.stringify(options, null, 2);
}
function updateImportDelimiter(value) { updateImportReaderOption("delimited", "sep", value); }
function updateImportEncoding(value) { updateImportReaderOption("delimited", "encoding", value); }
function updateImportRowNames(value) { const column = Number(value); if (Number.isInteger(column) && column >= 0) updateImportReaderOption("delimited", "rowNames", column); }
function updateImportDateMode(value) {
  const section = importFileExtension.value === "xlsx" ? "xlsx" : "statistical";
  updateImportReaderOption(section, "dates", value);
}
function updateImportUserNa(value) { updateImportReaderOption("statistical", "userNa", value); }

function parseImportOptions() {
  const options = JSON.parse(importOptionsJson.value || '{}');
  if (!options || typeof options !== 'object' || Array.isArray(options)) throw new Error(t('importOptionsInvalid'));
  for (const key of ['delimited', 'xlsx', 'statistical']) {
    if (options[key] !== undefined && (!options[key] || typeof options[key] !== 'object' || Array.isArray(options[key]))) {
      throw new Error(t('importOptionsInvalid'));
    }
  }
  return options;
}
async function applyImportSettings() {
  if (!pendingImportFile.value || importSettingsBusy.value) return;
  importSettingsBusy.value = true;
  importSettingsError.value = '';
  try {
    const options = parseImportOptions();
    const preview = await readDataFile(pendingImportFile.value, options);
    pendingDataset.value = preview;
    const canonical = JSON.stringify(options, null, 2);
    importOptionsJson.value = canonical;
    appliedImportOptionsJson.value = canonical;
  } catch (error) {
    importSettingsError.value = error.message || String(error);
  } finally {
    importSettingsBusy.value = false;
  }
}
function applyDatasetDefaults(imported) {
  const numeric = imported.variables.filter((v) => ['number', 'integer'].includes(v.type) && v.role === 'continuous');
  const categorical = imported.variables.find((v) => v.role !== 'id' && (['nominal', 'ordinal'].includes(v.role) || ['factor', 'text'].includes(v.type)));
  selectedVariableId.value = imported.variables[0]?.id ?? null;
  analysisVariable.value = numeric[0]?.id ?? '';
  multivariateVariables.value = numeric.slice(0, Math.min(4, numeric.length)).map((variable) => variable.id);
  multivariateKmeansX.value = numeric[0]?.id ?? '';
  multivariateKmeansY.value = numeric[1]?.id ?? numeric[0]?.id ?? '';
  multivariateResponses.value = numeric.slice(0, 2).map((variable) => variable.id);
  const predictorDefaults = imported.variables.filter((variable) => !numeric.some((item) => item.id === variable.id) && variable.role !== 'id');
  multivariatePredictors.value = predictorDefaults.slice(0, 1).map((variable) => variable.id);
  outcomeVariable.value = numeric[0]?.id ?? '';
  predictorVariable.value = numeric[1]?.id ?? numeric[0]?.id ?? '';
  groupVariable.value = categorical?.id ?? '';
  const ordinalResponse = imported.variables.find((v) => v.role === 'ordinal' && v.id !== undefined) ?? categorical;
  ordinalResponseVariable.value = ordinalResponse?.id ?? '';
  const ordinalPredictors = numeric.filter((v) => v.id !== ordinalResponseVariable.value);
  const ordinalFallbackPredictors = imported.variables.filter((v) => v.id !== ordinalResponseVariable.value && v.role !== 'id');
  ordinalPredictorVariables.value = (ordinalPredictors.length ? ordinalPredictors : ordinalFallbackPredictors).slice(0, 2).map((v) => v.id);
  ordinalPlotVariable.value = ordinalPredictorVariables.value[0] ?? '';
  ordinalWeights.value = '';
  ordinalOffset.value = '';
  ordinalStart.value = '';
  ordinalContrasts.value = '{}';
  ordinalLevels.value = '{}';
  ordinalFormula.value = '';
  ordinalPlotFrom.value = '';
  ordinalPlotTo.value = '';
  ordinalPlotAt.value = '{}';
  frequencyVariable.value = categorical?.id ?? imported.variables[0]?.id ?? '';
  const metaEffect = numeric.find((v) => /effect|estimate|log.?or|log.?hr|^TE$|^yi$/i.test(v.name));
  metaEffectVariable.value = metaEffect?.id ?? '';
  metaSeVariable.value = numeric.find((v) => v.id !== metaEffectVariable.value && /(^|_)se$|^sei$|standard.?error|seTE/i.test(v.name))?.id ?? '';
  metaStudyVariable.value = imported.variables.find((v) => v.id !== metaEffectVariable.value && v.id !== metaSeVariable.value && (v.role === 'nominal' || v.role === 'ordinal' || ['factor', 'text'].includes(v.type)))?.id ?? '';
  networkTreatment1Variable.value = imported.variables.find((v) => /treatment.?1|treat.?1/i.test(v.name))?.id ?? '';
  networkTreatment2Variable.value = imported.variables.find((v) => /treatment.?2|treat.?2/i.test(v.name))?.id ?? '';
  networkReferenceGroup.value = networkTreatments.value[0] ?? '';
  const glmResponse = numeric.find((v) => /score|outcome|response/i.test(v.name)) ?? numeric[1] ?? numeric[0];
  glmResponseVariable.value = glmResponse?.id ?? '';
  glmPredictorVariables.value = numeric.filter((v) => v.id !== glmResponseVariable.value).slice(0, 1).map((v) => v.id);
  buildGlmFormula();
  const timeVariable = numeric.find((v) => /time|follow.?up|duration/i.test(v.name)) ?? numeric[0];
  survivalTimeVariable.value = timeVariable?.id ?? '';
  const status = imported.variables.find((v) => ['number', 'integer'].includes(v.type) && /event|status/i.test(v.name))
    ?? imported.variables.find((v) => ['number', 'integer'].includes(v.type) && !['continuous', 'id'].includes(v.role));
  survivalStatusVariable.value = status?.id ?? '';
  survivalGroupVariable.value = categorical?.id ?? '';
  coxTimeVariable.value = timeVariable?.id ?? '';
  coxStatusVariable.value = status?.id ?? '';
  coxPredictorVariables.value = numeric.filter((v) => v.id !== coxTimeVariable.value && v.id !== coxStatusVariable.value).slice(0, 1).map((v) => v.id);
  coxStrataVariable.value = categorical?.id ?? '';
  buildCoxFormula();
}
async function changeImportSheet(sheet) {
  if (!pendingImportFile.value) return;
  try {
    const options = parseImportOptions();
    options.xlsx = { ...(options.xlsx || {}), sheet };
    importOptionsJson.value = JSON.stringify(options, null, 2);
    await applyImportSettings();
  } catch (error) {
    importSettingsError.value = error.message || String(error);
  }
}
function confirmImport() {
  if (!pendingDataset.value) return;
  const imported = pendingDataset.value;
  commitDatasetChange(imported, { auditAction: 'data-import' });
  applyDatasetDefaults(imported);
  pendingDataset.value = null;
  pendingImportFile.value = null;
  importOptionsJson.value = '{}';
  appliedImportOptionsJson.value = '{}';
  importSettingsError.value = '';
  section.value = 'data';
}
function cancelImport() {
  pendingDataset.value = null;
  pendingImportFile.value = null;
  importOptionsJson.value = '{}';
  appliedImportOptionsJson.value = '{}';
  importSettingsError.value = '';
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
    window.alert(t(name === '__rowId' ? 'reservedName' : 'duplicateName'));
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
function deleteVariable() {
  const variable = selectedVariable.value;
  if (!variable || dataset.value.variables.length <= 1) return;
  if (!window.confirm(t('deleteVariableConfirm') + ' ' + variable.name + '?')) return;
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
}
function updateVariableType(nextType) {
  const variable = selectedVariable.value;
  if (!variable || !['number', 'integer', 'factor', 'text'].includes(nextType)) return;
  const values = dataset.value.rows.map((row) => row[variable.name]);
  if (['number', 'integer'].includes(nextType)) {
    const invalid = values.some((value) => value !== null && value !== '' &&
      (!Number.isFinite(Number(value)) || (nextType === 'integer' && !Number.isInteger(Number(value)))));
    if (invalid) {
      window.alert(nextType === 'integer' ? t('invalidInteger') : t('invalidNumber'));
      return;
    }
  }
  const role = variable.role === 'id' ? 'id' : (['number', 'integer'].includes(nextType) ? 'continuous' : 'nominal');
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
function updateVariableRole(nextRole) {
  const variable = selectedVariable.value;
  if (!variable || !['id', 'nominal', 'ordinal', 'continuous'].includes(nextRole)) return;
  if (nextRole === 'continuous' && !['number', 'integer'].includes(variable.type)) return;
  commitDatasetChange({
    ...dataset.value,
    variables: dataset.value.variables.map((item) => item.id === variable.id ? { ...item, role: nextRole } : item),
  });
}
function saveLocal() {
  const errors = validateDataset(dataset.value);
  if (errors.length) { window.alert(t('datasetInvalid')); return; }
  try {
    const project = createProjectSnapshot(dataset.value, analysisHistory.value, { locale: locale.value, studioVersion: STUDIO_VERSION, datasetHistory: datasetHistory.value, datasetAudit: datasetAudit.value, reports: reportDrafts.value });
    localStorage.setItem('rStatsStudioProject', JSON.stringify(project));
    window.alert(t('saved'));
  } catch {
    window.alert('Local storage is full or unavailable.');
  }
}
function saveReportDrafts(next) {
  reportDrafts.value = next;
  saveLocal();
}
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
function downloadProject() {
  const errors = validateDataset(dataset.value);
  if (errors.length) { window.alert(t('datasetInvalid')); return; }
  const project = createProjectSnapshot(dataset.value, analysisHistory.value, { locale: locale.value, studioVersion: STUDIO_VERSION, datasetHistory: datasetHistory.value, datasetAudit: datasetAudit.value, reports: reportDrafts.value });
  const blob = new Blob([JSON.stringify(project, null, 2)], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'rstats-studio-project.rstatsproj';
  anchor.click();
  URL.revokeObjectURL(url);
}
async function importProjectFile(event) {
  const file = event.target.files?.[0];
  event.target.value = '';
  if (!file) return;
  try {
    const project = parseProjectSnapshot(JSON.parse(await file.text()));
    const previousDataset = toRaw(dataset.value);
    const errors = validateDataset(project.dataset);
    if (errors.length) throw new Error(errors.join(' '));
    dataset.value = {
      ...project.dataset,
      id: project.dataset.id || crypto.randomUUID(),
      rows: project.dataset.rows.map((row, index) => ({ ...row, __rowId: row.__rowId || `imported-row-${index + 1}` })),
    };
    datasetHistory.value = project.datasetHistory;
    datasetAudit.value = appendDatasetAuditEntry(project.datasetAudit || [], createDatasetAuditEntry(previousDataset, toRaw(dataset.value), {
      action: 'project-import', forceReplace: true, timestamp: Date.now(), summary: { datasetReplaced: true },
    }));
    analysisHistory.value = normalizeNotebookBlocksOnLoad(project.notebook, { datasetId: dataset.value.id, revision: dataset.value.revision });
    reportDrafts.value = Array.isArray(project.reports) ? project.reports : [];
    if (supportedLocales.some((item) => item.code === project.preferences.locale)) setLocale(project.preferences.locale);
    applyDatasetDefaults(dataset.value);
    analysisResult.value = null;
    analysisError.value = '';
    analysisStatus.value = 'idle';
    enqueueNotebookRecalculations(analysisHistory.value.filter((record) => record.status === 'stale' && !record.fixed && record.datasetId === dataset.value.id).map((record) => record.id));
    refreshSelectedSummary();
    window.alert(t('projectLoaded'));
  } catch {
    window.alert(t('projectInvalid'));
  }
}
function loadLocal() {
  try {
    const raw = localStorage.getItem('rStatsStudioProject');
    if (!raw) return;
    const project = parseProjectSnapshot(JSON.parse(raw));
    const errors = validateDataset(project.dataset);
    if (errors.length) throw new Error(errors.join(' '));
    dataset.value = { ...project.dataset, id: project.dataset.id || crypto.randomUUID() };
    applyDatasetDefaults(dataset.value);
    if (Array.isArray(project.notebook)) analysisHistory.value = project.notebook;
    datasetHistory.value = project.datasetHistory;
    datasetAudit.value = project.datasetAudit || [];
    reportDrafts.value = Array.isArray(project.reports) ? project.reports : [];
    if (supportedLocales.some((item) => item.code === project.preferences.locale)) setLocale(project.preferences.locale);
  } catch {
    // Keep the stored file intact: a newer schema may become readable after an app upgrade.
  }
}
function formulaAlias(variable) {
  const index = dataset.value.variables.findIndex((item) => item.id === variable.id);
  return 'v' + (index + 1);
}
function loadNetworkMetaExample() {
  commitDatasetChange(createNetworkMetaSampleDataset());
  applyDatasetDefaults(dataset.value);
  metaEffectVariable.value = 'effect';
  metaSeVariable.value = 'se';
  metaStudyVariable.value = 'study';
  networkTreatment1Variable.value = 'treatment1';
  networkTreatment2Variable.value = 'treatment2';
  networkReferenceGroup.value = 'A';
  networkConfidence.value = 0.95;
  networkSmallValues.value = 'desirable';
  networkExponentiate.value = true;
  analysisResult.value = null;
  analysisError.value = '';
  analysisStatus.value = 'idle';
}
function loadMetaRegressionExample() {
  commitDatasetChange(createMetaRegressionSampleDataset());
  applyDatasetDefaults(dataset.value);
  metaEffectVariable.value = 'effect';
  metaSeVariable.value = 'se';
  metaStudyVariable.value = 'study';
  metaModeratorVariable.value = 'moderator';
  metaTauMethod.value = 'REML';
  metaRegExponentiate.value = false;
  analysisResult.value = null;
  analysisError.value = '';
  analysisStatus.value = 'idle';
}
function loadMetaSubgroupExample() {
  commitDatasetChange(createMetaSubgroupSampleDataset());
  applyDatasetDefaults(dataset.value);
  metaEffectVariable.value = 'effect';
  metaSeVariable.value = 'se';
  metaStudyVariable.value = 'study';
  metaSubgroupVariable.value = 'subgroup';
  metaTauMethod.value = 'REML';
  metaRandomCiMethod.value = 'classic';
  metaSubgroupTauCommon.value = false;
  metaSubgroupExponentiate.value = false;
  analysisResult.value = null;
  analysisError.value = '';
  analysisStatus.value = 'idle';
}
function loadPublicationBiasExample() {
  commitDatasetChange(createMetaSampleDataset());
  applyDatasetDefaults(dataset.value);
  metaEffectVariable.value = 'effect';
  metaSeVariable.value = 'se';
  metaStudyVariable.value = 'study';
  metaTauMethod.value = 'REML';
  metaRandomCiMethod.value = 'classic';
  metaBiasMethod.value = 'Egger';
  metaBiasTrimfill.value = true;
  metaBiasSide.value = 'auto';
  metaBiasMaxiter.value = 100;
  metaBiasExponentiate.value = true;
  analysisResult.value = null;
  analysisError.value = '';
  analysisStatus.value = 'idle';
}
function loadMetaInfluenceExample() {
  commitDatasetChange(createMetaSampleDataset());
  applyDatasetDefaults(dataset.value);
  metaEffectVariable.value = 'effect';
  metaSeVariable.value = 'se';
  metaStudyVariable.value = 'study';
  metaTauMethod.value = 'REML';
  metaRandomCiMethod.value = 'classic';
  metaInfluencePooled.value = 'common';
  metaInfluenceExponentiate.value = true;
  analysisResult.value = null;
  analysisError.value = '';
  analysisStatus.value = 'idle';
}
function applyStationarityToArima({ d, D, frequency }) {
  arimaD.value=d; arimaSeasonalD.value=D; arimaFrequency.value=frequency;
  arimaValueVariable.value=stationValueVariable.value;
  arimaOrderVariable.value=stationOrderVariable.value;
  arimaMode.value='manual';
  section.value='arima';
  analysisResult.value=null; analysisError.value=''; analysisStatus.value='idle';
}
function loadStationarityExample() {
  commitDatasetChange(createEtsSampleDataset());
  applyDatasetDefaults(dataset.value);
  stationValueVariable.value='value'; stationOrderVariable.value='period';
  stationFrequency.value=12; stationAlpha.value=0.05; stationDMax.value=2; stationDType.value='level'; stationDTest.value='kpss';
  stationDSeasonalTest.value='seas'; stationDSeasonalMax.value=1;
  analysisResult.value=null; analysisError.value=''; analysisStatus.value='idle';
}
function loadDecompositionExample() {
  commitDatasetChange(createEtsSampleDataset());
  applyDatasetDefaults(dataset.value);
  decompValueVariable.value = 'value'; decompOrderVariable.value = 'period';
  decompMethod.value = 'mstl'; decompFrequency.value = 12; decompSWindow.value = '11';
  decompRobust.value = false; decompSDegree.value = 0; decompTDegree.value = 1; decompLDegree.value = 'auto';
  decompTWindow.value = ''; decompLWindow.value = ''; decompSJump.value = ''; decompTJump.value = ''; decompLJump.value = '';
  decompInner.value = ''; decompOuter.value = '';
  analysisResult.value = null; analysisError.value = ''; analysisStatus.value = 'idle';
}
function loadTscvExample() {
  commitDatasetChange(createEtsSampleDataset());
  applyDatasetDefaults(dataset.value);
  tscvValueVariable.value = 'value'; tscvOrderVariable.value = 'period';
  tscvFrequency.value = 12; tscvHorizon.value = 4; tscvInitialWindow.value = 24;
  tscvFamily.value='ets'; tscvModel.value = 'ZZN'; tscvDamped.value = 'no'; tscvIc.value = 'aicc';
  tscvArimaP.value=1; tscvArimaD.value=1; tscvArimaQ.value=0; tscvArimaSeasonalP.value=0; tscvArimaSeasonalD.value=0; tscvArimaSeasonalQ.value=0;
  tscvArimaMethod.value='CSS-ML'; tscvIncludeMean.value=true; tscvIncludeDrift.value=false; tscvArimaMode.value='manual';
  tscvAutoIc.value='aicc'; tscvAutoStepwise.value=true; tscvAutoNmodels.value=10; tscvAutoApproximation.value=true;
  tscvAutoMaxP.value=2; tscvAutoMaxQ.value=2; tscvAutoMaxSeasonalP.value=0; tscvAutoMaxSeasonalQ.value=0; tscvAutoMaxOrder.value=3;
  tscvAutoMaxD.value=2; tscvAutoMaxSeasonalD.value=1; tscvAutoTest.value='kpss'; tscvAutoSeasonalTest.value='seas'; tscvAutoAlpha.value=0.05;
  tscvAutoStationary.value=false; tscvAutoAllowMean.value=true; tscvAutoAllowDrift.value=true;
  tscvAdditiveOnly.value = false; tscvRestrict.value = true; tscvLambda.value = '';
  analysisResult.value = null; analysisError.value = ''; analysisStatus.value = 'idle';
}
function loadEtsExample() {
  commitDatasetChange(createEtsSampleDataset());
  applyDatasetDefaults(dataset.value);
  etsValueVariable.value = 'value';
  etsOrderVariable.value = 'period';
  etsModel.value = 'ZZN'; etsDamped.value = 'no';
  etsFrequency.value = 12; etsHorizon.value = 12; etsLevel.value = 95;
  etsIc.value = 'aicc'; etsLambda.value = '';
  etsAlpha.value = ''; etsBeta.value = ''; etsGamma.value = ''; etsPhi.value = '';
  etsAdditiveOnly.value = false; etsAllowMultiplicativeTrend.value = false; etsRestrict.value = true;
  etsOptCrit.value = 'lik'; etsNmse.value = 3; etsNpaths.value = ''; etsSeed.value = ''; etsForecastBiasAdj.value = false;
  analysisResult.value = null; analysisError.value = ''; analysisStatus.value = 'idle';
}
function loadSpectrumExample() {
  commitDatasetChange(createSpectrumSampleDataset());
  applyDatasetDefaults(dataset.value);
  spectrumSeriesVariables.value = ['signalA','signalB']; spectrumMethod.value = 'pgram'; spectrumFrequency.value = 12;
  spectrumTaper.value = 0.1; spectrumPad.value = 0; spectrumFast.value = true; spectrumDemean.value = false; spectrumDetrend.value = true;
  spectrumNaAction.value = 'fail'; spectrumLogY.value = false; spectrumCpgramEnabled.value = true;
  spectrumSmoothingMode.value = 'spans'; spectrumSpans.value = '3,3'; spectrumKernelType.value = 'modified.daniell';
  spectrumKernelM.value = '1,1'; spectrumKernelR.value = 2; spectrumKernelCoefficients.value = '0.5,0.25';
  spectrumArMethod.value = 'yule-walker'; spectrumArOrder.value = ''; spectrumNFreq.value = 256;
  analysisResult.value = null; analysisError.value = ''; analysisStatus.value = 'idle';
}
function loadForecastComparisonExample() {
  commitDatasetChange(createArimaSampleDataset());
  applyDatasetDefaults(dataset.value);
  forecastCompareValueVariable.value = 'value'; forecastCompareOrderVariable.value = 'period';
  forecastCompareFrequency.value = 12; forecastCompareHorizon.value = 3; forecastCompareInitialWindow.value = 30; forecastCompareLevel.value = 95;
  forecastCompareModels.value = [...forecastCompareDefaultMethods]; forecastCompareReference.value = 'naive';
  forecastCompareAlternative.value = 'two.sided'; forecastComparePower.value = 2;
  forecastCompareDrift.value = false; forecastCompareSesInitial.value = 'optimal'; forecastCompareSesAlpha.value = '';
  forecastCompareHoltInitial.value = 'optimal'; forecastCompareHoltDamped.value = false; forecastCompareHoltExponential.value = false;
  forecastCompareHwInitial.value = 'optimal'; forecastCompareHwSeasonal.value = 'additive'; forecastCompareHwDamped.value = false;
  forecastCompareTslmTrend.value = true; forecastCompareTslmSeason.value = true;
  analysisResult.value = null; analysisError.value = ''; analysisStatus.value = 'idle';
}
function loadArimaXregComparisonExample() {
  commitDatasetChange(createArimaXregSampleDataset());
  applyDatasetDefaults(dataset.value);
  forecastCompareValueVariable.value = 'value'; forecastCompareOrderVariable.value = 'period';
  forecastCompareFrequency.value = 12; forecastCompareHorizon.value = 6; forecastCompareInitialWindow.value = 36; forecastCompareLevel.value = 95;
  forecastCompareModels.value = ['naive','arima','auto-arima']; forecastCompareReference.value = 'naive';
  forecastCompareAlternative.value = 'two.sided'; forecastComparePower.value = 2;
  arimaP.value = 1; arimaD.value = 0; arimaQ.value = 0; arimaSeasonalP.value = 0; arimaSeasonalD.value = 0; arimaSeasonalQ.value = 0;
  arimaMethod.value = 'ML'; arimaIncludeMean.value = true; arimaIncludeDrift.value = false; arimaIncludeConstant.value = 'auto';
  arimaLambda.value = 'none'; arimaBiasAdj.value = false; arimaIc.value = 'aicc'; arimaStepwise.value = true; arimaNmodels.value = 20;
  arimaMaxP.value = 2; arimaMaxQ.value = 2; arimaMaxSeasonalP.value = 1; arimaMaxSeasonalQ.value = 1; arimaMaxOrder.value = 4;
  arimaMaxD.value = 1; arimaMaxSeasonalD.value = 1; arimaTest.value = 'kpss'; arimaSeasonalTest.value = 'seas';
  arimaStationary.value = false; arimaAllowMean.value = true; arimaAllowDrift.value = true; arimaApproximation.value = false;
  arimaSeasonal.value = true; arimaAlpha.value = 0.05; arimaStartP.value = 1; arimaStartQ.value = 1;
  arimaStartSeasonalP.value = 1; arimaStartSeasonalQ.value = 1; arimaAutoD.value = ''; arimaAutoSeasonalD.value = '';
  forecastCompareXregVariables.value = ['marketing','price'];
  forecastCompareFutureXreg.value = createArimaXregFutureValues();
  analysisResult.value = null; analysisError.value = ''; analysisStatus.value = 'idle';
}
function loadArimaComparisonExample() {
  commitDatasetChange(createArimaSampleDataset());
  applyDatasetDefaults(dataset.value);
  forecastCompareValueVariable.value = 'value'; forecastCompareOrderVariable.value = 'period';
  forecastCompareFrequency.value = 12; forecastCompareHorizon.value = 6; forecastCompareInitialWindow.value = 36; forecastCompareLevel.value = 95;
  forecastCompareModels.value = ['naive','arima','auto-arima']; forecastCompareReference.value = 'naive';
  forecastCompareAlternative.value = 'two.sided'; forecastComparePower.value = 2;
  arimaP.value = 1; arimaD.value = 0; arimaQ.value = 0; arimaSeasonalP.value = 0; arimaSeasonalD.value = 0; arimaSeasonalQ.value = 0;
  arimaMethod.value = 'ML'; arimaIncludeMean.value = true; arimaIncludeDrift.value = false; arimaIncludeConstant.value = 'auto';
  arimaLambda.value = 'none'; arimaBiasAdj.value = false; arimaIc.value = 'aicc';
  forecastCompareXregVariables.value = []; forecastCompareFutureXreg.value = ''; arimaStepwise.value = true; arimaNmodels.value = 20;
  arimaMaxP.value = 2; arimaMaxQ.value = 2; arimaMaxSeasonalP.value = 1; arimaMaxSeasonalQ.value = 1; arimaMaxOrder.value = 4;
  arimaMaxD.value = 1; arimaMaxSeasonalD.value = 1; arimaTest.value = 'kpss'; arimaSeasonalTest.value = 'seas';
  arimaStationary.value = false; arimaAllowMean.value = true; arimaAllowDrift.value = true; arimaApproximation.value = false;
  arimaSeasonal.value = true; arimaAlpha.value = 0.05; arimaStartP.value = 1; arimaStartQ.value = 1;
  arimaStartSeasonalP.value = 1; arimaStartSeasonalQ.value = 1; arimaAutoD.value = ''; arimaAutoSeasonalD.value = '';
  analysisResult.value = null; analysisError.value = ''; analysisStatus.value = 'idle';
}
function loadEtsComparisonExample() {
  commitDatasetChange(createEtsSampleDataset());
  applyDatasetDefaults(dataset.value);
  forecastCompareValueVariable.value = 'value'; forecastCompareOrderVariable.value = 'period';
  forecastCompareFrequency.value = 12; forecastCompareHorizon.value = 6; forecastCompareInitialWindow.value = 30; forecastCompareLevel.value = 95;
  forecastCompareModels.value = ['meanf','naive','ets']; forecastCompareReference.value = 'naive';
  forecastCompareAlternative.value = 'two.sided'; forecastComparePower.value = 2;
  etsModel.value = 'AAA'; etsDamped.value = 'no'; etsIc.value = 'aicc'; etsOptCrit.value = 'lik';
  etsNmse.value = 3; etsLambda.value = ''; etsAlpha.value = ''; etsBeta.value = ''; etsGamma.value = ''; etsPhi.value = '';
  etsAdditiveOnly.value = false; etsAllowMultiplicativeTrend.value = false; etsRestrict.value = true;
  etsForecastBiasAdj.value = false; etsNpaths.value = ''; etsSeed.value = '';
  analysisResult.value = null; analysisError.value = ''; analysisStatus.value = 'idle';
}
function loadTslmExample() {
  commitDatasetChange(createTslmSampleDataset());
  applyDatasetDefaults(dataset.value);
  forecastCompareValueVariable.value = 'value'; forecastCompareOrderVariable.value = 'period';
  forecastCompareFrequency.value = 12; forecastCompareHorizon.value = 6; forecastCompareInitialWindow.value = 30; forecastCompareLevel.value = 95;
  forecastCompareModels.value = ['meanf','naive','tslm']; forecastCompareReference.value = 'naive';
  forecastCompareAlternative.value = 'two.sided'; forecastComparePower.value = 2;
  forecastCompareTslmTrend.value = true; forecastCompareTslmSeason.value = true;
  analysisResult.value = null; analysisError.value = ''; analysisStatus.value = 'idle';
}
function loadCrostonExample() {
  commitDatasetChange(createCrostonSampleDataset());
  applyDatasetDefaults(dataset.value);
  forecastCompareValueVariable.value = 'demand'; forecastCompareOrderVariable.value = 'month';
  forecastCompareFrequency.value = 1; forecastCompareHorizon.value = 6; forecastCompareInitialWindow.value = 30; forecastCompareLevel.value = 95;
  forecastCompareModels.value = ['naive','croston','croston-sba','croston-sbj']; forecastCompareReference.value = 'naive';
  forecastCompareAlternative.value = 'two.sided'; forecastComparePower.value = 2; forecastCompareCrostonAlpha.value = 0.1;
  analysisResult.value = null; analysisError.value = ''; analysisStatus.value = 'idle';
}
function loadArimaExample() {
  commitDatasetChange(createArimaSampleDataset());
  applyDatasetDefaults(dataset.value);
  arimaValueVariable.value = 'value';
  arimaOrderVariable.value = 'period';
  arimaP.value = 1; arimaD.value = 1; arimaQ.value = 0;
  arimaSeasonalP.value = 0; arimaSeasonalD.value = 1; arimaSeasonalQ.value = 1;
  arimaFrequency.value = 12; arimaHorizon.value = 12; arimaLevel.value = 95;
  arimaMode.value = 'manual';
  arimaMethod.value = 'CSS-ML'; arimaIncludeMean.value = false; arimaIncludeDrift.value = false;
  arimaIc.value = 'aicc'; arimaStepwise.value = true; arimaNmodels.value = 94;
  arimaMaxP.value = 5; arimaMaxQ.value = 5; arimaMaxSeasonalP.value = 2; arimaMaxSeasonalQ.value = 2; arimaMaxOrder.value = 5;
  arimaMaxD.value = 2; arimaMaxSeasonalD.value = 1; arimaTest.value = 'kpss'; arimaSeasonalTest.value = 'seas';
  arimaStationary.value = false; arimaAllowMean.value = true; arimaAllowDrift.value = true;
  arimaLambda.value = 'none'; arimaBiasAdj.value = false;
  analysisResult.value = null;
  analysisError.value = '';
  analysisStatus.value = 'idle';
}
function loadMetaCumulativeExample() {
  commitDatasetChange(createMetaSampleDataset());
  applyDatasetDefaults(dataset.value);
  metaEffectVariable.value = 'effect';
  metaSeVariable.value = 'se';
  metaStudyVariable.value = 'study';
  metaTauMethod.value = 'REML';
  metaRandomCiMethod.value = 'classic';
  metaCumulativePooled.value = 'random';
  metaCumulativeOrderVariable.value = '';
  metaCumulativeExponentiate.value = true;
  analysisResult.value = null;
  analysisError.value = '';
  analysisStatus.value = 'idle';
}
function loadMetaExample() {
  commitDatasetChange(createMetaSampleDataset());
  applyDatasetDefaults(dataset.value);
  metaEffectVariable.value = 'effect';
  metaSeVariable.value = 'se';
  metaStudyVariable.value = 'study';
  metaTauMethod.value = 'REML';
  metaTauCiMethod.value = 'QP';
  metaRandomCiMethod.value = 'classic';
  metaConfidence.value = 0.95;
  metaExponentiate.value = true;
  metaPrediction.value = true;
  analysisResult.value = null;
  analysisError.value = '';
  analysisStatus.value = 'idle';
}
function loadBinaryMetaExample() {
  commitDatasetChange(createBinaryMetaSampleDataset());
  applyDatasetDefaults(dataset.value);
  metaInputMode.value = 'binary';
  metaStudyVariable.value = 'study';
  metaBinaryMethod.value = 'MH';
  metaBinaryMeasure.value = 'OR';
  metaBinaryUseGroupSizes.value = false;
  metaBinaryAiVariable.value = 'ai';
  metaBinaryBiVariable.value = 'bi';
  metaBinaryCiVariable.value = 'ci';
  metaBinaryDiVariable.value = 'di';
  metaBinaryN1Variable.value = 'n1i';
  metaBinaryN2Variable.value = 'n2i';
  metaBinaryX1Variable.value = 'x1i';
  metaBinaryT1Variable.value = 't1i';
  metaBinaryX2Variable.value = 'x2i';
  metaBinaryT2Variable.value = 't2i';
  metaBinaryAdd.value = 0.5;
  metaBinaryTo.value = 'only0';
  metaBinaryDrop00.value = true;
  metaBinaryCorrect.value = true;
  metaBinaryLevel.value = 0.95;
  metaBinaryFlip.value = false;
  metaBinaryPlim.value = '[0.5, 3.5]';
  metaBinaryAdvancedOptionsJson.value = '{}';
  analysisResult.value = null;
  analysisError.value = '';
  analysisStatus.value = 'idle';
}
function buildGlmFormula() {
  const response = dataset.value.variables.find((v) => v.id === glmResponseVariable.value);
  if (!response) return;
  const { keyFor } = toAnalysisData(dataset.value);
  const terms = glmPredictorVariables.value
    .filter((id) => id !== response.id)
    .map((id) => {
      const variable = dataset.value.variables.find((v) => v.id === id);
      if (!variable) return null;
      const alias = keyFor(variable.id);
      return ['factor', 'text'].includes(variable.type) || ['nominal', 'ordinal'].includes(variable.role) ? 'factor(' + alias + ')' : alias;
    }).filter(Boolean);
  glmFormula.value = keyFor(response.id) + ' ~ ' + (terms.length ? terms.join(' + ') : '1');
}
function buildCoxFormula() {
  const time = dataset.value.variables.find((v) => v.id === coxTimeVariable.value);
  const status = dataset.value.variables.find((v) => v.id === coxStatusVariable.value);
  if (!time || !status) return;
  const terms = coxPredictorVariables.value.map((id) => dataset.value.variables.find((v) => v.id === id)).filter((v) => v && v.id !== coxStrataVariable.value).map(formulaAlias);
  const strata = dataset.value.variables.find((v) => v.id === coxStrataVariable.value);
  if (strata) terms.push('strata(' + formulaAlias(strata) + ')');
  coxFormula.value = 'Surv(' + formulaAlias(time) + ', ' + formulaAlias(status) + ') ~ ' + (terms.length ? terms.join(' + ') : '1');
}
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
  const executionId = background ? ++backgroundExecutionSequence : ++analysisExecutionSequence;
  const isolatedExecution = Boolean(datasetOverride);
  const comparisonSource = comparisonSourceRecord || (comparisonSourceId ? analysisHistory.value.find((record) => record.id === comparisonSourceId) : null);
  if ((comparisonSourceId || comparisonSourceRecord) && (!comparisonSource?.result || !isolatedExecution)) return;
  const executionDataset = datasetOverride || dataset.value;
  const executionSection = background ? initialTarget.section : section.value;
  const executionOptions = background
    ? structuredClone(toRaw(initialTarget.options || {}))
    : snapshotAnalysisOptions(analysisOptionRefs, toRaw);
  const getOption = (name) => executionOptions[name];
  const startingDatasetRevision = executionDataset.revision;
  const executionDependencies = createAnalysisDependencies({
    section: executionSection,
    options: executionOptions,
    dataset: executionDataset,
  });
  const executionInputSnapshot = createAnalysisInputSnapshot(executionDataset, executionDependencies);
  const startingSpecRevision = analysisSpecRevision.value;
  const isCurrentExecution = () => {
    if (background) {
      const currentBlock = analysisHistory.value.find((record) => record.id === targetRecordId);
      return isNotebookBackgroundExecutionCurrent(
        { executionId, recordId: targetRecordId },
        { executionId: backgroundExecutionSequence, recordId: currentBlock?.id, status: currentBlock?.status },
      );
    }
    if (isolatedExecution) return executionId === analysisExecutionSequence;
    return isNotebookExecutionCurrent(
      { executionId, datasetRevision: startingDatasetRevision, specRevision: startingSpecRevision },
      { executionId: analysisExecutionSequence, datasetRevision: dataset.value.revision, specRevision: analysisSpecRevision.value },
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
    const validationErrors = validateDataset(executionDataset);
    if (validationErrors.length) throw new Error(t('datasetInvalid'));
    const api = await loadRStats();
    const engineName = RSTATS_ENGINE_NAME;
    const engineVersion = RSTATS_ENGINE_VERSION;
    const studioVersion = STUDIO_VERSION;
    const executionLocale = localeOverride || locale.value;
    const rs = api.core;
    let result;
    const analysisModule = analysisRegistry[executionSection];
    if (analysisModule) {
      result = await analysisModule.run({
        executionDataset, getOption, rs, t, api, locale, executionLocale, executionSection, executionOptions,
        numericColumnVariables, forecastCompareAvailableMethods,
      });
    } else {
      throw new Error(t('comingSoon'));
    }
    result.formattedByLocale = Object.fromEntries(supportedLocales.map(({ code }) => [code, formatAnalysisResult(executionSection, result, code, api)]));
    if (!isCurrentExecution()) {
      if (!background && executionId === analysisExecutionSequence) {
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
      if (!background && executionId === analysisExecutionSequence) {
        analysisStatus.value = 'idle';
        void drainNotebookRecalculationQueue();
      }
      return;
    }
    const timestamp = new Date().toISOString();
    const savedOptions = structuredClone(executionOptions);
    const dependencies = executionDependencies;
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
        dependencies: record.dependencies, inputSnapshot: record.inputSnapshot, datasetId: record.datasetId, status: record.status, statusBeforeRun: null, fixedAtRevision: record.fixedAtRevision, staleRevision: null,
      });
    } else {
      analysisHistory.value = [record, ...analysisHistory.value];
    }
    if (!background || analysisResult.value?.id === record.id) {
      analysisResult.value = analysisHistory.value.find((item) => item.id === record.id) || record;
    }
    if (!background) analysisStatus.value = 'done';
  } catch (error) {
    if (background ? executionId !== backgroundExecutionSequence : executionId !== analysisExecutionSequence) {
      return;
    }
    const currentTarget = targetRecordId ? analysisHistory.value.find((record) => record.id === targetRecordId) : null;
    const inputsChanged = background
      ? !currentTarget || currentTarget.status !== 'running'
      : isolatedExecution
        ? false
        : dataset.value.revision !== startingDatasetRevision || analysisSpecRevision.value !== startingSpecRevision;
    if (!background) {
      analysisError.value = inputsChanged ? notebookCopy.value.changedDuringRun : (error.message || String(error));
    }
    if (targetRecordId && currentTarget) {
      const failurePatch = createNotebookFailurePatch(error.message || String(error), {
        inputsChanged,
        currentRevision: dataset.value.revision,
      });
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
  backgroundExecutionSequence += 1;
  const id = activeBackgroundRecordId;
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
  pendingNotebookRecalculationIds = mergeRecalculationQueue(pendingNotebookRecalculationIds, [id]);
  activeBackgroundRecordId = null;
}
function enqueueNotebookRecalculations(ids) {
  if (!ids?.length) return;
  pendingNotebookRecalculationIds = mergeRecalculationQueue(pendingNotebookRecalculationIds, ids);
  if (!backgroundQueueRunning && analysisStatus.value !== 'running') void drainNotebookRecalculationQueue();
}
async function drainNotebookRecalculationQueue() {
  if (backgroundQueueRunning || analysisStatus.value === 'running') {
    return;
  }
  backgroundQueueRunning = true;
  try {
    while (pendingNotebookRecalculationIds.length && analysisStatus.value !== 'running') {
      const id = pendingNotebookRecalculationIds.shift();
      const block = analysisHistory.value.find((record) => record.id === id);
      if (!block || block.fixed || block.status !== 'stale') continue;
      activeBackgroundRecordId = id;
      try {
        await runAnalysis({ targetRecordId: id, background: true });
      } catch (error) {
        const current = analysisHistory.value.find((record) => record.id === id);
        if (current?.status === 'running') {
          analysisHistory.value = replaceNotebookBlock(analysisHistory.value, id, {
            status: 'error', statusBeforeRun: null, errorMessage: error.message || String(error),
          });
        }
      } finally {
        if (activeBackgroundRecordId === id) activeBackgroundRecordId = null;
      }
    }
  } finally {
    backgroundQueueRunning = false;
    if (pendingNotebookRecalculationIds.length && analysisStatus.value !== 'running') {
      void drainNotebookRecalculationQueue();
    }
  }
}
function toggleNotebookFixed(record = analysisResult.value) {
  if (!record || record.comparisonOf || record.status === 'running' || !record.result) return;
  const fixed = !record.fixed;
  const current = analysisHistory.value.find((item) => item.id === record.id) || record;
  const resultRevision = current.resultRevision ?? current.revision;
  const datasetMatches = current.datasetId === dataset.value.id;
  const needsRefresh = !fixed && (!datasetMatches || resultRevision !== dataset.value.revision);
  const patch = {
    fixed,
    fixedAtRevision: fixed ? (resultRevision ?? dataset.value.revision) : null,
    status: needsRefresh ? 'stale' : 'latest',
    staleRevision: needsRefresh ? dataset.value.revision : null,
    statusBeforeRun: null,
    errorMessage: null,
  };
  analysisHistory.value = replaceNotebookBlock(analysisHistory.value, record.id, patch);
  if (analysisResult.value?.id === record.id) {
    analysisResult.value = analysisHistory.value.find((item) => item.id === record.id) || analysisResult.value;
  }
  if (needsRefresh && datasetMatches) enqueueNotebookRecalculations([record.id]);
}
function updateNotebookField(field, value) {
  const id = analysisResult.value?.id;
  if (!id || !['title', 'comment'].includes(field)) return;
  analysisHistory.value = updateNotebookBlock(analysisHistory.value, id, field, value);
  analysisResult.value = analysisHistory.value.find((record) => record.id === id) || null;
}
function duplicateNotebookBlock(record = analysisResult.value) {
  if (!record) return;
  const duplicated = duplicateBlock(toRaw(analysisHistory.value), record.id, { copySuffix: notebookCopy.value.copySuffix });
  if (!duplicated.block) return;
  analysisHistory.value = duplicated.blocks;
  openHistory(duplicated.block);
}
function deleteNotebookBlock(record = analysisResult.value) {
  if (!record || !window.confirm(notebookCopy.value.confirm)) return;
  if (analysisStatus.value === 'running' && analysisResult.value?.id === record.id) {
    analysisExecutionSequence += 1;
    analysisStatus.value = 'idle';
  }
  analysisHistory.value = removeNotebookBlock(analysisHistory.value, record.id);
  if (analysisResult.value?.id === record.id) {
    const next = analysisHistory.value[0] || null;
    if (next) openHistory(next);
    else {
      analysisResult.value = null;
      analysisStatus.value = 'idle';
      void drainNotebookRecalculationQueue();
    }
  }
}
function recordNotebookOrderChange() {
  notebookOrderUndo.value = [...notebookOrderUndo.value, analysisHistory.value.map((record) => record.id)].slice(-30);
  notebookOrderRedo.value = [];
}
function restoreNotebookOrder(order) {
  const byId = new Map(analysisHistory.value.map((record) => [record.id, record]));
  const restored = order.map((id) => byId.get(id)).filter(Boolean);
  const included = new Set(restored.map((record) => record.id));
  return [...restored, ...analysisHistory.value.filter((record) => !included.has(record.id))];
}
function undoNotebookOrder() {
  if (!notebookOrderUndo.value.length) return;
  const current = analysisHistory.value.map((record) => record.id);
  const previous = notebookOrderUndo.value[notebookOrderUndo.value.length - 1];
  notebookOrderUndo.value = notebookOrderUndo.value.slice(0, -1);
  notebookOrderRedo.value = [...notebookOrderRedo.value, current].slice(-30);
  analysisHistory.value = restoreNotebookOrder(previous);
}
function redoNotebookOrder() {
  if (!notebookOrderRedo.value.length) return;
  const current = analysisHistory.value.map((record) => record.id);
  const next = notebookOrderRedo.value[notebookOrderRedo.value.length - 1];
  notebookOrderRedo.value = notebookOrderRedo.value.slice(0, -1);
  notebookOrderUndo.value = [...notebookOrderUndo.value, current].slice(-30);
  analysisHistory.value = restoreNotebookOrder(next);
}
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
  analysisExecutionSequence += 1;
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
// Shared with the per-analysis settings forms (src/analyses/**/Form.vue).
provide('analysisContext', {
  ...analysisOptionState,
  dataset, locale, t, numericVariables, numericColumnVariables, categoricalVariables, nonparametricGroupCount,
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
      <div class="topbar-left"><button ref="mobileMenuButtonRef" class="mobile-menu" type="button" :aria-label="t('menu')" aria-controls="primary-navigation" :aria-expanded="mobileNavOpen" @click="openMobileNavigation">☰</button><button type="button" class="topbar-home" :aria-label="t('home')" :title="t('home')" @click="navigate('data')"><span class="topbar-brand-mark" aria-hidden="true">r</span><strong>rStats Studio</strong></button><span class="breadcrumb"><span aria-hidden="true">/</span>{{ section==='api-lab' ? t('apiLab') : t(section) }}</span></div>
      <div class="topbar-right">
        <button v-if="isDataView" type="button" class="button button-secondary history-action" :disabled="!datasetHistory.undo.length" :title="notebookCopy.undo" @click="undoDatasetEdit">{{ notebookCopy.undo }}</button>
        <button v-if="isDataView" type="button" class="button button-secondary history-action" :disabled="!datasetHistory.redo.length" :title="notebookCopy.redo" @click="redoDatasetEdit">{{ notebookCopy.redo }}</button>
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
        <Worksheet ref="worksheetRef" :dataset="dataset" :locale="locale" @change="onWorksheetChange" @select-variable="onVariableSelect" @select-range="onWorksheetRange" @reorder-variables="onVariableReorder"/>
        <nav v-if="section!=='api-lab'" class="analysis-top-nav" :aria-label="t('workspace')">
        <label class="analysis-top-search"><span class="sr-only">{{ t('searchAnalyses') }}</span><input v-model="analysisSearch" type="search" :placeholder="t('searchAnalyses')" /></label>
        <label class="analysis-top-select"><span>{{ t('analyses') }}</span><select id="analysis-top-select" :value="section" @change="navigate($event.target.value)">
          <option value="data">{{ t('data') }}</option>
          <option value="api-lab">{{ t('apiLab') }}</option>
          <optgroup v-for="group in visibleAnalysisGroups" :key="group.id" :label="group.label">
            <option v-for="item in group.methods" :key="item.id" :value="item.id">{{ t(item.id) }}</option>
          </optgroup>
        </select></label>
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
          <div class="column-overview-header"><strong>{{ t('variables') }}</strong><span>{{ dataset.variables.length }}</span></div>
          <div class="column-overview-grid">
            <ColumnOverviewItem v-for="variable in dataset.variables" :key="variable.id" :variable="variable" :rows="dataset.rows" :dataset-revision="dataset.revision" :locale="locale" :selected="selectedVariableId===variable.id" @select="onVariableSelect" />
          </div>
        </section>
        <ChartBuilder :dataset="dataset" :locale="locale" />
        <section v-if="isDataView" class="data-variable-details" :aria-hidden="settingsOpen ? 'true' : undefined" :inert="settingsOpen">
    <div class="inspector-heading"><span class="eyebrow">{{ t('inspector') }}</span><h2>{{ t('selectedVariable') }}</h2></div>
    <template v-if="selectedVariable">
      <div class="variable-symbol">ƒ</div>
      <label class="inspector-control"><span>{{ t('variableName') }}</span><input class="inspector-input" :value="selectedVariable.name" @change="handleVariableNameChange"></label>
      <p class="variable-label">{{ selectedVariable.label }}</p>
      <label class="inspector-control"><span>{{ t('type') }}</span><select :value="selectedVariable.type" @change="updateVariableType($event.target.value)"><option value="number">{{ t('numeric') }}</option><option value="integer">{{ t('integer') }}</option><option value="factor">{{ t('factor') }}</option><option value="text">{{ t('text') }}</option></select></label>
      <label class="inspector-control"><span>{{ t('role') }}</span><select :value="selectedVariable.role" @change="updateVariableRole($event.target.value)"><option value="id">{{ t('id') }}</option><option value="nominal">{{ t('nominal') }}</option><option value="ordinal">{{ t('ordinal') }}</option><option value="continuous" :disabled="!['number', 'integer'].includes(selectedVariable.type)">{{ t('continuous') }}</option></select></label>
      <div class="inspector-field"><span>{{ t('missing') }}</span><strong>{{ dataset.rows.filter((row)=>row[selectedVariable.name]===null||row[selectedVariable.name]==='').length }}</strong></div>
      <button class="button button-danger delete-variable" @click="deleteVariable" :disabled="dataset.variables.length <= 1">{{ t('deleteVariable') }}</button>
      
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
        <Worksheet :dataset="dataset" :locale="locale" @change="onWorksheetChange" @select-variable="onVariableSelect" @select-range="onWorksheetRange" @reorder-variables="onVariableReorder"/>
        <div class="analysis-column-overview">
          <div class="column-overview-header"><strong>{{ t('variables') }}</strong><span>{{ dataset.variables.length }}</span></div>
          <div class="column-overview-grid">
            <ColumnOverviewItem v-for="variable in dataset.variables" :key="variable.id" :variable="variable" :rows="dataset.rows" :dataset-revision="dataset.revision" :locale="locale" :selected="selectedVariableId===variable.id" @select="onVariableSelect" />
          </div>
        </div>
        <div v-if="selectedVariable" class="analysis-worksheet-selection">
          <strong>{{ selectedVariable.label || selectedVariable.name }}</strong><span>{{ t('columnSummary') }}</span>
          <ColumnMiniDistribution v-if="selectedVariable.role !== 'id'" :kind="['number','integer'].includes(selectedVariable.type) && selectedVariable.role==='continuous' ? 'numeric' : 'categorical'" :values="selectedVariableValues" :locale="locale" :label="selectedVariable.label || selectedVariable.name" />
        </div>
      </aside>
      <nav v-if="section!=='api-lab'" class="analysis-top-nav" :aria-label="t('workspace')">
      <label class="analysis-top-search"><span class="sr-only">{{ t('searchAnalyses') }}</span><input v-model="analysisSearch" type="search" :placeholder="t('searchAnalyses')" /></label>
      <label class="analysis-top-select"><span>{{ t('analyses') }}</span><select id="analysis-top-select" :value="section" @change="navigate($event.target.value)">
        <option value="data">{{ t('data') }}</option>
        <option value="api-lab">{{ t('apiLab') }}</option>
        <optgroup v-for="group in visibleAnalysisGroups" :key="group.id" :label="group.label">
          <option v-for="item in group.methods" :key="item.id" :value="item.id">{{ t(item.id) }}</option>
        </optgroup>
      </select></label>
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
        <button class="button button-primary run-button" :disabled="analysisStatus==='running'||!['descriptives','ttests','anova','nonparametric','correlation','multivariate','quality-control','bland-altman','regression','glm','meta','meta-regression','meta-subgroup','publication-bias','meta-influence','meta-cumulative','stationarity','decomposition','tscv','forecast-comparison','spectral-analysis','ets','arima','network-meta','frequencies','survival','coxph','cuminc'].includes(section)" @click="runAnalysis">{{ t('run') }} <span>→</span></button>
      </aside>
      <div class="results-card">
        <div class="results-heading"><div><span class="eyebrow">{{ t('output') }}</span><h2>{{ t(section) }}</h2></div><div v-if="analysisResult" class="results-actions"><button class="button button-secondary" @click="downloadResults">{{ t('download') }}</button><button class="button button-secondary" @click="copyResults">{{ t('copy') }}</button><button class="button button-secondary" @click="printResults">{{ t('printResults') }}</button></div></div>
        <div v-if="stale" class="stale-banner">{{ t('stale') }}</div><div v-if="analysisError" class="error-banner" role="alert">{{ analysisError }}</div><div v-else-if="analysisResult?.status==='error' && analysisResult.errorMessage" class="error-banner" role="alert">{{ analysisResult.errorMessage }}</div>
        <template v-if="analysisResult">
          <pre class="rstats-formatted-output">{{ analysisResult.result.formattedByLocale?.[locale] ?? analysisResult.result.formatted ?? '' }}</pre>
          <ManovaResults v-if="analysisResult.result.kind==='multivariate-manova'" :result="analysisResult.result" :locale="locale" />
          <LdaResults v-if="analysisResult.result.kind==='multivariate-lda'" :result="analysisResult.result" :locale="locale" />
          <CorrespondenceAnalysisResults v-if="analysisResult.result.kind==='multivariate-ca'" :result="analysisResult.result" :locale="locale" />
          <MdsResults v-if="analysisResult.result.kind==='multivariate-mds'" :result="analysisResult.result" :locale="locale" />
          <MultivariateResults v-if="['multivariate-pca','multivariate-cluster','multivariate-kmeans'].includes(analysisResult.result.kind)" :result="analysisResult.result" :locale="locale" />
          <section v-if="analysisResult.result.kind==='regression'" class="distribution-fit-panel regression-results-panel">
            <h3>{{ t('regression') }}</h3>
            <p>{{ t('n') }} = {{ analysisResult.result.values.nObs }} · {{ t('dfResidual') }} = {{ analysisResult.result.values.dfResidual }}</p>
            <table class="distribution-fit-table regression-coefficients-table">
              <thead><tr><th>{{ t('coefficient') }}</th><th>{{ t('estimate') }}</th><th>{{ t('stdError') }}</th><th>{{ t('ciLowerLimit') }} ({{ formatNumber(analysisResult.result.confidenceLevel * 100) }}%)</th><th>{{ t('ciUpperLimit') }} ({{ formatNumber(analysisResult.result.confidenceLevel * 100) }}%)</th><th>{{ t('tValue') }}</th><th>{{ t('pValue') }}</th></tr></thead>
              <tbody>
                <tr v-for="row in regressionCoefficientRows(analysisResult.result.values, analysisResult.result.confidenceInterval, dataset.variables)" :key="row.term">
                  <th scope="row">{{ row.name }}</th>
                  <td>{{ row.aliased ? t('notEstimable') : formatNumber(row.estimate) }}</td>
                  <td>{{ row.aliased ? '—' : formatNumber(row.stdError) }}</td>
                  <td>{{ row.aliased ? '—' : formatNumber(row.lowerCI) }}</td>
                  <td>{{ row.aliased ? '—' : formatNumber(row.upperCI) }}</td>
                  <td>{{ row.aliased ? '—' : formatNumber(row.tValue) }}</td>
                  <td>{{ row.aliased ? '—' : formatPValue(row.pValue, locale) }}</td>
                </tr>
              </tbody>
            </table>
            <table class="distribution-fit-table regression-fit-statistics">
              <tbody>
                <tr><th scope="row">{{ t('residualStandardError') }}</th><td>{{ formatNumber(analysisResult.result.values.sigma) }}</td></tr>
                <tr><th scope="row">{{ t('rSquared') }}</th><td>{{ formatNumber(analysisResult.result.values.rSquared) }}</td></tr>
                <tr><th scope="row">{{ t('adjustedRSquared') }}</th><td>{{ formatNumber(analysisResult.result.values.adjRSquared) }}</td></tr>
                <tr v-if="analysisResult.result.values.fStatistic"><th scope="row">{{ t('fStatistic') }}</th><td>{{ formatNumber(analysisResult.result.values.fStatistic.value) }} ({{ analysisResult.result.values.fStatistic.numdf }}, {{ analysisResult.result.values.fStatistic.dendf }}), {{ t('pValue') }} = {{ formatPValue(analysisResult.result.values.fPValue, locale) }}</td></tr>
              </tbody>
            </table>
            <p v-if="analysisResult.result.values.naAction">{{ t('regressionNaAction') }}: {{ analysisResult.result.values.naAction.type }}</p>
            <p v-if="analysisResult.result.values.warnings?.length">{{ analysisResult.result.values.warnings.join(' · ') }}</p>
          </section>
          <LinearRegressionResults v-if="analysisResult.result.kind==='regression'" :result="analysisResult.result" :locale="locale" />
           <EmmResults v-if="analysisResult.result.kind==='regression' && analysisResult.result.emm" :result="analysisResult.result.emm" :locale="locale" />
          <OrdinalRegressionResults v-if="analysisResult.result.kind==='ordinal-regression'" :result="analysisResult.result" :locale="locale" />
          <section v-if="analysisResult.result.kind==='frequencies'" class="distribution-fit-panel frequency-results-panel">
            <h3>{{ t('frequencies') }}</h3>
            <p class="frequency-results-summary">{{ t('validObservations') }}: {{ analysisResult.result.values.n }} · {{ t('missing') }}: {{ analysisResult.result.values.missing }}</p>
            <table class="distribution-fit-table frequency-results-table">
              <thead><tr><th>{{ t('category') }}</th><th>{{ t('count') }}</th><th>{{ t('percent') }}</th></tr></thead>
              <tbody>
                <tr v-for="item in analysisResult.result.values.rows" :key="String(item.level)">
                  <th scope="row">{{ item.level }}</th><td>{{ item.count }}</td><td>{{ formatNumber(item.percent) }}%</td>
                </tr>
              </tbody>
            </table>
          </section>
          <p v-if="analysisResult.result.randomness?.seed !== undefined" class="result-note">
            {{ notebookCopy.randomSeed }}: {{ analysisResult.result.randomness.seed }} ·
            {{ analysisResult.result.randomness.simulationUsed ? notebookCopy.seedUsed : notebookCopy.seedUnused }}
          </p>
          <section v-if="analysisResult.inputSnapshot?.dataset" class="analysis-provenance-panel analysis-report-input-panel">
            <strong>{{ t('reportInput') }}</strong>
            <p>{{ t('reportDataset') }}: {{ analysisResult.inputSnapshot.dataset.name || '—' }} · {{ t('reportRows') }}: {{ analysisResult.inputSnapshot.dataset.rows.length }}</p>
            <p>{{ t('reportVariables') }}: {{ analysisResult.inputSnapshot.dataset.variables.map((variable) => variable.label || variable.name).join(', ') }}</p>
          </section>
          <section v-if="analysisResult.engineVersion" class="analysis-provenance-panel">
            <strong>{{ t('analysisProvenance') }}</strong>
            <p>{{ t('analysisEngine') }}: {{ analysisResult.engineName }} {{ analysisResult.engineVersion }} · Studio {{ analysisResult.studioVersion }}</p>
            <p>{{ t('analysisDatasetRevision') }}: {{ analysisResult.inputRevision ?? analysisResult.revision }} · {{ t('analysisTimestamp') }}: {{ formatDate(analysisResult.updatedAt || analysisResult.createdAt) }} · {{ t('analysisLocale') }}: {{ analysisResult.locale }}</p>
          </section>
          <section v-if="analysisResult.result.kind==='anova'" class="ttest-info-panel">
            <strong>{{ t('anovaSampleInfo') }}</strong>
            <p>{{ t('n') }} = {{ analysisResult.result.sampleInfo.includedRows }} · {{ t('anovaExcludedRows') }} = {{ analysisResult.result.sampleInfo.excludedRows }} · {{ t('anovaGroupCount') }} = {{ analysisResult.result.sampleInfo.groupCount }}</p>
            <p>{{ t('missing') }}: {{ t('dependent') }} {{ analysisResult.result.sampleInfo.missingOutcome }}, {{ t('group') }} {{ analysisResult.result.sampleInfo.missingGroup }} · {{ t('invalid') }}: {{ t('dependent') }} {{ analysisResult.result.sampleInfo.invalidOutcome }}, {{ t('group') }} {{ analysisResult.result.sampleInfo.invalidGroup }}</p>
            <p>{{ t(analysisResult.result.varEqual ? 'anovaClassical' : 'anovaWelch') }} · {{ t('anovaPostHoc') }}: {{ t(analysisResult.result.postHocChoice === 'games-howell' ? 'anovaGamesHowell' : analysisResult.result.postHocChoice === 'tukey' ? 'anovaTukey' : 'none') }}</p>
          </section>
          <section v-if="analysisResult.result.kind==='anova'" class="distribution-fit-panel">
            <h3>{{ t('anovaGroupSummary') }}</h3>
            <table class="distribution-fit-table"><thead><tr><th>{{ t('group') }}</th><th>{{ t('n') }}</th><th>{{ t('mean') }}</th><th>{{ t('sd') }}</th></tr></thead>
              <tbody><tr v-for="item in analysisResult.result.groupSummary" :key="item.group"><th scope="row">{{ item.group }}</th><td>{{ item.n }}</td><td>{{ formatNumber(item.mean) }}</td><td>{{ formatNumber(item.sd) }}</td></tr></tbody>
            </table>
          </section>
          <section v-if="analysisResult.result.nonparametricInfo" class="distribution-fit-panel nonparametric-results-panel">
            <h3>{{ t(analysisResult.result.nonparametricInfo.kind==='wilcoxon' ? 'wilcoxonRankSum' : 'kruskalWallis') }}</h3>
            <table class="distribution-fit-table">
              <tbody>
                <tr><th scope="row">{{ t('nonparametricStatistic') }}</th><td>{{ analysisResult.result.values.statisticName }} = {{ formatNumber(analysisResult.result.values.statistic) }}</td></tr>
                <tr v-if="analysisResult.result.values.parameter !== undefined"><th scope="row">{{ t('degreesFreedom') }}</th><td>{{ formatNumber(analysisResult.result.values.parameter) }}</td></tr>
                <tr><th scope="row">{{ t('nonparametricPValue') }}</th><td>{{ formatPValue(analysisResult.result.values.pValue, locale) }}</td></tr>
                <tr v-if="analysisResult.result.values.estimate !== undefined"><th scope="row">{{ t('nonparametricEstimate') }}</th><td>{{ formatNumber(analysisResult.result.values.estimate) }}</td></tr>
                <tr v-if="analysisResult.result.values.confInt?.length === 2"><th scope="row">{{ t('correlationConfidenceInterval') }} ({{ formatNumber(analysisResult.result.values.confLevel * 100) }}%)</th><td>[{{ formatNumber(analysisResult.result.values.confInt[0]) }}, {{ formatNumber(analysisResult.result.values.confInt[1]) }}]</td></tr>
              </tbody>
            </table>
            <p>{{ t('ttestAlternative') }}: {{ t(analysisResult.result.values.alternative==='less' ? 'ttestLess' : analysisResult.result.values.alternative==='greater' ? 'ttestGreater' : 'ttestTwoSided') }}</p>
            <p v-if="analysisResult.result.values.warnings?.length">{{ analysisResult.result.values.warnings.join(' · ') }}</p>
            <p v-if="analysisResult.result.postHoc?.warnings?.length">{{ analysisResult.result.postHoc.warnings.join(' · ') }}</p>
          </section>
          <section v-if="analysisResult.result.nonparametricInfo" class="ttest-info-panel">
            <strong>{{ t('anovaSampleInfo') }}</strong>
            <p>{{ t('n') }} = {{ analysisResult.result.nonparametricInfo.completeRows }} / {{ analysisResult.result.nonparametricInfo.totalRows }} · {{ t('anovaGroupCount') }} = {{ analysisResult.result.nonparametricInfo.groupCount }}</p>
            <p>{{ t('nonparametricMissingRows') }} = {{ analysisResult.result.nonparametricInfo.missingRows }} · {{ t('nonparametricInvalidRows') }} = {{ analysisResult.result.nonparametricInfo.invalidRows }}</p>
            <p>{{ t(analysisResult.result.nonparametricInfo.kind==='wilcoxon' ? 'wilcoxonRankSum' : 'kruskalWallis') }}<span v-if="analysisResult.result.postHoc"> · {{ t('nonparametricPostHoc') }}: {{ t(analysisResult.result.postHoc.method==='dunn' ? 'nonparametricDunn' : analysisResult.result.postHoc.method==='conover' ? 'nonparametricConover' : 'nonparametricNemenyi') }}</span></p>
          </section>
          <section v-if="analysisResult.result.nonparametricInfo && analysisResult.result.groupSummary?.length" class="distribution-fit-panel">
            <h3>{{ t('anovaGroupSummary') }}</h3>
            <table class="distribution-fit-table"><thead><tr><th>{{ t('group') }}</th><th>{{ t('n') }}</th></tr></thead>
              <tbody><tr v-for="item in analysisResult.result.groupSummary" :key="item.group"><th scope="row">{{ item.group }}</th><td>{{ item.n }}</td></tr></tbody>
            </table>
          </section>
          <section v-if="analysisResult.result.nonparametricInfo && analysisResult.result.pairwise?.length" class="distribution-fit-panel">
            <h3>{{ t('anovaPairwise') }}</h3>
            <table class="distribution-fit-table nonparametric-pairwise-table"><thead><tr><th>{{ t('group') }} 1</th><th>{{ t('group') }} 2</th><th>{{ t('nonparametricStatistic') }}</th><th>{{ t('nonparametricPValue') }}</th></tr></thead>
              <tbody><tr v-for="(pair,index) in analysisResult.result.pairwise" :key="index"><td>{{ pair.group1 }}</td><td>{{ pair.group2 }}</td><td>{{ formatNumber(pair.statistic) }}</td><td>{{ formatPValue(pair.pValue, locale) }}</td></tr></tbody>
            </table>
          </section>
          <section v-if="analysisResult.result.correlationInfo" class="ttest-info-panel">
            <strong>{{ t('correlationSampleInfo') }}</strong>
            <p>{{ t('correlationMethod') }}: {{ t(analysisResult.result.correlationInfo.method==='pearson' ? 'correlationPearson' : analysisResult.result.correlationInfo.method==='spearman' ? 'correlationSpearman' : 'correlationKendall') }} · {{ t('correlationCompletePairs') }}: {{ analysisResult.result.correlationInfo.completePairs }} / {{ analysisResult.result.correlationInfo.totalPairs }}</p>
            <p>{{ t('correlationMissingPairs') }}: {{ analysisResult.result.correlationInfo.missingPairs }} · {{ t('correlationInvalidPairs') }}: {{ analysisResult.result.correlationInfo.invalidPairs }}</p>
          </section>
          <section v-if="analysisResult.result.correlationInfo" class="distribution-fit-panel correlation-results-panel">
            <h3>{{ t('correlationResults') }}</h3>
            <table class="distribution-fit-table">
              <tbody>
                <tr><th scope="row">{{ t('correlationEstimate') }}</th><td>{{ formatNumber(analysisResult.result.values.estimate) }}</td></tr>
                <tr><th scope="row">{{ t('correlationStatistic') }}</th><td>{{ analysisResult.result.values.statisticName }} = {{ formatNumber(analysisResult.result.values.statistic) }}</td></tr>
                <tr><th scope="row">{{ t('correlationPValue') }}</th><td>{{ formatPValue(analysisResult.result.values.pValue, locale) }}</td></tr>
                <tr v-if="analysisResult.result.values.confInt?.length === 2"><th scope="row">{{ t('correlationConfidenceInterval') }} ({{ formatNumber(analysisResult.result.correlationInfo.confLevel * 100) }}%)</th><td>[{{ formatNumber(analysisResult.result.values.confInt[0]) }}, {{ formatNumber(analysisResult.result.values.confInt[1]) }}]</td></tr>
              </tbody>
            </table>
          </section>
          <section v-if="analysisResult.result.kind==='anova' && analysisResult.result.pairwise.length" class="distribution-fit-panel">
            <h3>{{ t('anovaPairwise') }}</h3>
            <table class="distribution-fit-table"><thead><tr><th>{{ t('group') }} 1</th><th>{{ t('group') }} 2</th><th>{{ t('statistic') }}</th><th>{{ t('p') }}</th></tr></thead>
              <tbody><tr v-for="(pair,index) in analysisResult.result.pairwise" :key="index"><td>{{ pair.group1 }}</td><td>{{ pair.group2 }}</td><td>{{ formatNumber(pair.statistic) }}</td><td>{{ formatPValue(pair.pValue, locale) }}</td></tr></tbody>
            </table>
          </section>
          <section v-if="analysisResult.result.kind==='test' && analysisResult.result.testInfo" class="ttest-info-panel">
            <strong>{{ t('ttestSampleInfo') }}</strong>
            <p v-if="analysisResult.result.testInfo.mode==='oneSample'">{{ t('n') }} = {{ analysisResult.result.testInfo.sampleSizes[0] }} · {{ t('missing') }} = {{ analysisResult.result.testInfo.missing }} · {{ t('invalid') }} = {{ analysisResult.result.testInfo.invalid }}</p>
            <p v-else-if="analysisResult.result.testInfo.mode==='independent'">{{ t('ttestGroup1') }} ({{ analysisResult.result.groups[0] }}): n = {{ analysisResult.result.testInfo.sampleSizes[0] }} · {{ t('ttestGroup2') }} ({{ analysisResult.result.groups[1] }}): n = {{ analysisResult.result.testInfo.sampleSizes[1] }} · {{ t('missing') }} = {{ analysisResult.result.testInfo.missing }} · {{ t('invalid') }} = {{ analysisResult.result.testInfo.invalid }} · {{ t('ttestMissingGroupRows') }} = {{ analysisResult.result.testInfo.missingGroupRows }}</p>
            <p v-else>{{ t('ttestCompletePairs') }} = {{ analysisResult.result.testInfo.sampleSizes[0] }} · {{ t('ttestMissingPairs') }} = {{ analysisResult.result.testInfo.missingPairs }} · {{ t('ttestInvalidPairs') }} = {{ analysisResult.result.testInfo.invalidPairs }}</p>
          </section>
          <section v-if="analysisResult.result.kind==='descriptives' && analysisResult.result.values" class="missingness-panel">
            <h3>{{ t('missingnessTitle') }}</h3>
            <div class="missingness-bar" role="img" :aria-label="t('missingnessTitle') + ': ' + t('n') + ' ' + analysisResult.result.values.n + ', ' + t('missing') + ' ' + analysisResult.result.values.missing + ', ' + t('invalid') + ' ' + analysisResult.result.values.invalid">
              <span class="missingness-valid" :style="{ width: percentageWidth(analysisResult.result.values.n, analysisResult.result.values.n + analysisResult.result.values.missing + analysisResult.result.values.invalid) }"></span>
              <span class="missingness-missing" :style="{ width: percentageWidth(analysisResult.result.values.missing, analysisResult.result.values.n + analysisResult.result.values.missing + analysisResult.result.values.invalid) }"></span>
              <span class="missingness-invalid" :style="{ width: percentageWidth(analysisResult.result.values.invalid, analysisResult.result.values.n + analysisResult.result.values.missing + analysisResult.result.values.invalid) }"></span>
            </div>
            <div class="missingness-legend">
              <span><i class="missingness-valid"></i>{{ t('validObservations') }}: {{ analysisResult.result.values.n }}</span>
              <span><i class="missingness-missing"></i>{{ t('missing') }}: {{ analysisResult.result.values.missing }}</span>
              <span><i class="missingness-invalid"></i>{{ t('invalid') }}: {{ analysisResult.result.values.invalid }}</span>
            </div>
          </section>
          <div v-if="analysisResult.result.kind==='descriptives' && analysisResult.result.normality" class="worksheet-normality">
            <strong>{{ t('normalitySuiteTitle') }}</strong>
            <p>{{ t('n') }} = {{ analysisResult.result.normality.n }} · {{ t('missing') }} = {{ analysisResult.result.normality.missing }} · {{ t('invalid') }} = {{ analysisResult.result.normality.invalid }}</p>
            <div class="normality-test-grid">
              <div v-for="item in analysisResult.result.normality.tests" :key="item.id">
                <span>{{ t(item.labelKey) }}</span>
                <span v-if="item.available">{{ item.result.statisticName }} = {{ formatNumber(item.result.statistic) }} · {{ t('p') }} = {{ formatPValue(item.result.pValue, locale) }}<small v-if="item.result.warnings?.length">{{ t('normalityApproximationWarning') }}</small></span>
                <span v-else>{{ t(item.reason === 'constant' ? 'normalityConstant' : 'normalityTestSampleSize') }}</span>
              </div>
            </div>
            <p>{{ t('normalitySuiteHint') }}</p>
          </div>
          <section v-if="analysisResult.result.kind==='descriptives' && analysisResult.result.outlierTest" class="outlier-test-panel">
            <h3>{{ t('grubbsTitle') }}</h3>
            <p>{{ t('n') }} = {{ analysisResult.result.outlierTest.n }} · {{ t('missing') }} = {{ analysisResult.result.outlierTest.missing }} · {{ t('invalid') }} = {{ analysisResult.result.outlierTest.invalid }}</p>
            <template v-if="analysisResult.result.outlierTest.available">
              <p>{{ t('grubbsCandidate') }}: <strong>{{ formatNumber(analysisResult.result.outlierTest.testedValue) }}</strong></p>
              <p>G = {{ formatNumber(analysisResult.result.outlierTest.result.statistic[0]) }} · U = {{ formatNumber(analysisResult.result.outlierTest.result.statistic[1]) }} · {{ t('p') }} = {{ formatPValue(analysisResult.result.outlierTest.result.pValue, locale) }}</p>
            </template>
            <p v-else>{{ t(analysisResult.result.outlierTest.reason === 'constant' ? 'grubbsConstant' : 'grubbsSampleSize') }}</p>
            <p>{{ t('grubbsHint') }}</p>
          </section>
          <StationarityResults v-if="analysisResult.result.kind==='stationarity'" :d="analysisResult.result.d" :D="analysisResult.result.D" :frequency="analysisResult.result.frequency" :observed="analysisResult.result.observed" :missing="analysisResult.result.missing" :tests="analysisResult.result.tests" :order-name="analysisResult.result.orderName" :on-apply="applyStationarityToArima" :locale="locale" />
          <DecompositionResults v-if="analysisResult.result.kind==='decomposition'" :series="analysisResult.result.series" :result="analysisResult.result.values" :method="analysisResult.result.method" :frequency="analysisResult.result.frequency" :order-name="analysisResult.result.orderName" :locale="locale" />
          <SpectrumResults v-if="analysisResult.result.kind==='spectral-analysis'" :result="analysisResult.result" :locale="locale" />
          <ForecastComparisonResults v-if="analysisResult.result.kind==='forecast-comparison'" :result="analysisResult.result" :locale="locale" />
          <TsCvResults v-if="analysisResult.result.kind==='tscv'" :accuracy="analysisResult.result.accuracyByHorizon" :errors="analysisResult.result.errors" :initial-window="analysisResult.result.initialWindow" :horizon="analysisResult.result.horizon" :model="analysisResult.result.model" :family="analysisResult.result.family" :mode="analysisResult.result.arimaMode" :order-name="analysisResult.result.orderName" :locale="locale" />
          <EtsResults v-if="analysisResult.result.kind==='ets'" :fit="analysisResult.result.values" :forecast="analysisResult.result.forecast" :plot-data="analysisResult.result.plotData" :diagnostics="analysisResult.result.diagnostics" :order-name="analysisResult.result.orderName" :locale="locale" />
          <ArimaResults v-if="analysisResult.result.kind==='arima'" :fit="analysisResult.result.values" :forecast="analysisResult.result.forecast" :plot-data="analysisResult.result.plotData" :diagnostics="analysisResult.result.diagnostics" :order-name="analysisResult.result.orderName" :locale="locale" />
          <MetaCumulativeResults v-if="analysisResult.result.kind==='meta-cumulative'" :overall="analysisResult.result.values" :cumulative="analysisResult.result.cumulative" :study-labels="analysisResult.result.studyLabels" :pooled="analysisResult.result.pooled" :exponentiate="analysisResult.result.exponentiate" :order-name="analysisResult.result.orderName" :locale="locale" />
          <MetaInfluenceResults v-if="analysisResult.result.kind==='meta-influence'" :overall="analysisResult.result.values" :influence="analysisResult.result.influence" :baujat-plot-data="analysisResult.result.baujatPlotData" :study-labels="analysisResult.result.studyLabels" :pooled="analysisResult.result.pooled" :exponentiate="analysisResult.result.exponentiate" :locale="locale" />
          <PublicationBiasResults v-if="analysisResult.result.kind==='publication-bias'"  :test="analysisResult.result.values" :trimfill="analysisResult.result.trimfill" :method="analysisResult.result.method" :exponentiate="analysisResult.result.exponentiate" :locale="locale" />
          <MetaSubgroupResults v-if="analysisResult.result.kind==='meta-subgroup'" :fit="analysisResult.result.values" :subgroup-name="analysisResult.result.subgroupName" :exponentiate="analysisResult.result.exponentiate" :locale="locale" />
          <MetaRegressionResults v-if="analysisResult.result.kind==='meta-regression'" :fit="analysisResult.result.values" :moderator-name="analysisResult.result.moderatorName" :exponentiate="analysisResult.result.exponentiate" :locale="locale" />
          <NetworkMetaResults v-if="analysisResult.result.kind==='network-meta'" :fit="analysisResult.result.values" :graph-data="analysisResult.result.graphData" :ranking="analysisResult.result.ranking" :split="analysisResult.result.split" :league="analysisResult.result.league" :small-values="analysisResult.result.smallValues" :exponentiate="analysisResult.result.exponentiate" :locale="locale" />
          <MetaAnalysisResults v-if="analysisResult.result.kind==='meta'" :fit="analysisResult.result.values" :forest-data="analysisResult.result.forestData" :funnel-data="analysisResult.result.funnelData" :exponentiate="analysisResult.result.exponentiate" :locale="locale" />
          <LabbePlotResults v-if="analysisResult.result.kind==='meta-binary'" :fit="analysisResult.result.values" :plot-data="analysisResult.result.plotData" :locale="locale" />
          <QualityControlResults v-if="analysisResult.result.kind==='quality-control'" :chart-type="analysisResult.result.chartType" :qcc-type="analysisResult.result.qccType" :fit="analysisResult.result.values" :plot-data="analysisResult.result.plotData" :capability="analysisResult.result.capability" :capability-error="analysisResult.result.capabilityError" :locale="locale" />
          <BlandAltmanResults v-if="analysisResult.result.kind==='bland-altman'" :fit="analysisResult.result.values" :plot-data="analysisResult.result.plotData" :locale="locale" />
          <GlmResults v-if="analysisResult.result.kind==='glm'" :fit="analysisResult.result.fit" :summary="analysisResult.result.values" :confint="analysisResult.result.confint" :confint-error="analysisResult.result.confintError" :anova="analysisResult.result.anova" :anova-error="analysisResult.result.anovaError" :calibration-data="analysisResult.result.calibrationData" :calibration-smooth="analysisResult.result.calibrationSmooth" :locale="locale" />
          <CoxphForestPlot v-if="analysisResult.result.kind==='coxph' && analysisResult.result.plotData" :plot-data="analysisResult.result.plotData" :conf-level="analysisResult.result.confLevel" :locale="locale" />
          <CoxphZphDiagnostics v-if="analysisResult.result.kind==='coxph'" :diagnostics="analysisResult.result.phDiagnostics" :error="analysisResult.result.phDiagnosticError" :locale="locale" />
          <SurvivalPlot v-else-if="analysisResult.result.kind==='cuminc' && analysisResult.result.plotData" :plot-data="analysisResult.result.plotData" :fit="analysisResult.result.plotFit" :locale="locale" fun="event" title-key="cumincCurve" x-label-key="survivalTime" y-label-key="cumulativeIncidence" summary-title-key="cumincCurves" :show-censor-hint="false" :show-risk-table="false" :show-summary-counts="false" :show-summary-table="false" :show-confidence-band="false" />
          <SurvivalPlot v-else-if="analysisResult.result.kind==='survival' && analysisResult.result.plotData" :plot-data="analysisResult.result.plotData" :table-data="analysisResult.result.tableData" :fit="analysisResult.result.values" :locale="locale" :fun="analysisResult.result.fun" :conf-level="analysisResult.result.confLevel" />
          <AnalysisDiagnostics v-else-if="analysisResult.result.plotData && !['bland-altman','quality-control','ordinal-regression'].includes(analysisResult.result.kind)" :plot-data="analysisResult.result.plotData" :locale="locale" />
          <SurvivalPlot v-if="analysisResult.result.kind==='coxph' && analysisResult.result.adjustedSurvival" :plot-data="analysisResult.result.adjustedSurvival.plotData" :fit="analysisResult.result.adjustedSurvival.fit" :locale="locale" :conf-level="analysisResult.result.adjustedSurvival.confLevel" title-key="coxAdjustedSurvivalCurve" summary-title-key="coxAdjustedSurvivalSummary" summary-label-key="coxProfileName" :show-censor-hint="false" :show-risk-table="false" :show-summary-counts="false" />
          <p v-else-if="analysisResult.result.kind==='coxph' && analysisResult.result.adjustedSurvivalError" class="field-hint cox-adjusted-survival-unavailable">{{ analysisResult.result.adjustedSurvivalError }}</p>
          <div v-if="analysisResult.result.kind==='cuminc'" class="cuminc-result-details">
            <section>
              <h3>{{ t('cumincCurves') }}</h3>
              <div class="table-scroll"><table class="result-table"><thead><tr><th>{{ t('cumincGroup') }}</th><th>{{ t('cumincCause') }}</th><th>{{ t('lastObservedTime') }}</th><th>{{ t('cumulativeIncidence') }}</th><th>{{ t('standardError') }}</th></tr></thead><tbody><tr v-for="row in analysisResult.result.curveSummaries" :key="row.group"><td>{{ row.stratum }}</td><td>{{ row.cause }}</td><td>{{ formatNumber(row.x) }}</td><td>{{ formatNumber(row.y) }}</td><td>{{ formatNumber(row.se) }}</td></tr></tbody></table></div>
            </section>
            <section v-if="analysisResult.result.tests.length">
              <h3>{{ t('grayTests') }}</h3>
              <div class="table-scroll"><table class="result-table"><thead><tr><th>{{ t('cumincCause') }}</th><th>{{ t('chiSquare') }}</th><th>{{ t('degreesFreedom') }}</th><th>{{ t('pValue') }}</th></tr></thead><tbody><tr v-for="test in analysisResult.result.tests" :key="test.cause"><td>{{ test.cause }}</td><td>{{ formatNumber(test.stat) }}</td><td>{{ test.df }}</td><td>{{ formatPValue(test.pValue, locale) }}</td></tr></tbody></table></div>
            </section>
            <section v-if="analysisResult.result.timepoints">
              <h3>{{ t('cumincTimepoints') }}</h3>
              <div class="table-scroll"><table class="result-table"><thead><tr><th>{{ t('curve') }}</th><th v-for="time in analysisResult.result.timepoints.times" :key="time">{{ formatNumber(time) }}</th></tr></thead><tbody><tr v-for="(name, index) in analysisResult.result.timepoints.curveNames" :key="name"><th>{{ name }}</th><td v-for="(estimate, timeIndex) in analysisResult.result.timepoints.est[index]" :key="timeIndex">{{ formatNumber(estimate) }}</td></tr></tbody></table></div>
              <h4>{{ t('cumincVariance') }}</h4>
              <div class="table-scroll"><table class="result-table"><thead><tr><th>{{ t('curve') }}</th><th v-for="time in analysisResult.result.timepoints.times" :key="time">{{ formatNumber(time) }}</th></tr></thead><tbody><tr v-for="(name, index) in analysisResult.result.timepoints.curveNames" :key="name"><th>{{ name }}</th><td v-for="(variance, timeIndex) in analysisResult.result.timepoints.var[index]" :key="timeIndex">{{ formatNumber(variance) }}</td></tr></tbody></table></div>
            </section>
          </div>
          <SurvivalComparison v-if="analysisResult.result.kind==='survival' && analysisResult.result.comparison" :comparison="analysisResult.result.comparison" :rho="analysisResult.result.rho" :locale="locale" />
          <p v-if="analysisResult.result.kind==='survival' && analysisResult.result.comparisonUnavailable" class="field-hint">{{ analysisResult.result.comparisonUnavailableReason }}</p>
          <div class="result-note">{{ t('resultWarning') }}</div>
        </template>
        <div v-else-if="!analysisError" class="empty-state"><div class="empty-icon">∑</div><strong>{{ t('ready') }}</strong><p>{{ t('noResult') }}</p></div>
      </div>
    </section>
    <div v-if="isDataView" class="mobile-inspector"><strong>{{ t('inspector') }}</strong><span v-if="selectedVariable">{{ selectedVariable.name }} · {{ t(selectedVariable.type) }}</span></div>
    <footer class="app-footer"><span>rStats Studio · 0.2.0</span><span>MIT License · <a href="https://github.com/numero-uno-jpn/rStats-Studio">Source</a></span></footer>
  </main>
  <div v-if="notebookOpen" class="notebook-mobile-scrim" @click="closeNotebookPanel(true)"></div>
  <aside v-if="section!=='api-lab'" id="research-notebook" ref="notebookInspectorRef" tabindex="-1" class="inspector notebook-inspector" data-history-pane-host :aria-hidden="(notebookDrawerViewport && !notebookOpen) || Boolean(pendingDataset) || settingsOpen ? 'true' : undefined" :inert="(notebookDrawerViewport && !notebookOpen) || Boolean(pendingDataset) || settingsOpen" :aria-label="notebookCopy.heading" :class="{'notebook-open':notebookOpen}">
    <div class="inspector-heading"><span class="eyebrow">rStats Studio</span><h2>{{ notebookCopy.heading }}</h2></div>
    <div class="notebook-order-controls">
      <button type="button" :disabled="!notebookOrderUndo.length" :aria-label="notebookCopy.undo" :title="notebookCopy.undo" @click="undoNotebookOrder">{{ notebookCopy.undo }}</button>
      <button type="button" :disabled="!notebookOrderRedo.length" :aria-label="notebookCopy.redo" :title="notebookCopy.redo" @click="redoNotebookOrder">{{ notebookCopy.redo }}</button>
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
      <div class="settings-section"><h3>{{ t('displaySettings') }}</h3><label class="settings-language" for="settings-locale">{{ t('language') }}<select id="settings-locale" :value="locale" @change="setLocale($event.target.value)"><option v-for="item in supportedLocales" :key="item.code" :value="item.code">{{ item.label }}</option></select></label><p class="settings-hint">{{ t('settingsLanguageHint') }}</p></div>
      <div class="dialog-actions"><button type="button" class="button button-primary" @click="closeSettings(true)">{{ t('closeSettings') }}</button></div>
    </section>
  </div>
<div v-if="isDataView || section!=='api-lab'" class="pane-resizer right-pane-resizer" role="separator" tabindex="0" aria-orientation="vertical" :aria-valuemin="260" :aria-valuemax="460" :aria-valuenow="paneSizes.right" :aria-label="paneResizeLabels.right" @pointerdown="startPaneResize('right',$event)" @keydown="resizePaneWithKeyboard('right',$event)"></div>
<ReportBuilder :open="reportBuilderOpen" :reports="reportDrafts" :blocks="analysisHistory" :dataset="dataset" :locale="locale" @close="reportBuilderOpen=false" @save="saveReportDrafts" />
</div>
</template>