# レビューの指摘への対応の指示 (Claude の判断、2026-12-17)

`REVIEW.md` の指摘 66 件と、対象外の見直しへの対応です。ChatGPT はこの表に従ってバインディングを直してください。判断は Claude が決めたもので、`REVIEW.md` の「直し方の案」と違うところがあります (違うところは理由を書いた)。

## 1. 仕組みと決まりの追加 (Claude が済ませた)

`CHATGPT_BRIEF.md` に書き足した。要点:

- **同じ overload を 2 通りに見せる**: `overloads` に同じ `id` を 2 回書き、2 つ目以降に `key` (英小文字の短い名前) を付ける。例: 度数のベクトルの形と度数表の形
  ```js
  { id: 'sig-01', label: {...}, columns: { x: 'values' } },
  { id: 'sig-01', key: 'table', label: { en: 'Table of counts', ja: '度数表' }, columns: { x: 'matrix' } },
  ```
- **自由に書く式**: `formula: { path: 'formula' }` (`template` なし)。利用者が式を書く (nls、getInitial など、列の枠から作れない式)
- **尺度の上書き**: メタデータの `acceptedScales` が誤っている列の欄に `scales: { x: ['continuous'] }`
- **列の欄に今のデータを渡す**: `columns: { newdata: 'data' }` (data-frame-picker ではないが、データフレームも受ける欄)
- **任意の欄の表示の決まりを変えた**: `union-input` や `composite-input` が、関数・入れ子の object のほかに、文字列・数・数の配列も受けるなら**表示する** (利用者は名前や数を打てる)。隠すのは、関数・入れ子の object・Studio に部品のない行列**しか**受けない欄だけ。必須の `composite-input` は今までどおりその形を見せない
  - そのため、レビューの #23・#39・#46・#51・#54・#65 (p 値の調整法などを隠す案) は採らない。逆に、`kwAllPairsConoverTest`・`kwManyOneConoverTest` など調整法の欄を隠しているバインディングは、隠すのをやめる
- **人が打つ数の配列は列にしない**: 評価する時点・評価点・ノット・既知の標準偏差など、観測ごとの値でない配列は `columns` に書かない

## 2. 指摘ごとの対応

