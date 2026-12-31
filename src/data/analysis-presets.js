import {
  createArimaSampleDataset, createArimaXregFutureValues, createArimaXregSampleDataset, createBinaryMetaSampleDataset,
  createCrostonSampleDataset, createEtsSampleDataset, createMetaRegressionSampleDataset, createMetaSampleDataset,
  createMetaSubgroupSampleDataset, createNetworkMetaSampleDataset, createSpectrumSampleDataset, createTslmSampleDataset,
} from './sample.js';
import { presetDatasets } from './preset-datasets/index.js';
import { formulaColumns } from '../services/formula-columns.js';
import { FUNCTIONS, fromTitles } from '../services/model-formula.js';
import { generatedPresetLabel, generatedPresets } from '../generated/examples.js';

/**
 * Examples for each analysis ("Load example" above the settings form). Each preset names its data
 * and the settings to apply after the data's defaults (useAnalysisChoices' applyDatasetDefaults):
 *
 * - data: { sample: '<rStats.js dataset id>' } (fetched from the rStats.js site when chosen, see
 *   services/sample-datasets.js), { builtin: '<key of builtinDatasets>' } (generated in the app) or
 *   { dataset: '<id in data/preset-datasets>' }
 * - columns: per column name, variable fields to override when the data is loaded (e.g. a 0/1
 *   treatment column read as numbers, used as groups)
 * - settings: analysis option ref names (the keys saved in the Notebook and project files) to values.
 *   { column: 'name' } is resolved to that column's id when the data is loaded (also inside arrays);
 *   { formula: 'y ~ x + factor(g)' }, written with the names of the columns, becomes the formula the form keeps;
 *   a function is called for its value
 * - after: option builders to call once the settings are in (the formula of the chosen columns)
 * - labelKey: translation key for the menu label; otherwise "<data name> — <columns>"
 */
export const builtinDatasets = {
  meta: createMetaSampleDataset,
  'meta-binary': createBinaryMetaSampleDataset,
  'meta-regression': createMetaRegressionSampleDataset,
  'meta-subgroup': createMetaSubgroupSampleDataset,
  'network-meta': createNetworkMetaSampleDataset,
  arima: createArimaSampleDataset,
  'arima-xreg': createArimaXregSampleDataset,
  ets: createEtsSampleDataset,
  spectrum: createSpectrumSampleDataset,
  croston: createCrostonSampleDataset,
  tslm: createTslmSampleDataset,
};

/** Short names of the rStats.js datasets for the menu labels (the catalog is fetched only on use). */
export const sampleDatasetNames = {
  'palmer-penguins': 'Palmer penguins',
  iris: 'Iris',
  'student-performance': 'Student performance',
  'breast-cancer-wisconsin-diagnostic': 'Breast cancer (Wisconsin)',
  'survival-cohort': 'Synthetic survival cohort',
  'meta-analysis': 'Synthetic meta-analysis',
};

const col = (column) => ({ column });
const DRINK_TASTES = ['sweet', 'sour', 'bitter', 'fizzy', 'creamy', 'aroma'].map(col);
const smallStudies = { metaEffectVariable: col('effect'), metaSeVariable: col('se'), metaStudyVariable: col('study') };
const followUp = {
  survival: { survivalTimeVariable: col('months'), survivalStatusVariable: col('event'), survivalEventValue: '1' },
  cox: { coxTimeVariable: col('months'), coxStatusVariable: col('event'), coxEventValue: '1', coxStrataVariable: '' },
};
const walked = { psOutcomeType: 'continuous', psOutcomeVariable: col('walk_metres') };
const readmitted = { psOutcomeType: 'binary', psBinaryVariable: col('readmitted'), psBinaryEvent: 'yes' };

const metaCommon = { metaEffectVariable: col('Effect'), metaSeVariable: col('SE'), metaStudyVariable: col('Study'), metaTauMethod: 'REML', metaRandomCiMethod: 'classic' };
const metaSample = { metaInputMode: 'continuous', metaEffectVariable: col('log_odds_ratio_cc'), metaSeVariable: col('standard_error_cc'), metaStudyVariable: col('study_id'), metaTauMethod: 'REML', metaRandomCiMethod: 'classic' };

const forecastCompareCommon = { forecastCompareValueVariable: col('Value'), forecastCompareOrderVariable: col('Month'), forecastCompareFrequency: 12, forecastCompareAlternative: 'two.sided', forecastComparePower: 2, forecastCompareReference: 'naive' };
const arimaComparisonSettings = {
  arimaP: 1, arimaD: 0, arimaQ: 0, arimaSeasonalP: 0, arimaSeasonalD: 0, arimaSeasonalQ: 0,
  arimaMethod: 'ML', arimaIncludeMean: true, arimaIncludeDrift: false, arimaIncludeConstant: 'auto',
  arimaLambda: 'none', arimaBiasAdj: false, arimaIc: 'aicc', arimaStepwise: true, arimaNmodels: 20,
  arimaMaxP: 2, arimaMaxQ: 2, arimaMaxSeasonalP: 1, arimaMaxSeasonalQ: 1, arimaMaxOrder: 4,
  arimaMaxD: 1, arimaMaxSeasonalD: 1, arimaTest: 'kpss', arimaSeasonalTest: 'seas',
  arimaStationary: false, arimaAllowMean: true, arimaAllowDrift: true, arimaApproximation: false,
  arimaSeasonal: true, arimaAlpha: 0.05, arimaStartP: 1, arimaStartQ: 1,
  arimaStartSeasonalP: 1, arimaStartSeasonalQ: 1, arimaAutoD: '', arimaAutoSeasonalD: '',
};
const etsDefaults = {
  etsLambda: '', etsAlpha: '', etsBeta: '', etsGamma: '', etsPhi: '',
  etsAdditiveOnly: false, etsAllowMultiplicativeTrend: false, etsRestrict: true,
  etsForecastBiasAdj: false, etsNpaths: '', etsSeed: '',
};

