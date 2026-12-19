# ChatGPT の作業記録: 生成フォームのバインディング

書き方は `docs/rstats-ui/CHATGPT_BULK.md` の 4 節。追記だけ (先頭の「全体の状況」の表だけは毎回書き直す)。

## 全体の状況

| 済 | 対象外 | 保留 | 残り | 最後に書いた関数 | 次に始める関数 |
|---:|---:|---:|---:|---|---|
| 707 | 72 | 0 | 0 | tests/kwManyOneDunnTest | 完了 |

(済は ChatGPT が書いて Claude が確かめた 11 関数。手本の 4 関数は含めない)

## 回 1 — tests (kruskalTest)

- コミット: feat: add kruskalTest generated binding (`fc5c184`)
- 済 (1): kruskalTest
- Claude の確認: `index.js` の import 2 行が文字の `\\n` でつながっていた → 直した。題名の人名の対を en dash に

## 回 2 — tests (wilcoxTest ほか 10 関数)

- コミット: feat: add ten generated test bindings (`dc17729`)
- 済 (10): bartlettTest, corTest, dunnTest, flignerTest, friedmanTest, onewayTest, pairwiseTTest, shapiroTest, varTest, wilcoxTest
- Claude の確認 (`f489a21`): onewayTest の群の枠を 1 つに (oneway.test は群が 1 つ)。corTest の式を 2 枠 `~ {x} + {y}` に。wilcoxTest に列の値の形 (1 標本・対応あり) を足した。overload が 1 つのときの `label` は不要に

## 止まった理由 (回 2 の後)

- 条件: 3 (メタデータが読めない)
- 詳しく: 指定された `https://cdn.jsdelivr.net/npm/@numero-uno-jpn/rstats-ui@0.2.0/metadata/index.json` を取得できなかった。Web からの URL 取得も失敗し、利用可能な GitHub 取得手段では jsDelivr のホストを読めない。指定版の `index.json` と各分野の JSON を確認できないため、関数の順序・overload・controls を推測して実装することはしない。
- 再開の位置: tests/add1

## Claude の対応 (止まった後)

- メタデータの要約をリポジトリに入れた: `docs/rstats-ui/metadata/` (目次は `README.md`、分野ごとに 120〜160 KB のファイル)。決まり (`CHATGPT_BRIEF.md`・`CHATGPT_BULK.md`) の読み先をここに直した。外の URL は使わない
- 再開の位置は変わらず tests/add1


## 回 3 — tests (add1..boschlooTest)

- コミット: feat: generated bindings tests add1..boschlooTest
- 済 (16): adTest, Anova, ansariTest, aov, aovEz, aovSummary, auc, baujat, binomCI, binomDiffCI, binomDiffEquivalenceTest, binomRatioCI, blandAltman, blandAltmanRegression, blandAltmanRepeated, bootTTOST
- 対象外 (2):
  - binomTest — N2: 必須の `x` が `number-or-count-pair-input` で、Studio に対応する入力部品がない
  - boschlooTest — N1: 必須の `table` は 2×2 の度数表で、単一列の値として選べるデータではない
- 保留 (2):
  - add1 — Q1: 必須の `fit` が `union-input`。当てはめ結果を受ける欄だが `model-result-picker` ではなく、`models` による指定可否が決まりにない
  - anova — Q1: 必須の `fits` が追加の当てはめ結果の配列を受ける `array-input`。モデル候補の指定方法が決まりにない
- 迷った判断:
  - ansariTest — 式の形を先にし、2 標本の値を直接渡す形も残した。
  - aov — 列から使える式の形を採用し、標本配列を受ける sig-01 は出さなかった。
  - aovSummary — 3 overload とも model-result-picker なので、それぞれ選択肢として残した。
  - aovEz — ID・応答・要因・観測要因はデータ列の名前を受けるため、name / names にした。
  - auc、baujat — 受け取る結果を作る関数を models に指定した。
- 再開後の変更: メタデータの要約をリポジトリ内から読む方式に変更。指定版の分野別メタデータを参照して作成。
- 次: tests/brunnerMunzelTest


## 回 4 — tests (brunnerMunzelTest..coxZph)

- コミット: feat: generated bindings tests brunnerMunzelTest..coxZph
- 済 (15): brunnerMunzelTest, ciAuc, ciCoords, cohenES, cohensD, confint, confintRma, confintRmaMv, coords, covRoc, coxEquality, coxEquivalence, coxNis, coxphResiduals, coxZph
- 対象外 (3):
  - chisqTest — N2: どちらの overload も必須の `x` が `numeric-vector-or-matrix-input` で、対応する入力部品がない
  - clogit — N1: 必須の共変量 `x` が行列で、単一列の値から渡せる形ではない
  - cochranQTest — N1: 必須の `y` はブロック×処置の二次元配列で、単一列の値として選べない
- 保留 (2):
  - coefci — Q1: 必須の `fit` が `union-input` で `model-result-picker` ではない。`models` による指定可否が決まりにない
  - coeftest — Q1: 必須の `fit` が `union-input` で `model-result-picker` ではない。`models` による指定可否が決まりにない
- 迷った判断:
  - ciAuc、ciCoords、coords、covRoc — ROC の当てはめ結果を受けるため `models` に `roc` を指定。
  - confint、confintRma、confintRmaMv、coxphResiduals、coxZph — 各 `model-result-picker` の help に示された当てはめ関数を `models` に指定。
  - coxphResiduals — `options.collapse` はグループ列も受けられるため、任意欄だが列の値として指定可能な場合に備え `columns` には加えず、モデル入力以外は既定フォームに委ねた。
  - coxZph — 関数や項のグループ指定を含む任意の `options.transform` と `options.terms` は `hidden` にした。
- 次: tests/cronbachAlpha

## 止まった理由 (回 4 の後)

- 条件: 4 (この会話で書ける量の終わりに近づいた)
- 詳しく: tests 分野の先頭から 2 コミット分 (計 40 関数を確認し、31 関数に状態を付けた。前の回を含め今回の累計は 42 済・5 対象外・4 保留) を処理したところで、この会話で安全に続けられる作業量の区切りとした。テストは実行していない。
- 再開の位置: tests/cronbachAlpha


## 回 5 — tests (cronbachAlpha..drop1)

- コミット: feat: generated bindings tests cronbachAlpha..drop1
- 済 (4): cuminc, cvmTest, decompDesign, discomb
- 対象外 (3):
  - cronbachAlpha — N1: 必須の `x` は行列 (行が対象者、列が項目) で、データの単一列から渡せる形がない
  - crr — N1: 必須の `cov1` が共変量行列で、データの列をそのまま渡す形がない
  - diagnosticTests — N1: 必須の `table` は 2×2 の度数表で、データの単一列から渡せる形がない
- 保留 (1):
  - drop1 — Q1: 必須の `fit` が `union-input`。当てはめ結果を受ける欄だが `model-result-picker` ではなく、`models` による指定可否が決まりにない
- 迷った判断:
  - cuminc — `time`・`status` に加え、任意の `options.group`・`options.strata` もデータ列から選べるようにした。`options.levels` は Studio が自動で扱うため指定しない。
  - decompDesign — `fit` の help に従い、`netmeta` の当てはめ結果を指定した。
  - discomb — 5 つの観測単位の配列をそれぞれデータ列として渡す形にした。
- 次: tests/dscfAllPairsTest

## 止まった理由 (回 5 の後)

- 条件: 1 (Q1 が 5 件)
- 詳しく: 既存の add1、anova、coefci、coeftest の 4 件に drop1 が加わり、必須の当てはめ結果入力が `union-input` の場合に `models` で指定できるかという Q1 が 5 件になった。決まりの追加が必要なため、これ以上進めない。
- 再開の位置: tests/dscfAllPairsTest

## Claude の対応 (回 5 の後)

- Q1 への答え: `models` は widget を問わず、当てはめ結果を受ける欄に書ける (Studio は `models` を widget より先に見る)。add1・coefci・coeftest・drop1 はこれで書ける
- anova の `...fits` のような、複数の当てはめ結果を受ける欄のために `models: { fits: { kinds: ['lm'], multiple: true } }` を足した (Studio で複数のカードを選べる)
- 列を並べた行列の欄のために `columns` の `'matrix'` を足した。回 4・5 で N1 にした cronbachAlpha (項目の行列)、crr (`cov1` 共変量の行列) などは、これで書ける。前の回の対象外のうち行列が理由のものは、再開のときに見直して書き直す
- `cohensD.js` の `'Cohen's d'` が構文エラーだった (`'` を含む文字列)。直した。自己点検に足した
- 決まり (`CHATGPT_BRIEF.md`・`CHATGPT_BULK.md`) を直した。保留の 5 件 (add1、anova、coefci、coeftest、drop1) は書き直してよい
- 再開の位置は tests/dscfAllPairsTest。その前に、上の保留 5 件と、行列が理由の対象外を見直す


