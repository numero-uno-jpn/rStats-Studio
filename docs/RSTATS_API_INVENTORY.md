# rStats.js 1.52.3 public API inventory

Generated from the published declaration entry points of the pinned package release. Type-only exports are excluded; runtime exports are checked by the Studio test suite. This inventory is the method-discovery baseline, not a claim that every method already has a guided workflow.

- Package: `@numero-uno-jpn/rstats@1.52.3` (counts and names of the exports: 2027-01-02; the audits of parameters and options below are of 1.44.7)
- Source: the runtime exports of the entry points of the npm package
- Entry points inventoried: 18
- Declared runtime export names before duplicate resolution: 953
- Unique function/export names across entry points: 949

| Entry point | Declared runtime exports | Current integration policy |
|---|---:|---|
| `/distributions` | 128 | Lazy-load on demand; catalogue all exports; expose documented inputs/options through the API workbench |
| `/tests` | 297 | Lazy-load on demand; catalogue all exports; expose documented inputs/options through the API workbench |
| `/linalg` | 42 | Lazy-load on demand; catalogue all exports; expose documented inputs/options through the API workbench |
| `/descriptive` | 74 | Lazy-load on demand; catalogue all exports; expose documented inputs/options through the API workbench |
| `/numerics` | 19 | Lazy-load on demand; catalogue all exports; expose documented inputs/options through the API workbench |
| `/special` | 25 | Lazy-load on demand; catalogue all exports; expose documented inputs/options through the API workbench |
| `/mixed` | 27 | Lazy-load on demand; catalogue all exports; expose documented inputs/options through the API workbench |
| `/regression` | 95 | Lazy-load on demand; catalogue all exports; expose documented inputs/options through the API workbench |
| `/multivariate` | 30 | Lazy-load on demand; catalogue all exports; expose documented inputs/options through the API workbench |
| `/timeseries` | 103 | Lazy-load on demand; catalogue all exports; expose documented inputs/options through the API workbench |
| `/smoothing` | 27 | Lazy-load on demand; catalogue all exports; expose documented inputs/options through the API workbench |
| `/causal` | 16 | Lazy-load on demand; catalogue all exports; expose documented inputs/options through the API workbench |
| `/plot` | 29 | Lazy-load on demand; catalogue all exports; expose documented inputs/options through the API workbench |
| `/emmeans` | 12 | Lazy-load on demand; catalogue all exports; expose documented inputs/options through the API workbench |
| `/io` | 13 | Lazy-load on demand; catalogue all exports; expose documented inputs/options through the API workbench |
| `/format` | 8 | Lazy-load on demand; catalogue all exports; expose documented inputs/options through the API workbench |
| `/locales` | 6 | Lazy-load on demand; catalogue all exports; expose documented inputs/options through the API workbench |
| `/r-code` | 2 | Lazy-load on demand; writes the R code of an analysis (UI specification §82.1) |

## Declaration metadata coverage audit (record of 1.44.7)

This and the later sections on the API Workbench describe the generator and the workbench of December 2026, which the forms from rstats-ui replaced. Their numbers are not updated.

Pinned declaration snapshot: `@numero-uno-jpn/rstats@1.44.7`. Counts below are **occurrences across exported overload signatures**, not counts of unique conceptual parameters or option keys.

- Export occurrences with callable declaration signatures: **927 / 927**
- Unique exported function names across entry points: **923**
- Overload signatures: **1,040**
- All declared parameter occurrences: **2,507** (includes options/control-object parameter slots)
- Positional argument occurrences after options/control-object extraction: **1,846**
- Raw option-field occurrences across overloads: **2,932**
- Unique method/option-key fields after overload deduplication: **2,541**
- Repeated option-field occurrences removed by deduplication: **391**
- Option keys whose declared kinds differ across overloads: **6** (the generator reports conflicts; only declaration-proven compatible primitive unions are merged)
- Optional parameter occurrences (including options objects): **746**
- Optional positional parameter occurrences: **144**
- Rest parameter occurrences: **15** across 13 exported functions

### Declared parameter kinds (all overload parameter slots)

| Kind | Occurrences |
|---|---:|
| Generic JSON (includes options-object slots) | 1,124 |
| Dataset column / sample | 544 |
| Number | 502 |
| Data frame | 85 |
| Vector | 66 |
| Formula | 49 |
| String | 37 |
| Boolean | 32 |
| Enum | 20 |
| Callback / expression | 20 |
| File / bytes | 13 |
| Rest parameter | 15 |

### Positional argument kinds (options/control objects excluded)

| Kind | Occurrences |
|---|---:|
| Dataset column / sample | 538 |
| Number | 498 |
| Generic JSON | 484 |
| Data frame | 85 |
| Vector | 64 |
| Formula | 49 |
| String | 34 |
| Boolean | 31 |
| Enum | 15 |
| Rest parameter | 15 |
| Callback / expression | 20 |
| File / bytes | 13 |

