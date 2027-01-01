// Which setting of a function each field of the dedicated screens is: the choices, the range and the default of the field come
// from the definition of the function (rstats-ui), not from the screen. scripts/engine-settings.mjs reads them into
// engine-definitions.js; the fields look themselves up by the name of their setting (components/fields/use-option.js).
//   'fn.path'                  the field is that setting: same values, same default
//   { of: 'fn.path', own }     the field asks it in other words ("automatic / yes / no"); `own` says how
//   { of: 'fn.path', starts }  same values, but Studio starts with another one; `starts` says why
//   { …, basic: true }          in sight, where the definition alone would fold it (DRAWN)
//   { of: 'fn.path', away, why }  choices that the screen does not offer, and why
// tests/engine-settings.test.js finds a field that differs from its definition, and a setting of a function that has neither a
// field nor a reason in LEFT_OUT.
const COUNTS = 'Tests for binary outcomes need the counts of every study, which this screen does not have';
const auto = 'automatic / yes / no';
const ownWords = 'automatic / exact / approximate';
const wider = 'a search within a cross-validation is repeated at every origin: a smaller one';

export const ENGINE_SETTINGS = {
  // Two groups
  method: { of: 'tTest.varEqual', own: 'Welch / Student' },
  ttestMu: 'tTest.mu', ttestAlternative: 'tTest.alternative', ttestConfidence: 'tTest.confLevel',
  anovaVarEqual: 'onewayTest.varEqual',
  nonparametricAlternative: 'wilcoxTest.alternative', nonparametricConfLevel: 'wilcoxTest.confLevel', nonparametricMu: 'wilcoxTest.mu',
  nonparametricConfInt: 'wilcoxTest.confInt', nonparametricExact: { of: 'wilcoxTest.exact', own: ownWords }, nonparametricCorrect: { of: 'wilcoxTest.correct', own: 'automatic, too' },
  nonparametricTolRoot: 'wilcoxTest.tolRoot', nonparametricAdjust: { of: 'kwAllPairsDunnTest.pAdjustMethod', own: 'automatic, too, and what each comparison allows' }, nonparametricNemenyiDist: { of: 'kwAllPairsNemenyiTest.dist', own: 'the two distributions' },
  // Tables
  frequencyTestProportion: 'binomTest.p', frequencyTestAlternative: 'binomTest.alternative', frequencyTestConfidence: 'binomTest.confLevel', frequencyCiMethod: 'binomCI.method',
  contingencyAlternative: 'fisherTest.alternative', contingencyConfidence: 'fisherTest.confLevel', contingencyPrevalence: 'diagnosticTests.prevalence',
  contingencyOddsMethod: { of: 'oddsRatio.method', starts: 'the odds ratio of the table itself' }, contingencyRatioMethod: 'binomRatioCI.method', contingencyDifferenceMethod: { of: 'binomDiffCI.method', starts: 'good with few rows, too' },
  descriptivesConfidence: 'tTest.confLevel',
  // Two columns
  correlationMethod: 'corTest.method', correlationAlternative: 'corTest.alternative', correlationConfidence: 'corTest.confLevel',
  correlationExact: { of: 'corTest.exact', own: ownWords, choices: ['auto', 'exact', 'approximate'] }, correlationContinuity: 'corTest.continuity',
  blandAltmanMode: { of: 'blandAltman.mode', basic: true }, blandAltmanConfLevel: 'blandAltman.confLevel', blandAltmanTwo: 'blandAltman.two', blandAltmanCiMethod: { of: 'blandAltman.ciMethod', own: 'the two methods', choices: ['package', 'exact'], basic: true },
  // Regression
  regressionConfidence: 'confint.level', regressionNaAction: 'lm.naAction', regressionIntercept: 'lm.intercept', regressionWeights: 'lm.weights',
  regressionContrasts: 'lm.contrasts', regressionLevels: 'lm.levels',
  regressionEmmType: { of: 'emmSummary.type', starts: 'the scale of the model, as the coefficients beside them' }, regressionEmmAdjust: { of: 'emmSummary.adjust', own: 'the usual corrections' },
  regressionEmmWeights: { of: 'emmeans.weights', own: 'the usual weights' }, regressionEmmAt: 'emmeans.at', regressionEmmByVariable: 'emmeans.by',
  ordinalMethod: 'polr.method', ordinalWeights: 'polr.weights', ordinalOffset: 'polr.offset', ordinalStart: 'polr.start', ordinalContrasts: 'polr.contrasts', ordinalLevels: 'polr.levels',
  ordinalMaxit: 'polr.maxit', ordinalReltol: 'polr.reltol', ordinalConfidence: 'polrConfint.level', ordinalCiMethod: { of: 'polrConfint.method', starts: 'the profile takes seconds' }, ordinalNaAction: 'polr.naAction',
  glmFamily: { of: 'glm.family', own: 'the families, with quasi as one of them' }, glmLink: { of: 'glm.link', own: 'the links of the family' }, glmWeights: 'glm.weights', glmOffset: 'glm.offset', glmNaAction: 'glm.naAction',
  glmStart: 'glm.start', glmEpsilon: 'glm.epsilon', glmMaxit: 'glm.maxit', glmFactorContrast: { of: 'glm.contrasts', own: 'one for all categories' }, glmLevels: 'glm.levels',
  glmConfidence: 'glmConfint.level', glmConfintTest: 'glmConfint.test',
  // Survival
  survivalGroupVariable: 'survfit.group', survivalStartVariable: 'survfit.start', survivalIdVariable: 'survfit.id', survivalWeightsVariable: 'survfit.weights',
  survivalCtype: 'survfit.ctype', survivalStype: 'survfit.stype', survivalRobust: { of: 'survfit.robust', own: auto }, survivalRmean: { of: 'survfit.rmean', own: 'the kinds, and a time of its own' },
  survivalConfType: 'survfit.confType', survivalConfInt: 'survfit.confInt', survivalScale: 'survfit.scale', survivalRho: 'survdiff.rho',
  coxTies: 'coxph.ties', coxLevels: 'coxph.levels', coxWeights: 'coxph.weights', coxConfLevel: 'coxph.confLevel', coxRobust: 'coxph.robust', coxStrataVariable: 'coxph.strata',
  coxZphTransform: { of: 'coxZph.transform', own: 'the named ones' }, coxZphGlobal: 'coxZph.global',
  coxSurvivalProfiles: 'survfitCoxph.newdata', coxSurvivalConfType: 'survfitCoxph.confType', coxSurvivalTimes: 'survfitCoxph.times',
  cumincGroupVariable: 'cuminc.group', cumincStrataVariable: 'cuminc.strata', cumincRho: 'cuminc.rho', cumincCencode: { of: 'cuminc.cencode', own: 'a category of the column' },
  // Meta-analysis
  metaTauMethod: 'metagen.methodTau', metaRandomCiMethod: 'metagen.methodRandomCi', metaTauCiMethod: 'metagen.methodTauCi', metaConfidence: 'metagen.level', metaPooledConfidence: 'metagen.levelMa', metaStudyVariable: 'metagen.studlab',
  metaBiasMethod: { of: 'metabias.method', away: ['Harbord', 'Peters'], why: COUNTS },
  metaBinaryMeasure: 'rmaMh.measure', metaBinaryCorrect: 'rmaMh.correct', metaBinaryAdd: 'rmaMh.add', metaBinaryTo: 'rmaMh.to', metaBinaryDrop00: 'rmaMh.drop00',
  metaBinaryLevel: { of: 'rmaMh.level', own: 'a share, not a percentage' },
  metaBinaryPooledAdd: { of: 'rmaMh.add', own: 'the second of the two values' }, metaBinaryPooledTo: { of: 'rmaMh.to', own: 'the second of the two values' }, metaBinaryPooledDrop00: { of: 'rmaMh.drop00', own: 'the second of the two values' },
  networkReferenceGroup: 'netmeta.referenceGroup', networkConfidence: 'netmeta.levelMa', networkSmallValues: 'netrank.smallValues',
  // Quality
  qualityQccType: { of: 'qcc.type', own: 'the charts for the subgroups that are chosen' }, qualityCenter: 'qcc.center', qualityStdDev: { of: 'qcc.stdDev', own: 'the estimates of the chart' }, qualityLimits: 'qcc.limits', qualityNSigmas: 'qcc.nsigmas', qualityConfidenceLevel: 'qcc.confidenceLevel',
  qualityRunLength: 'qcc.runLength', qualityK: 'qcc.k', qualitySizeVariable: 'qcc.sizes', qualityNewDataVariable: 'qcc.newdata', qualityNewSizeVariable: 'qcc.newsizes',
  qualityTarget: 'processCapability.target', qualityCapabilityConfidence: 'processCapability.confidenceLevel',
  qualityHeadStart: 'cusum.headStart', qualityDecisionInterval: 'cusum.decisionInterval', qualitySeShift: 'cusum.seShift', qualityLambda: 'ewma.lambda',
  // Propensity scores
  psMatchEstimand: { of: 'match.estimand', away: ['ATE'], why: 'one person can then be in two pairs, and no test of the pairs would hold: weighting has it' },
  psMatchRatio: 'match.M', psCaliper: { of: 'match.caliper', starts: '0.2, the width that Austin (2011) recommends' },
  psWeightEstimand: 'weightit.estimand', psWeightMethod: { of: 'weightit.method', away: ['ps'], why: 'another name of the regression model' }, psWeightLink: 'weightit.link', psStabilize: 'weightit.stabilize',
  psTrim: { of: 'trimWeights.at', own: 'the share of the weights that is lowered' }, psTrimLower: 'trimWeights.lower', psConfidence: 'coefci.level', didConfidence: 'coefci.level',
  // Multivariate
  multivariateCenter: 'prcomp.center', multivariateScale: 'prcomp.scale', multivariateRank: 'prcomp.rank', multivariateTol: 'prcomp.tol',
  multivariateDistance: 'dist.method', multivariateMinkowskiP: 'dist.p', multivariateDiag: 'dist.diag', multivariateUpper: 'dist.upper', multivariateLabelVariable: 'dist.labels',
  multivariateLinkage: 'hclust.method', multivariateMembers: 'hclust.members', multivariateClusters: 'cutree.k', multivariateHeight: 'cutree.h',
  multivariateKmeansAlgorithm: 'kmeans.algorithm', multivariateKmeansIterMax: 'kmeans.iterMax', multivariateKmeansNstart: 'kmeans.nstart',
  multivariateMdsDimensions: 'cmdscale.k', multivariateMdsAdd: 'cmdscale.add', multivariateMdsXRet: 'cmdscale.xRet',
  multivariateCaDimensions: 'ca.nd', multivariateCaSupRows: 'ca.suprow', multivariateCaSupColumns: 'ca.supcol',
  multivariateMcaLambda: { of: 'mjca.lambda', away: ['JCA'], why: 'the engine does not have it' }, multivariateMcaDimensions: { of: 'mjca.nd', starts: 'the two axes of the map' },
  multivariateManovaTol: 'manova.tol', multivariateManovaNaAction: 'manova.naAction',
  // Time series
  stationAlpha: 'ndiffs.alpha', stationDTest: 'ndiffs.test', stationDType: 'ndiffs.type', stationDMax: 'ndiffs.maxD', stationFrequency: 'nsdiffs.frequency', stationDSeasonalTest: 'nsdiffs.test', stationDSeasonalMax: 'nsdiffs.maxD',
  decompFrequency: { of: 'stl.frequency', own: 'also 1, for a series without seasons (mstl)' }, decompSWindow: 'stl.sWindow', decompSDegree: 'stl.sDegree', decompTWindow: 'stl.tWindow', decompTDegree: 'stl.tDegree', decompLWindow: 'stl.lWindow',
  decompLDegree: { of: 'stl.lDegree', own: 'automatic, too' }, decompSJump: 'stl.sJump', decompTJump: 'stl.tJump', decompLJump: 'stl.lJump', decompRobust: 'stl.robust', decompInner: 'stl.inner', decompOuter: 'stl.outer',
  spectrumFrequency: { of: 'specPgram.frequency', starts: 'a year of months, as in the other analyses of a series' }, spectrumTaper: 'specPgram.taper', spectrumPad: 'specPgram.pad', spectrumFast: 'specPgram.fast', spectrumDemean: 'specPgram.demean', spectrumDetrend: 'specPgram.detrend',
  spectrumNaAction: 'specPgram.naAction', spectrumSpans: 'specPgram.spans', spectrumKernelType: { of: 'specPgram.kernel.name', own: 'the kernels by name' }, spectrumKernelM: 'specPgram.kernel.m', spectrumKernelCoefficients: 'specPgram.kernel.coef',
  spectrumArMethod: 'specAr.method', spectrumArOrder: 'specAr.order', spectrumNFreq: { of: 'specAr.nFreq', starts: 'enough points for the figure' },
  arimaP: { of: 'forecastArima.order', own: 'one of the three orders' }, arimaD: { of: 'forecastArima.order', own: 'one of the three orders' }, arimaQ: { of: 'forecastArima.order', own: 'one of the three orders' },
  arimaSeasonalP: { of: 'forecastArima.seasonal', own: 'one of the three orders' }, arimaSeasonalD: { of: 'forecastArima.seasonal', own: 'one of the three orders' }, arimaSeasonalQ: { of: 'forecastArima.seasonal', own: 'one of the three orders' },
  arimaFrequency: { of: 'forecastArima.frequency', starts: 'a year of months' }, arimaMethod: 'forecastArima.method', arimaIncludeMean: 'forecastArima.includeMean', arimaIncludeDrift: 'forecastArima.includeDrift',
  arimaIncludeConstant: { of: 'forecastArima.includeConstant', own: auto }, arimaLambda: { of: 'forecastArima.lambda', own: 'none / automatic' }, arimaBiasAdj: 'forecastArima.biasadj',
  arimaHorizon: 'forecastFromArima.h', arimaLevel: { of: 'forecastFromArima.level', own: 'the usual levels' },
  arimaAutoD: 'autoArima.d', arimaAutoSeasonalD: 'autoArima.D', arimaMaxP: 'autoArima.maxP', arimaMaxQ: 'autoArima.maxQ', arimaMaxSeasonalP: 'autoArima.maxSeasonalP', arimaMaxSeasonalQ: 'autoArima.maxSeasonalQ',
  arimaMaxOrder: 'autoArima.maxOrder', arimaMaxD: 'autoArima.maxD', arimaMaxSeasonalD: 'autoArima.maxSeasonalD', arimaStartP: 'autoArima.startP', arimaStartQ: 'autoArima.startQ',
  arimaStartSeasonalP: 'autoArima.startSeasonalP', arimaStartSeasonalQ: 'autoArima.startSeasonalQ', arimaStationary: 'autoArima.stationary', arimaSeasonal: 'autoArima.seasonal', arimaIc: 'autoArima.ic',
  arimaStepwise: 'autoArima.stepwise', arimaNmodels: 'autoArima.nmodels', arimaApproximation: 'autoArima.approximation', arimaSearchApproximation: { of: 'autoArima.approximation', own: auto },
  arimaAllowDrift: 'autoArima.allowdrift', arimaAllowMean: 'autoArima.allowmean', arimaTest: 'autoArima.test', arimaSeasonalTest: 'autoArima.seasonalTest', arimaAlpha: 'autoArima.alpha',
  etsFrequency: { of: 'ets.frequency', starts: 'a year of months' }, etsModel: { of: 'ets.model', own: 'the models that fit the limits' }, etsDamped: { of: 'ets.damped', own: auto }, etsAlpha: 'ets.alpha', etsBeta: 'ets.beta', etsGamma: 'ets.gamma', etsPhi: 'ets.phi',
  etsAdditiveOnly: 'ets.additiveOnly', etsAllowMultiplicativeTrend: 'ets.allowMultiplicativeTrend', etsRestrict: 'ets.restrict', etsIc: 'ets.ic', etsLambda: 'ets.lambda', etsNmse: 'ets.nmse', etsOptCrit: 'ets.optCrit',
  etsHorizon: 'forecastEts.h', etsLevel: { of: 'forecastEts.level', own: 'the usual levels' }, etsNpaths: 'forecastEts.npaths', etsSeed: 'forecastEts.seed', etsForecastBiasAdj: 'forecastEts.biasadj',
  tscvHorizon: { of: 'tsCV.h', starts: 'more than the next value' }, tscvFrequency: { of: 'ets.frequency', starts: 'a year of months' }, tscvModel: { of: 'ets.model', own: 'the models that fit the limits' }, tscvDamped: { of: 'ets.damped', own: auto }, tscvIc: 'ets.ic',
  tscvAlpha: 'ets.alpha', tscvBeta: 'ets.beta', tscvGamma: 'ets.gamma', tscvPhi: 'ets.phi', tscvAdditiveOnly: 'ets.additiveOnly', tscvAllowMultiplicativeTrend: 'ets.allowMultiplicativeTrend', tscvRestrict: 'ets.restrict', tscvNmse: 'ets.nmse', tscvOptCrit: 'ets.optCrit',
  tscvLambda: { of: 'ets.lambda', own: 'none, automatic or a number' }, tscvBiasAdj: 'forecastArima.biasadj',
  tscvArimaMethod: 'forecastArima.method', tscvIncludeMean: 'forecastArima.includeMean', tscvIncludeDrift: 'forecastArima.includeDrift',
  tscvAutoD: 'autoArima.d', tscvAutoSeasonalD: 'autoArima.D', tscvAutoStartP: 'autoArima.startP', tscvAutoStartQ: 'autoArima.startQ', tscvAutoStartSeasonalP: 'autoArima.startSeasonalP', tscvAutoStartSeasonalQ: 'autoArima.startSeasonalQ',
  tscvAutoIc: 'autoArima.ic', tscvAutoStepwise: 'autoArima.stepwise', tscvAutoNmodels: { of: 'autoArima.nmodels', starts: wider }, tscvAutoApproximation: { of: 'autoArima.approximation', starts: wider },
  tscvAutoMaxP: { of: 'autoArima.maxP', starts: wider }, tscvAutoMaxQ: { of: 'autoArima.maxQ', starts: wider }, tscvAutoMaxSeasonalP: { of: 'autoArima.maxSeasonalP', starts: wider }, tscvAutoMaxSeasonalQ: { of: 'autoArima.maxSeasonalQ', starts: wider },
  tscvAutoMaxOrder: { of: 'autoArima.maxOrder', starts: wider }, tscvAutoMaxD: 'autoArima.maxD', tscvAutoMaxSeasonalD: 'autoArima.maxSeasonalD', tscvAutoTest: 'autoArima.test', tscvAutoSeasonalTest: 'autoArima.seasonalTest',
  tscvAutoAlpha: 'autoArima.alpha', tscvAutoStationary: 'autoArima.stationary', tscvAutoAllowMean: 'autoArima.allowmean', tscvAutoAllowDrift: 'autoArima.allowdrift',
  forecastCompareAlternative: 'dmTest.alternative', forecastComparePower: 'dmTest.power', forecastCompareDrift: 'rwf.drift', forecastCompareSesInitial: 'ses.initial', forecastCompareSesAlpha: 'ses.alpha',
  forecastCompareHoltInitial: 'holt.initial', forecastCompareHoltDamped: 'holt.damped', forecastCompareHoltExponential: 'holt.exponential', forecastCompareHwInitial: 'hw.initial', forecastCompareHwSeasonal: 'hw.seasonal', forecastCompareHwDamped: 'hw.damped',
  forecastCompareTslmTrend: 'tslm.trend', forecastCompareTslmSeason: 'tslm.season', forecastCompareCrostonAlpha: 'croston.alpha', forecastCompareXregVariables: 'forecastArima.xreg', forecastCompareFutureXreg: 'forecastFromArima.xreg',
};

