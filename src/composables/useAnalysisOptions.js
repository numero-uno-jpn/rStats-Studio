import { emptyTable } from '../services/count-table.js';
import { usedRows } from '../services/used-rows.js';
import { computed, ref, watch } from 'vue';

/**
 * State for every analysis option, moved out of App.vue unchanged.
 * The ref names are a persistence contract: they are the keys of saved Notebook
 * records (saved works in IndexedDB), project files and e2e assertions.
 * Do not rename them.
 */
export function useAnalysisOptions(dataset) {
  // Generated forms (src/generated/): the form state of each section `rs:<function name>`.
  const generatedForms = ref({});
  // The condition of an analysis on its rows: { section: expression } (services/analysis-rows.js).
  const analysisRowFilters = ref({});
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
  // Which observed status value means the event ('' until chosen; see services/event-coding.js).
  const survivalEventValue = ref('');
  const survivalGroupVariable = ref('group');
  const survivalFun = ref('surv');
  const survivalRho = ref(0);
  const survivalTrend = ref(false);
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
  const psTreatmentVariable = ref('');
  const psTreatedValue = ref('');
  const psCovariates = ref([]);
  const psTerms = ref([]);
  const psMethod = ref('match');
  const psMatchEstimand = ref('ATT');
  const psMatchRatio = ref(1);
  const psCaliper = ref(0.2);
  const psWeightEstimand = ref('ATE');
  const psWeightMethod = ref('glm');
  const psWeightLink = ref('logit');
  const psStabilize = ref(false);
  const psTrim = ref('0');
  const psTrimLower = ref(false);
  const psOutcomeType = ref('none');
  const psOutcomeVariable = ref('');
  const psBinaryVariable = ref('');
  const psBinaryEvent = ref('');
  const psTimeVariable = ref('');
  const psStatusVariable = ref('');
  const psStatusEvent = ref('');
  const psConfidence = ref(0.95);
  const didOutcomeVariable = ref('');
  const didGroupVariable = ref('');
  const didTreatedValue = ref('');
  const didTimeVariable = ref('');
  const didFirstTreated = ref('');
  const didCovariates = ref([]);
  const didClusterVariable = ref('');
  const didConfidence = ref(0.95);
  const coxTimeVariable = ref('followup');
  const coxStatusVariable = ref('event');
  const coxEventValue = ref('');
  const coxPredictorVariables = ref(['age']);
  const coxStrataVariable = ref('group');
  const coxFormula = ref('');
  const coxTies = ref('efron');
  const coxConfLevel = ref(0.95);
  const coxWeights = ref('');
  const coxRobust = ref(false);
  const coxZphTransform = ref('km');
  const coxZphGlobal = ref(true);
  const coxSurvivalProfiles = ref([]);
  const coxSurvivalConfType = ref('log');
  const coxSurvivalTimes = ref('');
  const coxSubgroupExposureVariable = ref('');
  const coxSubgroupVariables = ref([]);
  const coxChangeVariables = ref([]);
  const coxLevels = ref({});
  const glmSubgroupExposureVariable = ref('');
  const correlationAdjustVariables = ref([]);
  const glmErrors = ref('model'), glmClusterVariable = ref(''), glmTrialsVariable = ref(''), regressionErrors = ref('model'), regressionClusterVariable = ref('');
  const glmSubgroupVariables = ref([]);
  const glmResponseVariable = ref('score');
  const glmEventValue = ref('1');
  const glmPredictorVariables = ref(['age']);
  const glmFamily = ref('gaussian');
  const glmLink = ref('identity');
  const glmQuasiVariance = ref('constant');
  const glmTheta = ref(1);
  const glmPower = ref(0.5);
  const glmFormula = ref('');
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
  // The correction of the pooled estimate, apart from that of each study.
  const metaBinaryPooledAdd = ref(0.5), metaBinaryPooledTo = ref('none'), metaBinaryPooledDrop00 = ref(false);
  const metaModeratorVariable = ref('');
  // The moderators after the first one.
  const metaMoreModeratorVariables = ref([]);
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
  const spectrumSeriesVariables = ref([]);
  const spectrumMethod = ref('pgram'), spectrumFrequency = ref(12), spectrumTaper = ref(0.1), spectrumPad = ref(0), spectrumFast = ref(true), spectrumDemean = ref(false), spectrumDetrend = ref(true);
  const spectrumNaAction = ref('fail'), spectrumLogY = ref(false), spectrumCpgramEnabled = ref(true);
  const spectrumSmoothingMode = ref('spans'), spectrumSpans = ref('3,3'), spectrumKernelType = ref('modified.daniell'), spectrumKernelM = ref('1,1'), spectrumKernelR = ref(2), spectrumKernelCoefficients = ref('0.5,0.25');
  const spectrumArMethod = ref('yule-walker'), spectrumArOrder = ref(''), spectrumNFreq = ref(256);
  const forecastCompareDefaultMethods = ['meanf','rwf','naive','snaive','ses','holt','hw','thetaf','stlf','tslm'];
  const forecastCompareAvailableMethods = [...forecastCompareDefaultMethods,'ets','arima','auto-arima','croston','croston-sba','croston-sbj'];
  const forecastCompareModels = ref([...forecastCompareDefaultMethods]);
  const forecastCompareValueVariable = ref(''), forecastCompareOrderVariable = ref('');
  const forecastCompareFrequency = ref(12), forecastCompareHorizon = ref(3), forecastCompareInitialWindow = ref(30), forecastCompareLevel = ref(0.95);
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
  const tscvAutoD = ref(''), tscvAutoSeasonalD = ref(''), tscvAutoStartP = ref(2), tscvAutoStartQ = ref(2), tscvAutoStartSeasonalP = ref(1), tscvAutoStartSeasonalQ = ref(1);
  const tscvAlpha = ref(''), tscvBeta = ref(''), tscvGamma = ref(''), tscvPhi = ref('');
  const tscvAllowMultiplicativeTrend = ref(false), tscvOptCrit = ref('lik'), tscvNmse = ref(3), tscvBiasAdj = ref(false);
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
  const etsFrequency = ref(12), etsHorizon = ref(12), etsLevel = ref(0.95);
  const etsIc = ref('aicc'), etsLambda = ref('');
  const etsAlpha = ref(''), etsBeta = ref(''), etsGamma = ref(''), etsPhi = ref('');
  const etsAdditiveOnly = ref(false), etsAllowMultiplicativeTrend = ref(false), etsRestrict = ref(true);
  const etsOptCrit = ref('lik'), etsNmse = ref(3);
  const etsNpaths = ref(''), etsSeed = ref(''), etsForecastBiasAdj = ref(false);
  const arimaValueVariable = ref('');
  const arimaOrderVariable = ref('');
  const arimaP = ref(1), arimaD = ref(1), arimaQ = ref(0);
  const arimaSeasonalP = ref(0), arimaSeasonalD = ref(1), arimaSeasonalQ = ref(1);
  const arimaFrequency = ref(12), arimaHorizon = ref(12), arimaLevel = ref(0.95);
  const arimaMethod = ref('CSS-ML'), arimaIncludeMean = ref(true), arimaIncludeDrift = ref(false);
  const arimaLambda = ref('none'), arimaBiasAdj = ref(false);
  const arimaMode = ref('manual');
  const arimaSearchApproximation = ref('auto');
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
  // Of the subgroup, cumulative, influence and bias analyses.
  const metaPooledConfidence = ref(0.95);
  const metaExponentiate = ref(false);
  const metaPrediction = ref(true);
  const networkTreatment1Variable = ref('');
  const networkTreatment2Variable = ref('');
  const networkReferenceGroup = ref('');
  const networkConfidence = ref(0.95);
  const networkSmallValues = ref('desirable');
  const networkExponentiate = ref(false);
  const treatmentsIn = (rows) => {
    const a = dataset.value.variables.find((v) => v.id === networkTreatment1Variable.value);
    const b = dataset.value.variables.find((v) => v.id === networkTreatment2Variable.value);
    if (!a || !b) return [];
    return [...new Set(rows.flatMap((row) => [row[a.name], row[b.name]]).filter((value) => value !== null && value !== '').map(String))].sort();
  };
  const networkTreatments = computed(() => treatmentsIn(usedRows(dataset.value, analysisRowFilters.value['network-meta'])));
  // A reference that only the rows left out have stays chosen, and the run asks for another: none is put in its place unseen.
  const allNetworkTreatments = computed(() => treatmentsIn(dataset.value.rows));
  watch(allNetworkTreatments, (treatments) => {
    // Without the columns the choice is kept: it comes back when the deletion is undone.
    if (treatments.length && !treatments.includes(networkReferenceGroup.value)) networkReferenceGroup.value = treatments[0] ?? '';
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
  // The exact binomial test of one category ('' = no test).
  const frequencyGoodness = ref('none'), frequencyShares = ref('');
  const frequencyTestLevel = ref(''), frequencyTestProportion = ref(0.5), frequencyTestAlternative = ref('two.sided'), frequencyTestConfidence = ref(0.95), frequencyCiMethod = ref('wilson');
  const contingencyRowVariable = ref(''), contingencyColumnVariable = ref(''), contingencyTest = ref('auto'), contingencyPositive = ref(''), contingencyDisease = ref('');
  const contingencyAlternative = ref('two.sided'), contingencyConfidence = ref(0.95), contingencyPrevalence = ref(''), contingencyStrataVariable = ref('');
  const contingencyOddsMethod = ref('wald'), contingencyRatioMethod = ref('katz.log'), contingencyDifferenceMethod = ref('score');
  const descriptivesConfidence = ref(0.95);
  // Two columns of the data ('data') or a table typed by hand ('direct', services/count-table.js).
  const contingencySource = ref('data'), directTable = ref(emptyTable());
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
  const multivariateKmeansIterMax = ref(10), multivariateKmeansNstart = ref(25), multivariateSeed = ref('');
  const multivariateKmeansX = ref('age'), multivariateKmeansY = ref('score');
  const multivariateResponses = ref(['age', 'score']), multivariatePredictors = ref(['group']);
  const multivariateManovaTol = ref('1e-7'), multivariateManovaNaAction = ref('omit'), multivariateManovaIntercept = ref(false);
  const multivariateLdaGrouping = ref('group'), multivariateLdaPredictors = ref(['age', 'score']);
  const multivariateLdaTol = ref('1e-4'), multivariateLdaPrior = ref(''), multivariateLdaNaAction = ref('omit');
  const multivariateLdaDimen = ref(''), multivariateLdaCV = ref(false), multivariateLdaNewdata = ref('');
  const multivariateCaRows = ref('group'), multivariateCaColumns = ref('event');
  const multivariateCaNaAction = ref('omit'), multivariateCaDimensions = ref(1), multivariateCaCoordinateType = ref('symmetric');
  const multivariateCaSupRows = ref(''), multivariateCaSupColumns = ref(''), multivariateCaAxis1 = ref(1), multivariateCaAxis2 = ref('');
  const multivariateCanonicalFirst = ref([]), multivariateCanonicalSecond = ref([]);
  const multivariateMcaVariables = ref([]), multivariateMcaSupplementary = ref([]), multivariateMcaLambda = ref('adjusted'), multivariateMcaDimensions = ref(2);
  const multivariateMdsDimensions = ref(2), multivariateMdsDistance = ref('euclidean'), multivariateMdsMinkowskiP = ref(2), multivariateMdsAdd = ref(false), multivariateMdsXRet = ref(false);
  const method = ref('welch');
  const ttestMode = ref('independent');
  const pairedVariable = ref('');
  const ttestMu = ref(0);
  const ttestAlternative = ref('two.sided');
  const ttestConfidence = ref(0.95);
  const ttestSignedTests = ref(false);
  // The three forms for groups (services/group-choices.js). `auto`: a trend where the column of the groups has an order.
  const compareBy = ref('mean');
  const groupsGoal = ref('auto');
  const controlGroup = ref('');
  const controlTest = ref('dunn');
  const repeatedVariables = ref([]);
  const repeatedControl = ref('');
  const repeatedMeanPostHoc = ref('t');
  const repeatedRankPostHoc = ref('signed-rank');
  const repeatedAdjust = ref('holm');
  // Simultaneous intervals of the comparisons: those of Dunnett's test take seconds with many groups.
  const controlIntervals = ref(false), repeatedIntervals = ref(false);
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
  const regressionEmmType = ref('link');
  const regressionEmmAdjust = ref('none');
  const regressionEmmComparisons = ref(false);
  const regressionEmmComparisonAdjust = ref('tukey');
  const regressionEmmAlpha = ref(0.05);
  const regressionEmmAdvancedOptionsJson = ref('{}');
  // Formula name of a numeric column → the values the means are for, as typed: {"age":"45, 60"}.
  const regressionEmmAt = ref('{}');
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
  const ordinalConfidence = ref(0.95), ordinalCiMethod = ref('wald');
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
  const nonparametricTwoGroupTest = ref('brunner-munzel');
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
  const analysisOptionRefs = {
    generatedForms,
    analysisRowFilters,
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
    regressionEmmType,
    regressionEmmAdjust,
    regressionEmmComparisons,
    regressionEmmComparisonAdjust,
    regressionEmmAlpha,
    regressionEmmAdvancedOptionsJson,
    regressionEmmAt,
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
    ordinalConfidence, ordinalCiMethod,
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
    survivalEventValue,
    survivalGroupVariable,
    survivalFun,
    survivalRho,
    survivalTrend,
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
    coxEventValue,
    psTreatmentVariable,
    psTreatedValue,
    psCovariates,
    psTerms,
    psMethod,
    psMatchEstimand,
    psMatchRatio,
    psCaliper,
    psWeightEstimand,
    psWeightMethod,
    psWeightLink,
    psStabilize,
    psTrim,
    psTrimLower,
    psOutcomeType,
    psOutcomeVariable,
    psBinaryVariable,
    psBinaryEvent,
    psTimeVariable,
    psStatusVariable,
    psStatusEvent,
    psConfidence,
    didOutcomeVariable,
    didGroupVariable,
    didTreatedValue,
    didTimeVariable,
    didFirstTreated,
    didCovariates,
    didClusterVariable,
    didConfidence,
    coxPredictorVariables,
    coxStrataVariable,
    coxFormula,
    coxTies,
    coxConfLevel,
    coxWeights,
    coxRobust,
    coxZphTransform,
    coxZphGlobal,
    coxSurvivalProfiles,
    coxSurvivalConfType,
    coxSurvivalTimes,
    coxSubgroupExposureVariable,
    coxSubgroupVariables,
    coxChangeVariables,
    coxLevels,
    glmSubgroupExposureVariable,
    correlationAdjustVariables,
    glmErrors,
    glmClusterVariable,
    glmTrialsVariable,
    regressionErrors,
    regressionClusterVariable,
    glmSubgroupVariables,
    glmResponseVariable,
    glmEventValue,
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
    metaBinaryPooledAdd, metaBinaryPooledTo, metaBinaryPooledDrop00,
    metaModeratorVariable,
    metaMoreModeratorVariables,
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
    tscvAutoD, tscvAutoSeasonalD, tscvAutoStartP, tscvAutoStartQ, tscvAutoStartSeasonalP, tscvAutoStartSeasonalQ,
    tscvAlpha, tscvBeta, tscvGamma, tscvPhi, tscvAllowMultiplicativeTrend, tscvOptCrit, tscvNmse, tscvBiasAdj,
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
    arimaSearchApproximation,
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
    metaPooledConfidence,
    metaExponentiate,
    metaPrediction,
    networkTreatment1Variable,
    networkTreatment2Variable,
    networkReferenceGroup,
    networkConfidence,
    networkSmallValues,
    networkExponentiate,
    frequencyVariable, frequencyGoodness, frequencyShares, frequencyTestLevel, frequencyTestProportion, frequencyTestAlternative, frequencyTestConfidence, frequencyCiMethod,
    contingencyRowVariable, contingencyColumnVariable, contingencyTest, contingencyPositive, contingencyDisease, contingencyAlternative, contingencyConfidence, contingencyPrevalence, contingencyStrataVariable, contingencyOddsMethod, contingencyRatioMethod, contingencyDifferenceMethod, contingencySource, directTable,
    descriptivesConfidence,
    multivariateMethod, multivariateVariables, multivariateCenter, multivariateScale, multivariateRank, multivariateTol,
    multivariatePC1, multivariatePC2, multivariatePlotScale, multivariatePcBiplot, multivariateDistance, multivariateMinkowskiP, multivariateLinkage,
    multivariateClusters, multivariateHeight, multivariateMembers, multivariateLabelVariable, multivariateHang, multivariateDiag, multivariateUpper, multivariateSilhouette,
    multivariateKmeansCenters, multivariateKmeansAlgorithm, multivariateKmeansIterMax, multivariateKmeansNstart, multivariateSeed, multivariateKmeansX, multivariateKmeansY,
    multivariateResponses, multivariatePredictors, multivariateManovaTol, multivariateManovaNaAction, multivariateManovaIntercept,
    multivariateLdaGrouping, multivariateLdaPredictors, multivariateLdaTol, multivariateLdaPrior, multivariateLdaNaAction, multivariateLdaDimen, multivariateLdaCV, multivariateLdaNewdata,
    multivariateCaRows, multivariateCaColumns, multivariateCaNaAction, multivariateCaDimensions, multivariateCaCoordinateType, multivariateCaSupRows, multivariateCaSupColumns, multivariateCaAxis1, multivariateCaAxis2,
    multivariateCanonicalFirst, multivariateCanonicalSecond, multivariateMcaVariables, multivariateMcaSupplementary, multivariateMcaLambda, multivariateMcaDimensions,
    multivariateMdsDimensions, multivariateMdsDistance, multivariateMdsMinkowskiP, multivariateMdsAdd, multivariateMdsXRet,
    method,
    ttestMode,
    pairedVariable,
    ttestMu,
    ttestAlternative,
    ttestConfidence,
    ttestSignedTests,
    compareBy,
    groupsGoal,
    controlGroup,
    controlTest,
    repeatedVariables,
    repeatedControl,
    repeatedMeanPostHoc,
    repeatedRankPostHoc,
    repeatedAdjust, controlIntervals, repeatedIntervals,
    anovaVarEqual,
    anovaPostHoc,
    correlationMethod,
    correlationAlternative,
    correlationConfidence,
    correlationExact,
    correlationContinuity,
    nonparametricTwoGroupTest,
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
  // The settings as they start, for "back to the defaults" (components/fields/MoreOptions.vue). Not saved.
  const analysisOptionDefaults = Object.fromEntries(Object.entries(analysisOptionRefs).map(([name, control]) => [name, JSON.parse(JSON.stringify(control.value ?? null))]));
  const analysisSpecRevision = ref(0);
  watch(
    () => Object.values(analysisOptionRefs).map((control) => control.value),
    () => { analysisSpecRevision.value += 1; },
    { deep: true, flush: 'sync' },
  );
  return {
    ...analysisOptionRefs,
    analysisOptionRefs,
    analysisOptionDefaults,
    analysisSpecRevision,
    forecastCompareDefaultMethods,
    forecastCompareAvailableMethods,
    etsModelChoices,
    networkTreatments,
    glmLinkChoicesByFamily,
    glmLinkChoices,
  };
}