### Option-field kinds (raw overload occurrences)

| Kind | Occurrences |
|---|---:|
| Number | 851 |
| Boolean | 582 |
| String | 257 |
| Select / literal union | 435 |
| Array | 241 |
| Generic JSON | 255 |
| Nullable boolean | 2 |
| Number-or-array | 65 |
| Number-array-or-string | 15 |
| Record / map | 16 |
| Nullable number | 90 |
| Nullable number-or-string | 10 |
| Boolean-or-string-array | 2 |
| String-or-array | 43 |
| Number-or-string | 19 |
| Nested object | 18 |
| Boolean-or-boolean-array | 1 |
| Boolean-or-number | 9 |
| Boolean-or-number-array | 7 |
| Number-string-array | 2 |
| Nullable string-or-false | 2 |
| Nullable string | 4 |
| Number-or-boolean | 2 |
| Nullable string-or-array | 4 |

Six option-key kind conflicts are reported across overloads. Compatible primitive unions are merged only when their complete value sets are proven equivalent; ambiguous nullable-element vectors, opaque `Sample` combinations, and mixed structures remain generic JSON.

### Exported rest-parameter functions

- `tests.anova(fits: LmFormulaResult[])`
- `linalg.cbind(args: Operand[])` and `linalg.cbind(frames: DataFrame[])`
- `linalg.rbind(args: Operand[])` and `linalg.rbind(frames: DataFrame[])`
- `descriptive.completeCases(args: (MissingVector | DataFrame)[])`
- `mixed.clmmAnova(fits: OrdinalLikelihoodFit[])`
- `mixed.coxmeAnova(fits: (CoxmeResult | CoxphFormulaResult)[])`
- `regression.multinomAnova(fits: MultinomResult[])`
- `regression.polrAnova(fits: PolrResult[])`
- `regression.clmAnova(rest: (OrdinalLikelihoodFit | ClmAnovaOptions)[])`
- `regression.nlsAnova(fits: NlsResult[])`
- `regression.loglmAnova(fits: LoglmResult[])`
- `regression.glmNbAnova(fits: (GlmNbResult | GlmNbFormulaResult)[])`
- `smoothing.anovaLoess(fits: LoessResult[])`

The API Workbench renders rest parameters as JSON arrays and expands their elements into positional arguments. A browser test exercises the real `linalg.cbind` rest signature through GUI → Formula → GUI and execution.

### JSON fallback shape audit

| Shape | Raw occurrences |
|---|---:|
| Array / tuple | 87 |
| Union | 58 |
| Named / opaque | 48 |
| Record / map | 58 |
| Indexed access | 4 |

These are kept as JSON until their full type semantics can be represented without losing valid values. Fixed-shape inline object types are now parsed into nested editors.

### Interpretation and remaining gaps

- Every declared export occurrence has an extracted signature, but signature extraction is not proof that every inferred type is semantically perfect.
- Generic JSON remains a substantial positional argument kind (484 occurrences); nested/union types and matrix-specific inference need further work.
- The matrix editor is available as a manual GUI kind, but no declaration parameter was classified as a matrix in this snapshot.
- The current generated inventory has 255 generic JSON option fields: 87 array/tuple, 58 union, 48 named/opaque, 58 record/map, and 4 indexed-access occurrences. Eighteen declaration-derived nested-object fields are exposed recursively, including seven inline object types. `SmoothSplineControl` is limited to its five declared fields; `glm`'s indexed `contrasts` and `levels` records remain JSON; scalar-or-vector `OptimControl` fields remain JSON.
- Raw field counts repeat across overloads; the generated UI deduplicates by method and option key.

## Export names by entry point
### Probability distributions (`/distributions`)

