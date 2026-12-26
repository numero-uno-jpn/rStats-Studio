# rstats-ui への要望: 入力画面の点検で分かったこと (2026-12-24)

rStats Studio で自動生成の全画面を点検したときの記録 (`docs/FORM_REVIEW.md`)。点検は rstats-ui 0.3.0 と rStats.js 1.47.0 で行い、送る前に rstats-ui 0.5.0 (`abdd14ac`) の `metadata/` と `locales/ja/` で、今も当てはまるかを確かめた。`dist/` は 0.3.0 と同じ。関数が受け付ける語は、1.47.0 の関数に渡して確かめた (1.49.0 では未確認)。`claude-code-work` の Issue #19 で送った。

Studio の側では、画面が使えるように補っている。急ぎではない。直れば、補っている所を外せる。

## 1. まとまった「オプション」が 1 つの欄になっている形が残っている
- 分布の計算 51 関数 (`dexp`・`pgamma`・`qunif` など): 0.5.0 で足された `sig-02` は、`options.rate` のように 1 つずつの欄に分かれている。もとの `sig-01` は、`options` という 1 つの欄 (`composite-input`) のまま
- `pAdjust` (`sig-01`): `options` が 1 つの欄 (`union-input`) のまま
- 影響: 画面では JSON を打つしかない。`options.rate` のような、定義にないパスで値を渡すと、エラーなしで捨てられ、既定値で計算される
- 要望: `sig-01` も `sig-02` と同じように分ける。定義にないパスの値が渡されたら、捨てずにエラーにする

## 2. 決まった語を選ぶ設定に、選択肢が付いていない
### 型には語が書いてあるもの
`binomCI` の `options.method` は、型では `"wilson"`・`"wald"` などの union だが、定義は `union-input` で、`acceptedValues` も `choices` もない。Studio が型の定義から選択肢を作っている設定は 118 個あり、0.5.0 でもすべて同じ。

- 要望: 型の union にある語を `acceptedValues` か `choices` に入れる。数も書ける設定 (`cusum` の `stdDev` など) は、それが分かるようにする

### 型が `string` のもの
| 設定 | 受け付ける語 |
|---|---|
| `dist` の method | euclidean, maximum, manhattan, canberra, binary, minkowski |
| `hclust` の method | ward.D, ward.D2, single, complete, average, mcquitty, median, centroid |
| `density`・`smoothRoc` の kernel | gaussian, epanechnikov, rectangular, triangular, biweight, cosine, optcosine |
| `glmNb` の link | log, sqrt, identity |
| `geeglm` の family | gaussian, binomial, poisson, Gamma, inverse.gaussian, quasibinomial, quasipoisson |
| `geeglm` の link | identity, log, logit, probit, cloglog, cauchit, inverse, sqrt |
| `contrast` の method | eff, pairwise, revpairwise, trt.vs.ctrl, trt.vs.ctrlk, consec, poly, mean_chg, del.eff, identity (係数も書ける) |
| `emmeans`・`emtrends` の weights | equal, proportional, outer, cells, flat (数の並びも書ける) |
| `emmTest`・`emmSummary` の crossAdjust | none, sidak, bonferroni, holm, hochberg, hommel, BH, BY |
| `emmConfint` の crossAdjust | none, sidak, bonferroni |

- 要望: rStats.js の型を語の union にするか、定義に選択肢を書く

## 3. 数の並びを受け取る欄の種類
必須の引数で、型が数の並びなのに、数の並びの欄 (`numeric-vector-input`) になっていないものが 37 個ある。35 個は `array-input` (`dmultinom.x`・`pmvnorm.lower`・`gsdesignNormal.ifrac` など)、2 個は `union-input` (`cut.breaks`・`poissonTest.x`)。文字の並びと区別できない。

- 要望: 数の並びだと定義から分かるようにする

## 4. 番号で指す引数
`partialR` の `i`・`j` は、0 から数えた列の番号。定義では、ただの数の欄 (`number-input`) になっている。画面で 1 と打つと 2 番目の列になり、間違いに気づけない。

- 要望: 「ほかの引数の何番目の列か」という意味を定義に書く。Studio は列の名前で選ばせ、番号に直して渡している

## 5. 「1 つだけ空ける」計算
検出力とサンプルサイズの 22 関数は、n・検出力・効果量などのうち 1 つだけを空けて渡す。`powerTTest` では、`options` の説明の文に書いてあるだけで、欄はどれも任意。プログラムからは分からない。

