# rstats-ui の分析関数の一覧 (Studio のバインディングの対象)

rstats-ui 0.2.0 のメタデータ (rStats.js 1.46.0) から作った一覧。`uiRole: "analysis"` の関数だけ (783 関数)。分野ごと。

- 欄: 関数名 / overload の数 / 列を選ぶ欄の数 (数のベクトル・配列など) / アダプターが要る widget / 状態
- 状態: `手本` (Claude が作ったサンプル) / `済` / `対象外` / `保留` / 空欄 (未着手)。値の意味と記録は `CHATGPT_BULK.md`
- 同じ関数が複数の分野に出るときは、最初の分野だけに載せる


## causal (13)

| 関数 | overload | 列の欄 | アダプター | 状態 |
|---|---:|---:|---|---|
| `balTab` | 1 | 2 | data-frame-picker, model-result-picker, record-input | 済 |
| `johnsonNeyman` | 1 | 0 | data-frame-picker | 済 |
| `match` | 1 | 2 | record-input | 済 |
| `matchWeights` | 1 | 0 | model-result-picker | 済 |
| `mediate` | 1 | 0 | data-frame-picker, record-input | 済 |
| `mediationMonteCarlo` | 1 | 0 |  | 済 |
| `moderatedMediation` | 1 | 0 | data-frame-picker | 済 |
| `simSlopes` | 1 | 0 | data-frame-picker | 済 |
| `sobelTest` | 1 | 0 |  | 済 |
| `tableOneSmd` | 1 | 2 | record-input | 済 |
| `trimWeights` | 2 | 2 | model-result-picker, record-input | 済 |
| `weightit` | 1 | 1 | data-frame-picker, record-input | 済 |
| `weightSummary` | 1 | 0 | model-result-picker | 済 |

## descriptive (72)

| 関数 | overload | 列の欄 | アダプター | 状態 |
|---|---:|---:|---|---|
| `addmargins` | 1 | 0 |  | 対象外 |
| `aggregate` | 2 | 0 | data-frame-picker, record-input | 対象外 |
| `boxplotStats` | 1 | 1 |  | 済 |
| `bwNrd` | 1 | 1 |  | 済 |
| `bwNrd0` | 1 | 1 |  | 済 |
| `completeCases` | 1 | 1 |  | 対象外 |
| `cor` | 2 | 0 | data-vector-or-matrix-input | 対象外 |
| `cov` | 2 | 0 | data-vector-or-matrix-input | 対象外 |
| `cummax` | 1 | 1 |  | 済 |
| `cummin` | 1 | 1 |  | 済 |
| `cumprod` | 1 | 1 |  | 済 |
| `cumsum` | 1 | 1 |  | 済 |
| `cusum` | 1 | 0 |  | 済 |
| `cut` | 1 | 1 |  | 済 |
| `cv` | 1 | 1 |  | 済 |
| `density` | 1 | 2 |  | 済 |
| `diff` | 1 | 1 |  | 済 |
| `ecdf` | 1 | 1 |  | 済 |
| `ewma` | 1 | 0 |  | 済 |
| `ewmaSmooth` | 1 | 2 |  | 済 |
| `findInterval` | 1 | 2 |  | 済 |
| `fivenum` | 1 | 1 |  | 済 |
| `fromRows` | 1 | 2 |  | 対象外 |
| `ftable` | 1 | 2 |  | 対象外 |
| `geometricMean` | 1 | 1 |  | 済 |
| `hist` | 1 | 1 |  | 済 |
| `IQR` | 1 | 1 |  | 済 |
| `kurtosis` | 1 | 1 |  | 済 |
| `lowess` | 1 | 2 |  | 済 |
| `mad` | 1 | 1 |  | 済 |
| `marginTable` | 1 | 0 |  | 対象外 |
| `mean` | 1 | 1 |  | 済 |
| `meanAD` | 1 | 1 | select-or-number-input | 済 |
| `median` | 1 | 1 |  | 済 |
| `medianChart` | 1 | 2 |  | 済 |
| `medpolish` | 1 | 1 |  | 済 |
| `merge` | 1 | 0 | data-frame-picker | 済 |
| `modes` | 1 | 1 |  | 済 |
| `mqcc` | 1 | 2 |  | 済 |
| `naOmit` | 3 | 0 |  | 済 |
| `ocCurves` | 1 | 2 | model-result-picker | 済 |
| `paretoChart` | 1 | 1 |  | 済 |
| `pivotLonger` | 1 | 0 | data-frame-picker, record-input | 済 |
| `pivotWider` | 1 | 0 | data-frame-picker | 済 |
| `ppoints` | 1 | 0 |  | 済 |
| `pretty` | 1 | 1 |  | 済 |
| `processCapability` | 1 | 0 | model-result-picker | 済 |
| `prod` | 1 | 1 |  | 済 |
| `propTable` | 1 | 0 |  | 対象外 |
| `qcc` | 1 | 2 |  | 済 |
| `qccGroups` | 1 | 2 |  | 済 |
| `qccOverdispersionTest` | 1 | 1 |  | 済 |
| `qqline` | 1 | 1 |  | 済 |
| `qqnorm` | 1 | 1 |  | 済 |
| `quantile` | 2 | 3 |  | 済 |
| `range` | 1 | 1 |  | 済 |
| `rank` | 1 | 1 |  | 済 |
| `scale` | 1 | 0 |  | 済 |
| `sd` | 1 | 1 |  | 済 |
| `shewhartRules` | 1 | 1 | object-editor | 対象外 |
| `skewness` | 1 | 1 |  | 済 |
| `split` | 3 | 0 | data-frame-picker, record-input | 済 |
| `subset` | 1 | 1 | data-frame-picker | 済 |
| `sum` | 1 | 1 |  | 済 |
| `table` | 1 | 1 |  | 済 |
| `tabulate` | 2 | 2 |  | 済 |
| `tapply` | 1 | 0 | record-input | 対象外 |
| `toRows` | 1 | 0 | data-frame-picker | 済 |
| `unique` | 1 | 1 |  | 済 |
| `variance` | 1 | 1 |  | 済 |
| `weightedMean` | 1 | 2 |  | 済 |
| `xtabs` | 1 | 0 | data-frame-picker, record-input | 済 |

## distributions (127)

