# プリセットの対象の一覧

生成フォームのバインディング (`src/generated/bindings/`) すべて (711 ファイル、形は 760)。分野の順は `PRESETS_BRIEF.md` の 2 節。Claude がスクリプトで作った。

- 形: バインディングの `overloads` の見せ方 (`id`、2 つ目以降の見せ方は `id/key`)。**形ごとに例を 1 つ**
- 状態: `手本` (Claude) / `済` / `なし` (例を作れない。理由は記録に) / 空欄 (未着手)。ChatGPT が書いたら `済` か `なし` にする

## tests (276)

| ファイル | 形 | 状態 |
|---|---|---|
| `tests/add1.js` | sig-01 | 済 |
| `tests/adTest.js` | sig-01 | 済 |
| `tests/anova.js` | sig-01 | 済 |
| `tests/Anova.upper.js` | sig-01 | 済 |
| `tests/ansariTest.js` | sig-02, sig-01 | 済 |
| `tests/aov.js` | sig-02 | 済 |
| `tests/aovEz.js` | sig-01 | 済 |
| `tests/aovSummary.js` | sig-01, sig-02, sig-03 | 一部 |
| `tests/auc.js` | sig-01 | 済 |
| `tests/bartlettTest.js` | sig-02 | 済 |
| `tests/baujat.js` | sig-01 | 済 |
| `tests/binomCI.js` | sig-01 | 済 |
| `tests/binomDiffCI.js` | sig-01 | 済 |
| `tests/binomDiffEquivalenceTest.js` | sig-01 | 済 |
| `tests/binomRatioCI.js` | sig-01 | 済 |
| `tests/blandAltman.js` | sig-01 | 済 |
| `tests/blandAltmanRegression.js` | sig-01 | 済 |
| `tests/blandAltmanRepeated.js` | sig-01 | 済 |
| `tests/bootTTOST.js` | sig-01 | 済 |
| `tests/boschlooTest.js` | sig-01 | 済 |
| `tests/brunnerMunzelTest.js` | sig-01 | 済 |
| `tests/ciAuc.js` | sig-01 | 済 |
| `tests/ciCoords.js` | sig-01 | 済 |
| `tests/clogit.js` | sig-01 | 済 |
| `tests/cochranQTest.js` | sig-01 | 済 |
| `tests/coefci.js` | sig-01 | 済 |
| `tests/coeftest.js` | sig-01 | 済 |
| `tests/cohenES.js` | sig-01, sig-02 | 済 |
| `tests/cohensD.js` | sig-01 | 済 |
| `tests/confint.js` | sig-01 | 済 |
| `tests/confintRma.js` | sig-01 | 済 |
| `tests/confintRmaMv.js` | sig-01 | 済 |
| `tests/coords.js` | sig-01 | 済 |
| `tests/corTest.js` | sig-02 | 済 |
| `tests/covRoc.js` | sig-01 | なし |
| `tests/coxEquality.js` | sig-01 | 済 |
| `tests/coxEquivalence.js` | sig-01 | 済 |
| `tests/coxNis.js` | sig-01 | 済 |
| `tests/coxph.js` | sig-02, sig-02/strata | 手本 |
| `tests/coxphResiduals.js` | sig-01 | 済 |
| `tests/coxZph.js` | sig-01 | 済 |
| `tests/cronbachAlpha.js` | sig-01 | 済 |
| `tests/crr.js` | sig-01 | 済 |
| `tests/cuminc.js` | sig-01 | 済 |
| `tests/cvmTest.js` | sig-01 | 済 |
| `tests/decompDesign.js` | sig-01 | 済 |
| `tests/diagnosticTests.js` | sig-01 | 済 |
| `tests/discomb.js` | sig-01 | 済 |
| `tests/drop1.js` | sig-01 | 済 |
| `tests/dscfAllPairsTest.js` | sig-01 | 済 |
| `tests/dunnettTest.js` | sig-01 | 済 |
| `tests/dunnTest.js` | sig-01 | 済 |
| `tests/epiSsequb.js` | sig-01 | 済 |
| `tests/epiSsequc.js` | sig-01 | 済 |
| `tests/epiSsninfb.js` | sig-01 | 済 |
| `tests/epiSsninfc.js` | sig-01 | 済 |
| `tests/epiSssimpleestb.js` | sig-01 | 済 |
| `tests/epiSssimpleestc.js` | sig-01 | 済 |
| `tests/epiSssupb.js` | sig-01 | 済 |
| `tests/epiSssupc.js` | sig-01 | 済 |
| `tests/epsilonSquared.js` | sig-01 | 済 |
| `tests/escalc.js` | sig-01 | 済 |
| `tests/esH.js` | sig-01 | 済 |
| `tests/esW1.js` | sig-01 | 済 |
| `tests/esW2.js` | sig-01 | 済 |
| `tests/etaSquared.js` | sig-01 | 済 |
| `tests/extractAIC.js` | sig-01 | 済 |
| `tests/factanal.js` | sig-01 | 済 |
| `tests/flignerTest.js` | sig-02 | 済 |
| `tests/frdAllPairsConoverTest.js` | sig-01, sig-02 | 済 |
| `tests/frdAllPairsNemenyiTest.js` | sig-01, sig-02 | 済 |
| `tests/frdManyOneNemenyiTest.js` | sig-01, sig-02 | 済 |
| `tests/free1way.js` | sig-01 | 済 |
| `tests/free1wayConfint.js` | sig-01 | 済 |
| `tests/free1waySummary.js` | sig-01 | 済 |
| `tests/friedmanTest.js` | sig-01, sig-02 | 済 |
| `tests/gamesHowellTest.js` | sig-01 | 済 |
| `tests/genqInterval.js` | sig-01 | 済 |
| `tests/glhtDunnett.js` | sig-01 | 済 |
| `tests/glm.js` | sig-01 | 済 |
| `tests/glmAnova.js` | sig-01 | 済 |
| `tests/glmConfint.js` | sig-01 | 済 |
| `tests/glmCooksDistance.js` | sig-01 | 済 |
| `tests/glmCovratio.js` | sig-01 | 済 |
| `tests/glmDfbeta.js` | sig-01 | 済 |
| `tests/glmDfbetas.js` | sig-01 | 済 |
| `tests/glmDffits.js` | sig-01 | 済 |
| `tests/glmHatvalues.js` | sig-01 | 済 |
| `tests/glmInfluence.js` | sig-01 | 済 |
| `tests/glmInfluenceMeasures.js` | sig-01 | 済 |
| `tests/glmPredict.js` | sig-01 | 済 |
| `tests/glmResiduals.js` | sig-01 | 済 |
| `tests/glmRstandard.js` | sig-01 | 済 |
| `tests/glmRstudent.js` | sig-01 | 済 |
| `tests/glmSummary.js` | sig-01 | 済 |
| `tests/goodmanKruskalGamma.js` | sig-01 | 済 |
| `tests/grubbsTest.js` | sig-01 | 済 |
| `tests/gsdesignBinomial.js` | sig-01 | 済 |
| `tests/gsdesignNormal.js` | sig-01 | 済 |
| `tests/gsdesignSurvival.js` | sig-01 | 済 |
| `tests/gTest.js` | sig-01, sig-01/table | 済 |
| `tests/hedgesG.js` | sig-01 | 済 |
| `tests/heterogeneityIntervals.js` | sig-01 | 済 |
| `tests/icc.js` | sig-01 | 済 |
| `tests/ICC.upper.js` | sig-01 | 済 |
| `tests/jonckheereTest.js` | sig-01 | 済 |
| `tests/kappa2.js` | sig-01 | 済 |
| `tests/kappamFleiss.js` | sig-01 | 済 |
| `tests/kendallW.js` | sig-01 | 済 |
| `tests/kruskalTest.js` | sig-02 | 手本 |
| `tests/ksTest.js` | sig-02 | 済 |
| `tests/kwAllPairsConoverTest.js` | sig-01 | 済 |
| `tests/kwAllPairsDunnTest.js` | sig-01 | 済 |
| `tests/kwAllPairsNemenyiTest.js` | sig-01 | 済 |
| `tests/kwManyOneConoverTest.js` | sig-01 | 済 |
| `tests/kwManyOneDunnTest.js` | sig-01 | 済 |
| `tests/lblTest.js` | sig-01 | 済 |
| `tests/leveneTest.js` | sig-01 | 済 |
| `tests/lillieTest.js` | sig-01 | 済 |
| `tests/lm.js` | sig-01 | 手本 |
| `tests/lmCooksDistance.js` | sig-01 | 済 |
| `tests/lmCovratio.js` | sig-01 | 済 |
| `tests/lmDfbeta.js` | sig-01 | 済 |
| `tests/lmDfbetas.js` | sig-01 | 済 |
| `tests/lmDffits.js` | sig-01 | 済 |
| `tests/lmHatvalues.js` | sig-01 | 済 |
| `tests/lmInfluence.js` | sig-01 | 済 |
| `tests/lmInfluenceMeasures.js` | sig-01 | 済 |
| `tests/lmRstandard.js` | sig-01 | 済 |
| `tests/lmRstudent.js` | sig-01 | 済 |
| `tests/logTOST.js` | sig-01 | 済 |
| `tests/manyOneUTest.js` | sig-01 | 済 |
| `tests/mcnemarSampleSize.js` | sig-01 | 済 |
| `tests/mcnemarTest.js` | sig-01, sig-01/table | 済 |
| `tests/mcreg.js` | sig-01 | 済 |
| `tests/metabias.js` | sig-01 | 済 |
| `tests/metabin.js` | sig-01 | 済 |
| `tests/metacont.js` | sig-01 | 済 |
| `tests/metacor.js` | sig-01 | 済 |
| `tests/metacum.js` | sig-01 | 済 |
| `tests/metagen.js` | sig-01 | 済 |
| `tests/metainc.js` | sig-01 | 済 |
| `tests/metainf.js` | sig-01 | 済 |
| `tests/metamean.js` | sig-01 | 済 |
| `tests/metaprop.js` | sig-01 | 済 |
| `tests/metapropGlmm.js` | sig-01 | 済 |
| `tests/metarate.js` | sig-01 | 済 |
| `tests/metareg.js` | sig-01 | 済 |
| `tests/modelMatrix.js` | sig-01 | 済 |
| `tests/moodTest.js` | sig-01, sig-02 | 済 |
| `tests/multiclassRoc.js` | sig-01 | 済 |
| `tests/naResid.js` | sig-01 | なし |
| `tests/netcomb.js` | sig-01 | 済 |
| `tests/netconnection.js` | sig-01 | 済 |
| `tests/netleague.js` | sig-01 | 済 |
| `tests/netmeasures.js` | sig-01 | 済 |
| `tests/netmeta.js` | sig-01 | 済 |
| `tests/netposet.js` | sig-01 | 済 |
| `tests/netrank.js` | sig-01 | 済 |
| `tests/netsplit.js` | sig-01 | 済 |
| `tests/numDEpi.js` | sig-01 | 済 |
| `tests/oddsRatio.js` | sig-01 | 済 |
| `tests/omega.js` | sig-01 | 済 |
| `tests/omegaSquared.js` | sig-01 | 済 |
| `tests/onewayTest.js` | sig-02 | 済 |
| `tests/pAdjust.js` | sig-01 | 済 |
| `tests/pageTest.js` | sig-01, sig-02, sig-03 | 済 |
| `tests/pairwisePropTest.js` | sig-01 | 済 |
| `tests/pairwiseTTest.js` | sig-01 | 済 |
| `tests/pairwiseWilcoxTest.js` | sig-01 | 済 |
| `tests/partialR.js` | sig-01 | 済 |
| `tests/pearsonTest.js` | sig-01 | 済 |
| `tests/pgrubbs.js` | sig-01 | 済 |
| `tests/ph2simon.js` | sig-01 | 済 |
| `tests/ph2single.js` | sig-01 | 済 |
| `tests/poissonTest.js` | sig-01 | 済 |
| `tests/polychor.js` | sig-02, sig-04 | 済 |
| `tests/polyserial.js` | sig-02 | 済 |
| `tests/powerAnovaTest.js` | sig-01 | 済 |
| `tests/powerCT.js` | sig-01 | 済 |
| `tests/powerEpi.js` | sig-01 | 済 |
| `tests/powerEpiInt.js` | sig-01 | 済 |
| `tests/powerFree1wayTest.js` | sig-01 | 済 |
| `tests/powerPaired2x2.js` | sig-01 | 済 |
| `tests/powerPropTest.js` | sig-01 | 済 |
| `tests/powerRocTest.js` | sig-01, sig-02, sig-03 | 一部 |
| `tests/powerStratify.js` | sig-01 | 済 |
| `tests/powerTTest.js` | sig-01 | 済 |
| `tests/predict.js` | sig-01, sig-01/data | 一部 |
| `tests/predictCrr.js` | sig-01 | 済 |
| `tests/predictRma.js` | sig-01 | 済 |
| `tests/predictRmaMv.js` | sig-01 | 済 |
| `tests/profileRmaMv.js` | sig-01 | なし |
| `tests/propTest.js` | sig-01, sig-01/table | 済 |
| `tests/propTrendTest.js` | sig-01 | 済 |
| `tests/pWeightedChisq.js` | sig-01 | 済 |
| `tests/pwr2p2nTest.js` | sig-01 | 済 |
| `tests/pwr2pTest.js` | sig-01 | 済 |
| `tests/pwrAnovaTest.js` | sig-01 | 済 |
| `tests/pwrChisqTest.js` | sig-01 | 済 |
| `tests/pwrF2Test.js` | sig-01 | 済 |
| `tests/pwrNormTest.js` | sig-01 | 済 |
| `tests/pwrPTest.js` | sig-01 | 済 |
| `tests/pwrRTest.js` | sig-01 | 済 |
| `tests/pwrT2nTest.js` | sig-01 | 済 |
| `tests/pwrTTest.js` | sig-01 | 手本 |
| `tests/qgrubbs.js` | sig-01 | 済 |
| `tests/quadeTest.js` | sig-01, sig-02 | 済 |
| `tests/ranktest.js` | sig-01, sig-01/fit | 済 |
| `tests/regtest.js` | sig-01, sig-01/fit | 済 |
| `tests/rfree1way.js` | sig-01 | 済 |
| `tests/rma.js` | sig-01, sig-01/escalc | 済 |
| `tests/rmaGlmm.js` | sig-01 | 済 |
| `tests/rmaMh.js` | sig-01 | 済 |
| `tests/rmaMv.js` | sig-01, sig-01/variances | 済 |
| `tests/rmaPeto.js` | sig-01 | 済 |
| `tests/rmst2.js` | sig-01 | 済 |
| `tests/robustRma.js` | sig-01 | 済 |
| `tests/roc.js` | sig-01, sig-02 | 済 |
| `tests/rocTest.js` | sig-01, sig-02 | 一部 |
| `tests/scheffePostHoc.js` | sig-01 | 済 |
| `tests/scheffeTest.js` | sig-01 | 済 |
| `tests/selectionDesign.js` | sig-01 | 済 |
| `tests/seSpPPVNPV.js` | sig-01 | 済 |
| `tests/sfTest.js` | sig-01 | 済 |
| `tests/shapiroTest.js` | sig-01 | 済 |
| `tests/shirleyWilliamsTest.js` | sig-01 | 済 |
| `tests/smoothRoc.js` | sig-01 | 済 |
| `tests/ssizeCT.js` | sig-01 | 済 |
| `tests/ssizeEpi.js` | sig-01 | 済 |
| `tests/ssizePaired2x2.js` | sig-01 | 済 |
| `tests/ssizeStratify.js` | sig-01 | 済 |
| `tests/step.js` | sig-01 | 済 |
| `tests/stepAIC.js` | sig-01 | 済 |
| `tests/stuartMaxwellTest.js` | sig-01 | 済 |
| `tests/survdiff.js` | sig-01 | 済 |
| `tests/survfit.js` | sig-02, sig-03 | 済 |
| `tests/survfitCoxph.js` | sig-01, sig-02 | 一部 |
| `tests/survivalROC.js` | sig-01 | 済 |
| `tests/survreg.js` | sig-02 | 済 |
| `tests/survregPredict.js` | sig-01 | 済 |
| `tests/survregResiduals.js` | sig-01 | 済 |
| `tests/survSplit.js` | sig-01 | 済 |
| `tests/tamhaneT2Test.js` | sig-01 | 済 |
| `tests/timepoints.js` | sig-01 | 済 |
| `tests/timeROC.js` | sig-01 | 済 |
| `tests/timeROCAucCurve.js` | sig-01 | 済 |
| `tests/timeROCAucDiff.js` | sig-01 | なし |
| `tests/timeROCCompare.js` | sig-01 | なし |
| `tests/timeROCConfint.js` | sig-01 | 済 |
| `tests/tost.js` | sig-01 | 済 |
| `tests/trimfill.js` | sig-01 | 済 |
| `tests/tTest.js` | sig-02, sig-01 | 手本 |
| `tests/tTOST.js` | sig-01 | 済 |
| `tests/TukeyHSD.js` | sig-01 | 済 |
| `tests/tukeyTest.js` | sig-01 | 済 |
| `tests/twoSampleMeanEquality.js` | sig-01 | 済 |
| `tests/twoSampleMeanEquivalence.js` | sig-01 | 済 |
| `tests/twoSampleMeanNis.js` | sig-01 | 済 |
| `tests/twoSampleProportionEquality.js` | sig-01 | 済 |
| `tests/twoSampleProportionEquivalence.js` | sig-01 | 済 |
| `tests/twoSampleProportionNis.js` | sig-01 | 済 |
| `tests/twoSampleSurvivalEquality.js` | sig-01 | 済 |
| `tests/twoSampleSurvivalEquivalence.js` | sig-01 | 済 |
| `tests/twoSampleSurvivalNis.js` | sig-01 | 済 |
| `tests/varRoc.js` | sig-01 | 済 |
| `tests/varTest.js` | sig-02 | 済 |
| `tests/vcalc.js` | sig-01 | 済 |
| `tests/vcovCL.js` | sig-01 | 済 |
| `tests/vcovHC.js` | sig-01 | 済 |
| `tests/wilcoxTest.js` | sig-02, sig-01 | 済 |
| `tests/wilcoxTOST.js` | sig-01 | 済 |
| `tests/williamsTest.js` | sig-01 | 済 |
| `tests/wpCorrelation.js` | sig-01 | 済 |
| `tests/wpRmanova.js` | sig-01 | 済 |
| `tests/zTest.js` | sig-01 | 済 |