`dnorm`, `pnorm`, `qnorm`, `dgamma`, `pgamma`, `qgamma`, `dchisq`, `pchisq`, `qchisq`, `dpois`, `ppois`, `qpois`, `dbeta`, `pbeta`, `qbeta`, `dbinom`, `pbinom`, `qbinom`, `dmultinom`, `dt`, `pt`, `qt`, `df`, `pf`, `qf`, `dunif`, `punif`, `qunif`, `dexp`, `pexp`, `qexp`, `dlnorm`, `plnorm`, `qlnorm`, `dlogis`, `plogis`, `qlogis`, `dcauchy`, `pcauchy`, `qcauchy`, `dweibull`, `pweibull`, `qweibull`, `dgeom`, `pgeom`, `qgeom`, `dnbinom`, `pnbinom`, `qnbinom`, `dhyper`, `phyper`, `qhyper`, `dsignrank`, `psignrank`, `qsignrank`, `dwilcox`, `pwilcox`, `qwilcox`, `ptukey`, `qtukey`, `pmvt`, `pmvnorm`, `qmvt`, `qmvnorm`, `pbvnorm`, `dinvgamma`, `pinvgamma`, `qinvgamma`, `dkumar`, `pkumar`, `qkumar`, `dpareto`, `ppareto`, `qpareto`, `dtriang`, `ptriang`, `qtriang`, `dlaplace`, `plaplace`, `qlaplace`, `darcsine`, `parcsine`, `qarcsine`, `distSummary`, `setSeed`, `getRandomSeed`, `setRandomSeed`, `RNGkind`, `nextRNGStream`, `nextRNGSubStream`, `runif`, `rnorm`, `rexp`, `rlnorm`, `rlogis`, `rcauchy`, `rweibull`, `rgamma`, `rchisq`, `rt`, `rf`, `rbeta`, `rpois`, `rgeom`, `rnbinom`, `rbinom`, `rmultinom`, `rsignrank`, `rwilcox`, `sample`, `sampleInt`, `rhyper`, `r2dtable`, `mvrnorm`, `rWishart`, `psmirnov`, `qsmirnov`, `rsmirnov`, `pbirthday`, `qbirthday`, `rinvgamma`, `rkumar`, `rpareto`, `rtriang`, `rlaplace`, `rarcsine`, `setWarningHandler`, `rnegbin`

### Hypothesis tests and models (`/tests`)

`tTest`, `chisqTest`, `fisherTest`, `wilcoxTest`, `corTest`, `pAdjust`, `binomTest`, `poissonTest`, `propTest`, `binomCI`, `binomDiffCI`, `binomRatioCI`, `oddsRatio`, `tost`, `binomDiffEquivalenceTest`, `tTOST`, `tsumTOST`, `bootTTOST`, `logTOST`, `wilcoxTOST`, `boschlooTest`, `pairedPropDiffCI`, `gTest`, `stuartMaxwellTest`, `goodmanKruskalGamma`, `lblTest`, `mcnemarTest`, `varTest`, `bartlettTest`, `kruskalTest`, `friedmanTest`, `cochranQTest`, `quadeTest`, `flignerTest`, `moodTest`, `pageTest`, `onewayTest`, `shapiroTest`, `mantelhaenTest`, `ansariTest`, `brunnerMunzelTest`, `ksTest`, `pairwiseTTest`, `pairwiseWilcoxTest`, `pairwisePropTest`, `aov`, `TukeyHSD`, `zTest`, `lm`, `confint`, `predict`, `lmHatvalues`, `lmRstandard`, `lmRstudent`, `lmCooksDistance`, `naResid`, `lmInfluence`, `lmDfbeta`, `lmDfbetas`, `lmDffits`, `lmCovratio`, `lmInfluenceMeasures`, `glmInfluence`, `glmDfbeta`, `glmDfbetas`, `glmDffits`, `glmCovratio`, `glmRstudent`, `glmInfluenceMeasures`, `glm`, `glmSummary`, `glmResiduals`, `glmHatvalues`, `glmRstandard`, `glmCooksDistance`, `glmPredict`, `glmConfint`, `step`, `stepAIC`, `drop1`, `add1`, `extractAIC`, `svyglm`, `survfitCoxph`, `vcovHC`, `vcovCL`, `coeftest`, `coefci`, `glmAnova`, `modelMatrix`, `anova`, `aovSummary`, `Anova`, `mauchlyTest`, `powerTTest`, `powerPropTest`, `powerAnovaTest`, `pwrTTest`, `pwrT2nTest`, `pwr2pTest`, `pwr2p2nTest`, `pwrPTest`, `pwrNormTest`, `pwrRTest`, `pwrChisqTest`, `pwrAnovaTest`, `pwrF2Test`, `esH`, `esW1`, `esW2`, `cohenES`, `cohensD`, `hedgesG`, `etaSquared`, `omegaSquared`, `epsilonSquared`, `aovEz`, `dscfAllPairsTest`, `kwAllPairsDunnTest`, `kwManyOneDunnTest`, `dunnettTest`, `gamesHowellTest`, `tukeyTest`, `manyOneUTest`, `dunnTest`, `glhtDunnett`, `kwAllPairsConoverTest`, `kwManyOneConoverTest`, `kwAllPairsNemenyiTest`, `frdAllPairsConoverTest`, `frdAllPairsNemenyiTest`, `frdManyOneNemenyiTest`, `williamsTest`, `shirleyWilliamsTest`, `scheffeTest`, `scheffePostHoc`, `kendallW`, `survdiff`, `survfit`, `rmst2`, `coxph`, `coxphResiduals`, `survSplit`, `tmerge`, `tmergeCounts`, `clogit`, `coxZph`, `leveneTest`, `propTrendTest`, `jonckheereTest`, `adTest`, `cvmTest`, `lillieTest`, `sfTest`, `pearsonTest`, `kappa2`, `kappamFleiss`, `icc`, `cronbachAlpha`, `partialR`, `roc`, `auc`, `coords`, `multiclassRoc`, `smoothRoc`, `ciCoords`, `ciAuc`, `rocTest`, `varRoc`, `covRoc`, `powerRocTest`, `timeROC`, `timeROCConfint`, `timeROCCompare`, `timeROCAucCurve`, `timeROCAucDiff`, `seSpPPVNPV`, `survivalROC`, `diagnosticTests`, `blandAltman`, `blandAltmanRegression`, `blandAltmanRepeated`, `mcreg`, `ICC`, `factanal`, `omega`, `polychor`, `polyserial`, `setWarningHandler`, `cuminc`, `timepoints`, `crr`, `predictCrr`, `survreg`, `survregPredict`, `survregResiduals`, `epiSsequb`, `epiSsequc`, `epiSsninfb`, `epiSsninfc`, `epiSssupb`, `epiSssupc`, `powerPaired2x2`, `ssizeCT`, `powerCT`, `ssizeEpi`, `powerEpi`, `numDEpi`, `ph2simon`, `ph2single`, `powerEpiInt`, `ssizeEpiInt`, `powerStratify`, `ssizeStratify`, `ssizePaired2x2`, `epiSssimpleestb`, `epiSssimpleestc`, `twoSampleProportionEquality`, `twoSampleProportionEquivalence`, `twoSampleProportionNis`, `twoSampleMeanEquality`, `twoSampleMeanEquivalence`, `twoSampleMeanNis`, `twoSampleSurvivalEquality`, `twoSampleSurvivalEquivalence`, `twoSampleSurvivalNis`, `coxEquality`, `coxEquivalence`, `coxNis`, `mcnemarSampleSize`, `wpRmanova`, `wpCorrelation`, `selectionDesign`, `gsdesignBinomial`, `gsdesignNormal`, `gsdesignSurvival`, `escalc`, `rma`, `confintRma`, `predictRma`, `regtest`, `tamhaneT2Test`, `grubbsTest`, `pgrubbs`, `qgrubbs`, `metagen`, `heterogeneityIntervals`, `pWeightedChisq`, `genqInterval`, `metabin`, `metacont`, `metainc`, `metacor`, `metamean`, `metarate`, `metaprop`, `metapropGlmm`, `metaSubgroup`, `metabias`, `metareg`, `metainf`, `metacum`, `baujat`, `trimfill`, `netmeta`, `netrank`, `netsplit`, `decompDesign`, `netmeasures`, `pairwise`, `discomb`, `netcomb`, `netleague`, `netposet`, `netconnection`, `rmaMh`, `rmaPeto`, `rmaGlmm`, `rmaMv`, `robustRma`, `predictRmaMv`, `profileRmaMv`, `confintRmaMv`, `vcalc`, `ranktest`, `free1way`, `free1waySummary`, `free1wayConfint`, `rfree1way`, `powerFree1wayTest`, `ciSe`, `ciSp`, `ciThresholds`, `concordance`, `cumulRmaMh`, `leave1outRmaMh`, `gamesHowellIntervals`