| 関数 | overload | 列の欄 | アダプター | 状態 |
|---|---:|---:|---|---|
| `darcsine` | 1 | 1 |  | 済 |
| `dbeta` | 1 | 1 |  | 済 |
| `dbinom` | 1 | 1 |  | 済 |
| `dcauchy` | 1 | 1 |  | 済 |
| `dchisq` | 1 | 1 |  | 済 |
| `dexp` | 1 | 1 |  | 済 |
| `df` | 1 | 1 |  | 済 |
| `dgamma` | 1 | 1 |  | 済 |
| `dgeom` | 1 | 0 |  | 済 |
| `dhyper` | 1 | 0 |  | 済 |
| `dinvgamma` | 1 | 1 |  | 済 |
| `distSummary` | 1 | 0 | record-input | 済 |
| `dkumar` | 1 | 1 |  | 済 |
| `dlaplace` | 1 | 1 |  | 済 |
| `dlnorm` | 1 | 1 |  | 済 |
| `dlogis` | 1 | 1 |  | 済 |
| `dmultinom` | 1 | 2 |  | 済 |
| `dnbinom` | 1 | 0 |  | 済 |
| `dnorm` | 1 | 1 |  | 済 |
| `dpareto` | 1 | 1 |  | 済 |
| `dpois` | 1 | 1 |  | 済 |
| `dsignrank` | 1 | 0 |  | 済 |
| `dt` | 1 | 1 |  | 済 |
| `dtriang` | 1 | 1 |  | 済 |
| `dunif` | 1 | 1 |  | 済 |
| `dweibull` | 1 | 1 |  | 済 |
| `dwilcox` | 1 | 0 |  | 済 |
| `getRandomSeed` | 1 | 0 |  | 済 |
| `mvrnorm` | 1 | 1 | matrix-picker | 対象外 |
| `nextRNGStream` | 1 | 1 |  | 済 |
| `nextRNGSubStream` | 1 | 1 |  | 済 |
| `parcsine` | 1 | 1 |  | 済 |
| `pbeta` | 1 | 1 |  | 済 |
| `pbinom` | 1 | 1 |  | 済 |
| `pbirthday` | 1 | 0 |  | 済 |
| `pbvnorm` | 1 | 0 |  | 済 |
| `pcauchy` | 1 | 1 |  | 済 |
| `pchisq` | 1 | 1 |  | 済 |
| `pexp` | 1 | 1 |  | 済 |
| `pf` | 1 | 1 |  | 済 |
| `pgamma` | 1 | 1 |  | 済 |
| `pgeom` | 1 | 0 |  | 済 |
| `phyper` | 1 | 0 |  | 済 |
| `pinvgamma` | 1 | 1 |  | 済 |
| `pkumar` | 1 | 1 |  | 済 |
| `plaplace` | 1 | 1 |  | 済 |
| `plnorm` | 1 | 1 |  | 済 |
| `plogis` | 1 | 1 |  | 済 |
| `pmvnorm` | 1 | 4 |  | 済 |
| `pmvt` | 1 | 4 |  | 済 |
| `pnbinom` | 1 | 0 |  | 済 |
| `pnorm` | 1 | 1 |  | 済 |
| `ppareto` | 1 | 1 |  | 済 |
| `ppois` | 1 | 1 |  | 済 |
| `psignrank` | 1 | 0 |  | 済 |
| `psmirnov` | 2 | 4 |  | 済 |
| `pt` | 1 | 1 |  | 済 |
| `ptriang` | 1 | 1 |  | 済 |
| `ptukey` | 1 | 0 |  | 済 |
| `punif` | 1 | 1 |  | 済 |
| `pweibull` | 1 | 1 |  | 済 |
| `pwilcox` | 1 | 0 |  | 済 |
| `qarcsine` | 1 | 1 |  | 済 |
| `qbeta` | 1 | 1 |  | 済 |
| `qbinom` | 1 | 1 |  | 済 |
| `qbirthday` | 1 | 0 |  | 済 |
| `qcauchy` | 1 | 1 |  | 済 |
| `qchisq` | 1 | 1 |  | 済 |
| `qexp` | 1 | 1 |  | 済 |
| `qf` | 1 | 1 |  | 済 |
| `qgamma` | 1 | 1 |  | 済 |
| `qgeom` | 1 | 0 |  | 済 |
| `qhyper` | 1 | 0 |  | 済 |
| `qinvgamma` | 1 | 1 |  | 済 |
| `qkumar` | 1 | 1 |  | 済 |
| `qlaplace` | 1 | 1 |  | 済 |
| `qlnorm` | 1 | 1 |  | 済 |
| `qlogis` | 1 | 1 |  | 済 |
| `qmvnorm` | 1 | 2 |  | 済 |
| `qmvt` | 1 | 2 |  | 済 |
| `qnbinom` | 1 | 0 |  | 済 |
| `qnorm` | 1 | 1 |  | 済 |
| `qpareto` | 1 | 1 |  | 済 |
| `qpois` | 1 | 1 |  | 済 |
| `qsignrank` | 1 | 0 |  | 済 |
| `qsmirnov` | 2 | 4 |  | 済 |
| `qt` | 1 | 1 |  | 済 |
| `qtriang` | 1 | 1 |  | 済 |
| `qtukey` | 1 | 0 |  | 済 |
| `qunif` | 1 | 1 |  | 済 |
| `qweibull` | 1 | 1 |  | 済 |
| `qwilcox` | 1 | 0 |  | 済 |
| `r2dtable` | 1 | 2 |  | 済 |
| `rarcsine` | 1 | 0 |  | 済 |
| `rbeta` | 1 | 0 |  | 済 |
| `rbinom` | 1 | 0 |  | 済 |
| `rcauchy` | 1 | 0 |  | 済 |
| `rchisq` | 1 | 0 |  | 済 |
| `rexp` | 1 | 0 |  | 済 |
| `rf` | 1 | 0 |  | 済 |
| `rgamma` | 1 | 0 |  | 済 |
| `rgeom` | 1 | 0 |  | 済 |
| `rhyper` | 1 | 0 |  | 済 |
| `rinvgamma` | 1 | 0 |  | 済 |
| `rkumar` | 1 | 0 |  | 済 |
| `rlaplace` | 1 | 0 |  | 済 |
| `rlnorm` | 1 | 0 |  | 済 |
| `rlogis` | 1 | 0 |  | 済 |
| `rmultinom` | 1 | 1 |  | 済 |
| `rnbinom` | 1 | 0 |  | 済 |
| `RNGkind` | 1 | 0 |  | 済 |
| `rnorm` | 1 | 0 |  | 済 |
| `rpareto` | 1 | 0 |  | 済 |
| `rpois` | 1 | 0 |  | 済 |
| `rsignrank` | 1 | 0 |  | 済 |
| `rsmirnov` | 1 | 2 |  | 済 |
| `rt` | 1 | 0 |  | 済 |
| `rtriang` | 1 | 0 |  | 済 |
| `runif` | 1 | 0 |  | 済 |
| `rweibull` | 1 | 0 |  | 済 |
| `rwilcox` | 1 | 0 |  | 済 |
| `rWishart` | 1 | 0 | matrix-picker | 対象外 |
| `sample` | 1 | 2 |  | 済 |
| `sampleInt` | 1 | 1 |  | 済 |
| `setRandomSeed` | 1 | 1 |  | 済 |
| `setSeed` | 1 | 0 |  | 済 |
| `setWarningHandler` | 1 | 0 | union-input | 対象外 |

