// Small datasets made for the examples of the generated analyses (docs/presets/PRESETS_BRIEF.md) and of the chart types
// (data/chart-examples.js, which also name them in the eight UI languages), used only when
// no rStats.js sample dataset and no built-in dataset fits. Each file holds the data itself (no code): name,
// description, how it was made, what was checked, the variables and the rows (arrays in the variables' order).
import { defaultNumericRole } from '../../services/column-role.js';
import ar1AcfSequence from './ar1-acf-sequence.js';
import monthlyWhiteNoiseResiduals from './monthly-white-noise-residuals.js';
import simpleFirstDifferences from './simple-first-differences.js';
import forecastErrorPairs from './forecast-error-pairs.js';
import logTransformedLevelSeries from './log-transformed-level-series.js';
import monthlySeasonalGaps from './monthly-seasonal-gaps.js';
import monthlyResidualSigns from './monthly-residual-signs.js';
import monthlySeasonalOutliers from './monthly-seasonal-outliers.js';
import periodicSplineCycle from './periodic-spline-cycle.js';
import runningMedianEndpoints from './running-median-endpoints.js';
import causalBalanceStudy from './causal-balance-study.js';
import pairedTestAgreement from './paired-test-agreement.js';
import diagnosticAccuracyTable from './diagnostic-accuracy-table.js';
import pairedMeasurements from './paired-measurements.js';
import independentProportionTable from './independent-proportion-table.js';
import matchedBinaryTests from './matched-binary-tests.js';
import metaAnalysisVarianceData from './meta-analysis-variance-data.js';
import competingRisksCohort from './competing-risks-cohort.js';
import coxmeClinicSurvival from './coxme-clinic-survival.js';
import fourObjectDistanceMatrix from './four-object-distance-matrix.js';
import sixObjectClusterDistanceMatrix from './six-object-cluster-distance-matrix.js';
import raterAgreement from './rater-agreement.js';
import metaContinuousStudies from './meta-continuous-studies.js';
import treatmentRankings from './treatment-rankings.js';
import doseResponse from './dose-response.js';
import longObservations from './long-observations.js';
import betaProportions from './beta-proportions.js';
import pairedComparisons from './paired-comparisons.js';
import pairedComparisonCounts from './paired-comparison-counts.js';
import glmnetCrossValidation from './glmnet-cross-validation.js';
import selfStartLogistic from './self-start-logistic.js';
import standardizedResidualGrid from './standardized-residual-grid.js';
import seContrastDemo from './se-contrast-demo.js';
import negativeBinomialTheta from './negative-binomial-theta.js';
import tobitLeftCensored from './tobit-left-censored.js';
import ordinalLongitudinal from './ordinal-longitudinal.js';
import longitudinalMixed from './longitudinal-mixed.js';
import numericalStress from './numerical-stress.js';
import basicVectors from './basic-vectors.js';
import generalizedQStudies from './generalized-q-studies.js';
import mediationRegressionDemo from './mediation-regression-demo.js';
import spectralSeries from './spectral-series.js';
import bloodPressureFollowUp from './blood-pressure-follow-up.js';
import careCascade from './care-cascade.js';
import clinicControlRates from './clinic-control-rates.js';
import dailyHeatVisits from './daily-heat-visits.js';
import outbreakLineList from './outbreak-line-list.js';
import patientPathways from './patient-pathways.js';
import symptomSeverityVisits from './symptom-severity-visits.js';
import townPopulation from './town-population.js';
import treatedOlderPatients from './treated-older-patients.js';
import tumourResponseTrial from './tumour-response-trial.js';
import wardIncidentReports from './ward-incident-reports.js';
import wardTransfers from './ward-transfers.js';
import clinicProgrammeYears from './clinic-programme-years.js';
import backPainPatients from './back-pain-patients.js';
import bottleFilling from './bottle-filling.js';
import drinkTastes from './drink-tastes.js';
import healthCourse from './health-course.js';
import imageReadings from './image-readings.js';
import lunchIllness from './lunch-illness.js';
import rehabProgramme from './rehab-programme.js';
import relapseFollowUp from './relapse-follow-up.js';
import wardWeeklyQuality from './ward-weekly-quality.js';
import sleepAndReaction from './sleep-and-reaction.js';
import vaccineTrials from './vaccine-trials.js';
import smallStudyEffects from './small-study-effects.js';
import bicycleHelmets from './bicycle-helmets.js';
import bloodTestsLong from './blood-tests-long.js';
import bottleSamples from './bottle-samples.js';

export const presetDatasets = Object.fromEntries([ar1AcfSequence, monthlyWhiteNoiseResiduals, simpleFirstDifferences, forecastErrorPairs, logTransformedLevelSeries, monthlySeasonalGaps, monthlyResidualSigns, monthlySeasonalOutliers, periodicSplineCycle, runningMedianEndpoints, causalBalanceStudy, pairedTestAgreement, diagnosticAccuracyTable, pairedMeasurements, independentProportionTable, matchedBinaryTests, metaAnalysisVarianceData, competingRisksCohort, coxmeClinicSurvival, fourObjectDistanceMatrix, sixObjectClusterDistanceMatrix, raterAgreement, metaContinuousStudies, treatmentRankings, doseResponse, longObservations, betaProportions, pairedComparisons, pairedComparisonCounts, glmnetCrossValidation, selfStartLogistic, standardizedResidualGrid, seContrastDemo, negativeBinomialTheta, tobitLeftCensored, ordinalLongitudinal, longitudinalMixed, numericalStress, basicVectors, generalizedQStudies, mediationRegressionDemo, spectralSeries, bloodPressureFollowUp, careCascade, clinicControlRates, dailyHeatVisits, outbreakLineList, patientPathways, symptomSeverityVisits, townPopulation, treatedOlderPatients, tumourResponseTrial, wardIncidentReports, wardTransfers, clinicProgrammeYears, backPainPatients, bottleFilling, drinkTastes, healthCourse, imageReadings, lunchIllness, rehabProgramme, relapseFollowUp, wardWeeklyQuality, sleepAndReaction, vaccineTrials, smallStudyEffects, bicycleHelmets, bloodTestsLong, bottleSamples].map((item) => [item.id, item]));

/** A preset dataset as Studio data (new IDs; a numeric column without a role gets the default role). */
export function presetDatasetToData(definition, locale = 'en') {
  const name = definition.name?.[locale] ?? definition.name?.en ?? definition.id;
  const variables = definition.variables.map((variable, index) => {
    const values = definition.rows.map((row) => row[index]);
    const numeric = ['number', 'integer'].includes(variable.type);
    return {
      id: crypto.randomUUID(), name: variable.name, label: variable.label ?? variable.name, type: variable.type,
      role: variable.role ?? (numeric ? defaultNumericRole(values) : 'nominal'),
      ...(variable.levels ? { levels: variable.levels } : {}),
    };
  });
  const rows = definition.rows.map((row, rowIndex) => Object.fromEntries([
    ['__rowId', String(rowIndex + 1)],
    ...variables.map((variable, index) => [variable.name, row[index] ?? null]),
  ]));
  return { id: crypto.randomUUID(), name, revision: 0, variables, rows };
}