export const analysisPresets = [
  // rStats.js sample datasets
  { id: 'descriptives-penguins', section: 'descriptives', data: { sample: 'palmer-penguins' },
    settings: { analysisVariable: col('body_mass_g') } },
  { id: 'frequencies-penguins', section: 'frequencies', data: { sample: 'palmer-penguins' },
    settings: { frequencyVariable: col('species') } },
  { id: 'ttests-penguins', section: 'groups', data: { sample: 'palmer-penguins' },
    settings: { compareBy: 'mean', groupsGoal: 'pairs', method: 'welch', outcomeVariable: col('body_mass_g'), groupVariable: col('sex') } },
  { id: 'anova-penguins', section: 'groups', data: { sample: 'palmer-penguins' },
    settings: { compareBy: 'mean', groupsGoal: 'pairs', outcomeVariable: col('body_mass_g'), groupVariable: col('species') } },
  { id: 'nonparametric-penguins', section: 'groups', data: { sample: 'palmer-penguins' },
    settings: { compareBy: 'rank', groupsGoal: 'pairs', outcomeVariable: col('flipper_length_mm'), groupVariable: col('island') } },
  { id: 'contingency-penguins', section: 'contingency', data: { sample: 'palmer-penguins' },
    settings: { contingencyRowVariable: col('species'), contingencyColumnVariable: col('island'), contingencyTest: 'auto' } },
  { id: 'correlation-penguins', section: 'correlation', data: { sample: 'palmer-penguins' },
    settings: { correlationMethod: 'pearson', outcomeVariable: col('bill_length_mm'), predictorVariable: col('bill_depth_mm') } },
  { id: 'regression-penguins', section: 'regression', data: { sample: 'palmer-penguins' },
    settings: { regressionModelType: 'linear', outcomeVariable: col('body_mass_g'), predictorVariable: col('flipper_length_mm') } },
  { id: 'multivariate-iris-pca', section: 'multivariate', data: { sample: 'iris' },
    settings: { multivariateMethod: 'pca', multivariateVariables: [col('sepal length'), col('sepal width'), col('petal length'), col('petal width')] } },
  { id: 'multivariate-iris-lda', section: 'multivariate', data: { sample: 'iris' },
    settings: { multivariateMethod: 'lda', multivariateLdaGrouping: col('class'), multivariateLdaPredictors: [col('sepal length'), col('sepal width'), col('petal length'), col('petal width')] } },
  { id: 'quality-control-iris', section: 'quality-control', data: { sample: 'iris' },
    settings: { qualityChartType: 'shewhart', qualityValueVariable: col('sepal length') } },
  { id: 'bland-altman-students', section: 'bland-altman', data: { sample: 'student-performance' },
    settings: { blandAltmanXVariable: col('G2'), blandAltmanYVariable: col('G3') } },
  { id: 'survival-cohort', section: 'survival', data: { sample: 'survival-cohort' }, columns: { treatment: { role: 'nominal' } },
    settings: { survivalTimeVariable: col('follow_up_time'), survivalStatusVariable: col('event'), survivalEventValue: '1', survivalGroupVariable: col('treatment') } },
  { id: 'coxph-cohort', section: 'coxph', data: { sample: 'survival-cohort' }, columns: { treatment: { role: 'nominal' } },
    settings: { coxTimeVariable: col('follow_up_time'), coxStatusVariable: col('event'), coxEventValue: '1', coxPredictorVariables: [col('treatment'), col('age_years'), col('biomarker_z')], coxStrataVariable: '' },
    after: ['buildCoxFormula'] },
  { id: 'propensity-older', section: 'propensity', data: { dataset: 'treated-older-patients' },
    settings: { psTreatmentVariable: col('treatment'), psTreatedValue: 'treated', psCovariates: [col('age'), col('sex'), col('bmi'), col('diabetes'), col('systolic')] } },
  { id: 'propensity-survival', section: 'propensity', data: { sample: 'survival-cohort' }, columns: { treatment: { role: 'nominal' } },
    settings: { psTreatmentVariable: col('treatment'), psTreatedValue: '1', psCovariates: [col('age_years'), col('biomarker_z')], psMethod: 'weight', psOutcomeType: 'survival', psTimeVariable: col('follow_up_time'), psStatusVariable: col('event'), psStatusEvent: '1' } },
  { id: 'did-programme', section: 'did', data: { dataset: 'clinic-programme-years' },
    settings: { didOutcomeVariable: col('hba1c'), didGroupVariable: col('group'), didTreatedValue: 'programme', didTimeVariable: col('year'), didFirstTreated: '2023', didCovariates: [col('age'), col('sex')], didClusterVariable: col('clinic') } },
  { id: 'cuminc-cohort', section: 'cuminc', data: { sample: 'survival-cohort' }, columns: { treatment: { role: 'nominal' } },
    settings: { cumincTimeVariable: col('follow_up_time'), cumincStatusVariable: col('event'), cumincCencode: '0', cumincGroupVariable: col('treatment') } },
  { id: 'glm-cohort', section: 'glm', data: { sample: 'survival-cohort' },
    settings: { glmFamily: 'binomial', glmLink: 'logit', glmResponseVariable: col('event'), glmEventValue: '1', glmPredictorVariables: [col('age_years'), col('biomarker_z')] },
    after: ['buildGlmFormula'] },
  { id: 'meta-sample', section: 'meta', data: { sample: 'meta-analysis' },
    settings: { ...metaSample, metaExponentiate: true, metaPrediction: true } },
  { id: 'publication-bias-sample', section: 'publication-bias', data: { sample: 'meta-analysis' },
    settings: { ...metaSample, metaBiasMethod: 'Egger', metaBiasTrimfill: true, metaBiasExponentiate: true } },
  { id: 'meta-influence-sample', section: 'meta-influence', data: { sample: 'meta-analysis' },
    settings: { ...metaSample, metaInfluencePooled: 'common', metaInfluenceExponentiate: true } },
  { id: 'meta-cumulative-sample', section: 'meta-cumulative', data: { sample: 'meta-analysis' },
    settings: { ...metaSample, metaCumulativePooled: 'random', metaCumulativeOrderVariable: '', metaCumulativeExponentiate: true } },

  // Studio's generated examples (moved from the per-form "Load … example" buttons)
  { id: 'meta-builtin', section: 'meta', labelKey: 'metaLoadExample', data: { builtin: 'meta' },
    settings: { ...metaCommon, metaInputMode: 'continuous', metaTauCiMethod: 'QP', metaConfidence: 0.95, metaExponentiate: true, metaPrediction: true } },
  { id: 'meta-binary-builtin', section: 'meta', labelKey: 'metaBinaryLoadExample', data: { builtin: 'meta-binary' },
    settings: {
      metaInputMode: 'binary', metaStudyVariable: col('Study'), metaBinaryMethod: 'MH', metaBinaryMeasure: 'OR', metaBinaryUseGroupSizes: false,
      metaBinaryAiVariable: col('Treatment events'), metaBinaryBiVariable: col('Treatment non-events'), metaBinaryCiVariable: col('Control events'),
      metaBinaryDiVariable: col('Control non-events'), metaBinaryN1Variable: col('Treatment total'), metaBinaryN2Variable: col('Control total'),
      metaBinaryX1Variable: col('Group 1 events'), metaBinaryT1Variable: col('Group 1 person-time'), metaBinaryX2Variable: col('Group 2 events'),
      metaBinaryT2Variable: col('Group 2 person-time'), metaBinaryAdd: 0.5, metaBinaryTo: 'only0', metaBinaryDrop00: true, metaBinaryCorrect: true,
      metaBinaryLevel: 0.95, metaBinaryFlip: false, metaBinaryPlim: '[0.5, 3.5]', metaBinaryAdvancedOptionsJson: '{}',
    } },
  { id: 'publication-bias-builtin', section: 'publication-bias', labelKey: 'metaBiasLoadExample', data: { builtin: 'meta' },
    settings: { ...metaCommon, metaBiasMethod: 'Egger', metaBiasTrimfill: true, metaBiasSide: 'auto', metaBiasMaxiter: 100, metaBiasExponentiate: true } },
  { id: 'meta-influence-builtin', section: 'meta-influence', labelKey: 'metaInfluenceLoadExample', data: { builtin: 'meta' },
    settings: { ...metaCommon, metaInfluencePooled: 'common', metaInfluenceExponentiate: true } },
  { id: 'meta-cumulative-builtin', section: 'meta-cumulative', labelKey: 'metaCumulativeLoadExample', data: { builtin: 'meta' },
    settings: { ...metaCommon, metaCumulativePooled: 'random', metaCumulativeOrderVariable: '', metaCumulativeExponentiate: true } },
  { id: 'meta-regression-builtin', section: 'meta-regression', labelKey: 'metaRegressionLoadExample', data: { builtin: 'meta-regression' },
    settings: { metaEffectVariable: col('Effect'), metaSeVariable: col('SE'), metaStudyVariable: col('Study'), metaModeratorVariable: col('Moderator'), metaTauMethod: 'REML', metaRegExponentiate: false } },
  { id: 'meta-subgroup-builtin', section: 'meta-subgroup', labelKey: 'metaSubgroupLoadExample', data: { builtin: 'meta-subgroup' },
    settings: { ...metaCommon, metaSubgroupVariable: col('Risk group'), metaSubgroupTauCommon: false, metaSubgroupExponentiate: false } },
  { id: 'network-meta-builtin', section: 'network-meta', labelKey: 'networkLoadExample', data: { builtin: 'network-meta' },
    settings: {
      metaEffectVariable: col('Effect'), metaSeVariable: col('SE'), metaStudyVariable: col('Study'),
      networkTreatment1Variable: col('Treatment 1'), networkTreatment2Variable: col('Treatment 2'), networkReferenceGroup: 'A',
      networkConfidence: 0.95, networkSmallValues: 'desirable', networkExponentiate: true,
    } },
  { id: 'stationarity-builtin', section: 'stationarity', labelKey: 'stationLoadExample', data: { builtin: 'ets' },
    settings: {
      stationValueVariable: col('Value'), stationOrderVariable: col('Month'), stationFrequency: 12, stationAlpha: 0.05, stationDMax: 2,
      stationDType: 'level', stationDTest: 'kpss', stationDSeasonalTest: 'seas', stationDSeasonalMax: 1,
    } },
  { id: 'decomposition-builtin', section: 'decomposition', labelKey: 'decompLoadExample', data: { builtin: 'ets' },
    settings: {
      decompValueVariable: col('Value'), decompOrderVariable: col('Month'), decompMethod: 'mstl', decompFrequency: 12, decompSWindow: '11',
      decompRobust: false, decompSDegree: 0, decompTDegree: 1, decompLDegree: 'auto', decompTWindow: '', decompLWindow: '',
      decompSJump: '', decompTJump: '', decompLJump: '', decompInner: '', decompOuter: '',
    } },
  { id: 'tscv-builtin', section: 'tscv', labelKey: 'tscvLoadExample', data: { builtin: 'ets' },
    settings: {
      tscvValueVariable: col('Value'), tscvOrderVariable: col('Month'), tscvFrequency: 12, tscvHorizon: 4, tscvInitialWindow: 24,
      tscvFamily: 'ets', tscvModel: 'ZZN', tscvDamped: 'no', tscvIc: 'aicc',
      tscvArimaP: 1, tscvArimaD: 1, tscvArimaQ: 0, tscvArimaSeasonalP: 0, tscvArimaSeasonalD: 0, tscvArimaSeasonalQ: 0,
      tscvArimaMethod: 'CSS-ML', tscvIncludeMean: true, tscvIncludeDrift: false, tscvArimaMode: 'manual',
      tscvAutoIc: 'aicc', tscvAutoStepwise: true, tscvAutoNmodels: 10, tscvAutoApproximation: true,
      tscvAutoMaxP: 2, tscvAutoMaxQ: 2, tscvAutoMaxSeasonalP: 0, tscvAutoMaxSeasonalQ: 0, tscvAutoMaxOrder: 3,
      tscvAutoMaxD: 2, tscvAutoMaxSeasonalD: 1, tscvAutoTest: 'kpss', tscvAutoSeasonalTest: 'seas', tscvAutoAlpha: 0.05,
      tscvAutoStationary: false, tscvAutoAllowMean: true, tscvAutoAllowDrift: true,
      tscvAdditiveOnly: false, tscvRestrict: true, tscvLambda: '',
    } },
  { id: 'ets-builtin', section: 'ets', labelKey: 'etsLoadExample', data: { builtin: 'ets' },
    settings: {
      etsValueVariable: col('Value'), etsOrderVariable: col('Month'), etsModel: 'ZZN', etsDamped: 'no',
      etsFrequency: 12, etsHorizon: 12, etsLevel: 0.95, etsIc: 'aicc', ...etsDefaults, etsOptCrit: 'lik', etsNmse: 3,
    } },
  { id: 'spectrum-builtin', section: 'spectral-analysis', labelKey: 'spectrumExample', data: { builtin: 'spectrum' },
    settings: {
      spectrumSeriesVariables: [col('Signal A'), col('Signal B')], spectrumMethod: 'pgram', spectrumFrequency: 12,
      spectrumTaper: 0.1, spectrumPad: 0, spectrumFast: true, spectrumDemean: false, spectrumDetrend: true,
      spectrumNaAction: 'fail', spectrumLogY: false, spectrumCpgramEnabled: true,
      spectrumSmoothingMode: 'spans', spectrumSpans: '3,3', spectrumKernelType: 'modified.daniell',
      spectrumKernelM: '1,1', spectrumKernelR: 2, spectrumKernelCoefficients: '0.5,0.25',
      spectrumArMethod: 'yule-walker', spectrumArOrder: '', spectrumNFreq: 256,
    } },
  { id: 'arima-builtin', section: 'arima', labelKey: 'arimaLoadExample', data: { builtin: 'arima' },
    settings: {
      arimaValueVariable: col('Value'), arimaOrderVariable: col('Month'),
      arimaP: 1, arimaD: 1, arimaQ: 0, arimaSeasonalP: 0, arimaSeasonalD: 1, arimaSeasonalQ: 1,
      arimaFrequency: 12, arimaHorizon: 12, arimaLevel: 0.95, arimaMode: 'manual',
      arimaMethod: 'CSS-ML', arimaIncludeMean: false, arimaIncludeDrift: false,
      arimaIc: 'aicc', arimaStepwise: true, arimaNmodels: 94,
      arimaMaxP: 5, arimaMaxQ: 5, arimaMaxSeasonalP: 2, arimaMaxSeasonalQ: 2, arimaMaxOrder: 5,
      arimaMaxD: 2, arimaMaxSeasonalD: 1, arimaTest: 'kpss', arimaSeasonalTest: 'seas',
      arimaStationary: false, arimaAllowMean: true, arimaAllowDrift: true, arimaLambda: 'none', arimaBiasAdj: false,
    } },
  { id: 'forecast-comparison-builtin', section: 'forecast-comparison', labelKey: 'forecastCompareLoadExample', data: { builtin: 'arima' },
    settings: {
      ...forecastCompareCommon, forecastCompareHorizon: 3, forecastCompareInitialWindow: 30, forecastCompareLevel: 0.95,
      forecastCompareModels: ['meanf', 'rwf', 'naive', 'snaive', 'ses', 'holt', 'hw', 'thetaf', 'stlf', 'tslm'],
      forecastCompareDrift: false, forecastCompareSesInitial: 'optimal', forecastCompareSesAlpha: '',
      forecastCompareHoltInitial: 'optimal', forecastCompareHoltDamped: false, forecastCompareHoltExponential: false,
      forecastCompareHwInitial: 'optimal', forecastCompareHwSeasonal: 'additive', forecastCompareHwDamped: false,
      forecastCompareTslmTrend: true, forecastCompareTslmSeason: true,
    } },
  { id: 'forecast-comparison-arima', section: 'forecast-comparison', labelKey: 'forecastCompareArimaExample', data: { builtin: 'arima' },
    settings: {
      ...forecastCompareCommon, forecastCompareHorizon: 6, forecastCompareInitialWindow: 36, forecastCompareLevel: 0.95,
      forecastCompareModels: ['naive', 'arima', 'auto-arima'], ...arimaComparisonSettings,
      forecastCompareXregVariables: [], forecastCompareFutureXreg: '',
    } },
  { id: 'forecast-comparison-arima-xreg', section: 'forecast-comparison', labelKey: 'forecastCompareArimaXregExample', data: { builtin: 'arima-xreg' },
    settings: {
      ...forecastCompareCommon, forecastCompareHorizon: 6, forecastCompareInitialWindow: 36, forecastCompareLevel: 0.95,
      forecastCompareModels: ['naive', 'arima', 'auto-arima'], ...arimaComparisonSettings,
      forecastCompareXregVariables: [col('Marketing'), col('Price')], forecastCompareFutureXreg: createArimaXregFutureValues,
    } },
  { id: 'forecast-comparison-ets', section: 'forecast-comparison', labelKey: 'forecastCompareEtsExample', data: { builtin: 'ets' },
    settings: {
      ...forecastCompareCommon, forecastCompareHorizon: 6, forecastCompareInitialWindow: 30, forecastCompareLevel: 0.95,
      forecastCompareModels: ['meanf', 'naive', 'ets'],
      etsModel: 'AAA', etsDamped: 'no', etsIc: 'aicc', etsOptCrit: 'lik', etsNmse: 3, ...etsDefaults,
    } },
  { id: 'forecast-comparison-tslm', section: 'forecast-comparison', labelKey: 'forecastCompareTslmExample', data: { builtin: 'tslm' },
    settings: {
      ...forecastCompareCommon, forecastCompareHorizon: 6, forecastCompareInitialWindow: 30, forecastCompareLevel: 0.95,
      forecastCompareModels: ['meanf', 'naive', 'tslm'], forecastCompareTslmTrend: true, forecastCompareTslmSeason: true,
    } },
  { id: 'forecast-comparison-croston', section: 'forecast-comparison', labelKey: 'forecastCompareIntermittentExample', data: { builtin: 'croston' },
    settings: {
      forecastCompareValueVariable: col('Demand'), forecastCompareOrderVariable: col('Month'),
      forecastCompareFrequency: 1, forecastCompareHorizon: 6, forecastCompareInitialWindow: 30, forecastCompareLevel: 0.95,
      forecastCompareModels: ['naive', 'croston', 'croston-sba', 'croston-sbj'], forecastCompareReference: 'naive',
      forecastCompareAlternative: 'two.sided', forecastComparePower: 2, forecastCompareCrostonAlpha: 0.1,
    } },

  // At least one example for each model, method and test of the screens above (tests/analysis-presets.test.js: MODELS)
  { id: 'frequencies-girls', section: 'frequencies', data: { sample: 'student-performance' },
    settings: { frequencyVariable: col('sex'), frequencyTestLevel: 'F', frequencyTestProportion: 0.5 } },
  { id: 'frequencies-equal', section: 'frequencies', data: { sample: 'palmer-penguins' },
    settings: { frequencyVariable: col('species'), frequencyGoodness: 'equal' } },
  { id: 'frequencies-shares', section: 'frequencies', data: { sample: 'palmer-penguins' },
    settings: { frequencyVariable: col('species'), frequencyGoodness: 'given', frequencyShares: '2, 1, 1' } },

  { id: 'ttests-joined-age', section: 'groups', data: { dataset: 'rehab-programme' },
    settings: { compareBy: 'mean', groupsGoal: 'pairs', method: 'student', outcomeVariable: col('age'), groupVariable: col('joined') } },
  { id: 'ttests-quiz', section: 'repeated', data: { dataset: 'health-course' },
    settings: { compareBy: 'mean', repeatedVariables: [col('quiz_after'), col('quiz_before')] } },
  { id: 'ttests-pass-mark', section: 'one-sample', data: { sample: 'student-performance' },
    settings: { compareBy: 'mean', outcomeVariable: col('G3'), ttestMu: 10 } },
  { id: 'anova-iris', section: 'groups', data: { sample: 'iris' },
    settings: { compareBy: 'mean', groupsGoal: 'pairs', outcomeVariable: col('sepal width'), groupVariable: col('class'), anovaVarEqual: true, anovaPostHoc: 'tukey' } },

  { id: 'groups-dose-control', section: 'groups', data: { dataset: 'dose-response' },
    settings: { compareBy: 'mean', groupsGoal: 'control', controlGroup: '0', outcomeVariable: col('response'), groupVariable: col('dose') } },
  { id: 'groups-dose-trend', section: 'groups', data: { dataset: 'dose-response' },
    settings: { compareBy: 'mean', groupsGoal: 'trend', outcomeVariable: col('response'), groupVariable: col('dose') } },
  { id: 'groups-sleep-trend', section: 'groups', data: { dataset: 'sleep-and-reaction' },
    settings: { compareBy: 'rank', groupsGoal: 'trend', outcomeVariable: col('reaction_ms'), groupVariable: col('sleep') } },
  { id: 'repeated-grades', section: 'repeated', data: { sample: 'student-performance' },
    settings: { compareBy: 'mean', groupsGoal: 'pairs', repeatedVariables: [col('G1'), col('G2'), col('G3')] } },
  { id: 'repeated-readers', section: 'repeated', data: { dataset: 'image-readings' },
    settings: { compareBy: 'rank', groupsGoal: 'pairs', repeatedVariables: [col('reader_a'), col('reader_b'), col('reader_a_again')] } },
  { id: 'nonparametric-pain', section: 'groups', data: { dataset: 'back-pain-patients' },
    settings: { compareBy: 'rank', groupsGoal: 'pairs', nonparametricTwoGroupTest: 'brunner-munzel', outcomeVariable: col('pain'), groupVariable: col('treatment') } },
  { id: 'nonparametric-sick-days', section: 'groups', data: { dataset: 'back-pain-patients' },
    settings: { compareBy: 'rank', groupsGoal: 'pairs', nonparametricTwoGroupTest: 'wilcoxon', outcomeVariable: col('sick_days'), groupVariable: col('treatment') } },
  { id: 'nonparametric-reaction', section: 'groups', data: { dataset: 'sleep-and-reaction' },
    settings: { compareBy: 'rank', groupsGoal: 'pairs', nonparametricPostHoc: 'conover', outcomeVariable: col('reaction_ms'), groupVariable: col('sleep') } },
  { id: 'nonparametric-tracking', section: 'groups', data: { dataset: 'sleep-and-reaction' },
    settings: { compareBy: 'rank', groupsGoal: 'pairs', nonparametricPostHoc: 'nemenyi', outcomeVariable: col('tracking_error'), groupVariable: col('sleep') } },

  ...[
    ['school-choice', 'student-performance', 'reason', 'school', 'chisq'], ['internet', 'student-performance', 'internet', 'address', 'n-1-chisq'],
    ['higher', 'student-performance', 'higher', 'school', 'chisq-yates'],
  ].map(([name, sample, row, column, contingencyTest]) => ({ id: `contingency-${name}`, section: 'contingency', data: { sample },
    settings: { contingencyRowVariable: col(row), contingencyColumnVariable: col(column), contingencyTest } })),
  ...[
    ['egg-salad', 'lunch-illness', 'ill', 'egg_salad', 'fisher'], ['soup', 'lunch-illness', 'ill', 'soup', 'fisher-midp'],
    ['cream-cake', 'lunch-illness', 'ill', 'cream_cake', 'boschloo'], ['signs', 'health-course', 'knows_signs_before', 'knows_signs_after', 'mcnemar'],
    ['smoking', 'health-course', 'smoking_before', 'smoking_after', 'stuart-maxwell'], ['kinds', 'image-readings', 'kind_reader_a', 'kind_reader_b', 'kappa'],
    ['readers', 'image-readings', 'reader_a', 'reader_b', 'kappa-equal'], ['same-reader', 'image-readings', 'reader_a', 'reader_a_again', 'kappa-squared'],
  ].map(([name, dataset, row, column, contingencyTest]) => ({ id: `contingency-${name}`, section: 'contingency', data: { dataset },
    settings: { contingencyRowVariable: col(row), contingencyColumnVariable: col(column), contingencyTest } })),
  { id: 'contingency-study-trend', section: 'contingency', data: { sample: 'student-performance' }, columns: { studytime: { role: 'ordinal' } },
    settings: { contingencyRowVariable: col('higher'), contingencyColumnVariable: col('studytime'), contingencyTest: 'cochran-armitage' } },
  { id: 'contingency-parents', section: 'contingency', data: { sample: 'student-performance' }, columns: { Medu: { role: 'ordinal' }, Fedu: { role: 'ordinal' } },
    settings: { contingencyRowVariable: col('Medu'), contingencyColumnVariable: col('Fedu'), contingencyTest: 'linear-by-linear' } },
  { id: 'contingency-program', section: 'contingency', data: { dataset: 'image-readings' },
    settings: { contingencyRowVariable: col('program'), contingencyColumnVariable: col('biopsy'), contingencyTest: 'accuracy', contingencyPositive: 'positive', contingencyDisease: 'cancer' } },
  { id: 'contingency-strata', section: 'contingency', data: { dataset: 'rehab-programme' },
    settings: { contingencyRowVariable: col('readmitted'), contingencyColumnVariable: col('joined'), contingencyTest: 'chisq', contingencyStrataVariable: col('lives_alone') } },

  { id: 'correlation-absences', section: 'correlation', data: { sample: 'student-performance' },
    settings: { correlationMethod: 'spearman', correlationExact: 'approximate', outcomeVariable: col('absences'), predictorVariable: col('G3') } },
  { id: 'correlation-going-out', section: 'correlation', data: { sample: 'student-performance' },
    settings: { correlationMethod: 'kendall', outcomeVariable: col('goout'), predictorVariable: col('Walc') } },
  { id: 'correlation-within-species', section: 'correlation', data: { sample: 'palmer-penguins' },
    settings: { correlationMethod: 'pearson', outcomeVariable: col('bill_length_mm'), predictorVariable: col('bill_depth_mm'), correlationAdjustVariables: [col('species')] } },

  { id: 'regression-multiple', section: 'regression', data: { sample: 'palmer-penguins' },
    settings: { regressionModelType: 'linear', outcomeVariable: col('body_mass_g'), predictorVariable: col('flipper_length_mm'), regressionFormula: { formula: 'body_mass_g ~ flipper_length_mm + factor(species) + factor(sex)' } } },
  { id: 'regression-interaction', section: 'regression', data: { sample: 'palmer-penguins' },
    settings: { regressionModelType: 'linear', outcomeVariable: col('body_mass_g'), predictorVariable: col('flipper_length_mm'), regressionFormula: { formula: 'body_mass_g ~ flipper_length_mm + factor(species) + flipper_length_mm:factor(species)' } } },
  { id: 'regression-curve', section: 'regression', data: { dataset: 'back-pain-patients' },
    settings: { regressionModelType: 'linear', outcomeVariable: col('wellbeing'), predictorVariable: col('sleep_hours'), regressionFormula: { formula: 'wellbeing ~ sleep_hours + I(sleep_hours^2)' } } },
  { id: 'regression-ordinal', section: 'regression', data: { dataset: 'back-pain-patients' },
    settings: { regressionModelType: 'ordinal', ordinalMethod: 'logistic', ordinalResponseVariable: col('pain'), ordinalPredictorVariables: [col('treatment'), col('age')], ordinalPlotVariable: col('treatment') } },
  { id: 'regression-ordinal-interaction', section: 'regression', data: { dataset: 'back-pain-patients' },
    settings: { regressionModelType: 'ordinal', ordinalMethod: 'logistic', ordinalResponseVariable: col('pain'), ordinalPredictorVariables: [col('treatment'), col('sex')], ordinalPlotVariable: col('treatment'), ordinalFormula: { formula: 'pain ~ treatment + sex + treatment:sex' } } },
  { id: 'regression-ordinal-probit', section: 'regression', data: { sample: 'student-performance' }, columns: { Walc: { role: 'ordinal' }, goout: { role: 'continuous' } },
    settings: { regressionModelType: 'ordinal', ordinalMethod: 'probit', ordinalResponseVariable: col('Walc'), ordinalPredictorVariables: [col('goout'), col('sex')], ordinalPlotVariable: col('goout') } },
  { id: 'regression-ordinal-cloglog', section: 'regression', data: { sample: 'student-performance' }, columns: { studytime: { role: 'ordinal' } },
    settings: { regressionModelType: 'ordinal', ordinalMethod: 'cloglog', ordinalResponseVariable: col('studytime'), ordinalPredictorVariables: [col('sex'), col('higher')], ordinalPlotVariable: col('sex') } },
  { id: 'regression-ordinal-loglog', section: 'regression', data: { sample: 'student-performance' }, columns: { goout: { role: 'ordinal' }, freetime: { role: 'continuous' } },
    settings: { regressionModelType: 'ordinal', ordinalMethod: 'loglog', ordinalResponseVariable: col('goout'), ordinalPredictorVariables: [col('freetime'), col('romantic')], ordinalPlotVariable: col('freetime') } },
  { id: 'regression-ordinal-cauchit', section: 'regression', data: { sample: 'student-performance' }, columns: { freetime: { role: 'ordinal' } },
    settings: { regressionModelType: 'ordinal', ordinalMethod: 'cauchit', ordinalResponseVariable: col('freetime'), ordinalPredictorVariables: [col('sex'), col('activities')], ordinalPlotVariable: col('sex') } },

  { id: 'glm-walk', section: 'glm', data: { dataset: 'rehab-programme' },
    settings: { glmFamily: 'gaussian', glmLink: 'identity', glmResponseVariable: col('walk_metres'), glmPredictorVariables: [col('joined'), col('age'), col('severity')] }, after: ['buildGlmFormula'] },
  { id: 'glm-interaction', section: 'glm', data: { dataset: 'back-pain-patients' },
    settings: { glmFamily: 'binomial', glmLink: 'logit', glmResponseVariable: col('back_to_work'), glmEventValue: 'yes', glmPredictorVariables: [col('treatment'), col('age')], glmFormula: { formula: 'back_to_work ~ factor(treatment) + age + factor(treatment):age' } } },
  ...[['visits', 'poisson', 'visits'], ['sick-days', 'negative.binomial', 'sick_days'], ['cost', 'Gamma', 'cost'], ['relief', 'inverse.gaussian', 'days_to_relief']].map(([name, glmFamily, response]) => ({
    id: `glm-${name}`, section: 'glm', data: { dataset: 'back-pain-patients' },
    settings: { glmFamily, glmLink: 'log', ...(glmFamily === 'negative.binomial' ? { glmTheta: 1.5 } : {}), glmResponseVariable: col(response), glmPredictorVariables: [col('treatment'), col('age')] },
    after: ['buildGlmFormula'],
  })),
  { id: 'glm-absences', section: 'glm', data: { sample: 'student-performance' },
    settings: { glmFamily: 'quasipoisson', glmLink: 'log', glmResponseVariable: col('absences'), glmPredictorVariables: [col('school'), col('romantic')] }, after: ['buildGlmFormula'] },
  { id: 'glm-clinics', section: 'glm', data: { dataset: 'clinic-control-rates' },
    settings: { glmFamily: 'quasibinomial', glmLink: 'logit', glmResponseVariable: col('controlled_after'), glmTrialsVariable: col('patients'), glmPredictorVariables: [col('mean_age')] }, after: ['buildGlmFormula'] },
  { id: 'glm-proportion', section: 'glm', data: { dataset: 'back-pain-patients' },
    settings: { glmFamily: 'quasi', glmQuasiVariance: 'mu(1-mu)', glmLink: 'logit', glmResponseVariable: col('exercises_done'), glmPredictorVariables: [col('treatment'), col('age')] }, after: ['buildGlmFormula'] },

  { id: 'survival-overall', section: 'survival', data: { dataset: 'relapse-follow-up' }, settings: { ...followUp.survival, survivalGroupVariable: '' } },
  { id: 'survival-stage', section: 'survival', data: { dataset: 'relapse-follow-up' }, settings: { ...followUp.survival, survivalGroupVariable: col('stage'), survivalTrend: true } },
  { id: 'survival-early', section: 'survival', data: { dataset: 'relapse-follow-up' }, settings: { ...followUp.survival, survivalGroupVariable: col('hospital'), survivalRho: 1 } },
  { id: 'coxph-strata', section: 'coxph', data: { dataset: 'relapse-follow-up' },
    settings: { ...followUp.cox, coxPredictorVariables: [col('stage'), col('treatment')], coxStrataVariable: col('hospital') }, after: ['buildCoxFormula'] },
  { id: 'coxph-interaction', section: 'coxph', data: { dataset: 'relapse-follow-up' },
    settings: { ...followUp.cox, coxPredictorVariables: [col('treatment'), col('age')], coxFormula: { formula: 'Surv(months, event) ~ treatment + age + treatment:age' } } },
  { id: 'coxph-subgroups', section: 'coxph', data: { dataset: 'relapse-follow-up' },
    settings: { ...followUp.cox, coxPredictorVariables: [col('treatment'), col('age')], coxSubgroupExposureVariable: col('treatment'), coxSubgroupVariables: [col('stage'), col('hospital')] }, after: ['buildCoxFormula'] },
  { id: 'coxph-change', section: 'coxph', data: { dataset: 'relapse-follow-up' },
    settings: { ...followUp.cox, coxPredictorVariables: [col('stage'), col('age')], coxChangeVariables: [col('rehab_month')] }, after: ['buildCoxFormula'] },
  { id: 'cuminc-relapse', section: 'cuminc', data: { dataset: 'relapse-follow-up' },
    settings: { cumincTimeVariable: col('months'), cumincStatusVariable: col('first_event'), cumincCencode: 'none', cumincGroupVariable: col('stage') } },

  ...[
    ['walk', { psMethod: 'match', ...walked }], ['balance-score', { psMethod: 'weight', psWeightMethod: 'cbps', ...walked }],
    ['readmitted', { psMethod: 'weight', psWeightMethod: 'ipt', ...readmitted }], ['participants', { psMethod: 'weight', psWeightMethod: 'ebal', psWeightEstimand: 'ATT', ...readmitted }],
  ].map(([name, settings]) => ({ id: `propensity-${name}`, section: 'propensity', data: { dataset: 'rehab-programme' },
    settings: { psTreatmentVariable: col('joined'), psTreatedValue: 'yes', psCovariates: ['age', 'sex', 'severity', 'lives_alone'].map(col), ...settings } })),

  { id: 'multivariate-drinks-cluster', section: 'multivariate', data: { dataset: 'drink-tastes' },
    settings: { multivariateMethod: 'cluster', multivariateVariables: DRINK_TASTES, multivariateLinkage: 'ward.D2', multivariateClusters: '4', multivariateLabelVariable: col('drink') } },
  { id: 'multivariate-iris-kmeans', section: 'multivariate', data: { sample: 'iris' },
    settings: { multivariateMethod: 'kmeans', multivariateVariables: ['sepal length', 'sepal width', 'petal length', 'petal width'].map(col), multivariateKmeansCenters: 3, multivariateKmeansNstart: 20, multivariateSeed: '1', multivariateKmeansX: col('petal length'), multivariateKmeansY: col('petal width') } },
  { id: 'multivariate-drinks-map', section: 'multivariate', data: { dataset: 'drink-tastes' },
    settings: { multivariateMethod: 'mds', multivariateVariables: DRINK_TASTES, multivariateLabelVariable: col('drink') } },
  { id: 'multivariate-jobs-reasons', section: 'multivariate', data: { sample: 'student-performance' },
    settings: { multivariateMethod: 'ca', multivariateCaRows: col('Mjob'), multivariateCaColumns: col('reason'), multivariateCaDimensions: 2 } },
  { id: 'multivariate-student-life', section: 'multivariate', data: { sample: 'student-performance' },
    settings: { multivariateMethod: 'mca', multivariateMcaVariables: ['address', 'internet', 'higher', 'activities', 'romantic'].map(col), multivariateMcaSupplementary: [col('school')] } },
  { id: 'multivariate-penguin-parts', section: 'multivariate', data: { sample: 'palmer-penguins' },
    settings: { multivariateMethod: 'cancor', multivariateCanonicalFirst: ['bill_length_mm', 'bill_depth_mm'].map(col), multivariateCanonicalSecond: ['flipper_length_mm', 'body_mass_g'].map(col) } },
  { id: 'multivariate-penguin-bills', section: 'multivariate', data: { sample: 'palmer-penguins' },
    settings: { multivariateMethod: 'manova', multivariateResponses: ['bill_length_mm', 'bill_depth_mm'].map(col), multivariatePredictors: ['species', 'sex'].map(col) } },

  ...[['xbar', 'xbar'], ['range', 'R'], ['spread', 'S'], ['capability', 'xbar', { qualityLSL: 492, qualityUSL: 508, qualityTarget: 500 }]].map(([name, qualityQccType, more]) => ({
    id: `quality-control-${name}`, section: 'quality-control', data: { dataset: 'bottle-filling' },
    settings: { qualityChartType: 'shewhart', qualityValueVariable: col('volume_ml'), qualitySubgroupVariable: col('sample'), qualityQccType, ...more },
  })),
  ...[['infections', 'p', 'infections', 'patients'], ['charts', 'np', 'charts_incomplete', 'charts_checked'], ['errors', 'c', 'medication_errors'], ['falls', 'u', 'falls', 'bed_days']].map(([name, qualityQccType, counts, sizes]) => ({
    id: `quality-control-${name}`, section: 'quality-control', data: { dataset: 'ward-weekly-quality' },
    settings: { qualityChartType: 'shewhart', qualityValueVariable: col(counts), qualitySubgroupVariable: col('week'), qualityQccType, ...(sizes ? { qualitySizeVariable: col(sizes) } : {}) },
  })),
  { id: 'quality-control-between', section: 'quality-control', data: { dataset: 'ward-weekly-quality' },
    settings: { qualityChartType: 'shewhart', qualityValueVariable: col('operations_between'), qualityQccType: 'g', qualityConfidenceLevel: 0.9973 } },
  { id: 'quality-control-cusum', section: 'quality-control', data: { dataset: 'ward-weekly-quality' },
    settings: { qualityChartType: 'cusum', qualityValueVariable: col('fridge_temperature'), qualityCenter: 5 } },
  { id: 'quality-control-ewma', section: 'quality-control', data: { dataset: 'ward-weekly-quality' },
    settings: { qualityChartType: 'ewma', qualityValueVariable: col('fridge_temperature'), qualityCenter: 5 } },

  ...[['risk-ratio', 'RR'], ['risk-difference', 'RD']].map(([name, metaBinaryMeasure]) => ({
    id: `meta-${name}`, section: 'meta', data: { sample: 'meta-analysis' },
    settings: {
      metaInputMode: 'binary', metaStudyVariable: col('study_id'), metaBinaryMethod: 'MH', metaBinaryMeasure, metaBinaryUseGroupSizes: true,
      metaBinaryAiVariable: col('events_treatment'), metaBinaryN1Variable: col('n_treatment'), metaBinaryCiVariable: col('events_control'), metaBinaryN2Variable: col('n_control'),
    },
  })),
  ...[['rate-ratio', 'IRR'], ['rate-difference', 'IRD']].map(([name, metaBinaryMeasure]) => ({
    id: `meta-${name}`, section: 'meta', data: { dataset: 'vaccine-trials' },
    settings: {
      metaInputMode: 'binary', metaStudyVariable: col('trial'), metaBinaryMethod: 'MH', metaBinaryMeasure,
      metaBinaryX1Variable: col('vaccine_ill'), metaBinaryT1Variable: col('vaccine_years'), metaBinaryX2Variable: col('placebo_ill'), metaBinaryT2Variable: col('placebo_years'),
    },
  })),
  { id: 'meta-peto', section: 'meta', data: { dataset: 'vaccine-trials' },
    settings: {
      metaInputMode: 'binary', metaStudyVariable: col('trial'), metaBinaryMethod: 'Peto',
      metaBinaryAiVariable: col('vaccine_ill'), metaBinaryBiVariable: col('vaccine_well'), metaBinaryCiVariable: col('placebo_ill'), metaBinaryDiVariable: col('placebo_well'),
    } },
  { id: 'publication-bias-ranks', section: 'publication-bias', data: { dataset: 'small-study-effects' }, settings: { ...smallStudies, metaBiasMethod: 'Begg', metaBiasTrimfill: false } },
  { id: 'publication-bias-heterogeneous', section: 'publication-bias', data: { dataset: 'small-study-effects' }, settings: { ...smallStudies, metaBiasMethod: 'Thompson', metaBiasTrimfill: false } },

  { id: 'stationarity-adf', section: 'stationarity', data: { builtin: 'tslm' },
    settings: { stationValueVariable: col('Value'), stationOrderVariable: col('Month'), stationFrequency: 12, stationDTest: 'adf', stationDType: 'trend' } },
  { id: 'stationarity-pp', section: 'stationarity', data: { builtin: 'arima' },
    settings: { stationValueVariable: col('Value'), stationOrderVariable: col('Month'), stationFrequency: 12, stationDTest: 'pp', stationDSeasonalTest: 'ocsb' } },
  { id: 'decomposition-stl', section: 'decomposition', data: { builtin: 'tslm' },
    settings: { decompValueVariable: col('Value'), decompOrderVariable: col('Month'), decompMethod: 'stl', decompFrequency: 12, decompSWindow: 'periodic' } },
  { id: 'ets-seasonal', section: 'ets', data: { builtin: 'tslm' },
    settings: { etsValueVariable: col('Value'), etsOrderVariable: col('Month'), etsModel: 'AAA', etsDamped: 'no', etsFrequency: 12, etsHorizon: 12 } },
  { id: 'arima-auto', section: 'arima', data: { builtin: 'arima' },
    settings: { arimaValueVariable: col('Value'), arimaOrderVariable: col('Month'), arimaMode: 'auto', arimaFrequency: 12, arimaHorizon: 12 } },
  { id: 'tscv-arima', section: 'tscv', data: { builtin: 'arima' },
    settings: { tscvValueVariable: col('Value'), tscvOrderVariable: col('Month'), tscvFrequency: 12, tscvHorizon: 3, tscvInitialWindow: 36, tscvFamily: 'arima', tscvArimaMode: 'manual', tscvArimaP: 1, tscvArimaD: 0, tscvArimaQ: 0, tscvArimaSeasonalP: 0, tscvArimaSeasonalD: 1, tscvArimaSeasonalQ: 0 } },
  { id: 'tscv-auto-arima', section: 'tscv', data: { builtin: 'tslm' },
    settings: { tscvValueVariable: col('Value'), tscvOrderVariable: col('Month'), tscvFrequency: 12, tscvHorizon: 3, tscvInitialWindow: 48, tscvFamily: 'arima', tscvArimaMode: 'auto' } },
  { id: 'spectrum-ar', section: 'spectral-analysis', data: { builtin: 'spectrum' },
    settings: { spectrumSeriesVariables: [col('Signal A')], spectrumMethod: 'ar', spectrumFrequency: 12, spectrumArMethod: 'yule-walker' } },
  { id: 'spectrum-raw', section: 'spectral-analysis', data: { builtin: 'spectrum' },
    settings: { spectrumSeriesVariables: [col('Signal B')], spectrumMethod: 'pgram', spectrumFrequency: 12, spectrumSmoothingMode: 'raw' } },
  { id: 'spectrum-kernel', section: 'spectral-analysis', data: { builtin: 'spectrum' },
    settings: { spectrumSeriesVariables: [col('Signal A'), col('Signal B')], spectrumMethod: 'pgram', spectrumFrequency: 12, spectrumSmoothingMode: 'kernel', spectrumKernelType: 'daniell', spectrumKernelM: '2' } },
];

