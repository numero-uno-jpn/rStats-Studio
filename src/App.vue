<script setup>
import { computed, defineAsyncComponent, nextTick, onBeforeUnmount, onMounted, ref, toRaw, watch } from 'vue';
import Worksheet from './components/Worksheet.vue';
import ColumnMiniDistribution from './components/ColumnMiniDistribution.vue';
import ColumnOverviewItem from './components/ColumnOverviewItem.vue';
import AnalysisVariablePicker from './components/AnalysisVariablePicker.vue';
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
import { createSampleDataset, createMetaSampleDataset, createBinaryMetaSampleDataset, createMetaRegressionSampleDataset, createMetaSubgroupSampleDataset, createArimaSampleDataset, createArimaXregSampleDataset, createArimaXregFutureValues, createEtsSampleDataset, createSpectrumSampleDataset, createCrostonSampleDataset, createTslmSampleDataset, createNetworkMetaSampleDataset, getNumericValues } from './data/sample.js';
import { createTranslator, supportedLocales } from './i18n/messages.js';
import { serializeCsv, serializeTsv } from './data/csv.js';
import { readDataFile } from './services/rstats-io.js';
import { validateDataset } from './data/validation.js';
import { toAnalysisData } from './services/analysisData.js';
import { buildFrequencyTable } from './services/frequencies.js';
import { RSTATS_ENGINE_NAME, RSTATS_ENGINE_VERSION, STUDIO_VERSION, loadRStats, loadRStatsArea, loadRStatsPlot, loadRStatsTimeSeries, runGrubbsOutlierTest, runNormalitySuite, summarize } from './services/rstats.js';
import { formatPValue } from './services/statistical-format.js';
import { runTTestAnalysis } from './services/ttest-analysis.js';
import { runAnovaAnalysis } from './services/anova-analysis.js';
import { runCorrelationAnalysis } from './services/correlation-analysis.js';
import { runNonparametricAnalysis } from './services/nonparametric-analysis.js';
import { runMultivariateAnalysis, formatMultivariateSummary } from './services/multivariate-analysis.js';
import { createAnalysisExport } from './services/analysis-export.js';
import { createAnalysisInputSnapshot } from './services/analysis-input-snapshot.js';
import { compareAnalysisResults } from './services/analysis-comparison.js';
import { createAnalysisSeed, isValidAnalysisSeed } from './services/analysis-seed.js';
import { createProjectSnapshot, parseProjectSnapshot } from './services/project-file.js';
import { analysisCatalogue, searchAnalysisCatalogue } from './data/analysis-catalogue.js';
import { createNotebookFailurePatch, duplicateNotebookBlock as duplicateBlock, isNotebookBackgroundExecutionCurrent, isNotebookExecutionCurrent, moveNotebookBlock as moveBlock, normalizeNotebookBlocksOnLoad, removeNotebookBlock, replaceNotebookBlock, restoreAnalysisOptions, snapshotAnalysisOptions, updateNotebookBlock } from './services/notebook.js';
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
const analysisVariable = ref('score');
const outcomeVariable = ref('score');
const groupVariable = ref('group');
const predictorVariable = ref('age');
const cumincTimeVariable = ref('followup');
const cumincStatusVariable = ref('event');
const cumincGroupVariable = ref('');
const cumincStrataVariable = ref('');
const cumincCencode = ref('0');
const cumincRho = ref(0);
const cumincTimes = ref('');
const survivalTimeVariable = ref('followup');
const survivalStatusVariable = ref('event');
const survivalGroupVariable = ref('group');
const survivalFun = ref('surv');
const survivalRho = ref(0);
const survivalCtype = ref(1);
const survivalStype = ref(1);
const survivalRobust = ref('auto');
const survivalRmean = ref('common');
const survivalRmeanLimit = ref(0);
const survivalConfType = ref('log');
const survivalConfInt = ref(0.95);
const survivalScale = ref(1);
const survivalStartVariable = ref('');
const survivalIdVariable = ref('');
const survivalWeightsVariable = ref('');
const coxTimeVariable = ref('followup');
const coxStatusVariable = ref('event');
const coxPredictorVariables = ref(['age']);
const coxStrataVariable = ref('group');
const coxFormula = ref('Surv(v5, v6) ~ v3 + strata(v2)');
const coxTies = ref('efron');
const coxConfLevel = ref(0.95);
const coxRobust = ref(false);
const coxZphTransform = ref('km');
const coxZphGlobal = ref(true);
const coxSurvivalProfiles = ref([]);
const coxSurvivalConfType = ref('log');
const coxSurvivalConfInt = ref(0.95);
const coxSurvivalTimes = ref('');
const glmResponseVariable = ref('score');
const glmPredictorVariables = ref(['age']);
const glmFamily = ref('gaussian');
const glmLink = ref('identity');
const glmQuasiVariance = ref('constant');
const glmTheta = ref(1);
const glmPower = ref(0.5);
const glmFormula = ref('v4 ~ v3');
const glmWeights = ref('');
const glmOffset = ref('');
const glmNaAction = ref('omit');
const glmStart = ref('');
const glmEpsilon = ref(1e-8);
const glmMaxit = ref(25);
const glmFactorContrast = ref('contr.treatment');
const glmLevels = ref('');
const glmShowConfint = ref(true);
const glmConfidence = ref(0.95);
const glmConfintTest = ref('LRT');
const glmShowAnova = ref(true);
const glmAnovaTest = ref('default');
const glmDispersion = ref('');
const blandAltmanXVariable = ref('score');
const blandAltmanYVariable = ref('followup');
const blandAltmanTwo = ref(1.96);
const blandAltmanMode = ref(1);
const blandAltmanConfLevel = ref(0.95);
const blandAltmanCiMethod = ref('package');
const qualityValueVariable = ref('score');
const qualityChartType = ref('shewhart');
const qualitySubgroupVariable = ref('');
const qualityQccType = ref('xbar.one');
const qualitySizeVariable = ref('');
const qualityNewDataVariable = ref('');
const qualityNewSizeVariable = ref('');
const qualityLSL = ref('');
const qualityUSL = ref('');
const qualityTarget = ref('');
const qualityCapabilityConfidence = ref(0.95);
const qualityStdDev = ref('');
const qualityStdDevValue = ref('');
const qualityLimits = ref('');
const qualityConfidenceLevel = ref('');
const qualityCenter = ref('');
const qualityNSigmas = ref(3);
const qualityRunLength = ref(7);
const qualityK = ref(2);
const qualityHeadStart = ref(0);
const qualityDecisionInterval = ref(5);
const qualitySeShift = ref(1);
const qualityLambda = ref(0.2);
watch(qualitySubgroupVariable, (value) => {
  if (value && qualityQccType.value === 'xbar.one') qualityQccType.value = 'xbar';
  if (!value && !['xbar.one', 'g'].includes(qualityQccType.value)) qualityQccType.value = 'xbar.one';
});
watch(qualityChartType, (value) => {
  if (value !== 'shewhart') {
    qualitySubgroupVariable.value = '';
    qualitySizeVariable.value = '';
    qualityQccType.value = 'xbar.one';
    if (['UWAVE-R', 'UWAVE-SD', 'MVLUE-R', 'MVLUE-SD', 'RMSDF'].includes(qualityStdDev.value)) qualityStdDev.value = '';
  }
});
const metaEffectVariable = ref('');
const metaSeVariable = ref('');
const metaStudyVariable = ref('');
const metaInputMode = ref('continuous');
const metaBinaryMethod = ref('MH');
const metaBinaryMeasure = ref('OR');
const metaBinaryUseGroupSizes = ref(false);
const metaBinaryAiVariable = ref('');
const metaBinaryBiVariable = ref('');
const metaBinaryCiVariable = ref('');
const metaBinaryDiVariable = ref('');
const metaBinaryN1Variable = ref('');
const metaBinaryN2Variable = ref('');
const metaBinaryX1Variable = ref('');
const metaBinaryT1Variable = ref('');
const metaBinaryX2Variable = ref('');
const metaBinaryT2Variable = ref('');
const metaBinaryAdd = ref(0.5);
const metaBinaryTo = ref('only0');
const metaBinaryDrop00 = ref(true);
const metaBinaryCorrect = ref(true);
const metaBinaryLevel = ref(0.95);
const metaBinaryFlip = ref(false);
const metaBinaryPlim = ref('[0.5, 3.5]');
const metaBinaryAdvancedOptionsJson = ref('{}');
const metaModeratorVariable = ref('');
const metaRegExponentiate = ref(false);
const metaSubgroupVariable = ref('');
const metaSubgroupTauCommon = ref(false);
const metaSubgroupExponentiate = ref(false);
const metaBiasMethod = ref('Egger');
const metaBiasTrimfill = ref(true);
const metaBiasSide = ref('auto');
const metaBiasMaxiter = ref(100);
const metaBiasExponentiate = ref(true);
const metaInfluencePooled = ref('common');
const metaInfluenceExponentiate = ref(false);
const metaCumulativePooled = ref('random');
const metaCumulativeOrderVariable = ref('');
const metaCumulativeExponentiate = ref(false);
const stationValueVariable = ref('');
const stationOrderVariable = ref('');
const stationFrequency = ref(12), stationAlpha = ref(0.05), stationDMax = ref(2), stationDType = ref('level'), stationDTest = ref('kpss');
const stationDSeasonalTest = ref('seas'), stationDSeasonalMax = ref(1);
const decompValueVariable = ref('');
const decompOrderVariable = ref('');
const decompMethod = ref('mstl');
const decompFrequency = ref(12), decompSWindow = ref('11');
const decompRobust = ref(false), decompSDegree = ref(0), decompTDegree = ref(1), decompLDegree = ref('auto');
const decompTWindow = ref(''), decompLWindow = ref(''), decompSJump = ref(''), decompTJump = ref(''), decompLJump = ref('');
const decompInner = ref(''), decompOuter = ref('');
const tscvFamily = ref('ets');
const spectrumSeriesVariables = ref(['signalA','signalB']);
const spectrumMethod = ref('pgram'), spectrumFrequency = ref(12), spectrumTaper = ref(0.1), spectrumPad = ref(0), spectrumFast = ref(true), spectrumDemean = ref(false), spectrumDetrend = ref(true);
const spectrumNaAction = ref('fail'), spectrumLogY = ref(false), spectrumCpgramEnabled = ref(true);
const spectrumSmoothingMode = ref('spans'), spectrumSpans = ref('3,3'), spectrumKernelType = ref('modified.daniell'), spectrumKernelM = ref('1,1'), spectrumKernelR = ref(2), spectrumKernelCoefficients = ref('0.5,0.25');
const spectrumArMethod = ref('yule-walker'), spectrumArOrder = ref(''), spectrumNFreq = ref(256);
const forecastCompareDefaultMethods = ['meanf','rwf','naive','snaive','ses','holt','hw','thetaf','stlf','tslm'];
const forecastCompareAvailableMethods = [...forecastCompareDefaultMethods,'ets','arima','auto-arima','croston','croston-sba','croston-sbj'];
const forecastCompareModels = ref([...forecastCompareDefaultMethods]);
const forecastCompareValueVariable = ref(''), forecastCompareOrderVariable = ref('');
const forecastCompareFrequency = ref(12), forecastCompareHorizon = ref(3), forecastCompareInitialWindow = ref(30), forecastCompareLevel = ref(95);
const forecastCompareReference = ref('naive'), forecastCompareAlternative = ref('two.sided'), forecastComparePower = ref(2);
const forecastCompareCrostonAlpha = ref(0.1);
const forecastCompareXregVariables = ref([]), forecastCompareFutureXreg = ref('');
const forecastCompareTslmTrend = ref(true), forecastCompareTslmSeason = ref(true);
const forecastCompareDrift = ref(false);
const forecastCompareSesInitial = ref('optimal'), forecastCompareSesAlpha = ref('');
const forecastCompareHoltInitial = ref('optimal'), forecastCompareHoltDamped = ref(false), forecastCompareHoltExponential = ref(false);
const forecastCompareHwInitial = ref('optimal'), forecastCompareHwSeasonal = ref('additive'), forecastCompareHwDamped = ref(false);
const tscvArimaP = ref(1), tscvArimaD = ref(1), tscvArimaQ = ref(0);
const tscvArimaSeasonalP = ref(0), tscvArimaSeasonalD = ref(0), tscvArimaSeasonalQ = ref(0);
const tscvArimaMethod = ref('CSS-ML'), tscvIncludeMean = ref(true), tscvIncludeDrift = ref(false);
const tscvArimaMode = ref('manual');
const tscvAutoIc = ref('aicc'), tscvAutoStepwise = ref(true), tscvAutoNmodels = ref(10), tscvAutoApproximation = ref(true);
const tscvAutoMaxP = ref(2), tscvAutoMaxQ = ref(2), tscvAutoMaxSeasonalP = ref(0), tscvAutoMaxSeasonalQ = ref(0), tscvAutoMaxOrder = ref(3);
const tscvAutoMaxD = ref(2), tscvAutoMaxSeasonalD = ref(1), tscvAutoTest = ref('kpss'), tscvAutoSeasonalTest = ref('seas'), tscvAutoAlpha = ref(0.05);
const tscvAutoStationary = ref(false), tscvAutoAllowMean = ref(true), tscvAutoAllowDrift = ref(true);
const tscvValueVariable = ref('');
const tscvOrderVariable = ref('');
const tscvFrequency = ref(12), tscvHorizon = ref(4), tscvInitialWindow = ref(24);
const tscvModel = ref('ZZN'), tscvDamped = ref('no'), tscvIc = ref('aicc');
const tscvAdditiveOnly = ref(false), tscvRestrict = ref(true), tscvLambda = ref('');
const etsValueVariable = ref('');
const etsOrderVariable = ref('');
const etsModel = ref('ZZN');
const etsModelChoices = ['A','M','Z'].flatMap((error) => ['A','M','N','Z'].flatMap((trend) => ['A','M','N','Z'].map((season) => error + trend + season)));
const etsDamped = ref('auto');
const etsFrequency = ref(12), etsHorizon = ref(12), etsLevel = ref(95);
const etsIc = ref('aicc'), etsLambda = ref('');
const etsAlpha = ref(''), etsBeta = ref(''), etsGamma = ref(''), etsPhi = ref('');
const etsAdditiveOnly = ref(false), etsAllowMultiplicativeTrend = ref(false), etsRestrict = ref(true);
const etsOptCrit = ref('lik'), etsNmse = ref(3);
const etsNpaths = ref(''), etsSeed = ref(''), etsForecastBiasAdj = ref(false);
const arimaValueVariable = ref('');
const arimaOrderVariable = ref('');
const arimaP = ref(1), arimaD = ref(1), arimaQ = ref(0);
const arimaSeasonalP = ref(0), arimaSeasonalD = ref(1), arimaSeasonalQ = ref(1);
const arimaFrequency = ref(12), arimaHorizon = ref(12), arimaLevel = ref(95);
const arimaMethod = ref('CSS-ML'), arimaIncludeMean = ref(true), arimaIncludeDrift = ref(false);
const arimaLambda = ref('none'), arimaBiasAdj = ref(false);
const arimaMode = ref('manual');
const arimaApproximation = ref(false), arimaSeasonal = ref(true), arimaAlpha = ref(0.05);
const arimaStartP = ref(2), arimaStartQ = ref(2), arimaStartSeasonalP = ref(1), arimaStartSeasonalQ = ref(1);
const arimaAutoD = ref(''), arimaAutoSeasonalD = ref(''), arimaIncludeConstant = ref('auto');
const arimaIc = ref('aicc'), arimaStepwise = ref(true), arimaNmodels = ref(94);
const arimaMaxP = ref(5), arimaMaxQ = ref(5), arimaMaxSeasonalP = ref(2), arimaMaxSeasonalQ = ref(2), arimaMaxOrder = ref(5);
const arimaMaxD = ref(2), arimaMaxSeasonalD = ref(1), arimaTest = ref('kpss'), arimaSeasonalTest = ref('seas');
const arimaStationary = ref(false), arimaAllowMean = ref(true), arimaAllowDrift = ref(true);
const metaTauMethod = ref('REML');
const metaTauCiMethod = ref('QP');
const metaRandomCiMethod = ref('classic');
const metaConfidence = ref(0.95);
const metaExponentiate = ref(false);
const metaPrediction = ref(true);
const networkTreatment1Variable = ref('');
const networkTreatment2Variable = ref('');
const networkReferenceGroup = ref('');
const networkConfidence = ref(0.95);
const networkSmallValues = ref('desirable');
const networkExponentiate = ref(false);
const networkTreatments = computed(() => {
  const a = dataset.value.variables.find((v) => v.id === networkTreatment1Variable.value);
  const b = dataset.value.variables.find((v) => v.id === networkTreatment2Variable.value);
  if (!a || !b) return [];
  return [...new Set(dataset.value.rows.flatMap((row) => [row[a.name], row[b.name]]).filter((value) => value !== null && value !== '').map(String))].sort();
});
watch(networkTreatments, (treatments) => {
  if (!treatments.includes(networkReferenceGroup.value)) networkReferenceGroup.value = treatments[0] ?? '';
});
const glmLinkChoicesByFamily = {
  gaussian: ['identity', 'log', 'inverse'],
  quasi: ['identity', 'logit', 'probit', 'cloglog', 'inverse', 'log', '1/mu^2', 'sqrt', 'power'],
  'negative.binomial': ['log', 'sqrt', 'identity', 'power'], 
  binomial: ['logit', 'probit', 'cauchit', 'log', 'cloglog'],
  quasibinomial: ['logit', 'probit', 'cauchit', 'log', 'cloglog'],
  poisson: ['log', 'identity', 'sqrt'],
  quasipoisson: ['log', 'identity', 'sqrt'],
  Gamma: ['inverse', 'identity', 'log'],
  'inverse.gaussian': ['1/mu^2', 'inverse', 'identity', 'log'],
};
const glmLinkChoices = computed(() => glmLinkChoicesByFamily[glmFamily.value] || ['identity']);
watch(glmFamily, (family) => {
  const choices = glmLinkChoicesByFamily[family] || ['identity'];
  if (!choices.includes(glmLink.value)) glmLink.value = choices[0];
});
const frequencyVariable = ref('group');
const multivariateMethod = ref('pca');
const multivariateVariables = ref(['age', 'score']);
const multivariateCenter = ref(true), multivariateScale = ref(false);
const multivariateRank = ref(''), multivariateTol = ref('');
const multivariatePC1 = ref(1), multivariatePC2 = ref(2), multivariatePlotScale = ref(1), multivariatePcBiplot = ref(false);
const multivariateDistance = ref('euclidean'), multivariateMinkowskiP = ref(2), multivariateLinkage = ref('complete');
const multivariateClusters = ref('3'), multivariateHeight = ref(''), multivariateMembers = ref('');
const multivariateLabelVariable = ref(''), multivariateHang = ref(0.1);
const multivariateDiag = ref(false), multivariateUpper = ref(false);
const multivariateSilhouette = ref(true);
const multivariateKmeansCenters = ref(3), multivariateKmeansAlgorithm = ref('Hartigan-Wong');
const multivariateKmeansIterMax = ref(10), multivariateKmeansNstart = ref(1), multivariateSeed = ref('');
const multivariateKmeansX = ref('age'), multivariateKmeansY = ref('score');
const multivariateResponses = ref(['age', 'score']), multivariatePredictors = ref(['group']);
const multivariateManovaTol = ref('1e-7'), multivariateManovaNaAction = ref('omit'), multivariateManovaIntercept = ref(false);
const multivariateLdaGrouping = ref('group'), multivariateLdaPredictors = ref(['age', 'score']);
const multivariateLdaTol = ref('1e-4'), multivariateLdaPrior = ref(''), multivariateLdaNaAction = ref('omit');
const multivariateLdaDimen = ref(''), multivariateLdaCV = ref(false), multivariateLdaNewdata = ref('');
const multivariateCaRows = ref('group'), multivariateCaColumns = ref('event');
const multivariateCaNaAction = ref('omit'), multivariateCaDimensions = ref(1), multivariateCaCoordinateType = ref('symmetric');
const multivariateCaSupRows = ref(''), multivariateCaSupColumns = ref(''), multivariateCaAxis1 = ref(1), multivariateCaAxis2 = ref('');
const multivariateMdsDimensions = ref(2), multivariateMdsDistance = ref('euclidean'), multivariateMdsMinkowskiP = ref(2), multivariateMdsAdd = ref(false), multivariateMdsXRet = ref(false);
const method = ref('welch');
const ttestMode = ref('independent');
const pairedVariable = ref('');
const ttestMu = ref(0);
const ttestAlternative = ref('two.sided');
const ttestConfidence = ref(0.95);
const anovaVarEqual = ref(false);
const anovaPostHoc = ref('games-howell');
const correlationMethod = ref('pearson');
const regressionConfidence = ref(0.95);
const regressionFormula = ref('');
const regressionWeights = ref('');
const regressionNaAction = ref('omit');
const regressionContrasts = ref({});
const regressionLevels = ref({});
const regressionEmmEnabled = ref(false);
const regressionEmmVariables = ref([]);
const regressionEmmByVariable = ref('');
const regressionEmmWeights = ref('equal');
const regressionEmmLevel = ref(0.95);
const regressionEmmType = ref('link');
const regressionEmmAdjust = ref('none');
const regressionEmmComparisons = ref(false);
const regressionEmmComparisonAdjust = ref('tukey');
const regressionEmmAlpha = ref(0.05);
const regressionEmmAdvancedOptionsJson = ref('{}');
const regressionIntercept = ref(true);
const regressionModelType = ref('linear');
const ordinalResponseVariable = ref('severity');
const ordinalPredictorVariables = ref(['age']);
const ordinalMethod = ref('logistic');
const ordinalNaAction = ref('omit');
const ordinalWeights = ref('');
const ordinalOffset = ref('');
const ordinalStart = ref('');
const ordinalMaxit = ref(2000);
const ordinalReltol = ref(1e-15);
const ordinalContrasts = ref('{}');
const ordinalLevels = ref('{}');
const ordinalFormula = ref('');
const ordinalPlotVariable = ref('age');
const ordinalPlotType = ref('prob');
const ordinalPlotN = ref(101);
const ordinalPlotFrom = ref('');
const ordinalPlotTo = ref('');
const ordinalPlotAt = ref('{}');

const correlationAlternative = ref('two.sided');
const correlationConfidence = ref(0.95);
const correlationExact = ref('auto');
const correlationContinuity = ref(false);
const nonparametricAlternative = ref('two.sided');
const nonparametricMu = ref(0);
const nonparametricExact = ref('auto');
const nonparametricCorrect = ref('true');
const nonparametricConfInt = ref(false);
const nonparametricConfLevel = ref(0.95);
const nonparametricTolRoot = ref(1e-4);
const nonparametricPostHoc = ref('dunn');
const nonparametricAdjust = ref('auto');
const nonparametricNemenyiDist = ref('Tukey');
watch(nonparametricPostHoc, (value) => {
  if (value === 'dunn' && nonparametricAdjust.value === 'single-step') nonparametricAdjust.value = 'auto';
});
watch(anovaVarEqual, (equal) => { if (!equal && anovaPostHoc.value === 'tukey') anovaPostHoc.value = 'games-howell'; });
watch(ordinalPredictorVariables, (ids) => {
  if (!ids.includes(ordinalPlotVariable.value)) ordinalPlotVariable.value = ids[0] || '';
}, { deep: true });
watch(ordinalResponseVariable, (responseId) => {
  if (ordinalPredictorVariables.value.includes(responseId)) {
    ordinalPredictorVariables.value = ordinalPredictorVariables.value.filter((id) => id !== responseId);
  }
});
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
const analysisOptionRefs = {
  analysisVariable,
  outcomeVariable,
  groupVariable,
  predictorVariable,
  regressionConfidence,
  regressionFormula,
  regressionWeights,
  regressionNaAction,
  regressionContrasts,
  regressionLevels,
  regressionEmmEnabled,
  regressionEmmVariables,
  regressionEmmByVariable,
  regressionEmmWeights,
  regressionEmmLevel,
  regressionEmmType,
  regressionEmmAdjust,
  regressionEmmComparisons,
  regressionEmmComparisonAdjust,
  regressionEmmAlpha,
  regressionEmmAdvancedOptionsJson,
  regressionIntercept,
  regressionModelType,
  ordinalResponseVariable,
  ordinalPredictorVariables,
  ordinalMethod,
  ordinalNaAction,
  ordinalWeights,
  ordinalOffset,
  ordinalStart,
  ordinalMaxit,
  ordinalReltol,
  ordinalContrasts,
  ordinalLevels,
  ordinalFormula,
  ordinalPlotVariable,
  ordinalPlotType,
  ordinalPlotN,
  ordinalPlotFrom,
  ordinalPlotTo,
  ordinalPlotAt,
  cumincTimeVariable,
  cumincStatusVariable,
  cumincGroupVariable,
  cumincStrataVariable,
  cumincCencode,
  cumincRho,
  cumincTimes,
  survivalTimeVariable,
  survivalStatusVariable,
  survivalGroupVariable,
  survivalFun,
  survivalRho,
  survivalCtype,
  survivalStype,
  survivalRobust,
  survivalRmean,
  survivalRmeanLimit,
  survivalConfType,
  survivalConfInt,
  survivalScale,
  survivalStartVariable,
  survivalIdVariable,
  survivalWeightsVariable,
  coxTimeVariable,
  coxStatusVariable,
  coxPredictorVariables,
  coxStrataVariable,
  coxFormula,
  coxTies,
  coxConfLevel,
  coxRobust,
  coxZphTransform,
  coxZphGlobal,
  coxSurvivalProfiles,
  coxSurvivalConfType,
  coxSurvivalConfInt,
  coxSurvivalTimes,
  glmResponseVariable,
  glmPredictorVariables,
  glmFamily,
  glmLink,
  glmQuasiVariance,
  glmTheta,
  glmPower,
  glmFormula,
  glmWeights,
  glmOffset,
  glmNaAction,
  glmStart,
  glmEpsilon,
  glmMaxit,
  glmFactorContrast,
  glmLevels,
  glmShowConfint,
  glmConfidence,
  glmConfintTest,
  glmShowAnova,
  glmAnovaTest,
  glmDispersion,
  blandAltmanXVariable,
  blandAltmanYVariable,
  blandAltmanTwo,
  blandAltmanMode,
  blandAltmanConfLevel,
  blandAltmanCiMethod,
  qualityValueVariable,
  qualityChartType,
  qualitySubgroupVariable,
  qualityQccType,
  qualitySizeVariable,
  qualityNewDataVariable,
  qualityNewSizeVariable,
  qualityLSL,
  qualityUSL,
  qualityTarget,
  qualityCapabilityConfidence,
  qualityStdDev,
  qualityStdDevValue,
  qualityLimits,
  qualityConfidenceLevel,
  qualityCenter,
  qualityNSigmas,
  qualityRunLength,
  qualityK,
  qualityHeadStart,
  qualityDecisionInterval,
  qualitySeShift,
  qualityLambda,
  metaEffectVariable,
  metaSeVariable,
  metaStudyVariable,
  metaInputMode,
  metaBinaryMethod,
  metaBinaryMeasure,
  metaBinaryUseGroupSizes,
  metaBinaryAiVariable,
  metaBinaryBiVariable,
  metaBinaryCiVariable,
  metaBinaryDiVariable,
  metaBinaryN1Variable,
  metaBinaryN2Variable,
  metaBinaryX1Variable,
  metaBinaryT1Variable,
  metaBinaryX2Variable,
  metaBinaryT2Variable,
  metaBinaryAdd,
  metaBinaryTo,
  metaBinaryDrop00,
  metaBinaryCorrect,
  metaBinaryLevel,
  metaBinaryFlip,
  metaBinaryPlim,
  metaBinaryAdvancedOptionsJson,
  metaModeratorVariable,
  metaRegExponentiate,
  metaSubgroupVariable,
  metaSubgroupTauCommon,
  metaSubgroupExponentiate,
  metaBiasMethod,
  metaBiasTrimfill,
  metaBiasSide,
  metaBiasMaxiter,
  metaBiasExponentiate,
  metaInfluencePooled,
  metaInfluenceExponentiate,
  metaCumulativePooled,
  metaCumulativeOrderVariable,
  metaCumulativeExponentiate,
  stationValueVariable,
  stationOrderVariable,
  stationFrequency,
  stationAlpha,
  stationDMax,
  stationDType,
  stationDTest,
  stationDSeasonalTest,
  stationDSeasonalMax,
  decompValueVariable,
  decompOrderVariable,
  decompMethod,
  decompFrequency,
  decompSWindow,
  decompRobust,
  decompSDegree,
  decompTDegree,
  decompLDegree,
  decompTWindow,
  decompLWindow,
  decompSJump,
  decompTJump,
  decompLJump,
  decompInner,
  decompOuter,
  tscvFamily,
  spectrumSeriesVariables,
  spectrumMethod,
  spectrumFrequency,
  spectrumTaper,
  spectrumPad,
  spectrumFast,
  spectrumDemean,
  spectrumDetrend,
  spectrumNaAction,
  spectrumLogY,
  spectrumCpgramEnabled,
  spectrumSmoothingMode,
  spectrumSpans,
  spectrumKernelType,
  spectrumKernelM,
  spectrumKernelR,
  spectrumKernelCoefficients,
  spectrumArMethod,
  spectrumArOrder,
  spectrumNFreq,
  forecastCompareModels,
  forecastCompareValueVariable,
  forecastCompareOrderVariable,
  forecastCompareFrequency,
  forecastCompareHorizon,
  forecastCompareInitialWindow,
  forecastCompareLevel,
  forecastCompareReference,
  forecastCompareAlternative,
  forecastComparePower,
  forecastCompareCrostonAlpha,
  forecastCompareXregVariables,
  forecastCompareFutureXreg,
  forecastCompareTslmTrend,
  forecastCompareTslmSeason,
  forecastCompareDrift,
  forecastCompareSesInitial,
  forecastCompareSesAlpha,
  forecastCompareHoltInitial,
  forecastCompareHoltDamped,
  forecastCompareHoltExponential,
  forecastCompareHwInitial,
  forecastCompareHwSeasonal,
  forecastCompareHwDamped,
  tscvArimaP,
  tscvArimaD,
  tscvArimaQ,
  tscvArimaSeasonalP,
  tscvArimaSeasonalD,
  tscvArimaSeasonalQ,
  tscvArimaMethod,
  tscvIncludeMean,
  tscvIncludeDrift,
  tscvArimaMode,
  tscvAutoIc,
  tscvAutoStepwise,
  tscvAutoNmodels,
  tscvAutoApproximation,
  tscvAutoMaxP,
  tscvAutoMaxQ,
  tscvAutoMaxSeasonalP,
  tscvAutoMaxSeasonalQ,
  tscvAutoMaxOrder,
  tscvAutoMaxD,
  tscvAutoMaxSeasonalD,
  tscvAutoTest,
  tscvAutoSeasonalTest,
  tscvAutoAlpha,
  tscvAutoStationary,
  tscvAutoAllowMean,
  tscvAutoAllowDrift,
  tscvValueVariable,
  tscvOrderVariable,
  tscvFrequency,
  tscvHorizon,
  tscvInitialWindow,
  tscvModel,
  tscvDamped,
  tscvIc,
  tscvAdditiveOnly,
  tscvRestrict,
  tscvLambda,
  etsValueVariable,
  etsOrderVariable,
  etsModel,
  etsDamped,
  etsFrequency,
  etsHorizon,
  etsLevel,
  etsIc,
  etsLambda,
  etsAlpha,
  etsBeta,
  etsGamma,
  etsPhi,
  etsAdditiveOnly,
  etsAllowMultiplicativeTrend,
  etsRestrict,
  etsOptCrit,
  etsNmse,
  etsNpaths,
  etsSeed,
  etsForecastBiasAdj,
  arimaValueVariable,
  arimaOrderVariable,
  arimaP,
  arimaD,
  arimaQ,
  arimaSeasonalP,
  arimaSeasonalD,
  arimaSeasonalQ,
  arimaFrequency,
  arimaHorizon,
  arimaLevel,
  arimaMethod,
  arimaIncludeMean,
  arimaIncludeDrift,
  arimaLambda,
  arimaBiasAdj,
  arimaMode,
  arimaApproximation,
  arimaSeasonal,
  arimaAlpha,
  arimaStartP,
  arimaStartQ,
  arimaStartSeasonalP,
  arimaStartSeasonalQ,
  arimaAutoD,
  arimaAutoSeasonalD,
  arimaIncludeConstant,
  arimaIc,
  arimaStepwise,
  arimaNmodels,
  arimaMaxP,
  arimaMaxQ,
  arimaMaxSeasonalP,
  arimaMaxSeasonalQ,
  arimaMaxOrder,
  arimaMaxD,
  arimaMaxSeasonalD,
  arimaTest,
  arimaSeasonalTest,
  arimaStationary,
  arimaAllowMean,
  arimaAllowDrift,
  metaTauMethod,
  metaTauCiMethod,
  metaRandomCiMethod,
  metaConfidence,
  metaExponentiate,
  metaPrediction,
  networkTreatment1Variable,
  networkTreatment2Variable,
  networkReferenceGroup,
  networkConfidence,
  networkSmallValues,
  networkExponentiate,
  frequencyVariable,
  multivariateMethod, multivariateVariables, multivariateCenter, multivariateScale, multivariateRank, multivariateTol,
  multivariatePC1, multivariatePC2, multivariatePlotScale, multivariatePcBiplot, multivariateDistance, multivariateMinkowskiP, multivariateLinkage,
  multivariateClusters, multivariateHeight, multivariateMembers, multivariateLabelVariable, multivariateHang, multivariateDiag, multivariateUpper, multivariateSilhouette,
  multivariateKmeansCenters, multivariateKmeansAlgorithm, multivariateKmeansIterMax, multivariateKmeansNstart, multivariateSeed, multivariateKmeansX, multivariateKmeansY,
  multivariateResponses, multivariatePredictors, multivariateManovaTol, multivariateManovaNaAction, multivariateManovaIntercept,
  multivariateLdaGrouping, multivariateLdaPredictors, multivariateLdaTol, multivariateLdaPrior, multivariateLdaNaAction, multivariateLdaDimen, multivariateLdaCV, multivariateLdaNewdata,
  multivariateCaRows, multivariateCaColumns, multivariateCaNaAction, multivariateCaDimensions, multivariateCaCoordinateType, multivariateCaSupRows, multivariateCaSupColumns, multivariateCaAxis1, multivariateCaAxis2,
  multivariateMdsDimensions, multivariateMdsDistance, multivariateMdsMinkowskiP, multivariateMdsAdd, multivariateMdsXRet,
  method,
  ttestMode,
  pairedVariable,
  ttestMu,
  ttestAlternative,
  ttestConfidence,
  anovaVarEqual,
  anovaPostHoc,
  correlationMethod,
  correlationAlternative,
  correlationConfidence,
  correlationExact,
  correlationContinuity,
  nonparametricAlternative,
  nonparametricMu,
  nonparametricExact,
  nonparametricCorrect,
  nonparametricConfInt,
  nonparametricConfLevel,
  nonparametricTolRoot,
  nonparametricPostHoc,
  nonparametricAdjust,
  nonparametricNemenyiDist,
};
let summaryRequest = 0;
let analysisExecutionSequence = 0;
let backgroundExecutionSequence = 0;
let pendingNotebookRecalculationIds = [];
let backgroundQueueRunning = false;
let activeBackgroundRecordId = null;
const analysisSpecRevision = ref(0);
watch(
  () => Object.values(analysisOptionRefs).map((control) => control.value),
  () => { analysisSpecRevision.value += 1; },
  { deep: true, flush: 'sync' },
);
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
function formatMetaRegressionSummary(fit, localeCode, exponentiate, moderatorName) {
  const t = createTranslator(localeCode);
  const nf = new Intl.NumberFormat(localeCode, { maximumFractionDigits: 4 });
  const fmt = (value) => Number.isFinite(value) ? nf.format(exponentiate ? Math.exp(value) : value) : '—';
  const fmtP = (value) => Number.isFinite(value) ? (value < 0.001 ? '<0.001' : nf.format(value)) : '—';
  const se = Array.isArray(fit.se) ? fit.se : [fit.se];
  const z = Array.isArray(fit.zval) ? fit.zval : [fit.zval];
  const p = Array.isArray(fit.pval) ? fit.pval : [fit.pval];
  const lower = Array.isArray(fit['ci.lb']) ? fit['ci.lb'] : [fit['ci.lb']];
  const upper = Array.isArray(fit['ci.ub']) ? fit['ci.ub'] : [fit['ci.ub']];
  const rows = fit.beta.rows.map((row, i) => [i === 0 ? t('intercept') : moderatorName, fmt(row[0]), fmt(se[i]), fmt(lower[i]), fmt(upper[i]), fmt(z[i]), fmtP(p[i])].join('  |  '));
  return [t('meta-regression'), t('studies') + ': ' + fit.k + '  |  ' + t('metaRegressionModerator') + ': ' + moderatorName,
    [t('term'), t('estimate'), t('standardError'), t('lowerCI'), t('upperCI'), t('zStatistic'), t('p')].join('  | '),
    ...rows,
    t('metaResidualHeterogeneity') + ': Q = ' + nf.format(fit.QE) + ', p = ' + fmtP(fit.QEp) + '  |  ' + t('metaModeratorTest') + ': QM = ' + nf.format(fit.QM) + ', p = ' + fmtP(fit.QMp),
    t('tauSquared') + ': ' + nf.format(fit.tau2) + '  |  ' + t('iSquared') + ': ' + nf.format(fit.I2) + '%  |  ' + t('metaR2') + ': ' + (Number.isFinite(fit.R2) ? nf.format(fit.R2) + '%' : '—'),
    ...(fit.warnings?.length ? ['', ...fit.warnings] : [])].join('\n');
}
function formatArimaSummary(fit, forecast, localeCode, orderName, mode) {
  const t = createTranslator(localeCode);
  const nf = new Intl.NumberFormat(localeCode, { maximumFractionDigits: 4 });
  const fmt = (value) => Number.isFinite(value) ? nf.format(value) : '—';
  const [p, q, P, Q, period, d, D] = fit.arma;
  const seasonal = P + D + Q > 0 ? ' (' + P + ',' + D + ',' + Q + ')[' + period + ']' : '';
  return [t('arima'), t('arimaModel') + ': ARIMA(' + p + ',' + d + ',' + q + ')' + seasonal,
    t('arimaObservations') + ': ' + fit.nobs + '  |  ' + t('arimaFrequency') + ': ' + (fit.arma[4] || 1) + '  |  ' + t('arimaMethod') + ': ' + fit.method,
    t('arimaOrder') + ': ' + orderName,
    t('arimaMode') + ': ' + t(mode === 'auto' ? 'arimaAutomatic' : 'arimaManual') + (fit.trace ? '  |  ' + t('arimaModelsTried') + ': ' + fit.trace.length : ''),
    'AICc: ' + fmt(fit.aicc) + '  |  BIC: ' + fmt(fit.bic) + '  |  logLik: ' + fmt(fit.loglik),
    t('arimaInnovationVariance') + ': ' + fmt(fit.sigma2) + '  |  ' + t('arimaConvergenceCode') + ': ' + fit.code,
    t('arimaForecastHorizon') + ': ' + forecast.mean.length + '  |  ' + t('arimaForecastLevel') + ': ' + forecast.level.join(', ') + '%',
    ...(fit.warnings?.length || forecast.warnings?.length ? ['', ...new Set([...(fit.warnings || []), ...(forecast.warnings || [])])] : [])].join('\n');
}
function formatEtsSummary(fit, forecast, localeCode, orderName) {
  const t = createTranslator(localeCode);
  const fmt = (value) => Number.isFinite(value) ? new Intl.NumberFormat(localeCode, { maximumFractionDigits: 4 }).format(value) : '—';
  return [t('ets'), t('etsModel') + ': ' + fit.method,
    t('etsObservations') + ': ' + fit.x.filter(Number.isFinite).length + ' / ' + fit.x.length,
    t('etsFrequency') + ': ' + fit.spec.m + '  |  ' + t('etsOrderVariable') + ': ' + (orderName || t('arimaWorksheetOrder')),
    'AICc: ' + fmt(fit.aicc) + '  |  AIC: ' + fmt(fit.aic) + '  |  BIC: ' + fmt(fit.bic),
    t('etsForecastHorizon') + ': ' + forecast.mean.length + '  |  ' + t('arimaForecastLevel') + ': ' + forecast.level.join(', ') + '%',
    ...(fit.warnings?.length || forecast.warnings?.length ? ['', ...new Set([...(fit.warnings || []), ...(forecast.warnings || [])])] : [])].join('\n');
}
function formatMetaCumulativeSummary(overall, cumulative, studyLabels, localeCode, pooled, exponentiate, orderName) {
  const t = createTranslator(localeCode);
  const nf = new Intl.NumberFormat(localeCode, { maximumFractionDigits: 4 });
  const fmt = (value) => Number.isFinite(value) ? nf.format(exponentiate ? Math.exp(value) : value) : '—';
  const raw = (value) => Number.isFinite(value) ? nf.format(value) : '—';
  const key = pooled === 'random' ? 'random' : 'common';
  const rows = studyLabels.map((label, i) => [i + 1, label, fmt(cumulative.TE[i]), raw(cumulative.seTE[i]), fmt(cumulative.lower[i]), fmt(cumulative.upper[i]), raw(cumulative.pval[i]), raw(cumulative.tau2[i]), raw(cumulative.I2[i] * 100)].join('  |  '));
  return [t('meta-cumulative'), t('metaCumulativeOverall') + ': ' + fmt(overall['TE.' + key]) + ' (' + fmt(overall['lower.' + key]) + ', ' + fmt(overall['upper.' + key]) + ')',
    t('metaCumulativePooled') + ': ' + t(pooled === 'random' ? 'metaRandom' : 'metaCommon'),
    t('metaCumulativeOrder') + ': ' + (orderName || t('metaCumulativeWorksheetOrder')),
    [t('metaCumulativeStep'), t('study'), t('estimate'), t('standardError'), t('lowerCI'), t('upperCI'), t('p'), t('tauSquared'), t('iSquared')].join('  | '), ...rows,
    t('metaCumulativeHint')].join('\n');
}
function formatMetaInfluenceSummary(overall, influence, baujat, studyLabels, localeCode, pooled, exponentiate) {
  const t = createTranslator(localeCode);
  const nf = new Intl.NumberFormat(localeCode, { maximumFractionDigits: 4 });
  const fmt = (value) => Number.isFinite(value) ? nf.format(exponentiate ? Math.exp(value) : value) : '—';
  const raw = (value) => Number.isFinite(value) ? nf.format(value) : '—';
  const key = pooled === 'random' ? 'random' : 'common';
  const rows = studyLabels.map((label, i) => [label, fmt(influence.TE[i]), raw(influence.seTE[i]), fmt(influence.lower[i]), fmt(influence.upper[i]), raw(influence.tau2[i]), raw(influence.I2[i] * 100)].join('  |  '));
  const points = studyLabels.map((label, i) => [label, raw(baujat.x[i]), raw(baujat.y[i])].join('  |  '));
  return [t('meta-influence'), t('metaInfluenceBaseline') + ': ' + fmt(overall['TE.' + key]) + ' (' + fmt(overall['lower.' + key]) + ', ' + fmt(overall['upper.' + key]) + ')',
    t('metaInfluencePooled') + ': ' + t(pooled === 'random' ? 'metaRandom' : 'metaCommon'),
    [t('metaInfluenceOmittedStudy'), t('estimate'), t('standardError'), t('lowerCI'), t('upperCI'), t('tauSquared'), t('iSquared')].join('  | '),
    ...rows, '', t('metaBaujatTitle'), [t('study'), t('metaBaujatQContribution'), t('metaBaujatEffectInfluence')].join('  | '), ...points].join('\n');
}
function formatPublicationBiasSummary(test, trimfill, localeCode, exponentiate, method) {
  const t = createTranslator(localeCode);
  const nf = new Intl.NumberFormat(localeCode, { maximumFractionDigits: 4 });
  const fmt = (value) => Number.isFinite(value) ? nf.format(exponentiate ? Math.exp(value) : value) : '—';
  const raw = (value) => Number.isFinite(value) ? nf.format(value) : '—';
  const p = (value) => Number.isFinite(value) ? (value < 0.001 ? '<0.001' : nf.format(value)) : '—';
  const methodLabel = t(method === 'Begg' ? 'metaBiasBegg' : method === 'Thompson' ? 'metaBiasThompson' : 'metaBiasEgger');
  const lines = [t('publication-bias'), methodLabel, t('metaBiasStatistic') + ': ' + raw(test.statistic) + '  |  ' + t('degreesFreedom') + ': ' + (test.df === null ? '—' : test.df) + '  |  p = ' + p(test.pValue),
    t('metaBiasEstimateAndSe') + ': ' + raw(test.estimate[0]) + '  |  ' + raw(test.estimate[1])];
  if (trimfill) lines.push('', t('metaTrimfill'), t('metaTrimfillAdded') + ': ' + trimfill.k0 + '  |  ' + t('metaTrimfillSide') + ': ' + t(trimfill.side === 'left' ? 'metaTrimfillLeft' : 'metaTrimfillRight') + '  |  ' + t('studies') + ': ' + trimfill.meta.k,
    t('metaCommon') + ': ' + fmt(trimfill.meta['TE.common']) + ' (' + fmt(trimfill.meta['lower.common']) + ', ' + fmt(trimfill.meta['upper.common']) + ')',
    t('metaRandom') + ': ' + fmt(trimfill.meta['TE.random']) + ' (' + fmt(trimfill.meta['lower.random']) + ', ' + fmt(trimfill.meta['upper.random']) + ')');
  if (test.warnings?.length || trimfill?.warnings?.length) lines.push('', ...new Set([...(test.warnings || []), ...(trimfill?.warnings || [])]));
  return lines.join('\n');
}
function formatMetaSubgroupSummary(fit, localeCode, exponentiate, subgroupName) {
  const t = createTranslator(localeCode);
  const nf = new Intl.NumberFormat(localeCode, { maximumFractionDigits: 4 });
  const fmt = (value) => Number.isFinite(value) ? nf.format(exponentiate ? Math.exp(value) : value) : '—';
  const raw = (value) => Number.isFinite(value) ? nf.format(value) : '—';
  const p = (value) => Number.isFinite(value) ? (value < 0.001 ? '<0.001' : nf.format(value)) : '—';
  const rows = fit.levels.map((level, i) => [level, fit['k.w'][i], fmt(fit['TE.common.w'][i]), raw(fit['seTE.common.w'][i]), fmt(fit['TE.random.w'][i]), raw(fit['seTE.random.w'][i]), raw(fit['tau2.w'][i]), raw(fit['Q.w'][i])].join('  |  '));
  return [t('meta-subgroup'), t('studies') + ': ' + fit.levels.reduce((sum, _, i) => sum + fit['k.w'][i], 0) + '  |  ' + t('metaSubgroupVariable') + ': ' + subgroupName,
    [t('subgroup'), t('studies'), t('metaCommon'), t('standardError'), t('metaRandom'), t('standardError'), t('tauSquared'), t('cochranQ')].join('  | '),
    ...rows,
    t('metaBetweenSubgroupCommon') + ': Q = ' + raw(fit['Q.b.common']) + ', df = ' + fit['df.Q.b'] + ', p = ' + p(fit['pval.Q.b.common']),
    t('metaBetweenSubgroupRandom') + ': Q = ' + raw(fit['Q.b.random']) + ', df = ' + fit['df.Q.b'] + ', p = ' + p(fit['pval.Q.b.random']),
    t('metaWithinSubgroupQ') + ': ' + raw(fit['Q.w.common']) + '  |  ' + t('tauSquared') + ': ' + raw(fit.tau2),
    ...(fit.warnings?.length ? ['', ...fit.warnings] : [])].join('\n');
}
function formatNetworkMetaSummary(fit, localeCode, exponentiate) {
  const t = createTranslator(localeCode);
  const nf = new Intl.NumberFormat(localeCode, { maximumFractionDigits: 4 });
  const fmt = (value) => Number.isFinite(value) ? nf.format(exponentiate ? Math.exp(value) : value) : '—';
  const raw = (value) => Number.isFinite(value) ? nf.format(value) : '—';
  return [t('network-meta'), t('studies') + ': ' + fit.k + '  |  ' + t('comparisons') + ': ' + fit.m + '  |  ' + t('treatments') + ': ' + fit.n,
    t('networkReference') + ': ' + (fit.referenceGroup || fit.trts[0]),
    t('metaCommon') + ' / ' + t('metaRandom') + ': ' + t('networkComparisons'),
    t('cochranQ') + ': ' + raw(fit.Q) + '  |  ' + t('iSquared') + ': ' + raw(fit.I2 * 100) + '%  |  ' + t('tauSquared') + ': ' + raw(fit.tau2),
    t('withinDesignQ') + ': ' + raw(fit['Q.heterogeneity']) + '  |  ' + t('betweenDesignQ') + ': ' + raw(fit['Q.inconsistency']),
    ...(fit.warnings?.length ? ['', ...fit.warnings] : [])].join('\n');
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
function rowHasNumber(value) { return value !== null && value !== undefined && value !== '' && Number.isFinite(Number(value)); }
function formatMetaSummary(fit, localeCode, exponentiate) {
  const t = createTranslator(localeCode);
  const nf = new Intl.NumberFormat(localeCode, { maximumFractionDigits: 4 });
  const fmt = (value) => Number.isFinite(value) ? nf.format(exponentiate ? Math.exp(value) : value) : '—';
  const p = (value) => Number.isFinite(value) ? (value < 0.001 ? '<0.001' : nf.format(value)) : '—';
  const header = [t('model'), t('estimate'), t('lowerCI'), t('upperCI'), t('p')].join('  |  ');
  const rows = [
    [t('metaCommon'), fmt(fit['TE.common']), fmt(fit['lower.common']), fmt(fit['upper.common']), p(fit['pval.common'])].join('  |  '),
    [t('metaRandom'), fmt(fit['TE.random']), fmt(fit['lower.random']), fmt(fit['upper.random']), p(fit['pval.random'])].join('  |  '),
  ];
  return [t('meta'), t('studies') + ': ' + fit.k + '  |  ' + t('tauMethod') + ': ' + fit.methodTau + '  |  ' + t('metaTauCiMethod') + ': ' + fit.methodTauCi + '  |  ' + t('randomCiMethod') + ': ' + fit.methodRandomCi, header, ...rows, t('cochranQ') + ': ' + fmt(fit.Q) + '  |  ' + t('heterogeneityP') + ': ' + p(fit['pval.Q']) + '  |  ' + t('iSquared') + ': ' + fmt(fit.I2 * 100) + '%  |  ' + t('tauSquared') + ': ' + fmt(fit.tau2) + ' [' + fmt(fit['lower.tau2']) + ', ' + fmt(fit['upper.tau2']) + ']', ...(fit.warnings?.length ? ['', ...fit.warnings] : [])].join('\n');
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
function buildCalibrationPlotData(predicted, observed, descriptiveApi) {
  const points = predicted.map((x, index) => ({ x, y: observed[index], row: index + 1 }))
    .filter((point) => Number.isFinite(point.x) && Number.isFinite(point.y));
  let smooth = [];
  if (points.length >= 2 && new Set(points.map((point) => point.x)).size >= 2) {
    const fitted = descriptiveApi.lowess(points.map((point) => point.x), points.map((point) => point.y), { f: 2 / 3 });
    smooth = fitted.x.map((x, index) => ({ x, y: fitted.y[index] }));
  }
  return { points, smooth };
}
function formatGlmSummary(fit, summary, localeCode) {
  const t = createTranslator(localeCode);
  const nf = new Intl.NumberFormat(localeCode, { maximumFractionDigits: 4 });
  const fmt = (value) => Number.isFinite(value) ? nf.format(value) : '—';
  const p = (value) => Number.isFinite(value) ? (value < 0.001 ? '<0.001' : nf.format(value)) : '—';
  const pivots = fit.qr?.pivot?.slice(0, summary.estimate.length) || summary.estimate.map((_, i) => i);
  const header = [t('term'), t('estimate'), t('stdError'), summary.statisticName, t('p')].join('  |  ');
  const rows = summary.estimate.map((estimate, i) => [fit.coefNames?.[pivots[i]] || 'β' + (i + 1), fmt(estimate), fmt(summary.stdError[i]), fmt(summary.statistic[i]), p(summary.pValue[i])].join('  |  '));
  return [t('glm'), fit.family + ' / ' + fit.link, t('records') + ': ' + fit.fittedValues.length + '  |  ' + t('deviance') + ': ' + fmt(fit.deviance) + '  |  ' + t('aic') + ': ' + fmt(fit.aic), header, ...rows, t('iterations') + ': ' + fit.iter + '  |  ' + t('converged') + ': ' + (fit.converged ? t('yes') : t('no')), ...(fit.warnings?.length || summary.warnings?.length ? ['', ...(fit.warnings || []), ...(summary.warnings || [])] : [])].join('\n');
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
function formatCoxAdjustedSurvivalSummary(curve, profileLabels, localeCode, confLevel = 0.95) {
  const t = createTranslator(localeCode);
  const nf = new Intl.NumberFormat(localeCode, { maximumFractionDigits: 3 });
  const fmt = (value) => Number.isFinite(value) ? nf.format(value) : '—';
  const levelLabel = nf.format(confLevel * 100) + '%';
  const header = [t('coxProfileName'), t('median'), t('medianLower') + ' (' + levelLabel + ')', t('medianUpper') + ' (' + levelLabel + ')'].join('  |  ');
  const rows = profileLabels.map((label, index) => {
    const median = curve.median?.[index] || [];
    return [label, fmt(median[0]), fmt(median[1]), fmt(median[2])].join('  |  ');
  });
  return [t('coxAdjustedSurvivalSummary'), header, ...rows].join('\n');
}
function formatCumincSummary(curveSummaries, tests, timepoints, localeCode) {
  const t = createTranslator(localeCode);
  const nf = new Intl.NumberFormat(localeCode, { maximumFractionDigits: 4 });
  const fmt = (value) => Number.isFinite(value) ? nf.format(value) : '—';
  const curveText = [
    t('cumincCurves'),
    [t('cumincGroup'), t('cumincCause'), t('lastObservedTime'), t('cumulativeIncidence'), t('standardError')].join('  |  '),
    ...curveSummaries.map((row) => [row.stratum, row.cause, fmt(row.x), fmt(row.y), fmt(row.se)].join('  |  ')),
  ].join('\n');
  const grayText = tests?.length ? [
    t('grayTests'),
    [t('cumincCause'), t('chiSquare'), t('degreesFreedom'), t('pValue')].join('  |  '),
    ...tests.map((test) => [test.cause, fmt(test.stat), test.df, formatPValue(test.pValue, localeCode)].join('  |  ')),
  ].join('\n') : null;
  const timepointText = timepoints ? [
    t('cumincTimepoints'),
    [t('curve'), ...timepoints.times.map(fmt)].join('  |  '),
    ...timepoints.curveNames.map((name, index) => [name, ...(timepoints.est[index] || []).map(fmt)].join('  |  ')),
  ].join('\n') : null;
  const varianceText = timepoints ? [
    t('cumincVariance'),
    [t('curve'), ...timepoints.times.map(fmt)].join('  |  '),
    ...timepoints.curveNames.map((name, index) => [name, ...(timepoints.var[index] || []).map(fmt)].join('  |  ')),
  ].join('\n') : null;
  return [curveText, grayText, timepointText, varianceText].filter(Boolean).join('\n\n');
}
function formatCoxphSummary(fit, localeCode, confLevel = 0.95) {
  const t = createTranslator(localeCode);
  const nf = new Intl.NumberFormat(localeCode, { maximumFractionDigits: 3 });
  const fmt = (value) => Number.isFinite(value) ? nf.format(value) : '—';
  const levelLabel = nf.format(confLevel * 100) + '%';
  const header = [t('variable'), t('coefficient'), t('hazardRatio'), t('coxLowerCI') + ' (' + levelLabel + ')', t('coxUpperCI') + ' (' + levelLabel + ')', t('p')].join('  |  ');
  const rows = (fit.coefNames || []).map((name, i) => [name, fmt(fit.coefficients[i]), fmt(Math.exp(fit.coefficients[i])), fmt(fit.lower[i]), fmt(fit.upper[i]), fmt(fit.pValue[i])].join('  |  '));
  return [t('coxSummary'), t('records') + ': ' + fit.n + '  |  ' + t('events') + ': ' + fit.nevent, header, ...rows, ...(fit.warnings?.length ? ['', ...fit.warnings] : [])].join('\n');
}
function formatSurvivalSummary(fit, localeCode, confLevel = 0.95) {
  const t = createTranslator(localeCode);
  const nf = new Intl.NumberFormat(localeCode, { maximumFractionDigits: 2 });
  const fmt = (value) => Number.isFinite(value) ? nf.format(value) : '—';
  const levelLabel = nf.format(confLevel * 100) + '%';
  const hasRmean = Array.isArray(fit.rmean) && fit.rmean.some(Number.isFinite);
  const header = [t('stratum'), t('records'), t('events'), t('median'), t('medianLower') + ' (' + levelLabel + ')', t('medianUpper') + ' (' + levelLabel + ')', ...(hasRmean ? [t('restrictedMean')] : [])].join('  |  ');
  const rows = (fit.medianRows || []).map((name, i) => [name, fit.records?.[i] ?? '—', fit.events?.[i] ?? '—', fmt(fit.median?.[i]?.[0]), fmt(fit.median?.[i]?.[1]), fmt(fit.median?.[i]?.[2]), ...(hasRmean ? [fmt(fit.rmean?.[i])] : [])].join('  |  '));
  return [t('survivalSummary'), header, ...rows, ...(fit.warnings?.length ? ['', ...fit.warnings] : [])].join('\n');
}
function formatSurvivalComparison(comparison, rho, localeCode) {
  const t = createTranslator(localeCode);
  const nf = new Intl.NumberFormat(localeCode, { maximumFractionDigits: 3 });
  const fmt = (value) => Number.isFinite(value) ? nf.format(value) : '—';
  const fmtP = (value) => !Number.isFinite(value) ? '—' : value < 0.001 ? '<0.001' : nf.format(value);
  const methodKey = rho === 0 ? 'survivalLogRank' : rho === 1 ? 'survivalPetoPeto' : 'survivalGRho';
  const header = [t('group'), t('records'), t('observedEvents'), t('expectedEvents')].join('  |  ');
  const rows = comparison.groups.map((group, index) => [group, comparison.n[index], fmt(comparison.obs[index]), fmt(comparison.exp[index])].join('  |  '));
  const test = [t('chiSquare') + ': ' + fmt(comparison.chisq), t('df') + ': ' + fmt(comparison.df), t('p') + ': ' + fmtP(comparison.pValue)].join('  |  ');
  return [t('survivalComparison'), t(methodKey) + ' (ρ = ' + fmt(rho) + ')', header, ...rows, test, ...(comparison.warnings?.length ? ['', ...comparison.warnings] : [])].join('\n');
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
    if (executionSection === 'descriptives') {
      const variable = executionDataset.variables.find((v) => v.id === getOption('analysisVariable'));
      if (!variable || !['number', 'integer'].includes(variable.type)) throw new Error(t('noNumeric'));
      const rawValues = executionDataset.rows.map((row) => row[variable.name]);
      result = { kind: 'descriptives', values: summarize(rawValues, rs), normality: runNormalitySuite(rawValues, api.tests), outlierTest: runGrubbsOutlierTest(rawValues, api.tests, rs) };
    } else if (executionSection === 'ttests') {
      const outcome = executionDataset.variables.find((v) => v.id === getOption('outcomeVariable'));
      if (!outcome || !['number', 'integer'].includes(outcome.type)) throw new Error(t('noNumeric'));
      const firstValues = executionDataset.rows.map((row) => row[outcome.name]);
      let testInfo;
      let groups = [];
      if (getOption('ttestMode') === 'independent') {
        const grouping = executionDataset.variables.find((v) => v.id === getOption('groupVariable'));
        if (!grouping) throw new Error(t('needTwoGroups'));
        const groupValues = executionDataset.rows.map((r) => r[grouping.name]);
        const missingGroupRows = groupValues.filter((v) => v === null || v === undefined || v === '').length;
        groups = [...new Set(groupValues.filter((v) => v !== null && v !== undefined && v !== ''))];
        if (groups.length !== 2) throw new Error(t('needTwoGroups'));
        const vectors = groups.map((level) => executionDataset.rows.filter((r) => r[grouping.name] === level).map((r) => r[outcome.name]));
        testInfo = runTTestAnalysis({
          mode: 'independent', firstValues: vectors[0], secondValues: vectors[1],
          mu: getOption('ttestMu'), alternative: getOption('ttestAlternative'), confLevel: getOption('ttestConfidence'),
          varEqual: getOption('method') === 'student',
        }, rs.tTest);
        testInfo.missingGroupRows = missingGroupRows;
      } else if (getOption('ttestMode') === 'oneSample') {
        testInfo = runTTestAnalysis({
          mode: 'oneSample', firstValues,
          mu: getOption('ttestMu'), alternative: getOption('ttestAlternative'), confLevel: getOption('ttestConfidence'),
        }, rs.tTest);
      } else {
        const paired = executionDataset.variables.find((v) => v.id === getOption('pairedVariable'));
        if (!paired || !['number', 'integer'].includes(paired.type) || paired.id === outcome.id) throw new Error(t('noNumeric'));
        const secondValues = executionDataset.rows.map((row) => row[paired.name]);
        testInfo = runTTestAnalysis({
          mode: 'paired', firstValues, secondValues,
          mu: getOption('ttestMu'), alternative: getOption('ttestAlternative'), confLevel: getOption('ttestConfidence'),
        }, rs.tTest);
      }
      result = { kind: 'test', groups, values: testInfo.values, testInfo };
    } else if (['anova', 'nonparametric'].includes(executionSection)) {
      const outcome = executionDataset.variables.find((v) => v.id === getOption('outcomeVariable'));
      const grouping = executionDataset.variables.find((v) => v.id === getOption('groupVariable'));
      if (!outcome || !grouping || !['number', 'integer'].includes(outcome.type)) throw new Error(t('noNumeric'));
      const levels = [...new Set(executionDataset.rows.map((r) => r[grouping.name]).filter((v) => v !== null && v !== undefined && v !== ''))];
      if (levels.length < 2) throw new Error(t('needTwoGroups'));
      if (executionSection === 'anova') {
        const anova = runAnovaAnalysis({
          values: executionDataset.rows.map((row) => row[outcome.name]),
          groups: executionDataset.rows.map((row) => row[grouping.name]),
          varEqual: getOption('anovaVarEqual'),
          postHoc: getOption('anovaPostHoc'),
        }, api.tests, t, rs);
        result = { kind: 'anova', values: anova.values, groupSummary: anova.groupSummary, pairwise: anova.pairwise,
          sampleInfo: anova.sampleInfo, postHocChoice: anova.postHocChoice, varEqual: anova.varEqual };
      } else {
        const nonparametric = runNonparametricAnalysis({
          values: executionDataset.rows.map((row) => row[outcome.name]),
          groups: executionDataset.rows.map((row) => row[grouping.name]),
          alternative: getOption('nonparametricAlternative'),
          mu: getOption('nonparametricMu'),
          exact: getOption('nonparametricExact') === 'auto' ? null : getOption('nonparametricExact') === 'exact',
          correct: getOption('nonparametricCorrect') === 'true' ? true : getOption('nonparametricCorrect') === 'false' ? false : Number(getOption('nonparametricCorrect')),
          confInt: getOption('nonparametricConfInt'),
          confLevel: getOption('nonparametricConfLevel'),
          tolRoot: getOption('nonparametricTolRoot'),
          postHoc: getOption('nonparametricPostHoc'),
          pAdjustMethod: getOption('nonparametricAdjust'),
          nemenyiDist: getOption('nonparametricNemenyiDist'),
        }, api.tests);
        result = {
          kind: 'formatted',
          values: nonparametric.values,
          detail: t(nonparametric.kind === 'wilcoxon' ? 'wilcoxonRankSum' : 'kruskalWallis'),
          formatted: api.formatResult(nonparametric.values, locale.value),
          nonparametricInfo: { ...nonparametric.sampleInfo, kind: nonparametric.kind, alternative: nonparametric.alternative },
          groupSummary: nonparametric.groupSummary,
          pairwise: nonparametric.pairwise,
          postHoc: nonparametric.postHoc,
        };
      }
    } else if (executionSection === 'multivariate') {
      const multivariateApi = await loadRStatsArea('multivariate');
      const plotApi = await loadRStatsPlot();
      const multivariateOptions = {
        method: getOption('multivariateMethod'),
        variables: getOption('multivariateVariables'),
        center: getOption('multivariateCenter'),
        scale: getOption('multivariateScale'),
        rank: getOption('multivariateRank'),
        tol: getOption('multivariateTol'),
        pc1: getOption('multivariatePC1'),
        pc2: getOption('multivariatePC2'),
        plotScale: getOption('multivariatePlotScale'),
        pcBiplot: getOption('multivariatePcBiplot'),
        distance: getOption('multivariateDistance'),
        minkowskiP: getOption('multivariateMinkowskiP'),
        linkage: getOption('multivariateLinkage'),
        clusters: getOption('multivariateClusters'),
        height: getOption('multivariateHeight'),
        members: getOption('multivariateMembers'),
        labelVariable: getOption('multivariateLabelVariable'),
        hang: getOption('multivariateHang'),
        diag: getOption('multivariateDiag'),
        upper: getOption('multivariateUpper'),
        silhouette: getOption('multivariateSilhouette'),
        centers: getOption('multivariateKmeansCenters'),
        algorithm: getOption('multivariateKmeansAlgorithm'),
        iterMax: getOption('multivariateKmeansIterMax'),
        nstart: getOption('multivariateKmeansNstart'),
        seed: getOption('multivariateSeed'),
        kmeansX: getOption('multivariateKmeansX'),
        kmeansY: getOption('multivariateKmeansY'),
        responses: getOption('multivariateResponses'),
        predictors: getOption('multivariatePredictors'),
        manovaTol: getOption('multivariateManovaTol'),
        manovaNaAction: getOption('multivariateManovaNaAction'),
        manovaIntercept: getOption('multivariateManovaIntercept'),
        grouping: getOption('multivariateLdaGrouping'),
        ldaPredictors: getOption('multivariateLdaPredictors'),
        ldaTol: getOption('multivariateLdaTol'),
        ldaPrior: getOption('multivariateLdaPrior'),
        ldaNaAction: getOption('multivariateLdaNaAction'),
        ldaDimen: getOption('multivariateLdaDimen'),
        ldaCV: getOption('multivariateLdaCV'),
        ldaNewdata: getOption('multivariateLdaNewdata'),
        caRows: getOption('multivariateCaRows'),
        caColumns: getOption('multivariateCaColumns'),
        caNaAction: getOption('multivariateCaNaAction'),
        caDimensions: getOption('multivariateCaDimensions'),
        caCoordinateType: getOption('multivariateCaCoordinateType'),
        caSupRows: getOption('multivariateCaSupRows'),
        caSupColumns: getOption('multivariateCaSupColumns'),
        caAxis1: getOption('multivariateCaAxis1'),
        caAxis2: getOption('multivariateCaAxis2'),
        mdsDimensions: getOption('multivariateMdsDimensions'),
        mdsDistance: getOption('multivariateMdsDistance'),
        mdsMinkowskiP: getOption('multivariateMdsMinkowskiP'),
        mdsAdd: getOption('multivariateMdsAdd'),
        mdsXRet: getOption('multivariateMdsXRet'),
      };
      const multivariateResult = await runMultivariateAnalysis(executionDataset, multivariateOptions, { core: rs, multivariate: multivariateApi, plot: plotApi });
      if (multivariateResult.randomness) executionOptions.multivariateSeed = String(multivariateResult.randomness.seed);
      result = { ...multivariateResult, values: multivariateResult.fit, formatted: formatMultivariateSummary(multivariateResult, executionLocale) };
    } else if (executionSection === 'frequencies') {
      const variable = executionDataset.variables.find((v) => v.id === getOption('frequencyVariable'));
      if (!variable) throw new Error(t('noNumeric'));
      const values = executionDataset.rows.map((row) => row[variable.name]);
      const frequencyApi = await loadRStats();
      result = { kind: 'frequencies', variable: variable.name, values: buildFrequencyTable(values, frequencyApi.core.table) };
    } else if (['correlation', 'regression'].includes(executionSection)) {
      if (executionSection === 'regression' && getOption('regressionModelType') === 'ordinal') {
        const ordinalApi = await loadRStatsArea('regression');
        const response = executionDataset.variables.find((variable) => variable.id === getOption('ordinalResponseVariable'));
        const predictors = (getOption('ordinalPredictorVariables') || []).map((id) => executionDataset.variables.find((variable) => variable.id === id)).filter(Boolean);
        if (!response || (!['nominal','ordinal'].includes(response.role) && !['factor','text'].includes(response.type))) throw new Error(t('ordinalResponseRequired'));
        if (!predictors.length || predictors.some((variable) => variable.id === response.id || variable.role === 'id')) throw new Error(t('ordinalPredictorsRequired'));
        const { data, keyFor } = toAnalysisData(executionDataset);
        const responseAlias = keyFor(response.id);
        const terms = predictors.map((variable) => {
          const alias = keyFor(variable.id);
          const categorical = ['nominal','ordinal'].includes(variable.role) || ['factor','text'].includes(variable.type);
          return categorical ? 'factor(' + alias + ')' : alias;
        });
        const customFormula = String(getOption('ordinalFormula') || '').trim();
        const formula = customFormula || responseAlias + ' ~ ' + terms.join(' + ');
        const maxit = Number(getOption('ordinalMaxit'));
        const reltol = Number(getOption('ordinalReltol'));
        const plotN = Number(getOption('ordinalPlotN'));
        if (!Number.isInteger(maxit) || maxit < 1 || !(Number.isFinite(reltol) && reltol > 0)) throw new Error(t('ordinalControlInvalid'));
        if (!Number.isInteger(plotN) || plotN < 2) throw new Error(t('ordinalPlotNInvalid'));
        const parseJsonObject = (value, labelKey) => {
          if (!String(value || '').trim()) return {};
          let parsed;
          try { parsed = JSON.parse(value); } catch { throw new Error(t(labelKey)); }
          if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error(t(labelKey));
          return parsed;
        };
        const levels = parseJsonObject(getOption('ordinalLevels'), 'ordinalLevelsInvalid');
        if (!levels[responseAlias]) {
          const declared = Array.isArray(response.levels) ? response.levels.map(String) : [];
          const observed = [...new Set(executionDataset.rows.map((row) => row[response.name]).filter((value) => value !== null && value !== undefined && value !== '').map(String))];
          levels[responseAlias] = declared.length ? declared : observed;
        }
        if (Object.values(levels).some((values) => !Array.isArray(values) || values.some((value) => typeof value !== 'string' || !value) || new Set(values).size !== values.length)) throw new Error(t('ordinalLevelsInvalid'));
        const contrasts = parseJsonObject(getOption('ordinalContrasts'), 'ordinalContrastsInvalid');
        if (Object.values(contrasts).some((value) => !['contr.treatment','contr.sum','contr.helmert'].includes(value))) throw new Error(t('ordinalContrastsInvalid'));
        const polrOptions = { method:getOption('ordinalMethod'), naAction:getOption('ordinalNaAction'), maxit, reltol, levels,
          ...(Object.keys(contrasts).length ? { contrasts } : {}) };
        const weightId = getOption('ordinalWeights');
        if (weightId) {
          const variable = executionDataset.variables.find((item) => item.id === weightId);
          if (!variable || !['number','integer'].includes(variable.type)) throw new Error(t('ordinalWeightsInvalid'));
          polrOptions.weights = keyFor(weightId);
        }
        const offsetId = getOption('ordinalOffset');
        if (offsetId) {
          const variable = executionDataset.variables.find((item) => item.id === offsetId);
          if (!variable || !['number','integer'].includes(variable.type)) throw new Error(t('ordinalOffsetInvalid'));
          polrOptions.offset = executionDataset.rows.map((row) => {
            const value = row[variable.name];
            return value === null || value === '' || value === undefined ? NaN : Number(value);
          });
        }
        const startText = String(getOption('ordinalStart') || '').trim();
        if (startText) {
          const startValues = startText.split(/[;,\\s]+/).filter(Boolean).map(Number);
          if (startValues.some((value) => !Number.isFinite(value))) throw new Error(t('ordinalStartInvalid'));
          polrOptions.start = startValues;
        }
        const fit = ordinalApi.polr(formula, data, polrOptions);
        const summary = ordinalApi.polrSummary(fit);
        const plotVariableId = getOption('ordinalPlotVariable') || predictors[0].id;
        const plotVariable = predictors.find((variable) => variable.id === plotVariableId);
        if (!plotVariable || !formula.includes(keyFor(plotVariable.id))) throw new Error(t('ordinalPlotVariableRequired'));
        const plotAt = parseJsonObject(getOption('ordinalPlotAt'), 'ordinalPlotAtInvalid');
        const plotApi = await loadRStatsPlot();
        const plotFrom = String(getOption('ordinalPlotFrom') || '').trim() === '' ? undefined : Number(getOption('ordinalPlotFrom'));
        const plotTo = String(getOption('ordinalPlotTo') || '').trim() === '' ? undefined : Number(getOption('ordinalPlotTo'));
        if ((plotFrom !== undefined && !Number.isFinite(plotFrom)) || (plotTo !== undefined && !Number.isFinite(plotTo)) || (plotFrom !== undefined && plotTo !== undefined && plotFrom >= plotTo)) throw new Error(t('ordinalPlotRangeInvalid'));
        const probabilityPlot = plotApi.ordinalProbData(fit, keyFor(plotVariable.id), { n:plotN, type:getOption('ordinalPlotType'), at:plotAt, ...(plotFrom === undefined ? {} : { from:plotFrom }), ...(plotTo === undefined ? {} : { to:plotTo }) });
        result = {
          kind:'ordinal-regression', fit, values:summary, summary, formula, plotData:probabilityPlot,
          displayFormula:formula, plotVariableName:plotVariable.label || plotVariable.name, nObs:fit.nobs,
          options:{
            regressionModelType:'ordinal', ordinalResponseVariable:response.id, ordinalPredictorVariables:predictors.map((variable)=>variable.id),
            ordinalMethod:polrOptions.method, ordinalNaAction:polrOptions.naAction, ordinalWeights:weightId, ordinalOffset:offsetId,
            ordinalStart:startText, ordinalMaxit:maxit, ordinalReltol:reltol, ordinalContrasts:getOption('ordinalContrasts'),
            ordinalLevels:JSON.stringify(levels), ordinalFormula:customFormula, ordinalPlotVariable:plotVariable.id,
            ordinalPlotType:getOption('ordinalPlotType'), ordinalPlotN:plotN, ordinalPlotFrom:getOption('ordinalPlotFrom'), ordinalPlotTo:getOption('ordinalPlotTo'), ordinalPlotAt:getOption('ordinalPlotAt'),
          },
          warnings:[...(fit.warnings||[]),...(summary.warnings||[])], formatted:api.formatResult(summary,executionLocale),
        };
      } else {
      const outcome = executionDataset.variables.find((v) => v.id === getOption('outcomeVariable'));
      const predictor = executionDataset.variables.find((v) => v.id === getOption('predictorVariable'));
      if (!outcome || !predictor || outcome.id === predictor.id || !['number', 'integer'].includes(outcome.type) || !['number', 'integer'].includes(predictor.type)) throw new Error(t('noNumeric'));
      const { data, keyFor } = toAnalysisData(executionDataset);
      const y = keyFor(outcome.id);
      const x = keyFor(predictor.id);
      if (executionSection === 'correlation') {
        const correlation = runCorrelationAnalysis({
          firstValues: executionDataset.rows.map((row) => row[outcome.name]),
          secondValues: executionDataset.rows.map((row) => row[predictor.name]),
          method: getOption('correlationMethod'),
          alternative: getOption('correlationAlternative'),
          confLevel: getOption('correlationConfidence'),
          exact: getOption('correlationExact') === 'auto' ? undefined : getOption('correlationExact') === 'exact',
          continuity: getOption('correlationContinuity'),
        }, api.tests.corTest);
        result = {
          kind: 'formatted',
          values: correlation.values,
          detail: t('correlation'),
          formatted: api.formatResult(correlation.values, locale.value),
          correlationInfo: {
            method: correlation.method,
            alternative: correlation.alternative,
            exact: correlation.exact,
            continuity: correlation.continuity,
            confLevel: correlation.confLevel,
            ...correlation.sampleInfo,
          },
        };
      } else {
        const confidenceLevel = Number(getOption('regressionConfidence'));
        if (!(confidenceLevel > 0 && confidenceLevel < 1)) throw new Error(t('regressionConfidenceInvalid'));
        const customFormula = String(getOption('regressionFormula') || '').trim();
        const formula = customFormula || (y + ' ~ ' + x);
        const lmOptions = {
          ...(customFormula ? {} : { intercept: getOption('regressionIntercept') }),
          naAction: getOption('regressionNaAction'),
        };
        const weightId = getOption('regressionWeights');
        if (weightId) {
          const weightVariable = executionDataset.variables.find((variable) => variable.id === weightId);
          if (!weightVariable || !['number', 'integer'].includes(weightVariable.type)) throw new Error(t('noNumeric'));
          lmOptions.weights = keyFor(weightId);
        }
        const contrasts = {};
        const levels = {};
        for (const variable of executionDataset.variables.filter((item) => item.role !== 'id' && (['nominal', 'ordinal'].includes(item.role) || ['factor', 'text'].includes(item.type)))) {
          const alias = keyFor(variable.id);
          const contrast = getOption('regressionContrasts')?.[variable.id];
          if (contrast) contrasts[alias] = contrast;
          const rawLevels = String(getOption('regressionLevels')?.[variable.id] || '').trim();
          if (rawLevels) {
            const orderedLevels = rawLevels.split(',').map((value) => value.trim());
            if (!orderedLevels.length || orderedLevels.some((value) => !value) || new Set(orderedLevels).size !== orderedLevels.length) throw new Error(t('regressionLevelOrderInvalid'));
            levels[alias] = orderedLevels;
          }
        }
        if (Object.keys(contrasts).length) lmOptions.contrasts = contrasts;
        if (Object.keys(levels).length) lmOptions.levels = levels;
        const values = rs.lm(formula, data, lmOptions);
        const confidenceInterval = api.tests.confint(values, { level: confidenceLevel });
        const plotApi = await loadRStatsPlot();
        const calibration = buildCalibrationPlotData(values.fittedValues, values.fittedValues.map((fitted, index) => fitted + values.residuals[index]), rs);
        let emm = null;
        if (getOption('regressionEmmEnabled')) {
          const selectedIds = getOption('regressionEmmVariables');
          if (!Array.isArray(selectedIds) || selectedIds.length === 0 || new Set(selectedIds).size !== selectedIds.length) throw new Error(t('regressionEmmVariablesRequired'));
          const selectedVariables = selectedIds.map((id) => executionDataset.variables.find((variable) => variable.id === id));
          if (selectedVariables.some((variable) => !variable || !(['nominal','ordinal'].includes(variable.role) || ['factor','text'].includes(variable.type)))) throw new Error(t('regressionEmmVariablesRequired'));
          const byId = getOption('regressionEmmByVariable');
          if (byId && selectedIds.includes(byId)) throw new Error(t('regressionEmmByInvalid'));
          const byVariable = byId ? executionDataset.variables.find((variable) => variable.id === byId) : null;
          if (byId && (!byVariable || !(['nominal','ordinal'].includes(byVariable.role) || ['factor','text'].includes(byVariable.type)))) throw new Error(t('regressionEmmByInvalid'));
          const emmLevel = Number(getOption('regressionEmmLevel'));
          const emmAlpha = Number(getOption('regressionEmmAlpha'));
          if (!(emmLevel > 0 && emmLevel < 1) || !(emmAlpha > 0 && emmAlpha < 1)) throw new Error(t('regressionEmmOptionsInvalid'));
          let advancedEmmOptions;
          try { advancedEmmOptions = JSON.parse(String(getOption('regressionEmmAdvancedOptionsJson') || '{}')); } catch { throw new Error(t('regressionEmmOptionsInvalid')); }
          if (!advancedEmmOptions || typeof advancedEmmOptions !== 'object' || Array.isArray(advancedEmmOptions)) throw new Error(t('regressionEmmOptionsInvalid'));
          const emmeansApi = await loadRStatsArea('emmeans');
          const specs = selectedVariables.map((variable) => keyFor(variable.id));
          const emmOptions = { ...advancedEmmOptions, weights:getOption('regressionEmmWeights'), ...(byVariable ? { by:keyFor(byVariable.id) } : {}) };
          const grid = emmeansApi.emmeans(values, specs, emmOptions);
          const summary = emmeansApi.emmSummary(grid, { level:emmLevel, type:getOption('regressionEmmType'), infer:[true,false] });
          const emmPlotData = plotApi.emmPlotData(grid, {
            level:emmLevel, type:getOption('regressionEmmType'), adjust:getOption('regressionEmmAdjust'),
            comparisons:Boolean(getOption('regressionEmmComparisons')),
            comparisonAdjust:getOption('regressionEmmComparisonAdjust'), alpha:emmAlpha,
          });
          const interactionFormula = specs.length > 1 ? specs.slice(1).join(' * ') + ' ~ ' + specs[0] : '~ ' + specs[0];
          const interactionOptions = { ...emmOptions };
          delete interactionOptions.adjust;
          const interactionData = plotApi.emmipData(values, interactionFormula, {
            ...interactionOptions, CIs:true, level:emmLevel, type:getOption('regressionEmmType'),
          });
          emm = { grid, summary, plotData:emmPlotData, interactionData,
            variableNames:selectedVariables.map((variable) => variable.label || variable.name),
            options:{ variables:selectedIds, byVariable:byId, weights:getOption('regressionEmmWeights'), level:emmLevel,
              type:getOption('regressionEmmType'), adjust:getOption('regressionEmmAdjust'),
              comparisons:Boolean(getOption('regressionEmmComparisons')),
              comparisonAdjust:getOption('regressionEmmComparisonAdjust'), alpha:emmAlpha, advancedOptionsJson:getOption('regressionEmmAdvancedOptionsJson') } };
        }
        result = { kind: 'regression', values, formula, confidenceInterval, confidenceLevel, plotData: plotApi.lmDiagnosticsData(values), coefficientPlotData: plotApi.coefPlotData(values, { level: confidenceLevel }), calibrationData: calibration.points, calibrationSmooth: calibration.smooth, emm, detail: t('regression'), formatted: api.formatResult(values, executionLocale) };
      }
      }
    } else if (executionSection === 'ets') {
      const valueVariable = executionDataset.variables.find((v) => v.id === getOption('etsValueVariable'));
      const orderVariable = executionDataset.variables.find((v) => v.id === getOption('etsOrderVariable'));
      if (!valueVariable || !['number', 'integer'].includes(valueVariable.type) || (orderVariable && orderVariable.id === valueVariable.id)) throw new Error(t('etsNumericSeriesRequired'));
      let orderedRows = executionDataset.rows.map((row, index) => ({ row, index, order: orderVariable ? row[orderVariable.name] : null }));
      if (orderVariable) orderedRows.sort((a, b) => {
        const av = a.order, bv = b.order;
        if (av === null || av === undefined || av === '') return bv === null || bv === undefined || bv === '' ? a.index - b.index : 1;
        if (bv === null || bv === undefined || bv === '') return -1;
        if (typeof av === 'number' && typeof bv === 'number') return av - bv || a.index - b.index;
        return String(av).localeCompare(String(bv), locale.value, { numeric: true }) || a.index - b.index;
      });
      const rawValues = orderedRows.map(({ row }) => row[valueVariable.name]);
      if (rawValues.some((v) => v !== null && v !== undefined && v !== '' && !Number.isFinite(Number(v)))) throw new Error(t('etsNumericSeriesRequired'));
      const values = rawValues.map((v) => v === null || v === undefined || v === '' ? NaN : Number(v));
      if (values.filter(Number.isFinite).length < 2) throw new Error(t('etsNeedsTwoObservations'));
      const frequency = Number(getOption('etsFrequency')), horizon = Number(getOption('etsHorizon')), level = Number(getOption('etsLevel'));
      if (!Number.isInteger(frequency) || frequency < 1 || !Number.isInteger(horizon) || horizon < 1 || !(level > 0 && level < 100)) throw new Error(t('etsInvalidForecastOptions'));
      const model = String(getOption('etsModel')).toUpperCase();
      if (!/^[AMZ][ANMZ][ANMZ]$/.test(model)) throw new Error(t('etsInvalidModel'));
      if (getOption('etsDamped') === 'yes' && model[1] === 'N') throw new Error(t('etsDampedTrendRequired'));
      if (model.includes('M') && values.some((v) => Number.isFinite(v) && v <= 0)) throw new Error(t('etsMultiplicativeNeedsPositive'));
      const lambda = getOption('etsLambda') === '' ? undefined : Number(getOption('etsLambda'));
      if (lambda !== undefined && (!Number.isFinite(lambda) || values.some((v) => Number.isFinite(v) && v <= 0))) throw new Error(t('etsLambdaNeedsPositive'));
      const nmse = Number(getOption('etsNmse'));
      if (!Number.isInteger(nmse) || nmse < 1 || nmse > 30) throw new Error(t('etsInvalidNmse'));
      const optionalNumber = (value) => value === '' || value === null || value === undefined ? undefined : Number(value);
      const fixed = { alpha:optionalNumber(getOption('etsAlpha')), beta:optionalNumber(getOption('etsBeta')), gamma:optionalNumber(getOption('etsGamma')), phi:optionalNumber(getOption('etsPhi')) };
      if (Object.values(fixed).some((v) => v !== undefined && !Number.isFinite(v))) throw new Error(t('etsInvalidSmoothingParameter'));
      const timeSeriesApi = await loadRStatsTimeSeries();
      const options = { frequency, model, ic:getOption('etsIc'), nmse, optCrit:getOption('etsOptCrit'),
        additiveOnly:getOption('etsAdditiveOnly'), allowMultiplicativeTrend:getOption('etsAllowMultiplicativeTrend'), restrict:getOption('etsRestrict'),
        ...(getOption('etsDamped') === 'auto' ? {} : { damped:getOption('etsDamped') === 'yes' }),
        ...(lambda === undefined ? {} : { lambda }),
        ...(fixed.alpha === undefined ? {} : { alpha:fixed.alpha }), ...(fixed.beta === undefined ? {} : { beta:fixed.beta }),
        ...(fixed.gamma === undefined ? {} : { gamma:fixed.gamma }), ...(fixed.phi === undefined ? {} : { phi:fixed.phi }) };
      const fit = timeSeriesApi.ets(values, options);
      const npaths = getOption('etsNpaths') === '' ? undefined : Number(getOption('etsNpaths'));
      const requestedSeed = getOption('etsSeed') === '' ? undefined : Number(getOption('etsSeed'));
      if ((npaths !== undefined && (!Number.isInteger(npaths) || npaths < 1))
        || (requestedSeed !== undefined && !isValidAnalysisSeed(requestedSeed))) throw new Error(t('etsInvalidSimulationOptions'));
      const seed = requestedSeed ?? createAnalysisSeed();
      executionOptions.etsSeed = String(seed);
      const forecastOptions = { h:horizon, level:[level], biasadj:getOption('etsForecastBiasAdj'), seed,
        ...(npaths === undefined ? {} : { npaths }) };
      const forecast = timeSeriesApi.forecastEts(fit, forecastOptions);
      const diagnosticLag = Math.min(24, values.length - 1);
      const diagnostics = {
        ljungBox:timeSeriesApi.checkresiduals(fit.residuals, { frequency, df:0 }),
        acf:timeSeriesApi.acf(fit.residuals, { lagMax:diagnosticLag, naAction:'pass', ci:0.95 }),
        pacf:timeSeriesApi.pacf(fit.residuals, { lagMax:diagnosticLag, naAction:'pass' }),
        accuracy:timeSeriesApi.accuracy({ y:fit.x, fitted:fit.fitted }, { frequency }),
      };
      const plotApi = await loadRStatsPlot();
      const plotData = plotApi.forecastPlotData(values, forecast, { start:1, frequency });
      const orderName = orderVariable ? (orderVariable.label || orderVariable.name) : t('arimaWorksheetOrder');
      result = { kind:'ets', values:fit, forecast, plotData, diagnostics, orderName,
        randomness: { seed, seedProvided: true, simulationUsed: !Array.isArray(forecast.variance), generator: 'rStats.js' },
        formattedByLocale:Object.fromEntries(supportedLocales.map(({ code }) => [code, formatEtsSummary(fit, forecast, code, orderName)])) };
    } else if (executionSection === 'stationarity') {
      const valueVariable=executionDataset.variables.find((v)=>v.id===getOption('stationValueVariable'));
      const orderVariable=executionDataset.variables.find((v)=>v.id===getOption('stationOrderVariable'));
      if(!valueVariable||!['number','integer'].includes(valueVariable.type)||(orderVariable&&orderVariable.id===valueVariable.id)) throw new Error(t('stationNumericSeriesRequired'));
      let orderedRows=executionDataset.rows.map((row,index)=>({row,index,order:orderVariable?row[orderVariable.name]:null}));
      if(orderVariable) orderedRows.sort((a,b)=>{
        const av=a.order,bv=b.order;
        if(av===null||av===undefined||av==='') return bv===null||bv===undefined||bv===''?a.index-b.index:1;
        if(bv===null||bv===undefined||bv==='') return -1;
        if(typeof av==='number'&&typeof bv==='number') return av-bv||a.index-b.index;
        return String(av).localeCompare(String(bv),locale.value,{numeric:true})||a.index-b.index;
      });
      const rawValues=orderedRows.map(({row})=>row[valueVariable.name]);
      if(rawValues.some((v)=>v!==null&&v!==undefined&&v!==''&&!Number.isFinite(Number(v)))) throw new Error(t('stationNumericSeriesRequired'));
      const values=rawValues.map((v)=>v===null||v===undefined||v===''?NaN:Number(v));
      const observed=values.filter(Number.isFinite), frequency=Number(getOption('stationFrequency'));
      const maxD=Number(getOption('stationDMax')), maxSeasonalD=Number(getOption('stationDSeasonalMax')), alpha=Number(getOption('stationAlpha'));
      if(!Number.isInteger(frequency)||frequency<1||!Number.isInteger(maxD)||maxD<0||!Number.isInteger(maxSeasonalD)||maxSeasonalD<0||!(alpha>=0.01&&alpha<=0.1)) throw new Error(t('stationInvalidOptions'));
      if(observed.length<10) throw new Error(t('stationInsufficientData'));
      const timeSeriesApi=await loadRStatsTimeSeries();
      const d=timeSeriesApi.ndiffs(values,{test:getOption('stationDTest'),alpha,type:getOption('stationDType'),maxD});
      let D=0;
      if(frequency>1){
        if(getOption('stationDSeasonalTest')==='seas'&&observed.length<=2*frequency) throw new Error(t('stationSeasonalNeedsTwoPeriods'));
        if(getOption('stationDSeasonalTest')==='ocsb'&&observed.length<=frequency+5) throw new Error(t('stationOcsbNeedsMoreData'));
        D=timeSeriesApi.nsdiffs(values,{frequency,test:getOption('stationDSeasonalTest'),maxD:maxSeasonalD});
      }
      const orderName=orderVariable?(orderVariable.label||orderVariable.name):t('arimaWorksheetOrder');
      result={kind:'stationarity',values:{d,D},d,D,frequency,observed:observed.length,missing:values.length-observed.length,
        tests:{d:getOption('stationDTest'),type:getOption('stationDType'),alpha,maxD,seasonal:frequency>1?getOption('stationDSeasonalTest'):'none',maxSeasonalD},
        orderName,formattedByLocale:Object.fromEntries(supportedLocales.map(({code})=>[code,api.formatResult({d,D},code)]))};
    } else if (executionSection === 'decomposition') {
      const valueVariable = executionDataset.variables.find((v) => v.id === getOption('decompValueVariable'));
      const orderVariable = executionDataset.variables.find((v) => v.id === getOption('decompOrderVariable'));
      if (!valueVariable || !['number','integer'].includes(valueVariable.type) || (orderVariable && orderVariable.id === valueVariable.id)) throw new Error(t('decompNumericSeriesRequired'));
      let orderedRows = executionDataset.rows.map((row, index) => ({ row, index, order:orderVariable ? row[orderVariable.name] : null }));
      if (orderVariable) orderedRows.sort((a,b) => {
        const av=a.order,bv=b.order;
        if (av===null||av===undefined||av==='') return bv===null||bv===undefined||bv==='' ? a.index-b.index : 1;
        if (bv===null||bv===undefined||bv==='') return -1;
        if (typeof av==='number'&&typeof bv==='number') return av-bv||a.index-b.index;
        return String(av).localeCompare(String(bv),locale.value,{numeric:true})||a.index-b.index;
      });
      const rawValues=orderedRows.map(({row})=>row[valueVariable.name]);
      if (rawValues.some((v)=>v!==null&&v!==undefined&&v!==''&&!Number.isFinite(Number(v)))) throw new Error(t('decompNumericSeriesRequired'));
      const values=rawValues.map((v)=>v===null||v===undefined||v===''?NaN:Number(v));
      const frequency=Number(getOption('decompFrequency'));
      if (!Number.isInteger(frequency)||frequency<1) throw new Error(t('decompInvalidFrequency'));
      const sWindowText=String(getOption('decompSWindow')).trim().toLowerCase();
      const sWindow=sWindowText==='periodic'?'periodic':Number(sWindowText);
      if (sWindow!=='periodic'&&(!Number.isFinite(sWindow)||sWindow<1)) throw new Error(t('decompInvalidSWindow'));
      const timeSeriesApi=await loadRStatsTimeSeries();
      const orderName=orderVariable?(orderVariable.label||orderVariable.name):t('arimaWorksheetOrder');
      let decomposition;
      if (getOption('decompMethod')==='stl') {
        if (frequency<2||values.length<=2*frequency) throw new Error(t('decompNeedsTwoPeriods'));
        if (values.some(Number.isNaN)) throw new Error(t('decompStlNoMissing'));
        const optionalNumber=(v)=>v===''||v===null||v===undefined?undefined:Number(v);
        const optional={ tWindow:optionalNumber(getOption('decompTWindow')), lWindow:optionalNumber(getOption('decompLWindow')),
          sJump:optionalNumber(getOption('decompSJump')), tJump:optionalNumber(getOption('decompTJump')), lJump:optionalNumber(getOption('decompLJump')),
          inner:optionalNumber(getOption('decompInner')), outer:optionalNumber(getOption('decompOuter')) };
        if (Object.values(optional).some((v)=>v!==undefined&&!Number.isFinite(v))) throw new Error(t('decompInvalidOptions'));
        decomposition=timeSeriesApi.stl(values,{frequency,sWindow,sDegree:Number(getOption('decompSDegree')),tDegree:Number(getOption('decompTDegree')),
          ...(getOption('decompLDegree')==='auto'?{}:{lDegree:Number(getOption('decompLDegree'))}),robust:getOption('decompRobust'),
          ...Object.fromEntries(Object.entries(optional).filter(([,v])=>v!==undefined))});
      } else {
        if (frequency>1&&values.length<=2*frequency) throw new Error(t('decompNeedsTwoPeriods'));
        if (values.filter(Number.isFinite).length<2) throw new Error(t('decompNeedsTwoObservations'));
        decomposition=timeSeriesApi.mstl(values,{frequency,sWindow,robust:getOption('decompRobust')});
      }
      result={kind:'decomposition',values:decomposition,series:values,method:getOption('decompMethod'),frequency,orderName};
    } else if (executionSection === 'tscv') {
      const valueVariable = executionDataset.variables.find((v) => v.id === getOption('tscvValueVariable'));
      const orderVariable = executionDataset.variables.find((v) => v.id === getOption('tscvOrderVariable'));
      if (!valueVariable || !['number', 'integer'].includes(valueVariable.type) || (orderVariable && orderVariable.id === valueVariable.id)) throw new Error(t('tscvNumericSeriesRequired'));
      let orderedRows = executionDataset.rows.map((row, index) => ({ row, index, order: orderVariable ? row[orderVariable.name] : null }));
      if (orderVariable) orderedRows.sort((a, b) => {
        const av = a.order, bv = b.order;
        if (av === null || av === undefined || av === '') return bv === null || bv === undefined || bv === '' ? a.index - b.index : 1;
        if (bv === null || bv === undefined || bv === '') return -1;
        if (typeof av === 'number' && typeof bv === 'number') return av - bv || a.index - b.index;
        return String(av).localeCompare(String(bv), locale.value, { numeric:true }) || a.index - b.index;
      });
      const rawValues = orderedRows.map(({ row }) => row[valueVariable.name]);
      if (rawValues.some((v) => v !== null && v !== undefined && v !== '' && !Number.isFinite(Number(v)))) throw new Error(t('tscvNumericSeriesRequired'));
      const values = rawValues.map((v) => v === null || v === undefined || v === '' ? NaN : Number(v));
      const frequency = Number(getOption('tscvFrequency')), horizon = Number(getOption('tscvHorizon')), initialWindow = Number(getOption('tscvInitialWindow'));
      if (!Number.isInteger(frequency) || frequency < 1 || !Number.isInteger(horizon) || horizon < 1 || !Number.isInteger(initialWindow) || initialWindow < 2 || initialWindow >= values.length) throw new Error(t('tscvInvalidOptions'));
      if (values.filter(Number.isFinite).length < initialWindow + horizon) throw new Error(t('tscvInsufficientData'));
      if (getOption('tscvFamily')==='arima' && values.some((v)=>!Number.isFinite(v))) throw new Error(t('tscvArimaMissingNotSupported'));
      const arimaOrders=[getOption('tscvArimaP'),getOption('tscvArimaD'),getOption('tscvArimaQ'),getOption('tscvArimaSeasonalP'),getOption('tscvArimaSeasonalD'),getOption('tscvArimaSeasonalQ')].map(Number);
      if(getOption('tscvFamily')==='arima'&&getOption('tscvArimaMode')==='manual'&&arimaOrders.some((v)=>!Number.isInteger(v)||v<0)) throw new Error(t('arimaInvalidOrders'));
      if(getOption('tscvFamily')==='arima'&&getOption('tscvArimaMode')==='manual'&&frequency===1&&arimaOrders.slice(3).some((v)=>v>0)) throw new Error(t('arimaSeasonalityNeedsFrequency'));
      const autoNumbers=[getOption('tscvAutoNmodels'),getOption('tscvAutoMaxP'),getOption('tscvAutoMaxQ'),getOption('tscvAutoMaxSeasonalP'),getOption('tscvAutoMaxSeasonalQ'),getOption('tscvAutoMaxOrder'),getOption('tscvAutoMaxD'),getOption('tscvAutoMaxSeasonalD')].map(Number);
      if(getOption('tscvFamily')==='arima'&&getOption('tscvArimaMode')==='auto'&&(autoNumbers.some((v)=>!Number.isInteger(v)||v<0)||autoNumbers[0]<4||!(getOption('tscvAutoAlpha')>=0.01&&getOption('tscvAutoAlpha')<=0.1))) throw new Error(t('tscvInvalidAutoOptions'));
      const timeSeriesApi = await loadRStatsTimeSeries();
      const lambdaText=String(getOption('tscvLambda')).trim();
      const lambda=lambdaText===''?undefined:(lambdaText.toLowerCase()==='auto'?'auto':Number(lambdaText));
      if(lambda!==undefined&&lambda!=='auto'&&!Number.isFinite(lambda)) throw new Error(t('etsLambdaNeedsPositive'));
      if(lambda!==undefined&&values.some((v)=>Number.isFinite(v)&&v<=0)) throw new Error(t('etsLambdaNeedsPositive'));
      let initialFit=null, modelName='';
      const errors = timeSeriesApi.tsCV(values, (training, h) => {
        if (training.length < initialWindow) return Array.from({ length:h }, () => NaN);
        if (getOption('tscvFamily')==='ets') {
          const model = String(getOption('tscvModel')).toUpperCase();
          if (!/^[AMZ][ANMZ][ANMZ]$/.test(model)) throw new Error(t('etsInvalidModel'));
          if (getOption('tscvDamped') === 'yes' && model[1] === 'N') throw new Error(t('etsDampedTrendRequired'));
          if (model.includes('M') && training.some((v) => Number.isFinite(v) && v <= 0)) throw new Error(t('etsMultiplicativeNeedsPositive'));
          if (lambda==='auto') throw new Error(t('tscvAutoLambdaArimaOnly'));
          const fitOptions = { frequency, model, ic:getOption('tscvIc'), additiveOnly:getOption('tscvAdditiveOnly'), restrict:getOption('tscvRestrict'),
            ...(getOption('tscvDamped') === 'auto' ? {} : { damped:getOption('tscvDamped') === 'yes' }), ...(lambda === undefined ? {} : { lambda }) };
          const fit = timeSeriesApi.ets(training, fitOptions);
          const forecast=timeSeriesApi.forecastEts(fit, { h });
          if (training.length === initialWindow) { initialFit=fit; modelName=fit.method; }
          return forecast.mean;
        }
        const fit=getOption('tscvArimaMode')==='auto'
          ? timeSeriesApi.autoArima(training,{frequency,ic:getOption('tscvAutoIc'),stepwise:getOption('tscvAutoStepwise'),nmodels:Number(getOption('tscvAutoNmodels')),
              approximation:getOption('tscvAutoApproximation'),maxP:Number(getOption('tscvAutoMaxP')),maxQ:Number(getOption('tscvAutoMaxQ')),
              maxSeasonalP:Number(getOption('tscvAutoMaxSeasonalP')),maxSeasonalQ:Number(getOption('tscvAutoMaxSeasonalQ')),maxOrder:Number(getOption('tscvAutoMaxOrder')),
              maxD:Number(getOption('tscvAutoMaxD')),maxSeasonalD:Number(getOption('tscvAutoMaxSeasonalD')),test:getOption('tscvAutoTest'),seasonalTest:getOption('tscvAutoSeasonalTest'),
              alpha:Number(getOption('tscvAutoAlpha')),stationary:getOption('tscvAutoStationary'),allowmean:getOption('tscvAutoAllowMean'),allowdrift:getOption('tscvAutoAllowDrift'),
              ...(lambda===undefined?{}:{lambda})})
          : timeSeriesApi.forecastArima(training,{frequency,order:arimaOrders.slice(0,3),seasonal:arimaOrders.slice(3),method:getOption('tscvArimaMethod'),
              includeMean:getOption('tscvIncludeMean'),includeDrift:getOption('tscvIncludeDrift'),...(lambda===undefined?{}:{lambda})});
        const forecast=timeSeriesApi.forecastFromArima(fit,{h});
        if(training.length===initialWindow){initialFit=fit;modelName=forecast.method;}
        return forecast.mean;
      }, { h:horizon });
      if (!initialFit) throw new Error(t('tscvInitialFitFailed'));
      const accuracyByHorizon = Array.from({ length:horizon }, (_, k) => {
        const observed = [], predicted = [];
        errors.forEach((row, origin) => {
          const error = row[k], actual = values[origin + k + 1];
          if (Number.isFinite(error) && Number.isFinite(actual)) { observed.push(actual); predicted.push(actual - error); }
        });
        if (!observed.length) throw new Error(t('tscvNoValidForecasts'));
        const result = timeSeriesApi.accuracy({ y:values.slice(0, initialWindow), fitted:initialFit.fitted }, { frequency,
          test:{ y:observed, forecast:predicted } });
        return { horizon:k + 1, n:observed.length, ...result.test };
      });
      const orderName = orderVariable ? (orderVariable.label || orderVariable.name) : t('arimaWorksheetOrder');
      result = { kind:'tscv', values:accuracyByHorizon, errors, accuracyByHorizon, initialWindow, horizon, frequency,
        model:modelName, family:getOption('tscvFamily'), arimaMode:getOption('tscvArimaMode'), orderName, formattedByLocale:Object.fromEntries(supportedLocales.map(({ code }) => [code, api.formatResult(accuracyByHorizon, code)])) };
    } else if (executionSection === 'spectral-analysis') {
      const selected=getOption('spectrumSeriesVariables').map((id)=>executionDataset.variables.find((v)=>v.id===id)).filter(Boolean);
      if(!selected.length)throw new Error(t('spectrumNoSeries'));
      if(getOption('spectrumMethod')==='ar'&&selected.length!==1)throw new Error(t('spectrumOnlyOneAr'));
      const frequency=Number(getOption('spectrumFrequency')),taper=Number(getOption('spectrumTaper')),pad=Number(getOption('spectrumPad'));
      if(!Number.isFinite(frequency)||frequency<=0||!Number.isFinite(taper)||taper<0||taper>0.5||!Number.isFinite(pad)||pad<0)throw new Error(t('spectrumInvalidOptions'));
      const columns=selected.map((variable)=>executionDataset.rows.map((row)=>row[variable.name]===null||row[variable.name]===undefined||row[variable.name]===''?NaN:Number(row[variable.name])));
      if(columns.some((values)=>values.some((v)=>!Number.isFinite(v)&&!Number.isNaN(v))))throw new Error(t('spectrumInvalidOptions'));
      const timeSeriesApi=await loadRStatsTimeSeries();
      let spectralResult,methodName;
      if(getOption('spectrumMethod')==='ar'){
        const nFreq=Number(getOption('spectrumNFreq')),orderText=String(getOption('spectrumArOrder')).trim(),order=orderText===''?undefined:Number(orderText);
        if(!Number.isInteger(nFreq)||nFreq<1||(order!==undefined&&(!Number.isInteger(order)||order<0)))throw new Error(t('spectrumInvalidOptions'));
        spectralResult=timeSeriesApi.spectrum(columns[0],{method:'ar',frequency,nFreq,arMethod:getOption('spectrumArMethod'),naAction:getOption('spectrumNaAction'),...(order===undefined?{}:{order})});
        methodName='spectrum(method: "ar")';
      }else{
        const options={frequency,taper,pad,fast:getOption('spectrumFast'),demean:getOption('spectrumDemean'),detrend:getOption('spectrumDetrend'),naAction:getOption('spectrumNaAction')};
        if(getOption('spectrumSmoothingMode')==='spans'){
          const spans=String(getOption('spectrumSpans')).split(',').map((x)=>Number(x.trim()));
          if(!spans.length||spans.some((x)=>!Number.isFinite(x)||x<=0))throw new Error(t('spectrumInvalidOptions'));
          options.spans=spans.length===1?spans[0]:spans;
        }else if(getOption('spectrumSmoothingMode')==='kernel'){
          if(getOption('spectrumKernelType')==='custom'){
            const coefficients=String(getOption('spectrumKernelCoefficients')).split(',').map((x)=>Number(x.trim()));
            if(coefficients.length<1||coefficients.some((x)=>!Number.isFinite(x)))throw new Error(t('spectrumInvalidOptions'));
            options.kernel=timeSeriesApi.kernel(coefficients);
          }else if(['daniell','modified.daniell'].includes(getOption('spectrumKernelType'))){
            const m=String(getOption('spectrumKernelM')).split(',').map((x)=>Number(x.trim()));
            if(!m.length||m.some((x)=>!Number.isInteger(x)||x<0))throw new Error(t('spectrumInvalidOptions'));
            options.kernel=timeSeriesApi.kernel(getOption('spectrumKernelType'),{m:m.length===1?m[0]:m});
          }else{
            const r=Number(getOption('spectrumKernelR'));
            if(!Number.isInteger(r)||r<1)throw new Error(t('spectrumInvalidOptions'));
            options.kernel=timeSeriesApi.kernel(getOption('spectrumKernelType'),{r});
          }
        }
        spectralResult=timeSeriesApi.specPgram(columns.length===1?columns[0]:columns,options);
        methodName='spec.pgram()';
      }
      const freq=spectralResult.freq||[];
      const spectra=getOption('spectrumMethod')==='ar'?[spectralResult.spec||[]]:(spectralResult.spec||[]);
      const series=selected.map((variable,index)=>{
        const spec=spectra[index]||[],finite=spec.map((value,i)=>({value,index:i})).filter((x)=>Number.isFinite(x.value)&&Number.isFinite(freq[x.index]));
        const peak=finite.reduce((best,item)=>!best||item.value>best.value?item:best,null);
        const dominantFrequency=peak?freq[peak.index]:NaN;
        return {id:variable.id,name:variable.label||variable.name,freq,spec,dominantFrequency,dominantPeriod:dominantFrequency>0?1/dominantFrequency:dominantFrequency===0?Infinity:NaN};
      });
      const pairs=[];
      if(getOption('spectrumMethod')==='pgram'&&selected.length>1){
        let pairIndex=0;
        for(let j=1;j<selected.length;j++)for(let i=0;i<j;i++){
          pairs.push({name:selected[i].name+' / '+selected[j].name,coherency:spectralResult.coh?.[pairIndex]||[],phase:spectralResult.phase?.[pairIndex]||[]});
          pairIndex++;
        }
      }
      const cumulative=[];
      if(getOption('spectrumCpgramEnabled')){
        for(let i=0;i<selected.length;i++){
          try{cumulative.push({id:selected[i].id,name:selected[i].name,result:timeSeriesApi.cpgram(columns[i],{frequency,taper})});}
          catch(error){cumulative.push({id:selected[i].id,name:selected[i].name,error:error.message||String(error)});}
        }
      }
      const warnings=[...(spectralResult.warnings||[]),...cumulative.filter((x)=>x.error).map((x)=>x.name+': '+x.error)];
      const metadata={df:spectralResult.df,bandwidth:spectralResult.bandwidth,order:spectralResult.order,origN:spectralResult.origN,nUsed:spectralResult.nUsed};
      const formattedByLocale=Object.fromEntries(supportedLocales.map(({code})=>{
        const tr=createTranslator(code),nf=new Intl.NumberFormat(code,{maximumFractionDigits:4});
        return [code,[tr('spectral-analysis'),methodName,...series.map((s)=>s.name+': '+tr('spectrumDominant')+' '+nf.format(s.dominantFrequency)+'; '+tr('spectrumPeriod')+' '+nf.format(s.dominantPeriod))].join('\n')];
      }));
      result={kind:'spectral-analysis',values:series,series,pairs,cumulative,frequency,methodName,metadata,logY:getOption('spectrumLogY'),warnings,formattedByLocale};
    } else if (executionSection === 'forecast-comparison') {
      const valueVariable = executionDataset.variables.find((v) => v.id === getOption('forecastCompareValueVariable'));
      const orderVariable = executionDataset.variables.find((v) => v.id === getOption('forecastCompareOrderVariable'));
      if (!valueVariable || !['number','integer'].includes(valueVariable.type) || (orderVariable && orderVariable.id === valueVariable.id)) throw new Error(t('etsNumericSeriesRequired'));
      const orderedRows = executionDataset.rows.map((row,index) => ({ row,index,order:orderVariable ? row[orderVariable.name] : index })).sort((a,b) => {
        const av=a.order,bv=b.order;
        if (av===null || av===undefined || av==='') return bv===null || bv===undefined || bv==='' ? a.index-b.index : 1;
        if (bv===null || bv===undefined || bv==='') return -1;
        if (typeof av==='number' && typeof bv==='number') return av-bv || a.index-b.index;
        return String(av).localeCompare(String(bv),locale.value,{numeric:true}) || a.index-b.index;
      });
      const rawValues = orderedRows.map(({row}) => row[valueVariable.name]);
      if (rawValues.some((v) => v!==null && v!==undefined && v!=='' && !Number.isFinite(Number(v)))) throw new Error(t('etsNumericSeriesRequired'));
      const values = rawValues.map((v) => v===null || v===undefined || v==='' ? NaN : Number(v));
      const frequency=Number(getOption('forecastCompareFrequency')), horizon=Number(getOption('forecastCompareHorizon'));
      const initialWindow=Number(getOption('forecastCompareInitialWindow')), level=Number(getOption('forecastCompareLevel'));
      const power=Number(getOption('forecastComparePower')), alternative=getOption('forecastCompareAlternative');
      const selectedMethods=[...new Set(getOption('forecastCompareModels'))];
      if (!Number.isInteger(frequency)||frequency<1||!Number.isInteger(horizon)||horizon<1||!Number.isInteger(initialWindow)||initialWindow<2||
          initialWindow+horizon>values.length||values.filter(Number.isFinite).length<initialWindow+1||!(level>0&&level<100)||
          !Number.isFinite(power)||power<=0||!['two.sided','less','greater'].includes(alternative)) throw new Error(t('forecastCompareInvalidOptions'));
      if (selectedMethods.length<2||selectedMethods.some((id)=>!forecastCompareAvailableMethods.includes(id))||!selectedMethods.includes(getOption('forecastCompareReference'))) throw new Error(t('forecastCompareNeedsTwoModels'));
      const usesCroston=selectedMethods.some((id)=>id.startsWith('croston'));
      const crostonAlpha=Number(getOption('forecastCompareCrostonAlpha'));
      if(usesCroston&&(!Number.isFinite(crostonAlpha)||crostonAlpha<0||crostonAlpha>1||
        values.some((value)=>!Number.isFinite(value)||value<0)||values.filter((value)=>value>0).length<2||
        values.slice(0,initialWindow).filter((value)=>value>0).length<2)) throw new Error(t('forecastCompareCrostonInvalid'));
      const minimumWindow=Math.max(2,
        ...(selectedMethods.includes('snaive')?[frequency+1]:[]),
        ...(selectedMethods.includes('hw')?[frequency+3]:[]),
        ...(selectedMethods.includes('stlf')?[2*frequency+1]:[]),
        ...(selectedMethods.includes('tslm')&&getOption('forecastCompareTslmSeason')?[frequency+2]:[]),
        ...(selectedMethods.includes('tslm')&&!getOption('forecastCompareTslmSeason')&&getOption('forecastCompareTslmTrend')?[3]:[]),
        ...(selectedMethods.includes('tslm')&&!getOption('forecastCompareTslmSeason')&&!getOption('forecastCompareTslmTrend')?[2]:[]),
        ...(selectedMethods.includes('ets')&&String(getOption('etsModel')).toUpperCase()[2]!=='N'&&frequency>1?[2*frequency]:[]),
        ...(selectedMethods.includes('arima')&&getOption('arimaSeasonalP')+getOption('arimaSeasonalD')+getOption('arimaSeasonalQ')>0&&frequency>1?[2*frequency+1]:[]),
        ...(selectedMethods.includes('auto-arima')&&getOption('arimaSeasonal')&&frequency>1&&(getOption('arimaMaxSeasonalP')+getOption('arimaMaxSeasonalQ')+getOption('arimaMaxSeasonalD')>0)?[2*frequency+1]:[]));
      if (initialWindow<minimumWindow || (selectedMethods.includes('stlf')&&frequency<=1) || (selectedMethods.includes('hw')&&frequency<=1) ||
        (selectedMethods.includes('tslm')&&getOption('forecastCompareTslmSeason')&&frequency<=1)) throw new Error(t('forecastCompareInvalidOptions'));
      let etsSeedValue=getOption('etsSeed')===''?undefined:Number(getOption('etsSeed'));
      const etsEnabled=selectedMethods.includes('ets');
      if (etsEnabled && etsSeedValue === undefined) {
        etsSeedValue = createAnalysisSeed();
        executionOptions.etsSeed = String(etsSeedValue);
      }
      const etsModelCode=String(getOption('etsModel')).toUpperCase();
      const etsLambdaValue=getOption('etsLambda')===''?undefined:Number(getOption('etsLambda'));
      const etsNmseValue=Number(getOption('etsNmse'));
      const etsFixed={alpha:getOption('etsAlpha')===''?undefined:Number(getOption('etsAlpha')),beta:getOption('etsBeta')===''?undefined:Number(getOption('etsBeta')),
        gamma:getOption('etsGamma')===''?undefined:Number(getOption('etsGamma')),phi:getOption('etsPhi')===''?undefined:Number(getOption('etsPhi'))};
      const etsNpathsValue=getOption('etsNpaths')===''?undefined:Number(getOption('etsNpaths'));
      const usesArima=selectedMethods.some(id=>id==='arima'||id==='auto-arima');
      const fixedArimaOrders=[getOption('arimaP'),getOption('arimaD'),getOption('arimaQ'),getOption('arimaSeasonalP'),getOption('arimaSeasonalD'),getOption('arimaSeasonalQ')].map(Number);
      const autoArimaNumbers=[getOption('arimaNmodels'),getOption('arimaMaxP'),getOption('arimaMaxQ'),getOption('arimaMaxSeasonalP'),getOption('arimaMaxSeasonalQ'),getOption('arimaMaxOrder'),getOption('arimaMaxD'),getOption('arimaMaxSeasonalD'),
        getOption('arimaStartP'),getOption('arimaStartQ'),getOption('arimaStartSeasonalP'),getOption('arimaStartSeasonalQ')].map(Number);
      const autoD=String(getOption('arimaAutoD')).trim()===''?undefined:Number(getOption('arimaAutoD'));
      const autoSeasonalD=String(getOption('arimaAutoSeasonalD')).trim()===''?undefined:Number(getOption('arimaAutoSeasonalD'));
      if(usesArima&&values.some(v=>!Number.isFinite(v))) throw new Error(t('tscvArimaMissingNotSupported'));
      if(selectedMethods.includes('arima')&&(fixedArimaOrders.some(v=>!Number.isInteger(v)||v<0)||
        (frequency===1&&fixedArimaOrders.slice(3).some(v=>v>0)))) throw new Error(t('arimaInvalidOrders'));
      if(selectedMethods.includes('auto-arima')&&(autoArimaNumbers.some(v=>!Number.isInteger(v)||v<0)||autoArimaNumbers[0]<1||
        !(Number(getOption('arimaAlpha'))>=0.01&&Number(getOption('arimaAlpha'))<=0.1)||
        (autoD!==undefined&&(!Number.isInteger(autoD)||autoD<0))||
        (autoSeasonalD!==undefined&&(!Number.isInteger(autoSeasonalD)||autoSeasonalD<0))||
        (getOption('arimaSeasonal')&&frequency===1))) throw new Error(t('tscvInvalidAutoOptions'));
      const xregIds=usesArima?[...new Set(getOption('forecastCompareXregVariables'))]:[];
      const xregVariables=xregIds.map(id=>executionDataset.variables.find(variable=>variable.id===id));
      if(usesArima&&xregIds.some((id,i)=>!xregVariables[i]||id===valueVariable.id||xregVariables[i].role==='id'||
        !numericColumnVariables.value?.some(variable=>variable.id===id))) throw new Error(t('forecastCompareXregInvalid'));
      const xregNames=xregVariables.map(variable=>variable.name);
      const xregColumns=xregVariables.map(variable=>orderedRows.map(({row})=>{
        const raw=row[variable.name];return raw===null||raw===undefined||raw===''?NaN:Number(raw);
      }));
      if(xregColumns.some(column=>column.length!==values.length||column.some(value=>!Number.isFinite(value)))) throw new Error(t('forecastCompareXregInvalid'));
      const parseFutureXreg=(input)=>{
        const text=String(input||'').trim();
        if(!text)return [];
        return text.split(/\r?\n/).map(line=>line.trim()===''?[]:line.trim().split(/[,;\t ]+/).map(Number));
      };
      const futureXregRows=xregIds.length?parseFutureXreg(getOption('forecastCompareFutureXreg')):[];
      if(xregIds.length&&(futureXregRows.length!==horizon||futureXregRows.some(row=>row.length!==xregIds.length||row.some(value=>!Number.isFinite(value))))) throw new Error(t('forecastCompareXregInvalid'));
      const futureXregColumns=xregIds.map((id,column)=>futureXregRows.map(row=>row[column]));
      const xregForOrigin=(start,h)=>xregIds.length?xregColumns.map(column=>column.slice(start,start+h)):[];
      if(usesArima&&getOption('arimaLambda')==='auto'&&values.some(v=>v<=0)) throw new Error(t('etsLambdaNeedsPositive'));
      if(usesArima&&getOption('arimaIncludeConstant')!=='auto'&&!['yes','no'].includes(getOption('arimaIncludeConstant'))) throw new Error(t('forecastCompareInvalidOptions'));
      if(etsEnabled&&(!/^[AMZ][ANMZ][ANMZ]$/.test(etsModelCode)||
        (getOption('etsDamped')==='yes'&&etsModelCode[1]==='N')||
        (etsModelCode.includes('M')&&values.some(v=>Number.isFinite(v)&&v<=0))||
        (etsLambdaValue!==undefined&&(!Number.isFinite(etsLambdaValue)||values.some(v=>Number.isFinite(v)&&v<=0)))||
        !Number.isInteger(etsNmseValue)||etsNmseValue<1||etsNmseValue>30||
        Object.values(etsFixed).some(v=>v!==undefined&&!Number.isFinite(v))||
        (etsNpathsValue!==undefined&&(!Number.isInteger(etsNpathsValue)||etsNpathsValue<1))||
        (etsSeedValue!==undefined&&!isValidAnalysisSeed(etsSeedValue)))) throw new Error(t('etsInvalidForecastOptions'));
      const sesAlphaText=String(getOption('forecastCompareSesAlpha')).trim();
      const sesAlpha=sesAlphaText===''?undefined:Number(sesAlphaText);
      if (sesAlpha!==undefined&&(!Number.isFinite(sesAlpha)||sesAlpha<0||sesAlpha>1)) throw new Error(t('forecastCompareInvalidOptions'));
      const timeSeriesApi=await loadRStatsTimeSeries();
      const methodOptions=(id,h,trainingLength=values.length) => {
        if(id==='tslm') return {frequency,trend:getOption('forecastCompareTslmTrend'),season:getOption('forecastCompareTslmSeason')};
        if(id==='arima') return {frequency,order:fixedArimaOrders.slice(0,3),seasonal:fixedArimaOrders.slice(3),
          method:getOption('arimaMethod'),includeMean:getOption('arimaIncludeMean'),includeDrift:getOption('arimaIncludeDrift'),
          ...(getOption('arimaIncludeConstant')==='auto'?{}:{includeConstant:getOption('arimaIncludeConstant')==='yes'}),
          ...(getOption('arimaLambda')==='auto'?{lambda:'auto'}:{}),biasadj:getOption('arimaBiasAdj'),
          ...(xregIds.length?{xreg:xregColumns.map(column=>column.slice(0,trainingLength)),xregNames}: {})};
        if(id==='auto-arima') return {frequency,ic:getOption('arimaIc'),stepwise:getOption('arimaStepwise'),nmodels:Number(getOption('arimaNmodels')),
          approximation:getOption('arimaApproximation'),seasonal:getOption('arimaSeasonal'),maxP:Number(getOption('arimaMaxP')),maxQ:Number(getOption('arimaMaxQ')),
          maxSeasonalP:Number(getOption('arimaMaxSeasonalP')),maxSeasonalQ:Number(getOption('arimaMaxSeasonalQ')),maxOrder:Number(getOption('arimaMaxOrder')),
          maxD:Number(getOption('arimaMaxD')),maxSeasonalD:Number(getOption('arimaMaxSeasonalD')),startP:Number(getOption('arimaStartP')),startQ:Number(getOption('arimaStartQ')),
          startSeasonalP:Number(getOption('arimaStartSeasonalP')),startSeasonalQ:Number(getOption('arimaStartSeasonalQ')),test:getOption('arimaTest'),
          seasonalTest:getOption('arimaSeasonalTest'),alpha:Number(getOption('arimaAlpha')),stationary:getOption('arimaStationary'),
          allowmean:getOption('arimaAllowMean'),allowdrift:getOption('arimaAllowDrift'),
          ...(autoD===undefined?{}:{d:autoD}),...(autoSeasonalD===undefined?{}:{D:autoSeasonalD}),
          ...(getOption('arimaLambda')==='auto'?{lambda:'auto'}:{}),biasadj:getOption('arimaBiasAdj'),
          ...(xregIds.length?{xreg:xregColumns.map(column=>column.slice(0,trainingLength)),xregNames}: {})};
        if(id==='ets') return {frequency,model:etsModelCode,ic:getOption('etsIc'),nmse:etsNmseValue,optCrit:getOption('etsOptCrit'),
          additiveOnly:getOption('etsAdditiveOnly'),allowMultiplicativeTrend:getOption('etsAllowMultiplicativeTrend'),restrict:getOption('etsRestrict'),biasadj:getOption('etsForecastBiasAdj'),
          ...(getOption('etsDamped')==='auto'?{}:{damped:getOption('etsDamped')==='yes'}),...(etsLambdaValue===undefined?{}:{lambda:etsLambdaValue}),
          ...(etsFixed.alpha===undefined?{}:{alpha:etsFixed.alpha}),...(etsFixed.beta===undefined?{}:{beta:etsFixed.beta}),
          ...(etsFixed.gamma===undefined?{}:{gamma:etsFixed.gamma}),...(etsFixed.phi===undefined?{}:{phi:etsFixed.phi})};
        if(id.startsWith('croston')) return {h,alpha:crostonAlpha,type:id==='croston'?'croston':id==='croston-sba'?'sba':'sbj'};
        const options={h,level:[level]};
        if (id==='rwf') options.drift=getOption('forecastCompareDrift');
        if (['snaive','hw','thetaf','stlf'].includes(id)) options.frequency=frequency;
        if (id==='ses') { options.initial=getOption('forecastCompareSesInitial'); if(sesAlpha!==undefined) options.alpha=sesAlpha; }
        if (id==='holt') { options.initial=getOption('forecastCompareHoltInitial'); options.damped=getOption('forecastCompareHoltDamped'); options.exponential=getOption('forecastCompareHoltExponential'); }
        if (id==='hw') { options.initial=getOption('forecastCompareHwInitial'); options.seasonal=getOption('forecastCompareHwSeasonal'); options.damped=getOption('forecastCompareHwDamped'); }
        return options;
      };
      const etsForecastOptions=(h)=>({h,level:[level],biasadj:getOption('etsForecastBiasAdj'),
        ...(etsNpathsValue===undefined?{}:{npaths:etsNpathsValue}),...(etsSeedValue===undefined?{}:{seed:etsSeedValue})});
      const longestSegment=(isValid) => {
        let best={start:-1,length:0},start=-1;
        for(let i=0;i<values.length;i++){
          if(isValid(i)){if(start<0)start=i;}
          else if(start>=0){if(i-start>best.length)best={start,length:i-start};start=-1;}
        }
        if(start>=0&&values.length-start>best.length)best={start,length:values.length-start};
        return best;
      };
      const methodRuns=[];
      for(const id of selectedMethods){
        const forecastFunction=(id==='tslm'||id==='ets'||id==='arima'||id==='auto-arima')?null:(id.startsWith('croston')?timeSeriesApi.croston:timeSeriesApi[id]);
        let initialFit=null;
        const errors=timeSeriesApi.tsCV(values,(training,h)=>{
          if(training.length<initialWindow)return Array.from({length:h},()=>NaN);
          const fit=id==='tslm'?timeSeriesApi.tslm(training,methodOptions(id,h,training.length)):
            id==='ets'?timeSeriesApi.ets(training,methodOptions(id,h)):
            id==='arima'?timeSeriesApi.forecastArima(training,methodOptions(id,h,training.length)):
            id==='auto-arima'?timeSeriesApi.autoArima(training,methodOptions(id,h,training.length)):forecastFunction(training,methodOptions(id,h));
          if(training.length===initialWindow)initialFit=fit;
          return id==='tslm'?fit.forecast(h,[level]).mean:
            id==='ets'?timeSeriesApi.forecastEts(fit,etsForecastOptions(h)).mean:
            (id==='arima'||id==='auto-arima')?timeSeriesApi.forecastFromArima(fit,{h,level:[level],biasadj:getOption('arimaBiasAdj'),
              ...(xregIds.length?{xreg:xregForOrigin(training.length,h)}:{})}).mean:fit.mean;
        },{h:horizon});
        let forecast=null,forecastError='';
        try{
          if(id==='tslm'){
            const fit=timeSeriesApi.tslm(values,methodOptions(id,horizon));
            forecast={...fit.forecast(horizon,[level]),method:'TSLM'};
          }else if(id==='ets'){
            const fit=timeSeriesApi.ets(values,methodOptions(id,horizon));
            forecast=timeSeriesApi.forecastEts(fit,etsForecastOptions(horizon));
          }else if(id==='arima'||id==='auto-arima'){
            const fit=id==='arima'?timeSeriesApi.forecastArima(values,methodOptions(id,horizon)):timeSeriesApi.autoArima(values,methodOptions(id,horizon,values.length));
            forecast=timeSeriesApi.forecastFromArima(fit,{h:horizon,level:[level],biasadj:getOption('arimaBiasAdj'),
              ...(xregIds.length?{xreg:futureXregColumns}:{})});
          }else forecast=forecastFunction(values,methodOptions(id,horizon));
        }catch(error){forecastError=error.message||String(error);}
        const accuracyByHorizon=Array.from({length:horizon},(_,k)=>{
          const segment=longestSegment((origin)=>Number.isFinite(errors[origin]?.[k])&&Number.isFinite(values[origin+k+1]));
          const observed=Array.from({length:segment.length},(_,i)=>values[segment.start+i+k+1]);
          const predicted=observed.map((actual,i)=>actual-errors[segment.start+i][k]);
          const row={horizon:k+1,n:segment.length};
          if(!initialFit){row.error=t('forecastCompareInitialFitFailed');return row;}
          if(!segment.length){row.error=t('forecastCompareNoValidOrigins');return row;}
          try{
            const score=timeSeriesApi.accuracy({y:values.slice(0,initialWindow),fitted:initialFit.fitted},{frequency,test:{y:observed,forecast:predicted}});
            return {...row,...score.test};
          }catch(error){row.error=error.message||String(error);return row;}
        });
        const warnings=[...(initialFit?.warnings||[]),...(forecast?.warnings||[])];
        methodRuns.push({id,name:id==='tslm'?'TSLM':(initialFit?.method||forecast?.method||id),errors,initialFit,forecast,intervalsAvailable:Boolean(forecast?.lower?.length&&forecast?.upper?.length),accuracyByHorizon,
          status:initialFit&&forecast?'ok':'partial',error:[!initialFit?t('forecastCompareInitialFitFailed'):'',forecastError].filter(Boolean).join(' '),warnings:[...new Set(warnings)]});
      }
      const referenceRun=methodRuns.find((method)=>method.id===getOption('forecastCompareReference'));
      for(const method of methodRuns){
        method.accuracyByHorizon=method.accuracyByHorizon.map((row,k)=>{
          if(method.id===getOption('forecastCompareReference'))return {...row,dm:null,dmError:''};
          if(!referenceRun)return {...row,dm:null,dmError:t('forecastCompareInsufficientDm')};
          const segment=longestSegment((origin)=>Number.isFinite(method.errors[origin]?.[k])&&Number.isFinite(referenceRun.errors[origin]?.[k]));
          if(segment.length<k+1)return {...row,dm:null,dmError:t('forecastCompareInsufficientDm')};
          const e1=Array.from({length:segment.length},(_,i)=>method.errors[segment.start+i][k]);
          const e2=Array.from({length:segment.length},(_,i)=>referenceRun.errors[segment.start+i][k]);
          try{return {...row,dm:timeSeriesApi.dmTest(e1,e2,{h:k+1,power,alternative}),dmError:''};}
          catch(error){return {...row,dm:null,dmError:error.message||String(error)};}
        });
      }
      const methods=methodRuns.map(({errors,initialFit,...method})=>method);
      const etsRun=methods.find((method)=>method.id==='ets');
      const randomness=etsEnabled?{
        seed:etsSeedValue,seedProvided:true,
        simulationUsed:Boolean(etsRun?.forecast&&!Array.isArray(etsRun.forecast.variance)),
        generator:'rStats.js',
      }:null;
      const orderName=orderVariable?(orderVariable.label||orderVariable.name):t('arimaWorksheetOrder');
      const formattedByLocale=Object.fromEntries(supportedLocales.map(({code})=>{
        const tr=createTranslator(code),nf=new Intl.NumberFormat(code,{maximumFractionDigits:4});
        const lines=[tr('forecast-comparison'),tr('tscvInitialWindow')+': '+initialWindow,tr('etsForecastHorizon')+': '+horizon,
          tr('etsFrequency')+': '+frequency,tr('arimaForecastLevel')+': '+level+'%',tr('forecastCompareReference')+': '+getOption('forecastCompareReference')];
        if(methods.some((method)=>method.forecast&&!method.intervalsAvailable))lines.push(tr('forecastCompareCrostonIntervals'));
        for(const method of methods){
          lines.push(method.id+' ('+method.name+'): '+(method.error||tr('yes')));
          for(const row of method.accuracyByHorizon)lines.push('h='+row.horizon+' n='+row.n+' RMSE='+nf.format(row.RMSE??NaN)+' MAE='+nf.format(row.MAE??NaN)+' MASE='+nf.format(row.MASE??NaN)+' DM p='+nf.format(row.dm?.pValue??NaN));
          if(method.forecast)method.forecast.mean.forEach((value,i)=>lines.push(method.id+' '+tr('arimaForecastStep')+' '+(i+1)+': '+nf.format(value)));
        }
        return [code,lines.join('\n')];
      }));
      result={kind:'forecast-comparison',values:methods,methods,frequency,horizon,initialWindow,level,reference:getOption('forecastCompareReference'),
        alternative,power,orderName,randomness,formattedByLocale};
    } else if (executionSection === 'arima') {
      const valueVariable = executionDataset.variables.find((v) => v.id === getOption('arimaValueVariable'));
      const orderVariable = executionDataset.variables.find((v) => v.id === getOption('arimaOrderVariable'));
      if (!valueVariable || !['number', 'integer'].includes(valueVariable.type) || (orderVariable && orderVariable.id === valueVariable.id)) throw new Error(t('arimaNumericSeriesRequired'));
      let orderedRows = executionDataset.rows.map((row, index) => ({ row, index, order: orderVariable ? row[orderVariable.name] : null }));
      if (orderVariable) orderedRows.sort((a, b) => {
        const av = a.order, bv = b.order;
        if (av === null || av === undefined || av === '') return bv === null || bv === undefined || bv === '' ? a.index - b.index : 1;
        if (bv === null || bv === undefined || bv === '') return -1;
        if (typeof av === 'number' && typeof bv === 'number') return av - bv || a.index - b.index;
        return String(av).localeCompare(String(bv), locale.value, { numeric: true }) || a.index - b.index;
      });
      const values = orderedRows.map(({ row }) => row[valueVariable.name] === null || row[valueVariable.name] === undefined || row[valueVariable.name] === '' ? NaN : Number(row[valueVariable.name]));
      if (values.filter(Number.isFinite).length < 10) throw new Error(t('arimaNeedsTenObservations'));
      const frequency = Number(getOption('arimaFrequency'));
      const orders = [getOption('arimaP'), getOption('arimaD'), getOption('arimaQ'), getOption('arimaSeasonalP'), getOption('arimaSeasonalD'), getOption('arimaSeasonalQ')].map(Number);
      if (!Number.isInteger(frequency) || frequency < 1 || orders.some((v) => !Number.isInteger(v) || v < 0)) throw new Error(t('arimaInvalidOrders'));
      if (frequency === 1 && orders.slice(3).some((v) => v > 0)) throw new Error(t('arimaSeasonalityNeedsFrequency'));
      if (Number(getOption('arimaHorizon')) < 1 || !Number.isInteger(Number(getOption('arimaHorizon')))) throw new Error(t('arimaInvalidHorizon'));
      if (getOption('arimaLambda') === 'auto' && values.some((v) => Number.isFinite(v) && v <= 0)) throw new Error(t('arimaLambdaNeedsPositive'));
      const timeSeriesApi = await loadRStatsTimeSeries();
      let fit;
      if (getOption('arimaMode') === 'auto') {
        const autoOptions = { frequency, ic: getOption('arimaIc'), stepwise: getOption('arimaStepwise'),
          nmodels: Number(getOption('arimaNmodels')), maxP: Number(getOption('arimaMaxP')), maxQ: Number(getOption('arimaMaxQ')),
          maxSeasonalP: Number(getOption('arimaMaxSeasonalP')), maxSeasonalQ: Number(getOption('arimaMaxSeasonalQ')),
          maxOrder: Number(getOption('arimaMaxOrder')), maxD: Number(getOption('arimaMaxD')), maxSeasonalD: Number(getOption('arimaMaxSeasonalD')),
          test: getOption('arimaTest'), seasonalTest: getOption('arimaSeasonalTest'), stationary: getOption('arimaStationary'),
          allowmean: getOption('arimaAllowMean'), allowdrift: getOption('arimaAllowDrift'),
          ...(getOption('arimaLambda') === 'auto' ? { lambda: 'auto' } : {}), biasadj: getOption('arimaBiasAdj') };
        if (!getOption('arimaStepwise') && Number(autoOptions.maxOrder) < 0) throw new Error(t('arimaInvalidOrders'));
        if (getOption('arimaStepwise') && (!Number.isInteger(autoOptions.nmodels) || autoOptions.nmodels < 1)) throw new Error(t('arimaInvalidSearchLimit'));
        if ([autoOptions.maxP, autoOptions.maxQ, autoOptions.maxSeasonalP, autoOptions.maxSeasonalQ, autoOptions.maxOrder, autoOptions.maxD, autoOptions.maxSeasonalD].some((v) => !Number.isInteger(v) || v < 0)) throw new Error(t('arimaInvalidOrders'));
        fit = timeSeriesApi.autoArima(values, autoOptions);
      } else {
        const options = { order: orders.slice(0, 3), seasonal: orders.slice(3), frequency, method: getOption('arimaMethod'),
          includeMean: getOption('arimaIncludeMean'), includeDrift: getOption('arimaIncludeDrift'),
          ...(getOption('arimaLambda') === 'auto' ? { lambda: 'auto' } : {}), biasadj: getOption('arimaBiasAdj') };
        fit = timeSeriesApi.forecastArima(values, options);
      }
      const forecast = timeSeriesApi.forecastFromArima(fit, { h: Number(getOption('arimaHorizon')), level: [Number(getOption('arimaLevel'))] });
      const diagnosticResult = (calculate) => {
        try { return { value:calculate(), error:'' }; }
        catch (error) { return { value:null, error:error.message || String(error) }; }
      };
      const residualLagMax = Math.min(24, fit.residuals.length - 1);
      const diagnostics = {
        ljungBox:diagnosticResult(() => timeSeriesApi.checkresiduals(fit.residuals, { frequency, df:fit.arma[0]+fit.arma[1]+fit.arma[2]+fit.arma[3] })),
        accuracy:diagnosticResult(() => timeSeriesApi.accuracy({ y:fit.series, fitted:fit.fitted }, { frequency })),
        acf:diagnosticResult(() => timeSeriesApi.acf(fit.residuals, { lagMax:residualLagMax, naAction:'pass', ci:0.95 })),
        pacf:diagnosticResult(() => timeSeriesApi.pacf(fit.residuals, { lagMax:residualLagMax, naAction:'pass' })),
      };
      const plotApi = await loadRStatsPlot();
      const plotData = plotApi.forecastPlotData(values, forecast, { start: 1, frequency });
      const orderName = orderVariable ? (orderVariable.label || orderVariable.name) : t('arimaWorksheetOrder');
      result = { kind: 'arima', values: fit, forecast, diagnostics, plotData, orderName, frequency, mode: getOption('arimaMode'),
        formatted: formatArimaSummary(fit, forecast, locale.value, orderName, getOption('arimaMode')) };
    } else if (executionSection === 'meta-cumulative') {
      const effect = executionDataset.variables.find((v) => v.id === getOption('metaEffectVariable'));
      const se = executionDataset.variables.find((v) => v.id === getOption('metaSeVariable'));
      const study = executionDataset.variables.find((v) => v.id === getOption('metaStudyVariable'));
      const order = executionDataset.variables.find((v) => v.id === getOption('metaCumulativeOrderVariable'));
      if (!effect || !se || effect.id === se.id || !['number', 'integer'].includes(effect.type) || !['number', 'integer'].includes(se.type) || (order && [effect.id, se.id].includes(order.id))) throw new Error(t('noNumeric'));
      let paired = executionDataset.rows.map((row) => ({ row, effect: Number(row[effect.name]), se: Number(row[se.name]), order: order ? row[order.name] : null }))
        .filter((item) => rowHasNumber(item.row[effect.name]) && rowHasNumber(item.row[se.name]));
      if (paired.length < 2) throw new Error(t('metaCumulativeNeedsTwoStudies'));
      if (paired.some((item) => item.se <= 0)) throw new Error(t('metaRegressionPositiveSe'));
      if (order) paired.sort((a, b) => {
        const av = a.order, bv = b.order;
        if (av === null || av === undefined || av === '') return bv === null || bv === undefined || bv === '' ? 0 : 1;
        if (bv === null || bv === undefined || bv === '') return -1;
        if (typeof av === 'number' && typeof bv === 'number') return av - bv;
        return String(av).localeCompare(String(bv), locale.value, { numeric: true });
      });
      const metaOptions = { methodTau: getOption('metaTauMethod'), methodTauCi: getOption('metaTauCiMethod'), methodRandomCi: getOption('metaRandomCiMethod') };
      const overall = api.tests.metagen(paired.map((item) => item.effect), paired.map((item) => item.se), metaOptions);
      const cumulative = api.tests.metacum(overall, { pooled: getOption('metaCumulativePooled') });
      const studyLabels = paired.map((item, i) => study && item.row[study.name] !== null && item.row[study.name] !== '' ? String(item.row[study.name]) : 'Study ' + (i + 1));
      const orderName = order ? (order.label || order.name) : '';
      result = { kind: 'meta-cumulative', values: overall, cumulative, studyLabels, pooled: getOption('metaCumulativePooled'), exponentiate: getOption('metaCumulativeExponentiate'), orderName,
        formatted: formatMetaCumulativeSummary(overall, cumulative, studyLabels, locale.value, getOption('metaCumulativePooled'), getOption('metaCumulativeExponentiate'), orderName) };
    } else if (executionSection === 'meta-influence') {
      const effect = executionDataset.variables.find((v) => v.id === getOption('metaEffectVariable'));
      const se = executionDataset.variables.find((v) => v.id === getOption('metaSeVariable'));
      const study = executionDataset.variables.find((v) => v.id === getOption('metaStudyVariable'));
      if (!effect || !se || effect.id === se.id || !['number', 'integer'].includes(effect.type) || !['number', 'integer'].includes(se.type)) throw new Error(t('noNumeric'));
      const paired = executionDataset.rows.map((row) => ({ row, effect: Number(row[effect.name]), se: Number(row[se.name]) }))
        .filter((item) => rowHasNumber(item.row[effect.name]) && rowHasNumber(item.row[se.name]));
      if (paired.length < 3) throw new Error(t('metaInfluenceNeedsThreeStudies'));
      if (paired.some((item) => item.se <= 0)) throw new Error(t('metaRegressionPositiveSe'));
      const yi = paired.map((item) => item.effect);
      const seValues = paired.map((item) => item.se);
      const metaOptions = { methodTau: getOption('metaTauMethod'), methodTauCi: getOption('metaTauCiMethod'), methodRandomCi: getOption('metaRandomCiMethod') };
      const overall = api.tests.metagen(yi, seValues, metaOptions);
      const influence = api.tests.metainf(overall, { pooled: getOption('metaInfluencePooled') });
      const plotApi = await loadRStatsPlot();
      // metagen returns MetaResult; baujatPlotData accepts RmaResult. The FE rma fit uses the same yi/vi inputs.
      const baujatFit = api.tests.rma(yi, seValues.map((value) => value * value), { method: 'FE', test: 'z' });
      const baujatPlotData = plotApi.baujatPlotData(baujatFit);
      const baujat = {
        x: baujatPlotData.layers.studies.map((point) => point.x),
        y: baujatPlotData.layers.studies.map((point) => point.y),
      };
      const studyLabels = paired.map((item, i) => study && item.row[study.name] !== null && item.row[study.name] !== '' ? String(item.row[study.name]) : 'Study ' + (i + 1));
      result = { kind: 'meta-influence', values: overall, influence, baujat, baujatPlotData, studyLabels, pooled: getOption('metaInfluencePooled'), exponentiate: getOption('metaInfluenceExponentiate'),
        formatted: formatMetaInfluenceSummary(overall, influence, baujat, studyLabels, locale.value, getOption('metaInfluencePooled'), getOption('metaInfluenceExponentiate')) };
    } else if (executionSection === 'publication-bias') {
      const effect = executionDataset.variables.find((v) => v.id === getOption('metaEffectVariable'));
      const se = executionDataset.variables.find((v) => v.id === getOption('metaSeVariable'));
      if (!effect || !se || effect.id === se.id || !['number', 'integer'].includes(effect.type) || !['number', 'integer'].includes(se.type)) throw new Error(t('noNumeric'));
      const paired = executionDataset.rows.map((row) => ({ row, effect: Number(row[effect.name]), se: Number(row[se.name]) }))
        .filter((item) => rowHasNumber(item.row[effect.name]) && rowHasNumber(item.row[se.name]));
      if (paired.length < 3) throw new Error(t('metaBiasNeedsThreeStudies'));
      if (paired.some((item) => item.se <= 0)) throw new Error(t('metaRegressionPositiveSe'));
      const metaOptions = { methodTau: getOption('metaTauMethod'), methodTauCi: getOption('metaTauCiMethod'), methodRandomCi: getOption('metaRandomCiMethod') };
      const overall = api.tests.metagen(paired.map((item) => item.effect), paired.map((item) => item.se), metaOptions);
      const biasTest = api.tests.metabias(overall, { method: getOption('metaBiasMethod') });
      let trimfill = null;
      if (getOption('metaBiasTrimfill')) {
        const maxiter = Number(getOption('metaBiasMaxiter'));
        if (!Number.isInteger(maxiter) || maxiter < 1) throw new Error(t('metaBiasMaxiterInvalid'));
        trimfill = api.tests.trimfill(overall, { ...metaOptions, maxiter, ...(getOption('metaBiasSide') === 'auto' ? {} : { side: getOption('metaBiasSide') }) });
      }
      result = { kind: 'publication-bias', values: biasTest, trimfill, method: getOption('metaBiasMethod'), exponentiate: getOption('metaBiasExponentiate'),
        formatted: formatPublicationBiasSummary(biasTest, trimfill, locale.value, getOption('metaBiasExponentiate'), getOption('metaBiasMethod')) };
    } else if (executionSection === 'meta-subgroup') {
      const effect = executionDataset.variables.find((v) => v.id === getOption('metaEffectVariable'));
      const se = executionDataset.variables.find((v) => v.id === getOption('metaSeVariable'));
      const subgroup = executionDataset.variables.find((v) => v.id === getOption('metaSubgroupVariable'));
      if (!effect || !se || !subgroup || effect.id === se.id || effect.id === subgroup.id || se.id === subgroup.id || !['number', 'integer'].includes(effect.type) || !['number', 'integer'].includes(se.type) || !['nominal', 'ordinal'].includes(subgroup.role)) throw new Error(t('metaSubgroupVariablesRequired'));
      const paired = executionDataset.rows.map((row) => ({ row, effect: Number(row[effect.name]), se: Number(row[se.name]), group: row[subgroup.name] }))
        .filter((item) => rowHasNumber(item.row[effect.name]) && rowHasNumber(item.row[se.name]) && item.group !== null && item.group !== undefined && item.group !== '');
      if (paired.length < 2) throw new Error(t('metaNeedsTwoStudies'));
      if (paired.some((item) => item.se <= 0)) throw new Error(t('metaRegressionPositiveSe'));
      const groups = paired.map((item) => String(item.group));
      if (new Set(groups).size < 2) throw new Error(t('metaSubgroupNeedsTwoGroups'));
      const estimates = paired.map((item) => item.effect);
      const standardErrors = paired.map((item) => item.se);
      const metaOptions = { methodTau: getOption('metaTauMethod'), methodTauCi: getOption('metaTauCiMethod'), methodRandomCi: getOption('metaRandomCiMethod') };
      const overall = api.tests.metagen(estimates, standardErrors, metaOptions);
      const fit = api.tests.metaSubgroup(overall, groups, (indices) => api.tests.metagen(indices.map((i) => estimates[i]), indices.map((i) => standardErrors[i]), metaOptions), {
        ...metaOptions, tauCommon: getOption('metaSubgroupTauCommon'),
      });
      result = { kind: 'meta-subgroup', values: fit, subgroupName: subgroup.label || subgroup.name, exponentiate: getOption('metaSubgroupExponentiate'),
        formatted: formatMetaSubgroupSummary(fit, locale.value, getOption('metaSubgroupExponentiate'), subgroup.label || subgroup.name) };
    } else if (executionSection === 'meta-regression') {
      const effect = executionDataset.variables.find((v) => v.id === getOption('metaEffectVariable'));
      const se = executionDataset.variables.find((v) => v.id === getOption('metaSeVariable'));
      const moderator = executionDataset.variables.find((v) => v.id === getOption('metaModeratorVariable'));
      if (!effect || !se || !moderator || effect.id === se.id || effect.id === moderator.id || se.id === moderator.id || !['number', 'integer'].includes(effect.type) || !['number', 'integer'].includes(se.type) || !['number', 'integer'].includes(moderator.type)) throw new Error(t('metaRegressionNumericRequired'));
      const paired = executionDataset.rows.map((row) => ({ row, effect: Number(row[effect.name]), se: Number(row[se.name]), moderator: Number(row[moderator.name]) }))
        .filter((item) => rowHasNumber(item.row[effect.name]) && rowHasNumber(item.row[se.name]) && rowHasNumber(item.row[moderator.name]));
      if (paired.length < 3) throw new Error(t('metaRegressionNeedsThreeStudies'));
      if (paired.some((item) => item.se <= 0)) throw new Error(t('metaRegressionPositiveSe'));
      if (new Set(paired.map((item) => item.moderator)).size < 2) throw new Error(t('metaRegressionModeratorVaries'));
      const baseFit = api.tests.metagen(paired.map((item) => item.effect), paired.map((item) => item.se), {
        methodTau: getOption('metaTauMethod'), methodTauCi: getOption('metaTauCiMethod'), methodRandomCi: getOption('metaRandomCiMethod'),
      });
      const fit = api.tests.metareg(baseFit, paired.map((item) => [item.moderator]));
      result = { kind: 'meta-regression', values: fit, moderatorName: moderator.label || moderator.name, exponentiate: getOption('metaRegExponentiate'), omitted: executionDataset.rows.length - paired.length,
        formatted: formatMetaRegressionSummary(fit, locale.value, getOption('metaRegExponentiate'), moderator.label || moderator.name) };
    } else if (executionSection === 'network-meta') {
      const effect = executionDataset.variables.find((v) => v.id === getOption('metaEffectVariable'));
      const se = executionDataset.variables.find((v) => v.id === getOption('metaSeVariable'));
      const treat1 = executionDataset.variables.find((v) => v.id === getOption('networkTreatment1Variable'));
      const treat2 = executionDataset.variables.find((v) => v.id === getOption('networkTreatment2Variable'));
      const study = executionDataset.variables.find((v) => v.id === getOption('metaStudyVariable'));
      if (!effect || !se || !treat1 || !treat2 || effect.id === se.id || treat1.id === treat2.id || !['number', 'integer'].includes(effect.type) || !['number', 'integer'].includes(se.type)) throw new Error(t('noNumeric'));
      const paired = executionDataset.rows.map((row, index) => ({ row, effect: Number(row[effect.name]), se: Number(row[se.name]), t1: row[treat1.name], t2: row[treat2.name], index }))
        .filter((item) => rowHasNumber(item.row[effect.name]) && rowHasNumber(item.row[se.name]));
      if (paired.length < 2) throw new Error(t('networkNeedsTwoContrasts'));
      if (paired.some((item) => item.se <= 0)) throw new Error(t('networkPositiveSe'));
      if (paired.some((item) => item.t1 === null || item.t1 === undefined || item.t1 === '' || item.t2 === null || item.t2 === undefined || item.t2 === '')) throw new Error(t('networkTreatmentMissing'));
      if (paired.some((item) => String(item.t1) === String(item.t2))) throw new Error(t('networkDifferentTreatments'));
      if (study && paired.some((item) => item.row[study.name] === null || item.row[study.name] === undefined || item.row[study.name] === '')) throw new Error(t('networkStudyMissing'));
      const treatmentNames = [...new Set(paired.flatMap((item) => [String(item.t1), String(item.t2)]))].sort();
      if (treatmentNames.length < 3) throw new Error(t('networkNeedsThreeTreatments'));
      if (!treatmentNames.includes(getOption('networkReferenceGroup'))) throw new Error(t('networkReferenceInvalid'));
      const labels = paired.map((item, i) => study && item.row[study.name] !== null && item.row[study.name] !== ''
        ? String(item.row[study.name]) : 'Study ' + (i + 1));
      const confidence = Number(getOption('networkConfidence'));
      if (!(confidence > 0 && confidence < 1)) throw new Error(t('metaConfidenceInvalid'));
      let fit;
      try {
        fit = api.tests.netmeta(
          paired.map((item) => item.effect),
          paired.map((item) => item.se),
          paired.map((item) => String(item.t1)),
          paired.map((item) => String(item.t2)),
          labels,
          { referenceGroup: getOption('networkReferenceGroup'), level: confidence, levelMa: confidence, levelPredict: confidence },
        );
      } catch (error) {
        if (/network is not connected/i.test(error.message || '')) throw new Error(t('networkDisconnected'));
        throw error;
      }
      const plotApi = await loadRStatsPlot();
      const graphData = plotApi.netgraphData({ trts: fit.trts, studlab: fit.studlab, treat1: fit.treat1, treat2: fit.treat2 });
      const ranking = api.tests.netrank(fit, { random: true, smallValues: getOption('networkSmallValues') });
      const split = api.tests.netsplit(fit);
      const league = api.tests.netleague(fit, { random: true, digits: 3 });
      result = { kind: 'network-meta', values: fit, graphData, ranking, split, league, smallValues: getOption('networkSmallValues'), exponentiate: getOption('networkExponentiate'), formatted: formatNetworkMetaSummary(fit, locale.value, getOption('networkExponentiate')) };
    } else if (executionSection === 'meta') {
      if (getOption('metaInputMode') === 'binary') {
        const method = String(getOption('metaBinaryMethod') || 'MH');
        const measure = method === 'Peto' ? 'PETO' : String(getOption('metaBinaryMeasure') || 'OR');
        const personTime = method === 'MH' && ['IRR', 'IRD'].includes(measure);
        const useGroupSizes = method === 'MH' && !personTime && Boolean(getOption('metaBinaryUseGroupSizes'));
        const variableIds = personTime
          ? [getOption('metaBinaryX1Variable'), getOption('metaBinaryT1Variable'), getOption('metaBinaryX2Variable'), getOption('metaBinaryT2Variable')]
          : useGroupSizes
            ? [getOption('metaBinaryAiVariable'), getOption('metaBinaryCiVariable'), getOption('metaBinaryN1Variable'), getOption('metaBinaryN2Variable')]
            : [getOption('metaBinaryAiVariable'), getOption('metaBinaryBiVariable'), getOption('metaBinaryCiVariable'), getOption('metaBinaryDiVariable')];
        const variables = variableIds.map((id) => executionDataset.variables.find((variable) => variable.id === id));
        if (variables.some((variable) => !variable || !['number', 'integer'].includes(variable.type))) throw new Error(t('metaBinaryVariablesRequired'));
        const study = executionDataset.variables.find((variable) => variable.id === getOption('metaStudyVariable'));
        const paired = executionDataset.rows.map((row) => ({ row })).filter((item) => variables.every((variable) => rowHasNumber(item.row[variable.name])));
        if (paired.length < 2) throw new Error(t('metaNeedsTwoStudies'));
        const arrays = variables.map((variable) => paired.map((item) => Number(item.row[variable.name])));
        const labels = paired.map((item, index) => study && item.row[study.name] !== null && item.row[study.name] !== '' ? String(item.row[study.name]) : 'Study ' + (index + 1));
        const level = Number(getOption('metaBinaryLevel')), add = Number(getOption('metaBinaryAdd'));
        if (!(level > 0 && level < 100) || !(add >= 0)) throw new Error(t('metaBinaryOptionsInvalid'));
        let advancedOptions;
        try { advancedOptions = JSON.parse(String(getOption('metaBinaryAdvancedOptionsJson') || '{}')); } catch { throw new Error(t('metaBinaryOptionsInvalid')); }
        if (!advancedOptions || typeof advancedOptions !== 'object' || Array.isArray(advancedOptions)) throw new Error(t('metaBinaryOptionsInvalid'));
        const commonOptions = { add, to:getOption('metaBinaryTo'), drop00:Boolean(getOption('metaBinaryDrop00')), level, slab:labels, ...advancedOptions };
        let fit;
        if (method === 'Peto') {
          fit = api.tests.rmaPeto(useGroupSizes
            ? { ai:arrays[0], ci:arrays[1], n1i:arrays[2], n2i:arrays[3], ...commonOptions }
            : { ai:arrays[0], bi:arrays[1], ci:arrays[2], di:arrays[3], ...commonOptions });
        } else if (personTime) {
          fit = api.tests.rmaMh({ measure, x1i:arrays[0], t1i:arrays[1], x2i:arrays[2], t2i:arrays[3], correct:Boolean(getOption('metaBinaryCorrect')), ...commonOptions });
        } else if (useGroupSizes) {
          fit = api.tests.rmaMh({ measure, ai:arrays[0], ci:arrays[1], n1i:arrays[2], n2i:arrays[3], correct:Boolean(getOption('metaBinaryCorrect')), ...commonOptions });
        } else {
          fit = api.tests.rmaMh({ measure, ai:arrays[0], bi:arrays[1], ci:arrays[2], di:arrays[3], correct:Boolean(getOption('metaBinaryCorrect')), ...commonOptions });
        }
        const plimText = String(getOption('metaBinaryPlim') || '').trim();
        let plim;
        if (plimText) {
          try { plim = JSON.parse(plimText); } catch { throw new Error(t('metaBinaryOptionsInvalid')); }
          if (!Array.isArray(plim) || plim.length !== 2 || !plim.every((value) => Number.isFinite(Number(value))) || Number(plim[0]) > Number(plim[1])) throw new Error(t('metaBinaryOptionsInvalid'));
          plim = plim.map(Number);
        }
        const plotApi = await loadRStatsPlot();
        const plotData = plotApi.labbePlotData(fit, { flip:Boolean(getOption('metaBinaryFlip')), ...(plim ? { plim } : {}) });
        result = { kind:'meta-binary', values:fit, plotData, formatted:api.formatResult(fit, executionLocale) };
      } else {
        const effect = executionDataset.variables.find((v) => v.id === getOption('metaEffectVariable'));
      const se = executionDataset.variables.find((v) => v.id === getOption('metaSeVariable'));
      const study = executionDataset.variables.find((v) => v.id === getOption('metaStudyVariable'));
      if (!effect || !se || effect.id === se.id || !['number', 'integer'].includes(effect.type) || !['number', 'integer'].includes(se.type)) throw new Error(t('noNumeric'));
      const paired = executionDataset.rows.map((row, index) => ({ row, index, effect: Number(row[effect.name]), se: Number(row[se.name]) }))
        .filter((item) => rowHasNumber(item.row[effect.name]) && rowHasNumber(item.row[se.name]));
      if (paired.some((item) => item.se < 0)) throw new Error(t('metaNegativeSe'));
      if (paired.length < 2) throw new Error(t('metaNeedsTwoStudies'));
      if (paired.every((item) => item.se === 0)) throw new Error(t('metaNoPositiveSe'));
      if (paired.filter((item) => item.se > 0).length < 2) throw new Error(t('metaNeedsTwoStudies'));
      const estimates = paired.map((item) => item.effect);
      const standardErrors = paired.map((item) => item.se);
      const labels = paired.map((item, i) => study && item.row[study.name] !== null && item.row[study.name] !== ''
        ? String(item.row[study.name]) : 'Study ' + (i + 1));
      const confidence = Number(getOption('metaConfidence'));
      if (!(confidence > 0 && confidence < 1)) throw new Error(t('metaConfidenceInvalid'));
      const fit = api.tests.metagen(estimates, standardErrors, {
        methodTau: getOption('metaTauMethod'),
        methodTauCi: getOption('metaTauCiMethod'),
        methodRandomCi: getOption('metaRandomCiMethod'),
        level: confidence,
        levelMa: confidence,
        levelPredict: confidence,
        levelHetstat: confidence,
      });
      const plotApi = await loadRStatsPlot();
      const forestData = plotApi.forestPlotData(fit, {
        labels,
        level: confidence,
        common: true,
        random: true,
        prediction: getOption('metaPrediction'),
        ...(getOption('metaExponentiate') ? { transform: Math.exp } : {}),
      });
      const funnelData = plotApi.funnelPlotData(fit, { reference: 'random', level: confidence });
      result = { kind: 'meta', values: fit, forestData, funnelData, exponentiate: getOption('metaExponentiate'), formatted: formatMetaSummary(fit, locale.value, getOption('metaExponentiate')) };
      }
    } else if (executionSection === 'bland-altman') {
      const xVariable = executionDataset.variables.find((variable) => variable.id === getOption('blandAltmanXVariable'));
      const yVariable = executionDataset.variables.find((variable) => variable.id === getOption('blandAltmanYVariable'));
      if (!xVariable || !yVariable || xVariable.id === yVariable.id
        || !['number', 'integer'].includes(xVariable.type) || !['number', 'integer'].includes(yVariable.type)) {
        throw new Error(t('blandAltmanVariablesRequired'));
      }
      const { data, keyFor: analysisKeyFor } = toAnalysisData(executionDataset);
      const fit = api.tests.blandAltman(data[analysisKeyFor(xVariable.id)], data[analysisKeyFor(yVariable.id)], {
        two: Number(getOption('blandAltmanTwo')),
        mode: Number(getOption('blandAltmanMode')),
        confLevel: Number(getOption('blandAltmanConfLevel')),
        ciMethod: getOption('blandAltmanCiMethod'),
      });
      const plotApi = await loadRStatsPlot();
      const plotData = plotApi.blandAltmanPlotData(fit);
      result = { kind: 'bland-altman', values: fit, plotData, formatted: api.formatResult(fit, locale.value) };
    } else if (executionSection === 'quality-control') {
      const variable = executionDataset.variables.find((item) => item.id === getOption('qualityValueVariable'));
      if (!variable || !['number', 'integer'].includes(variable.type)) throw new Error(t('qualityControlNumericRequired'));
      const numericValue = (row, name) => {
        const value = row[name];
        return value === null || value === undefined || value === '' ? null : Number(value);
      };
      const values = executionDataset.rows.map((row) => numericValue(row, variable.name));
      const centerText = String(getOption('qualityCenter') ?? '').trim();
      const center = centerText ? Number(centerText) : undefined;
      if (centerText && !Number.isFinite(center)) throw new Error(t('qualityControlCenterInvalid'));
      const stdDevChoice = getOption('qualityStdDev');
      let stdDev;
      if (stdDevChoice === 'custom') {
        stdDev = Number(getOption('qualityStdDevValue'));
        if (!(stdDev > 0 && Number.isFinite(stdDev))) throw new Error(t('qualityControlStdDevInvalid'));
      } else if (stdDevChoice) stdDev = stdDevChoice;
      const limitsText = String(getOption('qualityLimits') ?? '').trim();
      let limits;
      if (limitsText) {
        try { limits = JSON.parse(limitsText); } catch { throw new Error(t('qualityControlLimitsInvalid')); }
        if (!Array.isArray(limits) || limits.length !== 2 || limits.some((value) => !Number.isFinite(value)) || !(limits[0] < limits[1])) {
          throw new Error(t('qualityControlLimitsInvalid'));
        }
      }
      const confidenceText = String(getOption('qualityConfidenceLevel') ?? '').trim();
      const confidenceLevel = confidenceText ? Number(confidenceText) : undefined;
      if (confidenceText && !(confidenceLevel > 0 && confidenceLevel < 1)) throw new Error(t('qualityControlConfidenceInvalid'));
      const plotApi = await loadRStatsPlot();
      let fit, plotData, capability = null, capabilityError = '', qccType = getOption('qualityQccType');
      if (getOption('qualityChartType') === 'shewhart') {
        const groupVariable = executionDataset.variables.find((item) => item.id === getOption('qualitySubgroupVariable'));
        const sizeVariable = executionDataset.variables.find((item) => item.id === getOption('qualitySizeVariable'));
        const buildQccInput = (valueColumn, sizeColumn) => {
          if (!groupVariable) {
            if (!['xbar.one', 'g'].includes(qccType)) throw new Error(t('qualityControlSubgroupRequired'));
            return { data: executionDataset.rows.map((row) => numericValue(row, valueColumn.name)) };
          }
          const grouped = new Map();
          for (const row of executionDataset.rows) {
            const rawLabel = row[groupVariable.name];
            if (rawLabel === null || rawLabel === undefined || rawLabel === '') continue;
            const label = String(rawLabel);
            if (!grouped.has(label)) grouped.set(label, []);
            grouped.get(label).push(row);
          }
          const labels = [...grouped.keys()];
          const groupedRows = [...grouped.values()];
          if (!groupedRows.length) throw new Error(t('qualityControlGroupsRequired'));
          if (['xbar', 'R', 'S'].includes(qccType)) {
            return { data: groupedRows.map((rows) => rows.map((row) => numericValue(row, valueColumn.name))), labels };
          }
          if (['p', 'np'].includes(qccType)) {
            if (sizeColumn) {
              const validGroups = groupedRows.map((rows) => rows.filter((row) => numericValue(row, valueColumn.name) !== null && numericValue(row, sizeColumn.name) !== null));
              return {
                data: validGroups.map((rows) => rows.reduce((sum, row) => sum + numericValue(row, valueColumn.name), 0)),
                sizes: validGroups.map((rows) => rows.reduce((sum, row) => sum + numericValue(row, sizeColumn.name), 0)),
                labels,
              };
            }
            const groupedValues = groupedRows.map((rows) => rows.map((row) => numericValue(row, valueColumn.name)).filter((value) => value !== null));
            if (groupedValues.some((group) => group.some((value) => value !== 0 && value !== 1))) throw new Error(t('qualityControlBinaryRequired'));
            return {
              data: groupedValues.map((group) => group.reduce((sum, value) => sum + value, 0)),
              sizes: groupedValues.map((group) => group.length),
              labels,
            };
          }
          if (['c', 'u'].includes(qccType)) {
            const validGroups = groupedRows.map((rows) => rows.filter((row) => numericValue(row, valueColumn.name) !== null));
            return {
              data: validGroups.map((rows) => rows.reduce((sum, row) => sum + numericValue(row, valueColumn.name), 0)),
              ...(qccType === 'u' ? {
                sizes: sizeColumn
                  ? groupedRows.map((rows) => rows.filter((row) => numericValue(row, valueColumn.name) !== null && numericValue(row, sizeColumn.name) !== null).reduce((sum, row) => sum + numericValue(row, sizeColumn.name), 0))
                  : validGroups.map((rows) => rows.length),
              } : {}),
              labels,
            };
          }
          throw new Error(t('qualityControlGroupedTypeInvalid'));
        };
        const baselineInput = buildQccInput(variable, sizeVariable);
        const validateSampleSizes = (sizes) => {
          if (sizes && sizes.some((value) => !Number.isInteger(value) || value <= 0)) {
            throw new Error(t('qualityControlSizePositiveInteger'));
          }
        };
        if (['p', 'np', 'u'].includes(qccType)) validateSampleSizes(baselineInput.sizes);
        const newDataVariable = executionDataset.variables.find((item) => item.id === getOption('qualityNewDataVariable'));
        const newSizeVariable = executionDataset.variables.find((item) => item.id === getOption('qualityNewSizeVariable'));
        if (newDataVariable && (!['number', 'integer'].includes(newDataVariable.type) || newDataVariable.id === variable.id)) {
          throw new Error(t('qualityControlNewDataInvalid'));
        }
        const newDataInput = newDataVariable ? buildQccInput(newDataVariable, newSizeVariable) : null;
        if (['p', 'np', 'u'].includes(qccType)) validateSampleSizes(newDataInput?.sizes);
        const usesStdDev = ['xbar.one', 'xbar', 'R', 'S', 'g'].includes(qccType);
        const qccOptions = {
          type: qccType,
          nsigmas: Number(getOption('qualityNSigmas')),
          runLength: Number(getOption('qualityRunLength')),
          k: Number(getOption('qualityK')),
          ...(center === undefined ? {} : { center }),
          ...(usesStdDev && stdDev !== undefined ? { stdDev } : {}),
          ...(limits ? { limits } : {}),
          ...(confidenceLevel === undefined ? {} : { confidenceLevel }),
          ...(baselineInput.labels ? { labels: baselineInput.labels } : {}),
          ...(baselineInput.sizes ? { sizes: baselineInput.sizes } : {}),
          ...(newDataInput ? { newdata: newDataInput.data } : {}),
          ...(newDataInput?.sizes ? { newsizes: newDataInput.sizes } : {}),
          ...(newDataInput?.labels ? { newlabels: newDataInput.labels } : {}),
        };
        const qccData = baselineInput.data;
        fit = rs.qcc(qccData, qccOptions);
        plotData = plotApi.qccPlotData(fit);
        if (['xbar.one', 'xbar'].includes(qccType)) {
          const lslText = String(getOption('qualityLSL') ?? '').trim();
          const uslText = String(getOption('qualityUSL') ?? '').trim();
          if (lslText || uslText) {
            const lsl = lslText ? Number(lslText) : Number.NaN;
            const usl = uslText ? Number(uslText) : Number.NaN;
            if ((lslText && !Number.isFinite(lsl)) || (uslText && !Number.isFinite(usl)) || (!lslText && !uslText) || (lslText && uslText && !(lsl < usl))) {
              throw new Error(t('qualityControlSpecLimitsInvalid'));
            }
            const targetText = String(getOption('qualityTarget') ?? '').trim();
            const target = targetText ? Number(targetText) : undefined;
            if (targetText && !Number.isFinite(target)) throw new Error(t('qualityControlTargetInvalid'));
            const capabilityConfidence = Number(getOption('qualityCapabilityConfidence'));
            if (!(capabilityConfidence > 0 && capabilityConfidence < 1)) throw new Error(t('qualityControlConfidenceInvalid'));
            try {
              capability = rs.processCapability(fit, [lsl, usl], {
                confidenceLevel: capabilityConfidence,
                ...(target === undefined ? {} : { target }),
              });
            } catch (error) {
              capabilityError = error.message || String(error);
            }
          }
        }
      } else if (getOption('qualityChartType') === 'cusum') {
        fit = rs.cusum(values, { ...(stdDev === undefined ? {} : { stdDev }), headStart: Number(getOption('qualityHeadStart')), decisionInterval: Number(getOption('qualityDecisionInterval')), seShift: Number(getOption('qualitySeShift')), ...(center === undefined ? {} : { center }) });
        plotData = plotApi.cusumPlotData(fit);
      } else if (getOption('qualityChartType') === 'ewma') {
        fit = rs.ewma(values, { ...(stdDev === undefined ? {} : { stdDev }), lambda: Number(getOption('qualityLambda')), nsigmas: Number(getOption('qualityNSigmas')), ...(center === undefined ? {} : { center }) });
        plotData = plotApi.ewmaPlotData(fit);
      } else throw new Error(t('qualityControlChartInvalid'));
      result = { kind: 'quality-control', chartType: getOption('qualityChartType'), qccType, values: fit, plotData, capability, capabilityError, formatted: api.formatResult(fit, locale.value) };
    } else if (executionSection === 'glm') {
      const response = executionDataset.variables.find((v) => v.id === getOption('glmResponseVariable'));
      if (!response || !['number', 'integer'].includes(response.type)) throw new Error(t('noNumeric'));
      const observed = executionDataset.rows.map((row) => row[response.name]).filter((value) => value !== null && value !== '' && Number.isFinite(Number(value))).map(Number);
      if (!observed.length) throw new Error(t('noNumeric'));
      if (['binomial', 'quasibinomial'].includes(getOption('glmFamily')) && !/\bcbind\s*\(/i.test(getOption('glmFormula')) && (observed.some((value) => value !== 0 && value !== 1) || new Set(observed).size !== 2)) throw new Error(t('glmBinaryRequired'));
      if (['poisson', 'quasipoisson', 'negative.binomial'].includes(getOption('glmFamily')) && observed.some((value) => value < 0 || !Number.isInteger(value))) throw new Error(t('glmCountRequired'));
      const theta = Number(getOption('glmTheta'));
      if (getOption('glmFamily') === 'negative.binomial' && !(theta > 0 && Number.isFinite(theta))) throw new Error(t('glmThetaInvalid'));
      const power = Number(getOption('glmPower'));
      if (getOption('glmLink') === 'power' && !Number.isFinite(power)) throw new Error(t('glmPowerInvalid'));
      if (['Gamma', 'inverse.gaussian'].includes(getOption('glmFamily')) && observed.some((value) => value <= 0)) throw new Error(t('glmPositiveRequired'));
      if (!getOption('glmFormula').trim()) throw new Error(t('glmFormulaRequired'));
      const { data, keyFor: analysisKeyFor } = toAnalysisData(executionDataset);
      const startText = String(getOption('glmStart') || '').trim();
      const start = startText ? startText.split(/[;,\s]+/).filter(Boolean).map(Number) : undefined;
      if (start && start.some((value) => !Number.isFinite(value))) throw new Error(t('glmStartInvalid'));
      const epsilon = Number(getOption('glmEpsilon'));
      const maxit = Number(getOption('glmMaxit'));
      if (!(epsilon > 0 && Number.isFinite(epsilon))) throw new Error(t('glmEpsilonInvalid'));
      if (!(Number.isInteger(maxit) && maxit > 0)) throw new Error(t('glmMaxitInvalid'));
      const levelsText = String(getOption('glmLevels') || '').trim();
      let levels;
      if (levelsText) {
        try { levels = JSON.parse(levelsText); } catch { throw new Error(t('glmLevelsInvalid')); }
        if (!levels || typeof levels !== 'object' || Array.isArray(levels)
          || Object.values(levels).some((values) => !Array.isArray(values) || values.some((value) => typeof value !== 'string'))) {
          throw new Error(t('glmLevelsInvalid'));
        }
      }
      const contrasts = {};
      if (getOption('glmFactorContrast')) {
        for (const variable of executionDataset.variables) {
          if (variable.id !== response.id && (['factor', 'text'].includes(variable.type) || ['nominal', 'ordinal'].includes(variable.role))) {
            const alias = analysisKeyFor(variable.id);
            if (getOption('glmFormula').includes(alias)) contrasts[alias] = getOption('glmFactorContrast');
          }
        }
      }
      const family = getOption('glmFamily') === 'quasi'
        ? { family: 'quasi', variance: getOption('glmQuasiVariance') }
        : getOption('glmFamily') === 'negative.binomial'
          ? { family: 'negative.binomial', theta }
          : getOption('glmFamily');
      const link = getOption('glmLink') === 'power' ? { power } : getOption('glmLink');
      const glmOptions = {
        family, link, naAction: getOption('glmNaAction'), epsilon, maxit,
        ...(getOption('glmWeights') ? { weights: analysisKeyFor(getOption('glmWeights')) } : {}),
        ...(getOption('glmOffset') ? { offset: analysisKeyFor(getOption('glmOffset')) } : {}),
        ...(start ? { start } : {}), ...(Object.keys(contrasts).length ? { contrasts } : {}), ...(levels ? { levels } : {}),
      };
      const fit = rs.glm(getOption('glmFormula'), data, glmOptions);
      const summary = rs.glmSummary(fit);
      const pivots = fit.qr?.pivot?.slice(0, summary.estimate.length) || summary.estimate.map((_, index) => index);
      const confidence = Number(getOption('glmConfidence'));
      if (getOption('glmShowConfint') && !(confidence > 0 && confidence < 1)) throw new Error(t('glmConfidenceInvalid'));
      const dispersionText = String(getOption('glmDispersion') ?? '').trim();
      const dispersion = dispersionText ? Number(dispersionText) : undefined;
      if (dispersionText && getOption('glmShowAnova') && !(dispersion > 0 && Number.isFinite(dispersion))) throw new Error(t('glmDispersionInvalid'));
      let confint = null, confintError = '';
      if (getOption('glmShowConfint')) {
        try { confint = api.tests.glmConfint(fit, { parm: pivots, level: confidence, test: getOption('glmConfintTest') }); }
        catch (error) { confintError = error.message || String(error); }
      }
      let anova = null, anovaError = '';
      if (getOption('glmShowAnova')) {
        try {
          const anovaOptions = {
            ...(getOption('glmAnovaTest') === 'default' ? {} : { test: getOption('glmAnovaTest') === 'none' ? false : getOption('glmAnovaTest') }),
            ...(dispersion === undefined ? {} : { dispersion }),
          };
          anova = api.tests.glmAnova(fit, anovaOptions);
        } catch (error) { anovaError = error.message || String(error); }
      }
      const calibration = buildCalibrationPlotData(fit.fittedValues, fit.y, rs);
      result = { kind: 'glm', values: summary, fit, confint, confintError, anova, anovaError, calibrationData: calibration.points, calibrationSmooth: calibration.smooth, formatted: formatGlmSummary(fit, summary, locale.value) };
    } else if (executionSection === 'cuminc') {
      const time = executionDataset.variables.find((variable) => variable.id === getOption('cumincTimeVariable'));
      const status = executionDataset.variables.find((variable) => variable.id === getOption('cumincStatusVariable'));
      const grouping = executionDataset.variables.find((variable) => variable.id === getOption('cumincGroupVariable'));
      const strata = executionDataset.variables.find((variable) => variable.id === getOption('cumincStrataVariable'));
      if (!time || !status || !['number', 'integer'].includes(time.type)) throw new Error(t('survivalNeedsTimeStatus'));
      if (time.id === status.id || (grouping && [time.id, status.id].includes(grouping.id)) || (strata && [time.id, status.id, grouping?.id].includes(strata.id))) throw new Error(t('cumincVariableConflict'));
      const isMissing = (value) => value === null || value === undefined || value === '' || (typeof value === 'number' && Number.isNaN(value));
      const invalidTime = executionDataset.rows.some((row) => row[time.name] !== null && row[time.name] !== '' && !Number.isNaN(Number(row[time.name])) && (!Number.isFinite(Number(row[time.name])) || Number(row[time.name]) < 0));
      if (invalidTime) throw new Error(t('cumincTimeInvalid'));
      const valid = executionDataset.rows.filter((row) => {
        const timeValue = row[time.name];
        const statusValue = row[status.name];
        return timeValue !== null && timeValue !== '' && Number.isFinite(Number(timeValue)) && Number(timeValue) >= 0
          && !isMissing(statusValue)
          && (!grouping || !isMissing(row[grouping.name]))
          && (!strata || !isMissing(row[strata.name]));
      });
      if (valid.length < 2) throw new Error(t('chartNeedsTwoObservations'));
      const times = valid.map((row) => Number(row[time.name]));
      const statusValues = valid.map((row) => row[status.name]);
      const statusLevels = [...new Map(statusValues.map((value) => [String(value), value])).values()];
      const cencodeOption = String(getOption('cumincCencode'));
      const cencode = statusLevels.find((value) => String(value) === cencodeOption) ?? statusLevels[0];
      if (cencode === undefined) throw new Error(t('cumincCencodeRequired'));
      if (!statusLevels.some((value) => String(value) !== String(cencode))) throw new Error(t('cumincNeedsEventCause'));
      const groups = grouping ? valid.map((row) => row[grouping.name]) : undefined;
      const strataValues = strata ? valid.map((row) => row[strata.name]) : undefined;
      const rho = Number(getOption('cumincRho'));
      if (!Number.isFinite(rho)) throw new Error(t('survivalRhoInvalid'));
      const fit = api.tests.cuminc(times, statusValues, {
        ...(groups ? { group: groups } : {}),
        ...(strataValues ? { strata: strataValues } : {}),
        rho,
        cencode,
      });
      const plotApi = await loadRStatsPlot();
      const basePlotData = plotApi.cumincPlotData(fit);
      const plotData = {
        ...basePlotData,
        layers: { ...basePlotData.layers, censor: [], riskTable: [] },
        meta: {
          ...basePlotData.meta,
          xLabel: t('survivalTime'),
          yLabel: t('cumulativeIncidence'),
          groups: [...new Set(basePlotData.layers.steps.map((row) => row.group))],
        },
      };
      const summaryMap = new Map();
      for (const row of plotData.layers.steps) {
        const previous = summaryMap.get(row.group);
        if (!previous || row.x >= previous.x) summaryMap.set(row.group, row);
      }
      const curveSummaries = [...summaryMap.values()];
      const requestedTimesText = String(getOption('cumincTimes') || '').trim();
      let timepoints = null;
      if (requestedTimesText) {
        const requestedTimes = requestedTimesText.split(/[,;\s]+/).filter(Boolean).map(Number);
        if (!requestedTimes.length || requestedTimes.some((value) => !Number.isFinite(value) || value < 0)) throw new Error(t('coxSurvivalTimesInvalid'));
        timepoints = api.tests.timepoints(fit, requestedTimes);
      }
      const formatted = formatCumincSummary(curveSummaries, fit.tests || [], timepoints, locale.value);
      result = { kind: 'cuminc', values: fit, plotData, plotFit: { warnings: fit.warnings, medianRows: [] }, curveSummaries, tests: fit.tests || [], timepoints, formatted };
    } else if (executionSection === 'survival') {
      const time = executionDataset.variables.find((v) => v.id === getOption('survivalTimeVariable'));
      const status = executionDataset.variables.find((v) => v.id === getOption('survivalStatusVariable'));
      const grouping = executionDataset.variables.find((v) => v.id === getOption('survivalGroupVariable'));
      const start = executionDataset.variables.find((v) => v.id === getOption('survivalStartVariable'));
      const subjectId = executionDataset.variables.find((v) => v.id === getOption('survivalIdVariable'));
      const weight = executionDataset.variables.find((v) => v.id === getOption('survivalWeightsVariable'));
      if (!time || !status || !['number', 'integer'].includes(time.type) || !['number', 'integer'].includes(status.type)) throw new Error(t('survivalNeedsTimeStatus'));
      if (start && !['number', 'integer'].includes(start.type)) throw new Error(t('survivalStartInvalid'));
      if (subjectId && !start) throw new Error(t('survivalIdRequiresStart'));
      if (weight && !['number', 'integer'].includes(weight.type)) throw new Error(t('survivalWeightsInvalid'));
      const confInt = Number(getOption('survivalConfInt'));
      if (!(confInt > 0 && confInt < 1)) throw new Error(t('survivalConfIntInvalid'));
      const scale = Number(getOption('survivalScale'));
      if (!(scale > 0 && Number.isFinite(scale))) throw new Error(t('survivalScaleInvalid'));
      const invalidStatus = executionDataset.rows.some((row) => row[status.name] !== null && row[status.name] !== '' && ![0, 1].includes(Number(row[status.name])));
      if (invalidStatus) throw new Error(t('survivalStatusBinary'));
      const valid = executionDataset.rows.filter((row) => {
        const timeValue = row[time.name], statusValue = row[status.name];
        const startValue = start ? row[start.name] : null;
        const idValue = subjectId ? row[subjectId.name] : null;
        const weightValue = weight ? row[weight.name] : null;
        return timeValue !== null && timeValue !== '' && Number.isFinite(Number(timeValue)) && Number(timeValue) >= 0
          && statusValue !== null && statusValue !== '' && Number.isFinite(Number(statusValue))
          && (!grouping || (row[grouping.name] !== null && row[grouping.name] !== ''))
          && (!start || (startValue !== null && startValue !== '' && Number.isFinite(Number(startValue))))
          && (!subjectId || (idValue !== null && idValue !== ''))
          && (!weight || (weightValue !== null && weightValue !== '' && Number.isFinite(Number(weightValue))));
      });
      if (start && valid.some((row) => Number(row[start.name]) >= Number(row[time.name]))) throw new Error(t('survivalStartInvalid'));
      if (valid.length < 2) throw new Error(t('chartNeedsTwoObservations'));
      if (weight && valid.some((row) => Number(row[weight.name]) < 0)) throw new Error(t('survivalWeightsInvalid'));
      const times = valid.map((row) => Number(row[time.name]));
      const events = valid.map((row) => Number(row[status.name]));
      const groups = grouping ? valid.map((row) => String(row[grouping.name])) : null;
      const rhoOption = getOption('survivalRho');
      const rho = rhoOption === null || rhoOption === undefined ? 0 : Number(rhoOption);
      const comparisonUnsupported = Boolean(start || weight);
      if (groups && !comparisonUnsupported && (rhoOption === '' || !Number.isFinite(rho))) throw new Error(t('survivalRhoInvalid'));
      const robustOption = getOption('survivalRobust');
      const stype = Number(getOption('survivalStype'));
      const hasNonIntegerWeights = weight && valid.some((row) => !Number.isInteger(Number(row[weight.name])));
      if (weight && stype === 2 && (robustOption === 'true' || (robustOption === 'auto' && hasNonIntegerWeights))) throw new Error(t('survivalWeightsEstimatorConflict'));
      const rmeanOption = getOption('survivalRmean');
      const rmeanLimitOption = getOption('survivalRmeanLimit');
      const rmean = rmeanOption === 'custom' ? Number(rmeanLimitOption) : rmeanOption;
      if (rmeanOption === 'custom' && (rmeanLimitOption === '' || !Number.isFinite(rmean))) throw new Error(t('survivalRmeanLimitInvalid'));
      const options = {
        ...(groups ? { group: groups } : {}),
        ...(start ? { start: valid.map((row) => Number(row[start.name])) } : {}),
        ...(subjectId ? { id: valid.map((row) => row[subjectId.name]) } : {}),
        ...(weight ? { weights: valid.map((row) => Number(row[weight.name])) } : {}),
        ctype: Number(getOption('survivalCtype')),
        stype,
        ...(robustOption === 'auto' ? {} : { robust: robustOption === 'true' }),
        rmean,
        confType: getOption('survivalConfType'),
        confInt,
        scale,
      };
      const fit = api.tests.survfit(times, events, options);
      const comparison = groups && !comparisonUnsupported && new Set(groups).size >= 2
        ? api.tests.survdiff(times, events, groups, { rho })
        : null;
      const comparisonUnavailable = Boolean(grouping && !comparison);
      const comparisonUnavailableReason = comparisonUnsupported
        ? t('survivalComparisonUnsupportedOptions')
        : t('survivalComparisonUnavailable');
      const plotApi = await loadRStatsPlot();
      const plotData = plotApi.survPlotData(fit, { fun: getOption('survivalFun') });
      const tableTimes = [...new Set(plotData.layers.riskTable.map((row) => row.x))];
      const tableData = plotApi.survTableData(fit, tableTimes.length ? { times: tableTimes } : {});
      const formatted = [formatSurvivalSummary(fit, locale.value, confInt), comparison ? formatSurvivalComparison(comparison, rho, locale.value) : null].filter(Boolean).join('\n\n');
      result = { kind: 'survival', values: fit, plotData, tableData, fun: getOption('survivalFun'), comparison, comparisonUnavailable, comparisonUnavailableReason, rho, confLevel: confInt, formatted };
    } else if (executionSection === 'coxph') {
      if (!getOption('coxFormula').trim()) throw new Error(t('coxFormulaRequired'));
      const confLevel = Number(getOption('coxConfLevel'));
      if (!(confLevel > 0 && confLevel < 1)) throw new Error(t('coxConfLevelInvalid'));
      const analysisFrame = toAnalysisData(executionDataset);
      const formulaData = Object.fromEntries(executionDataset.variables.map((variable, index) => ['v' + (index + 1), analysisFrame.data[analysisFrame.keyFor(variable.id)]]));
      const formula = getOption('coxFormula');
      const fit = api.tests.coxph(formula, formulaData, {
        ties: getOption('coxTies'),
        confLevel,
        robust: getOption('coxRobust'),
        naAction: 'omit',
      });
      const plotApi = await loadRStatsPlot();
      const plotData = plotApi.coxphForestData(fit);
      if (!plotData.layers.rows.length) throw new Error(t('coxNeedsPredictor'));
      let phDiagnostics = null;
      let phDiagnosticError = '';
      try {
        phDiagnostics = api.tests.coxZph(fit, { transform: getOption('coxZphTransform'), global: getOption('coxZphGlobal') });
      } catch (error) {
        phDiagnosticError = error.message || String(error);
      }
      let adjustedSurvival = null;
      let adjustedSurvivalError = '';
      if (/\b(?:strata|cluster|offset)\s*\(/i.test(formula) || /\bSurv\s*\([^)]*,[^)]*,/.test(formula)) {
        adjustedSurvivalError = t('coxAdjustedSurvivalUnsupported');
      } else {
        try {
          const profiles = getOption('coxSurvivalProfiles') || [];
          const response = formula.match(/\bSurv\s*\(\s*(v\d+)\s*,\s*(v\d+)/i);
          const responseNames = new Set(response ? [response[1], response[2]] : []);
          const referenced = new Set([...formula.matchAll(/\bv\d+\b/g)].map((match) => match[0]));
          const factorTerms = new Set([...formula.matchAll(/\bfactor\s*\(\s*(v\d+)\s*\)/gi)].map((match) => match[1]));
          const profileVariables = executionDataset.variables.map((variable, index) => {
            const formulaName = 'v' + (index + 1);
            const isCategorical = ['nominal', 'ordinal'].includes(variable.role) || ['factor', 'text'].includes(variable.type) || factorTerms.has(formulaName);
            return { variable, formulaName, isCategorical };
          }).filter(({ formulaName }) => referenced.has(formulaName) && !responseNames.has(formulaName));
          let newdata;
          let profileLabels;
          if (profiles.length) {
            if (!profileVariables.length) throw new Error(t('coxProfileNoCovariates'));
            profileLabels = profiles.map((profile, index) => String(profile.label || '').trim() || (t('coxProfile') + ' ' + (index + 1)));
            if (new Set(profileLabels).size !== profileLabels.length) throw new Error(t('coxProfileLabelsUnique'));
            newdata = Object.fromEntries(profileVariables.map(({ variable, formulaName, isCategorical }) => {
              const values = profiles.map((profile) => {
                const raw = profile.values?.[variable.id];
                if (raw === '' || raw === null || raw === undefined) throw new Error(t('coxProfileValuesRequired'));
                if (isCategorical) {
                  const levels = new Set(executionDataset.rows.map((row) => row[variable.name]).filter((value) => value !== null && value !== undefined && value !== '').map((value) => String(value)));
                  if (!levels.has(String(raw))) throw new Error(t('coxProfileInvalidLevel'));
                }
                if (['number', 'integer'].includes(variable.type)) {
                  const numeric = Number(raw);
                  if (!Number.isFinite(numeric)) throw new Error(t('coxProfileNumericInvalid'));
                  return numeric;
                }
                return String(raw);
              });
              return [formulaName, values];
            }));
          } else {
            profileLabels = [t('coxMeanCovariates')];
          }
          const curveConfInt = Number(getOption('coxSurvivalConfInt'));
          if (!(curveConfInt > 0 && curveConfInt < 1)) throw new Error(t('coxSurvivalConfIntInvalid'));
          const curveConfType = getOption('coxSurvivalConfType');
          const timesText = String(getOption('coxSurvivalTimes') || '').trim();
          let requestedTimes;
          if (timesText) {
            const tokens = timesText.split(/[,;\s]+/).filter(Boolean);
            requestedTimes = tokens.map(Number);
            if (!requestedTimes.length || requestedTimes.some((value) => !Number.isFinite(value) || value < 0)) throw new Error(t('coxSurvivalTimesInvalid'));
          }
          const curve = api.tests.survfitCoxph(fit, {
            confInt: curveConfInt,
            confType: curveConfType,
            ...(newdata ? { newdata } : {}),
            ...(requestedTimes ? { times: requestedTimes } : {}),
          });
          if (curve.surv.length !== profileLabels.length) throw new Error(t('coxProfileResultMismatch'));
          const displayCurve = requestedTimes ? curve.at : curve;
          if (!displayCurve || !displayCurve.time.length) throw new Error(t('coxSurvivalTimesNoRows'));
          const times = displayCurve.time;
          const repeatedTimes = profileLabels.flatMap(() => times);
          const repeated = (values) => profileLabels.flatMap((_, index) => values[index] || []);
          const curveFit = {
            strata: profileLabels.flatMap((label) => times.map(() => label)),
            time: repeatedTimes,
            nRisk: profileLabels.flatMap(() => displayCurve.nRisk),
            nEvent: profileLabels.flatMap(() => displayCurve.nEvent),
            nCensor: Array(repeatedTimes.length).fill(0),
            surv: repeated(displayCurve.surv),
            lower: repeated(displayCurve.lower),
            upper: repeated(displayCurve.upper),
            cumhaz: requestedTimes
              ? Array(repeatedTimes.length).fill(NaN)
              : repeated(curve.cumhaz),
            medianRows: profileLabels,
            median: curve.median,
            warnings: curve.warnings,
          };
          adjustedSurvival = { values: curve, profileLabels, confLevel: curveConfInt, fit: curveFit, plotData: plotApi.survPlotData(curveFit) };
        } catch (error) {
          adjustedSurvivalError = t('coxAdjustedSurvivalFailed') + ': ' + (error.message || String(error));
        }
      }
      const formatted = [formatCoxphSummary(fit, locale.value, confLevel), adjustedSurvival ? formatCoxAdjustedSurvivalSummary(adjustedSurvival.values, adjustedSurvival.profileLabels, locale.value, adjustedSurvival.confLevel) : null].filter(Boolean).join('\n\n');
      result = { kind: 'coxph', values: fit, plotData, phDiagnostics, phDiagnosticError, adjustedSurvival, adjustedSurvivalError, confLevel, formatted, formula };
    } else {
      throw new Error(t('comingSoon'));
    }
    result.formattedByLocale = ['multivariate-pca','multivariate-cluster','multivariate-kmeans','multivariate-manova','multivariate-lda','multivariate-ca','multivariate-mds'].includes(result.kind)
      ? Object.fromEntries(supportedLocales.map(({ code }) => [code, formatMultivariateSummary(result, code)]))
      : result.kind === 'arima'
      ? Object.fromEntries(supportedLocales.map(({ code }) => [code, formatArimaSummary(result.values, result.forecast, code, result.orderName, result.mode)]))
      : result.kind === 'meta-cumulative'
      ? Object.fromEntries(supportedLocales.map(({ code }) => [code, formatMetaCumulativeSummary(result.values, result.cumulative, result.studyLabels, code, result.pooled, result.exponentiate, result.orderName)]))
      : result.kind === 'meta-influence'
      ? Object.fromEntries(supportedLocales.map(({ code }) => [code, formatMetaInfluenceSummary(result.values, result.influence, result.baujat, result.studyLabels, code, result.pooled, result.exponentiate)]))
      : result.kind === 'publication-bias'
      ? Object.fromEntries(supportedLocales.map(({ code }) => [code, formatPublicationBiasSummary(result.values, result.trimfill, code, result.exponentiate, result.method)]))
      : result.kind === 'meta-subgroup'
      ? Object.fromEntries(supportedLocales.map(({ code }) => [code, formatMetaSubgroupSummary(result.values, code, result.exponentiate, result.subgroupName)]))
      : result.kind === 'meta-regression'
      ? Object.fromEntries(supportedLocales.map(({ code }) => [code, formatMetaRegressionSummary(result.values, code, result.exponentiate, result.moderatorName)]))
      : result.kind === 'network-meta'
      ? Object.fromEntries(supportedLocales.map(({ code }) => [code, formatNetworkMetaSummary(result.values, code, result.exponentiate)]))
      : result.kind === 'meta'
      ? Object.fromEntries(supportedLocales.map(({ code }) => [code, formatMetaSummary(result.values, code, result.exponentiate)]))
      : result.kind === 'glm'
      ? Object.fromEntries(supportedLocales.map(({ code }) => [code, formatGlmSummary(result.fit, result.values, code)]))
      : result.kind === 'ordinal-regression'
      ? Object.fromEntries(supportedLocales.map(({ code }) => [code, api.formatResult(result.summary, code)]))
      : result.kind === 'cuminc'
      ? Object.fromEntries(supportedLocales.map(({ code }) => [code, formatCumincSummary(result.curveSummaries, result.tests, result.timepoints, code)]))
      : result.kind === 'survival'
      ? Object.fromEntries(supportedLocales.map(({ code }) => [code, ([formatSurvivalSummary(result.values, code, result.confLevel), result.comparison ? formatSurvivalComparison(result.comparison, result.rho, code) : null].filter(Boolean).join('\n\n'))]))
      : result.kind === 'coxph'
        ? Object.fromEntries(supportedLocales.map(({ code }) => [code, [formatCoxphSummary(result.values, code, result.confLevel), result.adjustedSurvival ? formatCoxAdjustedSurvivalSummary(result.adjustedSurvival.values, result.adjustedSurvival.profileLabels, code, result.adjustedSurvival.confLevel) : null].filter(Boolean).join('\n\n')]))
        : Object.fromEntries(supportedLocales.map(({ code }) => [code, api.formatResult(result.values, code)]));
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
        <div v-if="section==='descriptives'" class="form-field"><label for="analysis-variable">{{ t('variable') }}</label><AnalysisVariablePicker id="analysis-variable" v-model="analysisVariable" :variables="numericVariables" :dataset="dataset" :locale="locale" /></div>
        <template v-else-if="section==='ttests'">
          <div class="form-field"><label for="ttest-mode">{{ t('ttestMode') }}</label><select id="ttest-mode" v-model="ttestMode"><option value="independent">{{ t('ttestIndependent') }}</option><option value="oneSample">{{ t('ttestOneSample') }}</option><option value="paired">{{ t('ttestPaired') }}</option></select></div>
          <div class="form-field"><label for="outcome-variable">{{ t('dependent') }}</label><AnalysisVariablePicker id="outcome-variable" v-model="outcomeVariable" :variables="numericVariables" :dataset="dataset" :locale="locale" /></div>
          <div v-if="ttestMode==='independent'" class="form-field"><label for="group-variable">{{ t('group') }}</label><AnalysisVariablePicker id="group-variable" v-model="groupVariable" :variables="categoricalVariables" :dataset="dataset" :locale="locale" /></div>
          <div v-if="ttestMode==='paired'" class="form-field"><label for="paired-variable">{{ t('pairedWith') }}</label><AnalysisVariablePicker id="paired-variable" v-model="pairedVariable" :variables="numericVariables.filter(item => item.id !== outcomeVariable)" :dataset="dataset" :locale="locale" :allow-empty="true" :empty-label="t('selectVariable')" /></div>
          <div v-if="ttestMode==='independent'" class="form-field"><label for="method">{{ t('method') }}</label><select id="method" v-model="method"><option value="welch">{{ t('welch') }}</option><option value="student">{{ t('student') }}</option></select></div>
          <div class="form-field"><label for="ttest-mu">{{ t(ttestMode==='oneSample' ? 'ttestNullMean' : 'ttestNullDifference') }}</label><input id="ttest-mu" type="number" step="any" v-model.number="ttestMu"></div>
          <div class="form-field"><label for="ttest-alternative">{{ t('ttestAlternative') }}</label><select id="ttest-alternative" v-model="ttestAlternative"><option value="two.sided">{{ t('ttestTwoSided') }}</option><option value="less">{{ t('ttestLess') }}</option><option value="greater">{{ t('ttestGreater') }}</option></select></div>
          <div class="form-field"><label for="ttest-confidence">{{ t('confidenceLevel') }}</label><input id="ttest-confidence" type="number" min="0.5" max="0.9999" step="0.01" v-model.number="ttestConfidence"></div>
        </template>
        <template v-else-if="section==='anova'">
          <div class="form-field"><label for="outcome-variable">{{ t('dependent') }}</label><AnalysisVariablePicker id="outcome-variable" v-model="outcomeVariable" :variables="numericVariables" :dataset="dataset" :locale="locale" /></div>
          <div class="form-field"><label for="group-variable">{{ t('group') }}</label><AnalysisVariablePicker id="group-variable" v-model="groupVariable" :variables="categoricalVariables" :dataset="dataset" :locale="locale" /></div>
          <div class="form-field"><label for="anova-variance">{{ t('anovaVarianceMethod') }}</label><select id="anova-variance" v-model="anovaVarEqual"><option :value="false">{{ t('anovaWelch') }}</option><option :value="true">{{ t('anovaClassical') }}</option></select></div>
          <div class="form-field"><label for="anova-posthoc">{{ t('anovaPostHoc') }}</label><select id="anova-posthoc" v-model="anovaPostHoc"><option value="games-howell">{{ t('anovaGamesHowell') }}</option><option value="tukey" :disabled="!anovaVarEqual">{{ t('anovaTukey') }}</option><option value="none">{{ t('none') }}</option></select></div>
          <p class="field-hint">{{ t(anovaVarEqual ? 'anovaClassicalHint' : 'anovaWelchHint') }}</p>
        </template>
        <template v-else-if="section==='nonparametric'">
          <div class="form-field"><label for="outcome-variable">{{ t('dependent') }}</label><AnalysisVariablePicker id="outcome-variable" v-model="outcomeVariable" :variables="numericVariables" :dataset="dataset" :locale="locale" /></div>
          <div class="form-field"><label for="group-variable">{{ t('group') }}</label><AnalysisVariablePicker id="group-variable" v-model="groupVariable" :variables="categoricalVariables" :dataset="dataset" :locale="locale" /></div>
          <template v-if="nonparametricGroupCount===2">
            <div class="form-field"><label for="nonparametric-alternative">{{ t('ttestAlternative') }}</label><select id="nonparametric-alternative" v-model="nonparametricAlternative"><option value="two.sided">{{ t('ttestTwoSided') }}</option><option value="less">{{ t('ttestLess') }}</option><option value="greater">{{ t('ttestGreater') }}</option></select></div>
            <div class="form-field"><label for="nonparametric-mu">{{ t('ttestNullDifference') }}</label><input id="nonparametric-mu" v-model.number="nonparametricMu" type="number" step="any"></div>
            <div class="form-field"><label for="nonparametric-exact">{{ t('correlationExact') }}</label><select id="nonparametric-exact" v-model="nonparametricExact"><option value="auto">{{ t('correlationExactAuto') }}</option><option value="exact">{{ t('correlationExactYes') }}</option><option value="approximate">{{ t('correlationExactNo') }}</option></select></div>
            <div class="form-field"><label for="nonparametric-correct">{{ t('nonparametricCorrection') }}</label><select id="nonparametric-correct" v-model="nonparametricCorrect"><option value="true">{{ t('nonparametricCorrectionDefault') }}</option><option value="false">{{ t('nonparametricCorrectionNone') }}</option><option value="0">0</option><option value="1">1</option><option value="2">2</option><option value="3">3</option></select></div>
            <label class="checkbox-field"><input id="nonparametric-conf-int" v-model="nonparametricConfInt" type="checkbox"> {{ t('nonparametricConfInt') }}</label>
            <template v-if="nonparametricConfInt">
              <div class="form-field"><label for="nonparametric-confidence">{{ t('ttestConfidence') }}</label><input id="nonparametric-confidence" v-model.number="nonparametricConfLevel" type="number" min="0.001" max="0.999" step="any"></div>
              <div class="form-field"><label for="nonparametric-tol-root">{{ t('nonparametricTolRoot') }}</label><input id="nonparametric-tol-root" v-model.number="nonparametricTolRoot" type="number" min="0.0000001" step="any"></div>
            </template>
            <p class="field-hint">{{ t('nonparametricWilcoxonHint') }}</p>
          </template>
          <template v-else-if="nonparametricGroupCount>2">
            <div class="form-field"><label for="nonparametric-posthoc">{{ t('nonparametricPostHoc') }}</label><select id="nonparametric-posthoc" v-model="nonparametricPostHoc"><option value="dunn">{{ t('nonparametricDunn') }}</option><option value="conover">{{ t('nonparametricConover') }}</option><option value="nemenyi">{{ t('nonparametricNemenyi') }}</option><option value="none">{{ t('none') }}</option></select></div>
            <div v-if="['dunn','conover'].includes(nonparametricPostHoc)" class="form-field"><label for="nonparametric-adjust">{{ t('nonparametricAdjust') }}</label><select id="nonparametric-adjust" v-model="nonparametricAdjust"><option value="auto">{{ t('correlationExactAuto') }}</option><option v-if="nonparametricPostHoc==='conover'" value="single-step">single-step</option><option value="holm">Holm</option><option value="hochberg">Hochberg</option><option value="hommel">Hommel</option><option value="bonferroni">Bonferroni</option><option value="BH">Benjamini–Hochberg</option><option value="BY">Benjamini–Yekutieli</option><option value="fdr">FDR</option><option value="none">{{ t('none') }}</option></select></div>
            <div v-if="nonparametricPostHoc==='nemenyi'" class="form-field"><label for="nonparametric-nemenyi-dist">{{ t('nonparametricNemenyiDist') }}</label><select id="nonparametric-nemenyi-dist" v-model="nonparametricNemenyiDist"><option value="Tukey">{{ t('nonparametricNemenyiTukey') }}</option><option value="Chisquare">{{ t('nonparametricNemenyiChisq') }}</option></select></div>
            <p class="field-hint">{{ t('nonparametricKruskalHint') }}</p>
          </template>
        </template>
        <template v-else-if="section==='frequencies'">
          <div class="form-field"><label for="frequency-variable">{{ t('variable') }}</label><AnalysisVariablePicker id="frequency-variable" v-model="frequencyVariable" :variables="dataset.variables" :dataset="dataset" :locale="locale" /></div>
        </template>
        <template v-else-if="section==='stationarity'">
          <div class="form-field"><label for="station-value-variable">{{ t('etsSeriesVariable') }}</label><AnalysisVariablePicker id="station-value-variable" v-model="stationValueVariable" :variables="numericColumnVariables.filter(v => v.role !== 'id')" :dataset="dataset" :locale="locale" /></div>
          <div class="form-field"><label for="station-order-variable">{{ t('arimaOrder') }}</label><select id="station-order-variable" v-model="stationOrderVariable"><option value="">{{ t('arimaWorksheetOrder') }}</option><option v-for="v in dataset.variables.filter(v => v.id !== stationValueVariable && v.role !== 'id')" :key="v.id" :value="v.id">{{ v.name }}</option></select></div>
          <div class="form-field"><label for="station-frequency">{{ t('etsFrequency') }}</label><input id="station-frequency" v-model.number="stationFrequency" type="number" min="1" step="1"></div>
          <div class="form-field"><label for="station-d-test">{{ t('stationNonseasonalTest') }}</label><select id="station-d-test" v-model="stationDTest"><option value="kpss">KPSS</option><option value="adf">ADF</option><option value="pp">Phillips–Perron</option></select></div>
          <div class="form-field"><label for="station-alpha">{{ t('stationAlpha') }}</label><select id="station-alpha" v-model.number="stationAlpha"><option :value="0.01">0.01</option><option :value="0.05">0.05</option><option :value="0.1">0.10</option></select></div>
          <div class="form-field"><label for="station-type">{{ t('stationDeterministic') }}</label><select id="station-type" v-model="stationDType"><option value="level">{{ t('stationLevel') }}</option><option value="trend">{{ t('stationTrend') }}</option></select></div>
          <div class="form-field"><label for="station-max-d">{{ t('stationMaxD') }}</label><input id="station-max-d" v-model.number="stationDMax" type="number" min="0" step="1"></div>
          <template v-if="stationFrequency>1">
            <div class="form-field"><label for="station-seasonal-test">{{ t('stationSeasonalTest') }}</label><select id="station-seasonal-test" v-model="stationDSeasonalTest"><option value="seas">{{ t('stationSeasonalityStrength') }}</option><option value="ocsb">OCSB</option></select></div>
            <div class="form-field"><label for="station-max-seasonal-d">{{ t('stationMaxSeasonalD') }}</label><input id="station-max-seasonal-d" v-model.number="stationDSeasonalMax" type="number" min="0" step="1"></div>
          </template>
          <p class="form-hint">{{ t('stationHint') }}</p>
          <button type="button" class="secondary-button" @click="loadStationarityExample">{{ t('stationLoadExample') }}</button>
        </template>
        <template v-else-if="section==='stationarity'">
          <div class="form-field"><label for="station-value-variable">{{ t('etsSeriesVariable') }}</label><AnalysisVariablePicker id="station-value-variable" v-model="stationValueVariable" :variables="numericColumnVariables.filter(v => v.role !== 'id')" :dataset="dataset" :locale="locale" /></div>
          <div class="form-field"><label for="station-order-variable">{{ t('arimaOrder') }}</label><select id="station-order-variable" v-model="stationOrderVariable"><option value="">{{ t('arimaWorksheetOrder') }}</option><option v-for="v in dataset.variables.filter(v => v.id !== stationValueVariable && v.role !== 'id')" :key="v.id" :value="v.id">{{ v.name }}</option></select></div>
          <div class="form-field"><label for="station-frequency">{{ t('etsFrequency') }}</label><input id="station-frequency" v-model.number="stationFrequency" type="number" min="1" step="1"></div>
          <div class="form-field"><label for="station-d-test">{{ t('stationNonseasonalTest') }}</label><select id="station-d-test" v-model="stationDTest"><option value="kpss">KPSS</option><option value="adf">ADF</option><option value="pp">Phillips–Perron</option></select></div>
          <div class="form-field"><label for="station-alpha">{{ t('stationAlpha') }}</label><select id="station-alpha" v-model.number="stationAlpha"><option :value="0.01">0.01</option><option :value="0.05">0.05</option><option :value="0.1">0.10</option></select></div>
          <div class="form-field"><label for="station-type">{{ t('stationDeterministic') }}</label><select id="station-type" v-model="stationDType"><option value="level">{{ t('stationLevel') }}</option><option value="trend">{{ t('stationTrend') }}</option></select></div>
          <div class="form-field"><label for="station-max-d">{{ t('stationMaxD') }}</label><input id="station-max-d" v-model.number="stationDMax" type="number" min="0" step="1"></div>
          <template v-if="stationFrequency>1">
            <div class="form-field"><label for="station-seasonal-test">{{ t('stationSeasonalTest') }}</label><select id="station-seasonal-test" v-model="stationDSeasonalTest"><option value="seas">{{ t('stationSeasonalityStrength') }}</option><option value="ocsb">OCSB</option></select></div>
            <div class="form-field"><label for="station-max-seasonal-d">{{ t('stationMaxSeasonalD') }}</label><input id="station-max-seasonal-d" v-model.number="stationDSeasonalMax" type="number" min="0" step="1"></div>
          </template>
          <p class="form-hint">{{ t('stationHint') }}</p>
          <button type="button" class="secondary-button" @click="loadStationarityExample">{{ t('stationLoadExample') }}</button>
        </template>
        <template v-else-if="section==='decomposition'">
          <div class="form-field"><label for="decomp-value-variable">{{ t('etsSeriesVariable') }}</label><AnalysisVariablePicker id="decomp-value-variable" v-model="decompValueVariable" :variables="numericColumnVariables.filter(v => v.role !== 'id')" :dataset="dataset" :locale="locale" /></div>
          <div class="form-field"><label for="decomp-order-variable">{{ t('arimaOrder') }}</label><select id="decomp-order-variable" v-model="decompOrderVariable"><option value="">{{ t('arimaWorksheetOrder') }}</option><option v-for="v in dataset.variables.filter(v => v.id !== decompValueVariable && v.role !== 'id')" :key="v.id" :value="v.id">{{ v.name }}</option></select></div>
          <div class="form-field"><label for="decomp-method">{{ t('decompMethod') }}</label><select id="decomp-method" v-model="decompMethod"><option value="mstl">MSTL</option><option value="stl">STL</option></select></div>
          <div class="form-field"><label for="decomp-frequency">{{ t('etsFrequency') }}</label><input id="decomp-frequency" v-model.number="decompFrequency" type="number" min="1" step="1"></div>
          <div class="form-field"><label for="decomp-s-window">{{ t('decompSeasonalWindow') }}</label><input id="decomp-s-window" v-model="decompSWindow" type="text" placeholder="11 or periodic"></div>
          <label class="checkbox-field"><input v-model="decompRobust" type="checkbox"> {{ t('decompRobust') }}</label>
          <template v-if="decompMethod==='stl'">
            <div class="form-field"><label for="decomp-s-degree">{{ t('decompSeasonalDegree') }}</label><select id="decomp-s-degree" v-model.number="decompSDegree"><option :value="0">0</option><option :value="1">1</option></select></div>
            <div class="form-field"><label for="decomp-t-degree">{{ t('decompTrendDegree') }}</label><select id="decomp-t-degree" v-model.number="decompTDegree"><option :value="0">0</option><option :value="1">1</option></select></div>
            <div class="form-field"><label for="decomp-l-degree">{{ t('decompLowpassDegree') }}</label><select id="decomp-l-degree" v-model="decompLDegree"><option value="auto">{{ t('automatic') }}</option><option value="0">0</option><option value="1">1</option></select></div>
            <div class="form-grid two-columns">
              <div class="form-field"><label for="decomp-t-window">{{ t('decompTrendWindow') }}</label><input id="decomp-t-window" v-model="decompTWindow" type="number" min="1" step="1" :placeholder="t('decompEngineDefault')"></div>
              <div class="form-field"><label for="decomp-l-window">{{ t('decompLowpassWindow') }}</label><input id="decomp-l-window" v-model="decompLWindow" type="number" min="1" step="1" :placeholder="t('decompEngineDefault')"></div>
              <div class="form-field"><label for="decomp-s-jump">{{ t('decompSeasonalJump') }}</label><input id="decomp-s-jump" v-model="decompSJump" type="number" min="1" step="1" :placeholder="t('decompEngineDefault')"></div>
              <div class="form-field"><label for="decomp-t-jump">{{ t('decompTrendJump') }}</label><input id="decomp-t-jump" v-model="decompTJump" type="number" min="1" step="1" :placeholder="t('decompEngineDefault')"></div>
              <div class="form-field"><label for="decomp-l-jump">{{ t('decompLowpassJump') }}</label><input id="decomp-l-jump" v-model="decompLJump" type="number" min="1" step="1" :placeholder="t('decompEngineDefault')"></div>
              <div class="form-field"><label for="decomp-inner">{{ t('decompInnerIterations') }}</label><input id="decomp-inner" v-model="decompInner" type="number" min="0" step="1" :placeholder="t('decompEngineDefault')"></div>
              <div class="form-field"><label for="decomp-outer">{{ t('decompOuterIterations') }}</label><input id="decomp-outer" v-model="decompOuter" type="number" min="0" step="1" :placeholder="t('decompEngineDefault')"></div>
            </div>
          </template>
          <p class="form-hint">{{ t('decompHint') }}</p>
          <button type="button" class="secondary-button" @click="loadDecompositionExample">{{ t('decompLoadExample') }}</button>
        </template>
        <template v-else-if="section==='tscv'">
          <div class="form-field"><label for="tscv-value-variable">{{ t('etsSeriesVariable') }}</label><AnalysisVariablePicker id="tscv-value-variable" v-model="tscvValueVariable" :variables="numericColumnVariables.filter(v => v.role !== 'id')" :dataset="dataset" :locale="locale" /></div>
          <div class="form-field"><label for="tscv-order-variable">{{ t('arimaOrder') }}</label><select id="tscv-order-variable" v-model="tscvOrderVariable"><option value="">{{ t('arimaWorksheetOrder') }}</option><option v-for="v in dataset.variables.filter(v => v.id !== tscvValueVariable && v.role !== 'id')" :key="v.id" :value="v.id">{{ v.name }}</option></select></div>
          <div class="form-field"><label for="tscv-frequency">{{ t('etsFrequency') }}</label><input id="tscv-frequency" v-model.number="tscvFrequency" type="number" min="1" step="1"></div>
          <div class="form-field"><label for="tscv-horizon">{{ t('etsForecastHorizon') }}</label><input id="tscv-horizon" v-model.number="tscvHorizon" type="number" min="1" step="1"></div>
          <div class="form-field"><label for="tscv-initial-window">{{ t('tscvInitialWindow') }}</label><input id="tscv-initial-window" v-model.number="tscvInitialWindow" type="number" min="2" step="1"></div>
          <div class="form-field"><label for="tscv-family">{{ t('tscvModelFamily') }}</label><select id="tscv-family" v-model="tscvFamily"><option value="ets">ETS</option><option value="arima">ARIMA</option></select></div>
          <template v-if="tscvFamily==='ets'">
            <div class="form-field"><label for="tscv-model">{{ t('etsModel') }}</label><select id="tscv-model" v-model="tscvModel"><option value="ZZZ">ZZZ — {{ t('etsAutomatic') }}</option><option v-for="model in etsModelChoices.filter((value) => value !== 'ZZZ')" :key="model" :value="model">{{ model }}</option></select></div>
            <div class="form-field"><label for="tscv-damped">{{ t('etsDamped') }}</label><select id="tscv-damped" v-model="tscvDamped"><option value="auto">{{ t('automatic') }}</option><option value="yes">{{ t('yes') }}</option><option value="no">{{ t('no') }}</option></select></div>
            <div class="form-field"><label for="tscv-ic">{{ t('etsInformationCriterion') }}</label><select id="tscv-ic" v-model="tscvIc"><option value="aicc">AICc</option><option value="aic">AIC</option><option value="bic">BIC</option></select></div>
            <label class="checkbox-field"><input v-model="tscvAdditiveOnly" type="checkbox"> {{ t('etsAdditiveOnly') }}</label>
            <label class="checkbox-field"><input v-model="tscvRestrict" type="checkbox"> {{ t('etsRestrictModels') }}</label>
          </template>
          <template v-else>
            <div class="form-field"><label for="tscv-arima-mode">{{ t('tscvArimaMode') }}</label><select id="tscv-arima-mode" v-model="tscvArimaMode"><option value="manual">{{ t('tscvManualArima') }}</option><option value="auto">{{ t('tscvAutomaticArima') }}</option></select></div>
            <template v-if="tscvArimaMode==='manual'">
              <div class="form-grid two-columns">
                <div class="form-field"><label for="tscv-arima-p">p</label><input id="tscv-arima-p" v-model.number="tscvArimaP" type="number" min="0" step="1"></div>
                <div class="form-field"><label for="tscv-arima-d">d</label><input id="tscv-arima-d" v-model.number="tscvArimaD" type="number" min="0" step="1"></div>
                <div class="form-field"><label for="tscv-arima-q">q</label><input id="tscv-arima-q" v-model.number="tscvArimaQ" type="number" min="0" step="1"></div>
                <div class="form-field"><label for="tscv-seasonal-p">P</label><input id="tscv-seasonal-p" v-model.number="tscvArimaSeasonalP" type="number" min="0" step="1"></div>
                <div class="form-field"><label for="tscv-seasonal-d">D</label><input id="tscv-seasonal-d" v-model.number="tscvArimaSeasonalD" type="number" min="0" step="1"></div>
                <div class="form-field"><label for="tscv-seasonal-q">Q</label><input id="tscv-seasonal-q" v-model.number="tscvArimaSeasonalQ" type="number" min="0" step="1"></div>
              </div>
              <div class="form-field"><label for="tscv-arima-method">{{ t('arimaMethod') }}</label><select id="tscv-arima-method" v-model="tscvArimaMethod"><option value="CSS-ML">CSS-ML</option><option value="ML">ML</option><option value="CSS">CSS</option></select></div>
              <label class="checkbox-field"><input v-model="tscvIncludeMean" type="checkbox"> {{ t('arimaIncludeMean') }}</label>
              <label class="checkbox-field"><input v-model="tscvIncludeDrift" type="checkbox"> {{ t('arimaIncludeDrift') }}</label>
            </template>
            <template v-else>
              <div class="form-field"><label for="tscv-auto-ic">{{ t('arimaInformationCriterion') }}</label><select id="tscv-auto-ic" v-model="tscvAutoIc"><option value="aicc">AICc</option><option value="aic">AIC</option><option value="bic">BIC</option></select></div>
              <label class="checkbox-field"><input v-model="tscvAutoStepwise" type="checkbox"> {{ t('arimaStepwise') }}</label>
              <label class="checkbox-field"><input v-model="tscvAutoApproximation" type="checkbox"> {{ t('arimaApproximation') }}</label>
              <div class="form-grid two-columns">
                <div class="form-field"><label for="tscv-auto-nmodels">{{ t('arimaNmodels') }}</label><input id="tscv-auto-nmodels" v-model.number="tscvAutoNmodels" type="number" min="4" step="1"></div>
                <div class="form-field"><label for="tscv-auto-max-order">{{ t('arimaMaxOrder') }}</label><input id="tscv-auto-max-order" v-model.number="tscvAutoMaxOrder" type="number" min="0" step="1"></div>
                <div class="form-field"><label for="tscv-auto-max-p">max p</label><input id="tscv-auto-max-p" v-model.number="tscvAutoMaxP" type="number" min="0" step="1"></div>
                <div class="form-field"><label for="tscv-auto-max-q">max q</label><input id="tscv-auto-max-q" v-model.number="tscvAutoMaxQ" type="number" min="0" step="1"></div>
                <div class="form-field"><label for="tscv-auto-max-sp">max P</label><input id="tscv-auto-max-sp" v-model.number="tscvAutoMaxSeasonalP" type="number" min="0" step="1"></div>
                <div class="form-field"><label for="tscv-auto-max-sq">max Q</label><input id="tscv-auto-max-sq" v-model.number="tscvAutoMaxSeasonalQ" type="number" min="0" step="1"></div>
                <div class="form-field"><label for="tscv-auto-max-d">{{ t('arimaMaxD') }}</label><input id="tscv-auto-max-d" v-model.number="tscvAutoMaxD" type="number" min="0" step="1"></div>
                <div class="form-field"><label for="tscv-auto-max-sd">{{ t('arimaMaxSeasonalD') }}</label><input id="tscv-auto-max-sd" v-model.number="tscvAutoMaxSeasonalD" type="number" min="0" step="1"></div>
              </div>
              <div class="form-field"><label for="tscv-auto-test">{{ t('arimaUnitRootTest') }}</label><select id="tscv-auto-test" v-model="tscvAutoTest"><option value="kpss">KPSS</option><option value="adf">ADF</option><option value="pp">Phillips–Perron</option></select></div>
              <div class="form-field"><label for="tscv-auto-seasonal-test">{{ t('arimaSeasonalTest') }}</label><select id="tscv-auto-seasonal-test" v-model="tscvAutoSeasonalTest"><option value="seas">{{ t('stationSeasonalityStrength') }}</option><option value="ocsb">OCSB</option></select></div>
              <div class="form-field"><label for="tscv-auto-alpha">{{ t('stationAlpha') }}</label><select id="tscv-auto-alpha" v-model.number="tscvAutoAlpha"><option :value="0.01">0.01</option><option :value="0.05">0.05</option><option :value="0.1">0.10</option></select></div>
              <label class="checkbox-field"><input v-model="tscvAutoStationary" type="checkbox"> {{ t('arimaStationary') }}</label>
              <label class="checkbox-field"><input v-model="tscvAutoAllowMean" type="checkbox"> {{ t('arimaAllowMean') }}</label>
              <label class="checkbox-field"><input v-model="tscvAutoAllowDrift" type="checkbox"> {{ t('arimaAllowDrift') }}</label>
            </template>
          </template>
          <div class="form-field"><label for="tscv-lambda">{{ t('etsBoxCoxLambda') }}</label><input id="tscv-lambda" v-model="tscvLambda" type="text" :placeholder="t('tscvLambdaPlaceholder')"></div>
          <p class="form-hint">{{ t('tscvHint') }}</p>
          <button type="button" class="secondary-button" @click="loadTscvExample">{{ t('tscvLoadExample') }}</button>
        </template>
        <template v-else-if="section==='spectral-analysis'">
          <div class="form-field"><span class="form-label">{{ t('spectrumSeries') }}</span>
            <div class="checkbox-grid"><label v-for="v in numericColumnVariables.filter(v => v.role !== 'id')" :key="v.id" class="checkbox-field"><input v-model="spectrumSeriesVariables" type="checkbox" :value="v.id"> {{ v.name }}</label></div>
          </div>
          <div class="form-grid two-columns">
            <div class="form-field"><label for="spectrum-method">{{ t('spectrumMethod') }}</label><select id="spectrum-method" v-model="spectrumMethod"><option value="pgram">{{ t('spectrumPgram') }}</option><option value="ar">{{ t('spectrumAr') }}</option></select></div>
            <div class="form-field"><label for="spectrum-frequency">{{ t('etsFrequency') }}</label><input id="spectrum-frequency" v-model.number="spectrumFrequency" type="number" min="1" step="1"></div>
            <div class="form-field"><label for="spectrum-taper">{{ t('spectrumTaper') }}</label><input id="spectrum-taper" v-model.number="spectrumTaper" type="number" min="0" max="0.5" step="0.01"></div>
            <div class="form-field" v-if="spectrumMethod==='pgram'"><label for="spectrum-pad">{{ t('spectrumPad') }}</label><input id="spectrum-pad" v-model.number="spectrumPad" type="number" min="0" step="0.1"></div>
          </div>
          <template v-if="spectrumMethod==='pgram'">
            <div class="form-field"><label for="spectrum-smoothing">{{ t('spectrumSmoothing') }}</label><select id="spectrum-smoothing" v-model="spectrumSmoothingMode"><option value="raw">{{ t('spectrumRaw') }}</option><option value="spans">spans</option><option value="kernel">kernel</option></select></div>
            <div class="form-field" v-if="spectrumSmoothingMode==='spans'"><label for="spectrum-spans">{{ t('spectrumSpans') }}</label><input id="spectrum-spans" v-model="spectrumSpans" placeholder="3,3"></div>
            <template v-if="spectrumSmoothingMode==='kernel'">
              <div class="form-field"><label for="spectrum-kernel-type">{{ t('spectrumKernelType') }}</label><select id="spectrum-kernel-type" v-model="spectrumKernelType"><option value="daniell">daniell</option><option value="modified.daniell">modified.daniell</option><option value="dirichlet">dirichlet</option><option value="fejer">fejer</option><option value="custom">custom coefficients</option></select></div>
              <div class="form-field" v-if="['daniell','modified.daniell'].includes(spectrumKernelType)"><label for="spectrum-kernel-m">{{ t('spectrumKernelM') }}</label><input id="spectrum-kernel-m" v-model="spectrumKernelM" placeholder="1,1"></div>
              <div class="form-field" v-if="['dirichlet','fejer'].includes(spectrumKernelType)"><label for="spectrum-kernel-r">{{ t('spectrumKernelR') }}</label><input id="spectrum-kernel-r" v-model.number="spectrumKernelR" type="number" min="1" step="1"></div>
              <div class="form-field" v-if="spectrumKernelType==='custom'"><label for="spectrum-kernel-coef">{{ t('spectrumKernelCoefficients') }}</label><input id="spectrum-kernel-coef" v-model="spectrumKernelCoefficients" placeholder="0.5,0.25"></div>
            </template>
            <div class="form-grid two-columns">
              <label class="checkbox-field"><input v-model="spectrumFast" type="checkbox"> {{ t('spectrumFast') }}</label>
              <label class="checkbox-field"><input v-model="spectrumDemean" type="checkbox"> {{ t('spectrumDemean') }}</label>
              <label class="checkbox-field"><input v-model="spectrumDetrend" type="checkbox"> {{ t('spectrumDetrend') }}</label>
            </div>
          </template>
          <template v-else>
            <div class="form-grid two-columns">
              <div class="form-field"><label for="spectrum-ar-method">{{ t('spectrumArMethod') }}</label><select id="spectrum-ar-method" v-model="spectrumArMethod"><option value="yule-walker">yule-walker</option><option value="burg">burg</option><option value="ols">ols</option><option value="mle">mle</option></select></div>
              <div class="form-field"><label for="spectrum-ar-order">{{ t('spectrumArOrder') }}</label><input id="spectrum-ar-order" v-model="spectrumArOrder" type="number" min="0" step="1" placeholder="automatic"></div>
              <div class="form-field"><label for="spectrum-nfreq">{{ t('spectrumNFreq') }}</label><input id="spectrum-nfreq" v-model.number="spectrumNFreq" type="number" min="1" step="1"></div>
            </div>
          </template>
          <div class="form-field"><label for="spectrum-na-action">{{ t('spectrumNaAction') }}</label><select id="spectrum-na-action" v-model="spectrumNaAction"><option value="fail">fail</option><option value="omit">omit</option><option value="contiguous">contiguous</option><option value="pass">pass</option></select></div>
          <label class="checkbox-field"><input v-model="spectrumCpgramEnabled" type="checkbox"> {{ t('spectrumCpgram') }}</label>
          <label class="checkbox-field"><input v-model="spectrumLogY" type="checkbox"> {{ t('spectrumLogY') }}</label>
          <p class="form-hint">{{ t('spectrumHint') }}</p>
          <button type="button" class="secondary-button" @click="loadSpectrumExample">{{ t('spectrumExample') }}</button>
        </template>
        <template v-else-if="section==='forecast-comparison'">
          <div class="form-field"><label for="fc-value-variable">{{ t('etsSeriesVariable') }}</label><AnalysisVariablePicker id="fc-value-variable" v-model="forecastCompareValueVariable" :variables="numericColumnVariables.filter(v => v.role !== 'id')" :dataset="dataset" :locale="locale" /></div>
          <div class="form-field"><label for="fc-order-variable">{{ t('arimaOrder') }}</label><select id="fc-order-variable" v-model="forecastCompareOrderVariable"><option value="">{{ t('arimaWorksheetOrder') }}</option><option v-for="v in dataset.variables.filter(v => v.id !== forecastCompareValueVariable && v.role !== 'id')" :key="v.id" :value="v.id">{{ v.name }}</option></select></div>
          <div class="form-grid two-columns">
            <div class="form-field"><label for="fc-frequency">{{ t('etsFrequency') }}</label><input id="fc-frequency" v-model.number="forecastCompareFrequency" type="number" min="1" step="1"></div>
            <div class="form-field"><label for="fc-horizon">{{ t('etsForecastHorizon') }}</label><input id="fc-horizon" v-model.number="forecastCompareHorizon" type="number" min="1" step="1"></div>
            <div class="form-field"><label for="fc-initial-window">{{ t('tscvInitialWindow') }}</label><input id="fc-initial-window" v-model.number="forecastCompareInitialWindow" type="number" min="2" step="1"></div>
            <div class="form-field"><label for="fc-level">{{ t('arimaForecastLevel') }}</label><select id="fc-level" v-model.number="forecastCompareLevel"><option :value="80">80%</option><option :value="90">90%</option><option :value="95">95%</option><option :value="99">99%</option></select></div>
          </div>
          <div class="form-field"><span class="form-label">{{ t('forecastCompareModels') }}</span>
            <div class="checkbox-grid">
              <label v-for="method in forecastCompareAvailableMethods" :key="method" class="checkbox-field"><input v-model="forecastCompareModels" type="checkbox" :value="method"> {{ method==='croston-sba'?'Croston SBA':method==='croston-sbj'?'Croston SBJ':method }}</label>
            </div>
          </div>
          <div class="form-grid two-columns">
            <div class="form-field"><label for="fc-reference">{{ t('forecastCompareReference') }}</label><select id="fc-reference" v-model="forecastCompareReference"><option v-for="method in forecastCompareModels" :key="method" :value="method">{{ method==='croston-sba'?'Croston SBA':method==='croston-sbj'?'Croston SBJ':method }}</option></select></div>
            <div class="form-field"><label for="fc-alternative">{{ t('forecastCompareAlternative') }}</label><select id="fc-alternative" v-model="forecastCompareAlternative"><option value="two.sided">two.sided</option><option value="less">less</option><option value="greater">greater</option></select></div>
            <div class="form-field"><label for="fc-power">{{ t('forecastComparePower') }}</label><input id="fc-power" v-model.number="forecastComparePower" type="number" min="0.1" step="0.1"></div>
          </div>
          <template v-if="forecastCompareModels.some(method => method.startsWith('croston'))">
            <div class="form-field"><label for="fc-croston-alpha">{{ t('forecastCompareCrostonAlpha') }}</label><input id="fc-croston-alpha" v-model.number="forecastCompareCrostonAlpha" type="number" min="0" max="1" step="0.01"></div>
            <p class="form-hint">{{ t('forecastCompareCrostonHint') }}</p>
          </template>
          <template v-if="forecastCompareModels.includes('arima') || forecastCompareModels.includes('auto-arima')">
            <template v-if="forecastCompareModels.includes('arima')">
              <div class="form-grid three-columns">
                <div class="form-field"><label for="fc-arima-p">p</label><input id="fc-arima-p" v-model.number="arimaP" type="number" min="0" step="1"></div>
                <div class="form-field"><label for="fc-arima-d">d</label><input id="fc-arima-d" v-model.number="arimaD" type="number" min="0" step="1"></div>
                <div class="form-field"><label for="fc-arima-q">q</label><input id="fc-arima-q" v-model.number="arimaQ" type="number" min="0" step="1"></div>
              </div>
              <div class="form-grid three-columns">
                <div class="form-field"><label for="fc-arima-sp">P</label><input id="fc-arima-sp" v-model.number="arimaSeasonalP" type="number" min="0" step="1"></div>
                <div class="form-field"><label for="fc-arima-sd">D</label><input id="fc-arima-sd" v-model.number="arimaSeasonalD" type="number" min="0" step="1"></div>
                <div class="form-field"><label for="fc-arima-sq">Q</label><input id="fc-arima-sq" v-model.number="arimaSeasonalQ" type="number" min="0" step="1"></div>
              </div>
              <div class="form-field"><label for="fc-arima-method">{{ t('arimaMethod') }}</label><select id="fc-arima-method" v-model="arimaMethod"><option value="CSS-ML">CSS-ML</option><option value="ML">ML</option><option value="CSS">CSS</option></select></div>
              <label class="checkbox-field"><input v-model="arimaIncludeMean" type="checkbox"> {{ t('arimaIncludeMean') }}</label>
              <label class="checkbox-field"><input v-model="arimaIncludeDrift" type="checkbox"> {{ t('arimaIncludeDrift') }}</label>
              <div class="form-field"><label for="fc-arima-constant">{{ t('forecastCompareArimaConstant') }}</label><select id="fc-arima-constant" v-model="arimaIncludeConstant"><option value="auto">{{ t('automatic') }}</option><option value="yes">{{ t('yes') }}</option><option value="no">{{ t('no') }}</option></select></div>
            </template>
            <template v-if="forecastCompareModels.includes('auto-arima')">
              <div class="form-field"><label for="fc-arima-ic">{{ t('arimaInformationCriterion') }}</label><select id="fc-arima-ic" v-model="arimaIc"><option value="aicc">AICc</option><option value="aic">AIC</option><option value="bic">BIC</option></select></div>
              <label class="checkbox-field"><input v-model="arimaStepwise" type="checkbox"> {{ t('arimaStepwise') }}</label>
              <label class="checkbox-field"><input v-model="arimaApproximation" type="checkbox"> {{ t('arimaApproximation') }}</label>
              <label class="checkbox-field"><input v-model="arimaSeasonal" type="checkbox"> {{ t('forecastCompareArimaSeasonal') }}</label>
              <div class="form-grid three-columns">
                <div class="form-field"><label for="fc-arima-nmodels">{{ t('arimaSearchLimit') }}</label><input id="fc-arima-nmodels" v-model.number="arimaNmodels" type="number" min="1" step="1"></div>
                <div class="form-field"><label for="fc-arima-alpha">{{ t('forecastCompareArimaAlpha') }}</label><input id="fc-arima-alpha" v-model.number="arimaAlpha" type="number" min="0.01" max="0.1" step="0.01"></div>
                <div class="form-field"><label for="fc-arima-d-auto">{{ t('forecastCompareArimaFixedD') }}</label><input id="fc-arima-d-auto" v-model="arimaAutoD" type="number" min="0" step="1" :placeholder="t('automatic')"></div>
                <div class="form-field"><label for="fc-arima-D-auto">{{ t('forecastCompareArimaFixedSeasonalD') }}</label><input id="fc-arima-D-auto" v-model="arimaAutoSeasonalD" type="number" min="0" step="1" :placeholder="t('automatic')"></div>
                <div class="form-field"><label for="fc-arima-start-p">start p</label><input id="fc-arima-start-p" v-model.number="arimaStartP" type="number" min="0" step="1"></div>
                <div class="form-field"><label for="fc-arima-start-q">start q</label><input id="fc-arima-start-q" v-model.number="arimaStartQ" type="number" min="0" step="1"></div>
                <div class="form-field"><label for="fc-arima-start-P">start P</label><input id="fc-arima-start-P" v-model.number="arimaStartSeasonalP" type="number" min="0" step="1"></div>
                <div class="form-field"><label for="fc-arima-start-Q">start Q</label><input id="fc-arima-start-Q" v-model.number="arimaStartSeasonalQ" type="number" min="0" step="1"></div>
                <div class="form-field"><label for="fc-arima-max-p">max p</label><input id="fc-arima-max-p" v-model.number="arimaMaxP" type="number" min="0" step="1"></div>
                <div class="form-field"><label for="fc-arima-max-q">max q</label><input id="fc-arima-max-q" v-model.number="arimaMaxQ" type="number" min="0" step="1"></div>
                <div class="form-field"><label for="fc-arima-max-P">max P</label><input id="fc-arima-max-P" v-model.number="arimaMaxSeasonalP" type="number" min="0" step="1"></div>
                <div class="form-field"><label for="fc-arima-max-Q">max Q</label><input id="fc-arima-max-Q" v-model.number="arimaMaxSeasonalQ" type="number" min="0" step="1"></div>
                <div class="form-field"><label for="fc-arima-max-order">{{ t('arimaMaxOrder') }}</label><input id="fc-arima-max-order" v-model.number="arimaMaxOrder" type="number" min="0" step="1"></div>
                <div class="form-field"><label for="fc-arima-max-d">{{ t('arimaMaxDifferencing') }}</label><input id="fc-arima-max-d" v-model.number="arimaMaxD" type="number" min="0" step="1"></div>
                <div class="form-field"><label for="fc-arima-max-D">{{ t('arimaMaxSeasonalDifferencing') }}</label><input id="fc-arima-max-D" v-model.number="arimaMaxSeasonalD" type="number" min="0" step="1"></div>
              </div>
              <div class="form-grid two-columns">
                <div class="form-field"><label for="fc-arima-test">{{ t('arimaUnitRootTest') }}</label><select id="fc-arima-test" v-model="arimaTest"><option value="kpss">KPSS</option><option value="adf">ADF</option><option value="pp">Phillips-Perron</option></select></div>
                <div class="form-field"><label for="fc-arima-seasonal-test">{{ t('arimaSeasonalTest') }}</label><select id="fc-arima-seasonal-test" v-model="arimaSeasonalTest"><option value="seas">Seasonal strength</option><option value="ocsb">OCSB</option></select></div>
              </div>
              <label class="checkbox-field"><input v-model="arimaStationary" type="checkbox"> {{ t('arimaStationary') }}</label>
              <label class="checkbox-field"><input v-model="arimaAllowMean" type="checkbox"> {{ t('arimaAllowMean') }}</label>
              <label class="checkbox-field"><input v-model="arimaAllowDrift" type="checkbox"> {{ t('arimaAllowDrift') }}</label>
            </template>
            <div class="form-field"><label for="fc-arima-lambda">{{ t('arimaBoxCox') }}</label><select id="fc-arima-lambda" v-model="arimaLambda"><option value="none">{{ t('none') }}</option><option value="auto">{{ t('automatic') }}</option></select></div>
            <label class="checkbox-field"><input v-model="arimaBiasAdj" type="checkbox"> {{ t('arimaBiasAdj') }}</label>
            <div class="form-field">
              <label>{{ t('forecastCompareXregVariables') }}</label>
              <div v-for="variable in numericColumnVariables.filter(variable => variable.id !== forecastCompareValueVariable && variable.role !== 'id')" :key="variable.id" class="checkbox-field">
                <input v-model="forecastCompareXregVariables" type="checkbox" :value="variable.id"> {{ variable.name }}
              </div>
            </div>
            <div v-if="forecastCompareXregVariables.length" class="form-field">
              <label for="fc-arima-future-xreg">{{ t('forecastCompareFutureXreg') }}</label>
              <textarea id="fc-arima-future-xreg" v-model="forecastCompareFutureXreg" rows="6" :placeholder="t('forecastCompareFutureXregPlaceholder')"></textarea>
              <p class="form-hint">{{ t('forecastCompareFutureXregHint') }} {{ forecastCompareXregVariables.map(id => dataset.variables.find(variable => variable.id === id)?.name || id).join(', ') }}</p>
            </div>
            <p class="form-hint">{{ t('forecastCompareArimaHint') }}</p>
          </template>
          <template v-if="forecastCompareModels.includes('ets')">
            <div class="form-field"><label for="fc-ets-model">{{ t('etsModel') }}</label><select id="fc-ets-model" v-model="etsModel"><option value="ZZZ">ZZZ — {{ t('etsAutomatic') }}</option><option v-for="model in etsModelChoices.filter(value => value !== 'ZZZ')" :key="model" :value="model">{{ model }}</option></select></div>
            <div class="form-field"><label for="fc-ets-damped">{{ t('etsDamped') }}</label><select id="fc-ets-damped" v-model="etsDamped"><option value="auto">{{ t('automatic') }}</option><option value="yes">{{ t('yes') }}</option><option value="no">{{ t('no') }}</option></select></div>
            <div class="form-grid two-columns">
              <div class="form-field"><label for="fc-ets-ic">{{ t('etsInformationCriterion') }}</label><select id="fc-ets-ic" v-model="etsIc"><option value="aicc">AICc</option><option value="aic">AIC</option><option value="bic">BIC</option></select></div>
              <div class="form-field"><label for="fc-ets-optcrit">{{ t('etsEstimationCriterion') }}</label><select id="fc-ets-optcrit" v-model="etsOptCrit"><option value="lik">{{ t('etsLikelihood') }}</option><option value="mse">{{ t('etsOneStepMse') }}</option></select></div>
              <div class="form-field"><label for="fc-ets-nmse">{{ t('etsNmse') }}</label><input id="fc-ets-nmse" v-model.number="etsNmse" type="number" min="1" max="30" step="1"></div>
              <div class="form-field"><label for="fc-ets-lambda">{{ t('etsBoxCoxLambda') }}</label><input id="fc-ets-lambda" v-model="etsLambda" type="number" step="any" :placeholder="t('etsNoTransform')"></div>
              <div class="form-field"><label for="fc-ets-alpha">alpha ({{ t('etsOptionalFixed') }})</label><input id="fc-ets-alpha" v-model="etsAlpha" type="number" min="0" max="1" step="any"></div>
              <div class="form-field"><label for="fc-ets-beta">beta ({{ t('etsOptionalFixed') }})</label><input id="fc-ets-beta" v-model="etsBeta" type="number" min="0" max="1" step="any"></div>
              <div class="form-field"><label for="fc-ets-gamma">gamma ({{ t('etsOptionalFixed') }})</label><input id="fc-ets-gamma" v-model="etsGamma" type="number" min="0" max="1" step="any"></div>
              <div class="form-field"><label for="fc-ets-phi">phi ({{ t('etsOptionalFixed') }})</label><input id="fc-ets-phi" v-model="etsPhi" type="number" min="0" max="1" step="any"></div>
              <div class="form-field"><label for="fc-ets-npaths">{{ t('etsSimulationPaths') }}</label><input id="fc-ets-npaths" v-model="etsNpaths" type="number" min="1" step="1"></div>
              <div class="form-field"><label for="fc-ets-seed">{{ t('etsRandomSeed') }}</label><input id="fc-ets-seed" v-model="etsSeed" type="number" step="1" min="-2147483647" max="2147483647"></div>
            </div>
            <label class="checkbox-field"><input v-model="etsAdditiveOnly" type="checkbox"> {{ t('etsAdditiveOnly') }}</label>
            <label class="checkbox-field"><input v-model="etsAllowMultiplicativeTrend" type="checkbox"> {{ t('etsAllowMultiplicativeTrend') }}</label>
            <label class="checkbox-field"><input v-model="etsRestrict" type="checkbox"> {{ t('etsRestrictModels') }}</label>
            <label class="checkbox-field"><input v-model="etsForecastBiasAdj" type="checkbox"> {{ t('etsForecastBiasAdj') }}</label>
          </template>
          <template v-if="forecastCompareModels.includes('tslm')">
            <label class="checkbox-field"><input v-model="forecastCompareTslmTrend" type="checkbox"> {{ t('forecastCompareTslmTrend') }}</label>
            <label class="checkbox-field"><input v-model="forecastCompareTslmSeason" type="checkbox"> {{ t('forecastCompareTslmSeason') }}</label>
            <p class="form-hint">{{ t('forecastCompareTslmHint') }}</p>
          </template>
          <template v-if="forecastCompareModels.includes('rwf')"><label class="checkbox-field"><input v-model="forecastCompareDrift" type="checkbox"> {{ t('arimaIncludeDrift') }}</label></template>
          <template v-if="forecastCompareModels.includes('ses')">
            <div class="form-field"><label for="fc-ses-initial">{{ t('forecastCompareInitial') }} (SES)</label><select id="fc-ses-initial" v-model="forecastCompareSesInitial"><option value="optimal">optimal</option><option value="simple">simple</option></select></div>
            <div class="form-field"><label for="fc-ses-alpha">{{ t('forecastCompareAlpha') }}</label><input id="fc-ses-alpha" v-model="forecastCompareSesAlpha" type="number" min="0" max="1" step="0.01" placeholder="blank = estimate"></div>
          </template>
          <template v-if="forecastCompareModels.includes('holt')">
            <div class="form-field"><label for="fc-holt-initial">{{ t('forecastCompareInitial') }} (Holt)</label><select id="fc-holt-initial" v-model="forecastCompareHoltInitial"><option value="optimal">optimal</option><option value="simple">simple</option></select></div>
            <label class="checkbox-field"><input v-model="forecastCompareHoltDamped" type="checkbox"> {{ t('etsDamped') }}</label>
            <label class="checkbox-field"><input v-model="forecastCompareHoltExponential" type="checkbox"> {{ t('forecastCompareExponential') }}</label>
          </template>
          <template v-if="forecastCompareModels.includes('hw')">
            <div class="form-field"><label for="fc-hw-initial">{{ t('forecastCompareInitial') }} (Holt-Winters)</label><select id="fc-hw-initial" v-model="forecastCompareHwInitial"><option value="optimal">optimal</option><option value="simple">simple</option></select></div>
            <div class="form-field"><label for="fc-hw-seasonal">{{ t('forecastCompareSeasonal') }}</label><select id="fc-hw-seasonal" v-model="forecastCompareHwSeasonal"><option value="additive">additive</option><option value="multiplicative">multiplicative</option></select></div>
            <label class="checkbox-field"><input v-model="forecastCompareHwDamped" type="checkbox"> {{ t('etsDamped') }}</label>
          </template>
          <p class="form-hint">{{ t('forecastCompareHint') }}</p>
          <button type="button" class="secondary-button" @click="loadForecastComparisonExample">{{ t('forecastCompareLoadExample') }}</button>
          <button type="button" class="secondary-button" @click="loadArimaComparisonExample">{{ t('forecastCompareArimaExample') }}</button>
          <button type="button" class="secondary-button" @click="loadArimaXregComparisonExample">{{ t('forecastCompareArimaXregExample') }}</button>
          <button type="button" class="secondary-button" @click="loadEtsComparisonExample">{{ t('forecastCompareEtsExample') }}</button>
          <button type="button" class="secondary-button" @click="loadTslmExample">{{ t('forecastCompareTslmExample') }}</button>
          <button type="button" class="secondary-button" @click="loadCrostonExample">{{ t('forecastCompareIntermittentExample') }}</button>
        </template>
        <template v-else-if="section==='ets'">
          <div class="form-field"><label for="ets-value-variable">{{ t('etsSeriesVariable') }}</label><AnalysisVariablePicker id="ets-value-variable" v-model="etsValueVariable" :variables="numericColumnVariables.filter(v => v.role !== 'id')" :dataset="dataset" :locale="locale" /></div>
          <div class="form-field"><label for="ets-order-variable">{{ t('arimaOrder') }}</label><select id="ets-order-variable" v-model="etsOrderVariable"><option value="">{{ t('arimaWorksheetOrder') }}</option><option v-for="v in dataset.variables.filter(v => v.id !== etsValueVariable && v.role !== 'id')" :key="v.id" :value="v.id">{{ v.name }}</option></select></div>
          <div class="form-field"><label for="ets-frequency">{{ t('etsFrequency') }}</label><input id="ets-frequency" v-model.number="etsFrequency" type="number" min="1" step="1"></div>
          <div class="form-field"><label for="ets-horizon">{{ t('etsForecastHorizon') }}</label><input id="ets-horizon" v-model.number="etsHorizon" type="number" min="1" step="1"></div>
          <div class="form-field"><label for="ets-level">{{ t('arimaForecastLevel') }}</label><select id="ets-level" v-model.number="etsLevel"><option :value="80">80%</option><option :value="90">90%</option><option :value="95">95%</option><option :value="99">99%</option></select></div>
          <div class="form-field"><label for="ets-model">{{ t('etsModel') }}</label><select id="ets-model" v-model="etsModel"><option value="ZZZ">ZZZ — {{ t('etsAutomatic') }}</option><option v-for="model in etsModelChoices.filter((value) => value !== 'ZZZ')" :key="model" :value="model">{{ model }}</option></select></div>
          <div class="form-field"><label for="ets-damped">{{ t('etsDamped') }}</label><select id="ets-damped" v-model="etsDamped"><option value="auto">{{ t('automatic') }}</option><option value="yes">{{ t('yes') }}</option><option value="no">{{ t('no') }}</option></select></div>
          <div class="form-field"><label for="ets-ic">{{ t('etsInformationCriterion') }}</label><select id="ets-ic" v-model="etsIc"><option value="aicc">AICc</option><option value="aic">AIC</option><option value="bic">BIC</option></select></div>
          <div class="form-field"><label for="ets-opt-crit">{{ t('etsEstimationCriterion') }}</label><select id="ets-opt-crit" v-model="etsOptCrit"><option value="lik">{{ t('etsLikelihood') }}</option><option value="mse">{{ t('etsOneStepMse') }}</option></select></div>
          <div class="form-field"><label for="ets-nmse">{{ t('etsNmse') }}</label><input id="ets-nmse" v-model.number="etsNmse" type="number" min="1" max="30" step="1"></div>
          <div class="form-field"><label for="ets-lambda">{{ t('etsBoxCoxLambda') }}</label><input id="ets-lambda" v-model="etsLambda" type="number" step="any" :placeholder="t('etsNoTransform')"></div>
          <div class="form-grid two-columns">
            <div class="form-field"><label for="ets-alpha">alpha ({{ t('etsOptionalFixed') }})</label><input id="ets-alpha" v-model="etsAlpha" type="number" min="0" max="1" step="any"></div>
            <div class="form-field"><label for="ets-beta">beta ({{ t('etsOptionalFixed') }})</label><input id="ets-beta" v-model="etsBeta" type="number" min="0" max="1" step="any"></div>
            <div class="form-field"><label for="ets-gamma">gamma ({{ t('etsOptionalFixed') }})</label><input id="ets-gamma" v-model="etsGamma" type="number" min="0" max="1" step="any"></div>
            <div class="form-field"><label for="ets-phi">phi ({{ t('etsOptionalFixed') }})</label><input id="ets-phi" v-model="etsPhi" type="number" min="0" max="1" step="any"></div>
          </div>
          <label class="checkbox-field"><input v-model="etsAdditiveOnly" type="checkbox"> {{ t('etsAdditiveOnly') }}</label>
          <label class="checkbox-field"><input v-model="etsAllowMultiplicativeTrend" type="checkbox"> {{ t('etsAllowMultiplicativeTrend') }}</label>
          <label class="checkbox-field"><input v-model="etsRestrict" type="checkbox"> {{ t('etsRestrictModels') }}</label>
          <div class="form-field"><label for="ets-npaths">{{ t('etsSimulationPaths') }}</label><input id="ets-npaths" v-model="etsNpaths" type="number" min="1" step="1" :placeholder="t('etsEngineDefault')"></div>
          <div class="form-field"><label for="ets-seed">{{ t('etsRandomSeed') }}</label><input id="ets-seed" v-model="etsSeed" type="number" step="1" min="-2147483647" max="2147483647" :placeholder="t('etsOptional')"></div>
          <label class="checkbox-field"><input v-model="etsForecastBiasAdj" type="checkbox"> {{ t('etsForecastBiasAdj') }}</label>
          <p class="form-hint">{{ t('etsHint') }}</p>
          <button type="button" class="secondary-button" @click="loadEtsExample">{{ t('etsLoadExample') }}</button>
        </template>
        <template v-else-if="section==='arima'">
          <div class="form-field"><label for="arima-mode">{{ t('arimaMode') }}</label><select id="arima-mode" v-model="arimaMode"><option value="manual">{{ t('arimaManual') }}</option><option value="auto">{{ t('arimaAutomatic') }}</option></select></div>
          <div class="form-field"><label for="arima-value-variable">{{ t('arimaSeriesVariable') }}</label><select id="arima-value-variable" v-model="arimaValueVariable"><option value="" disabled>{{ t('variable') }}</option><option v-for="v in numericColumnVariables.filter(v => v.role !== 'id')" :key="v.id" :value="v.id">{{ v.name }}</option></select></div>
          <div class="form-field"><label for="arima-order-variable">{{ t('arimaOrder') }}</label><select id="arima-order-variable" v-model="arimaOrderVariable"><option value="">{{ t('arimaWorksheetOrder') }}</option><option v-for="v in dataset.variables.filter(v => v.id !== arimaValueVariable && v.role !== 'id')" :key="v.id" :value="v.id">{{ v.name }}</option></select></div>
          <div class="form-field"><label for="arima-frequency">{{ t('arimaFrequency') }}</label><input id="arima-frequency" v-model.number="arimaFrequency" type="number" min="1" step="1"></div>
          <div class="form-field"><label for="arima-horizon">{{ t('arimaForecastHorizon') }}</label><input id="arima-horizon" v-model.number="arimaHorizon" type="number" min="1" step="1"></div>
          <div class="form-field"><label for="arima-level">{{ t('arimaForecastLevel') }}</label><select id="arima-level" v-model.number="arimaLevel"><option :value="80">80%</option><option :value="90">90%</option><option :value="95">95%</option><option :value="99">99%</option></select></div>
          <template v-if="arimaMode==='manual'">
          <div class="form-grid three-columns">
            <div class="form-field"><label for="arima-p">p</label><input id="arima-p" v-model.number="arimaP" type="number" min="0" step="1"></div>
            <div class="form-field"><label for="arima-d">d</label><input id="arima-d" v-model.number="arimaD" type="number" min="0" step="1"></div>
            <div class="form-field"><label for="arima-q">q</label><input id="arima-q" v-model.number="arimaQ" type="number" min="0" step="1"></div>
          </div>
          <div class="form-grid three-columns">
            <div class="form-field"><label for="arima-seasonal-p">P</label><input id="arima-seasonal-p" v-model.number="arimaSeasonalP" type="number" min="0" step="1"></div>
            <div class="form-field"><label for="arima-seasonal-d">D</label><input id="arima-seasonal-d" v-model.number="arimaSeasonalD" type="number" min="0" step="1"></div>
            <div class="form-field"><label for="arima-seasonal-q">Q</label><input id="arima-seasonal-q" v-model.number="arimaSeasonalQ" type="number" min="0" step="1"></div>
          </div>
          <div class="form-field"><label for="arima-method">{{ t('arimaMethod') }}</label><select id="arima-method" v-model="arimaMethod"><option value="CSS-ML">CSS-ML</option><option value="ML">ML</option><option value="CSS">CSS</option></select></div>
          </template>
          <template v-else>
            <div class="form-field"><label for="arima-ic">{{ t('arimaInformationCriterion') }}</label><select id="arima-ic" v-model="arimaIc"><option value="aicc">AICc</option><option value="aic">AIC</option><option value="bic">BIC</option></select></div>
            <label class="checkbox-field"><input v-model="arimaStepwise" type="checkbox"> {{ t('arimaStepwise') }}</label>
            <div v-if="arimaStepwise" class="form-field"><label for="arima-nmodels">{{ t('arimaSearchLimit') }}</label><input id="arima-nmodels" v-model.number="arimaNmodels" type="number" min="1" step="1"></div>
            <div class="form-grid three-columns">
              <div class="form-field"><label for="arima-max-p">max p</label><input id="arima-max-p" v-model.number="arimaMaxP" type="number" min="0" step="1"></div>
              <div class="form-field"><label for="arima-max-q">max q</label><input id="arima-max-q" v-model.number="arimaMaxQ" type="number" min="0" step="1"></div>
              <div class="form-field"><label for="arima-max-order">{{ t('arimaMaxOrder') }}</label><input id="arima-max-order" v-model.number="arimaMaxOrder" type="number" min="0" step="1"></div>
            </div>
            <div class="form-grid three-columns">
              <div class="form-field"><label for="arima-max-seasonal-p">max P</label><input id="arima-max-seasonal-p" v-model.number="arimaMaxSeasonalP" type="number" min="0" step="1"></div>
              <div class="form-field"><label for="arima-max-seasonal-q">max Q</label><input id="arima-max-seasonal-q" v-model.number="arimaMaxSeasonalQ" type="number" min="0" step="1"></div>
              <div class="form-field"><label for="arima-max-d">{{ t('arimaMaxDifferencing') }}</label><input id="arima-max-d" v-model.number="arimaMaxD" type="number" min="0" step="1"></div>
            </div>
            <div class="form-field"><label for="arima-max-seasonal-d">{{ t('arimaMaxSeasonalDifferencing') }}</label><input id="arima-max-seasonal-d" v-model.number="arimaMaxSeasonalD" type="number" min="0" step="1"></div>
            <div class="form-field"><label for="arima-unit-root-test">{{ t('arimaUnitRootTest') }}</label><select id="arima-unit-root-test" v-model="arimaTest"><option value="kpss">KPSS</option><option value="adf">ADF</option><option value="pp">Phillips-Perron</option></select></div>
            <div class="form-field"><label for="arima-seasonal-test">{{ t('arimaSeasonalTest') }}</label><select id="arima-seasonal-test" v-model="arimaSeasonalTest"><option value="seas">Seasonal strength</option><option value="ocsb">OCSB</option></select></div>
            <label class="checkbox-field"><input v-model="arimaStationary" type="checkbox"> {{ t('arimaStationary') }}</label>
            <label class="checkbox-field"><input v-model="arimaAllowMean" type="checkbox"> {{ t('arimaAllowMean') }}</label>
            <label class="checkbox-field"><input v-model="arimaAllowDrift" type="checkbox"> {{ t('arimaAllowDrift') }}</label>
            <p class="form-hint">{{ t('arimaAutoHint') }}</p>
          </template>
          <div class="form-field"><label for="arima-lambda">{{ t('arimaBoxCox') }}</label><select id="arima-lambda" v-model="arimaLambda"><option value="none">{{ t('none') }}</option><option value="auto">{{ t('automatic') }}</option></select></div>
          <template v-if="arimaMode==='manual'">
            <label class="checkbox-field"><input v-model="arimaIncludeMean" type="checkbox"> {{ t('arimaIncludeMean') }}</label>
            <label class="checkbox-field"><input v-model="arimaIncludeDrift" type="checkbox"> {{ t('arimaIncludeDrift') }}</label>
          </template>
          <label class="checkbox-field"><input v-model="arimaBiasAdj" type="checkbox"> {{ t('arimaBiasAdj') }}</label>
          <p class="form-hint">{{ t('arimaHint') }}</p>
          <button type="button" class="secondary-button" @click="loadArimaExample">{{ t('arimaLoadExample') }}</button>
        </template>
        <template v-else-if="section==='meta-cumulative'">
          <div class="form-field"><label for="meta-cumulative-effect-variable">{{ t('metaEffectVariable') }}</label><select id="meta-cumulative-effect-variable" v-model="metaEffectVariable"><option value="" disabled>{{ t('variable') }}</option><option v-for="v in numericColumnVariables.filter(v => v.role !== 'id')" :key="v.id" :value="v.id">{{ v.name }}</option></select></div>
          <div class="form-field"><label for="meta-cumulative-se-variable">{{ t('metaSeVariable') }}</label><select id="meta-cumulative-se-variable" v-model="metaSeVariable"><option value="" disabled>{{ t('variable') }}</option><option v-for="v in numericColumnVariables.filter(v => v.id !== metaEffectVariable && v.role !== 'id')" :key="v.id" :value="v.id">{{ v.name }}</option></select></div>
          <div class="form-field"><label for="meta-cumulative-study-variable">{{ t('networkStudyLabel') }}</label><select id="meta-cumulative-study-variable" v-model="metaStudyVariable"><option value="">{{ t('automatic') }}</option><option v-for="v in dataset.variables.filter(v => v.id !== metaEffectVariable && v.id !== metaSeVariable && v.role !== 'id')" :key="v.id" :value="v.id">{{ v.name }}</option></select></div>
          <div class="form-field"><label for="meta-cumulative-order-variable">{{ t('metaCumulativeOrder') }}</label><select id="meta-cumulative-order-variable" v-model="metaCumulativeOrderVariable"><option value="">{{ t('metaCumulativeWorksheetOrder') }}</option><option v-for="v in dataset.variables.filter(v => v.id !== metaEffectVariable && v.id !== metaSeVariable && v.role !== 'id')" :key="v.id" :value="v.id">{{ v.name }}</option></select></div>
          <div class="form-field"><label for="meta-cumulative-pooled">{{ t('metaCumulativePooled') }}</label><select id="meta-cumulative-pooled" v-model="metaCumulativePooled"><option value="common">{{ t('metaCommon') }}</option><option value="random">{{ t('metaRandom') }}</option></select></div>
          <div class="form-field"><label for="meta-cumulative-tau-method">{{ t('tauMethod') }}</label><select id="meta-cumulative-tau-method" v-model="metaTauMethod"><option v-for="value in ['REML','DL','PM','ML','SJ','HE','EB','HS']" :key="value" :value="value">{{ value }}</option></select></div>
          <div class="form-field"><label for="meta-cumulative-ci-method">{{ t('randomCiMethod') }}</label><select id="meta-cumulative-ci-method" v-model="metaRandomCiMethod"><option value="classic">{{ t('metaClassic') }}</option><option value="HK">{{ t('metaHartungKnapp') }}</option></select></div>
          <label class="checkbox-field"><input v-model="metaCumulativeExponentiate" type="checkbox"> {{ t('metaRegExponentiate') }}</label>
          <p class="form-hint">{{ t('metaCumulativeHint') }}</p>
          <button type="button" class="secondary-button" @click="loadMetaCumulativeExample">{{ t('metaCumulativeLoadExample') }}</button>
        </template>
        <template v-else-if="section==='meta-influence'">
          <div class="form-field"><label for="meta-influence-effect-variable">{{ t('metaEffectVariable') }}</label><select id="meta-influence-effect-variable" v-model="metaEffectVariable"><option value="" disabled>{{ t('variable') }}</option><option v-for="v in numericColumnVariables.filter(v => v.role !== 'id')" :key="v.id" :value="v.id">{{ v.name }}</option></select></div>
          <div class="form-field"><label for="meta-influence-se-variable">{{ t('metaSeVariable') }}</label><select id="meta-influence-se-variable" v-model="metaSeVariable"><option value="" disabled>{{ t('variable') }}</option><option v-for="v in numericColumnVariables.filter(v => v.id !== metaEffectVariable && v.role !== 'id')" :key="v.id" :value="v.id">{{ v.name }}</option></select></div>
          <div class="form-field"><label for="meta-influence-study-variable">{{ t('networkStudyLabel') }}</label><select id="meta-influence-study-variable" v-model="metaStudyVariable"><option value="">{{ t('automatic') }}</option><option v-for="v in dataset.variables.filter(v => v.id !== metaEffectVariable && v.id !== metaSeVariable && v.role !== 'id')" :key="v.id" :value="v.id">{{ v.name }}</option></select></div>
          <div class="form-field"><label for="meta-influence-pooled">{{ t('metaInfluencePooled') }}</label><select id="meta-influence-pooled" v-model="metaInfluencePooled"><option value="common">{{ t('metaCommon') }}</option><option value="random">{{ t('metaRandom') }}</option></select></div>
          <div class="form-field"><label for="meta-influence-tau-method">{{ t('tauMethod') }}</label><select id="meta-influence-tau-method" v-model="metaTauMethod"><option v-for="value in ['REML','DL','PM','ML','SJ','HE','EB','HS']" :key="value" :value="value">{{ value }}</option></select></div>
          <div class="form-field"><label for="meta-influence-ci-method">{{ t('randomCiMethod') }}</label><select id="meta-influence-ci-method" v-model="metaRandomCiMethod"><option value="classic">{{ t('metaClassic') }}</option><option value="HK">{{ t('metaHartungKnapp') }}</option></select></div>
          <label class="checkbox-field"><input v-model="metaInfluenceExponentiate" type="checkbox"> {{ t('metaRegExponentiate') }}</label>
          <p class="form-hint">{{ t('metaInfluenceHint') }}</p>
          <button type="button" class="secondary-button" @click="loadMetaInfluenceExample">{{ t('metaInfluenceLoadExample') }}</button>
        </template>
        <template v-else-if="section==='publication-bias'">
          <div class="form-field"><label for="meta-bias-effect-variable">{{ t('metaEffectVariable') }}</label><select id="meta-bias-effect-variable" v-model="metaEffectVariable"><option value="" disabled>{{ t('variable') }}</option><option v-for="v in numericColumnVariables.filter(v => v.role !== 'id')" :key="v.id" :value="v.id">{{ v.name }}</option></select></div>
          <div class="form-field"><label for="meta-bias-se-variable">{{ t('metaSeVariable') }}</label><select id="meta-bias-se-variable" v-model="metaSeVariable"><option value="" disabled>{{ t('variable') }}</option><option v-for="v in numericColumnVariables.filter(v => v.id !== metaEffectVariable && v.role !== 'id')" :key="v.id" :value="v.id">{{ v.name }}</option></select></div>
          <div class="form-field"><label for="meta-bias-method">{{ t('metaBiasMethod') }}</label><select id="meta-bias-method" v-model="metaBiasMethod"><option value="Egger">Egger</option><option value="Begg">Begg</option><option value="Thompson">Thompson</option></select></div>
          <label class="checkbox-field"><input v-model="metaBiasTrimfill" type="checkbox"> {{ t('metaBiasRunTrimfill') }}</label>
          <div v-if="metaBiasTrimfill" class="form-field"><label for="meta-bias-side">{{ t('metaTrimfillSide') }}</label><select id="meta-bias-side" v-model="metaBiasSide"><option value="auto">{{ t('automatic') }}</option><option value="left">{{ t('metaTrimfillLeft') }}</option><option value="right">{{ t('metaTrimfillRight') }}</option></select></div>
          <div v-if="metaBiasTrimfill" class="form-field"><label for="meta-bias-maxiter">{{ t('metaBiasMaxiter') }}</label><input id="meta-bias-maxiter" v-model.number="metaBiasMaxiter" type="number" min="1" step="1"></div>
          <label class="checkbox-field"><input v-model="metaBiasExponentiate" type="checkbox"> {{ t('metaRegExponentiate') }}</label>
          <p class="form-hint">{{ t('metaBiasHint') }}</p>
          <button type="button" class="secondary-button" @click="loadPublicationBiasExample">{{ t('metaBiasLoadExample') }}</button>
        </template>
        <template v-else-if="section==='meta-subgroup'">
          <div class="form-field"><label for="meta-subgroup-effect-variable">{{ t('metaEffectVariable') }}</label><select id="meta-subgroup-effect-variable" v-model="metaEffectVariable"><option value="" disabled>{{ t('variable') }}</option><option v-for="v in numericColumnVariables.filter(v => v.role !== 'id')" :key="v.id" :value="v.id">{{ v.name }}</option></select></div>
          <div class="form-field"><label for="meta-subgroup-se-variable">{{ t('metaSeVariable') }}</label><select id="meta-subgroup-se-variable" v-model="metaSeVariable"><option value="" disabled>{{ t('variable') }}</option><option v-for="v in numericColumnVariables.filter(v => v.id !== metaEffectVariable && v.role !== 'id')" :key="v.id" :value="v.id">{{ v.name }}</option></select></div>
          <div class="form-field"><label for="meta-subgroup-variable">{{ t('metaSubgroupVariable') }}</label><select id="meta-subgroup-variable" v-model="metaSubgroupVariable"><option value="" disabled>{{ t('variable') }}</option><option v-for="v in dataset.variables.filter(v => v.id !== metaEffectVariable && v.id !== metaSeVariable && v.role !== 'id' && ['nominal','ordinal'].includes(v.role))" :key="v.id" :value="v.id">{{ v.name }}</option></select></div>
          <div class="form-field"><label for="meta-subgroup-tau-method">{{ t('tauMethod') }}</label><select id="meta-subgroup-tau-method" v-model="metaTauMethod"><option v-for="value in ['REML','DL','PM','ML','SJ','HE','EB','HS']" :key="value" :value="value">{{ value }}</option></select></div>
          <div class="form-field"><label for="meta-subgroup-ci-method">{{ t('randomCiMethod') }}</label><select id="meta-subgroup-ci-method" v-model="metaRandomCiMethod"><option value="classic">{{ t('metaClassic') }}</option><option value="HK">{{ t('metaHartungKnapp') }}</option></select></div>
          <label class="checkbox-field"><input v-model="metaSubgroupTauCommon" type="checkbox"> {{ t('metaSubgroupTauCommon') }}</label>
          <label class="checkbox-field"><input v-model="metaSubgroupExponentiate" type="checkbox"> {{ t('metaRegExponentiate') }}</label>
          <p class="form-hint">{{ t('metaSubgroupHint') }}</p>
          <button type="button" class="secondary-button" @click="loadMetaSubgroupExample">{{ t('metaSubgroupLoadExample') }}</button>
        </template>
        <template v-else-if="section==='meta-regression'">
          <div class="form-field"><label for="meta-reg-effect-variable">{{ t('metaEffectVariable') }}</label><select id="meta-reg-effect-variable" v-model="metaEffectVariable"><option value="" disabled>{{ t('variable') }}</option><option v-for="v in numericColumnVariables.filter(v => v.role !== 'id')" :key="v.id" :value="v.id">{{ v.name }}</option></select></div>
          <div class="form-field"><label for="meta-reg-se-variable">{{ t('metaSeVariable') }}</label><select id="meta-reg-se-variable" v-model="metaSeVariable"><option value="" disabled>{{ t('variable') }}</option><option v-for="v in numericColumnVariables.filter(v => v.id !== metaEffectVariable && v.role !== 'id')" :key="v.id" :value="v.id">{{ v.name }}</option></select></div>
          <div class="form-field"><label for="meta-reg-moderator-variable">{{ t('metaRegressionModerator') }}</label><select id="meta-reg-moderator-variable" v-model="metaModeratorVariable"><option value="" disabled>{{ t('variable') }}</option><option v-for="v in numericColumnVariables.filter(v => v.id !== metaEffectVariable && v.id !== metaSeVariable && v.role !== 'id')" :key="v.id" :value="v.id">{{ v.name }}</option></select></div>
          <div class="form-field"><label for="meta-reg-tau-method">{{ t('tauMethod') }}</label><select id="meta-reg-tau-method" v-model="metaTauMethod"><option v-for="value in ['REML','DL','PM','ML','SJ','HE','EB','HS']" :key="value" :value="value">{{ value }}</option></select></div>
          <div class="form-field"><label for="meta-reg-ci-method">{{ t('randomCiMethod') }}</label><select id="meta-reg-ci-method" v-model="metaRandomCiMethod"><option value="classic">{{ t('metaClassic') }}</option><option value="HK">{{ t('metaHartungKnapp') }}</option></select></div>
          <label class="checkbox-field"><input v-model="metaRegExponentiate" type="checkbox"> {{ t('metaRegExponentiate') }}</label>
          <p class="form-hint">{{ t('metaRegressionHint') }}</p>
          <button type="button" class="secondary-button" @click="loadMetaRegressionExample">{{ t('metaRegressionLoadExample') }}</button>
        </template>
        <template v-else-if="section==='network-meta'">
          <div class="form-field"><label for="network-effect-variable">{{ t('metaEffectVariable') }}</label><select id="network-effect-variable" v-model="metaEffectVariable"><option value="" disabled>{{ t('variable') }}</option><option v-for="v in numericColumnVariables.filter(v => v.role !== 'id')" :key="v.id" :value="v.id">{{ v.name }}</option></select></div>
          <div class="form-field"><label for="network-se-variable">{{ t('metaSeVariable') }}</label><select id="network-se-variable" v-model="metaSeVariable"><option value="" disabled>{{ t('variable') }}</option><option v-for="v in numericColumnVariables.filter(v => v.id !== metaEffectVariable && v.role !== 'id')" :key="v.id" :value="v.id">{{ v.name }}</option></select></div>
          <div class="form-field"><label for="network-treatment1">{{ t('networkTreatment1Variable') }}</label><select id="network-treatment1" v-model="networkTreatment1Variable"><option v-for="v in dataset.variables.filter(v => v.id !== networkTreatment2Variable && v.id !== metaEffectVariable && v.id !== metaSeVariable && v.id !== metaStudyVariable && v.role !== 'id')" :key="v.id" :value="v.id">{{ v.name }}</option></select></div>
          <div class="form-field"><label for="network-treatment2">{{ t('networkTreatment2Variable') }}</label><select id="network-treatment2" v-model="networkTreatment2Variable"><option v-for="v in dataset.variables.filter(v => v.id !== networkTreatment1Variable && v.id !== metaEffectVariable && v.id !== metaSeVariable && v.id !== metaStudyVariable && v.role !== 'id')" :key="v.id" :value="v.id">{{ v.name }}</option></select></div>
          <div class="form-field"><label for="network-study-variable">{{ t('networkStudyLabel') }}</label><select id="network-study-variable" v-model="metaStudyVariable"><option value="">{{ t('automatic') }}</option><option v-for="v in dataset.variables.filter(v => v.id !== metaEffectVariable && v.id !== metaSeVariable && v.id !== networkTreatment1Variable && v.id !== networkTreatment2Variable && v.role !== 'id')" :key="v.id" :value="v.id">{{ v.name }}</option></select></div>
          <div class="form-field"><label for="network-reference">{{ t('networkReferenceGroup') }}</label><select id="network-reference" v-model="networkReferenceGroup"><option v-for="treatment in networkTreatments" :key="treatment" :value="treatment">{{ treatment }}</option></select></div>
          <div class="form-field"><label for="network-confidence">{{ t('networkConfidence') }}</label><input id="network-confidence" v-model.number="networkConfidence" type="number" min="0.5" max="0.999" step="0.01"></div>
          <div class="form-field"><label for="network-ranking-direction">{{ t('networkRankingDirection') }}</label><select id="network-ranking-direction" v-model="networkSmallValues"><option value="desirable">{{ t('networkLowerDesirable') }}</option><option value="undesirable">{{ t('networkHigherDesirable') }}</option></select></div>
          <label class="checkbox-field"><input v-model="networkExponentiate" type="checkbox"> {{ t('networkExponentiate') }}</label>
          <p class="form-hint">{{ t('networkMissingHint') }}</p>
          <button type="button" class="secondary-button" @click="loadNetworkMetaExample">{{ t('networkLoadExample') }}</button>
        </template>
        <template v-else-if="section==='meta'">
          <div class="form-field"><label for="meta-input-mode">{{ t('metaInputMode') }}</label><select id="meta-input-mode" v-model="metaInputMode"><option value="continuous">{{ t('metaInputContinuous') }}</option><option value="binary">{{ t('metaInputBinary') }}</option></select></div>
          <template v-if="metaInputMode==='continuous'">
          <div class="form-field"><label for="meta-effect-variable">{{ t('metaEffectVariable') }}</label><select id="meta-effect-variable" v-model="metaEffectVariable"><option value="" disabled>{{ t('variable') }}</option><option v-for="v in numericColumnVariables.filter(v => v.role !== 'id')" :key="v.id" :value="v.id">{{ v.name }}</option></select></div>
          <div class="form-field"><label for="meta-se-variable">{{ t('metaSeVariable') }}</label><select id="meta-se-variable" v-model="metaSeVariable"><option value="" disabled>{{ t('variable') }}</option><option v-for="v in numericColumnVariables.filter(v => v.id !== metaEffectVariable && v.role !== 'id')" :key="v.id" :value="v.id">{{ v.name }}</option></select></div>
          <div class="form-field"><label for="meta-study-variable">{{ t('metaStudyLabel') }}</label><select id="meta-study-variable" v-model="metaStudyVariable"><option value="">{{ t('automatic') }}</option><option v-for="v in dataset.variables.filter(v => v.id !== metaEffectVariable && v.id !== metaSeVariable && v.role !== 'id')" :key="v.id" :value="v.id">{{ v.name }}</option></select></div>
          <div class="form-field"><label for="meta-tau-method">{{ t('metaTauMethod') }}</label><select id="meta-tau-method" v-model="metaTauMethod"><option v-for="method in ['REML','DL','PM','ML','SJ','HE','EB','HS']" :key="method" :value="method">{{ method }}</option></select></div>
          <div class="form-field"><label for="meta-tau-ci">{{ t('metaTauCiMethod') }}</label><select id="meta-tau-ci" v-model="metaTauCiMethod"><option value="QP">Q-profile</option><option value="J">Jackson</option><option value="BJ">Biggerstaff–Jackson</option></select></div>
          <div class="form-field"><label for="meta-random-ci">{{ t('metaRandomCiMethod') }}</label><select id="meta-random-ci" v-model="metaRandomCiMethod"><option value="classic">Classic</option><option value="HK">Hartung–Knapp</option></select></div>
          <div class="form-field"><label for="meta-confidence">{{ t('metaConfidence') }}</label><input id="meta-confidence" v-model.number="metaConfidence" type="number" min="0.5" max="0.999" step="0.01"></div>
          <label class="checkbox-field"><input v-model="metaExponentiate" type="checkbox"> {{ t('metaExponentiate') }}</label>
          <label class="checkbox-field"><input v-model="metaPrediction" type="checkbox"> {{ t('metaPredictionInterval') }}</label>
          <p class="form-hint">{{ t('metaMissingHint') }}</p>
          <button type="button" class="secondary-button" @click="loadMetaExample">{{ t('metaLoadExample') }}</button>
          </template>
          <template v-else>
            <div class="form-field"><label for="meta-binary-method">{{ t('metaBinaryMethod') }}</label><select id="meta-binary-method" v-model="metaBinaryMethod"><option value="MH">{{ t('metaBinaryMethodMH') }}</option><option value="Peto">{{ t('metaBinaryMethodPeto') }}</option></select></div>
            <div class="form-field" v-if="metaBinaryMethod==='MH'"><label for="meta-binary-measure">{{ t('metaBinaryMeasure') }}</label><select id="meta-binary-measure" v-model="metaBinaryMeasure"><option v-for="measure in ['OR','RR','RD','IRR','IRD']" :key="measure" :value="measure">{{ measure }}</option></select></div>
            <label v-if="metaBinaryMethod==='MH' && !['IRR','IRD'].includes(metaBinaryMeasure)" class="checkbox-field"><input id="meta-binary-group-sizes" v-model="metaBinaryUseGroupSizes" type="checkbox"> {{ t('metaBinaryUseGroupSizes') }}</label>
            <template v-if="metaBinaryMethod==='MH' && ['IRR','IRD'].includes(metaBinaryMeasure)">
              <div class="form-field"><label for="meta-binary-x1">{{ t('metaBinaryX1') }}</label><select id="meta-binary-x1" v-model="metaBinaryX1Variable"><option value="" disabled>{{ t('variable') }}</option><option v-for="v in numericColumnVariables.filter(v => v.role !== 'id')" :key="v.id" :value="v.id">{{ v.name }}</option></select></div>
              <div class="form-field"><label for="meta-binary-t1">{{ t('metaBinaryT1') }}</label><select id="meta-binary-t1" v-model="metaBinaryT1Variable"><option value="" disabled>{{ t('variable') }}</option><option v-for="v in numericColumnVariables.filter(v => v.id !== metaBinaryX1Variable && v.role !== 'id')" :key="v.id" :value="v.id">{{ v.name }}</option></select></div>
              <div class="form-field"><label for="meta-binary-x2">{{ t('metaBinaryX2') }}</label><select id="meta-binary-x2" v-model="metaBinaryX2Variable"><option value="" disabled>{{ t('variable') }}</option><option v-for="v in numericColumnVariables.filter(v => ![metaBinaryX1Variable,metaBinaryT1Variable].includes(v.id) && v.role !== 'id')" :key="v.id" :value="v.id">{{ v.name }}</option></select></div>
              <div class="form-field"><label for="meta-binary-t2">{{ t('metaBinaryT2') }}</label><select id="meta-binary-t2" v-model="metaBinaryT2Variable"><option value="" disabled>{{ t('variable') }}</option><option v-for="v in numericColumnVariables.filter(v => ![metaBinaryX1Variable,metaBinaryT1Variable,metaBinaryX2Variable].includes(v.id) && v.role !== 'id')" :key="v.id" :value="v.id">{{ v.name }}</option></select></div>
            </template>
            <template v-else>
              <div class="form-field"><label for="meta-binary-ai">{{ t('metaBinaryAi') }}</label><select id="meta-binary-ai" v-model="metaBinaryAiVariable"><option value="" disabled>{{ t('variable') }}</option><option v-for="v in numericColumnVariables.filter(v => v.role !== 'id')" :key="v.id" :value="v.id">{{ v.name }}</option></select></div>
              <template v-if="!metaBinaryUseGroupSizes || metaBinaryMethod==='Peto'">
                <div class="form-field"><label for="meta-binary-bi">{{ t('metaBinaryBi') }}</label><select id="meta-binary-bi" v-model="metaBinaryBiVariable"><option value="" disabled>{{ t('variable') }}</option><option v-for="v in numericColumnVariables.filter(v => v.id !== metaBinaryAiVariable && v.role !== 'id')" :key="v.id" :value="v.id">{{ v.name }}</option></select></div>
              </template>
              <div class="form-field"><label for="meta-binary-ci">{{ t('metaBinaryCi') }}</label><select id="meta-binary-ci" v-model="metaBinaryCiVariable"><option value="" disabled>{{ t('variable') }}</option><option v-for="v in numericColumnVariables.filter(v => v.id !== metaBinaryAiVariable && v.id !== metaBinaryBiVariable && v.role !== 'id')" :key="v.id" :value="v.id">{{ v.name }}</option></select></div>
              <template v-if="!metaBinaryUseGroupSizes || metaBinaryMethod==='Peto'">
                <div class="form-field"><label for="meta-binary-di">{{ t('metaBinaryDi') }}</label><select id="meta-binary-di" v-model="metaBinaryDiVariable"><option value="" disabled>{{ t('variable') }}</option><option v-for="v in numericColumnVariables.filter(v => ![metaBinaryAiVariable,metaBinaryBiVariable,metaBinaryCiVariable].includes(v.id) && v.role !== 'id')" :key="v.id" :value="v.id">{{ v.name }}</option></select></div>
              </template>
              <template v-if="metaBinaryUseGroupSizes && metaBinaryMethod==='MH'">
                <div class="form-field"><label for="meta-binary-n1">{{ t('metaBinaryN1') }}</label><select id="meta-binary-n1" v-model="metaBinaryN1Variable"><option value="" disabled>{{ t('variable') }}</option><option v-for="v in numericColumnVariables.filter(v => ![metaBinaryAiVariable,metaBinaryCiVariable].includes(v.id) && v.role !== 'id')" :key="v.id" :value="v.id">{{ v.name }}</option></select></div>
                <div class="form-field"><label for="meta-binary-n2">{{ t('metaBinaryN2') }}</label><select id="meta-binary-n2" v-model="metaBinaryN2Variable"><option value="" disabled>{{ t('variable') }}</option><option v-for="v in numericColumnVariables.filter(v => ![metaBinaryAiVariable,metaBinaryCiVariable,metaBinaryN1Variable].includes(v.id) && v.role !== 'id')" :key="v.id" :value="v.id">{{ v.name }}</option></select></div>
              </template>
            </template>
            <div class="form-field"><label for="meta-study-variable-binary">{{ t('metaStudyLabel') }}</label><select id="meta-study-variable-binary" v-model="metaStudyVariable"><option value="">{{ t('automatic') }}</option><option v-for="v in dataset.variables.filter(v => v.role !== 'id')" :key="v.id" :value="v.id">{{ v.name }}</option></select></div>
            <div class="form-field"><label for="meta-binary-add">{{ t('metaBinaryAdd') }}</label><input id="meta-binary-add" v-model.number="metaBinaryAdd" type="number" min="0" step="0.1"></div>
            <div class="form-field"><label for="meta-binary-to">{{ t('metaBinaryTo') }}</label><select id="meta-binary-to" v-model="metaBinaryTo"><option value="only0">only0</option><option value="all">all</option><option value="if0all">if0all</option><option value="none">none</option></select></div>
            <label class="checkbox-field"><input id="meta-binary-drop00" v-model="metaBinaryDrop00" type="checkbox"> {{ t('metaBinaryDrop00') }}</label>
            <label class="checkbox-field" v-if="metaBinaryMethod==='MH'"><input id="meta-binary-correct" v-model="metaBinaryCorrect" type="checkbox"> {{ t('metaBinaryCorrect') }}</label>
            <div class="form-field"><label for="meta-binary-level">{{ t('metaBinaryLevel') }}</label><input id="meta-binary-level" v-model.number="metaBinaryLevel" type="number" min="0.5" max="0.999" step="0.01"></div>
            <label class="checkbox-field"><input id="meta-binary-flip" v-model="metaBinaryFlip" type="checkbox"> {{ t('metaBinaryFlip') }}</label>
            <div class="form-field"><label for="meta-binary-plim">{{ t('metaBinaryPlim') }}</label><input id="meta-binary-plim" v-model="metaBinaryPlim" type="text" placeholder="[0.5, 3.5]"></div>
            <div class="form-field"><label for="meta-binary-options">{{ t('metaBinaryAdvancedOptions') }}</label><textarea id="meta-binary-options" v-model="metaBinaryAdvancedOptionsJson" rows="2" spellcheck="false"></textarea></div>
            <p class="form-hint">{{ t('metaBinaryHint') }}</p>
            <button id="meta-binary-load-example" type="button" class="secondary-button" @click="loadBinaryMetaExample">{{ t('metaBinaryLoadExample') }}</button>
          </template>
        </template>
        <template v-else-if="section==='quality-control'">
          <div class="form-field"><label for="quality-value-variable">{{ t('qualityControlValue') }}</label><AnalysisVariablePicker id="quality-value-variable" v-model="qualityValueVariable" :variables="numericColumnVariables.filter(v => v.role !== 'id')" :dataset="dataset" :locale="locale" /></div>
          <div class="form-field"><label for="quality-chart-type">{{ t('qualityControlChartType') }}</label><select id="quality-chart-type" v-model="qualityChartType"><option value="shewhart">{{ t('qualityControlShewhart') }}</option><option value="cusum">{{ t('qualityControlCusum') }}</option><option value="ewma">{{ t('qualityControlEwma') }}</option></select></div>
          <template v-if="qualityChartType==='shewhart'">
            <div class="form-field"><label for="quality-subgroup">{{ t('qualityControlSubgroup') }}</label><select id="quality-subgroup" v-model="qualitySubgroupVariable"><option value="">{{ t('qualityControlIndividuals') }}</option><option v-for="v in dataset.variables.filter(v => v.id !== qualityValueVariable && (['text','factor'].includes(v.type) || ['nominal','ordinal'].includes(v.role)))" :key="v.id" :value="v.id">{{ v.label || v.name }}</option></select></div>
            <div class="form-field"><label for="quality-qcc-type">{{ t('qualityControlShewhartType') }}</label><select id="quality-qcc-type" v-model="qualityQccType"><option v-if="!qualitySubgroupVariable" value="xbar.one">xbar.one</option><option v-if="!qualitySubgroupVariable" value="g">g</option><option v-if="qualitySubgroupVariable" value="xbar">X-bar</option><option v-if="qualitySubgroupVariable" value="R">R</option><option v-if="qualitySubgroupVariable" value="S">S</option><option v-if="qualitySubgroupVariable" value="p">p</option><option v-if="qualitySubgroupVariable" value="np">np</option><option v-if="qualitySubgroupVariable" value="c">c</option><option v-if="qualitySubgroupVariable" value="u">u</option></select></div>
            <div v-if="qualitySubgroupVariable && ['p','np','u'].includes(qualityQccType)" class="form-field"><label for="quality-size-variable">{{ t('qualityControlSizeVariable') }}</label><select id="quality-size-variable" v-model="qualitySizeVariable"><option value="">{{ t('qualityControlUseRowCount') }}</option><option v-for="v in numericColumnVariables.filter(v => v.id !== qualityValueVariable && v.role !== 'id')" :key="v.id" :value="v.id">{{ v.label || v.name }}</option></select></div>
            <div class="form-field"><label for="quality-new-data">{{ t('qualityControlNewData') }}</label><select id="quality-new-data" v-model="qualityNewDataVariable"><option value="">{{ t('none') }}</option><option v-for="v in numericColumnVariables.filter(v => v.id !== qualityValueVariable && v.role !== 'id')" :key="v.id" :value="v.id">{{ v.label || v.name }}</option></select></div>
            <div v-if="qualityNewDataVariable && qualitySubgroupVariable && ['p','np','u'].includes(qualityQccType)" class="form-field"><label for="quality-new-size">{{ t('qualityControlNewSize') }}</label><select id="quality-new-size" v-model="qualityNewSizeVariable"><option value="">{{ t('qualityControlUseRowCount') }}</option><option v-for="v in numericColumnVariables.filter(v => v.id !== qualityValueVariable && v.id !== qualityNewDataVariable && v.role !== 'id')" :key="v.id" :value="v.id">{{ v.label || v.name }}</option></select></div>
          </template>
          <div class="form-field"><label for="quality-stddev">{{ t('qualityControlStdDevMethod') }}</label><select id="quality-stddev" v-model="qualityStdDev"><option value="">{{ t('automatic') }}</option><option value="MR">MR</option><option value="SD">SD</option><option v-if="qualityChartType==='shewhart' && qualitySubgroupVariable" value="UWAVE-R">UWAVE-R</option><option v-if="qualityChartType==='shewhart' && qualitySubgroupVariable" value="UWAVE-SD">UWAVE-SD</option><option v-if="qualityChartType==='shewhart' && qualitySubgroupVariable" value="MVLUE-R">MVLUE-R</option><option v-if="qualityChartType==='shewhart' && qualitySubgroupVariable" value="MVLUE-SD">MVLUE-SD</option><option v-if="qualityChartType==='shewhart' && qualitySubgroupVariable" value="RMSDF">RMSDF</option><option value="custom">{{ t('qualityControlCustomStdDev') }}</option></select></div>
          <div v-if="qualityStdDev==='custom'" class="form-field"><label for="quality-stddev-value">{{ t('qualityControlStdDevValue') }}</label><input id="quality-stddev-value" v-model="qualityStdDevValue" type="number" min="0.000000000001" step="any"></div>
          <div class="form-field"><label for="quality-center">{{ t('qualityControlCenter') }}</label><input id="quality-center" v-model="qualityCenter" type="number" step="any" :placeholder="t('automatic')"></div>
          <template v-if="qualityChartType==='shewhart'">
            <div class="form-field"><label for="quality-nsigmas">{{ t('qualityControlNSigmas') }}</label><input id="quality-nsigmas" v-model.number="qualityNSigmas" type="number" min="0.0000001" step="any"></div>
            <div class="form-field"><label for="quality-run-length">{{ t('qualityControlRunLength') }}</label><input id="quality-run-length" v-model.number="qualityRunLength" type="number" min="1" step="1"></div>
            <div class="form-field"><label for="quality-k">{{ t('qualityControlMovingRangeK') }}</label><input id="quality-k" v-model.number="qualityK" type="number" min="2" step="1"></div>
            <div class="form-field"><label for="quality-limits">{{ t('qualityControlManualLimits') }}</label><input id="quality-limits" v-model="qualityLimits" type="text" placeholder="[-3, 3]"></div>
            <div class="form-field"><label for="quality-confidence">{{ t('qualityControlConfidence') }}</label><input id="quality-confidence" v-model="qualityConfidenceLevel" type="number" min="0.01" max="0.99" step="0.01" :placeholder="t('automatic')"></div>
            <template v-if="['xbar.one','xbar'].includes(qualityQccType)">
              <div class="form-field"><label for="quality-lsl">{{ t('qualityControlLSL') }}</label><input id="quality-lsl" v-model="qualityLSL" type="number" step="any"></div>
              <div class="form-field"><label for="quality-usl">{{ t('qualityControlUSL') }}</label><input id="quality-usl" v-model="qualityUSL" type="number" step="any"></div>
              <div class="form-field"><label for="quality-target">{{ t('qualityControlTarget') }}</label><input id="quality-target" v-model="qualityTarget" type="number" step="any" :placeholder="t('automatic')"></div>
              <div class="form-field"><label for="quality-capability-confidence">{{ t('qualityControlCapabilityConfidence') }}</label><input id="quality-capability-confidence" v-model.number="qualityCapabilityConfidence" type="number" min="0.01" max="0.99" step="0.01"></div>
            </template>
          </template>
          <template v-else-if="qualityChartType==='cusum'">
            <div class="form-field"><label for="quality-head-start">{{ t('qualityControlHeadStart') }}</label><input id="quality-head-start" v-model.number="qualityHeadStart" type="number" min="0" step="any"></div>
            <div class="form-field"><label for="quality-decision">{{ t('qualityControlDecisionInterval') }}</label><input id="quality-decision" v-model.number="qualityDecisionInterval" type="number" min="0.0000001" step="any"></div>
            <div class="form-field"><label for="quality-shift">{{ t('qualityControlShift') }}</label><input id="quality-shift" v-model.number="qualitySeShift" type="number" min="0" step="any"></div>
          </template>
          <template v-else>
            <div class="form-field"><label for="quality-lambda">{{ t('qualityControlLambda') }}</label><input id="quality-lambda" v-model.number="qualityLambda" type="number" min="0" max="1" step="0.01"></div>
            <div class="form-field"><label for="quality-ewma-nsigmas">{{ t('qualityControlNSigmas') }}</label><input id="quality-ewma-nsigmas" v-model.number="qualityNSigmas" type="number" min="0.0000001" step="any"></div>
          </template>
          <p class="form-hint">{{ t('qualityControlHint') }}</p>
        </template>
        <template v-else-if="section==='bland-altman'">
          <div class="form-field"><label for="bland-altman-x">{{ t('blandAltmanMethodX') }}</label><AnalysisVariablePicker id="bland-altman-x" v-model="blandAltmanXVariable" :variables="numericVariables" :dataset="dataset" :locale="locale" /></div>
          <div class="form-field"><label for="bland-altman-y">{{ t('blandAltmanMethodY') }}</label><AnalysisVariablePicker id="bland-altman-y" v-model="blandAltmanYVariable" :variables="numericVariables.filter(v => v.id !== blandAltmanXVariable)" :dataset="dataset" :locale="locale" /></div>
          <div class="form-field"><label for="bland-altman-two">{{ t('blandAltmanTwo') }}</label><input id="bland-altman-two" v-model.number="blandAltmanTwo" type="number" min="0.000000000001" step="any"></div>
          <div class="form-field"><label for="bland-altman-mode">{{ t('blandAltmanDirection') }}</label><select id="bland-altman-mode" v-model.number="blandAltmanMode"><option :value="1">X − Y</option><option :value="2">Y − X</option></select></div>
          <div class="form-field"><label for="bland-altman-confidence">{{ t('blandAltmanConfidence') }}</label><input id="bland-altman-confidence" v-model.number="blandAltmanConfLevel" type="number" min="0.01" max="1" step="0.01"></div>
          <div class="form-field"><label for="bland-altman-ci-method">{{ t('blandAltmanCiMethod') }}</label><select id="bland-altman-ci-method" v-model="blandAltmanCiMethod"><option value="package">{{ t('blandAltmanCiPackage') }}</option><option value="exact">{{ t('blandAltmanCiExact') }}</option></select></div>
          <p class="form-hint">{{ t('blandAltmanHint') }}</p>
        </template>
        <template v-else-if="section==='multivariate'">
          <div class="form-field"><label for="multivariate-method">{{ t('multivariateMethod') }}</label><select id="multivariate-method" v-model="multivariateMethod"><option value="pca">{{ t('multivariatePca') }}</option><option value="cluster">{{ t('multivariateCluster') }}</option><option value="kmeans">{{ t('multivariateKmeans') }}</option><option value="manova">{{ t('multivariateManova') }}</option><option value="lda">{{ t('multivariateLda') }}</option><option value="ca">{{ t('multivariateCa') }}</option><option value="mds">{{ t('multivariateMds') }}</option></select></div>
          <fieldset v-if="!['manova','lda','ca'].includes(multivariateMethod)" class="form-field"><legend>{{ t('multivariateVariables') }}</legend><label v-for="v in numericColumnVariables.filter(v => v.role !== 'id')" :key="v.id" class="checkbox-field"><input v-model="multivariateVariables" type="checkbox" :value="v.id"> {{ v.label || v.name }}</label></fieldset>
          <p v-if="multivariateMethod!=='lda'" class="form-hint">{{ t('multivariateCompleteCaseHint') }}</p>
          <template v-if="multivariateMethod==='pca'">
            <label class="checkbox-field"><input v-model="multivariateCenter" type="checkbox"> {{ t('multivariateCenter') }}</label>
            <label class="checkbox-field"><input id="multivariate-scale" v-model="multivariateScale" type="checkbox"> {{ t('multivariateScale') }}</label>
            <div class="form-field"><label for="multivariate-rank">{{ t('multivariateRank') }}</label><input id="multivariate-rank" v-model="multivariateRank" type="number" min="1" step="1" :placeholder="t('automatic')"></div>
            <div class="form-field"><label for="multivariate-tol">{{ t('multivariateTolerance') }}</label><input id="multivariate-tol" v-model="multivariateTol" type="number" min="0" step="any" :placeholder="t('none')"></div>
            <div class="form-grid two-columns">
              <div class="form-field"><label for="multivariate-pc1">{{ t('multivariatePC1') }}</label><input id="multivariate-pc1" v-model.number="multivariatePC1" type="number" min="1" step="1"></div>
              <div class="form-field"><label for="multivariate-pc2">{{ t('multivariatePC2') }}</label><input id="multivariate-pc2" v-model.number="multivariatePC2" type="number" min="1" step="1"></div>
            </div>
            <div class="form-field"><label for="multivariate-plot-scale">{{ t('multivariatePlotScale') }}</label><input id="multivariate-plot-scale" v-model.number="multivariatePlotScale" type="number" step="any"></div>
            <label class="checkbox-field"><input v-model="multivariatePcBiplot" type="checkbox"> {{ t('multivariatePcBiplot') }}</label>
          </template>
          <template v-else-if="multivariateMethod==='cluster'">
            <div class="form-field"><label for="multivariate-label-variable">{{ t('multivariateLabelVariable') }}</label><select id="multivariate-label-variable" v-model="multivariateLabelVariable"><option value="">{{ t('automatic') }}</option><option v-for="v in dataset.variables.filter(v => !multivariateVariables.includes(v.id))" :key="v.id" :value="v.id">{{ v.label || v.name }}</option></select></div>
            <div class="form-field"><label for="multivariate-distance">{{ t('multivariateDistance') }}</label><select id="multivariate-distance" v-model="multivariateDistance"><option v-for="value in ['euclidean','maximum','manhattan','canberra','binary','minkowski']" :key="value" :value="value">{{ value }}</option></select></div>
            <div v-if="multivariateDistance==='minkowski'" class="form-field"><label for="multivariate-minkowski-p">{{ t('multivariateMinkowskiP') }}</label><input id="multivariate-minkowski-p" v-model.number="multivariateMinkowskiP" type="number" min="0.0000001" step="any"></div>
            <div class="form-field"><label for="multivariate-linkage">{{ t('multivariateLinkage') }}</label><select id="multivariate-linkage" v-model="multivariateLinkage"><option v-for="value in ['ward.D','ward.D2','single','complete','average','mcquitty','median','centroid']" :key="value" :value="value">{{ value }}</option></select></div>
            <div class="form-field"><label for="multivariate-clusters">{{ t('multivariateClusters') }}</label><input id="multivariate-clusters" v-model="multivariateClusters" type="number" min="1" step="1" :placeholder="t('none')"></div>
            <div class="form-field"><label for="multivariate-height">{{ t('multivariateHeight') }}</label><input id="multivariate-height" v-model="multivariateHeight" type="number" step="any" :placeholder="t('none')"></div>
            <div class="form-field"><label for="multivariate-members">{{ t('multivariateMembers') }}</label><input id="multivariate-members" v-model="multivariateMembers" type="text" placeholder="e.g. 2,1,3,1"></div>
            <div class="form-field"><label for="multivariate-hang">{{ t('multivariateHang') }}</label><input id="multivariate-hang" v-model.number="multivariateHang" type="number" step="any"></div>
            <label class="checkbox-field"><input v-model="multivariateDiag" type="checkbox"> {{ t('multivariateDiag') }}</label>
            <label class="checkbox-field"><input v-model="multivariateUpper" type="checkbox"> {{ t('multivariateUpper') }}</label>
            <label class="checkbox-field"><input v-model="multivariateSilhouette" type="checkbox"> {{ t('multivariateSilhouette') }}</label>
          </template>
          <template v-else-if="multivariateMethod==='kmeans'">
            <div class="form-grid two-columns">
              <div class="form-field"><label for="multivariate-kmeans-centers">{{ t('multivariateKmeansCenters') }}</label><input id="multivariate-kmeans-centers" v-model.number="multivariateKmeansCenters" type="number" min="1" step="1"></div>
              <div class="form-field"><label for="multivariate-kmeans-algorithm">{{ t('multivariateKmeansAlgorithm') }}</label><select id="multivariate-kmeans-algorithm" v-model="multivariateKmeansAlgorithm"><option v-for="value in ['Hartigan-Wong','Lloyd','Forgy','MacQueen']" :key="value" :value="value">{{ value }}</option></select></div>
            </div>
            <div class="form-grid two-columns">
              <div class="form-field"><label for="multivariate-kmeans-iter">{{ t('multivariateKmeansIterMax') }}</label><input id="multivariate-kmeans-iter" v-model.number="multivariateKmeansIterMax" type="number" min="1" step="1"></div>
              <div class="form-field"><label for="multivariate-kmeans-nstart">{{ t('multivariateKmeansNstart') }}</label><input id="multivariate-kmeans-nstart" v-model.number="multivariateKmeansNstart" type="number" min="1" step="1"></div>
            </div>
            <div class="form-field"><label for="multivariate-seed">{{ t('multivariateSeed') }}</label><input id="multivariate-seed" v-model="multivariateSeed" type="number" min="0" max="2147483647" step="1" :placeholder="t('automatic')"><small>{{ t('multivariateSeedHint') }}</small></div>
            <div class="form-grid two-columns">
              <div class="form-field"><label for="multivariate-kmeans-x">{{ t('xAxis') }}</label><select id="multivariate-kmeans-x" v-model="multivariateKmeansX"><option v-for="v in dataset.variables.filter(v => multivariateVariables.includes(v.id))" :key="v.id" :value="v.id">{{ v.label || v.name }}</option></select></div>
              <div class="form-field"><label for="multivariate-kmeans-y">{{ t('yAxis') }}</label><select id="multivariate-kmeans-y" v-model="multivariateKmeansY"><option v-for="v in dataset.variables.filter(v => multivariateVariables.includes(v.id))" :key="v.id" :value="v.id">{{ v.label || v.name }}</option></select></div>
            </div>
            <div class="form-field"><label for="multivariate-label-variable">{{ t('multivariateLabelVariable') }}</label><select id="multivariate-label-variable" v-model="multivariateLabelVariable"><option value="">{{ t('automatic') }}</option><option v-for="v in dataset.variables.filter(v => !multivariateVariables.includes(v.id))" :key="v.id" :value="v.id">{{ v.label || v.name }}</option></select></div>
            <label class="checkbox-field"><input v-model="multivariateSilhouette" type="checkbox"> {{ t('multivariateSilhouette') }}</label>
          </template>
<template v-else-if="multivariateMethod==='mds'">
            <div class="form-field"><label for="multivariate-mds-distance">{{ t('multivariateMdsDistance') }}</label><select id="multivariate-mds-distance" v-model="multivariateMdsDistance"><option v-for="value in ['euclidean','maximum','manhattan','canberra','binary','minkowski']" :key="value" :value="value">{{ value }}</option></select></div>
            <div v-if="multivariateMdsDistance==='minkowski'" class="form-field"><label for="multivariate-mds-p">{{ t('multivariateMdsMinkowskiP') }}</label><input id="multivariate-mds-p" v-model.number="multivariateMdsMinkowskiP" type="number" min="0.0000001" step="any"></div>
            <div class="form-field"><label for="multivariate-mds-dimensions">{{ t('multivariateMdsDimensions') }}</label><input id="multivariate-mds-dimensions" v-model.number="multivariateMdsDimensions" type="number" min="1" step="1"></div>
            <div class="form-field"><label for="multivariate-label-variable">{{ t('multivariateLabelVariable') }}</label><select id="multivariate-label-variable" v-model="multivariateLabelVariable"><option value="">{{ t('automatic') }}</option><option v-for="v in dataset.variables.filter(v => !multivariateVariables.includes(v.id))" :key="v.id" :value="v.id">{{ v.label || v.name }}</option></select></div>
            <label class="checkbox-field"><input id="multivariate-mds-add" v-model="multivariateMdsAdd" type="checkbox"> {{ t('multivariateMdsAdd') }}</label>
            <label class="checkbox-field"><input id="multivariate-mds-xret" v-model="multivariateMdsXRet" type="checkbox"> {{ t('multivariateMdsXRet') }}</label>
            <p class="form-hint">{{ t('multivariateMdsHint') }}</p>
          </template>
          <template v-else-if="multivariateMethod==='ca'">
            <div class="form-field"><label for="multivariate-ca-rows">{{ t('multivariateCaRows') }}</label><select id="multivariate-ca-rows" v-model="multivariateCaRows"><option v-for="v in dataset.variables.filter(v => v.role !== 'id' && (v.role === 'nominal' || v.role === 'ordinal' || ['factor','text','boolean'].includes(v.type)))" :key="v.id" :value="v.id">{{ v.label || v.name }}</option></select></div>
            <div class="form-field"><label for="multivariate-ca-columns">{{ t('multivariateCaColumns') }}</label><select id="multivariate-ca-columns" v-model="multivariateCaColumns"><option v-for="v in dataset.variables.filter(v => v.id !== multivariateCaRows && v.role !== 'id' && (v.role === 'nominal' || v.role === 'ordinal' || ['factor','text','boolean'].includes(v.type)))" :key="v.id" :value="v.id">{{ v.label || v.name }}</option></select></div>
            <div class="form-field"><label for="multivariate-ca-na">{{ t('multivariateCaNaAction') }}</label><select id="multivariate-ca-na" v-model="multivariateCaNaAction"><option value="omit">omit</option><option value="fail">fail</option></select></div>
            <div class="form-field"><label for="multivariate-ca-dimensions">{{ t('multivariateCaDimensions') }}</label><input id="multivariate-ca-dimensions" v-model.number="multivariateCaDimensions" type="number" min="1" step="1"></div>
            <div class="form-field"><label for="multivariate-ca-coordinate-type">{{ t('multivariateCaCoordinateType') }}</label><select id="multivariate-ca-coordinate-type" v-model="multivariateCaCoordinateType"><option v-for="value in ['standard','principal','symmetric','rowprincipal','colprincipal','symbiplot','rowgab','colgab','rowgreen','colgreen']" :key="value" :value="value">{{ value }}</option></select></div>
            <div class="form-grid two-columns"><div class="form-field"><label for="multivariate-ca-axis1">{{ t('multivariateCaAxis1') }}</label><input id="multivariate-ca-axis1" v-model.number="multivariateCaAxis1" type="number" min="1" step="1"></div><div class="form-field"><label for="multivariate-ca-axis2">{{ t('multivariateCaAxis2') }}</label><input id="multivariate-ca-axis2" v-model="multivariateCaAxis2" type="number" min="1" step="1" :placeholder="t('automatic')"></div></div>
            <details class="advanced-options"><summary>{{ t('advancedOptions') }}</summary><div class="form-field"><label for="multivariate-ca-sup-rows">{{ t('multivariateCaSupRows') }}</label><input id="multivariate-ca-sup-rows" v-model="multivariateCaSupRows" type="text" placeholder="e.g. 3, 5"></div><div class="form-field"><label for="multivariate-ca-sup-columns">{{ t('multivariateCaSupColumns') }}</label><input id="multivariate-ca-sup-columns" v-model="multivariateCaSupColumns" type="text" placeholder="e.g. 2, 4"></div><small>{{ t('multivariateCaAdvancedHint') }}</small></details>
            <p class="form-hint">{{ t('multivariateCaHint') }}</p>
          </template>
          <template v-else-if="multivariateMethod==='lda'">
            <div class="form-field"><label for="multivariate-lda-grouping">{{ t('multivariateLdaGrouping') }}</label><select id="multivariate-lda-grouping" v-model="multivariateLdaGrouping"><option v-for="v in dataset.variables.filter(v => v.role !== 'id' && (v.role === 'nominal' || !['number','integer'].includes(v.type)))" :key="v.id" :value="v.id">{{ v.label || v.name }}</option></select></div>
            <fieldset class="form-field"><legend>{{ t('multivariateLdaPredictors') }}</legend><label v-for="v in numericColumnVariables.filter(v => v.id !== multivariateLdaGrouping && v.role !== 'id')" :key="v.id" class="checkbox-field"><input v-model="multivariateLdaPredictors" type="checkbox" :value="v.id"> {{ v.label || v.name }}</label></fieldset>
            <div class="form-field"><label for="multivariate-lda-tol">{{ t('multivariateLdaTolerance') }}</label><input id="multivariate-lda-tol" v-model="multivariateLdaTol" type="number" min="0.000000000001" step="any"></div>
            <div class="form-field"><label for="multivariate-lda-prior">{{ t('multivariateLdaPrior') }}</label><input id="multivariate-lda-prior" v-model="multivariateLdaPrior" type="text" placeholder="e.g. 0.5, 0.5"></div>
            <div class="form-field"><label for="multivariate-lda-na">{{ t('multivariateLdaNaAction') }}</label><select id="multivariate-lda-na" v-model="multivariateLdaNaAction"><option value="omit">omit</option><option value="exclude">exclude</option><option value="fail">fail</option></select></div>
            <div class="form-field"><label for="multivariate-lda-dimen">{{ t('multivariateLdaDimen') }}</label><input id="multivariate-lda-dimen" v-model="multivariateLdaDimen" type="number" min="1" step="1" :placeholder="t('automatic')"></div>
            <label class="checkbox-field"><input id="multivariate-lda-cv" v-model="multivariateLdaCV" type="checkbox"> {{ t('multivariateLdaCV') }}</label>
            <div class="form-field"><label for="multivariate-lda-newdata">{{ t('multivariateLdaNewdata') }}</label><textarea id="multivariate-lda-newdata" v-model="multivariateLdaNewdata" rows="4" spellcheck="false" :placeholder="t('multivariateLdaNewdataPlaceholder')"></textarea><small>{{ t('multivariateLdaNewdataHint') }} · {{ multivariateLdaPredictors.map(id => dataset.variables.find(v => v.id === id)).filter(Boolean).map(v => v.label || v.name).join(', ') }}</small></div>
            <p class="form-hint">{{ t('multivariateLdaHint') }}</p>
          </template>
          <template v-else>
            <fieldset class="form-field"><legend>{{ t('multivariateResponses') }}</legend><label v-for="v in numericColumnVariables.filter(v => v.role !== 'id')" :key="v.id" :for="'manova-response-' + v.id" class="checkbox-field"><input :id="'manova-response-' + v.id" v-model="multivariateResponses" type="checkbox" :value="v.id"> {{ v.label || v.name }}</label></fieldset>
            <fieldset class="form-field"><legend>{{ t('multivariatePredictors') }}</legend><label v-for="v in dataset.variables.filter(v => !multivariateResponses.includes(v.id) && v.role !== 'id')" :key="v.id" :for="'manova-predictor-' + v.id" class="checkbox-field"><input :id="'manova-predictor-' + v.id" v-model="multivariatePredictors" type="checkbox" :value="v.id"> {{ v.label || v.name }}</label></fieldset>
            <div class="form-field"><label for="multivariate-manova-tol">{{ t('multivariateManovaTolerance') }}</label><input id="multivariate-manova-tol" v-model="multivariateManovaTol" type="number" min="0" step="any"></div>
            <div class="form-field"><label for="multivariate-manova-na">{{ t('multivariateManovaNaAction') }}</label><select id="multivariate-manova-na" v-model="multivariateManovaNaAction"><option value="omit">omit</option><option value="exclude">exclude</option><option value="fail">fail</option></select></div>
            <label class="checkbox-field"><input v-model="multivariateManovaIntercept" type="checkbox"> {{ t('multivariateManovaIntercept') }}</label>
            <p class="form-hint">{{ t('multivariateManovaHint') }}</p>
          </template>

        </template>
        <template v-else-if="section==='glm'">
          <div class="form-field"><label for="glm-response-variable">{{ t('glmResponse') }}</label><AnalysisVariablePicker id="glm-response-variable" v-model="glmResponseVariable" :variables="numericColumnVariables" :dataset="dataset" :locale="locale" /></div>
          <fieldset class="form-field"><legend>{{ t('glmPredictors') }}</legend><label v-for="v in dataset.variables.filter(v => v.id !== glmResponseVariable && v.role !== 'id' && v.type !== 'text')" :key="v.id" class="checkbox-field"><input v-model="glmPredictorVariables" type="checkbox" :value="v.id"> {{ v.name }}</label></fieldset>
          <div class="form-field"><label for="glm-family">{{ t('glmFamily') }}</label><select id="glm-family" v-model="glmFamily"><option v-for="family in Object.keys(glmLinkChoicesByFamily)" :key="family" :value="family">{{ family }}</option></select></div>
          <div class="form-field"><label for="glm-link">{{ t('glmLink') }}</label><select id="glm-link" v-model="glmLink"><option v-for="link in glmLinkChoices" :key="link" :value="link">{{ link }}</option></select></div>
          <div v-if="glmFamily === 'quasi'" class="form-field"><label for="glm-quasi-variance">{{ t('glmQuasiVariance') }}</label><select id="glm-quasi-variance" v-model="glmQuasiVariance"><option v-for="value in ['constant','mu(1-mu)','mu','mu^2','mu^3']" :key="value" :value="value">{{ value }}</option></select></div>
          <div v-if="glmFamily === 'negative.binomial'" class="form-field"><label for="glm-theta">{{ t('glmTheta') }}</label><input id="glm-theta" v-model.number="glmTheta" type="number" min="0.000000000001" step="any"></div>
          <div v-if="glmLink === 'power'" class="form-field"><label for="glm-power">{{ t('glmPower') }}</label><input id="glm-power" v-model.number="glmPower" type="number" step="any"></div>
          <button type="button" class="secondary-button" @click="buildGlmFormula">{{ t('glmBuildFormula') }}</button>
          <div class="form-field"><label for="glm-formula">{{ t('formula') }}</label><textarea id="glm-formula" v-model="glmFormula" rows="3" spellcheck="false"></textarea><small>{{ t('glmFormulaHint') }}</small><div class="formula-aliases"><strong>{{ t('formulaAliases') }}</strong><span v-for="(v, index) in dataset.variables" :key="v.id">v{{ index + 1 }} = {{ v.name }}</span></div></div>
          <details class="advanced-options"><summary>{{ t('glmAdvanced') }}</summary>
            <div class="form-field"><label for="glm-weights">{{ t('regressionWeights') }}</label><AnalysisVariablePicker id="glm-weights" v-model="glmWeights" :variables="numericColumnVariables.filter(v => v.id !== glmResponseVariable && v.role !== 'id')" :dataset="dataset" :locale="locale" :allow-empty="true" :empty-label="t('none')" /></div>
            <div class="form-field"><label for="glm-offset">{{ t('glmOffset') }}</label><AnalysisVariablePicker id="glm-offset" v-model="glmOffset" :variables="numericColumnVariables.filter(v => v.id !== glmResponseVariable && v.role !== 'id')" :dataset="dataset" :locale="locale" :allow-empty="true" :empty-label="t('none')" /></div>
            <div class="form-field"><label for="glm-na-action">{{ t('regressionNaAction') }}</label><select id="glm-na-action" v-model="glmNaAction"><option value="omit">omit</option><option value="exclude">exclude</option><option value="fail">fail</option></select><small>{{ t('regressionNaActionHint') }}</small></div>
            <div class="form-field"><label for="glm-contrast">{{ t('glmContrasts') }}</label><select id="glm-contrast" v-model="glmFactorContrast"><option value="contr.treatment">contr.treatment</option><option value="contr.sum">contr.sum</option><option value="contr.helmert">contr.helmert</option></select></div>
            <div class="form-field"><label for="glm-start">{{ t('glmStart') }}</label><input id="glm-start" v-model="glmStart" type="text" placeholder="0, 0.1, -0.2"></div>
            <div class="form-field"><label for="glm-levels">{{ t('glmLevels') }}</label><textarea id="glm-levels" v-model="glmLevels" rows="2" spellcheck="false" placeholder='{"v2":["Control","Treatment"]}'></textarea></div>
            <label class="inline-option"><input id="glm-show-confint" v-model="glmShowConfint" type="checkbox"> {{ t('glmShowConfint') }}</label>
            <div v-if="glmShowConfint" class="form-field"><label for="glm-confidence">{{ t('glmConfidence') }}</label><input id="glm-confidence" v-model.number="glmConfidence" type="number" min="0.01" max="0.99" step="0.01"></div>
            <div v-if="glmShowConfint" class="form-field"><label for="glm-confint-test">{{ t('glmConfintTest') }}</label><select id="glm-confint-test" v-model="glmConfintTest"><option value="LRT">LRT</option><option value="Rao">Rao</option></select></div>
            <label class="inline-option"><input id="glm-show-anova" v-model="glmShowAnova" type="checkbox"> {{ t('glmShowAnova') }}</label>
            <div v-if="glmShowAnova" class="form-field"><label for="glm-anova-test">{{ t('glmAnovaTest') }}</label><select id="glm-anova-test" v-model="glmAnovaTest"><option value="default">{{ t('default') }}</option><option value="Chisq">Chisq / LRT</option><option value="Rao">Rao</option><option value="F">F</option><option value="Cp">Cp</option><option value="none">{{ t('none') }}</option></select></div>
            <div v-if="glmShowAnova" class="form-field"><label for="glm-dispersion">{{ t('glmDispersion') }}</label><input id="glm-dispersion" v-model="glmDispersion" type="number" min="0.000000000001" step="any"></div>
            <div class="form-field"><label for="glm-epsilon">{{ t('glmEpsilon') }}</label><input id="glm-epsilon" v-model.number="glmEpsilon" type="number" min="0.000000000001" step="any"></div>
            <div class="form-field"><label for="glm-maxit">{{ t('glmMaxit') }}</label><input id="glm-maxit" v-model.number="glmMaxit" type="number" min="1" step="1"></div>
          </details>
        </template>
        <template v-else-if="section==='cuminc'">
          <div class="form-field"><label for="cuminc-time-variable">{{ t('survivalTime') }}</label><AnalysisVariablePicker id="cuminc-time-variable" v-model="cumincTimeVariable" :variables="numericVariables" :dataset="dataset" :locale="locale" :allow-empty="true" :empty-disabled="true" :empty-label="t('variable')" /></div>
          <div class="form-field"><label for="cuminc-status-variable">{{ t('cumincStatus') }}</label><AnalysisVariablePicker id="cuminc-status-variable" v-model="cumincStatusVariable" :variables="dataset.variables.filter(v => v.id !== cumincTimeVariable && v.role !== 'id')" :dataset="dataset" :locale="locale" /></div>
          <div class="form-field"><label for="cuminc-cencode">{{ t('cumincCencode') }}</label><select id="cuminc-cencode" v-model="cumincCencode"><option v-for="level in cumincStatusLevels" :key="level" :value="level">{{ level }}</option></select></div>
          <div class="form-field"><label for="cuminc-group-variable">{{ t('cumincGroup') }}</label><select id="cuminc-group-variable" v-model="cumincGroupVariable"><option value="">{{ t('none') }}</option><option v-for="v in categoricalVariables.filter(v => v.id !== cumincStatusVariable && v.id !== cumincTimeVariable)" :key="v.id" :value="v.id">{{ v.name }}</option></select></div>
          <div class="form-field"><label for="cuminc-strata-variable">{{ t('cumincStrata') }}</label><AnalysisVariablePicker id="cuminc-strata-variable" v-model="cumincStrataVariable" :variables="categoricalVariables.filter(v => v.id !== cumincStatusVariable && v.id !== cumincTimeVariable && v.id !== cumincGroupVariable)" :dataset="dataset" :locale="locale" :allow-empty="true" :empty-label="t('none')" /></div>
          <div v-if="cumincGroupVariable" class="form-field"><label for="cuminc-rho">{{ t('survivalRho') }}</label><input id="cuminc-rho" v-model.number="cumincRho" type="number" step="any"><small>{{ t('cumincRhoHint') }}</small></div>
          <div class="form-field"><label for="cuminc-times">{{ t('cumincTimes') }}</label><input id="cuminc-times" v-model="cumincTimes" type="text" :placeholder="t('coxSurvivalTimesPlaceholder')"><small>{{ t('cumincTimesHint') }}</small></div>
          <p class="form-hint">{{ t('cumincStatusHint') }}</p>
        </template>
        <template v-else-if="section==='coxph'">
          <div class="form-field"><label for="cox-time-variable">{{ t('survivalTime') }}</label><AnalysisVariablePicker id="cox-time-variable" v-model="coxTimeVariable" :variables="numericVariables" :dataset="dataset" :locale="locale" :allow-empty="true" :empty-disabled="true" :empty-label="t('variable')" /></div>
          <div class="form-field"><label for="cox-status-variable">{{ t('survivalStatus') }}</label><AnalysisVariablePicker id="cox-status-variable" v-model="coxStatusVariable" :variables="numericColumnVariables" :dataset="dataset" :locale="locale" :allow-empty="true" :empty-disabled="true" :empty-label="t('variable')" /></div>
          <fieldset class="form-field"><legend>{{ t('coxPredictors') }}</legend><label v-for="v in dataset.variables.filter(v => v.id !== coxTimeVariable && v.id !== coxStatusVariable && v.id !== coxStrataVariable && v.role !== 'id')" :key="v.id" class="checkbox-field"><input v-model="coxPredictorVariables" type="checkbox" :value="v.id"> {{ v.name }}</label></fieldset>
          <div class="form-field"><label for="cox-strata-variable">{{ t('survivalGroup') }}</label><AnalysisVariablePicker id="cox-strata-variable" v-model="coxStrataVariable" :variables="categoricalVariables.filter(v => v.id !== coxStatusVariable)" :dataset="dataset" :locale="locale" :allow-empty="true" :empty-label="t('none')" /></div>
          <button type="button" class="secondary-button" @click="buildCoxFormula">{{ t('buildFormula') }}</button>
          <div class="form-field"><label for="cox-formula">{{ t('formula') }}</label><textarea id="cox-formula" v-model="coxFormula" rows="3" spellcheck="false"></textarea><small>{{ t('coxFormulaHint') }}</small><div class="formula-aliases"><strong>{{ t('formulaAliases') }}</strong><span v-for="(v, index) in dataset.variables" :key="v.id">v{{ index + 1 }} = {{ v.name }}</span></div></div>
          <details class="analysis-advanced-options">
            <summary>{{ t('coxAdjustedProfiles') }}</summary>
            <p class="field-hint">{{ t('coxAdjustedProfilesHint') }}</p>
            <p v-if="!coxProfileFormulaSupported" class="field-hint">{{ t('coxAdjustedSurvivalUnsupported') }}</p>
            <template v-else>
              <div class="form-field"><label for="cox-survival-conf-type">{{ t('coxSurvivalConfType') }}</label><select id="cox-survival-conf-type" v-model="coxSurvivalConfType"><option value="log">log</option><option value="log-log">log-log</option><option value="plain">plain</option><option value="none">none</option></select></div>
              <div class="form-field"><label for="cox-survival-conf-int">{{ t('coxSurvivalConfInt') }}</label><input id="cox-survival-conf-int" v-model.number="coxSurvivalConfInt" type="number" min="0.001" max="0.999" step="0.01"></div>
              <div class="form-field"><label for="cox-survival-times">{{ t('coxSurvivalTimes') }}</label><input id="cox-survival-times" v-model="coxSurvivalTimes" type="text" :placeholder="t('coxSurvivalTimesPlaceholder')"><small>{{ t('coxSurvivalTimesHint') }}</small></div>
              <template v-if="coxProfileVariables.length">
                <div v-for="(profile, profileIndex) in coxSurvivalProfiles" :key="profile.id" class="cox-survival-profile">
                  <div class="form-field"><label :for="'cox-profile-label-' + profileIndex">{{ t('coxProfileName') }}</label><input :id="'cox-profile-label-' + profileIndex" v-model="profile.label" type="text"></div>
                  <div v-for="variable in coxProfileVariables" :key="variable.id" class="form-field">
                    <label :for="'cox-profile-' + profileIndex + '-' + variable.formulaName">{{ variable.name }}</label>
                    <select v-if="variable.profileKind === 'categorical'" :id="'cox-profile-' + profileIndex + '-' + variable.formulaName" v-model="profile.values[variable.id]"><option value="">{{ t('selectValue') }}</option><option v-for="level in coxProfileLevels(variable)" :key="level" :value="level">{{ level }}</option></select>
                    <input v-else :id="'cox-profile-' + profileIndex + '-' + variable.formulaName" v-model.number="profile.values[variable.id]" type="number" step="any">
                  </div>
                  <button type="button" class="secondary-button" :id="'cox-remove-profile-' + profileIndex" @click="removeCoxSurvivalProfile(profileIndex)">{{ t('removeProfile') }}</button>
                </div>
                <button v-if="coxSurvivalProfiles.length < 8" type="button" id="cox-add-profile" class="secondary-button" @click="addCoxSurvivalProfile">{{ t('addProfile') }}</button>
                <p v-else class="field-hint">{{ t('coxProfileLimitReached') }}</p>
              </template>
              <p v-else class="field-hint">{{ t('coxProfileNoCovariates') }}</p>
            </template>
          </details>
          <div class="form-field"><label for="cox-ties">{{ t('ties') }}</label><select id="cox-ties" v-model="coxTies"><option value="efron">Efron</option><option value="breslow">Breslow</option></select></div>
          <div class="form-field"><label for="cox-confidence">{{ t('confidenceLevel') }}</label><input id="cox-confidence" v-model.number="coxConfLevel" type="number" min="0.5" max="0.999" step="0.01"></div>
          <label class="checkbox-field"><input v-model="coxRobust" type="checkbox"> {{ t('robustVariance') }}</label>
          <div class="form-field"><label for="cox-zph-transform">{{ t('phTransform') }}</label><select id="cox-zph-transform" v-model="coxZphTransform"><option value="km">Kaplan–Meier</option><option value="rank">Rank</option><option value="identity">Identity</option><option value="log">Log</option></select></div>
          <label class="checkbox-field"><input v-model="coxZphGlobal" type="checkbox"> {{ t('globalPhTest') }}</label>
        </template>
        <template v-else-if="section==='survival'">
          <div class="form-field"><label for="survival-time-variable">{{ t('survivalTime') }}</label><AnalysisVariablePicker id="survival-time-variable" v-model="survivalTimeVariable" :variables="numericVariables" :dataset="dataset" :locale="locale" :allow-empty="true" :empty-disabled="true" :empty-label="t('variable')" /></div>
          <div class="form-field"><label for="survival-status-variable">{{ t('survivalStatus') }}</label><AnalysisVariablePicker id="survival-status-variable" v-model="survivalStatusVariable" :variables="numericColumnVariables" :dataset="dataset" :locale="locale" :allow-empty="true" :empty-disabled="true" :empty-label="t('variable')" /></div>
          <div class="form-field"><label for="survival-group-variable">{{ t('survivalGroup') }}</label><AnalysisVariablePicker id="survival-group-variable" v-model="survivalGroupVariable" :variables="categoricalVariables" :dataset="dataset" :locale="locale" :allow-empty="true" :empty-label="t('none')" /></div>
          <div class="form-field"><label for="survival-function">{{ t('survivalFunction') }}</label><select id="survival-function" v-model="survivalFun"><option value="surv">{{ t('survivalProbability') }}</option><option value="event">{{ t('cumulativeIncidence') }}</option><option value="cumhaz">{{ t('cumulativeHazard') }}</option><option value="cloglog">{{ t('cloglog') }}</option></select></div>
          <div class="form-field"><label for="survival-start-variable">{{ t('survivalStart') }}</label><select id="survival-start-variable" v-model="survivalStartVariable"><option value="">{{ t('none') }}</option><option v-for="v in numericColumnVariables.filter(v => v.id !== survivalTimeVariable && v.id !== survivalStatusVariable && v.role !== 'id')" :key="v.id" :value="v.id">{{ v.name }}</option></select></div>
          <div v-if="survivalStartVariable" class="form-field"><label for="survival-id-variable">{{ t('survivalId') }}</label><select id="survival-id-variable" v-model="survivalIdVariable"><option value="">{{ t('none') }}</option><option v-for="v in dataset.variables.filter(v => v.id !== survivalTimeVariable && v.id !== survivalStatusVariable && v.id !== survivalStartVariable)" :key="v.id" :value="v.id">{{ v.name }}</option></select></div>
          <div class="form-field"><label for="survival-weights-variable">{{ t('survivalWeights') }}</label><AnalysisVariablePicker id="survival-weights-variable" v-model="survivalWeightsVariable" :variables="numericColumnVariables.filter(v => v.id !== survivalTimeVariable && v.id !== survivalStatusVariable && v.id !== survivalStartVariable && v.role !== 'id')" :dataset="dataset" :locale="locale" :allow-empty="true" :empty-label="t('none')" /></div>
          <div v-if="survivalGroupVariable && !survivalStartVariable && !survivalWeightsVariable" class="form-field"><label for="survival-rho">{{ t('survivalRho') }}</label><input id="survival-rho" v-model.number="survivalRho" type="number" step="any"><small>{{ t('survivalRhoHint') }}</small></div>
          <details class="analysis-advanced-options">
            <summary>{{ t('survivalAdvancedOptions') }}</summary>
            <div class="form-field"><label for="survival-ctype">{{ t('survivalCtype') }}</label><select id="survival-ctype" v-model.number="survivalCtype"><option :value="1">{{ t('survivalCtypeNA') }}</option><option :value="2">{{ t('survivalCtypeFH') }}</option></select></div>
            <div class="form-field"><label for="survival-stype">{{ t('survivalStype') }}</label><select id="survival-stype" v-model.number="survivalStype"><option :value="1">{{ t('survivalStypeKM') }}</option><option :value="2">{{ t('survivalStypeExp') }}</option></select></div>
            <div class="form-field"><label for="survival-robust">{{ t('survivalRobust') }}</label><select id="survival-robust" v-model="survivalRobust"><option value="auto">{{ t('automatic') }}</option><option value="true">{{ t('yes') }}</option><option value="false">{{ t('no') }}</option></select></div>
            <div class="form-field"><label for="survival-rmean">{{ t('survivalRmean') }}</label><select id="survival-rmean" v-model="survivalRmean"><option value="common">{{ t('survivalRmeanCommon') }}</option><option value="individual">{{ t('survivalRmeanIndividual') }}</option><option value="none">{{ t('survivalRmeanNone') }}</option><option value="custom">{{ t('survivalRmeanCustom') }}</option></select></div>
            <div v-if="survivalRmean === 'custom'" class="form-field"><label for="survival-rmean-limit">{{ t('survivalRmeanLimit') }}</label><input id="survival-rmean-limit" v-model.number="survivalRmeanLimit" type="number" step="any"></div>
            <div class="form-field"><label for="survival-conf-type">{{ t('survivalConfType') }}</label><select id="survival-conf-type" v-model="survivalConfType"><option value="log">log</option><option value="plain">plain</option><option value="log-log">log-log</option><option value="logit">logit</option><option value="arcsin">arcsin</option><option value="none">none</option><option value="p">p (plain)</option><option value="a">a (arcsin)</option><option value="n">n (none)</option><option value="log-">log- (log-log)</option><option value="logi">logi (logit)</option></select></div>
            <div class="form-field"><label for="survival-conf-int">{{ t('survivalConfInt') }}</label><input id="survival-conf-int" v-model.number="survivalConfInt" type="number" min="0.001" max="0.999" step="0.01"></div>
            <div class="form-field"><label for="survival-scale">{{ t('survivalScale') }}</label><input id="survival-scale" v-model.number="survivalScale" type="number" min="0.000001" step="any"><small>{{ t('survivalScaleHint') }}</small></div>
          </details>
        </template>
        <template v-else-if="section==='correlation'">
          <div class="form-field"><label for="outcome-variable">{{ t('dependent') }}</label><AnalysisVariablePicker id="outcome-variable" v-model="outcomeVariable" :variables="numericVariables" :dataset="dataset" :locale="locale" /></div>
          <div class="form-field"><label for="predictor-variable">{{ t('predictor') }}</label><AnalysisVariablePicker id="predictor-variable" v-model="predictorVariable" :variables="numericVariables" :dataset="dataset" :locale="locale" /></div>
          <div class="form-field"><label for="correlation-method">{{ t('correlationMethod') }}</label><select id="correlation-method" v-model="correlationMethod"><option value="pearson">{{ t('correlationPearson') }}</option><option value="spearman">{{ t('correlationSpearman') }}</option><option value="kendall">{{ t('correlationKendall') }}</option></select></div>
          <div class="form-field"><label for="correlation-alternative">{{ t('ttestAlternative') }}</label><select id="correlation-alternative" v-model="correlationAlternative"><option value="two.sided">{{ t('ttestTwoSided') }}</option><option value="less">{{ t('ttestLess') }}</option><option value="greater">{{ t('ttestGreater') }}</option></select></div>
          <div v-if="correlationMethod==='pearson'" class="form-field"><label for="correlation-confidence">{{ t('ttestConfidence') }}</label><input id="correlation-confidence" v-model.number="correlationConfidence" type="number" min="0.001" max="0.999" step="any"></div>
          <template v-else>
            <div class="form-field"><label for="correlation-exact">{{ t('correlationExact') }}</label><select id="correlation-exact" v-model="correlationExact"><option value="auto">{{ t('correlationExactAuto') }}</option><option value="exact">{{ t('correlationExactYes') }}</option><option value="approximate">{{ t('correlationExactNo') }}</option></select></div>
            <label class="checkbox-field"><input id="correlation-continuity" v-model="correlationContinuity" type="checkbox"> {{ t('correlationContinuity') }}</label>
          </template>
          <p class="field-hint">{{ t(correlationMethod==='pearson' ? 'correlationPearsonHint' : correlationMethod==='spearman' ? 'correlationSpearmanHint' : 'correlationKendallHint') }}</p>
        </template>
        <template v-else-if="section==='regression'">
          <div class="form-field"><label for="regression-model-type">{{ t('regressionModelType') }}</label><select id="regression-model-type" v-model="regressionModelType"><option value="linear">{{ t('regressionLinearModel') }}</option><option value="ordinal">{{ t('regressionOrdinalLogistic') }}</option></select></div>
          <template v-if="regressionModelType==='ordinal'">
            <div class="form-field"><label for="ordinal-response">{{ t('ordinalResponseVariable') }}</label><AnalysisVariablePicker id="ordinal-response" v-model="ordinalResponseVariable" :variables="dataset.variables.filter(v => v.role !== 'id' && (v.role === 'nominal' || v.role === 'ordinal' || ['factor','text'].includes(v.type)))" :dataset="dataset" :locale="locale" /></div>
            <div class="form-field"><label for="ordinal-predictors">{{ t('ordinalPredictorVariables') }}</label><select id="ordinal-predictors" v-model="ordinalPredictorVariables" multiple size="5"><option v-for="v in dataset.variables.filter(v => v.id !== ordinalResponseVariable && v.role !== 'id')" :key="v.id" :value="v.id">{{ v.label || v.name }}</option></select></div>
            <div class="form-field"><label for="ordinal-method">{{ t('ordinalMethod') }}</label><select id="ordinal-method" v-model="ordinalMethod"><option value="logistic">logistic</option><option value="probit">probit</option><option value="cloglog">cloglog</option><option value="loglog">loglog</option><option value="cauchit">cauchit</option></select></div>
            <div class="form-field"><label for="ordinal-na-action">{{ t('ordinalNaAction') }}</label><select id="ordinal-na-action" v-model="ordinalNaAction"><option value="omit">omit</option><option value="exclude">exclude</option><option value="fail">fail</option></select></div>
            <div class="form-field"><label for="ordinal-weights">{{ t('ordinalWeights') }}</label><AnalysisVariablePicker id="ordinal-weights" v-model="ordinalWeights" :variables="numericVariables" :dataset="dataset" :locale="locale" :allow-empty="true" :empty-label="t('none')" /></div>
            <div class="form-field"><label for="ordinal-offset">{{ t('ordinalOffset') }}</label><AnalysisVariablePicker id="ordinal-offset" v-model="ordinalOffset" :variables="numericVariables" :dataset="dataset" :locale="locale" :allow-empty="true" :empty-label="t('none')" /></div>
            <div class="form-grid two-columns"><div class="form-field"><label for="ordinal-maxit">{{ t('ordinalMaxit') }}</label><input id="ordinal-maxit" v-model.number="ordinalMaxit" type="number" min="1" step="1"></div><div class="form-field"><label for="ordinal-reltol">{{ t('ordinalReltol') }}</label><input id="ordinal-reltol" v-model.number="ordinalReltol" type="number" min="0.000000000000001" step="any"></div></div>
            <div class="form-field"><label for="ordinal-start">{{ t('ordinalStart') }}</label><input id="ordinal-start" v-model="ordinalStart" type="text" placeholder="comma-separated numbers"></div>
            <div class="form-field"><label for="ordinal-formula">{{ t('ordinalFormula') }}</label><textarea id="ordinal-formula" v-model="ordinalFormula" rows="2" spellcheck="false"></textarea><small>{{ t('ordinalFormulaHint') }}</small><div class="formula-aliases"><strong>{{ t('formulaAliases') }}</strong><span v-for="(v, index) in dataset.variables" :key="v.id">v{{ index + 1 }} = {{ v.label || v.name }}</span></div></div>
            <details class="advanced-options"><summary>{{ t('advancedOptions') }}</summary>
              <div class="form-field"><label for="ordinal-levels">{{ t('ordinalLevels') }}</label><textarea id="ordinal-levels" v-model="ordinalLevels" rows="2" spellcheck="false"></textarea><small>{{ t('ordinalLevelsHint') }}</small></div>
              <div class="form-field"><label for="ordinal-contrasts">{{ t('ordinalContrasts') }}</label><textarea id="ordinal-contrasts" v-model="ordinalContrasts" rows="2" spellcheck="false"></textarea></div>
            </details>
            <h4>{{ t('ordinalProbabilityPlot') }}</h4>
            <div class="form-field"><label for="ordinal-plot-variable">{{ t('ordinalPlotVariable') }}</label><select id="ordinal-plot-variable" v-model="ordinalPlotVariable"><option v-for="v in dataset.variables.filter(v => ordinalPredictorVariables.includes(v.id))" :key="v.id" :value="v.id">{{ v.label || v.name }}</option></select></div>
            <div class="form-grid two-columns"><div class="form-field"><label for="ordinal-plot-type">{{ t('ordinalPlotType') }}</label><select id="ordinal-plot-type" v-model="ordinalPlotType"><option value="prob">probability</option><option value="cum.prob">cumulative probability</option></select></div><div class="form-field"><label for="ordinal-plot-n">{{ t('ordinalPlotN') }}</label><input id="ordinal-plot-n" v-model.number="ordinalPlotN" type="number" min="2" step="1"></div></div>
            <div v-if="['number','integer'].includes(dataset.variables.find(v => v.id === ordinalPlotVariable)?.type)" class="form-grid two-columns"><div class="form-field"><label for="ordinal-plot-from">{{ t('ordinalPlotFrom') }}</label><input id="ordinal-plot-from" v-model="ordinalPlotFrom" type="number" step="any" :placeholder="t('automatic')"></div><div class="form-field"><label for="ordinal-plot-to">{{ t('ordinalPlotTo') }}</label><input id="ordinal-plot-to" v-model="ordinalPlotTo" type="number" step="any" :placeholder="t('automatic')"></div></div>
            <div class="form-field"><label for="ordinal-plot-at">{{ t('ordinalPlotAt') }}</label><textarea id="ordinal-plot-at" v-model="ordinalPlotAt" rows="2" spellcheck="false"></textarea><small>{{ t('ordinalPlotAtHint') }}</small></div>
            <p class="form-hint">{{ t('ordinalHint') }}</p>
          </template>
          <template v-else>
          <div class="form-field"><label for="outcome-variable">{{ t('dependent') }}</label><AnalysisVariablePicker id="outcome-variable" v-model="outcomeVariable" :variables="numericVariables" :dataset="dataset" :locale="locale" /></div>
          <div class="form-field"><label for="predictor-variable">{{ t('predictor') }}</label><AnalysisVariablePicker id="predictor-variable" v-model="predictorVariable" :variables="numericVariables" :dataset="dataset" :locale="locale" /></div>
          <div class="form-field"><label for="regression-confidence">{{ t('regressionConfidence') }}</label><input id="regression-confidence" v-model.number="regressionConfidence" type="number" min="0.001" max="0.999" step="any"></div>
          <div class="form-field"><label for="regression-weights">{{ t('regressionWeights') }}</label><select id="regression-weights" v-model="regressionWeights"><option value="">{{ t('none') }}</option><option v-for="v in numericVariables" :key="v.id" :value="v.id">{{ v.label || v.name }}</option></select></div>
          <div class="form-field"><label for="regression-na-action">{{ t('regressionNaAction') }}</label><select id="regression-na-action" v-model="regressionNaAction"><option value="omit">omit</option><option value="exclude">exclude</option><option value="fail">fail</option></select></div>
          <small class="field-hint">{{ t('regressionNaActionHint') }}</small>
          <div v-if="regressionFactorVariables.length" class="form-field regression-factor-options">
            <strong>{{ t('regressionFactorOptions') }}</strong>
            <small>{{ t('regressionFactorOptionsHint') }}</small>
            <div v-for="v in regressionFactorVariables" :key="v.id" class="regression-factor-option">
              <label :for="'regression-contrast-' + v.id">{{ v.label || v.name }} (v{{ dataset.variables.indexOf(v) + 1 }})</label>
              <select :id="'regression-contrast-' + v.id" v-model="regressionContrasts[v.id]"><option value="">{{ t('regressionDefaultContrast') }}</option><option value="contr.treatment">contr.treatment</option><option value="contr.sum">contr.sum</option><option value="contr.helmert">contr.helmert</option></select>
              <label :for="'regression-levels-' + v.id">{{ t('regressionLevels') }}</label>
              <input :id="'regression-levels-' + v.id" v-model="regressionLevels[v.id]" type="text" :placeholder="v.levels?.join(',') || ''">
              <small>{{ t('regressionLevelOrderHint') }}</small>
            </div>
          </div>
          <label class="checkbox-field"><input id="regression-intercept" v-model="regressionIntercept" type="checkbox" :disabled="Boolean(regressionFormula.trim())"> {{ t('regressionIntercept') }}</label>
          <div class="form-field"><label for="regression-formula">{{ t('formula') }}</label><textarea id="regression-formula" v-model="regressionFormula" rows="3" spellcheck="false"></textarea><small>{{ t('regressionFormulaHint') }}</small><div class="formula-aliases"><strong>{{ t('formulaAliases') }}</strong><span v-for="(v, index) in dataset.variables" :key="v.id">v{{ index + 1 }} = {{ v.label || v.name }}</span></div></div>
          <section class="regression-emm-options">
            <label class="checkbox-field"><input id="regression-emm-enabled" v-model="regressionEmmEnabled" type="checkbox"> {{ t('regressionEmmEnabled') }}</label>
            <template v-if="regressionEmmEnabled">
              <div class="form-field"><label for="regression-emm-variables">{{ t('regressionEmmVariables') }}</label><select id="regression-emm-variables" v-model="regressionEmmVariables" multiple :size="Math.min(4, Math.max(2, regressionFactorVariables.length))"><option v-for="v in regressionFactorVariables" :key="v.id" :value="v.id">{{ v.label || v.name }}</option></select><small>{{ t('regressionEmmVariablesHint') }}</small></div>
              <div class="form-field"><label for="regression-emm-by">{{ t('regressionEmmBy') }}</label><select id="regression-emm-by" v-model="regressionEmmByVariable"><option value="">{{ t('none') }}</option><option v-for="v in regressionFactorVariables.filter(v => !regressionEmmVariables.includes(v.id))" :key="v.id" :value="v.id">{{ v.label || v.name }}</option></select></div>
              <div class="form-grid two-columns">
                <div class="form-field"><label for="regression-emm-weights">{{ t('regressionEmmWeights') }}</label><select id="regression-emm-weights" v-model="regressionEmmWeights"><option v-for="value in ['equal','proportional','outer','cells','flat']" :key="value" :value="value">{{ value }}</option></select></div>
                <div class="form-field"><label for="regression-emm-level">{{ t('regressionEmmLevel') }}</label><input id="regression-emm-level" v-model.number="regressionEmmLevel" type="number" min="0.001" max="0.999" step="0.01"></div>
                <div class="form-field"><label for="regression-emm-type">{{ t('regressionEmmType') }}</label><select id="regression-emm-type" v-model="regressionEmmType"><option value="link">link</option><option value="response">response</option></select></div>
                <div class="form-field"><label for="regression-emm-adjust">{{ t('regressionEmmAdjust') }}</label><select id="regression-emm-adjust" v-model="regressionEmmAdjust"><option v-for="value in ['none','tukey','scheffe','sidak','bonferroni']" :key="value" :value="value">{{ value }}</option></select></div>
              </div>
              <label class="checkbox-field"><input id="regression-emm-comparisons" v-model="regressionEmmComparisons" type="checkbox"> {{ t('regressionEmmComparisons') }}</label>
              <details class="advanced-options"><summary>{{ t('advancedOptions') }}</summary>
                <div class="form-field"><label for="regression-emm-advanced-options">{{ t('regressionEmmAdvancedOptions') }}</label><textarea id="regression-emm-advanced-options" v-model="regressionEmmAdvancedOptionsJson" rows="3" spellcheck="false"></textarea><small>{{ t('regressionEmmAdvancedOptionsHint') }}</small></div>
              </details>
              <div v-if="regressionEmmComparisons" class="form-grid two-columns">
                <div class="form-field"><label for="regression-emm-comparison-adjust">{{ t('regressionEmmComparisonAdjust') }}</label><select id="regression-emm-comparison-adjust" v-model="regressionEmmComparisonAdjust"><option v-for="value in ['tukey','scheffe','sidak','bonferroni','holm','none']" :key="value" :value="value">{{ value }}</option></select></div>
                <div class="form-field"><label for="regression-emm-alpha">{{ t('regressionEmmAlpha') }}</label><input id="regression-emm-alpha" v-model.number="regressionEmmAlpha" type="number" min="0.001" max="0.999" step="0.01"></div>
              </div>
            </template>
          </section>
          </template>
        </template>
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