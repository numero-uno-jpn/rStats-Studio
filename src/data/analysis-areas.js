// Where each analysis stands in the "Analysis" dialog (components/AnalysisBrowser.vue, docs/UI_SPECIFICATION.ja.md §38):
// areas on the left, headings and analyses on the right. `@name` is a dedicated analysis (data/analysis-catalogue.js),
// any other name a function with a generated form. Every analysis is listed exactly once (tests/analysis-areas.test.js);
// COMMON repeats those most people look for. The names of areas and headings are in i18n/analysis-browser.js.

/** The first page: the common analyses by question. `heading` is an area or a heading id. */
export const COMMON = [
  { heading: 'describe', list: '@descriptives @frequencies shapiroTest cronbachAlpha' },
  { heading: 'compare', list: '@groups @repeated @one-sample aovEz' },
  { heading: 'compare.proportions', list: '@contingency binomCI mcnemarTest' },
  { heading: 'relationships', list: '@correlation @bland-altman icc roc' },
  { heading: 'models', list: '@regression @glm multinom lmer' },
  { heading: 'survival', list: '@survival @coxph @cuminc' },
  { heading: 'samplesize', list: 'powerTTest powerPropTest pwrAnovaTest' },
  { heading: 'multivariate', list: '@multivariate factanal' },
  { heading: 'causal', list: '@propensity @did' },
  { heading: 'quality', list: '@quality-control' },
  { heading: 'meta-analysis', list: '@meta @meta-subgroup @meta-regression @publication-bias @meta-influence @meta-cumulative @network-meta' },
  { heading: 'time-series', list: '@arima @ets @forecast-comparison @tscv @decomposition @stationarity @spectral-analysis' },
];