## emmeans (12)

| 関数 | overload | 列の欄 | アダプター | 状態 |
|---|---:|---:|---|---|
| `contrast` | 1 | 0 | model-result-picker | 済 |
| `emmConfint` | 1 | 0 | model-result-picker | 済 |
| `emmeans` | 3 | 3 | model-result-picker, record-input | 手本 |
| `emmprep` | 1 | 0 |  | 済 |
| `emmSummary` | 1 | 0 | model-result-picker | 済 |
| `emmTest` | 1 | 0 | model-result-picker | 済 |
| `emtrends` | 3 | 3 | model-result-picker, record-input | 済 |
| `jointTests` | 1 | 1 | model-result-picker, record-input | 済 |
| `kenwardRoger` | 1 | 0 | model-result-picker | 済 |
| `pairs` | 1 | 0 | model-result-picker | 済 |
| `refGrid` | 1 | 1 | model-result-picker, record-input | 済 |
| `regrid` | 1 | 0 | model-result-picker | 済 |

## mixed (23)

| 関数 | overload | 列の欄 | アダプター | 状態 |
|---|---:|---:|---|---|
| `bootMerGlmer` | 1 | 0 | model-result-picker | 対象外 |
| `bootMerLmer` | 1 | 0 | model-result-picker | 対象外 |
| `clmm` | 1 | 1 | data-frame-picker, record-input | 済 |
| `clmmAnova` | 1 | 1 |  | 済 |
| `clmmPredict` | 1 | 0 | model-result-picker, data-frame-picker | 済 |
| `clmmSummary` | 1 | 0 | model-result-picker | 済 |
| `clmmVcov` | 1 | 0 | model-result-picker | 済 |
| `confintGlmer` | 1 | 0 | model-result-picker | 済 |
| `confintLmer` | 1 | 0 | model-result-picker | 済 |
| `coxme` | 1 | 2 | data-frame-picker, record-input | 済 |
| `coxmeAnova` | 1 | 1 |  | 済 |
| `coxmePredict` | 1 | 0 | model-result-picker | 済 |
| `glmer` | 1 | 2 | data-frame-picker, record-input | 済 |
| `glmerAnova` | 2 | 2 | model-result-picker | 済 |
| `glmerPredict` | 1 | 0 | model-result-picker, data-frame-picker | 済 |
| `glmerSummary` | 1 | 0 | model-result-picker | 済 |
| `lmer` | 1 | 0 | data-frame-picker, record-input | 済 |
| `lmerAnova` | 2 | 2 | model-result-picker | 済 |
| `lmerContest` | 3 | 0 | model-result-picker | 対象外 |
| `lmerPredict` | 1 | 0 | model-result-picker, data-frame-picker | 済 |
| `lmerSummary` | 1 | 0 | model-result-picker | 済 |
| `simulateGlmer` | 1 | 2 | model-result-picker, data-frame-picker | 済 |
| `simulateLmer` | 1 | 2 | model-result-picker, data-frame-picker | 済 |

## multivariate (30)

| 関数 | overload | 列の欄 | アダプター | 状態 |
|---|---:|---:|---|---|
| `asDist` | 1 | 1 |  | 済 |
| `ca` | 1 | 0 |  | 済 |
| `caCoord` | 1 | 1 | model-result-picker | 済 |
| `cancor` | 1 | 2 |  | 対象外 |
| `caSummary` | 1 | 0 | model-result-picker | 済 |
| `ckmeans` | 1 | 1 |  | 済 |
| `classIntervals` | 1 | 3 |  | 済 |
| `cmdscale` | 1 | 0 |  | 済 |
| `cov2cor` | 1 | 0 | matrix-picker | 対象外 |
| `covWt` | 1 | 1 | matrix-picker | 対象外 |
| `cutree` | 1 | 0 | model-result-picker | 済 |
| `dist` | 1 | 1 |  | 済 |
| `hclust` | 1 | 1 | model-result-picker | 済 |
| `isoMDS` | 1 | 1 |  | 済 |
| `kmeans` | 1 | 0 |  | 済 |
| `lda` | 4 | 2 | data-frame-picker | 済 |
| `ldaPredict` | 1 | 1 | model-result-picker | 済 |
| `mahalanobis` | 1 | 0 | vector-or-matrix-picker, matrix-picker | 対象外 |
| `manova` | 1 | 0 | data-frame-picker | 済 |
| `manovaSummary` | 1 | 0 | model-result-picker | 済 |
| `mjca` | 1 | 0 |  | 対象外 |
| `naiveBayes` | 2 | 1 | data-frame-picker, record-input | 済 |
| `naiveBayesPredict` | 2 | 0 | model-result-picker | 済 |
| `princomp` | 1 | 0 | matrix-picker | 対象外 |
| `princompPredict` | 1 | 0 | model-result-picker, vector-or-matrix-picker | 対象外 |
| `princompSummary` | 1 | 0 | model-result-picker | 対象外 |
| `promax` | 1 | 0 | matrix-picker | 対象外 |
| `sammon` | 1 | 1 |  | 済 |
| `silhouette` | 1 | 1 | model-result-picker | 済 |
| `varimax` | 1 | 0 | matrix-picker | 対象外 |

## regression (91)