## descriptive (61)

| ファイル | 形 | 状態 |
|---|---|---|
| `descriptive/boxplotStats.js` | sig-01 | 済 |
| `descriptive/bwNrd.js` | sig-01 | 済 |
| `descriptive/bwNrd0.js` | sig-01 | 済 |
| `descriptive/cummax.js` | sig-01 | 済 |
| `descriptive/cummin.js` | sig-01 | 済 |
| `descriptive/cumprod.js` | sig-01 | 済 |
| `descriptive/cumsum.js` | sig-01 | 済 |
| `descriptive/cusum.js` | sig-01 | 済 |
| `descriptive/cut.js` | sig-01 | 済 |
| `descriptive/cv.js` | sig-01 | 済 |
| `descriptive/density.js` | sig-01 | 済 |
| `descriptive/diff.js` | sig-01 | 済 |
| `descriptive/ecdf.js` | sig-01 | 済 |
| `descriptive/ewma.js` | sig-01 | 済 |
| `descriptive/ewmaSmooth.js` | sig-01 | 済 |
| `descriptive/findInterval.js` | sig-01 | 済 |
| `descriptive/fivenum.js` | sig-01 | 済 |
| `descriptive/geometricMean.js` | sig-01 | 済 |
| `descriptive/hist.js` | sig-01 | 済 |
| `descriptive/IQR.js` | sig-01 | 済 |
| `descriptive/kurtosis.js` | sig-01 | 済 |
| `descriptive/lowess.js` | sig-01 | 済 |
| `descriptive/mad.js` | sig-01 | 済 |
| `descriptive/mean.js` | sig-01 | 済 |
| `descriptive/meanAD.js` | sig-01 | 済 |
| `descriptive/median.js` | sig-01 | 済 |
| `descriptive/medianChart.js` | sig-01 | 済 |
| `descriptive/medpolish.js` | sig-01 | 済 |
| `descriptive/merge.js` | sig-01 | なし |
| `descriptive/modes.js` | sig-01 | なし |
| `descriptive/mqcc.js` | sig-01 | 済 |
| `descriptive/naOmit.js` | sig-01, sig-02 | 済 |
| `descriptive/ocCurves.js` | sig-01 | なし |
| `descriptive/paretoChart.js` | sig-01 | 済 |
| `descriptive/pivotLonger.js` | sig-01 | 済 |
| `descriptive/pivotWider.js` | sig-01 | なし |
| `descriptive/ppoints.js` | sig-01 | 済 |
| `descriptive/pretty.js` | sig-01 | 済 |
| `descriptive/processCapability.js` | sig-01 | なし |
| `descriptive/prod.js` | sig-01 | 済 |
| `descriptive/qcc.js` | sig-01, sig-01/subgroups | 済 |
| `descriptive/qccGroups.js` | sig-01 | 済 |
| `descriptive/qccOverdispersionTest.js` | sig-01 | 済 |
| `descriptive/qqline.js` | sig-01 | 済 |
| `descriptive/qqnorm.js` | sig-01 | 済 |
| `descriptive/quantile.js` | sig-01, sig-02 | 済 |
| `descriptive/range.js` | sig-01 | 済 |
| `descriptive/rank.js` | sig-01 | 済 |
| `descriptive/scale.js` | sig-01 | 済 |
| `descriptive/sd.js` | sig-01 | 済 |
| `descriptive/skewness.js` | sig-01 | 済 |
| `descriptive/split.js` | sig-01 | 済 |
| `descriptive/subset.js` | sig-01 | 済 |
| `descriptive/sum.js` | sig-01 | 済 |
| `descriptive/table.js` | sig-01 | なし |
| `descriptive/tabulate.js` | sig-01, sig-02 | 済 |
| `descriptive/toRows.js` | sig-01 | 済 |
| `descriptive/unique.js` | sig-01 | なし |
| `descriptive/variance.js` | sig-01 | 済 |
| `descriptive/weightedMean.js` | sig-01 | 済 |
| `descriptive/xtabs.js` | sig-01 | 済 |