export const AREAS = [
  {
    id: 'describe', icon: '∑', groups: {
      summary: '@descriptives @frequencies mean median sd variance IQR range quantile fivenum boxplotStats cv mad meanAD skewness kurtosis geometricMean weightedMean modes',
      tables: 'table xtabs tabulate medpolish',
      normality: 'shapiroTest lillieTest adTest cvmTest sfTest pearsonTest jarqueBeraTest qqnorm qqline',
      shape: 'hist density ecdf',
      outliers: 'grubbsTest',
      reliability: 'cronbachAlpha omega',
    },
  },
  {
    id: 'compare', icon: '⇄', groups: {
      independent: '@groups brunnerMunzelTest kruskalTest onewayTest jonckheereTest williamsTest shirleyWilliamsTest free1way free1waySummary free1wayConfint',
      paired: '@repeated friedmanTest aovEz quadeTest pageTest',
      one: '@one-sample tTest wilcoxTest zTest',
      proportions: '@contingency binomCI binomDiffCI binomRatioCI oddsRatio propTest gTest boschlooTest propTrendTest lblTest pairwisePropTest poissonTest',
      pairedProportions: 'mcnemarTest cochranQTest stuartMaxwellTest',
      posthoc: 'TukeyHSD tukeyTest gamesHowellTest tamhaneT2Test scheffeTest scheffePostHoc glhtDunnett dunnettTest pairwiseTTest kwAllPairsDunnTest dunnTest kwAllPairsConoverTest kwAllPairsNemenyiTest dscfAllPairsTest pairwiseWilcoxTest kwManyOneDunnTest kwManyOneConoverTest manyOneUTest frdAllPairsConoverTest frdAllPairsNemenyiTest frdManyOneNemenyiTest pAdjust',
      spread: 'leveneTest bartlettTest flignerTest varTest ansariTest moodTest ksTest',
      equivalence: 'tost tTOST logTOST bootTTOST wilcoxTOST binomDiffEquivalenceTest',
      effect: 'cohensD hedgesG etaSquared epsilonSquared omegaSquared esH esW1 esW2 cohenES',
      anova: 'aov aovSummary anova Anova',
    },
  },
  {
    id: 'relationships', icon: '↗', groups: {
      correlation: '@correlation corTest partialR polychor polyserial goodmanKruskalGamma',
      agreement: '@bland-altman blandAltman blandAltmanRegression blandAltmanRepeated mcreg icc ICC kappa2 kappamFleiss kendallW',
      diagnostic: 'diagnosticTests roc auc ciAuc coords ciCoords rocTest smoothRoc multiclassRoc covRoc varRoc',
      paired: 'btm btAbilities countsToBinomial',
    },
  },
  {
    id: 'models', icon: 'ƒ', groups: {
      linear: '@regression lm rlm rq tobit isoreg line',
      generalized: '@glm glm glmNb betareg clogit multinom polr clm loglm loglin',
      mixed: 'lmer glmer clmm geeglm',
      selection: 'step stepAIC add1 drop1 extractAIC cvLm glmnet cvGlmnet',
      emm: 'emmeans pairs contrast emmTest emmConfint emmSummary emtrends jointTests refGrid regrid qvcalc worstErrors',
      smooth: 'loess loessSmooth lowess smoothSpline ksmooth supsmu ppr interpSpline periodicSpline runmed tukeySmooth smoothEnds',
      nonlinear: 'nls getInitial SSlogis SSfpl SSgompertz SSweibull SSmicmen SSasymp SSasympOff SSasympOrig SSbiexp SSfol',
      inference: 'coeftest coefci confint glmConfint vcovHC vcovCL kenwardRoger',
      diagnostics: 'lmInfluence lmInfluenceMeasures lmCooksDistance lmHatvalues lmRstandard lmRstudent lmDffits lmDfbeta lmDfbetas lmCovratio glmInfluence glmInfluenceMeasures glmResiduals glmCooksDistance glmHatvalues glmRstandard glmRstudent glmDffits glmDfbeta glmDfbetas glmCovratio alias clmNominalTest clmScaleTest loglmResiduals betaregResiduals',
      compared: 'glmAnova glmNbAnova lmerAnova glmerAnova clmAnova clmmAnova geeAnova loglmAnova multinomAnova polrAnova rqAnova nlsAnova anovaLoess geeQIC',
      predicted: 'predict glmPredict lmerPredict glmerPredict clmPredict clmmPredict geePredict multinomPredict polrPredict betaregPredict rqPredict rqPredictInterval glmnetPredict nlsPredict predictLoess predictSmoothSpline pprPredict',
      summarized: 'glmSummary lmerSummary glmerSummary clmSummary clmmSummary geeSummary multinomSummary polrSummary betaregSummary rlmSummary rqSummary tobitSummary nlsSummary glmnetCoef confintLmer confintGlmer clmConfint multinomConfint polrConfint betaregConfint nlsConfint clmVcov clmmVcov geeVcov multinomVcov polrVcov rlmVcov nlsVcov dummyCoef modelTables proj seContrast thetaMl thetaMd thetaMm',
    },
  },
  {
    id: 'survival', icon: '◷', groups: {
      curves: '@survival survfit survdiff rmst2',
      cox: '@coxph coxph coxZph survfitCoxph coxphResiduals coxme coxmePredict coxmeAnova',
      competing: '@cuminc cuminc timepoints crr predictCrr',
      parametric: 'survreg survregPredict survregResiduals',
      timeRoc: 'timeROC survivalROC timeROCConfint timeROCCompare timeROCAucCurve timeROCAucDiff seSpPPVNPV',
    },
  },
  {
    id: 'samplesize', icon: '𝑛', groups: {
      sizeMeans: 'powerTTest pwrTTest pwrT2nTest pwrNormTest twoSampleMeanEquality twoSampleMeanNis twoSampleMeanEquivalence epiSssupc epiSsninfc epiSsequc',
      sizeAnova: 'pwrAnovaTest powerAnovaTest wpRmanova powerFree1wayTest pwrF2Test',
      sizeProportions: 'powerPropTest pwr2pTest pwr2p2nTest pwrPTest pwrChisqTest powerPaired2x2 ssizePaired2x2 mcnemarSampleSize twoSampleProportionEquality twoSampleProportionNis twoSampleProportionEquivalence epiSssupb epiSsninfb epiSsequb',
      sizeRelations: 'pwrRTest wpCorrelation powerRocTest',
      sizeSurvival: 'powerCT ssizeCT powerEpi ssizeEpi powerEpiInt numDEpi powerStratify ssizeStratify coxEquality coxNis coxEquivalence twoSampleSurvivalEquality twoSampleSurvivalNis twoSampleSurvivalEquivalence',
      sizeEstimates: 'epiSssimpleestc epiSssimpleestb',
      sizeStages: 'ph2single ph2simon selectionDesign gsdesignNormal gsdesignBinomial gsdesignSurvival',
    },
  },
  {
    id: 'multivariate', icon: '◫', groups: {
      reduction: '@multivariate factanal ca caSummary caCoord cmdscale isoMDS sammon',
      clusters: 'hclust cutree kmeans ckmeans silhouette dist asDist classIntervals',
      classification: 'lda ldaPredict naiveBayes naiveBayesPredict',
      manova: 'manova manovaSummary',
    },
  },
  {
    id: 'causal', icon: '⇢', groups: {
      effect: '@did',
      balance: '@propensity match weightit balTab tableOneSmd matchWeights weightSummary trimWeights',
      mediation: 'mediate mediationMonteCarlo sobelTest moderatedMediation simSlopes johnsonNeyman',
    },
  },
  {
    id: 'meta-analysis', icon: '◇', groups: {
      pooled: '@meta @meta-subgroup @meta-regression @meta-cumulative rma rmaMv rmaMh rmaPeto rmaGlmm metagen metareg metacum',
      byOutcome: 'metacont metabin metacor metainc metamean metaprop metapropGlmm metarate',
      bias: '@publication-bias @meta-influence metabias regtest ranktest trimfill metainf baujat',
      heterogeneity: 'heterogeneityIntervals genqInterval confintRma',
      network: '@network-meta netmeta netrank netleague netsplit netmeasures decompDesign netconnection netcomb discomb netposet',
      metaSteps: 'escalc vcalc predictRma predictRmaMv confintRmaMv profileRmaMv robustRma emmprep',
    },
  },
  {
    id: 'time-series', icon: '∿', groups: {
      forecasts: '@arima @ets @forecast-comparison @tscv autoArima forecastArima arima arima0 ar ets ses holt hw holtWinters stlf stlm tslm thetaf croston structTS meanf naive snaive rwf forecast dmTest',
      seasonal: '@decomposition stl mstl decompose seasadj trendcycle seasonalComponent remainder ma',
      stationary: '@stationarity adfTest kpssTest ppTest ocsbTest poTest ndiffs nsdiffs kpssStatistic',
      serial: 'acf pacf ccf acf2Ar boxTest checkresiduals runsTest terasvirtaTest whiteTest tsdiag',
      spectral: '@spectral-analysis spectrum specPgram specAr cpgram findfrequency fft specTaper convolve',
      prepared: 'boxCox boxCoxLambda invBoxCox diff diffinv naInterp tsclean tsoutliers tsFilter ewmaSmooth',
      forecastSteps: 'forecastEts forecastFromArima forecastStlm predictAr predictArima predictHoltWinters arimaorder tsSmooth',
    },
  },
  {
    id: 'quality', icon: '◉', groups: {
      charts: '@quality-control qcc cusum ewma medianChart mqcc paretoChart',
      capability: 'processCapability ocCurves qccGroups qccOverdispersionTest',
    },
  },
  {
    // Not analyses of the data: probabilities, random numbers, and steps for those who build an analysis themselves.
    id: 'tools', icon: '⚙', groups: {
      cumulative: 'pnorm pt pchisq pf pbinom ppois pbeta pgamma pexp punif plnorm pweibull plogis pcauchy pgeom phyper pnbinom pinvgamma plaplace ppareto ptriang pkumar parcsine ptukey pgrubbs psignrank pwilcox psmirnov pWeightedChisq pbirthday pmvnorm pmvt pbvnorm',
      quantiles: 'qnorm qt qchisq qf qbinom qpois qbeta qgamma qexp qunif qlnorm qweibull qlogis qcauchy qgeom qhyper qnbinom qinvgamma qlaplace qpareto qtriang qkumar qarcsine qtukey qgrubbs qsignrank qwilcox qsmirnov qbirthday qmvnorm qmvt ppoints',
      densities: 'dnorm dt dchisq df dbinom dpois dbeta dgamma dexp dunif dlnorm dweibull dlogis dcauchy dgeom dhyper dnbinom dmultinom dinvgamma dlaplace dpareto dtriang dkumar darcsine dsignrank dwilcox distSummary',
      random: 'sample sampleInt rnorm rt rchisq rf rbinom rpois rbeta rgamma rexp runif rlnorm rweibull rlogis rcauchy rgeom rhyper rnbinom rmultinom rinvgamma rlaplace rpareto rtriang rkumar rarcsine rsignrank rwilcox rsmirnov r2dtable rfree1way simulateLmer simulateGlmer setSeed RNGkind getRandomSeed setRandomSeed nextRNGStream nextRNGSubStream',
      arithmetic: 'sum prod cumsum cumprod cummax cummin rank cut findInterval pretty scale unique bwNrd bwNrd0',
      reshape: 'subset split merge pivotLonger pivotWider toRows naOmit survSplit replications',
      modelParts: 'modelMatrix bs ns splineDesign predictBasis predictSpline polySpline backSpline splineKnots splineOrder psiHuber psiBisquare psiHampel naResid',
    },
  },
];