### Linear algebra (`/linalg`)

`crossprod`, `tcrossprod`, `backsolve`, `forwardsolve`, `norm`, `chol`, `chol2inv`, `qr`, `qrQ`, `qrR`, `qrX`, `qrCoef`, `qrQy`, `qrQty`, `qrResid`, `qrFitted`, `qrSolve`, `solve`, `det`, `determinant`, `rcond`, `svd`, `kappa`, `ginv`, `eigen`, `schur`, `expm`, `matMul`, `add`, `subtract`, `multiply`, `divide`, `outer`, `t`, `diag`, `cbind`, `rbind`, `matrix`, `kronecker`, `seq`, `lu`, `prcomp`

### Descriptive statistics and data manipulation (`/descriptive`)

`sum`, `prod`, `mean`, `weightedMean`, `variance`, `sd`, `median`, `range`, `cumsum`, `cumprod`, `cummax`, `cummin`, `diff`, `quantile`, `IQR`, `fivenum`, `mad`, `rank`, `cov`, `cor`, `tabulate`, `table`, `unique`, `cut`, `findInterval`, `xtabs`, `ftable`, `addmargins`, `propTable`, `marginTable`, `completeCases`, `naOmit`, `hist`, `pretty`, `ecdf`, `density`, `bwNrd0`, `bwNrd`, `ppoints`, `qqnorm`, `qqline`, `boxplotStats`, `lowess`, `skewness`, `kurtosis`, `geometricMean`, `modes`, `meanAD`, `cv`, `scale`, `tapply`, `split`, `aggregate`, `merge`, `subset`, `fromRows`, `toRows`, `pivotLonger`, `pivotWider`, `qcc`, `shewhartRules`, `cusum`, `ewma`, `ewmaSmooth`, `ocCurves`, `processCapability`, `mqcc`, `qccOverdispersionTest`, `paretoChart`, `qccGroups`, `medianChart`, `medpolish`, `powerTransform`, `yjPower`