## regression (86)

| ファイル | 形 | 状態 |
|---|---|---|
| `regression/alias.js` | sig-01 | 済 |
| `regression/betareg.js` | sig-01 | 済 |
| `regression/betaregConfint.js` | sig-01 | 済 |
| `regression/betaregPredict.js` | sig-01 | 済 |
| `regression/betaregResiduals.js` | sig-01 | 済 |
| `regression/betaregSummary.js` | sig-01 | 済 |
| `regression/btAbilities.js` | sig-01 | 済 |
| `regression/btm.js` | sig-01 | 済 |
| `regression/clm.js` | sig-01 | 済 |
| `regression/clmAnova.js` | sig-01 | 済 |
| `regression/clmConfint.js` | sig-01 | 済 |
| `regression/clmNominalTest.js` | sig-01 | 済 |
| `regression/clmPredict.js` | sig-01 | 済 |
| `regression/clmScaleTest.js` | sig-01 | 済 |
| `regression/clmSummary.js` | sig-01 | 済 |
| `regression/clmVcov.js` | sig-01 | 済 |
| `regression/countsToBinomial.js` | sig-01 | 済 |
| `regression/cvGlmnet.js` | sig-01 | 済 |
| `regression/dummyCoef.js` | sig-01 | 済 |
| `regression/geeAnova.js` | sig-01 | 済 |
| `regression/geeglm.js` | sig-01 | 済 |
| `regression/geePredict.js` | sig-01 | 済 |
| `regression/geeQIC.js` | sig-01 | 済 |
| `regression/geeSummary.js` | sig-01 | 済 |
| `regression/geeVcov.js` | sig-01 | 済 |
| `regression/getInitial.js` | sig-01 | なし |
| `regression/glmNb.js` | sig-01 | 済 |
| `regression/glmNbAnova.js` | sig-01 | なし |
| `regression/glmnet.js` | sig-01 | 済 |
| `regression/glmnetCoef.js` | sig-01, sig-02 | 一部 |
| `regression/glmnetPredict.js` | sig-01, sig-03 | 一部 |
| `regression/line.js` | sig-01 | 済 |
| `regression/loglin.js` | sig-01 | 済 |
| `regression/loglm.js` | sig-01 | なし |
| `regression/loglmAnova.js` | sig-01 | なし |
| `regression/loglmResiduals.js` | sig-01 | なし |
| `regression/modelTables.js` | sig-01 | 済 |
| `regression/multinom.js` | sig-01 | 済 |
| `regression/multinomAnova.js` | sig-01 | なし |
| `regression/multinomConfint.js` | sig-01 | 済 |
| `regression/multinomPredict.js` | sig-01 | 済 |
| `regression/multinomSummary.js` | sig-01 | 済 |
| `regression/multinomVcov.js` | sig-01 | 済 |
| `regression/nls.js` | sig-01 | なし |
| `regression/nlsAnova.js` | sig-01 | なし |
| `regression/nlsConfint.js` | sig-01 | なし |
| `regression/nlsPredict.js` | sig-01 | なし |
| `regression/nlsSummary.js` | sig-01 | なし |
| `regression/nlsVcov.js` | sig-01 | なし |
| `regression/polr.js` | sig-01 | 済 |
| `regression/polrAnova.js` | sig-01 | なし |
| `regression/polrConfint.js` | sig-01 | 済 |
| `regression/polrPredict.js` | sig-01 | 済 |
| `regression/polrSummary.js` | sig-01 | 済 |
| `regression/polrVcov.js` | sig-01 | 済 |
| `regression/proj.js` | sig-01 | 済 |
| `regression/psiBisquare.js` | sig-01 | 済 |
| `regression/psiHampel.js` | sig-01 | 済 |
| `regression/psiHuber.js` | sig-01 | 済 |
| `regression/qvcalc.js` | sig-01 | なし |
| `regression/replications.js` | sig-01 | 済 |
| `regression/rlm.js` | sig-01 | 済 |
| `regression/rlmSummary.js` | sig-01 | 済 |
| `regression/rlmVcov.js` | sig-01 | 済 |
| `regression/rq.js` | sig-01 | 済 |
| `regression/rqAnova.js` | sig-01, sig-02, sig-03, sig-05 | 一部 |
| `regression/rqPredict.js` | sig-01 | 済 |
| `regression/rqPredictInterval.js` | sig-01 | なし |
| `regression/rqSummary.js` | sig-01 | 済 |
| `regression/seContrast.js` | sig-01 | なし |
| `regression/SSasymp.js` | sig-01 | 済 |
| `regression/SSasympOff.js` | sig-01 | 済 |
| `regression/SSasympOrig.js` | sig-01 | 済 |
| `regression/SSbiexp.js` | sig-01 | 済 |
| `regression/SSfol.js` | sig-01 | 済 |
| `regression/SSfpl.js` | sig-01 | 済 |
| `regression/SSgompertz.js` | sig-01 | 済 |
| `regression/SSlogis.js` | sig-01 | 済 |
| `regression/SSmicmen.js` | sig-01 | 済 |
| `regression/SSweibull.js` | sig-01 | 済 |
| `regression/thetaMd.js` | sig-01, sig-02 | 一部 |
| `regression/thetaMl.js` | sig-01, sig-02 | 一部 |
| `regression/thetaMm.js` | sig-01, sig-02 | 一部 |
| `regression/tobit.js` | sig-01 | 済 |
| `regression/tobitSummary.js` | sig-01 | 済 |
| `regression/worstErrors.js` | sig-01 | なし |