- 要望: 「このうち 1 つだけを空ける」という組を定義に書く
- 対象: `epiSsequb` `epiSsequc` `epiSsninfb` `epiSsninfc` `epiSssupb` `epiSssupc` `powerAnovaTest` `powerPropTest` `powerRocTest` `powerTTest` `pwr2p2nTest` `pwr2pTest` `pwrAnovaTest` `pwrChisqTest` `pwrF2Test` `pwrNormTest` `pwrPTest` `pwrRTest` `pwrT2nTest` `pwrTTest` `wpCorrelation` `wpRmanova`

## 6. 日本語の文言
0.5.0 から、文言の元は rStats.js の `spec/rstats-cs/locales` にある。

| 場所 | 今の文言 | 困ること |
|---|---|---|
| `wilcoxTest` の y | 2 つ目の標本またはオプション | 1 つの欄が 2 つの意味を持ち、どちらを入れるのか分からない |
| `propTest` の x | 成功数または表 | 同上 |
| `clmAnova` の rest | 追加の当てはめまたはオプション | 同上 |
| `netrank` の fit | ネットワークメタanalysis結果 | 英語が混じっている |
| `pwrTTest` の options.n | 観測数 | 名前だけでは、1 群あたりか全体か分からない (説明には「群ごと、または対の数」とある)。`powerTTest` は「群ごとの観測数」 |
| `beta` (第 2 種の過誤の確率) | 「β (1 − 検出力)」「第 2 種の過誤の確率」「第二種の過誤の確率 (β)」 | 同じ意味の欄の名前が、関数によって違う (例: `coxEquality`、`coxNis`、`twoSampleSurvivalEquality`) |

## 7. 向きが逆になる欄の名前と、使わない引数 (2026-12-26)
- `twoSampleSurvivalNis`: `lam1` が「対照群」、`lam2` が「試験群」になっている。計算は λ2 − λ1 が限界より大きいことを示すもので、ハザードは小さいほどよいため、非劣性・優越性の試験では群 1 が試験群でなければならない。`coxNis` の `loghr` (log(λ2/λ1)) も同じ。Studio は欄の名前を言い直している
- `epiSssupb`・`epiSssupc` の `type`、`epiSsninfb`・`epiSsninfc` の `type` と `sidedTest`、`epiSsequb`・`epiSsequc` の `sidedTest` は、結果に影響しない。Studio は隠している

- 要望: 名前を直す。使わない引数は、その関数の定義に書かない

## 8. 説明を書くときに見つかった点 (2026-12-26)
全画面の (i) の説明を書くために、型の定義と計算のコードを読んで見つけたもの。読んで気づいた段階の一覧で、1 件ずつ実行して確かめてはいない。Studio では直していない。

- **値を変えても結果に効かないように見える欄**: `rmaMv` の Rscale・sparse、`emmConfint` の null・delta、`pairs.ref`、`emtrends.type`、`jointTests.type`、`trimWeights.treat`、`lmerPredict.type`、`pairwiseWilcoxTest.tolRoot`、`structTS` の reltol・abstol、`loess.statistics` の近似、`ar.varMethod`、`regtest.retFit`
- **名前か説明が違う**: `weightit.method`、`rqPredictInterval` の interval・type、`coxZph.collapseTerms` (逆)、`coxphResiduals` の partial (「偏相関」は「偏残差」)、`escalc.drop00` の既定、`pmvt`・`qmvt` の sigma、`rlm.psi`、`netmeta.sm` の英語名「Sm」、分位点の関数の `p` の名前にある logP、`lmRstandard.type` の sd.1
- **表示される既定と、実際の既定が違う**: `pmvnorm` 系の maxpts・abseps、`netleague.random`、`acf`・`ccf`・`ar` の demean、`arima0.includeMean`、`whiteTest.scale`、`emtrends.deltaVar`、`lowess.delta`、`jointTests.covReduce`、`vcovCL.type`
- **使えないか、エラーになる**: `glmPredict.newoffset`、`survregPredict` の newOffset・newStrata、`holtWinters` (false と打つしかない。周期 1 でエラー)、`arima.fixed`、`netleague.exponentiate`・`rmaMv.Rscale` (選択肢がない)、`RNGkind.normalKind`、`etaSquared.generalized`、`smoothRoc.kernel`、`ciCoords.ret`、`wilcoxTest.correct`、`pgrubbs.type`、`forecastFromArima.xreg`、`emmSummary.infer`、`rmaMh`・`rmaPeto` の drop00・to
- **選択肢に名前がない**: `blandAltman` 系の mode、`timeROCAuc*` の fp
- **計算の確認を勧める**: `smoothSpline.penalty` と `ppr.gcvpen` は、大きくすると逆にでこぼこになるように見える
- **画面の文が不自然**: ドイツ語「Unterer Schwanz」、韓国語「덧셈을 받는 표」
