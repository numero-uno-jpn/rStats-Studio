import { formatMultivariateSummary, runMultivariateAnalysis } from '../../services/multivariate-analysis.js';
import { loadRStatsArea, loadRStatsPlot } from '../../services/rstats.js';

export async function run({ sourceRows, executionDataset, executionLocale, executionOptions, getOption, rs }) {
  let result;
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