## mixed (20)

| ファイル | 形 | 状態 |
|---|---|---|
| `mixed/clmm.js` | sig-01 | 済 |
| `mixed/clmmAnova.js` | sig-01 | 済 |
| `mixed/clmmPredict.js` | sig-01 | 済 |
| `mixed/clmmSummary.js` | sig-01 | 済 |
| `mixed/clmmVcov.js` | sig-01 | 済 |
| `mixed/confintGlmer.js` | sig-01 | 済 |
| `mixed/confintLmer.js` | sig-01 | 済 |
| `mixed/coxme.js` | sig-01 | 済 |
| `mixed/coxmeAnova.js` | sig-01 | 済 |
| `mixed/coxmePredict.js` | sig-01 | 済 |
| `mixed/glmer.js` | sig-01 | 済 |
| `mixed/glmerAnova.js` | sig-01, sig-02 | 一部 |
| `mixed/glmerPredict.js` | sig-01 | 済 |
| `mixed/glmerSummary.js` | sig-01 | 済 |
| `mixed/lmer.js` | sig-01 | 済 |
| `mixed/lmerAnova.js` | sig-01, sig-02 | 一部 |
| `mixed/lmerPredict.js` | sig-01 | 済 |
| `mixed/lmerSummary.js` | sig-01 | 済 |
| `mixed/simulateGlmer.js` | sig-01 | 済 |
| `mixed/simulateLmer.js` | sig-01 | 済 |

