# rstats-ui への要望: 入力画面の点検で分かったこと (2026-12-24)

rStats Studio で自動生成の全画面を点検したときの記録 (`docs/FORM_REVIEW.md`)。対象は rstats-ui 0.3.0 と rStats.js 1.47.0。まだ送っていない。

Studio の側では、画面が使えるように補っているものがある。rstats-ui が直ったら、補っている所は外せる。

## 1. まとまった「オプション」が 1 つの文字の欄になっている
分布の計算 (`dexp`・`pgamma`・`qunif` など) や `pAdjust` で、いくつもの設定が `options` という 1 つの欄 (composite) になる。中の設定に名前も説明もない。

- 影響: 画面では JSON を打つしかない。`options.rate` のような中のパスで値を渡すと、エラーなしで捨てられ、既定値で計算される
- 要望: ほかの関数と同じように、中の設定を 1 つずつの control にする。定義にないパスの値が渡されたら、捨てずにエラーにする
- Studio で補っている所: `src/generated/definition.js` と `typed-choices.js` の `TYPED_PARTS`

## 2. 決まった語しか受け付けない設定が、文字だけの型になっている
型が `string` なので、選択肢が分からない。関数に渡して確かめた語は次のとおり。

| 設定 | 受け付ける語 |
|---|---|
| `dist` の method | euclidean, maximum, manhattan, canberra, binary, minkowski |
| `hclust` の method | ward.D, ward.D2, single, complete, average, mcquitty, median, centroid |
| `density`・`smoothRoc` の kernel | gaussian, epanechnikov, rectangular, triangular, biweight, cosine, optcosine |
| `glmNb` の link | log, sqrt, identity |
| `geeglm` の family と link | gaussian, binomial, poisson, Gamma, inverse.gaussian, quasibinomial, quasipoisson / identity, log, logit, probit, cloglog, cauchit, inverse, sqrt |
| `contrast` の method | eff, pairwise, revpairwise, trt.vs.ctrl, trt.vs.ctrlk, consec, poly, mean_chg, del.eff, identity (係数も書ける) |
| `emmeans`・`emtrends` の weights | equal, proportional, outer, cells, flat (数の並びも書ける) |
| `emmTest`・`emmSummary`・`emmConfint` の crossAdjust | none, sidak, bonferroni ほか |

- 要望: rStats.js の型を語の union にするか、rstats-ui の定義に選択肢を書く
- 受け付ける語が 1 つしかない設定もある (`ldaPredict` の method は plug-in、`geeglm` の std.err は san.se)。欄にする必要がない

## 3. 数の並びと 1 つの数の区別
観測値の並びを受け取る欄の一部が、数の欄か文字の欄になっている。Studio は型の定義から見分けている (`TYPED_LISTS`)。

## 4. 番号で指す引数
`partialR` の `i`・`j` は、0 から数えた列の番号。画面で 1 と打つと 2 番目の列になり、間違いに気づけない。

- 要望: 「ほかの引数の何番目の列か」という意味を定義に書く。Studio は列の名前で選ばせ、番号に直して渡している

## 5. 「1 つだけ空ける」計算
検出力とサンプルサイズの関数は、n・検出力・効果量のうち 1 つだけを空けて渡す。定義ではどれも任意の欄で、この決まりが分からない。

- 要望: 「このうち 1 つだけを空ける」という組を定義に書く。Studio はバインディングの `solves` に手で書いている (22 関数)

## 6. 文言
| 今の文言 | 困ること |
|---|---|
| 「2 つ目の標本またはオプション」「成功数または表」「分割表または第1標本」 | 1 つの欄が 2 つの意味を持つ。どちらを入れるのか分からない |
| 「追加の当てはめまたはオプション」 (`clmAnova`) | 同上 |
| 「ネットワークメタanalysis結果」 | 英語が混じっている |
| 検出力の説明の β と第二種の過誤率 | 関数によって表記が違う |
| `TukeyHSD` と `tukeyTest` など | 画面の名前がほとんど同じで、違いが分からない |
| 1 群あたりの人数か全体の人数か | 「観測数」「標本サイズ」だけでは分からない関数がある。検出力の計算では答えが 2 倍違う |