### Numerical methods and optimization (`/numerics`)

`integrate`, `optimize`, `uniroot`, `approx`, `barylag`, `hermiteInterp`, `spline`, `splinefun`, `splinefunH`, `ode`, `grad`, `hessian`, `jacobian`, `optim`, `optimHess`, `polyroot`, `nlm`, `nlminb`, `constrOptim`

### Special functions (`/special`)

`gamma`, `lgamma`, `beta`, `lbeta`, `choose`, `lchoose`, `factorial`, `lfactorial`, `digamma`, `trigamma`, `psigamma`, `besselI`, `besselK`, `besselJ`, `besselY`, `erf`, `erfc`, `gammainc`, `erfinv`, `erfcinv`, `perm`, `log1pmx`, `lgamma1p`, `log1mexp`, `log1pexp`

### Mixed and ordinal models (`/mixed`)

`lmer`, `lmerContest`, `lmerSummary`, `lmerAnova`, `glmer`, `glmerSummary`, `glmerAnova`, `glmerPredict`, `lmerPredict`, `setWarningHandler`, `simulateLmer`, `simulateGlmer`, `confintLmer`, `confintGlmer`, `bootMerLmer`, `bootMerGlmer`, `clmm`, `clmmSummary`, `clmmVcov`, `clmmPredict`, `clmmAnova`, `coxme`, `coxmePredict`, `coxmeAnova`, `lmerStep`, `lsMeans`, `ranova`

### Regression models (`/regression`)

`rlm`, `rlmSummary`, `rlmVcov`, `psiHuber`, `psiHampel`, `psiBisquare`, `multinom`, `multinomSummary`, `multinomConfint`, `multinomPredict`, `multinomAnova`, `multinomVcov`, `polr`, `polrPredict`, `polrConfint`, `polrAnova`, `polrSummary`, `polrVcov`, `clm`, `clmSummary`, `clmVcov`, `clmPredict`, `clmAnova`, `clmConfint`, `clmNominalTest`, `clmScaleTest`, `nls`, `nlsSummary`, `nlsVcov`, `nlsPredict`, `nlsConfint`, `nlsAnova`, `rq`, `rqPredict`, `rqSummary`, `rqPredictInterval`, `rqAnova`, `geeglm`, `geeSummary`, `geeVcov`, `geePredict`, `geeAnova`, `geeQIC`, `glmnet`, `glmnetCoef`, `glmnetPredict`, `cvGlmnet`, `tobit`, `tobitSummary`, `betareg`, `betaregSummary`, `betaregConfint`, `betaregPredict`, `betaregResiduals`, `loglin`, `loglm`, `loglmResiduals`, `loglmAnova`, `btm`, `btAbilities`, `countsToBinomial`, `qvcalc`, `worstErrors`, `SSlogis`, `SSfpl`, `SSmicmen`, `SSasymp`, `SSasympOff`, `SSasympOrig`, `SSbiexp`, `SSfol`, `SSgompertz`, `SSweibull`, `getInitial`, `mle`, `mleSummary`, `mleProfile`, `mleConfint`, `line`, `proj`, `modelTables`, `seContrast`, `replications`, `alias`, `dummyCoef`, `negativeBinomial`, `thetaMl`, `thetaMd`, `thetaMm`, `glmNb`, `glmNbAnova`, `clmConvergence`, `clmSlice`, `simulateGlm`, `simulateLm`

### Multivariate analysis and clustering (`/multivariate`)

`manova`, `manovaSummary`, `cancor`, `lda`, `ldaPredict`, `dist`, `asDist`, `hclust`, `cutree`, `kmeans`, `silhouette`, `ckmeans`, `classIntervals`, `naiveBayes`, `naiveBayesPredict`, `mahalanobis`, `covWt`, `cov2cor`, `princomp`, `princompPredict`, `princompSummary`, `varimax`, `promax`, `cmdscale`, `ca`, `caSummary`, `caCoord`, `mjca`, `sammon`, `isoMDS`

### Time series and forecasting (`/timeseries`)