## 回 6 — tests (再判定: add1..drop1)

- コミット: feat: generated bindings tests add1..drop1
- 済 (9): add1, anova, clogit, cochranQTest, coefci, coeftest, cronbachAlpha, crr, drop1
- 対象外 (0)
- 保留 (0)
- Claude の対応 (回 5 の後) による再判定:
  - add1、drop1 — `fit` は `union-input` だが、`models` で `lm`・`glm` を指定。
  - anova — `fit` に `lm`・`aov`、複数の `fits` に `{ kinds: ['lm', 'aov'], multiple: true }` を指定。
  - coefci、coeftest — `fit` に `lm`・`glm` を指定。
  - clogit — 共変量 `x` を `matrix` に変更。
  - cochranQTest — ブロックを行、処置を列とする `y` を `matrix` に変更。
  - cronbachAlpha — 項目行列 `x` を `matrix` に変更。
  - crr — 必須の `cov1` と任意の `options.cov2` を `matrix` に変更。関数欄 `options.tf` は隠した。
- 次: tests/dscfAllPairsTest


## 回 7 — tests (dscfAllPairsTest..frdAllPairsConoverTest)

- コミット: feat: generated bindings tests dscfAllPairsTest..frdAllPairsConoverTest
- 済 (19): dscfAllPairsTest, dunnettTest, epiSsequb, epiSsequc, epiSsninfb, epiSsninfc, epiSssimpleestb, epiSssimpleestc, epiSssupb, epiSssupc, epsilonSquared, escalc, esH, esW1, esW2, etaSquared, extractAIC, factanal, frdAllPairsConoverTest
- 対象外 (1):
  - fisherTest — N2: 必須の `x` が `contingency-table-input`。Studio のデータ列から作る入力部品がない
- 保留 (0)
- 迷った判断:
  - epsilonSquared、etaSquared — `model` は ANOVA 表または対応する当てはめ結果・要約を受けるため、`anova`、`Anova`、`aov`、`aovSummary`、`lm` を候補にした。
  - escalc — 研究ごとの数値配列を受ける 19 欄をそれぞれ `values` にした。
  - esW1、esW2 — 確率ベクトル・分割表のセル確率は観測値の列ではないため、列マッピングを付けない。
  - factanal — 観測行・変数列のデータ行列 `x` を `matrix` にした。共分散行列を受ける任意の `options.covmat` は列から作る行列ではないため指定しない。
  - frdAllPairsConoverTest — ブロック×群の行列 overload ではなく、応答・群・ブロックを列から選ぶ `sig-02` を採用した。
- 次: tests/frdAllPairsNemenyiTest


## 回 8 — tests (frdAllPairsNemenyiTest..glmInfluenceMeasures)

- コミット: feat: generated bindings tests frdAllPairsNemenyiTest..glmInfluenceMeasures
- 済 (19): frdAllPairsNemenyiTest, frdManyOneNemenyiTest, free1way, free1wayConfint, free1waySummary, gamesHowellTest, genqInterval, glhtDunnett, glm, glmAnova, glmConfint, glmCooksDistance, glmCovratio, glmDfbeta, glmDfbetas, glmDffits, glmHatvalues, glmInfluence, glmInfluenceMeasures
- 対象外 (0)
- 保留 (0)
- 迷った判断:
  - frdAllPairsNemenyiTest、frdManyOneNemenyiTest — 行列を直接受ける sig-01 ではなく、応答・群・ブロックを列から選ぶ sig-02 を採用。後者の任意の options.levels は非表示。
  - free1way — 応答・群・ブロック・イベント・重みを列から選択。グループ順、帰無仮説のシフト、関数/オブジェクト指定の任意欄は非表示。
  - free1wayConfint、free1waySummary — free1way の当てはめ結果を models で指定。
  - gamesHowellTest、glhtDunnett — 応答と群を列から選び、任意の群順指定は非表示。
  - genqInterval — 研究効果量・分散・重みをそれぞれ列から選択。
  - glm — 式形式 sig-01 を採用し、行列/ベクトル形式 sig-02 は採用しない。重み・offset は列から選び、内部オブジェクトや初期係数の欄は非表示。
  - glmAnova — 複数の glm 当てはめ結果を models で選択 (multiple: true)。
  - glmConfint、glmCooksDistance、glmCovratio、glmDfbeta、glmDfbetas、glmDffits、glmHatvalues、glmInfluence、glmInfluenceMeasures — glm の当てはめ結果を models で指定。
- 次: tests/glmPredict


## 回 9 — tests (glmPredict..kendallW)

- コミット: feat: generated bindings tests glmPredict..kendallW
- 済 (18): glmPredict, glmResiduals, glmRstandard, glmRstudent, glmSummary, grubbsTest, gsdesignBinomial, gsdesignNormal, gsdesignSurvival, gTest, hedgesG, heterogeneityIntervals, icc, ICC, jonckheereTest, kappa2, kappamFleiss, kendallW
- 対象外 (1):
  - goodmanKruskalGamma — N1: 必須の table は行・列が分類の度数表。観測行×変数列のデータ行列とは意味が異なり、列選択から度数表を構成する形がない。
- 保留 (0)
- 迷った判断:
  - glmPredict — fit は glm の当てはめ結果。任意の options.newdata は行列またはデータフレームを直接受けるため非表示。
  - glmResiduals — type を直接受ける sig-01 を採用。
  - gsdesignBinomial、gsdesignNormal、gsdesignSurvival、heterogeneityIntervals — 入力は計画上の情報割合や数値パラメータであり、観測データ列としてマッピングしない。
  - gTest — x は度数ベクトルの形を列から渡せるよう values にした。分割表形式そのものは列から作らない。
  - icc、ICC、kappa2、kappamFleiss、kendallW — 評価者×対象の行列を matrix で選択。
  - jonckheereTest — 応答値と順序群を列から選択。
- 次: tests/ksTest


## 回 10 — tests (ksTest..lmRstudent)

- コミット: feat: generated bindings tests ksTest..lmRstudent
- 済 (18): ksTest, kwAllPairsConoverTest, kwAllPairsDunnTest, kwAllPairsNemenyiTest, kwManyOneConoverTest, kwManyOneDunnTest, leveneTest, lillieTest, lmCooksDistance, lmCovratio, lmDfbeta, lmDfbetas, lmDffits, lmHatvalues, lmInfluence, lmInfluenceMeasures, lmRstandard, lmRstudent
- 対象外 (1):
  - lblTest — N1: 必須の table は順序分類の度数表。観測行×変数列のデータ行列とは意味が異なり、列選択から度数表を構成する形がない。
- 保留 (0)
- 迷った判断:
  - ksTest — CDF/標本を受ける sig-01 ではなく、2 標本の式形式 sig-02 を採用。formula と data の列は Studio に渡し、群順の任意指定は非表示。
  - kwAllPairsConoverTest、kwManyOneConoverTest — 関数も受けられる pAdjustMethod は非表示。Dunn 系も群順の任意指定を非表示。
  - lm の診断関数 — lm の当てはめ結果を models で受ける。
- 次: tests/logTOST


## 回 11 — tests (logTOST..metainf)

- コミット: feat: generated bindings tests logTOST..metainf
- 済 (13): logTOST, manyOneUTest, mcnemarSampleSize, mcnemarTest, mcreg, metabias, metabin, metacont, metacor, metacum, metagen, metainc, metainf
- 対象外 (2):
  - mantelhaenTest — N1: 必須の strata は層ごとの二次元度数表を積み重ねた三次元配列で、列から構成する形がない。
  - mauchlyTest — N2: 必須の y が matrix-picker。列選択による matrix マッピングではこの必須 widget を置き換えられない。
- 保留 (0)
- 迷った判断:
  - logTOST — 2 標本を列から選択。
  - manyOneUTest — 応答と群を列から選び、群順および関数を受ける pAdjustMethod は非表示。
  - mcnemarTest — 分割表形式ではなく、対応する2標本の列形式を採用。
  - metabias — meta-analysis の当てはめ結果を models で受け、Harbord/Peters 用の各群イベント数も列から選択。
  - metabin、metacont、metacor、metagen、metainc — 研究ごとの入力値をそれぞれ列から選択し、MetaResult を返すため fits を付けた。
  - metacum、metainf — MetaResult を返す関数群を models で指定。
- 次: tests/metamean


## 回 12 — tests (metamean..numDEpi)