| 関数 | overload | 列の欄 | アダプター | 状態 |
|---|---:|---:|---|---|
| `alias` | 1 | 0 | model-result-picker | 済 |
| `betareg` | 1 | 0 | data-frame-picker, record-input | 済 |
| `betaregConfint` | 1 | 0 | model-result-picker | 済 |
| `betaregPredict` | 1 | 0 | model-result-picker, data-frame-picker | 済 |
| `betaregResiduals` | 1 | 0 | model-result-picker | 済 |
| `betaregSummary` | 1 | 0 | model-result-picker | 済 |
| `btAbilities` | 1 | 0 | model-result-picker | 済 |
| `btm` | 1 | 1 | data-frame-picker, record-input | 済 |
| `clm` | 1 | 1 | data-frame-picker, record-input | 済 |
| `clmAnova` | 1 | 1 | model-result-picker | 済 |
| `clmConfint` | 1 | 0 | model-result-picker | 済 |
| `clmNominalTest` | 1 | 1 | model-result-picker | 済 |
| `clmPredict` | 1 | 0 | model-result-picker, data-frame-picker | 済 |
| `clmScaleTest` | 1 | 1 | model-result-picker | 済 |
| `clmSummary` | 1 | 0 | model-result-picker | 済 |
| `clmVcov` | 1 | 0 | model-result-picker | 済 |
| `countsToBinomial` | 1 | 2 |  | 済 |
| `cvGlmnet` | 2 | 9 | record-input | 済 |
| `dummyCoef` | 1 | 0 | model-result-picker, data-frame-picker, record-input | 済 |
| `geeAnova` | 1 | 0 | model-result-picker | 済 |
| `geeglm` | 1 | 0 | data-frame-picker, record-input | 済 |
| `geePredict` | 1 | 1 | model-result-picker, data-frame-picker | 済 |
| `geeQIC` | 1 | 0 | model-result-picker | 済 |
| `geeSummary` | 1 | 0 | model-result-picker | 済 |
| `geeVcov` | 1 | 0 | model-result-picker | 済 |
| `getInitial` | 1 | 0 | data-frame-picker | 済 |
| `glmNb` | 2 | 3 | data-frame-picker, record-input, vector-or-matrix-picker | 済 |
| `glmNbAnova` | 1 | 1 |  | 済 |
| `glmnet` | 3 | 6 |  | 済 |
| `glmnetCoef` | 2 | 0 | model-result-picker | 済 |
| `glmnetPredict` | 3 | 4 | model-result-picker | 済 |
| `line` | 1 | 2 |  | 済 |
| `loglin` | 1 | 2 |  | 済 |
| `loglm` | 1 | 1 | record-input | 済 |
| `loglmAnova` | 1 | 1 |  | 済 |
| `loglmResiduals` | 1 | 0 | model-result-picker | 済 |
| `mle` | 1 | 0 |  | 対象外 |
| `mleConfint` | 1 | 1 | model-result-picker | 対象外 |
| `mleProfile` | 1 | 1 | model-result-picker | 対象外 |
| `mleSummary` | 1 | 0 | model-result-picker | 対象外 |
| `modelTables` | 1 | 1 | data-frame-picker | 済 |
| `multinom` | 1 | 0 | data-frame-picker, record-input | 済 |
| `multinomAnova` | 1 | 1 |  | 済 |
| `multinomConfint` | 1 | 0 | model-result-picker | 済 |
| `multinomPredict` | 1 | 0 | model-result-picker, data-frame-picker | 済 |
| `multinomSummary` | 1 | 0 | model-result-picker | 済 |
| `multinomVcov` | 1 | 0 | model-result-picker | 済 |
| `negativeBinomial` | 1 | 0 |  | 対象外 |
| `nls` | 1 | 0 | data-frame-picker, record-input | 済 |
| `nlsAnova` | 1 | 1 |  | 済 |
| `nlsConfint` | 1 | 1 | model-result-picker | 済 |
| `nlsPredict` | 1 | 0 | model-result-picker, data-frame-picker | 済 |
| `nlsSummary` | 1 | 0 | model-result-picker | 済 |
| `nlsVcov` | 1 | 0 | model-result-picker | 済 |
| `polr` | 1 | 2 | data-frame-picker, record-input | 済 |
| `polrAnova` | 1 | 1 |  | 済 |
| `polrConfint` | 1 | 0 | model-result-picker | 済 |
| `polrPredict` | 1 | 1 | model-result-picker, data-frame-picker | 済 |
| `polrSummary` | 1 | 0 | model-result-picker | 済 |
| `polrVcov` | 1 | 0 | model-result-picker | 済 |
| `proj` | 2 | 0 | model-result-picker | 済 |
| `psiBisquare` | 1 | 0 |  | 済 |
| `psiHampel` | 1 | 0 |  | 済 |
| `psiHuber` | 1 | 0 |  | 済 |
| `qvcalc` | 1 | 0 |  | 済 |
| `replications` | 1 | 0 | data-frame-picker | 済 |
| `rlm` | 1 | 0 | data-frame-picker | 済 |
| `rlmSummary` | 1 | 0 | model-result-picker | 済 |
| `rlmVcov` | 1 | 0 | model-result-picker | 済 |
| `rq` | 1 | 0 | data-frame-picker, record-input | 済 |
| `rqAnova` | 5 | 0 | model-result-picker | 済 |
| `rqPredict` | 1 | 0 | model-result-picker, data-frame-picker | 済 |
| `rqPredictInterval` | 1 | 0 | model-result-picker, data-frame-picker | 済 |
| `rqSummary` | 1 | 0 | model-result-picker | 済 |
| `seContrast` | 1 | 1 |  | 済 |
| `SSasymp` | 1 | 0 |  | 済 |
| `SSasympOff` | 1 | 0 |  | 済 |
| `SSasympOrig` | 1 | 0 |  | 済 |
| `SSbiexp` | 1 | 0 |  | 済 |
| `SSfol` | 1 | 0 |  | 済 |
| `SSfpl` | 1 | 0 |  | 済 |
| `SSgompertz` | 1 | 0 |  | 済 |
| `SSlogis` | 1 | 0 |  | 済 |
| `SSmicmen` | 1 | 0 |  | 済 |
| `SSweibull` | 1 | 0 |  | 済 |
| `thetaMd` | 2 | 3 | model-result-picker | 済 |
| `thetaMl` | 2 | 3 | model-result-picker | 済 |
| `thetaMm` | 2 | 3 | model-result-picker | 済 |
| `tobit` | 1 | 0 | data-frame-picker, record-input | 済 |
| `tobitSummary` | 1 | 0 | model-result-picker | 済 |
| `worstErrors` | 1 | 0 | model-result-picker | 済 |

## smoothing (26)

| 関数 | overload | 列の欄 | アダプター | 状態 |
|---|---:|---:|---|---|
| `anovaLoess` | 1 | 1 |  | 済 |
| `backSpline` | 1 | 0 |  | 済 |
| `bs` | 1 | 2 |  | 済 |
| `interpSpline` | 1 | 2 |  | 済 |
| `isoreg` | 1 | 2 |  | 済 |
| `ksmooth` | 1 | 3 |  | 済 |
| `loess` | 2 | 7 | data-frame-picker | 済 |
| `loessSmooth` | 1 | 2 |  | 済 |
| `nknotsSmspl` | 1 | 0 |  | 対象外 |
| `ns` | 1 | 2 |  | 済 |
| `periodicSpline` | 1 | 2 |  | 済 |
| `polySpline` | 1 | 0 |  | 済 |
| `ppr` | 2 | 4 | data-frame-picker | 済 |
| `pprPredict` | 1 | 1 | model-result-picker | 済 |
| `predictBasis` | 1 | 1 | model-result-picker | 済 |
| `predictLoess` | 1 | 0 | model-result-picker | 済 |
| `predictSmoothSpline` | 1 | 1 | model-result-picker | 済 |
| `predictSpline` | 1 | 1 |  | 済 |
| `runmed` | 1 | 1 |  | 済 |
| `smoothEnds` | 1 | 1 |  | 済 |
| `smoothSpline` | 1 | 3 |  | 済 |
| `splineDesign` | 1 | 2 |  | 済 |
| `splineKnots` | 1 | 0 |  | 済 |
| `splineOrder` | 1 | 0 |  | 済 |
| `supsmu` | 1 | 3 |  | 済 |
| `tukeySmooth` | 1 | 1 |  | 済 |