/** The examples of a section: the presets above, or those of a generated analysis (its bindings' examples). */
export function presetsFor(section) {
  return [...analysisPresets.filter((preset) => preset.section === section), ...generatedPresets(section)];
}

// The columns in the formula of an example: its words but the functions.
const columnsInFormula = (formula) => (formula.match(/[\p{L}_.][\p{L}\p{N}_.]*/gu) ?? []).filter((word) => !FUNCTIONS.includes(word));

/** Column names a preset refers to (settings, then column overrides), in order, without repeats. */
export function presetColumns(preset) {
  const names = [];
  const visit = (value) => {
    if (Array.isArray(value)) value.forEach(visit);
    else if (value && typeof value === 'object' && typeof value.column === 'string') names.push(value.column);
    else if (value && typeof value === 'object' && typeof value.formula === 'string') names.push(...columnsInFormula(value.formula));
  };
  Object.values(preset.settings || {}).forEach(visit);
  names.push(...Object.keys(preset.columns || {}));
  return [...new Set(names)];
}

export function presetDataName(preset, locale = 'en') {
  if (!preset.data) return '';
  if (preset.data.sample) return sampleDatasetNames[preset.data.sample] || preset.data.sample;
  if (preset.data.dataset) {
    const name = presetDatasets[preset.data.dataset]?.name;
    return name?.[locale] ?? name?.en ?? preset.data.dataset;
  }
  return builtinDatasets[preset.data.builtin]?.().name ?? preset.data.builtin;
}