- コミット: feat: generated bindings tests metamean..numDEpi
- 済 (18): metamean, metaprop, metapropGlmm, metarate, metareg, modelMatrix, moodTest, multiclassRoc, naResid, netcomb, netconnection, netleague, netmeasures, netmeta, netposet, netrank, netsplit, numDEpi
- 対象外 (2):
  - metaSubgroup — N3: 必須の refit は関数 callback だが widget が model-result-picker であり、当てはめ結果の選択では代用できない。
  - oddsRatio — N1: 必須の table は 2×2 度数表で、観測行×変数列のデータ行列から作る形がない。
- 保留 (0)
- 迷った判断:
  - metareg — meta-analysis の当てはめ結果を models で選び、研究ごとのモデレーター行列を matrix で指定。
  - modelMatrix — 応答を持たない式形式 (~ predictors) とし、説明変数列を複数選択。
  - moodTest — 2 標本の式形式 sig-02 を採用。
  - multiclassRoc — クラス応答と単一予測スコアを列から選ぶ形を採用。
  - naResid — fit に lm、glm、coxph を指定し、元データの行に対応する値列を渡す。
  - netmeta — 研究ごとの効果量・標準誤差・治療対・研究 ID を列から選び、fits を付けた。
  - netposet — 治療×アウトカムの行列を matrix で指定。
  - numDEpi — 数値パラメータを受ける sig-01 を採用し、object-editor の pilot を受ける sig-02 は除外。
- 次: tests/omega


## 回 13 — tests (omega..powerEpi)

- コミット: feat: generated bindings tests omega..powerEpi
- 済 (16): omega, omegaSquared, pAdjust, pageTest, pairwisePropTest, pairwiseWilcoxTest, partialR, pearsonTest, pgrubbs, ph2simon, ph2single, poissonTest, polychor, polyserial, powerAnovaTest, powerCT, powerEpi
- 対象外 (1):
  - pairwise — N2: 必須の data が object-editor で、列から組み立てる入力部品がない。
- 保留 (0)
- 迷った判断:
  - omega — 観測行×変数列のデータ行列を matrix で指定し、任意の共分散行列は非表示。
  - omegaSquared — ANOVA 表および対応する当てはめ結果・要約を models で指定。
  - pageTest — 行列形式ではなく、処置・ブロックを含む式形式 sig-03 を採用。
  - partialR — 観測行×変数列の行列を matrix で指定。
  - polychor — 度数表形式ではなく、2つの順序変数を列から選ぶ sig-04 を採用。
  - polyserial — 数値変数と順序変数を列から選ぶ sig-02 を採用。
  - powerCT、powerEpi — 数値パラメータ形式 sig-01 を採用し、object-editor の pilot 形式は採用しない。
- 次: tests/powerEpiInt


## 回 14 — tests (powerEpiInt..pwrF2Test)

- コミット: feat: generated bindings tests powerEpiInt..pwrF2Test
- 済 (20): powerEpiInt, powerFree1wayTest, powerPaired2x2, powerPropTest, powerRocTest, powerStratify, powerTTest, predict, predictCrr, predictRma, predictRmaMv, profileRmaMv, propTest, propTrendTest, pWeightedChisq, pwr2p2nTest, pwr2pTest, pwrAnovaTest, pwrChisqTest, pwrF2Test
- 対象外 (0)
- 保留 (0)
- 迷った判断:
  - powerRocTest — 数値パラメータ形式と、1本/2本の観測 ROC 曲線を受ける形式を採用。binormal parameter object の sig-04 は採用しない。
  - predict — lm の当てはめ結果を選び、新しい説明変数行列を matrix で指定。
  - predictCrr — crr の当てはめ結果と新しい共変量行列を指定。
  - predictRma、predictRmaMv — rma/rmaMv の当てはめ結果と、モデレーター行列を指定。
  - profileRmaMv — rmaMv の当てはめ結果を指定。
  - propTest、propTrendTest — 成功数・試行数 (および傾向スコア) を列から選択。
  - power 系関数 — 入力は設計・検出力計算のパラメータであり、観測データ列としてマッピングしない。
- 次: tests/pwrNormTest


## 回 15 — tests (pwrNormTest..rmaGlmm)

- コミット: feat: generated bindings tests pwrNormTest..rmaGlmm
- 済 (12): pwrNormTest, pwrPTest, pwrRTest, pwrT2nTest, pwrTTest, qgrubbs, quadeTest, ranktest, regtest, rfree1way, rma, rmaGlmm
- 対象外 (0)
- 保留 (0)
- 迷った判断:
  - quadeTest — 行列形式ではなく、応答・処置・ブロックを含む式形式 sig-02 を採用。
  - ranktest、regtest — 研究効果量と分散/標準誤差を列から渡す形式を採用。
  - rma — 研究効果量・分散・任意重み・モデレーター行列を列から選択。
  - rmaGlmm — 選択した効果尺度に対応するイベント・非イベント・標本数・人時間の列を選択可能にした。
  - 検出力関数 — 数値設計パラメータの入力であり、データ列にはマッピングしない。
- 次: tests/rmaMh


## 回 16 — tests (rmaMh..ssizeStratify)

- コミット: feat: generated bindings tests rmaMh..ssizeStratify
- 済 (19): rmaMh, rmaMv, rmaPeto, rmst2, robustRma, roc, rocTest, scheffePostHoc, scheffeTest, selectionDesign, seSpPPVNPV, sfTest, shirleyWilliamsTest, smoothRoc, ssizeCT, ssizeEpi, ssizeEpiInt, ssizePaired2x2, ssizeStratify
- 対象外 (0)
- 保留 (0)
- 迷った判断:
  - rmaMh、rmaPeto — 研究ごとのイベント・非イベント・標本数または人時間を列から選択。
  - rmaMv — 効果量と標本共分散行列を列から指定。任意の相関行列 record は非表示。
  - rmst2 — 時間・イベント・群・共変量を列から選択し、カテゴリの順序指定 record は非表示。
  - robustRma — rma/rmaMv の当てはめ結果とクラスタ列を指定。
  - roc — response/predictor の式形式 sig-02 を採用。オブジェクトエディター形式は採用しない。
  - rocTest、smoothRoc — roc の当てはめ結果を models で選択。
  - seSpPPVNPV — 時間・イベント・マーカー・評価時点と追加共変量行列を列から指定。
  - ssizeCT、ssizeEpi — 数値パラメータ形式 sig-01 を採用し、pilot object-editor 形式は採用しない。
- 次: tests/step


## 回 17 — 修正 (options.levels)

- コミット: fix: omit automatic options.levels in tests bindings
- 修正した関数 (20): frdManyOneNemenyiTest, free1way, gamesHowellTest, glhtDunnett, kappa2, ksTest, kwAllPairsConoverTest, kwAllPairsDunnTest, kwAllPairsNemenyiTest, kwManyOneConoverTest, kwManyOneDunnTest, manyOneUTest, mcnemarTest, modelMatrix, moodTest, pageTest, pairwiseWilcoxTest, rmst2, scheffeTest, shirleyWilliamsTest
- 理由: CHATGPT_BRIEF.md の決まりに従い、Studio が自動処理する options.levels は hidden にも記述しない。
- 状態数の変更なし (227 済 / 12 対象外 / 0 保留 / 540 残り)。
- 次: tests/step


## 回 18 — tests (step..tmerge)

- コミット: feat: generated bindings tests step..tmerge
- 済 (18): step, stepAIC, survdiff, survfit, survfitCoxph, survivalROC, survreg, survregPredict, survregResiduals, survSplit, tamhaneT2Test, timepoints, timeROC, timeROCAucCurve, timeROCAucDiff, timeROCCompare, timeROCConfint, tmerge
- 対象外 (2):
  - stuartMaxwellTest — N1: 必須の table は正方度数表で、観測行×変数列のデータから列選択だけで構成できない。
  - svyglm — N2: 必須の x が vector-or-matrix-picker。
- 保留 (0)
- 迷った判断:
  - step、stepAIC — 開始モデルを lm/glm の当てはめ結果から選び、data-frame-picker は Studio の現在データに任せる。
  - survfit — formula と Cox fit の2形式を採用。
  - survfitCoxph — 生データの共変量行列形式と既存 Cox fit 形式を採用。
  - survreg — formula sig-02 を採用し、fits を付けた。
  - survSplit — cut は時点パラメータなので列にしない。ops の record は非表示。
  - timeROC — 時間・イベント・マーカー・評価時点・追加マーカー行列を列から指定。
  - tmerge — data1/data2 は data-frame-picker、ID と既存の開始・終了列名を name で指定。
- 次: tests/tmergeCounts


## 回 19 — tests (tmergeCounts..twoSampleProportionEquality)