## tests (288)

| 関数 | overload | 列の欄 | アダプター | 状態 |
|---|---:|---:|---|---|
| `add1` | 1 | 0 | data-frame-picker | 済 |
| `adTest` | 1 | 1 |  | 済 |
| `anova` | 1 | 1 | model-result-picker | 済 |
| `Anova` | 1 | 0 | model-result-picker | 済 |
| `ansariTest` | 2 | 2 | record-input, data-frame-picker | 済 |
| `aov` | 2 | 1 | data-frame-picker, record-input | 済 |
| `aovEz` | 1 | 0 | data-frame-picker | 済 |
| `aovSummary` | 3 | 0 | model-result-picker | 済 |
| `auc` | 1 | 1 | model-result-picker | 済 |
| `bartlettTest` | 2 | 1 | data-frame-picker | 済 |
| `baujat` | 1 | 0 | model-result-picker | 済 |
| `binomCI` | 1 | 0 |  | 済 |
| `binomDiffCI` | 1 | 0 |  | 済 |
| `binomDiffEquivalenceTest` | 1 | 0 |  | 済 |
| `binomRatioCI` | 1 | 0 |  | 済 |
| `binomTest` | 1 | 0 | number-or-count-pair-input | 対象外 |
| `blandAltman` | 1 | 2 |  | 済 |
| `blandAltmanRegression` | 1 | 2 |  | 済 |
| `blandAltmanRepeated` | 1 | 4 |  | 済 |
| `bootTTOST` | 1 | 2 |  | 済 |
| `boschlooTest` | 1 | 1 |  | 済 |
| `brunnerMunzelTest` | 1 | 2 |  | 済 |
| `chisqTest` | 2 | 3 | numeric-vector-or-matrix-input, record-input, factor-vector-input | 対象外 |
| `ciAuc` | 1 | 1 | model-result-picker | 済 |
| `ciCoords` | 1 | 2 | model-result-picker | 済 |
| `clogit` | 1 | 3 | record-input | 済 |
| `cochranQTest` | 1 | 1 | record-input | 済 |
| `coefci` | 1 | 0 |  | 済 |
| `coeftest` | 1 | 0 |  | 済 |
| `cohenES` | 2 | 0 |  | 済 |
| `cohensD` | 1 | 2 |  | 済 |
| `confint` | 1 | 0 | model-result-picker | 済 |
| `confintRma` | 1 | 0 | model-result-picker | 済 |
| `confintRmaMv` | 1 | 0 | model-result-picker | 済 |
| `coords` | 1 | 1 | model-result-picker | 済 |
| `corTest` | 2 | 2 | data-frame-input | 済 |
| `covRoc` | 1 | 1 | model-result-picker | 済 |
| `coxEquality` | 1 | 0 |  | 済 |
| `coxEquivalence` | 1 | 0 |  | 済 |
| `coxNis` | 1 | 0 |  | 済 |
| `coxph` | 2 | 13 | record-input, data-frame-picker | 手本 |
| `coxphResiduals` | 1 | 0 | model-result-picker | 済 |
| `coxZph` | 1 | 0 | model-result-picker | 済 |
| `cronbachAlpha` | 1 | 1 |  | 済 |
| `crr` | 1 | 7 |  | 済 |
| `cuminc` | 1 | 4 | record-input | 済 |
| `cvmTest` | 1 | 1 |  | 済 |
| `decompDesign` | 1 | 0 | model-result-picker | 済 |
| `diagnosticTests` | 1 | 1 |  | 済 |
| `discomb` | 1 | 5 |  | 済 |
| `drop1` | 1 | 0 | data-frame-picker | 済 |
| `dscfAllPairsTest` | 1 | 2 | record-input | 済 |
| `dunnettTest` | 1 | 2 | record-input | 済 |
| `dunnTest` | 1 | 2 | record-input | 済 |
| `epiSsequb` | 1 | 0 |  | 済 |
| `epiSsequc` | 1 | 0 |  | 済 |
| `epiSsninfb` | 1 | 0 |  | 済 |
| `epiSsninfc` | 1 | 0 |  | 済 |
| `epiSssimpleestb` | 1 | 0 |  | 済 |
| `epiSssimpleestc` | 1 | 0 |  | 済 |
| `epiSssupb` | 1 | 0 |  | 済 |
| `epiSssupc` | 1 | 0 |  | 済 |
| `epsilonSquared` | 1 | 0 |  | 済 |
| `escalc` | 1 | 19 |  | 済 |
| `esH` | 1 | 0 |  | 済 |
| `esW1` | 1 | 2 |  | 済 |
| `esW2` | 1 | 1 |  | 済 |
| `etaSquared` | 1 | 0 |  | 済 |
| `extractAIC` | 1 | 0 |  | 済 |
| `factanal` | 1 | 2 |  | 済 |
| `fisherTest` | 1 | 0 | contingency-table-input | 対象外 |
| `flignerTest` | 2 | 1 | data-frame-picker | 済 |
| `frdAllPairsConoverTest` | 2 | 4 | record-input | 済 |
| `frdAllPairsNemenyiTest` | 2 | 4 |  | 済 |
| `frdManyOneNemenyiTest` | 2 | 4 | record-input | 済 |
| `free1way` | 1 | 5 | record-input | 済 |
| `free1wayConfint` | 1 | 0 | model-result-picker | 済 |
| `free1waySummary` | 1 | 0 | model-result-picker | 済 |
| `friedmanTest` | 2 | 1 | data-frame-picker | 済 |
| `gamesHowellTest` | 1 | 2 | record-input | 済 |
| `genqInterval` | 1 | 3 |  | 済 |
| `glhtDunnett` | 1 | 2 | record-input | 済 |
| `glm` | 2 | 6 | data-frame-picker, vector-or-column, select-or-object, matrix-picker, vector-or-matrix-picker | 済 |
| `glmAnova` | 1 | 0 |  | 済 |
| `glmConfint` | 1 | 1 | model-result-picker | 済 |
| `glmCooksDistance` | 1 | 0 | model-result-picker | 済 |
| `glmCovratio` | 1 | 0 | model-result-picker | 済 |
| `glmDfbeta` | 1 | 0 | model-result-picker | 済 |
| `glmDfbetas` | 1 | 0 | model-result-picker | 済 |
| `glmDffits` | 1 | 0 | model-result-picker | 済 |
| `glmHatvalues` | 1 | 0 | model-result-picker | 済 |
| `glmInfluence` | 1 | 0 | model-result-picker | 済 |
| `glmInfluenceMeasures` | 1 | 0 | model-result-picker | 済 |
| `glmPredict` | 1 | 1 | model-result-picker | 済 |
| `glmResiduals` | 2 | 0 | model-result-picker | 済 |
| `glmRstandard` | 1 | 0 | model-result-picker | 済 |
| `glmRstudent` | 1 | 0 | model-result-picker | 済 |
| `glmSummary` | 1 | 0 | model-result-picker | 済 |
| `goodmanKruskalGamma` | 1 | 1 |  | 済 |
| `grubbsTest` | 1 | 1 |  | 済 |
| `gsdesignBinomial` | 1 | 1 |  | 済 |
| `gsdesignNormal` | 1 | 1 |  | 済 |
| `gsdesignSurvival` | 1 | 1 |  | 済 |
| `gTest` | 1 | 1 |  | 済 |
| `hedgesG` | 1 | 2 |  | 済 |
| `heterogeneityIntervals` | 1 | 0 |  | 済 |
| `icc` | 1 | 1 |  | 済 |
| `ICC` | 1 | 1 |  | 済 |
| `jonckheereTest` | 1 | 3 |  | 済 |
| `kappa2` | 1 | 1 | record-input | 済 |
| `kappamFleiss` | 1 | 1 |  | 済 |
| `kendallW` | 1 | 1 |  | 済 |
| `kruskalTest` | 2 | 1 | data-frame-picker | 済 |
| `ksTest` | 2 | 1 | numeric-vector-or-cdf-input, record-input, data-frame-input | 済 |
| `kwAllPairsConoverTest` | 1 | 2 | record-input | 済 |
| `kwAllPairsDunnTest` | 1 | 2 | record-input | 済 |
| `kwAllPairsNemenyiTest` | 1 | 2 | record-input | 済 |
| `kwManyOneConoverTest` | 1 | 2 | record-input | 済 |
| `kwManyOneDunnTest` | 1 | 2 | record-input | 済 |
| `lblTest` | 1 | 3 |  | 済 |
| `leveneTest` | 1 | 2 |  | 済 |
| `lillieTest` | 1 | 1 |  | 済 |
| `lm` | 2 | 1 | data-frame-picker, record-input, vector-or-matrix-picker | 手本 |
| `lmCooksDistance` | 1 | 0 | model-result-picker | 済 |
| `lmCovratio` | 1 | 0 | model-result-picker | 済 |
| `lmDfbeta` | 1 | 0 | model-result-picker | 済 |
| `lmDfbetas` | 1 | 0 | model-result-picker | 済 |
| `lmDffits` | 1 | 0 | model-result-picker | 済 |
| `lmHatvalues` | 1 | 0 | model-result-picker | 済 |
| `lmInfluence` | 1 | 0 | model-result-picker | 済 |
| `lmInfluenceMeasures` | 1 | 0 | model-result-picker | 済 |
| `lmRstandard` | 1 | 0 | model-result-picker | 済 |
| `lmRstudent` | 1 | 0 | model-result-picker | 済 |
| `logTOST` | 1 | 2 |  | 済 |
| `mantelhaenTest` | 1 | 1 |  | 対象外 |
| `manyOneUTest` | 1 | 2 | record-input | 済 |
| `mauchlyTest` | 1 | 1 | matrix-picker, data-frame-picker | 対象外 |
| `mcnemarSampleSize` | 1 | 0 |  | 済 |
| `mcnemarTest` | 1 | 0 | record-input | 済 |
| `mcreg` | 1 | 2 |  | 済 |
| `metabias` | 1 | 4 | model-result-picker | 済 |
| `metabin` | 1 | 5 |  | 済 |
| `metacont` | 1 | 7 |  | 済 |
| `metacor` | 1 | 2 |  | 済 |
| `metacum` | 1 | 0 | model-result-picker | 済 |
| `metagen` | 1 | 3 |  | 済 |
| `metainc` | 1 | 5 |  | 済 |
| `metainf` | 1 | 0 | model-result-picker | 済 |
| `metamean` | 1 | 3 |  | 済 |
| `metaprop` | 1 | 2 |  | 済 |
| `metapropGlmm` | 1 | 3 |  | 済 |
| `metarate` | 1 | 2 |  | 済 |
| `metareg` | 1 | 1 | model-result-picker | 済 |
| `metaSubgroup` | 1 | 1 | model-result-picker | 対象外 |
| `modelMatrix` | 1 | 0 | data-frame-picker, record-input | 済 |
| `moodTest` | 2 | 2 | record-input, data-frame-picker | 済 |
| `multiclassRoc` | 1 | 1 |  | 済 |
| `naResid` | 1 | 1 | model-result-picker | 済 |
| `netcomb` | 1 | 0 | model-result-picker | 済 |
| `netconnection` | 1 | 3 |  | 済 |
| `netleague` | 1 | 0 | model-result-picker | 済 |
| `netmeasures` | 1 | 0 | model-result-picker | 済 |
| `netmeta` | 1 | 5 |  | 済 |
| `netposet` | 1 | 1 |  | 済 |
| `netrank` | 1 | 0 | model-result-picker | 済 |
| `netsplit` | 1 | 0 | model-result-picker | 済 |
| `numDEpi` | 2 | 0 | record-input | 済 |
| `oddsRatio` | 1 | 1 |  | 済 |
| `omega` | 1 | 1 |  | 済 |
| `omegaSquared` | 1 | 0 |  | 済 |
| `onewayTest` | 2 | 0 | data-frame-picker | 済 |
| `pAdjust` | 1 | 1 |  | 済 |
| `pageTest` | 3 | 4 | record-input, data-frame-picker | 済 |
| `pairwise` | 1 | 0 |  | 対象外 |
| `pairwisePropTest` | 1 | 2 |  | 済 |
| `pairwiseTTest` | 1 | 2 | record-input | 済 |
| `pairwiseWilcoxTest` | 1 | 2 | record-input | 済 |
| `partialR` | 1 | 1 |  | 済 |
| `pearsonTest` | 1 | 1 |  | 済 |
| `pgrubbs` | 1 | 0 |  | 済 |
| `ph2simon` | 1 | 0 |  | 済 |
| `ph2single` | 1 | 0 |  | 済 |
| `poissonTest` | 1 | 0 |  | 済 |
| `polychor` | 4 | 6 |  | 済 |
| `polyserial` | 2 | 4 |  | 済 |
| `powerAnovaTest` | 1 | 0 |  | 済 |
| `powerCT` | 2 | 0 | record-input | 済 |
| `powerEpi` | 2 | 0 | record-input | 済 |
| `powerEpiInt` | 1 | 0 |  | 済 |
| `powerFree1wayTest` | 1 | 0 |  | 済 |
| `powerPaired2x2` | 1 | 0 |  | 済 |
| `powerPropTest` | 1 | 0 |  | 済 |
| `powerRocTest` | 4 | 4 | model-result-picker | 済 |
| `powerStratify` | 1 | 3 |  | 済 |
| `powerTTest` | 1 | 0 |  | 済 |
| `predict` | 1 | 0 | model-result-picker | 済 |
| `predictCrr` | 1 | 2 | model-result-picker | 済 |
| `predictRma` | 1 | 0 | model-result-picker | 済 |
| `predictRmaMv` | 1 | 2 | model-result-picker | 済 |
| `profileRmaMv` | 1 | 0 | model-result-picker | 済 |
| `propTest` | 1 | 0 |  | 済 |
| `propTrendTest` | 2 | 6 |  | 済 |
| `pWeightedChisq` | 1 | 1 |  | 済 |
| `pwr2p2nTest` | 1 | 0 |  | 済 |
| `pwr2pTest` | 1 | 0 |  | 済 |
| `pwrAnovaTest` | 1 | 0 |  | 済 |
| `pwrChisqTest` | 1 | 0 |  | 済 |
| `pwrF2Test` | 1 | 0 |  | 済 |
| `pwrNormTest` | 1 | 0 |  | 済 |
| `pwrPTest` | 1 | 0 |  | 済 |
| `pwrRTest` | 1 | 0 |  | 済 |
| `pwrT2nTest` | 1 | 0 |  | 済 |
| `pwrTTest` | 1 | 0 |  | 済 |
| `qgrubbs` | 1 | 0 |  | 済 |
| `quadeTest` | 2 | 1 | data-frame-picker | 済 |
| `ranktest` | 1 | 2 |  | 済 |
| `regtest` | 1 | 1 |  | 済 |
| `rfree1way` | 1 | 0 |  | 済 |
| `rma` | 1 | 1 | data-frame-picker | 済 |
| `rmaGlmm` | 1 | 15 | data-frame-picker | 済 |
| `rmaMh` | 1 | 11 |  | 済 |
| `rmaMv` | 1 | 8 | data-frame-picker, record-input | 済 |
| `rmaPeto` | 1 | 7 |  | 済 |
| `rmst2` | 1 | 4 | record-input | 済 |
| `robustRma` | 1 | 1 |  | 済 |
| `roc` | 3 | 4 | data-frame-picker | 済 |
| `rocTest` | 2 | 6 | model-result-picker | 済 |
| `scheffePostHoc` | 1 | 3 |  | 済 |
| `scheffeTest` | 1 | 2 | record-input | 済 |
| `selectionDesign` | 1 | 0 |  | 済 |
| `seSpPPVNPV` | 1 | 5 |  | 済 |
| `sfTest` | 1 | 1 |  | 済 |
| `shapiroTest` | 1 | 1 |  | 済 |
| `shirleyWilliamsTest` | 1 | 2 | record-input | 済 |
| `smoothRoc` | 1 | 0 | model-result-picker | 済 |
| `ssizeCT` | 2 | 0 | record-input | 済 |
| `ssizeEpi` | 2 | 0 | record-input | 済 |
| `ssizeEpiInt` | 1 | 0 |  | 対象外 |
| `ssizePaired2x2` | 1 | 0 |  | 済 |
| `ssizeStratify` | 1 | 3 |  | 済 |
| `step` | 1 | 0 | data-frame-picker | 済 |
| `stepAIC` | 1 | 0 | data-frame-picker | 済 |
| `stuartMaxwellTest` | 1 | 1 |  | 済 |
| `survdiff` | 1 | 3 | record-input | 済 |
| `survfit` | 3 | 9 | record-input, data-frame-picker, model-result-picker | 済 |
| `survfitCoxph` | 2 | 10 | record-input, model-result-picker | 済 |
| `survivalROC` | 1 | 4 | record-input | 済 |
| `survreg` | 2 | 10 | record-input, data-frame-picker | 済 |
| `survregPredict` | 1 | 3 | model-result-picker, data-frame-picker | 済 |
| `survregResiduals` | 1 | 0 | model-result-picker | 済 |
| `survSplit` | 1 | 1 | data-frame-picker, record-input | 済 |
| `svyglm` | 1 | 2 | vector-or-matrix-picker, record-input | 対象外 |
| `tamhaneT2Test` | 1 | 1 | record-input | 済 |
| `timepoints` | 1 | 1 | model-result-picker | 済 |
| `timeROC` | 1 | 5 |  | 済 |
| `timeROCAucCurve` | 1 | 0 |  | 済 |
| `timeROCAucDiff` | 1 | 0 |  | 済 |
| `timeROCCompare` | 1 | 0 |  | 済 |
| `timeROCConfint` | 1 | 0 |  | 済 |
| `tmerge` | 1 | 0 | data-frame-picker, record-input | 対象外 |
| `tmergeCounts` | 1 | 0 | data-frame-picker | 対象外 |
| `tost` | 1 | 2 |  | 済 |
| `trimfill` | 1 | 0 | model-result-picker | 済 |
| `tsumTOST` | 1 | 0 |  | 対象外 |
| `tTest` | 2 | 1 | record-input, data-frame-picker | 手本 |
| `tTOST` | 1 | 2 |  | 済 |
| `TukeyHSD` | 1 | 0 | record-input | 済 |
| `tukeyTest` | 1 | 2 | record-input | 済 |
| `twoSampleMeanEquality` | 1 | 0 |  | 済 |
| `twoSampleMeanEquivalence` | 1 | 0 |  | 済 |
| `twoSampleMeanNis` | 1 | 0 |  | 済 |
| `twoSampleProportionEquality` | 1 | 0 |  | 済 |
| `twoSampleProportionEquivalence` | 1 | 0 |  | 済 |
| `twoSampleProportionNis` | 1 | 0 |  | 済 |
| `twoSampleSurvivalEquality` | 1 | 0 |  | 済 |
| `twoSampleSurvivalEquivalence` | 1 | 0 |  | 済 |
| `twoSampleSurvivalNis` | 1 | 0 |  | 済 |
| `varRoc` | 1 | 1 | model-result-picker | 済 |
| `varTest` | 2 | 2 | record-input, data-frame-picker | 済 |
| `vcalc` | 1 | 12 |  | 済 |
| `vcovCL` | 1 | 0 |  | 済 |
| `vcovHC` | 1 | 0 |  | 済 |
| `wilcoxTest` | 2 | 1 | numeric-vector-or-options-input, record-input, data-frame-input | 済 |
| `wilcoxTOST` | 1 | 2 |  | 済 |
| `williamsTest` | 1 | 2 | record-input | 済 |
| `wpCorrelation` | 1 | 0 |  | 済 |
| `wpRmanova` | 1 | 0 |  | 済 |
| `zTest` | 1 | 1 |  | 済 |