`acf`, `pacf`, `ccf`, `arima`, `predictArima`, `minRootModulus`, `boxCox`, `invBoxCox`, `boxCoxLambda`, `forecastArima`, `forecastFromArima`, `ndiffs`, `kpssStatistic`, `kpssPValue`, `stl`, `supsmu`, `mstl`, `seasadj`, `nsdiffs`, `ocsbTest`, `ocsbCritical`, `autoArima`, `ets`, `forecastEts`, `tsFilter`, `boxTest`, `diffinv`, `decompose`, `ar`, `predictAr`, `arima0`, `holtWinters`, `predictHoltWinters`, `meanf`, `rwf`, `naive`, `snaive`, `ses`, `holt`, `hw`, `thetaf`, `croston`, `stlf`, `tslm`, `accuracy`, `ma`, `fourier`, `seasonaldummy`, `monthdays`, `easter`, `easterSunday`, `bizdays`, `dmTest`, `cvLm`, `checkresiduals`, `tsCV`, `arimaorder`, `specAr`, `findfrequency`, `naInterp`, `tsoutliers`, `tsclean`, `seasonalComponent`, `trendcycle`, `remainder`, `stlm`, `forecastStlm`, `forecast`, `adfTest`, `kpssTest`, `ppTest`, `poTest`, `jarqueBeraTest`, `runsTest`, `terasvirtaTest`, `whiteTest`, `fft`, `mvfft`, `nextn`, `convolve`, `kernel`, `kernelValue`, `kernelCoefficients`, `dfKernel`, `bandwidthKernel`, `kernapply`, `specTaper`, `specPgram`, `spectrum`, `cpgram`, `armaAcf`, `armaToMa`, `acf2Ar`, `arimaSim`, `makeArima`, `kalmanLike`, `kalmanRun`, `kalmanSmooth`, `kalmanForecast`, `structTS`, `tsSmooth`, `tsdiag`, `naKalman`

### Smoothing and splines (`/smoothing`)

`runmed`, `smoothEnds`, `tukeySmooth`, `ksmooth`, `isoreg`, `smoothSpline`, `predictSmoothSpline`, `nknotsSmspl`, `loess`, `predictLoess`, `anovaLoess`, `loessSmooth`, `lowess`, `supsmu`, `bs`, `ns`, `predictBasis`, `splineDesign`, `interpSpline`, `periodicSpline`, `polySpline`, `predictSpline`, `backSpline`, `splineKnots`, `splineOrder`, `ppr`, `pprPredict`

### Causal inference and mediation (`/causal`)

`match`, `matchWeights`, `balTab`, `tableOneSmd`, `weightit`, `trimWeights`, `weightSummary`, `mediate`, `simSlopes`, `johnsonNeyman`, `sobelTest`, `mediationMonteCarlo`, `moderatedMediation`, `coxphWeightit`, `glmWeightit`, `lmWeightit`

### Statistical plot data (`/plot`)

`survPlotData`, `cumincPlotData`, `rocPlotData`, `survTableData`, `coxphForestData`, `forestPlotData`, `funnelPlotData`, `netgraphData`, `labbePlotData`, `baujatPlotData`, `qqPlotData`, `densityPlotData`, `boxplotData`, `ecdfPlotData`, `histPlotData`, `lmDiagnosticsData`, `coefPlotData`, `predictionBandData`, `acfPlotData`, `forecastPlotData`, `dendrogramData`, `biplotData`, `emmipData`, `emmPlotData`, `ordinalProbData`, `blandAltmanPlotData`, `qccPlotData`, `cusumPlotData`, `ewmaPlotData`

### Estimated marginal means (`/emmeans`)

`refGrid`, `emmeans`, `contrast`, `pairs`, `emtrends`, `jointTests`, `regrid`, `emmSummary`, `emmConfint`, `emmTest`, `kenwardRoger`, `emmprep`

### Data import (`/io`)

`readSas`, `readXpt`, `readSav`, `readPor`, `readDta`, `asFactor`, `readXlsx`, `excelSheets`, `readTable`, `readCsv`, `readCsv2`, `readDelim`, `readDelim2`

### Result formatting (`/format`)

`format`, `print`, `resolveText`, `toBlocks`, `localeJa`, `localeEn`, `report`, `translateWarning`

### Output locales (`/locales`)

`localeZh`, `localeKo`, `localeEs`, `localeDe`, `localeFr`, `localePt`


## Important notes

- A declaration export may be a runtime function, factory, or utility. The browser registry filters actual runtime values by `typeof value === "function"`.
- The same function name may be re-exported from more than one entry point. The inventory retains per-entry-point provenance; the runtime resolver uses the first explicit area match and reports ambiguity during verification.
- TypeScript-only exports are intentionally excluded because they do not exist at runtime.
- Update this list when the pinned rStats.js version changes.
- The API reference is at https://numero-uno-jpn.github.io/rStats.js/api/ and the release tag is https://github.com/numero-uno-jpn/rStats.js/tree/v1.52.3.
## Studio capability labels

The API Workbench displays one of three honest status labels for each method:

- **Smoke-tested**: at least one automated runtime or reference-fixture test exists. This does not certify all options, edge cases, or statistical semantics.
- **Guided**: a method-specific argument preset or curated option schema exists. Unlisted options remain available in the generic typed editor and advanced JSON.
- **Generic**: the method is discoverable and can be configured through universal positional inputs and the typed options editor; method-specific guidance is pending.

A catalogue entry is not equivalent to a fully validated workflow. The Studio's overall completion status is determined by the full API, argument, option, and statistical-validation criteria in DEVELOPMENT_PLAN.md.
## Generated signatures and option metadata