- コミット: feat: generated bindings tests tmergeCounts..twoSampleProportionEquality
- 済 (10): tmergeCounts, tost, trimfill, tTOST, TukeyHSD, tukeyTest, twoSampleMeanEquality, twoSampleMeanEquivalence, twoSampleMeanNis, twoSampleProportionEquality
- 対象外 (1):
  - tsumTOST — N2: 必須の stats が object-editor。
- 保留 (0)
- 迷った判断:
  - tmergeCounts — data-frame-picker から tmerge の結果データを受ける。列マッピングは不要。
  - trimfill — MetaResult を返す関数群を models で指定。
  - TukeyHSD、tukeyTest — 標本と群の列を渡す形式を採用。
  - 4 つの twoSample 標本サイズ関数 — 全入力が設計パラメータなので列マッピングしない。
- 次: tests/twoSampleProportionEquivalence


## 回 20 — tests (twoSampleProportionEquivalence..zTest)

- コミット: feat: generated bindings tests twoSampleProportionEquivalence..zTest
- 済 (14): twoSampleProportionEquivalence, twoSampleProportionNis, twoSampleSurvivalEquality, twoSampleSurvivalEquivalence, twoSampleSurvivalNis, varRoc, vcalc, vcovCL, vcovHC, wilcoxTOST, williamsTest, wpCorrelation, wpRmanova, zTest
- 対象外 (0)
- 保留 (0)
- 迷った判断:
  - varRoc — roc の当てはめ結果を models で指定。
  - vcalc — 効果量分散とクラスタ等の研究構造を列から指定。複雑な相関行列 rvars は非表示。
  - vcovCL、vcovHC — lm/glm の当てはめ結果を models で指定。
  - wpCorrelation、wpRmanova および標本サイズ関数 — 設計パラメータ入力なので列マッピングしない。
- tests 領域の次: descriptive/addmargins


## 回 21 — descriptive (addmargins..ewmaSmooth)

- コミット: feat: generated bindings descriptive addmargins..ewmaSmooth
- 済 (15): boxplotStats, bwNrd, bwNrd0, cummax, cummin, cumprod, cumsum, cusum, cut, cv, density, diff, ecdf, ewma, ewmaSmooth
- 対象外 (5):
  - addmargins — N2: 必須の table が object-editor。
  - aggregate — N2: 必須の fun が object-editor。別 overload も by が record-input、fun が object-editor。
  - completeCases — N1: args は複数の vector/data-frame 引数の配列で、Studio の列選択から同じ形を作れない。
  - cor、cov — N2: 必須欄が data-vector-or-matrix-input。
- 保留 (0)
- 迷った判断:
  - cusum、ewma — 個別観測値を受ける形で data と newdata を列から選択。群ごとの行列形式にはしない。
  - density — 観測値と任意の重みを列から選択。
  - ewmaSmooth — 時点と測定値をそれぞれ列から選択。
- 次: descriptive/findInterval


## 回 22 — descriptive (findInterval..naOmit)

- コミット: feat: generated bindings descriptive findInterval..naOmit
- 済 (17): findInterval, fivenum, geometricMean, hist, IQR, kurtosis, lowess, mad, mean, meanAD, median, medianChart, medpolish, merge, modes, mqcc, naOmit
- 対象外 (3):
  - fromRows — N1: 必須の rows はオブジェクト配列で、列選択から行オブジェクト配列を構成できない。
  - ftable、marginTable — N2: 必須の table が object-editor。
- 保留 (0)
- 迷った判断:
  - medpolish — 二元配置数値表を matrix で指定。
  - mqcc — 個別観測の多変量行列形式を matrix で指定。群ごとの行列配列形式にはしない。
  - merge — 2 つの data-frame-picker を Studio に渡す。
  - naOmit — 数値ベクトルとカテゴリベクトルの2 overload を採用し、DataFrame overload は採用しない。
- 次: descriptive/ocCurves


## 回 23 — descriptive (ocCurves..shewhartRules)

- コミット: feat: generated bindings descriptive ocCurves..shewhartRules
- 済 (18): ocCurves, paretoChart, pivotLonger, pivotWider, ppoints, pretty, processCapability, prod, qcc, qccGroups, qccOverdispersionTest, qqline, qqnorm, quantile, range, rank, scale
- 対象外 (2):
  - propTable — N2: 必須の table が object-editor。
  - shewhartRules — N2: 必須の limits が object-editor。
- 保留 (0)
- 迷った判断:
  - pivotLonger — cols は列名配列 names で指定し、関数 callback/警告 callback は非表示。
  - pivotWider — namesFrom、valuesFrom、idCols は列名配列 names で指定し、集約 callback は非表示。
  - qcc — 個別観測値形式を採用し、qcc 結果を返すため fits を付けた。
  - processCapability、ocCurves — qcc の当てはめ結果を models で指定。
  - quantile — 1確率/複数確率の2 overload を採用。
- 次: descriptive/skewness


## 回 24 — descriptive (skewness..xtabs)

- コミット: feat: generated bindings descriptive skewness..xtabs
- 済 (11): skewness, split, subset, sum, table, tabulate, toRows, unique, variance, weightedMean, xtabs
- 対象外 (1):
  - tapply — N2: 必須の fun が object-editor。
- 保留 (0)
- 迷った判断:
  - split — data-frame-picker で現在データを受け、グループ列を values で指定する3戻り型の overload を採用。
  - subset — data-frame-picker と行選択マスク列を指定。
  - tabulate — nbins の直接指定形式と options 形式の両方を採用。
  - toRows — data-frame-picker で現在のデータを受ける。
  - xtabs — 行数を数える式形式 (~ dimensions) を採用し、任意の重み列も指定。
- 次: regression/alias


## 回 25 — regression (alias..geeAnova)

- コミット: feat: generated bindings regression alias..geeAnova
- 済 (20): alias, betareg, betaregConfint, betaregPredict, betaregResiduals, betaregSummary, btAbilities, btm, clm, clmAnova, clmConfint, clmNominalTest, clmPredict, clmScaleTest, clmSummary, clmVcov, countsToBinomial, cvGlmnet, dummyCoef, geeAnova
- 対象外 (0)
- 保留 (0)
- 迷った判断:
  - betareg、clm — formula 形式を採用し、fits を付けた。
  - betaregConfint、betaregPredict、betaregResiduals、betaregSummary — betareg の当てはめ結果を models で指定。
  - btAbilities — btm の当てはめ結果を models で指定。
  - btm — contest data-frame-picker と、勝敗/プレイヤー列名を names/name で指定。contest-level callback record は非表示。
  - clmAnova — 1つの clm fit と複数の clm/clmm fit を models で指定。
  - countsToBinomial — ペア勝数表を matrix、行列ラベルを names で指定。
  - cvGlmnet — 予測子行列、応答、fold ID、重み、offset を列から選択。composite-input の overload は採用しない。
  - geeAnova — geeglm の当てはめ結果を models で指定。
- 次: regression/geeglm


## 回 26 — regression (geeglm..mleSummary)

- コミット: feat: generated bindings regression geeglm..mleSummary
- 済 (16): geeglm, geePredict, geeQIC, geeSummary, geeVcov, getInitial, glmNb, glmNbAnova, glmnet, glmnetCoef, glmnetPredict, line, loglin, loglm, loglmAnova, loglmResiduals
- 対象外 (4):
  - mle — N2: 必須の minuslogl と options.start が object-editor で、データ列から構成できない。
  - mleConfint、mleProfile、mleSummary — mle が対象外のため、Studio 内で選択できる MleFit の生成元がない。
- 保留 (0)
- 迷った判断:
  - geeglm — formula 形式を採用し、クラスター ID と wave は列名 name、重み・offset は values で指定。
  - glmNb — formula 形式 sig-01 を採用し、vector-or-matrix-picker の sig-02 は採用しない。
  - glmnet — x 行列と y 列を使う sig-01 を採用し、composite-input 必須の overload は採用しない。
  - glmnetPredict — scalar と multinomial numeric prediction の2形式を採用し、composite-input 必須の class 形式は採用しない。
  - loglin、loglm — 分割表の数値行列を matrix で指定。
- 次: regression/modelTables


## 回 27 — regression (modelTables..polrVcov)

- コミット: feat: generated bindings regression modelTables..polrVcov
- 済 (19): modelTables, multinom, multinomAnova, multinomConfint, multinomPredict, multinomSummary, multinomVcov, nls, nlsAnova, nlsConfint, nlsPredict, nlsSummary, nlsVcov, polr, polrAnova, polrConfint, polrPredict, polrSummary, polrVcov
- 対象外 (1):
  - negativeBinomial — N1: 負の二項 family specification を返す補助関数で、単独の列データ分析ではなく、現行 Studio の glm 入力に渡せる対応欄もない。