## timeseries (101)

| 関数 | overload | 列の欄 | アダプター | 状態 |
|---|---:|---:|---|---|
| `accuracy` | 1 | 2 |  | 対象外 |
| `acf` | 1 | 0 |  | 済 |
| `acf2Ar` | 1 | 1 |  | 済 |
| `adfTest` | 1 | 1 |  | 済 |
| `ar` | 1 | 1 |  | 済 |
| `arima` | 1 | 5 |  | 済 |
| `arima0` | 1 | 1 |  | 済 |
| `arimaorder` | 1 | 0 | model-result-picker | 済 |
| `arimaSim` | 1 | 2 |  | 対象外 |
| `armaAcf` | 1 | 2 |  | 対象外 |
| `armaToMa` | 1 | 2 |  | 対象外 |
| `autoArima` | 1 | 3 |  | 済 |
| `bandwidthKernel` | 1 | 0 |  | 対象外 |
| `bizdays` | 1 | 0 |  | 対象外 |
| `boxCox` | 1 | 1 |  | 済 |
| `boxCoxLambda` | 1 | 1 |  | 済 |
| `boxTest` | 1 | 1 |  | 済 |
| `ccf` | 1 | 0 |  | 済 |
| `checkresiduals` | 1 | 1 |  | 済 |
| `convolve` | 1 | 2 |  | 済 |
| `cpgram` | 1 | 1 |  | 済 |
| `croston` | 1 | 1 |  | 済 |
| `cvLm` | 1 | 2 |  | 済 |
| `decompose` | 1 | 2 |  | 済 |
| `dfKernel` | 1 | 0 |  | 対象外 |
| `diffinv` | 1 | 2 |  | 済 |
| `dmTest` | 1 | 2 |  | 済 |
| `easter` | 1 | 0 |  | 対象外 |
| `easterSunday` | 1 | 0 |  | 対象外 |
| `ets` | 1 | 1 |  | 済 |
| `fft` | 1 | 0 |  | 済 |
| `findfrequency` | 1 | 1 |  | 済 |
| `forecast` | 1 | 1 |  | 済 |
| `forecastArima` | 1 | 3 |  | 済 |
| `forecastEts` | 1 | 1 | model-result-picker | 済 |
| `forecastFromArima` | 1 | 2 | model-result-picker | 済 |
| `forecastStlm` | 1 | 1 | model-result-picker | 済 |
| `fourier` | 1 | 0 |  | 対象外 |
| `holt` | 1 | 2 |  | 済 |
| `holtWinters` | 1 | 2 |  | 済 |
| `hw` | 1 | 2 |  | 済 |
| `invBoxCox` | 1 | 1 |  | 済 |
| `jarqueBeraTest` | 1 | 1 |  | 済 |
| `kalmanForecast` | 1 | 0 |  | 対象外 |
| `kalmanLike` | 1 | 1 |  | 対象外 |
| `kalmanRun` | 1 | 1 |  | 対象外 |
| `kalmanSmooth` | 1 | 1 |  | 対象外 |
| `kernapply` | 3 | 3 |  | 対象外 |
| `kernel` | 1 | 0 |  | 対象外 |
| `kernelCoefficients` | 1 | 0 |  | 対象外 |
| `kernelValue` | 1 | 0 |  | 対象外 |
| `kpssPValue` | 1 | 0 |  | 対象外 |
| `kpssStatistic` | 1 | 1 |  | 済 |
| `kpssTest` | 1 | 1 |  | 済 |
| `ma` | 1 | 1 |  | 済 |
| `makeArima` | 1 | 3 |  | 対象外 |
| `meanf` | 1 | 2 |  | 済 |
| `minRootModulus` | 1 | 1 |  | 対象外 |
| `monthdays` | 1 | 0 |  | 対象外 |
| `mstl` | 1 | 1 |  | 済 |
| `mvfft` | 1 | 1 |  | 対象外 |
| `naInterp` | 1 | 1 |  | 済 |
| `naive` | 1 | 2 |  | 済 |
| `ndiffs` | 1 | 1 |  | 済 |
| `nextn` | 1 | 1 |  | 対象外 |
| `nsdiffs` | 1 | 1 |  | 済 |
| `ocsbCritical` | 1 | 0 |  | 対象外 |
| `ocsbTest` | 1 | 1 |  | 済 |
| `pacf` | 1 | 0 |  | 済 |
| `poTest` | 1 | 1 |  | 済 |
| `ppTest` | 1 | 1 |  | 済 |
| `predictAr` | 1 | 0 | model-result-picker | 済 |
| `predictArima` | 1 | 1 | model-result-picker | 済 |
| `predictHoltWinters` | 1 | 0 | model-result-picker | 済 |
| `remainder` | 1 | 0 | model-result-picker | 済 |
| `runsTest` | 1 | 1 |  | 済 |
| `rwf` | 1 | 2 |  | 済 |
| `seasadj` | 1 | 0 | model-result-picker | 済 |
| `seasonalComponent` | 1 | 0 | model-result-picker | 済 |
| `seasonaldummy` | 1 | 0 |  | 対象外 |
| `ses` | 1 | 2 |  | 済 |
| `snaive` | 1 | 2 |  | 済 |
| `specAr` | 1 | 0 |  | 済 |
| `specPgram` | 1 | 1 |  | 済 |
| `specTaper` | 1 | 1 |  | 済 |
| `spectrum` | 1 | 1 |  | 済 |
| `stl` | 1 | 1 |  | 済 |
| `stlf` | 1 | 2 |  | 済 |
| `stlm` | 1 | 1 |  | 済 |
| `structTS` | 1 | 3 |  | 済 |
| `terasvirtaTest` | 1 | 1 |  | 済 |
| `thetaf` | 1 | 2 |  | 済 |
| `trendcycle` | 1 | 0 | model-result-picker | 済 |
| `tsclean` | 1 | 1 |  | 済 |
| `tsCV` | 1 | 1 |  | 対象外 |
| `tsdiag` | 1 | 0 |  | 済 |
| `tsFilter` | 1 | 3 |  | 済 |
| `tslm` | 1 | 1 |  | 済 |
| `tsoutliers` | 1 | 1 |  | 済 |
| `tsSmooth` | 1 | 0 | model-result-picker | 済 |
| `whiteTest` | 1 | 1 |  | 済 |