`scripts/generate-rstats-api-metadata.mjs` reads the pinned package's 17 declaration entry points and follows their re-exports into the corresponding `.d.ts` files. It generates `src/data/rstats-api-signatures.generated.js` with:

- Every extracted overload signature and parameter name/type/optionality.
- Original JSDoc descriptions and parameter descriptions where present.
- Option-interface fields, literal choices, primitive types, and documented defaults where extractable.
- Entry-point identity, preserving duplicate export names.

The generator is run automatically before `npm run dev`, `npm test`, and `npm run build`. The API Workbench uses this metadata to show signatures, create generic required-argument rows, and render controls for option-interface fields. Curated schemas override or supplement generated metadata where a richer workflow is appropriate. Any option not represented by a generated field remains available in the generic typed key/value editor and raw JSON editor.

## Lossless typed option controls

The declaration generator exposes repeated-item editors only for unambiguous homogeneous primitive arrays. Overload variants must agree on the element kind. The GUI edits each element with a type-appropriate control and serializes the same JavaScript array into the options object and Formula representation.

It also exposes typed controls for declaration-proven, lossless primitive unions:

- Nullable number, string, boolean, and number-or-string values (including named `EffectSize` presets).
- Scalar-or-array number and string values, including numeric scalar/string-literal/vector unions.
- `Sample | string` (numeric vector or column-name string).
- Boolean-or-number, boolean-or-numeric-array, boolean-or-string-array, and boolean-or-boolean-array values.
- Number-or-string values, including aliases whose declared string alternatives are offered as suggestions.
- Nullable string-or-string-array and nullable string-or-false values.
- Numeric and mixed primitive literal unions as selects that preserve string, number, and boolean values.
- Closed string-alias scalar/array unions and open string aliases as typed editors with declaration-derived suggestions. Open strings remain unrestricted; suggestions never restrict valid custom strings.
- Numeric scalar/string-literal/vector unions, string-literal/numeric-vector unions, and tuple/vector unions that collapse exactly to the vector branch.

A discriminated object union is promoted only when every inline object branch declares the same discriminator property, each branch has one string-literal value for it, and the values are unique. The editor exposes only the selected branch's declared fields and resets branch-specific values when switching branches.

Fixed tuples and scalar/tuple unions, nested/multidimensional arrays, arrays with nullable or mixed item types, arrays of objects, records/maps whose value shape is not homogeneous, opaque named unions, callbacks, complex object/scalar unions, and ambiguous overloads remain in the JSON editor. The subset union `readonly [number, number] | readonly number[]` is safely represented as a numeric vector because the tuple branch is already included by the vector branch. The raw options JSON editor remains available for every method; typed controls are a convenience layer, not a narrower API contract.


## Generated snapshot — pinned rStats.js 1.44.7

Counts are generated from the pinned declarations during `npm test`; option-kind counts are per overload occurrence, while the unique method/option-key count deduplicates overloads.

| Metric | Count |
|---|---:|
| Option-field occurrences | 2,932 |
| Unique method/option-key fields | 2,541 |
| Nested object fields | 18 |
| Optional parameters (including option objects) | 746 |
| Optional positional parameters | 144 |
| Rest parameters | 15 |
| Remaining JSON fields | 255 |
| Remaining JSON union fields (per overload) | 58 |
| Unique remaining JSON union fields | 54 |
| Distinct remaining union declaration types | 27 |
| Unique union fields promoted from the original audit | 50 |

Option-kind occurrences: number 851; boolean 582; JSON 255; select 435; array 241; nullableBoolean 2; string 257; numberOrArray 65; numberArrayOrString 15; record 16; nullableNumber 90; nullableNumberOrString 10; booleanOrStringArray 2; stringOrArray 43; numberOrString 19; object 18; booleanOrBooleanArray 1; booleanOrNumber 9; booleanOrArray 7; numberStringOrArray 2; nullableStringOrFalse 2; nullableString 4; numberOrBoolean 2; nullableStringOrArray 4.

Remaining JSON shapes: union 58; array/tuple 87; record/map 58; named/opaque 48; indexed-access 4. The generated union audit now lists 54 unique method/option-key fields across 27 declaration types (58 raw union occurrences across overloads). No actual exported option field in the pinned declarations satisfies the strict discriminated-object-union rule. Six overload-kind conflicts are reported; declaration-proven primitive unions are merged, while nullable-item vectors and other ambiguous combinations remain JSON. See `docs/API_UNION_AUDIT.md` and `docs/API_UNION_AUDIT.generated.json` for the full audit.


#### Studio integration status — 2026-12-13