/** The functions whose settings are drawn by components/fields/EngineFields.vue: which fields there are, their kind and their place come from the definition. */
export const DRAWN = ['corTest', 'blandAltman'];

/** Choices of the definitions that are another spelling of one that is there. */
export const SPELLINGS = ['two', 'l', 'g', 'fdr'];

const FORMULA = 'Chosen as a column, and written into the formula or the data';
const GIVEN = 'Filled in from the data and the other fields';
const TUNING = 'For the calculation itself: “Open with all settings” has it';
/** Settings of the functions behind the dedicated screens that have no field, and why. */
export const LEFT_OUT = {
  'binomCI.confLevel': 'The same field as for the exact test', 'binomCI.sides': 'Intervals with two ends',
  'tTest.paired': 'The first question of the screen', 'tTest.naAction': GIVEN, 'onewayTest.naAction': GIVEN, 'kruskalTest.naAction': GIVEN, 'corTest.naAction': GIVEN, 'wilcoxTest.naAction': GIVEN, 'wilcoxTest.digitsRank': TUNING,
  'gamesHowellTest.levels': GIVEN, 'tukeyTest.levels': GIVEN, 'wilcoxTest.levels': GIVEN, 'wilcoxTest.paired': 'The screen compares separate groups', 'tTest.levels': GIVEN,
  'brunnerMunzelTest.alternative': 'The same field as for the Wilcoxon test', 'brunnerMunzelTest.confLevel': 'The same field as for the Wilcoxon test',
  'kwAllPairsDunnTest.levels': GIVEN, 'kwAllPairsConoverTest.levels': GIVEN, 'kwAllPairsNemenyiTest.levels': GIVEN, 'kwAllPairsConoverTest.pAdjustMethod': 'The same field as for Dunn’s test',
  'chisqTest.correct': 'Part of the chosen test', 'chisqTest.nMinus1': 'Part of the chosen test', 'chisqTest.p': 'For one row of counts', 'chisqTest.rescaleP': 'For one row of counts',
  'chisqTest.simulatePValue': 'Fisher’s test is there for small counts', 'chisqTest.B': 'Fisher’s test is there for small counts', 'chisqTest.levels': GIVEN,
  'fisherTest.confInt': 'Always given', 'fisherTest.or': 'Equality is what is tested', 'fisherTest.simulatePValue': 'Decided by the size of the table', 'fisherTest.B': 'Decided by the size of the table', 'fisherTest.midp': 'Part of the chosen test',
  'boschlooTest.alternative': 'The same field as for Fisher’s test', 'boschlooTest.tsmethod': TUNING, 'lblTest.alternative': 'The same field as for Fisher’s test', 'lblTest.rowScores': 'The order of the categories', 'lblTest.colScores': 'The order of the categories',
  'propTrendTest.score': 'The order of the categories', 'mcnemarTest.correct': 'Off: with it real changes are easily missed', 'mcnemarTest.levels': GIVEN, 'kappa2.weight': 'Part of the chosen test', 'kappa2.levels': GIVEN,
  'diagnosticTests.method': TUNING, 'diagnosticTests.confLevel': 'The same field as for Fisher’s test', 'oddsRatio.confLevel': 'The same field as for Fisher’s test', 'binomRatioCI.confLevel': 'The same field as for Fisher’s test', 'binomRatioCI.sides': 'Intervals with two ends', 'binomDiffCI.confLevel': 'The same field as for Fisher’s test', 'binomDiffCI.sides': 'Intervals with two ends',
  'emmeans.adjust': 'Asked for the intervals', 'emmeans.covReduce': 'The mean, or the values that are typed', 'emmeans.covKeep': TUNING, 'emmeans.nuisance': TUNING, 'emmeans.wtNuis': TUNING, 'emmeans.offset': 'A linear model of this screen has none',
  'emmeans.lmerDf': 'For mixed models', 'emmeans.df': TUNING, 'emmeans.type': 'Asked for the intervals', 'emmeans.regrid': TUNING, 'emmeans.multName': 'For models with several outcomes', 'emmeans.mode': 'For ordinal models', 'emmeans.rescale': 'For ordinal models',
  'emmeans.nesting': TUNING, 'emmeans.sigma': TUNING, 'emmeans.biasAdjust': TUNING, 'emmeans.multLevs': 'For models with several outcomes', 'emmeans.counterfactuals': TUNING,
  'survfitCoxph.confInt': 'The level of the hazard ratios',
  'emmSummary.level': 'The level of the coefficients', 'emmSummary.infer': 'Intervals; the comparisons are in the figure', 'emmSummary.by': 'Asked for the means', 'emmSummary.null': 'No test of a single mean', 'emmSummary.side': 'No test of a single mean', 'emmSummary.delta': 'No test of a single mean',
  'emmSummary.df': TUNING, 'emmSummary.crossAdjust': TUNING, 'emmSummary.biasAdjust': TUNING, 'emmSummary.sigma': TUNING,
  'glm.intercept': FORMULA, 'glmConfint.parm': 'All coefficients',
  'survfit.cluster': 'In the form of the function; the curves of matched pairs do not change with it',
  'survfit.levels': GIVEN, 'survfit.naAction': GIVEN, 'survfit.newdata': 'For the curves of a Cox model', 'survfit.times': 'The curve gives every time', 'survdiff.levels': GIVEN,
  'coxph.start': FORMULA, 'coxph.id': TUNING, 'coxph.init': TUNING, 'coxph.control.eps': TUNING, 'coxph.control.iterMax': TUNING, 'coxph.control.tolerChol': TUNING, 'coxph.control.tolerInf': TUNING, 'coxph.control.timefix': TUNING,
  'coxph.nocenter': TUNING, 'coxph.cluster': FORMULA, 'coxph.levels': GIVEN, 'coxph.tt': 'Needs a function', 'coxph.contrasts': TUNING, 'coxph.naAction': GIVEN, 'coxZph.terms': 'By coefficient', 'coxZph.collapseTerms': 'By term',
  ...Object.fromEntries(['confLevel', 'weights', 'ties', 'init', 'control.eps', 'control.iterMax', 'control.tolerChol', 'control.tolerInf', 'control.timefix', 'nocenter', 'robust', 'levels'].map((name) => [`survfitCoxph.${name}`, 'That of the model'])),
  'survfitCoxph.scale': 'Times stay in the unit of the data', 'survfitCoxph.start': FORMULA, 'survfitCoxph.strata': FORMULA,
  'cuminc.levels': GIVEN,
  'svyglm.weights': GIVEN, 'svyglm.family': 'Follows the kind of outcome', 'svyglm.link': 'Follows the kind of outcome', 'svyglm.levels': GIVEN, 'svyglm.epsilon': TUNING, 'svyglm.maxit': TUNING,
  ...Object.fromEntries(['type', 'cadjust', 'multi0', 'fix', 'sandwich'].map((name) => [`vcovCL.${name}`, TUNING])), 'vcovCL.cluster': GIVEN,
  'coefci.parm': 'Only the treatment', 'coefci.vcov': GIVEN, 'coefci.df': GIVEN,
  'clogit.levels': GIVEN, 'clogit.confLevel': 'The same field as for the main comparison', 'clogit.method': TUNING, 'clogit.control.eps': TUNING, 'clogit.control.iterMax': TUNING,
  'mantelhaenTest.alternative': 'Two-sided, as the other comparisons', 'mantelhaenTest.correct': TUNING, 'mantelhaenTest.exact': TUNING, 'mantelhaenTest.confLevel': 'The same field as for the main comparison',
  'match.levels': GIVEN, 'weightit.levels': GIVEN, 'trimWeights.levels': GIVEN, 'trimWeights.treat': GIVEN,
  'balTab.match': GIVEN, 'balTab.weightit': GIVEN, 'balTab.weights': GIVEN, 'balTab.estimand': GIVEN, 'balTab.levels': GIVEN, 'balTab.binary': 'Standardized, as the note below the table says',
  'metagen.levelPredict': 'With the confidence level', 'metagen.levelHetstat': 'With the confidence level', 'metagen.sm': 'The effect is what the column holds',
  'metabias.counts.e1': COUNTS, 'metabias.counts.n1': COUNTS, 'metabias.counts.e2': COUNTS, 'metabias.counts.n2': COUNTS,
  ...Object.fromEntries(['x1i', 't1i', 'x2i', 't2i', 'ai', 'bi', 'ci', 'di', 'n1i', 'n2i', 'slab'].map((name) => [`rmaMh.${name}`, FORMULA])),
  'netmeta.sm': 'The effect is what the column holds', 'netmeta.level': 'With the confidence level', 'netmeta.levelPredict': 'With the confidence level', 'netmeta.tau2': TUNING, 'netrank.random': 'Follows the model that is shown',
  'qcc.labels': GIVEN, 'qcc.newlabels': GIVEN, 'processCapability.stdDev': 'That of the chart', 'processCapability.nsigmas': 'That of the chart',
  ...Object.fromEntries(['cusum', 'ewma'].flatMap((fn) => ['sizes', 'center', 'stdDev', 'newdata', 'newsizes', ...(fn === 'ewma' ? ['nsigmas'] : [])].map((name) => [`${fn}.${name}`, 'That of the Shewhart chart, or one value a row']))),
  'nsdiffs.frequency': GIVEN, 'mstl.frequency': 'The same field as for one season', 'mstl.sWindow': 'The same field as for one season', 'mstl.robust': 'The same field as for one season',
  'specAr.frequency': 'The same field as for the periodogram',
  'forecastArima.xreg': 'Other series: in the forecast comparison', 'forecastArima.xregNames': GIVEN, 'autoArima.frequency': 'The same field as for given orders', 'autoArima.lambda': 'The same field as for given orders', 'autoArima.biasadj': 'The same field as for given orders',
  'autoArima.xreg': 'Other series: in the forecast comparison', 'autoArima.xregNames': GIVEN, 'forecastFromArima.biasadj': 'That of the model', 'ets.biasadj': 'Asked for the forecast',
};

