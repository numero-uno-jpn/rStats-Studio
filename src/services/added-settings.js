import { withSharesAsLevels } from './forecast-level.js';
import { savedForms } from '../generated/saved-forms.js';

// Settings that an analysis was given after cards with it had been saved. A card without them was calculated with what is
// written here, so it is opened and calculated again with that, whatever the form happens to show.
const ADDED = {
  analysisRowFilters: {},
  frequencyGoodness: 'none', frequencyShares: '', frequencyTestAlternative: 'two.sided', frequencyTestConfidence: 0.95, frequencyCiMethod: 'wilson',
  contingencyAlternative: 'two.sided', contingencyConfidence: 0.95, contingencyPrevalence: '',
  contingencyOddsMethod: 'wald', contingencyRatioMethod: 'katz.log', contingencyDifferenceMethod: 'score', descriptivesConfidence: 0.95, controlIntervals: false, repeatedIntervals: false,
  contingencyStrataVariable: '', ttestSignedTests: false, survivalTrend: false,
  correlationAdjustVariables: [],
  coxWeights: '', coxChangeVariables: [], coxLevels: {},
  psTerms: [],
  glmEventValue: '1', glmSubgroupExposureVariable: '', glmSubgroupVariables: [],
  glmErrors: 'model', glmClusterVariable: '', glmTrialsVariable: '', regressionErrors: 'model', regressionClusterVariable: '',
  multivariateCanonicalFirst: [], multivariateCanonicalSecond: [], multivariateMcaVariables: [], multivariateMcaSupplementary: [], multivariateMcaLambda: 'adjusted', multivariateMcaDimensions: 2,
  metaPooledConfidence: 0.95, metaMoreModeratorVariables: [],
  metaBinaryPooledAdd: 0.5, metaBinaryPooledTo: 'none', metaBinaryPooledDrop00: false,
  regressionEmmAt: '{}', ordinalConfidence: 0.95, ordinalCiMethod: 'wald',
  arimaSearchApproximation: 'auto',
  tscvAutoD: '', tscvAutoSeasonalD: '', tscvAutoStartP: 2, tscvAutoStartQ: 2, tscvAutoStartSeasonalP: 1, tscvAutoStartSeasonalQ: 1,
  tscvAlpha: '', tscvBeta: '', tscvGamma: '', tscvPhi: '', tscvAllowMultiplicativeTrend: false, tscvOptCrit: 'lik', tscvNmse: 3, tscvBiasAdj: false,
};
// These were settings of the forecast comparison only. A card keeps every setting there is: in an ARIMA card of that time they
// are those of the other analysis, which had no part in it.
const ARIMA_THEN = { arimaAutoD: '', arimaAutoSeasonalD: '', arimaStartP: 2, arimaStartQ: 2, arimaStartSeasonalP: 1, arimaStartSeasonalQ: 1, arimaAlpha: 0.05 };

/** The settings of a card with those it could not have had. */
export function withAddedSettings(options, section) {
  if (!options || typeof options !== 'object') return options;
  const then = section === 'arima' && !Object.hasOwn(options, 'arimaSearchApproximation') ? ARIMA_THEN : {};
  const forms = options.generatedForms ? { generatedForms: savedForms(options.generatedForms) } : {};
  return withSharesAsLevels({ ...structuredClone(ADDED), ...options, ...forms, ...then });
}