- 保留 (0)
- 迷った判断:
  - modelTables — lm の当てはめ結果を選択。
  - multinom、nls、polr — それぞれ formula 形式で当てはめ、fits を付けた。
  - 各 Anova 関数 — 対応するモデル結果を複数 models で指定。
  - glmnet 系の抽出・予測関数 — glmnet の当てはめ結果を models で指定。
- 次: regression/proj


## 回 28 — regression (proj..SSfol)

- コミット: feat: generated bindings regression proj..SSfol
- 済 (19): proj, psiBisquare, psiHampel, psiHuber, qvcalc, replications, rlm, rlmSummary, rlmVcov, rq, rqAnova, rqPredict, rqPredictInterval, rqSummary, SSasymp, SSasympOff, SSasympOrig, SSbiexp, SSfol
- 対象外 (1):
  - seContrast — N1: 必須の contrast は係数ベクトル/指示行列で、データ列の観測行×変数行列とは意味が異なる。
- 保留 (0)
- 迷った判断:
  - proj — LmFormulaResult を受ける sig-01 を採用。AovStrataFit の生成元はこの領域にない。
  - qvcalc — btAbilities の当てはめ結果を models で指定。
  - rlm、rq — formula 形式を採用し、fits を付けた。
  - rqAnova — 単一fit、分位点間の同時/個別検定、縮小モデル比較の4 overload を採用。汎用 boolean 形式は重複のため外す。
  - SSasymp 系 — predictor 列を input に渡す形を採用し、モデルパラメータは数値入力。
- 次: regression/SSfpl


## 回 29 — regression (SSfpl..worstErrors)

- コミット: feat: generated bindings regression SSfpl..worstErrors
- 済 (11): SSfpl, SSgompertz, SSlogis, SSmicmen, SSweibull, thetaMd, thetaMl, thetaMm, tobit, tobitSummary, worstErrors
- 対象外 (0)
- 保留 (0)
- 迷った判断:
  - thetaMd、thetaMl、thetaMm — glm の当てはめ結果を受ける形式と、度数・平均列を受ける形式の両方を採用。
  - tobit — formula 形式を採用し、fits を付けた。
  - worstErrors — qvcalc の結果を models で指定。
  - SS 系 — predictor 列を input に渡し、モデルパラメータは数値入力。
- 次: mixed/bootMerGlmer


## 回 31 — mixed (bootMerGlmer..lmerPredict)

- コミット: feat: generated bindings mixed bootMerGlmer..lmerPredict
- 済 (17): clmm, clmmAnova, clmmPredict, clmmSummary, clmmVcov, confintGlmer, confintLmer, coxme, coxmeAnova, coxmePredict, glmer, glmerAnova, glmerPredict, glmerSummary, lmer, lmerAnova, lmerPredict
- 対象外 (3):
  - bootMerGlmer、bootMerLmer — N2: 必須の statistic が object-editor で、統計量 callback を列から構成できない。
  - lmerContest — N1: 必須の L は固定効果係数に対する対比ベクトル/行列で、観測データ列の行列ではない。
- 保留 (0)
- 迷った判断:
  - clmm、glmer、lmer、coxme — random intercept を含む式形式を採用し、fits を付けた。
  - clmmAnova — clmm/clm の複数 fit を指定。
  - coxmeAnova — coxme/coxph の複数 fit を指定。
  - glmerAnova — 単一 fit の ANOVA と、glmer/lmer/glm 複数 fit の比較を採用。
  - lmerAnova — 単一 fit の ANOVA と複数 lmer fit の比較を採用。
- 次: mixed/lmerSummary


## 回 32 — mixed (lmerSummary..simulateLmer)

- コミット: feat: generated bindings mixed lmerSummary..simulateLmer
- 済 (3): lmerSummary, simulateGlmer, simulateLmer
- 対象外 (0)
- 保留 (0)
- 迷った判断:
  - simulateGlmer、simulateLmer — 対応する混合モデル fit を models で指定。newdata は data-frame-picker に任せる。
- 次: multivariate/asDist


## 回 33 — multivariate (asDist..manovaSummary)

- コミット: feat: generated bindings multivariate asDist..manovaSummary
- 済 (14): asDist, ca, caCoord, caSummary, ckmeans, classIntervals, cmdscale, cutree, dist, hclust, isoMDS, kmeans, lda, ldaPredict
- 対象外 (6):
  - cancor — N2: 必須の x/y が vector-or-matrix-input。
  - cov2cor — N2: 必須の V が matrix-picker。
  - covWt — N2: 必須の x が matrix-picker。
  - mahalanobis — N2: 必須の x/cov が vector-or-matrix-picker/matrix-picker。
  - manova — N1: cbind による複数応答を columnRoles から式の応答欄として構成できない。
  - manovaSummary — N1: manova が対象外のため、Studio 内で選択できる ManovaFit の生成元がない。
- 保留 (0)
- 迷った判断:
  - asDist、ca、dist — 数値行列を matrix で指定し、DistResult/CaFit を返す関数は fits を付けた。
  - hclust — dist/asDist の結果を models で選択。
  - cmdscale、isoMDS — 非類似度行列の matrix 形式を採用。
  - lda — vector-or-matrix-picker の形式ではなく、式形式 sig-03 を採用。
- 次: multivariate/mjca


## 回 34 — multivariate (mjca..varimax)

- コミット: feat: generated bindings multivariate mjca..varimax
- 済 (4): naiveBayes, naiveBayesPredict, sammon, silhouette
- 対象外 (6):
  - mjca — N2: 必須の input が object-editor。
  - princomp — N2: 必須の x が matrix-picker。
  - princompPredict — N2: 必須の newdata が vector-or-matrix-picker。
  - princompSummary — N1: princomp が対象外のため、Studio 内に選択可能な PrincompResult の生成元がない。
  - promax、varimax — N2: 必須の x が matrix-picker。
- 保留 (0)
- 迷った判断:
  - naiveBayes — formula 形式 sig-01 を採用し、fits を付けた。
  - naiveBayesPredict — class 予測の sig-02 を採用し、新規観測の行列を matrix で指定。
  - sammon — 非類似度行列を matrix で指定。
  - silhouette — クラスタコード列と dist/asDist の結果を指定。
- 次: timeseries/accuracy


## 回 35 — timeseries (accuracy..convolve)

- コミット: feat: generated bindings timeseries accuracy..convolve
- 済 (14): acf, acf2Ar, adfTest, ar, arima, arima0, arimaorder, autoArima, boxCox, boxCoxLambda, boxTest, ccf, checkresiduals, convolve
- 対象外 (6):
  - accuracy — N2: 必須の training が object-editor。
  - arimaSim — N2: 必須の model が object-editor。
  - armaAcf、armaToMa — N1: AR/MA 係数とラグ数の数値パラメータ計算で、観測系列列を入力する関数ではない。
  - bandwidthKernel — N2: 必須の kernel が object-editor。
  - bizdays — N1: 年・月・期間等の暦パラメータから営業日数を生成する関数で、観測データ列を使わない。
- 保留 (0)
- 迷った判断:
  - acf、adfTest、ar、arima、arima0、autoArima — 時系列の1列を values で指定。
  - arimaorder — arima/arima0/autoArima の fit を models で指定。
  - ccf、convolve — 2系列をそれぞれ列から指定。
  - checkresiduals — 残差列を直接指定。
- 次: timeseries/cpgram


## 回 36 — timeseries (cpgram..holtWinters)

- コミット: feat: generated bindings timeseries cpgram..holtWinters
- 済 (16): cpgram, croston, cvLm, decompose, diffinv, dmTest, ets, fft, findfrequency, forecast, forecastArima, forecastEts, forecastFromArima, forecastStlm, holt, holtWinters
- 対象外 (4):
  - dfKernel — N2: 必須の k が object-editor。
  - easter、easterSunday — N1: 年・月・期間から暦日を生成するパラメータ関数で、観測系列列を使わない。
  - fourier — N1: 周期・高調波数・行数から Fourier 基底を生成するパラメータ関数で、観測系列列を使わない。
- 保留 (0)
- 迷った判断:
  - cvLm — 説明変数行列と応答列を指定。
  - dmTest — 2つの予測誤差系列を指定。
  - ets、holt、holtWinters、croston — 系列列からモデルを当てはめ、fits を付けた。
  - forecast — 生の系列列を直接渡す形式を採用。fit 専用の予測は専用関数に分ける。
  - forecastEts、forecastFromArima、forecastStlm — 対応するモデル fit を models で指定。
- 次: timeseries/hw


## 回 37 — timeseries (hw..mstl)