/** Menu label: the translated example label, or "<data name> — <first columns>". */
export function presetLabel(preset, t, locale = 'en') {
  if (preset.generated) return generatedPresetLabel(preset, locale, presetDataName(preset, locale));
  if (preset.labelKey) return t(preset.labelKey);
  const columns = presetColumns(preset);
  const shown = columns.slice(0, 3).join(', ') + (columns.length > 3 ? ', …' : '');
  return presetDataName(preset, locale) + ' — ' + shown;
}

export function missingColumnError(name) {
  return Object.assign(new Error('Missing column: ' + name), { code: 'missing-column', column: name });
}

/** The preset's settings with { column } and { formula } replaced by column ids and formula names (throws on a missing column). */
export function resolvePresetSettings(preset, variables) {
  const idOf = (name) => {
    const variable = variables.find((item) => item.name === name);
    if (!variable) {
      throw missingColumnError(name);
    }
    return variable.id;
  };
  const resolve = (value) => {
    if (Array.isArray(value)) return value.map(resolve);
    if (typeof value === 'function') return value();
    if (value && typeof value === 'object' && typeof value.column === 'string') return idOf(value.column);
    if (value && typeof value === 'object' && typeof value.formula === 'string') {
      const { formula, unknown } = fromTitles(value.formula, formulaColumns({ variables, rows: [] }).map(({ name, label }) => ({ name, title: label, column: label })));
      if (unknown.length) throw missingColumnError(unknown[0]);
      return formula;
    }
    return value;
  };
  return Object.fromEntries(Object.entries(preset.settings || {}).map(([key, value]) => [key, resolve(value)]));
}