| # | ファイル | 対応 |
|---:|---|---|
| 1 | descriptive/split.js | sig-02・sig-03 を外す (メタデータの widget の誤り。rstats-ui に報告する) |
| 2 | descriptive/qcc.js | 2 つ目の見せ方を足す: `key: 'subgroups'`、`columns: { data: 'matrix' }` (行がサブグループ、列がその中の測定) |
| 3 | descriptive/subset.js | `columns['options.select'] = 'names'` |
| 4 | tests/glm.js | `hidden` から `options.levels` と `options.start` を外す |
| 5 | tests/survSplit.js | `hidden` の `options.ops` を消す |
| 6 | regression/getInitial.js | 式を自由に書く形 (`formula: { path: 'formula' }`) |
| 7 | regression/nls.js | 式を自由に書く形。`hidden` から `options.start` を外す |
| 8 | regression/loglm.js | `columns.data` を消す (今のデータフレームが入る) |
| 9 | boschlooTest, diagnosticTests, goodmanKruskalGamma, lblTest, oddsRatio, stuartMaxwellTest | 対象外をやめて書く: `columns: { table: 'matrix' }` |
| 10 | multivariate/manova.js, manovaSummary.js | 対象外をやめて書く。manova: `template: 'cbind({response1}, {response2}) ~ {predictors}'` (response の枠は role なし、predictors は role `predictor`、`multiple: true`)、`fits: true`。manovaSummary: `models: { fit: ['manova'] }` |
| 11 | regression/seContrast.js | 対象外をやめて書く: `models: { fit: ['lm', 'aov'] }`、`columns: { contrast: 'matrix' }` |
| 12, 13 | regression/glmnet.js, glmnetPredict.js | 必須の `composite-input` がある形はそのまま見せない。任意の `options` (composite) は隠すのをやめる |
| 14 | multivariate/cmdscale.js, isoMDS.js, sammon.js | 2 つ目の見せ方を足す: `key: 'dist'`、`models: { input: ['dist', 'asDist'] }`。`dist`・`asDist` に `fits: true` |
| 15 | multivariate/lda.js | `hidden` から `options` を外す (任意の composite) |
| 16 | tests/aovSummary.js | `models.fit` を `['aov']` だけに |
| 17 | tests/baujat.js | `models.m` を `MetaResult` を返す関数だけにする (`signature` の戻り値が `MetaResult` の関数: metagen、metabin、metacont、metainc、metaprop など。`rma` 系は外す)。それらに `fits: true` |
| 18 | tests/TukeyHSD.js | `scales: { x: ['continuous'] }` (メタデータの誤り。rstats-ui に報告する) |
| 19 | tests/crr.js | `options.cov2` の列を外して `hidden` に入れる (時間変換の関数 `tf` が要るため) |
| 20, 60 | tests/coxph.js | Claude が直す (層の枠を足した 2 つ目の見せ方、`options.init` を表示) |
| 21 | tests/coxphResiduals.js | `columns['options.collapse'] = 'values'` |
| 22 | tests/free1way.js | `hidden` から `options.mu`・`options.MPL_Jeffreys` を外す |
| 23, 39, 46, 51, 54, 65 | (p 値の調整法など) | 隠さない (1 節)。`kwAllPairsConoverTest`・`kwManyOneConoverTest` ほか、文字列も受ける欄を隠しているものは隠すのをやめる |
| 24 | mixed/clmm.js | `columns['options.weights'] = 'values'` |
| 25 | distributions/distSummary.js | `hidden` から `params` を外す |
| 26 | distributions/setWarningHandler.js | 対象外 (N2: 必須の `handler` が関数) |
| 27 | tests/timepoints.js, timeROC.js, survfitCoxph.js, seSpPPVNPV.js | 時点の欄を `columns` から外す (人が打つ) |
| 28 | tests/gTest.js | 2 つ目の見せ方: `key: 'table'`、`columns: { x: 'matrix' }` |
| 29 | causal/moderatedMediation.js | `columns['options.treat'] = 'name'`、`columns['options.mediator'] = 'name'` |
| 30, 31 | tests/ranktest.js | 2 つ目の見せ方: `key: 'fit'`、`models: { x: ['rma'] }`。`hidden` から `options.sei` を外して `columns['options.sei'] = 'values'` |
| 32 | tests/regtest.js | 2 つ目の見せ方: `key: 'fit'`、`models: { x: ['rma'] }` |
| 33 | tests/rma.js | 2 つ目の見せ方: `key: 'escalc'`、`models: { yi: ['escalc'] }` |
| 34 | tests/predict.js | 2 つ目の見せ方: `key: 'data'`、`columns: { newdata: 'data' }` |
| 35 | tests/moodTest.js | sig-01 を足す: `columns: { x: 'values', y: 'values' }` |
| 36 | tests/pageTest.js | sig-01 (`columns: { y: 'matrix' }`。メタデータの path を確かめる) と sig-02 (`values`) を足す |
| 37 | tests/polychor.js | sig-02 を足す: `columns: { table: 'matrix' }` |
| 38 | tests/poissonTest.js | `columns` を消す (件数・時間は人が打つ) |
| 40 | tests/omega.js | `hidden` から `options.covmat` を外す |
| 41 | smoothing/ksmooth.js | `options.xPoints` を `columns` から外す |
| 42 | smoothing/splineDesign.js | `knots` を `columns` から外す |
| 43 | emmeans/emmConfint.js, emmSummary.js, emmTest.js, regrid.js | `options.sigma` を `columns` から外す |
| 44 | emmeans/emmeans.js | Claude が直す (`models.object` に emmprep・refGrid・emmeans・emtrends を足す) |
| 45, 64, 66 | (当てはめ結果の連鎖) | 他の関数の `models` に名前が出る関数すべてに `fits: true` (emmprep、refGrid、emmeans、emtrends、contrast、pairs、regrid、Anova、aovSummary、cuminc、escalc、metareg、dist、asDist、MetaResult を返す関数)。predictRma の `models.object` に `metareg` を足す |
| 47 | tests/propTest.js | 2 つ目の見せ方: `key: 'table'`、`columns: { x: 'matrix' }` (`n` は使わない) |
| 48 | tests/quadeTest.js | sig-01 を足す: `columns: { y: 'matrix' }` |
| 49 | tests/roc.js | sig-01 を足す: `columns: { response: 'values', predictor: 'values' }` |
| 50 | tests/rocTest.js | sig-02 を足す (列の値の形) |
| 52 | tests/scheffePostHoc.js | `hidden` から `options.contrasts` を外す |
| 53 | tests/rmaMv.js | 2 つ目の見せ方: `key: 'variances'`、`columns: { V: 'values' }` |
| 55 | rma, rmaGlmm, rmaMv の `mods` | 今のまま (行列)。式の形は後で考える |
| 56 | tests/survfitCoxph.js | `columns['options.newdata']` を `'data'` に |
| 57, 58 | tests/tmerge.js, tmergeCounts.js | 対象外 (N2: 2 つ目のデータフレームや前の結果のデータフレームを選ぶ部品がない) |
| 59 | timeseries/whiteTest.js | 日本語の題名を「無視された非線形性の White 検定」に |
| 61 | friedmanTest, frdAllPairsConoverTest, frdAllPairsNemenyiTest, frdManyOneNemenyiTest | sig-01 を足す: `columns: { y: 'matrix' }` (path はメタデータで確かめる) |
| 62 | tests/mcnemarTest.js | 2 つ目の見せ方: `key: 'table'`、`columns: { x: 'matrix' }` (`y` は使わない) |
| 63 | tests/ssizeEpiInt.js | 対象外 (N2: 必須の `covariates` が入れ子の object) |

対象外の見直しの「条件付き候補」(princompSummary、mleConfint、mleProfile、mleSummary) は、元の当てはめの関数 (princomp、mle) が対象外なので対象外のまま。

## 3. 進め方と記録

- 上の表の順に直す。20 ファイルごとにコミットし、`CHATGPT_LOG.md` に「回 N — レビューの対応 (#a..#b)」として、直したファイルと、表と違うことをしたところ (理由つき) を書く
- 状態を変えた関数 (対象外 → 済、済 → 対象外) は `FUNCTIONS.md` も直す。全体の状況の表も直す
- `fits: true` を足す関数の一覧は、全バインディングの `models` に出てくる名前から作る (表の名前は例)
- 終わったら、直した数と、表どおりにできなかった項目を報告する。テストは実行しない (Claude が行う)