- コミット: feat: generated bindings timeseries hw..mstl
- 済 (8): hw, invBoxCox, jarqueBeraTest, kpssStatistic, kpssTest, ma, meanf, mstl
- 対象外 (12):
  - kalmanForecast、kalmanLike、kalmanRun、kalmanSmooth — N2: 必須の mod が object-editor。
  - kernapply — N2: 必須の k が object-editor。
  - kernel — N1: カーネル係数/名称を作る補助関数で、時系列観測列の分析ではない。
  - kernelCoefficients、kernelValue — N2: 必須の k が object-editor。
  - kpssPValue — N1: KPSS 統計量と種別から p 値を返す補助計算。
  - makeArima — N1: AR/MA/差分係数から状態空間モデルを作る補助関数で、観測系列列を使わない。
  - minRootModulus — N1: 多項式係数から根の絶対値を求める補助計算。
  - monthdays — N1: 暦年・期間から月日数を生成するパラメータ関数。
- 保留 (0)
- 迷った判断:
  - hw、meanf — 系列列を直接受ける予測形式を採用。
  - invBoxCox — 変換値と任意の予測分散を列から指定。
  - mstl — 季節分解対象系列を列から指定。
- 次: timeseries/mvfft


## 回 38 — timeseries (mvfft..seasonaldummy)

- コミット: feat: generated bindings timeseries mvfft..seasonaldummy
- 済 (16): naInterp, naive, ndiffs, nsdiffs, ocsbTest, pacf, poTest, ppTest, predictAr, predictArima, predictHoltWinters, remainder, runsTest, rwf, seasadj, seasonalComponent
- 対象外 (4):
  - mvfft — N1: 必須の columns は列ベクトルの配列 (column-major) で、Studio の matrix は行観測×列変数の形。
  - nextn — N1: FFT 長の整数パラメータ計算で、観測系列を入力しない。
  - ocsbCritical — N1: 季節周期から臨界値を返す補助計算。
  - seasonaldummy — N1: 周期・行数からダミー行列を生成するパラメータ関数。
- 保留 (0)
- 迷った判断:
  - poTest — 多変量時系列の観測行×変数列行列を matrix で指定。
  - predictAr、predictArima、predictHoltWinters — 対応する fit を models で指定。
  - remainder、seasadj、seasonalComponent — mstl/stl 分解結果を models で指定。
- 次: timeseries/ses


## 回 39 — timeseries (ses..tsSmooth)

- コミット: feat: generated bindings timeseries ses..tsSmooth
- 済 (19): ses, snaive, specAr, specPgram, specTaper, spectrum, stl, stlf, stlm, structTS, terasvirtaTest, thetaf, trendcycle, tsclean, tsdiag, tsFilter, tslm, tsoutliers, tsSmooth
- 対象外 (1):
  - tsCV — N2: 必須の forecastFun が object-editor の callback 関数。
- 保留 (0)
- 迷った判断:
  - specPgram、spectrum — 観測行×変数列の matrix を採用し、optional な kernel object は非表示。
  - stl、stlm、structTS — 時系列列からモデル/分解を作り、後続関数用に fits を付けた。
  - tsdiag — structTS/arima/arima0 の fit を models で指定。
  - tsSmooth — structTS の fit を models で指定。
- 次: timeseries/whiteTest


## 回 40 — timeseries (whiteTest)

- コミット: feat: generated bindings timeseries whiteTest..whiteTest
- 済 (1): whiteTest
- 対象外 (0)
- 保留 (0)
- 次: smoothing/anovaLoess


## 回 41 — smoothing (anovaLoess..smoothEnds)

- コミット: feat: generated bindings smoothing anovaLoess..smoothEnds
- 済 (19): anovaLoess, backSpline, bs, interpSpline, isoreg, ksmooth, loess, loessSmooth, ns, periodicSpline, polySpline, ppr, pprPredict, predictBasis, predictLoess, predictSmoothSpline, predictSpline, runmed, smoothEnds
- 対象外 (1):
  - nknotsSmspl — N1: knot 数を n から決める内部パラメータ関数で、観測列を分析しない。
- 保留 (0)
- 迷った判断:
  - loess — union-input の x 行列と y 列を選ぶ sig-01 を採用。sig-02 は formula columnRoles がないため採用しない。
  - ppr — formula sig-02 を採用し、fits を付けた。
  - bs、ns、interpSpline、periodicSpline — 基底/スプライン結果を後続予測関数で使うため fits を付けた。
  - backSpline、polySpline — interpSpline/periodicSpline の結果を models で指定し、変換結果も fits にする。
  - predictLoess、predictBasis、predictSpline — 対応するモデル結果を models で指定。
- 次: smoothing/smoothSpline


## 回 42 — smoothing (smoothSpline..tukeySmooth)

- コミット: feat: generated bindings smoothing smoothSpline..tukeySmooth
- 済 (6): smoothSpline, splineDesign, splineKnots, splineOrder, supsmu, tukeySmooth
- 対象外 (0)
- 保留 (0)
- 迷った判断:
  - smoothSpline — x/y と任意の重み列を指定し、後続の predictSmoothSpline 用に fits を付けた。
  - splineDesign — knots と評価点 x をそれぞれ列から指定。
  - splineKnots、splineOrder — spline object を models で指定。
  - supsmu — x/y と任意の観測重み列を指定。
- 次: causal/balTab


## 回 43 — causal (balTab..weightSummary)

- コミット: feat: generated bindings causal balTab..weightSummary
- 済 (13): balTab, johnsonNeyman, match, matchWeights, mediate, mediationMonteCarlo, moderatedMediation, simSlopes, sobelTest, tableOneSmd, trimWeights, weightit, weightSummary
- 対象外 (0)
- 保留 (0)
- 迷った判断:
  - balTab — 処置列を values、共変量は data-frame-picker、match/weightit 結果を optional models で指定。
  - johnsonNeyman、simSlopes — lm/glm の fit と predictor/moderator の列名を指定。
  - match、weightit — 処置列と共変量データを列から指定し、fits を付けた。
  - mediate、moderatedMediation — mediator/outcome モデルと列名の treat/mediator/moderator を指定。
  - trimWeights — model-result-picker の sig-01 のみ採用。vector overload は object-editor。
  - weightSummary — weightit/trimWeights の結果を models で指定。
- 次: emmeans/contrast


## 回 44 — emmeans (contrast..regrid)

- コミット: feat: generated bindings emmeans contrast..regrid
- 済 (11): contrast, emmConfint, emmprep, emmSummary, emmTest, emtrends, jointTests, kenwardRoger, pairs, refGrid, regrid
- 対象外 (0)
- 保留 (0)
- 迷った判断:
  - contrast、pairs — 推定周辺平均グリッドを受け、グリッドを返す関数を models に指定。by と simple は列名から選択。
  - emmConfint、emmSummary、emmTest — 推定周辺平均グリッドを models で指定。by は列名、sigma は数値列を選べるようにした。
  - emmprep — metafor の rma、rmaMv、rmaGlmm の当てはめ結果を受ける。
  - emtrends — 当てはめ結果または emmprep の結果を受ける 3 overload を採用。specs、by、nuisance は列名で指定し、record/object 入力の任意欄を隠した。
  - jointTests — 当てはめ結果、emmprep、参照グリッドの各結果を受ける。
  - kenwardRoger — lmer の当てはめ結果のみを受ける。
  - refGrid — 当てはめ結果または emmprep の結果を受ける。nuisance は列名で指定し、任意の record/object 入力を隠した。
  - regrid — 推定周辺平均グリッドを受け、sigma は数値列からも選択可能にした。
- 次: distributions/darcsine


## 回 45 — distributions (darcsine..dpareto)

- コミット: feat: generated bindings distributions darcsine..dpareto
- 済 (20): darcsine, dbeta, dbinom, dcauchy, dchisq, dexp, df, dgamma, dgeom, dhyper, dinvgamma, distSummary, dkumar, dlaplace, dlnorm, dlogis, dmultinom, dnbinom, dnorm, dpareto
- 対象外 (0)
- 保留 (0)
- 迷った判断:
  - distributions の関数は決まりに従い、すべて列マッピングなし・category は describe とした。分布の引数は利用者が数値や配列を直接入力する。
  - dgeom、dhyper、dnbinom の x は union-input、dmultinom の x と prob は array-input だが、いずれも分布パラメータなので列からは選ばない。
  - distSummary — 任意の params は object を受ける record-input のため非表示。
- 次: distributions/dpois


## 回 46 — distributions (dpois..pf)

- コミット: feat: generated bindings distributions dpois..pf
- 済 (19): dpois, dsignrank, dt, dtriang, dunif, dweibull, dwilcox, getRandomSeed, nextRNGStream, nextRNGSubStream, parcsine, pbeta, pbinom, pbirthday, pbvnorm, pcauchy, pchisq, pexp, pf
- 対象外 (1):
  - mvrnorm — N2: 必須の `Sigma` が matrix-picker。ほかに見せられる overload がない。