/** Apply a preset's column overrides to freshly loaded data (returns a new dataset object). */
export function applyPresetColumns(preset, dataset) {
  const overrides = preset.columns || {};
  if (!Object.keys(overrides).length) return dataset;
  for (const name of Object.keys(overrides)) {
    if (!dataset.variables.some((variable) => variable.name === name)) {
      throw missingColumnError(name);
    }
  }
  return { ...dataset, variables: dataset.variables.map((variable) => (overrides[variable.name] ? { ...variable, ...overrides[variable.name] } : variable)) };
}


// A variable as compared by sameDatasetContent: everything but its id (made anew at each load), keys sorted.
const variableContent = (variable) => JSON.stringify(Object.fromEntries(Object.entries(variable)
  .filter(([key, value]) => key !== 'id' && value !== undefined).sort(([a], [b]) => a.localeCompare(b))));

/**
 * Whether the current data are the data an example would load (with its column overrides): the same numbers
 * of rows and columns, then the same columns (name, type, role, levels, …) and cell values, row by row.
 * Row ids and column ids are made anew at each load and are not compared. A changed cell, column or row
 * filter makes the data different, so the example loads its data again.
 */
export function sameDatasetContent(current, loaded) {
  if (!current || !loaded) return false;
  if (current.rows.length !== loaded.rows.length || current.variables.length !== loaded.variables.length) return false;
  if ((current.rowFilter ?? null)?.expression !== (loaded.rowFilter ?? null)?.expression) return false;
  if (current.variables.some((variable, index) => variableContent(variable) !== variableContent(loaded.variables[index]))) return false;
  const names = loaded.variables.map((variable) => variable.name);
  return current.rows.every((row, index) => names.every((name) => Object.is(row[name] ?? null, loaded.rows[index][name] ?? null)));
}