const sectionOf = (name) => (name.startsWith('@') ? name.slice(1) : `rs:${name}`);
export const sectionsIn = (list) => list.split(' ').filter(Boolean).map(sectionOf);

/** Section id → { area, group }: the page and the heading it stands under. */
export const PLACES = new Map(AREAS.flatMap((area) => Object.entries(area.groups)
  .flatMap(([group, list]) => sectionsIn(list).map((section) => [section, { area: area.id, group: `${area.id}.${group}` }]))));
/** The analyses of the first page, in its order. */
/**
 * Analyses that are the dedicated one again, with every setting of the function. The list and the search name the dedicated
 * one only; the other opens from it ("Open with all settings") and is found by the name of its function.
 */
const SAME = {
  groups: 'onewayTest kruskalTest brunnerMunzelTest jonckheereTest', repeated: 'friedmanTest pageTest', 'one-sample': 'tTest wilcoxTest', correlation: 'corTest', 'bland-altman': 'blandAltman', regression: 'lm polr', glm: 'glm',
  survival: 'survfit', coxph: 'coxph', cuminc: 'cuminc', 'quality-control': 'qcc',
  meta: 'metagen rmaMh rmaPeto', 'meta-regression': 'metareg', 'publication-bias': 'metabias', 'meta-influence': 'metainf', 'meta-cumulative': 'metacum', 'network-meta': 'netmeta',
  stationarity: 'ndiffs nsdiffs', decomposition: 'stl mstl', 'spectral-analysis': 'specPgram specAr', arima: 'arima autoArima', ets: 'ets',
};
/** `rs:<function>` → the dedicated analysis it repeats. */
export const SAME_AS = new Map(Object.entries(SAME).flatMap(([id, list]) => list.split(' ').map((fn) => [`rs:${fn}`, id])));

export const COMMON_SECTIONS = COMMON.flatMap(({ list }) => sectionsIn(list));
