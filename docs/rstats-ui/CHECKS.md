# 機械の検査の結果 (2026-12-17、Claude)

ChatGPT の一括作業 (`055b913` まで、済 702・対象外 77) に、Claude が機械の検査を当てた結果。レビュー (`REVIEW_BRIEF.md`) の材料です。

## 1. 構文・形の検査

- 全バインディングの構文: 誤りなし (`node --check`)
- 分類: `timeseries` (74 件) は `time-series` の書き誤り → Claude が直した
- 分類: `smoothing` (25 件)、`causal` (13 件) は Studio の分類にない (決まりの表に平滑化・因果推論の行がなかったため)。どの分類にするかはユーザーが決める。レビューでは触れなくてよい
- パス: `survSplit` sig-01 の `options.ops` が、その overload の欄にない

## 2. 実際に呼ぶ検査

当てはめ結果を受ける関数を除く全バインディングの全 overload を、小さな合成データ (15 行: 数値の列 y・x1・x2、3 群 g3、2 群 g2、ブロック block、時間 time、0/1 の status) で、役割と引数の名前から列を選んで rStats.js に呼んだ。次の 62 件が失敗した。

多くはこの合成データが関数の前提に合わないためで、バインディングの誤りとは限らない (例: 0/1 の応答が要る、正方行列が要る、検出力の計算で人が数を打つ)。どれがバインディングの誤り (見せる形・列の扱いの誤り) かを判断するのがレビューの仕事の一つ。

```text
acf2Ar sig-01: 'acf' is not positive definite
asDist sig-01: matrix must be square
betareg sig-01: invalid dependent variable, all observations must be in [0, 1]
clogit sig-01: 'y' must be coded 0/1 (1 = case), 1/2 (2 = case) or true/false (true = case); found 11.3, 12.933333333333334, 14.066666666666666, 14.566666666666666, 15.7, 16.2, ... (15 distinct values)
cmdscale sig-01: distance matrix must be square
cochranQTest sig-01: the responses must be 0 or 1 (or NaN)
cvGlmnet sig-01: ["The levels list for y is invalid (count).","A value is required for options.foldid."]
frdAllPairsConoverTest sig-02: not an unreplicated complete block design
frdAllPairsNemenyiTest sig-02: not an unreplicated complete block design
frdManyOneNemenyiTest sig-02: not an unreplicated complete block design
free1way sig-01: ["The value does not match the TypeScript input shape Free1wayOptions at options.event[0]."]
getInitial sig-01: getInitial: the formula needs a self-starting model (SSlogis, SSmicmen, ...)
glm sig-01: response must be numeric
glmer sig-01: family gaussian with the identity link is a linear mixed model: use lmer (R's glmer calls lmer with a deprecation warning)
holtWinters sig-01: time series has no or less than 2 periods
isoMDS sig-01: dissimilarity matrix must be square
kappa2 sig-01: 'ratings' must be a matrix with two columns
lda sig-03: variable 1 appears to be constant within groups
loglm sig-01: 'g2' is not a dimension of the table
match sig-01: Treatment indicator ('Tr') must be a logical variable---i.e., TRUE (1) or FALSE (0)
mcnemarTest sig-01: 'x' and 'y' must have the same number of levels (minimum 2)
metabin sig-01: metabin: events must lie in 0..n and n > 0
metacor sig-01: metacor: cor must lie in [-1, 1]
netposet sig-01: All elements of ranking matrix must be between 0 and 1.
nls sig-01: no free parameters were found in the formula
pairwisePropTest sig-01: elements of 'x' must not be greater than those of 'n'
paretoChart sig-01: ["The value does not match the TypeScript input shape readonly string[] | undefined at names[0]."]
periodicSpline sig-01: the range of 'x' values exceeds one period
pivotWider sig-01: Column `name` doesn't exist.
poissonTest sig-01: incorrect length of 'x'
powerAnovaTest sig-01: exactly one of 'groups', 'n', 'between.var', 'within.var', 'power', and 'sig.level' must be NULL
powerPropTest sig-01: exactly one of 'n', 'p1', 'p2', 'power', and 'sig.level' must be NULL
powerTTest sig-01: exactly one of 'n', 'delta', 'sd', 'power', and 'sig.level' must be NULL
propTest sig-01: elements of 'x' must not be greater than those of 'n'
propTrendTest sig-01: elements of 'x' must be between 0 and 'n'
pwr2p2nTest sig-01: exactly one of h, n1, n2, power, and sig.level must be NULL
pwr2pTest sig-01: exactly one of h, n, power, and sig.level must be NULL
pwrAnovaTest sig-01: exactly one of k, n, f, power, and sig.level must be NULL
pwrF2Test sig-01: exactly one of u, v, f2, power, and sig.level must be NULL
pwrNormTest sig-01: exactly one of d, n, power, and sig.level must be NULL
pwrPTest sig-01: exactly one of h, n, power, and sig.level must be NULL
pwrRTest sig-01: exactly one of n, r, power, and sig.level must be NULL
pwrT2nTest sig-01: exactly one of n1, n2, d, power, and sig.level must be NULL
pwrTTest sig-01: exactly one of n, d, power, and sig.level must be NULL
qcc sig-01: a "xbar" chart needs one row per group
ranktest sig-01: Must specify 'vi' or 'sei' argument.
rmaMh sig-01: missing required arguments (ai, bi, ci and di, or ai, ci, n1i and n2i)
rmaMv sig-01: 'V' must be a vector or a k x k matrix.
rmaPeto sig-01: missing required arguments (ai, bi, ci and di, or ai, ci, n1i and n2i)
rmst2 sig-01: both arms 0 and 1 are required
runsTest sig-01: runsTest: x must take exactly two values
sammon sig-01: dissimilarity matrix must be square
splineDesign sig-01: the 'x' data must be in the range 14.566666666666666 to 18.433333333333334 unless you set 'outer.ok = TRUE'
split sig-02: ["The value does not match the TypeScript input shape Float64Array<ArrayBufferLike> at x (expected array, got object)."]
split sig-03: ["The value does not match the TypeScript input shape readonly T[] at x (expected array, got object)."]
subset sig-01: ["The value does not match the TypeScript input shape readonly (boolean | null)[] | ((row: DataRow) => boolean | null | undefined) at keep[0]."]
tmergeCounts sig-01: not a result of tmerge
tTOST sig-01: the equivalence bounds are required: 'eqb', or 'lowEqbound' and 'highEqbound'
weightit sig-01: 'tr' must be 0 or 1 (element 1)
wilcoxTOST sig-01: the equivalence bounds are required: 'eqb', or 'lowEqbound' and 'highEqbound'
wpCorrelation sig-01: wpCorrelation: exactly one of 'n', 'r', 'power' and 'alpha' must be left out (or null)
zTest sig-01: sigmaX and sigmaY are both required for two samples
```