- Dedicated PCA workflow: rStats.js prcomp() + biplotData(); GUI exposes center, scale, rank, tolerance, component choices, scale exponent, and principal-component biplot mode.
- Dedicated hierarchical clustering workflow: rStats.js dist() + hclust() + cutree() + dendrogramData(); GUI exposes distance method, Minkowski p, linkage, members, k/h, labels, and leaf hang.
- Observable Plot renders only engine-provided plot-data. Complete-case filtering and labels are input preparation, not locally computed statistics.
- MANOVA, LDA, correspondence analysis, MDS, k-means and other exports remain available in the engine/API Workbench but are not yet dedicated Studio workflows.


#### 2026-12-13 validation update

- PCA: linalg prcomp() + plot biplotData(); Studio exposes center/scale/rank/tol, component choices and biplot scaling.
- Hierarchical clustering: multivariate dist()/hclust()/cutree(), plot dendrogramData(), and multivariate silhouette(). The silhouette bar chart maps engine-returned widths to marks without recomputing widths.
- The result and options are Notebook-persisted and replayable. Node tests, production build, and full Playwright smoke suite passed on code HEAD a8637aff.


#### 2026-12-13 — k-means integration

- K-means uses multivariate kmeans(), dist(), silhouette(), and the engine's setSeed(). UI exposes centers, algorithm, iterMax, nstart and seed. Blank seeds are generated once, persisted to Notebook options, and reused on replay.
- The cluster scatter chart draws raw selected-variable coordinates, engine-returned cluster labels and engine-returned centroids; the silhouette chart visualizes engine-returned silhouette widths.
- Push and PR CI both passed full Playwright smoke tests on code HEAD f4447889.


## Machine-readable coverage ledger

The application now exposes `src/data/rstats-api-coverage.js` as a machine-readable view of the pinned declaration inventory. It preserves duplicate export occurrences by entry point and records, per method:

- Entry point and package subpath.
- Extracted overload/signature and positional-parameter counts.
- Generated argument metadata availability.
- Generated option-field count (including nested fields), or the lossless JSON fallback.
- Capability state (`smokeTested`, `guided`, or `generic`).
- API Workbench availability and the safe Formula interface's argument-dependent status.

The summary reports entry-point, export-occurrence, unique-name, duplicate, signature, metadata, capability, and plot-API counts. CI asserts the pinned baseline (17 entry points, 927 export occurrences, 923 unique names, four duplicate occurrences, 927 signatures, and 29 plot APIs). The existing runtime-parity test imports every entry point and compares its callable runtime exports exactly with the declaration catalogue; it also requires a signature for every callable export.

This is an inventory and access-coverage ledger, not a claim that every method has a dedicated analysis workflow or independently validated options. The status definitions retain that distinction.


## API Workbench search coverage

The API Workbench search now indexes function names, entry-point labels, declaration signatures, JSDoc descriptions/examples, positional parameter names/types/descriptions, nested option keys/types/descriptions/suggestions, and curated English/Japanese research synonyms for common methods. The search is built from the pinned declaration metadata and cached per method. An unmatched query now yields an empty method list rather than silently falling back to every method in the selected area.

Tests cover research-intent synonyms (Kaplan–Meier, hazard ratio, logistic regression, PCA), Japanese aliases, argument/option field search, blank-query coverage, and no-match behavior.


## Overload-specific argument editing

The API Workbench lets the user select a specific declaration overload. The positional argument schema is generated from that overload alone rather than merging parameters by index across incompatible signatures. This prevents a parameter required by one overload (for example, the data-frame argument of the formula form of `tTest`) from being incorrectly marked optional because a different overload has an optional parameter at the same position. When Formula is converted back to GUI, a type-based best-effort overload match is selected; explicit `undefined` values prefer optional-parameter overloads. Option fields remain merged across all overloads so no option disappears when the user selects a positional signature.


## Overload defaults and option-kind conflicts

The default overload is selected by preferring the signature with more optional positional arguments and fewer required arguments (ties preserve declaration order). Users may select any overload manually. The pinned metadata contains 2,932 option-field occurrences, 2,541 unique method/option keys, 391 repeated overload occurrences, and six keys whose types conflict across overloads. Compatible primitive branches are merged into a lossless union control; incompatible or opaque combinations fall back to raw JSON rather than coercing or dropping values.


When search is non-empty, the search watcher moves the selected entry point to a matching area before method selection; the method list then displays that area's matching methods. With an empty search, the method list is scoped to the area selector. This prevents same-named exports from supplying the wrong signature, default overload, or runtime function.


## Survival table integration

The Kaplan–Meier results workflow now consumes `plotApi.survTableData(fit, { times })` and renders its engine-produced per-stratum rows. Displayed columns are group, time, number at risk, interval events, interval censoring, and survival probability. The times are taken from `survPlotData` output; no survival, risk, event, or censoring calculations are performed in Studio.


Unqualified Formula calls are resolved against the currently selected entry point first when a function name is exported by multiple areas. Explicitly qualified calls such as tests.tTest(...) remain authoritative. This preserves the same runtime module and overload across GUI/Formula round-trips.