- 保留 (0)
- 迷った判断:
  - distributions の関数は決まりに従い、列マッピングなし・category は describe とした。引数は利用者が数値や配列を直接入力する。
  - getRandomSeed — 引数のない RNG 状態取得関数として、入力欄なしのバインディングを作成。
  - nextRNGStream、nextRNGSubStream — RNG state の array-input を手入力する形とし、列マッピングはしない。
  - pbvnorm — lower/upper の union-input は2要素の境界値を手入力する形とした。
- 次: distributions/pgamma


## 回 47 — distributions (pgamma..punif)

- コミット: feat: generated bindings distributions pgamma..punif
- 済 (20): pgamma, pgeom, phyper, pinvgamma, pkumar, plaplace, plnorm, plogis, pmvnorm, pmvt, pnbinom, pnorm, ppareto, ppois, psignrank, psmirnov, pt, ptriang, ptukey, punif
- 対象外 (0)
- 保留 (0)
- 迷った判断:
  - distributions の関数は決まりに従い、列マッピングなし・category は describe とした。配列を含む引数も、分布パラメータとして手入力する。
  - pmvnorm、pmvt — lower/upper と任意の corr/sigma を配列入力で指定する。必須の matrix-picker ではないため採用。
  - psmirnov — N3: sig-02 は signature の q が readonly number[] なのに widget が number-input。整合する sig-01 (q が number) のみ採用。
- 次: distributions/pweibull


## 回 48 — distributions (pweibull..qmvt)

- コミット: feat: generated bindings distributions pweibull..qmvt
- 済 (20): pweibull, pwilcox, qarcsine, qbeta, qbinom, qbirthday, qcauchy, qchisq, qexp, qf, qgamma, qgeom, qhyper, qinvgamma, qkumar, qlaplace, qlnorm, qlogis, qmvnorm, qmvt
- 対象外 (0)
- 保留 (0)
- 迷った判断:
  - distributions の関数は決まりに従い、列マッピングなし・category は describe とした。q 系の分位点関数と多変量分布の配列パラメータも手入力とする。
- 次: distributions/qnbinom


## 回 49 — distributions (qnbinom..rf)

- コミット: feat: generated bindings distributions qnbinom..rf
- 済 (20): qnbinom, qnorm, qpareto, qpois, qsignrank, qsmirnov, qt, qtriang, qtukey, qunif, qweibull, qwilcox, r2dtable, rarcsine, rbeta, rbinom, rcauchy, rchisq, rexp, rf
- 対象外 (0)
- 保留 (0)
- 迷った判断:
  - distributions の関数は決まりに従い、列マッピングなし・category は describe とした。r 系の乱数生成関数も、生成数や分布パラメータを手入力する形。
  - qsmirnov — N3: sig-02 は signature の p が readonly number[] なのに widget が number-input。整合する sig-01 (p が number) のみ採用。
- 次: distributions/rgamma


## 回 50 — distributions (rgamma..rweibull)

- コミット: feat: generated bindings distributions rgamma..rweibull
- 済 (20): rgamma, rgeom, rhyper, rinvgamma, rkumar, rlaplace, rlnorm, rlogis, rmultinom, rnbinom, RNGkind, rnorm, rpareto, rpois, rsignrank, rsmirnov, rt, rtriang, runif, rweibull
- 対象外 (0)
- 保留 (0)
- 迷った判断:
  - distributions の関数は決まりに従い、列マッピングなし・category は describe とした。乱数生成の個数・分布パラメータ・配列引数は手入力とする。
  - RNGkind — RNG の種類を読み書きする設定関数として、任意の選択欄をそのまま表示。
- 次: distributions/rwilcox


## 回 51 — distributions (rwilcox..setWarningHandler)

- コミット: feat: generated bindings distributions rwilcox..setWarningHandler
- 済 (6): rwilcox, sample, sampleInt, setRandomSeed, setSeed, setWarningHandler
- 対象外 (1):
  - rWishart — N2: 必須の `sigma` が matrix-picker。ほかに見せられる overload がない。
- 保留 (0)
- 迷った判断:
  - sample — 配列からの抽出であり d/p/q/r の分布計算ではないため、候補 x と任意の重み options.prob を列の値として選べるようにした。
  - sampleInt — 候補数 n は数値を手入力し、任意の重み options.prob のみ列の値を選べるようにした。
  - setRandomSeed — RNG state の array-input は手入力。列マッピングはしない。
  - setWarningHandler — union-input は自由入力欄として表示。JSON の `null` でハンドラーを解除できる。JavaScript 関数自体はこの入力欄では作れない。
- 次: descriptive/sd


## 回 52 — descriptive (sd)

- コミット: feat: generated bindings descriptive sd
- 済 (1): sd
- 対象外 (0)
- 保留 (0)
- 判断: 標本標準偏差。x は数値標本なので列の値を受け、options.naRm は通常のチェックボックスとして表示。
- 次: 完了 (FUNCTIONS.md の未処理行なし)


## 回 53 — 進捗表の整合修正 (shewhartRules)

- コミット: docs: reconcile shewhartRules excluded status
- 済 (0)
- 対象外 (1):
  - shewhartRules — N2: 必須の `limits` が object-editor。ほかに見せられる overload がない。
- 保留 (0)
- 判断: 回23の記録とメタデータに合わせ、FUNCTIONS.md のアダプター欄を `object-editor`、状態欄を `対象外` に修正。バインディングは作らず、index.js にも追加しない。
- 次: 完了


## 回 54 — index.js の既存 import 修正 (line)

- コミット: fix: correct line binding import path
- 済 (0)
- 対象外 (0)
- 保留 (0)
- 判断: index.js が `./descriptive/line.js` を参照していたが、実ファイルは `src/generated/bindings/regression/line.js`。binding の `area` も `regression` であるため import path を修正。
- 次: 完了


## 回 55 — レビューの対応 (#1..#16、前半)

- コミット: fix: apply rstats-ui binding review fixes #1..#16
- 変更したバインディング (20): descriptive/split, qcc, subset; tests/glm, survSplit, boschlooTest, diagnosticTests, goodmanKruskalGamma, lblTest, oddsRatio, stuartMaxwellTest; regression/getInitial, nls, loglm, seContrast, glmnet, glmnetPredict; multivariate/manova, manovaSummary, cmdscale
- 状態変更 (9): boschlooTest, diagnosticTests, goodmanKruskalGamma, lblTest, oddsRatio, stuartMaxwellTest, manova, manovaSummary, seContrast (対象外 → 済)
- 対応内容:
  - #1 split — sig-02・sig-03 を除外。metadata が x を data-frame-picker としている不整合を残し、rstats-ui 側への報告対象とした。
  - #2 qcc — 同じ sig-01 に subgroups variant を追加し、data を matrix として渡す。
  - #3 subset — options.select を names として渡す。
  - #4 glm — options.levels と options.start を hidden から外した。options.contrasts と options.link は維持。
  - #5 survSplit — hidden の options.ops を削除。
  - #6 getInitial、#7 nls — formula を自由入力に変更。nls の options.start は表示する。
  - #8 loglm — data は Studio の現データフレームに任せ、columns.data を削除。
  - #9 — 6 つの度数表関数を対象外から戻し、table を matrix として指定。
  - #10 — manova の cbind 応答式と fits、manovaSummary の models.fit を追加。
  - #11 — seContrast の fit 候補と contrast 行列を追加。
  - #12–13 — glmnet の任意 options composite を表示し、glmnetPredict の sig-03 でも options を表示。
  - #14 — cmdscale に距離モデルを受ける dist variant を追加。isoMDS・sammon と dist/asDist の fits は次回以降の表順で処理する。
- 表と異なる点:
  - #4 glm — options.link は必須ではない select-or-object でなく、現 binding では hidden に含めていたが、指示表は levels/start のみを外す指定。ここでは表にない変更を避け、link は hidden のままにした。
  - #12–13 — glmnetPredict の sig-02 は必須 composite-input のため、元の binding に含まれていない。変更は sig-03 の hidden 解除に限定。
- テストは実行していない。
- 次: #14 (multivariate/isoMDS, sammon; dist, asDist fits)


## 回 56 — レビューの対応 (#14..#29)