## multivariate (20)

| ファイル | 形 | 状態 |
|---|---|---|
| `multivariate/asDist.js` | sig-01 | 済 |
| `multivariate/ca.js` | sig-01 | 済 |
| `multivariate/caCoord.js` | sig-01 | 済 |
| `multivariate/caSummary.js` | sig-01 | 済 |
| `multivariate/ckmeans.js` | sig-01 | 済 |
| `multivariate/classIntervals.js` | sig-01 | 済 |
| `multivariate/cmdscale.js` | sig-01, sig-01/dist | 済 |
| `multivariate/cutree.js` | sig-01 | 済 |
| `multivariate/dist.js` | sig-01 | 済 |
| `multivariate/hclust.js` | sig-01 | 済 |
| `multivariate/isoMDS.js` | sig-01, sig-01/dist | なし |
| `multivariate/kmeans.js` | sig-01 | 済 |
| `multivariate/lda.js` | sig-03 | 済 |
| `multivariate/ldaPredict.js` | sig-01 | 済 |
| `multivariate/manova.js` | sig-01 | 済 |
| `multivariate/manovaSummary.js` | sig-01 | 済 |
| `multivariate/naiveBayes.js` | sig-01 | 済 |
| `multivariate/naiveBayesPredict.js` | sig-02 | 済 |
| `multivariate/sammon.js` | sig-01, sig-01/dist | なし |
| `multivariate/silhouette.js` | sig-01 | 済 |

