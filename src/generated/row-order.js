// Does a card of a generated analysis become out of date when the rows are only put in another order? Yes, unless its function
// is listed here: charts by time, residuals and predictions follow the rows, and some tests take the groups as they come.
// Not listed either: fitted models (other analyses read their values row by row) and time series. A function may be added when
// tests/generated-row-order.test.js passes with it: every example gives the same result with the rows in other orders.
export const ROW_ORDER_FREE = new Set([
  'ICC', 'IQR', 'auc', 'betaregConfint', 'betaregSummary', 'blandAltmanRepeated', 'boxplotStats', 'brunnerMunzelTest',
  'btAbilities', 'bwNrd', 'bwNrd0', 'ciAuc', 'clmAnova', 'clmConfint', 'clmNominalTest', 'clmScaleTest', 'clmSummary',
  'clmVcov', 'cochranQTest', 'cohensD', 'confintGlmer', 'confintLmer', 'confintRma', 'coords', 'coxZph', 'coxmeAnova',
  'cronbachAlpha', 'cv', 'cvmTest', 'decompDesign', 'density', 'discomb', 'dummyCoef', 'ecdf', 'extractAIC', 'fivenum',
  'frdAllPairsConoverTest', 'frdAllPairsNemenyiTest', 'frdManyOneNemenyiTest', 'free1wayConfint', 'free1waySummary',
  'friedmanTest', 'geeAnova', 'geeQIC', 'geeSummary', 'geeVcov', 'genqInterval', 'geometricMean', 'glmAnova', 'glmConfint',
  'glmSummary', 'glmnetCoef', 'hedgesG', 'hist', 'icc', 'kappa2', 'kappamFleiss', 'kendallW', 'ksmooth', 'kurtosis',
  'lmerAnova', 'lmerSummary', 'loessSmooth', 'logTOST', 'lowess', 'mad', 'manovaSummary', 'mcreg', 'mean', 'meanAD',
  'median', 'metabias', 'netcomb', 'netconnection', 'netleague', 'netmeasures', 'netrank', 'netsplit', 'omega', 'pageTest',
  'paretoChart', 'partialR', 'polrConfint', 'polrSummary', 'polyserial', 'powerRocTest', 'pretty', 'prod', 'propTrendTest',
  'qqline', 'quadeTest', 'quantile', 'range', 'ranktest', 'regtest', 'replications', 'rlmSummary', 'rlmVcov', 'rmst2',
  'rqAnova', 'rqSummary', 'sd', 'seContrast', 'seSpPPVNPV', 'shirleyWilliamsTest', 'skewness', 'smoothRoc', 'sobelTest',
  'splineKnots', 'splineOrder', 'sum', 'supsmu', 'survdiff', 'survivalROC', 'tTOST', 'tabulate', 'thetaMd', 'thetaMl',
  'thetaMm', 'timepoints', 'tobitSummary', 'tost', 'varRoc', 'variance', 'vcovHC', 'weightedMean', 'wilcoxTOST',
  'williamsTest', 'xtabs', 'zTest',
]);

/** Does the result of a binding (generated/bindings) depend on the order of the rows? */
export const readsRowOrder = (binding) => !ROW_ORDER_FREE.has(binding.fn);
