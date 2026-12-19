# rstats-ui のメタデータの要約 (分析の関数だけ)

rstats-ui 0.2.0 の `metadata/<分野>.json` から、`uiRole: "analysis"` の関数と、バインディングに要る項目だけを抜き出したもの (Claude が作成。手で直さない)。
バインディングの `area` は分野の名前 (下の見出し) で、ファイルの番号 (`-1`、`-2`) は付けない。

各関数: `name`、`description`、`overloads[]` (`id`、`signature`、`columnRoles`、`controls[]`: `path`、`widget`、`required`、`label`、`help`、`semanticRole`、`acceptedScales`)

## tests

| ファイル | 関数 |
|---|---|
| `tests-1.json` | add1 〜 esW2 (67) |
| `tests-2.json` | etaSquared 〜 metainf (81) |
| `tests-3.json` | metamean 〜 rmaGlmm (72) |
| `tests-4.json` | rmaMh 〜 twoSampleProportionEquality (52) |
| `tests-5.json` | twoSampleProportionEquivalence 〜 zTest (16) |

## descriptive

| ファイル | 関数 |
|---|---|
| `descriptive-1.json` | addmargins 〜 xtabs (72) |

## regression

| ファイル | 関数 |
|---|---|
| `regression-1.json` | alias 〜 worstErrors (91) |

## mixed

| ファイル | 関数 |
|---|---|
| `mixed-1.json` | bootMerGlmer 〜 simulateLmer (23) |

## multivariate

| ファイル | 関数 |
|---|---|
| `multivariate-1.json` | asDist 〜 varimax (30) |

## timeseries

| ファイル | 関数 |
|---|---|
| `timeseries-1.json` | accuracy 〜 tsSmooth (100) |
| `timeseries-2.json` | whiteTest 〜 whiteTest (1) |

## smoothing

| ファイル | 関数 |
|---|---|
| `smoothing-1.json` | anovaLoess 〜 tukeySmooth (26) |

## causal

| ファイル | 関数 |
|---|---|
| `causal-1.json` | balTab 〜 weightSummary (13) |

## emmeans

| ファイル | 関数 |
|---|---|
| `emmeans-1.json` | contrast 〜 regrid (12) |

## distributions

| ファイル | 関数 |
|---|---|
| `distributions-1.json` | darcsine 〜 setWarningHandler (127) |