## timeseries (74)

| ファイル | 形 | 状態 |
|---|---|---|
| `timeseries/acf.js` | sig-01 | 済 |
| `timeseries/acf2Ar.js` | sig-01 | 済 |
| `timeseries/adfTest.js` | sig-01 | 済 |
| `timeseries/ar.js` | sig-01 | 済 |
| `timeseries/arima.js` | sig-01 | 済 |
| `timeseries/arima0.js` | sig-01 | 済 |
| `timeseries/arimaorder.js` | sig-01 | 済 |
| `timeseries/autoArima.js` | sig-01 | 済 |
| `timeseries/boxCox.js` | sig-01 | 済 |
| `timeseries/boxCoxLambda.js` | sig-01 | 済 |
| `timeseries/boxTest.js` | sig-01 | 済 |
| `timeseries/ccf.js` | sig-01 | 済 |
| `timeseries/checkresiduals.js` | sig-01 | 済 |
| `timeseries/convolve.js` | sig-01 | 済 |
| `timeseries/cpgram.js` | sig-01 | 済 |
| `timeseries/croston.js` | sig-01 | 済 |
| `timeseries/cvLm.js` | sig-01 | 済 |
| `timeseries/decompose.js` | sig-01 | 済 |
| `timeseries/diffinv.js` | sig-01 | 済 |
| `timeseries/dmTest.js` | sig-01 | 済 |
| `timeseries/ets.js` | sig-01 | 済 |
| `timeseries/fft.js` | sig-01 | 済 |
| `timeseries/findfrequency.js` | sig-01 | 済 |
| `timeseries/forecast.js` | sig-01 | 済 |
| `timeseries/forecastArima.js` | sig-01 | 済 |
| `timeseries/forecastEts.js` | sig-01 | 済 |
| `timeseries/forecastFromArima.js` | sig-01 | 済 |
| `timeseries/forecastStlm.js` | sig-01 | 済 |
| `timeseries/holt.js` | sig-01 | 済 |
| `timeseries/holtWinters.js` | sig-01 | 済 |
| `timeseries/hw.js` | sig-01 | 済 |
| `timeseries/invBoxCox.js` | sig-01 | 済 |
| `timeseries/jarqueBeraTest.js` | sig-01 | 済 |
| `timeseries/kpssStatistic.js` | sig-01 | 済 |
| `timeseries/kpssTest.js` | sig-01 | 済 |
| `timeseries/ma.js` | sig-01 | 済 |
| `timeseries/meanf.js` | sig-01 | 済 |
| `timeseries/mstl.js` | sig-01 | 済 |
| `timeseries/naInterp.js` | sig-01 | 済 |
| `timeseries/naive.js` | sig-01 | 済 |
| `timeseries/ndiffs.js` | sig-01 | 済 |
| `timeseries/nsdiffs.js` | sig-01 | 済 |
| `timeseries/ocsbTest.js` | sig-01 | 済 |
| `timeseries/pacf.js` | sig-01 | 済 |
| `timeseries/poTest.js` | sig-01 | 済 |
| `timeseries/ppTest.js` | sig-01 | 済 |
| `timeseries/predictAr.js` | sig-01 | 済 |
| `timeseries/predictArima.js` | sig-01 | 済 |
| `timeseries/predictHoltWinters.js` | sig-01 | 済 |
| `timeseries/remainder.js` | sig-01 | なし |
| `timeseries/runsTest.js` | sig-01 | 済 |
| `timeseries/rwf.js` | sig-01 | 済 |
| `timeseries/seasadj.js` | sig-01 | なし |
| `timeseries/seasonalComponent.js` | sig-01 | なし |
| `timeseries/ses.js` | sig-01 | 済 |
| `timeseries/snaive.js` | sig-01 | 済 |
| `timeseries/specAr.js` | sig-01 | 済 |
| `timeseries/specPgram.js` | sig-01 | 済 |
| `timeseries/specTaper.js` | sig-01 | 済 |
| `timeseries/spectrum.js` | sig-01 | 済 |
| `timeseries/stl.js` | sig-01 | 済 |
| `timeseries/stlf.js` | sig-01 | 済 |
| `timeseries/stlm.js` | sig-01 | 済 |
| `timeseries/structTS.js` | sig-01 | 済 |
| `timeseries/terasvirtaTest.js` | sig-01 | 済 |
| `timeseries/thetaf.js` | sig-01 | 済 |
| `timeseries/trendcycle.js` | sig-01 | なし |
| `timeseries/tsclean.js` | sig-01 | 済 |
| `timeseries/tsdiag.js` | sig-01 | 済 |
| `timeseries/tsFilter.js` | sig-01 | 済 |
| `timeseries/tslm.js` | sig-01 | 済 |
| `timeseries/tsoutliers.js` | sig-01 | 済 |
| `timeseries/tsSmooth.js` | sig-01 | 済 |
| `timeseries/whiteTest.js` | sig-01 | 済 |

