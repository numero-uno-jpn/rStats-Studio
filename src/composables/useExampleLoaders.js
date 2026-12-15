import { createArimaSampleDataset, createArimaXregFutureValues, createArimaXregSampleDataset, createBinaryMetaSampleDataset, createCrostonSampleDataset, createEtsSampleDataset, createMetaRegressionSampleDataset, createMetaSampleDataset, createMetaSubgroupSampleDataset, createNetworkMetaSampleDataset, createSpectrumSampleDataset, createTslmSampleDataset } from '../data/sample.js';

/** Moved unchanged from App.vue; App passes the state and helpers it uses through ctx. */
export function useExampleLoaders(ctx) {
  const {
    analysisError, analysisResult, analysisStatus, applyDatasetDefaults, arimaAllowDrift, arimaAllowMean,
    arimaAlpha, arimaApproximation, arimaAutoD, arimaAutoSeasonalD, arimaBiasAdj, arimaD, arimaFrequency,
    arimaHorizon, arimaIc, arimaIncludeConstant, arimaIncludeDrift, arimaIncludeMean, arimaLambda, arimaLevel,
    arimaMaxD, arimaMaxOrder, arimaMaxP, arimaMaxQ, arimaMaxSeasonalD, arimaMaxSeasonalP, arimaMaxSeasonalQ,
    arimaMethod, arimaMode, arimaNmodels, arimaOrderVariable, arimaP, arimaQ, arimaSeasonal, arimaSeasonalD,
    arimaSeasonalP, arimaSeasonalQ, arimaSeasonalTest, arimaStartP, arimaStartQ, arimaStartSeasonalP,
    arimaStartSeasonalQ, arimaStationary, arimaStepwise, arimaTest, arimaValueVariable, commitDatasetChange,
    dataset, decompFrequency, decompInner, decompLDegree, decompLJump, decompLWindow, decompMethod,
    decompOrderVariable, decompOuter, decompRobust, decompSDegree, decompSJump, decompSWindow, decompTDegree,
    decompTJump, decompTWindow, decompValueVariable, etsAdditiveOnly, etsAllowMultiplicativeTrend, etsAlpha,
    etsBeta, etsDamped, etsForecastBiasAdj, etsFrequency, etsGamma, etsHorizon, etsIc, etsLambda, etsLevel,
    etsModel, etsNmse, etsNpaths, etsOptCrit, etsOrderVariable, etsPhi, etsRestrict, etsSeed, etsValueVariable,
    forecastCompareAlternative, forecastCompareCrostonAlpha, forecastCompareDefaultMethods,
    forecastCompareDrift, forecastCompareFrequency, forecastCompareFutureXreg, forecastCompareHoltDamped,
    forecastCompareHoltExponential, forecastCompareHoltInitial, forecastCompareHorizon,
    forecastCompareHwDamped, forecastCompareHwInitial, forecastCompareHwSeasonal, forecastCompareInitialWindow,
    forecastCompareLevel, forecastCompareModels, forecastCompareOrderVariable, forecastComparePower,
    forecastCompareReference, forecastCompareSesAlpha, forecastCompareSesInitial, forecastCompareTslmSeason,
    forecastCompareTslmTrend, forecastCompareValueVariable, forecastCompareXregVariables, metaBiasExponentiate,
    metaBiasMaxiter, metaBiasMethod, metaBiasSide, metaBiasTrimfill, metaBinaryAdd,
    metaBinaryAdvancedOptionsJson, metaBinaryAiVariable, metaBinaryBiVariable, metaBinaryCiVariable,
    metaBinaryCorrect, metaBinaryDiVariable, metaBinaryDrop00, metaBinaryFlip, metaBinaryLevel,
    metaBinaryMeasure, metaBinaryMethod, metaBinaryN1Variable, metaBinaryN2Variable, metaBinaryPlim,
    metaBinaryT1Variable, metaBinaryT2Variable, metaBinaryTo, metaBinaryUseGroupSizes, metaBinaryX1Variable,
    metaBinaryX2Variable, metaConfidence, metaCumulativeExponentiate, metaCumulativeOrderVariable,
    metaCumulativePooled, metaEffectVariable, metaExponentiate, metaInfluenceExponentiate, metaInfluencePooled,
    metaInputMode, metaModeratorVariable, metaPrediction, metaRandomCiMethod, metaRegExponentiate,
    metaSeVariable, metaStudyVariable, metaSubgroupExponentiate, metaSubgroupTauCommon, metaSubgroupVariable,
    metaTauCiMethod, metaTauMethod, networkConfidence, networkExponentiate, networkReferenceGroup,
    networkSmallValues, networkTreatment1Variable, networkTreatment2Variable, section, spectrumArMethod,
    spectrumArOrder, spectrumCpgramEnabled, spectrumDemean, spectrumDetrend, spectrumFast, spectrumFrequency,
    spectrumKernelCoefficients, spectrumKernelM, spectrumKernelR, spectrumKernelType, spectrumLogY,
    spectrumMethod, spectrumNFreq, spectrumNaAction, spectrumPad, spectrumSeriesVariables,
    spectrumSmoothingMode, spectrumSpans, spectrumTaper, stationAlpha, stationDMax, stationDSeasonalMax,
    stationDSeasonalTest, stationDTest, stationDType, stationFrequency, stationOrderVariable,
    stationValueVariable, tscvAdditiveOnly, tscvArimaD, tscvArimaMethod, tscvArimaMode, tscvArimaP, tscvArimaQ,
    tscvArimaSeasonalD, tscvArimaSeasonalP, tscvArimaSeasonalQ, tscvAutoAllowDrift, tscvAutoAllowMean,
    tscvAutoAlpha, tscvAutoApproximation, tscvAutoIc, tscvAutoMaxD, tscvAutoMaxOrder, tscvAutoMaxP,
    tscvAutoMaxQ, tscvAutoMaxSeasonalD, tscvAutoMaxSeasonalP, tscvAutoMaxSeasonalQ, tscvAutoNmodels,
    tscvAutoSeasonalTest, tscvAutoStationary, tscvAutoStepwise, tscvAutoTest, tscvDamped, tscvFamily,
    tscvFrequency, tscvHorizon, tscvIc, tscvIncludeDrift, tscvIncludeMean, tscvInitialWindow, tscvLambda,
    tscvModel, tscvOrderVariable, tscvRestrict, tscvValueVariable,
  } = ctx;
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
  return {
    loadNetworkMetaExample, loadMetaRegressionExample, loadMetaSubgroupExample, loadPublicationBiasExample,
    loadMetaInfluenceExample, applyStationarityToArima, loadStationarityExample, loadDecompositionExample,
    loadTscvExample, loadEtsExample, loadSpectrumExample, loadForecastComparisonExample,
    loadArimaXregComparisonExample, loadArimaComparisonExample, loadEtsComparisonExample, loadTslmExample,
    loadCrostonExample, loadArimaExample, loadMetaCumulativeExample, loadMetaExample, loadBinaryMetaExample,
  };
}