/** The functions behind each dedicated screen whose settings are compared with its fields. */
export const FUNCTIONS_OF_SCREENS = {
  groups: ['tTest', 'onewayTest', 'gamesHowellTest', 'tukeyTest', 'brunnerMunzelTest', 'wilcoxTest', 'kruskalTest', 'kwAllPairsDunnTest', 'kwAllPairsConoverTest', 'kwAllPairsNemenyiTest'], 'one-sample': ['tTest'],
  frequencies: ['binomTest', 'binomCI'], contingency: ['chisqTest', 'fisherTest', 'boschlooTest', 'lblTest', 'propTrendTest', 'mcnemarTest', 'kappa2', 'diagnosticTests', 'oddsRatio', 'binomRatioCI', 'binomDiffCI'],
  correlation: ['corTest'], 'bland-altman': ['blandAltman'], regression: ['lm', 'confint', 'emmeans', 'emmSummary', 'polr'], glm: ['glm', 'glmConfint'],
  survival: ['survfit', 'survdiff'], coxph: ['coxph', 'coxZph', 'survfitCoxph'], cuminc: ['cuminc'], propensity: ['match', 'weightit', 'trimWeights', 'balTab', 'svyglm', 'vcovCL', 'coefci', 'clogit', 'survfit', 'mantelhaenTest'],
  meta: ['metagen', 'rmaMh'], 'publication-bias': ['metabias'], 'network-meta': ['netmeta', 'netrank'], 'quality-control': ['qcc', 'processCapability', 'cusum', 'ewma'],
  stationarity: ['ndiffs', 'nsdiffs'], decomposition: ['stl', 'mstl'], arima: ['forecastArima', 'autoArima', 'forecastFromArima'], ets: ['ets', 'forecastEts'], tscv: ['tsCV'],
};