## smoothing (25)

| ファイル | 形 | 状態 |
|---|---|---|
| `smoothing/anovaLoess.js` | sig-01 | なし |
| `smoothing/backSpline.js` | sig-01 | 済 |
| `smoothing/bs.js` | sig-01 | 済 |
| `smoothing/interpSpline.js` | sig-01 | 済 |
| `smoothing/isoreg.js` | sig-01 | 済 |
| `smoothing/ksmooth.js` | sig-01 | 済 |
| `smoothing/loess.js` | sig-01 | 済 |
| `smoothing/loessSmooth.js` | sig-01 | 済 |
| `smoothing/ns.js` | sig-01 | 済 |
| `smoothing/periodicSpline.js` | sig-01 | 済 |
| `smoothing/polySpline.js` | sig-01 | 済 |
| `smoothing/ppr.js` | sig-02 | 済 |
| `smoothing/pprPredict.js` | sig-01 | 済 |
| `smoothing/predictBasis.js` | sig-01 | 済 |
| `smoothing/predictLoess.js` | sig-01 | 済 |
| `smoothing/predictSmoothSpline.js` | sig-01 | 済 |
| `smoothing/predictSpline.js` | sig-01 | 済 |
| `smoothing/runmed.js` | sig-01 | 済 |
| `smoothing/smoothEnds.js` | sig-01 | 済 |
| `smoothing/smoothSpline.js` | sig-01 | 済 |
| `smoothing/splineDesign.js` | sig-01 | 済 |
| `smoothing/splineKnots.js` | sig-01 | 済 |
| `smoothing/splineOrder.js` | sig-01 | 済 |
| `smoothing/supsmu.js` | sig-01 | 済 |
| `smoothing/tukeySmooth.js` | sig-01 | 済 |

## causal (13)

| ファイル | 形 | 状態 |
|---|---|---|
| `causal/balTab.js` | sig-01 | 済 |
| `causal/johnsonNeyman.js` | sig-01 | なし |
| `causal/match.js` | sig-01 | なし |
| `causal/matchWeights.js` | sig-01 | なし |
| `causal/mediate.js` | sig-01 | 済 |
| `causal/mediationMonteCarlo.js` | sig-01 | 済 |
| `causal/moderatedMediation.js` | sig-01 | 済 |
| `causal/simSlopes.js` | sig-01 | なし |
| `causal/sobelTest.js` | sig-01 | 済 |
| `causal/tableOneSmd.js` | sig-01 | なし |
| `causal/trimWeights.js` | sig-01 | 済 |
| `causal/weightit.js` | sig-01 | 済 |
| `causal/weightSummary.js` | sig-01 | 済 |

## emmeans (12)

| ファイル | 形 | 状態 |
|---|---|---|
| `emmeans/contrast.js` | sig-01 | 済 |
| `emmeans/emmConfint.js` | sig-01 | 済 |
| `emmeans/emmeans.js` | sig-03 | 手本 |
| `emmeans/emmprep.js` | sig-01 | なし |
| `emmeans/emmSummary.js` | sig-01 | 済 |
| `emmeans/emmTest.js` | sig-01 | 済 |
| `emmeans/emtrends.js` | sig-01, sig-02, sig-03 | 済 |
| `emmeans/jointTests.js` | sig-01 | 済 |
| `emmeans/kenwardRoger.js` | sig-01 | 済 |
| `emmeans/pairs.js` | sig-01 | 済 |
| `emmeans/refGrid.js` | sig-01 | 済 |
| `emmeans/regrid.js` | sig-01 | 済 |

## distributions (124)

