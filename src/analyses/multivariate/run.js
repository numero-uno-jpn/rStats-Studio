import { optionText } from '../../i18n/options/index.js';
import { formatMultivariateSummary, runMultivariateAnalysis } from '../../services/multivariate-analysis.js';
import { loadRStatsArea, loadRStatsPlot } from '../../services/rstats.js';
import { canonicalCorrelation, MultivariateProblem } from './canonical.js';
import { multipleCorrespondence } from './multiple-correspondence.js';

// The methods with a module of their own.
const OWN = {
  cancor: (dataset, getOption, engine) => canonicalCorrelation(dataset, { first: getOption('multivariateCanonicalFirst'), second: getOption('multivariateCanonicalSecond') }, engine),
  mca: (dataset, getOption, engine) => multipleCorrespondence(dataset, {
    variables: getOption('multivariateMcaVariables'), supplementary: getOption('multivariateMcaSupplementary'), lambda: getOption('multivariateMcaLambda'), dimensions: getOption('multivariateMcaDimensions'),
  }, engine),
};

export async function run({ api, sourceRows, executionDataset, executionLocale, executionOptions, getOption, rs }) {
  let result;
  const multivariateApi = await loadRStatsArea('multivariate');
  const own = OWN[getOption('multivariateMethod')];
  if (own) {
    try {
      result = own(executionDataset, getOption, { core: rs, multivariate: multivariateApi });
    } catch (error) { throw error instanceof MultivariateProblem ? new Error(optionText(executionLocale)(`multivariate.problem.${error.code}`)) : error; }
    return { ...result, formatted: api.formatResult(result.values, executionLocale) };
  }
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
    labelVariable: ['cluster', 'kmeans', 'mds'].includes(getOption('multivariateMethod')) ? getOption('multivariateLabelVariable') : '',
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
  const multivariateResult = await runMultivariateAnalysis(executionDataset, multivariateOptions, { core: rs, multivariate: multivariateApi, plot: plotApi, sourceRows });
  if (multivariateResult.randomness) executionOptions.multivariateSeed = String(multivariateResult.randomness.seed);
  result = { ...multivariateResult, values: multivariateResult.fit, formatted: formatMultivariateSummary(multivariateResult, executionLocale) };
  return result;
}