- コミット: fix: apply rstats-ui binding review fixes #14..#29
- 変更したバインディング (20): multivariate/isoMDS, sammon, lda; tests/aovSummary, baujat, TukeyHSD, crr, coxphResiduals, free1way, kwAllPairsConoverTest, kwManyOneConoverTest, timepoints, timeROC, survfitCoxph, seSpPPVNPV, gTest; mixed/clmm; distributions/distSummary, setWarningHandler (削除); causal/moderatedMediation
- 状態変更 (1): setWarningHandler (済 → 対象外、N2: 必須 handler が関数)
- 対応内容:
  - #14 — isoMDS と sammon に同じ sig-01 の dist variant を追加。dist/asDist は既に fits: true のため変更不要。
  - #15 — lda の任意 options を表示。
  - #16 — aovSummary の fit 候補を aov のみに限定し、後続 picker 用に fits: true を追加。
  - #17 — baujat の受け入れ先を MetaResult を返すメタ解析関数に限定。候補の生成関数は既に fits: true。
  - #18 — TukeyHSD の x に continuous 尺度を指定。
  - #19 — crr の options.cov2 を列選択から外し hidden に移動。
  - #20・#60 — coxph の strata variant と options.init の表示は、この作業開始時点ですでに反映済み。変更不要。
  - #21 — coxphResiduals の options.collapse を values に追加。
  - #22 — free1way の options.mu と options.MPL_Jeffreys を表示。
  - #23・#65 — Conover の pAdjustMethod は文字列も受けるため hidden にせず表示。
  - #24 — clmm の options.weights を values に追加。
  - #25 — distSummary の params を表示。
  - #26 — setWarningHandler は必須 handler が関数のため対象外に変更し、binding と index 登録を削除。
  - #27 — timepoints、timeROC、survfitCoxph、seSpPPVNPV の評価時点配列を列マッピングから削除。
  - #28 — gTest に度数表 matrix variant を追加。
  - #29 — moderatedMediation の treat と mediator を列名選択に追加。
- 表と異なる点:
  - #14 — dist/asDist はすでに fits: true。
  - #17 — MetaResult を返す候補 (metagen、metabin、metacont、metainc、metaprop、metamean、metarate、metacor) は既に fits: true。
  - #20・#60 — coxph は strata variant と options.init 表示が既に実装済み。
  - #23・#65 — Claude の指示に従い、optional union-input の pAdjustMethod は表示した。レビュー原案の hidden 指示は採用しない。
- テストは実行していない。
- 次: #30 (tests/ranktest、regtest、rma、predict、ほか)


## 回 57 — レビューの対応 (#30..#44)

- コミット: fix: apply rstats-ui binding review fixes #30..#44
- 変更したバインディング (16): tests/ranktest, regtest, rma, predict, moodTest, pageTest, polychor, poissonTest, omega; smoothing/ksmooth, splineDesign; emmeans/emmConfint, emmSummary, emmTest, regrid, emmeans
- 対応内容:
  - #30–31 — ranktest に rma fit variant を追加し、options.sei を表示して values にマッピング。
  - #32 — regtest に rma fit variant を追加。
  - #33 — rma に escalc result variant を追加。
  - #34 — predict に DataFrame を newdata とする variant を追加。
  - #35 — moodTest に 2 標本 values variant を追加。
  - #36 — pageTest に blocks×treatments matrix variant と long-form values variant を追加。
  - #37 — polychor に度数表 matrix variant (sig-02) を追加。
  - #38 — poissonTest の集計済み x/T を列マッピングから外した。
  - #40 — omega の options.covmat を表示。
  - #41–42 — ksmooth の xPoints と splineDesign の knots を列マッピングから外した。
  - #43 — emmConfint、emmSummary、emmTest、regrid の options.sigma を列マッピングから外した。
  - #44 — emmeans の models.object に contrast、pairs、regrid を追加。
- 表と異なる点: なし。
- テストは実行していない。
- 次: #45 (model-result-picker の連鎖に必要な fits の全件監査と追加)


## 回 58 — レビューの対応 (#45, #64, #66)

- コミット: fix: complete model-result binding chains
- 変更したバインディング (12): emmeans/emmprep, refGrid, emmeans, emtrends, contrast, pairs, regrid; tests/Anova.upper, cuminc, escalc, metareg, predictRma
- 対応内容:
  - #45 — emmeans 系 7 関数に fits: true を追加し、中間の推定周辺平均グリッドを後続の関数へ渡せるようにした。
  - #64 — Anova、cuminc、escalc に fits: true を追加。aovSummary は前回 #16 で対応済み。
  - #66 — metareg に fits: true を追加し、predictRma.models.object に metareg を追加。
- 表と異なる点:
  - #45 — dist/asDist はすでに fits: true。
  - #17/#45 — MetaResult を返す metagen、metabin、metacont、metacor、metainc、metamean、metaprop、metarate はすでに fits: true。新たな変更は不要。
  - #64 — aovSummary はすでに前回の #16 で fits: true を追加済み。
- テストは実行していない。
- 次: #47 (tests/propTest 以降)


## 回 59 — レビューの対応 (#47..#63)

- コミット: fix: apply rstats-ui binding review fixes #47..#63
- 変更したバインディング (16): tests/propTest, quadeTest, roc, rocTest, scheffePostHoc, rmaMv, survfitCoxph, friedmanTest, frdAllPairsConoverTest, frdAllPairsNemenyiTest, frdManyOneNemenyiTest, mcnemarTest, timeseries/whiteTest; tests/tmerge, tmergeCounts, ssizeEpiInt (削除)
- 状態変更 (3): tmerge、tmergeCounts、ssizeEpiInt (済 → 対象外、N2)
- 対応内容:
  - #47 — propTest に同じ sig-01 の度数表 variant を追加。
  - #48 — quadeTest に sig-01 の blocks×treatments matrix variant を追加。
  - #49 — roc に response/predictor の値を直接渡す sig-01 を追加。
  - #50 — rocTest に response と 2 つの predictor を values で渡す sig-02 を追加。
  - #52 — scheffePostHoc の options.contrasts を表示。
  - #53 — rmaMv に V を values とする variances variant を追加。
  - #55 — rma、rmaGlmm、rmaMv の mods は既存の matrix 指定を維持。
  - #56 — survfitCoxph の options.newdata を両 overload とも data に変更。
  - #57–58 — tmerge は第 2 データフレーム入力、tmergeCounts は前回 tmerge の属性付き結果入力が必要なため対象外。
  - #59 — whiteTest の日本語 title を修正。
  - #61 — Friedman / Conover / Nemenyi 系 4 関数に sig-01 の matrix variant を追加。Conover の pAdjustMethod は文字列入力可能なため表示を維持。
  - #62 — mcnemarTest に同じ sig-01 の度数表 variant を追加。
  - #63 — ssizeEpiInt は必須 covariates がネストした object 仕様のため対象外。
- 表と異なる点: なし。
- テストは実行していない。
- 次: 完了確認 (レビュー表の全項目と状態・index・記録の整合)


## 回 60 — optional union-input の追加監査

- コミット: fix: keep string-capable optional union inputs visible
- 変更したバインディング (1): tests/kwManyOneDunnTest
- 対応内容:
  - #23 — kwManyOneDunnTest の options.pAdjustMethod は文字列の調整法も受けるため、hidden から外した。kwAllPairsConoverTest・kwManyOneConoverTest も回 56 で同じ扱いに修正済み。
- 表と異なる点:
  - #23 — kwAllPairsDunnTest は既に表示されていた。
  - #39 — pairwisePropTest、pairwiseTTest、pairwiseWilcoxTest はいずれも既に表示されていたため変更不要。
  - #46 — powerFree1wayTest / rfree1way の options.prob は数値ベクトルも受けるため表示を維持。
  - #51 — rmaMv の options.dist は距離名の文字列も受けるため表示を維持。
  - #54 — step / stepAIC の options.scope は式文字列も受けるため表示を維持。
  - #65 — frdAllPairsConoverTest の options.pAdjustMethod は文字列も受けるため表示を維持。
- テストは実行していない。
- 次: 完了確認


## 回 61 — split のメタデータ不整合を rstats-ui に報告

- コミット: docs: record split metadata issue
- 対応:
  - #1 — `numero-uno-jpn/rstats-ui` に [Issue #1](https://github.com/numero-uno-jpn/rstats-ui/issues/1) を作成。
  - `split` の sig-02 (`Float64Array`) と sig-03 (`readonly T[]`) の `x` が、sig-01 (`DataFrame`) と同じ `data-frame-picker` として定義されている不整合を報告。
  - sig-01 の `data-frame-picker` は維持し、sig-02 は数値ベクトル用、sig-03 は汎用配列用の対応 widget にするよう依頼。
- rStats-Studio 側の binding は変更していない。メタデータ修正後に sig-02・sig-03 の追加を再検討する。
- テストは実行していない。
- 次: rstats-ui の Issue #1 の修正を待ち、メタデータ更新後に split binding を再確認