| ファイル | 形 | 状態 |
|---|---|---|
| `distributions/darcsine.js` | sig-01 | 済 |
| `distributions/dbeta.js` | sig-01 | 済 |
| `distributions/dbinom.js` | sig-01 | 済 |
| `distributions/dcauchy.js` | sig-01 | 済 |
| `distributions/dchisq.js` | sig-01 | 済 |
| `distributions/dexp.js` | sig-01 | 済 |
| `distributions/df.js` | sig-01 | 済 |
| `distributions/dgamma.js` | sig-01 | 済 |
| `distributions/dgeom.js` | sig-01 | 済 |
| `distributions/dhyper.js` | sig-01 | 済 |
| `distributions/dinvgamma.js` | sig-01 | 済 |
| `distributions/distSummary.js` | sig-01 | 済 |
| `distributions/dkumar.js` | sig-01 | 済 |
| `distributions/dlaplace.js` | sig-01 | 済 |
| `distributions/dlnorm.js` | sig-01 | 済 |
| `distributions/dlogis.js` | sig-01 | 済 |
| `distributions/dmultinom.js` | sig-01 | 済 |
| `distributions/dnbinom.js` | sig-01 | 済 |
| `distributions/dnorm.js` | sig-01 | 済 |
| `distributions/dpareto.js` | sig-01 | 済 |
| `distributions/dpois.js` | sig-01 | 済 |
| `distributions/dsignrank.js` | sig-01 | 済 |
| `distributions/dt.js` | sig-01 | 済 |
| `distributions/dtriang.js` | sig-01 | 済 |
| `distributions/dunif.js` | sig-01 | 済 |
| `distributions/dweibull.js` | sig-01 | 済 |
| `distributions/dwilcox.js` | sig-01 | 済 |
| `distributions/getRandomSeed.js` | sig-01 | 済 |
| `distributions/nextRNGStream.js` | sig-01 | 済 |
| `distributions/nextRNGSubStream.js` | sig-01 | 済 |
| `distributions/parcsine.js` | sig-01 | 済 |
| `distributions/pbeta.js` | sig-01 | 済 |
| `distributions/pbinom.js` | sig-01 | 済 |
| `distributions/pbirthday.js` | sig-01 | 済 |
| `distributions/pbvnorm.js` | sig-01 | 済 |
| `distributions/pcauchy.js` | sig-01 | 済 |
| `distributions/pchisq.js` | sig-01 | 済 |
| `distributions/pexp.js` | sig-01 | 済 |
| `distributions/pf.js` | sig-01 | 済 |
| `distributions/pgamma.js` | sig-01 | 済 |
| `distributions/pgeom.js` | sig-01 | 済 |
| `distributions/phyper.js` | sig-01 | 済 |
| `distributions/pinvgamma.js` | sig-01 | 済 |
| `distributions/pkumar.js` | sig-01 | 済 |
| `distributions/plaplace.js` | sig-01 | 済 |
| `distributions/plnorm.js` | sig-01 | 済 |
| `distributions/plogis.js` | sig-01 | 済 |
| `distributions/pmvnorm.js` | sig-01 | 済 |
| `distributions/pmvt.js` | sig-01 | 済 |
| `distributions/pnbinom.js` | sig-01 | 済 |
| `distributions/pnorm.js` | sig-01 | 済 |
| `distributions/ppareto.js` | sig-01 | 済 |
| `distributions/ppois.js` | sig-01 | 済 |
| `distributions/psignrank.js` | sig-01 | 済 |
| `distributions/psmirnov.js` | sig-01 | 済 |
| `distributions/pt.js` | sig-01 | 済 |
| `distributions/ptriang.js` | sig-01 | 済 |
| `distributions/ptukey.js` | sig-01 | 済 |
| `distributions/punif.js` | sig-01 | 済 |
| `distributions/pweibull.js` | sig-01 | 済 |
| `distributions/pwilcox.js` | sig-01 | 済 |
| `distributions/qarcsine.js` | sig-01 | 済 |
| `distributions/qbeta.js` | sig-01 | 済 |
| `distributions/qbinom.js` | sig-01 | 済 |
| `distributions/qbirthday.js` | sig-01 | 済 |
| `distributions/qcauchy.js` | sig-01 | 済 |
| `distributions/qchisq.js` | sig-01 | 済 |
| `distributions/qexp.js` | sig-01 | 済 |
| `distributions/qf.js` | sig-01 | 済 |
| `distributions/qgamma.js` | sig-01 | 済 |
| `distributions/qgeom.js` | sig-01 | 済 |
| `distributions/qhyper.js` | sig-01 | 済 |
| `distributions/qinvgamma.js` | sig-01 | 済 |
| `distributions/qkumar.js` | sig-01 | 済 |
| `distributions/qlaplace.js` | sig-01 | 済 |
| `distributions/qlnorm.js` | sig-01 | 済 |
| `distributions/qlogis.js` | sig-01 | 済 |
| `distributions/qmvnorm.js` | sig-01 | 済 |
| `distributions/qmvt.js` | sig-01 | 済 |
| `distributions/qnbinom.js` | sig-01 | 済 |
| `distributions/qnorm.js` | sig-01 | 済 |
| `distributions/qpareto.js` | sig-01 | 済 |
| `distributions/qpois.js` | sig-01 | 済 |
| `distributions/qsignrank.js` | sig-01 | 済 |
| `distributions/qsmirnov.js` | sig-01 | 済 |
| `distributions/qt.js` | sig-01 | 済 |
| `distributions/qtriang.js` | sig-01 | 済 |
| `distributions/qtukey.js` | sig-01 | 済 |
| `distributions/qunif.js` | sig-01 | 済 |
| `distributions/qweibull.js` | sig-01 | 済 |
| `distributions/qwilcox.js` | sig-01 | 済 |
| `distributions/r2dtable.js` | sig-01 | 済 |
| `distributions/rarcsine.js` | sig-01 | 済 |
| `distributions/rbeta.js` | sig-01 | 済 |
| `distributions/rbinom.js` | sig-01 | 済 |
| `distributions/rcauchy.js` | sig-01 | 済 |
| `distributions/rchisq.js` | sig-01 | 済 |
| `distributions/rexp.js` | sig-01 | 済 |
| `distributions/rf.js` | sig-01 | 済 |
| `distributions/rgamma.js` | sig-01 | 済 |
| `distributions/rgeom.js` | sig-01 | 済 |
| `distributions/rhyper.js` | sig-01 | 済 |
| `distributions/rinvgamma.js` | sig-01 | 済 |
| `distributions/rkumar.js` | sig-01 | 済 |
| `distributions/rlaplace.js` | sig-01 | 済 |
| `distributions/rlnorm.js` | sig-01 | 済 |
| `distributions/rlogis.js` | sig-01 | 済 |
| `distributions/rmultinom.js` | sig-01 | 済 |
| `distributions/rnbinom.js` | sig-01 | 済 |
| `distributions/RNGkind.js` | sig-01 | 済 |
| `distributions/rnorm.js` | sig-01 | 済 |
| `distributions/rpareto.js` | sig-01 | 済 |
| `distributions/rpois.js` | sig-01 | 済 |
| `distributions/rsignrank.js` | sig-01 | 済 |
| `distributions/rsmirnov.js` | sig-01 | 済 |
| `distributions/rt.js` | sig-01 | 済 |
| `distributions/rtriang.js` | sig-01 | 済 |
| `distributions/runif.js` | sig-01 | 済 |
| `distributions/rweibull.js` | sig-01 | 済 |
| `distributions/rwilcox.js` | sig-01 | 済 |
| `distributions/sample.js` | sig-01 | 済 |
| `distributions/sampleInt.js` | sig-01 | 済 |
| `distributions/setRandomSeed.js` | sig-01 | 済 |
| `distributions/setSeed.js` | sig-01 | 済 |
