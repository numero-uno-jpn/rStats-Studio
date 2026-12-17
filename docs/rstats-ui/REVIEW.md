# 生成フォームのバインディングのレビュー

## 状況

このレビューは継続中。全分野の 1〜6 は未完了であり、未確認のファイル・CHECKS 項目・対象外関数を「問題なし」とは扱わない。テストは実行していない。

| 見た分野 | 指摘の数 (高 / 中 / 低) | 最後に見たファイル |
|---|---:|---|
| tests (手本・CHECKS 対象を確認) | 1 / 4 / 0 | tests/zTest.js |
| descriptive (CHECKS 対象を確認) | 2 / 1 / 0 | descriptive/subset.js |
| regression (CHECKS 対象・model consumer を確認) | 3 / 1 / 0 | regression/nls.js |
| mixed (CHECKS 対象を確認) | 0 / 0 / 0 | mixed/glmer.js |
| multivariate (対象関数と CHECKS を確認) | 0 / 2 / 0 | multivariate/silhouette.js |
| timeseries (CHECKS 対象を確認) | 0 / 0 / 0 | timeseries/holtWinters.js |
| smoothing (CHECKS 対象を確認) | 0 / 0 / 0 | smoothing/periodicSpline.js |
| causal (CHECKS 対象を確認) | 0 / 0 / 0 | causal/weightit.js |
| emmeans | 手本のみ確認 | emmeans/emmeans.js |
| distributions | 未確認 | — |

## 指摘

| # | ファイル | 重さ | 種類 | 内容 | 直し方の案 |
|---:|---|---|---|---|---|
| 1 | descriptive/split.js | 高 | 形 | `descriptive-1.json` の `split` sig-02 は `x: Float64Array`、sig-03 は `x: readonly T[]`。両 overload の control は `data-frame-picker` だが、binding は `f` しか列マッピングしていないため、x に DataFrame 全体が渡る。CHECKS の expected array / got object と一致。sig-01 は `x: DataFrame` なので現状のままでよい。 | sig-02・sig-03 に `columns.x: 'values'` を追加する。 |
| 2 | descriptive/qcc.js | 高 | 列 | `descriptive-1.json` の `qcc` sig-01 は `data: QccData`。help は「1 グループにつき 1 値、または 1 グループにつき 1 行」、chart type の既定は xbar。現在の `columns.data: 'values'` は単一列ベクトルしか渡さず、既定 xbar 用のサブグループ行列を列選択から構成できない。CHECKS の xbar エラーと整合する。xbar.one のベクトル形もあるため、単純置換では双方を満たせない。 | 行列を選ぶ経路を含める方法を検討する。Studio の単一 overload で vector/matrix の両方を提示できるか確認し、必要なら metadata の overload 分割を検討する。 |
| 3 | descriptive/subset.js | 中 | 列 | `descriptive-1.json` の `subset` sig-01 の `options.select` は保持する列名の配列。binding は `keep` のみ列マッピングし、`options.select` は未指定のため、列名を手入力する必要がある。CHECKS の keep 型エラーは数値列を割り当てた合成データ側の問題であり、この指摘とは別。 | `columns['options.select'] = 'names'` を追加する。 |
| 4 | tests/glm.js | 中 | その他 | `tests-2.json` の glm sig-01 で `options.levels` は Studio が自動処理する欄だが、binding が `hidden` に明示している。CHATGPT_BRIEF/BULK の決まりと不整合。 | `hidden` から `options.levels` を外す。 |
| 5 | tests/poissonTest.js | 高 | 列 | `tests-3.json` の `poissonTest` sig-01 は `x` が単一または 2 群分のイベント数、`options.T` が対応する曝露時間。標本の各観測値ではなく集計済みの 1〜2 個の数値パラメータである。binding が両方を `'values'` にして任意の列全体を渡すため、CHECKS の incorrect length of x と一致。 | `columns.x` と `columns['options.T']` を外し、数値/配列の手入力欄にする。 |
| 6 | tests/survSplit.js | 中 | その他 | `tests-4.json` の survSplit sig-01 に `options.ops` control は存在しないのに、binding が `hidden: ['options.ops']` と指定。CHECKS のパス検査で検出済み。 | 無効な hidden path を削除する。 |
| 7 | tests/zTest.js | 中 | 形 | `tests-5.json` の zTest sig-01 は `y?: Sample | ZTestOptions`。1 標本検定では y に options object を渡す形も許すが、binding の `columns.y: 'values'` は y を第 2 標本列として扱うため、1 標本形式で options を渡す経路を生成フォームから選びにくい。 | 1 標本形式と 2 標本形式を UI 上で選択できるようにする。可能なら overload 分割または optional y の列マッピングを再検討する。 |
| 8 | regression/getInitial.js | 高 | 式 | `regression-1.json` の getInitial は self-starting model の式を要求する (description/help)。現 template `{response} ~ {predictors}` は通常の `y ~ x` を生成し、SSlogis 等の自己開始型関数を含まないため、CHECKS の formula needs a self-starting model と一致。 | template で自己開始型モデル項を選べるようにするか、通常の列枠では表現できない点を踏まえ、有効な SS... 式を入力できる UI にする。 |
| 9 | regression/loglm.js | 高 | 形 | `regression-1.json` の loglm は `data` に named contingency table / nested table / DataFrame を受け、formula の group term は表の次元名または DataFrame のカテゴリ列を指す。一方、binding は `columns.data: 'matrix'` で数値列から行観測×列変数の行列を作る一方、formula は group-role のカテゴリ列名 (CHECKS では g2) を参照するため、渡された行列の次元名と式の変数が一致せず「g2 is not a dimension of the table」になる。DataFrame ルートを利用する場合と table ルートを利用する場合の表現が混在している。 | DataFrame 形式を選べる経路に統一し、formula の group 列と同じ DataFrame を渡すか、table 形式なら式を次元名/番号で組み立てる別 overload を用意する。 |
| 10 | regression/nls.js | 高 | 式 | `regression-1.json` の `nls` sig-01 は `formula` の help が「response and nonlinear mean expression」と明記し、説明も非線形最小二乗回帰。binding の `{response} ~ {predictors}` は説明変数列名を加算する通常の線形式を生成するため、非線形平均式やパラメータを含まず、CHECKS の「no free parameters were found in the formula」と整合する。 | 非線形式を直接記述できる式入力にする。通常の列選択 template では非線形項を表現できないため、template を外して利用者が式を記述できる形を検討する。 |
| 11 | tests/boschlooTest.js, diagnosticTests.js, goodmanKruskalGamma.js, lblTest.js, oddsRatio.js, stuartMaxwellTest.js | 中 | 対象外 | 6 関数はいずれも必須 `table` が `array-input` の数値度数表 (2×2、一般の行列、または正方行列)。この形は `columns.table: 'matrix'` でデータ列から構成できる。2×2 表を単一列値としては作れないという理由だけで対象外にしたのは、追加された `'matrix'` mapping を使えばよい点を見落としている。 | 各 binding を追加し、`columns: { table: 'matrix' }` を指定する。 |
| 12 | multivariate/manovaSummary.js, princompSummary.js | 中 | 対象外 | どちらも必須入力は model-result-picker の `fit` だけ。決まりでは `models` は widget を問わず指定でき、まだ binding がない関数名も将来の選択候補として列挙できる。元の `manova` / `princomp` が現時点で対象外でも、model consumer 自体は binding を用意できる。 | `models: { fit: ['manova'] }`、`models: { fit: ['princomp'] }` を指定する。 |
| 13 | regression/mleConfint.js, mleProfile.js, mleSummary.js | 中 | 対象外 | 3 関数とも必須入力は model-result-picker の `fit` だけ。model source の `mle` が現時点で対象外でも、決まり上は未作成の関数名を `models` に列挙できるため、consumer を対象外にする理由にはならない。 | 各 binding に `models: { fit: ['mle'] }` を指定する。 |

| 10 | multivariate/cmdscale.js, multivariate/isoMDS.js, multivariate/sammon.js | 中 | モデル | `multivariate-1.json` の各 sig-01 の `input` は `DistResult` または正方非類似度行列を受ける union-input。現在は `columns.input: 'matrix'` のみで、`dist` / `asDist` が返す DistResult を選ぶ `models` がない。通常のデータ行列は一般に長方であり、距離計算の結果を後続の MDS に渡す自然な経路が欠ける。 | 各 binding に `models: { input: ['dist', 'asDist'] }` を追加し、既存の matrix 形式も残す。 |
| 11 | multivariate/lda.js | 中 | 形 | `multivariate-1.json` の lda sig-03 は `options` が optional の `composite-input` で、help は prior probabilities、tolerance、leave-one-out CV を含むと説明する。binding は `hidden: ['options']` として全体を隠しており、利用者が事前確率・許容誤差を設定できず、さらに formula/data を受ける CV overload sig-04 も表示していない。CHATGPT_BULK の unsupported widget 一覧に composite-input は含まれず、迷ったら隠さない原則にも反する。 | sig-03 の options を隠さず表示し、同じ formula/data 形式の CV overload sig-04 も追加する。 |

| 12 | regression/glmnet.js | 高 | 形 | `regression-1.json` の glmnet には scalar response (sig-01)、binomial labels (sig-02)、multinomial labels (sig-03) の 3 overload がある。binding は sig-01 だけを表示し、さらに options を hidden にしている。metadata では options に family、alpha、lambda 等の GlmnetOptions が含まれ、sig-02/03 では options が必須。現状のフォームでは family を選べず、binomial/multinomial を含む主要な利用形が使えない。 | options を表示し、対応可能な sig-02・sig-03 も追加する。 |
| 13 | regression/glmnetPredict.js | 中 | 形 | `regression-1.json` の glmnetPredict は scalar fit の予測、multinomial fit の class 予測 (sig-02)、multinomial fit の数値予測 (sig-03) の 3 overload。binding は sig-01 と sig-03 のみで、sig-03 の options (s、type 等) を hidden にしているため、class 予測と予測スケール/ペナルティ値の選択肢が欠ける。 | sig-02 を追加し、sig-03 の options を表示する。 |

| 14 | regression/nls.js | 高 | 式 | `regression-1.json` の nls sig-01 は非線形モデル式と必要に応じた named start values を受ける。binding の template `{response} ~ {predictors}` は通常の `y ~ x` を生成し、自由なモデルパラメータを含まないため CHECKS の「no free parameters were found in the formula」と一致する。さらに `options.start` を hidden にしており、自己開始型でない非線形式に必要な初期値も指定できない。 | 非線形モデル項を指定できる式 UI と named start values の入力経路を用意する。表現できない場合は、現状の template のまま通常の nls フォームとして公開しない。 |

## CHECKS.md の 62 件の分類

| 関数 | 判断 | 理由 |
|---|---|---|
| acf2Ar sig-01 | 合成データ | Yule–Walker 法に使える正定値の自己相関列が必要。任意の連続列から作った値は自己相関列として正定値を保証しない。 |
| asDist sig-01 | 合成データ | 正方行列が必要。一般の観測×変数行列は正方とは限らない。 |
| betareg sig-01 | 合成データ | 応答は (0, 1) 内の比率。検査用連続列はこの範囲を保証しない。formula/response の列指定自体は合っている。 |
| clogit sig-01 | 合成データ | 症例指標 y は 0/1、1/2、または boolean。検査用連続値は条件を満たさない。 |
| cmdscale sig-01 | 合成データ | 距離行列は正方行列。検査用行列は一般の観測×変数行列。 |
| cochranQTest sig-01 | 合成データ | ブロック×処置の 0/1 行列が必要。検査用の連続行列は値域が不適合。 |
| cvGlmnet sig-01 | 合成データ | foldid の列が検査データにない。二項 family を用いる場合の levels も合成データの応答では満たせない。foldid の列マッピング自体は存在する。 |
| frdAllPairsConoverTest sig-02 | 合成データ | 反復のない完全ブロック計画が必要。検査データは各 block×group に 1 観測ずつの構造を保証しない。 |
| frdAllPairsNemenyiTest sig-02 | 合成データ | 同上。 |
| frdManyOneNemenyiTest sig-02 | 合成データ | 同上。 |
| free1way sig-01 | 合成データ | `options.event` は boolean 配列。検査データの 0/1 数値列は TypeScript の boolean 配列に一致しない。列マッピングの意図は適切。 |
| getInitial sig-01 | バインディングの誤り | self-starting model 項を要求する関数に、通常の `response ~ predictors` template を与えている。上の指摘 #8。 |
| glm sig-01 | 合成データ (暫定) | 検査データの連続応答と既定 family の組合せが不適合と考えられる。family と response の許容範囲を追加照合する。 |
| glmer sig-01 | 合成データ | 検査は Gaussian identity を指定し、実装は線形混合モデルには lmer を使うよう警告する。formula/column mapping の誤りを示すものではない。 |
| holtWinters sig-01 | 合成データ | 季節成分の推定には周期が 1 より大きく、複数周期を含む系列が必要。検査データは既定 frequency=1 で季節成分なし/周期不足。 |
| isoMDS sig-01 | 合成データ | 正方非類似度行列が必要。検査用行列は一般の観測×変数行列。 |
| kappa2 sig-01 | 合成データ | 2 評定者の評定を列にした n×2 行列が必要。検査データはこの形でない。 |
| lda sig-03 | 合成データ | 検査用データでは一部変数が群内で定数となり、LDA の共分散推定条件を満たさない。 |
| loglm sig-01 | 未確定 | `g2` が表の次元にないという失敗。formula の group 枠と data matrix の次元名の関係を追加照合する。 |
| match sig-01 | 合成データ | 処置指標は boolean として要求され、検査用の 0/1 数値列は実装の型要件に一致しない。 |
| mcnemarTest sig-01 | 合成データ | 対応する 2 標本は同じ 2 水準以上のカテゴリが必要。連続列はカテゴリの対応構造を満たさない。 |
| metabin sig-01 | 合成データ | 成功数は各群の総数以下。独立した連続数値列はこの制約を保証しない。 |
| metacor sig-01 | 合成データ | 相関係数は [-1, 1]。検査用連続列はこの範囲を保証しない。 |
| netposet sig-01 | 合成データ | 順位行列の要素は [0, 1]。検査用一般数値行列は値域が不適合。 |
| nls sig-01 | バインディングの誤り | 非線形平均式が必要だが、通常の `{response} ~ {predictors}` template が線形式を作り、CHECKS で自由パラメータなしとなる。上の指摘 #11。 |
| pairwisePropTest sig-01 | 合成データ | 成功数 x は試行数 n 以下。独立した連続数値列の組合せでは制約を保証しない。 |
| paretoChart sig-01 | 合成データ | `names` はカテゴリラベルの文字列配列であり、`columns.names: 'values'` はカテゴリ列の値を渡す指定として正しい。検査用データには文字列ラベル列がなく、数値列を割り当てた場合の型エラーと考えられる。`'names'` はデータ列名を渡すため、ここでは誤った修正になる。 |
| periodicSpline sig-01 | 合成データ | x と y は対応する数値系列として列マッピングされている。CHECKS の失敗は入力 x の範囲が指定/default period を超えたことによるドメイン制約違反で、列の渡し方の誤りを示さない。 |
| pivotWider sig-01 | 合成データ | namesFrom の既定列 `name` が検査用データにない。binding は列名を選ぶ指定で、metadata の列名引数と整合する。 |
| poissonTest sig-01 | バインディングの誤り | x と options.T は 1 標本/2 標本分の集計パラメータだが、binding はデータ列全体を values として渡す。上の指摘 #5。 |
| powerAnovaTest sig-01 | 合成データ | 検出力計算では groups/n/between.var/within.var/power/sig.level のうち 1 つを未知量として残す必要がある。これらは手入力パラメータで列マッピングはない。検査側の一律入力が不適合。 |
| powerPropTest sig-01 | 合成データ | n/p1/p2/power/sig.level のうち 1 つを未知量として残す必要がある。 |
| powerTTest sig-01 | 合成データ | n/delta/sd/power/sig.level のうち 1 つを未知量として残す必要がある。 |
| propTest sig-01 | 合成データ | 成功数 x は試行数 n 以下。検査用の独立数値列はこの制約を保証しない。 |
| propTrendTest sig-01 | 合成データ | 成功数 x は n 以下。検査用の独立数値列は制約を保証しない。 |
| pwr2p2nTest sig-01 | 合成データ | 検出力計算の引数のうち 1 つを未知量として残す必要がある。列マッピングの欠落ではない。 |
| pwr2pTest sig-01 | 合成データ | 同上。 |
| pwrAnovaTest sig-01 | 合成データ | 同上。 |
| pwrF2Test sig-01 | 合成データ | 同上。 |
| pwrNormTest sig-01 | 合成データ | 同上。 |
| pwrPTest sig-01 | 合成データ | 同上。 |
| pwrRTest sig-01 | 合成データ | 同上。 |
| pwrT2nTest sig-01 | 合成データ | 同上。 |
| pwrTTest sig-01 | 合成データ | 同上。 |
| qcc sig-01 | バインディングの誤り (高) | 既定 xbar が必要とする群ごとのサブグループ行列を、単一列ベクトルのマッピングでは渡せない。上の指摘 #2。 |
| ranktest sig-01 | 合成データ | vi または sei の標本分散/標準誤差列が検査データにない。binding は vi を values としてマッピングしているため、列の欠如によるもの。 |
| rmaMh sig-01 | 合成データ | 2×2 表セル数 (ai/bi/ci/di または ai/ci/n1i/n2i)、またはイベント数・人時間列が必要。binding は各代替欄を列マッピングしているが、検査データに適合する集計列がない。 |
| rmaMv sig-01 | 合成データ | V は分散ベクトルまたは k×k 共分散行列。binding は matrix を指定しているが、検査データの一般的な観測×変数行列は通常正方ではない。 |
| rmaPeto sig-01 | 合成データ | 2×2 表セル数の列が必要。binding は代替欄を列マッピングしているが、検査データに適合する集計列がない。 |
| rmst2 sig-01 | 合成データ | arm は 0/1 の 2 群が必要。検査データは 3 群。 |
| runsTest sig-01 | 合成データ | 検定対象系列はちょうど 2 種類の値。連続値列はこの前提を満たさない。 |
| sammon sig-01 | 合成データ | 正方非類似度行列が必要。検査用行列は一般の観測×変数行列。 |
| splineDesign sig-01 | 合成データ | x は内側ノットの範囲内にある必要がある。検査用の x と knots の組合せでは境界条件を満たさない。 |
| split sig-02 | バインディングの誤り | x がベクトル型なのに DataFrame 全体が渡る。上の指摘 #1。 |
| split sig-03 | バインディングの誤り | x が配列型なのに DataFrame 全体が渡る。上の指摘 #1。 |
| subset sig-01 | 合成データ | keep は boolean/null 配列または row predicate。検査用連続数値列の割当による型不一致。values mapping 自体は適切。options.select 未マッピングは別途指摘 #3。 |
| tmergeCounts sig-01 | 合成データ | tmerge が返す DataFrame に付く操作履歴を読む関数で、通常の合成 DataFrame に必要な属性がない。 |
| tTOST sig-01 | 合成データ | 同等性境界は利用者が指定する数値パラメータ。検査呼び出しが境界を渡していない。 |
| survSplit sig-01 | バインディングの誤り | overload に存在しない `options.ops` を hidden に指定。CHECKS の path 検査で検出済み。上の指摘 #6。 |
| weightit sig-01 | 合成データ | 処置指標 tr は二値/boolean。検査用 0/1 数値列が実装の型要件に一致しない。 |
| wilcoxTOST sig-01 | 合成データ | 同等性境界は利用者が指定する数値パラメータ。検査呼び出しが境界を渡していない。 |
| wpCorrelation sig-01 | 合成データ | n/r/power/alpha のうち 1 つを未知量として残す検出力計算。検査側の一律入力が不適合。 |
| zTest sig-01 | 合成データ | 2 標本時の sigmaX/sigmaY は利用者が指定する既知標準偏差。検査呼び出しが必要な数値パラメータを渡していない。 |

`paretoChart` は再検証の結果「合成データ」とし、以前のバインディング誤りという分類を撤回。`nls` と `loglm` は上の指摘 #10・#9 のとおりバインディングの誤り。62 件は分類済みだが、ほかの項目も引き続き根拠を再確認する。

## 対象外の見直し

| 関数 | 判断 | 書ける形 |
|---|---|---|
| 対象外 77 件 | 再評価済み (暫定) | 以下の表に全件を列挙。CHATGPT_LOG の除外理由と現在の metadata を照合した。N2/N1 は現行ルール・widget 制約に基づく妥当な除外と判断。Studio の入力 widget 追加または metadata の修正が必要な N3 は別途記載。 |

| 関数 | 判断 | 書ける形 / 除外理由 |
|---|---|---|
| addmargins | 対象外妥当 (N2) | 必須 table が object-editor。 |
| aggregate | 対象外妥当 (N2) | 2 overload とも必須 fun が object-editor の callback。 |
| completeCases | 対象外妥当 (N1) | args は複数の vector/DataFrame を同じ行数で渡す配列。列選択から複数の vector 引数配列を構成できない。 |
| cor, cov | 対象外妥当 (N2) | 必須 x/y の widget が data-vector-or-matrix-input。対応する入力部品がない。 |
| fromRows | 対象外妥当 (N1) | rows は行オブジェクトの配列で、列データから行オブジェクト配列を組み立てられない。 |
| ftable, marginTable, propTable | 対象外妥当 (N2) | 必須 table が object-editor の contingency table。 |
| shewhartRules | 対象外妥当 (N2) | 必須 limits が object-editor。 |
| tapply | 対象外妥当 (N2) | 必須 fun が object-editor の集約 callback。 |
| mvrnorm, rWishart | 対象外妥当 (N2) | 必須の共分散行列 Sigma/sigma が matrix-picker。 |
| bootMerGlmer, bootMerLmer | 対象外妥当 (N2) | 必須 statistic が object-editor の callback。 |
| lmerContest | 対象外妥当 (N1) | 必須 L は固定効果係数に対する対比ベクトル/行列で、観測データの列行列とは異なる。 |
| cancor | 対象外妥当 (N2) | 必須 x/y が vector-or-matrix-input。 |
| cov2cor, covWt | 対象外妥当 (N2) | 必須行列入力が matrix-picker。 |
| mahalanobis | 対象外妥当 (N2) | 必須 x/cov が vector-or-matrix-picker / matrix-picker。 |
| manova | 対象外妥当 (N1) | 応答は cbind(y1, y2, ...) の複数列で、columnRoles の単一 response 枠では構成できない。 |
| manovaSummary | 条件付き候補 | 必須 fit は model-result-picker のみ。`models: { fit: ['manova'] }` で指定可能。manova の生成 binding は別途必要。 |
| mjca | 対象外妥当 (N2) | 必須 input がカテゴリデータ表を受ける object-editor。 |
| princomp | 対象外妥当 (N2) | 必須 x が matrix-picker。 |
| princompPredict | 対象外妥当 (N2) | 必須 newdata が vector-or-matrix-picker。 |
| princompSummary | 条件付き候補 | 必須 fit は model-result-picker のみ。`models: { fit: ['princomp'] }` で指定可能。princomp の生成 binding は別途必要。 |
| promax, varimax | 対象外妥当 (N2) | 必須 x が因子負荷量行列を受ける matrix-picker。 |
| mle | 対象外妥当 (N2) | 必須 minuslogl callback と options.start が object-editor。 |
| mleConfint, mleProfile, mleSummary | 条件付き候補 | 必須 fit は model-result-picker のみ。`models: { fit: ['mle'] }` で指定可能。mle の生成 binding は別途必要。 |
| negativeBinomial | 対象外妥当 (N1) | glm family specification を返す補助関数で、単独のデータ分析ではなく、現行 Studio の glm family 欄へ結果を接続する経路もない。 |
| seContrast | 対象外妥当 (N1) | 必須 contrast は係数の対比ベクトル/指示行列で、観測データ列の行列とは意味が異なる。 |
| nknotsSmspl | 対象外妥当 (N1) | 観測データを分析せず、n から内部 knot 数を返す数値補助関数。 |
| binomTest | 対象外妥当 (N2) | 必須 x が number-or-count-pair-input。 |
| boschlooTest | 対象外の判断を見直す | 必須 table は 2×2 度数表 (`array-input`)。行を群、列をイベント/非イベントとする集計済みデータなら `columns.table: 'matrix'` で渡せる。 |
| chisqTest | 対象外妥当 (N2) | 両 overload の必須 x が numeric-vector-or-matrix-input。 |
| diagnosticTests | 対象外の判断を見直す | 必須 table は 2×2 度数表 (`array-input`)。`columns.table: 'matrix'` で渡せる。 |
| fisherTest | 対象外妥当 (N2) | 必須 x が contingency-table-input。 |
| goodmanKruskalGamma, lblTest, oddsRatio, stuartMaxwellTest | 対象外の判断を見直す | 必須 table は行・列カテゴリの度数行列 (`array-input`)。`columns.table: 'matrix'` で、行が行カテゴリ、列が列カテゴリの集計済みデータを渡せる。 |
| mantelhaenTest | 対象外妥当 (N1) | 必須 strata は層ごとの二次元度数表を積み重ねた三次元配列。 |
| mauchlyTest | 対象外妥当 (N2) | 必須 y が matrix-picker。 |
| metaSubgroup | 対象外妥当 (N3) | 必須 refit は callback 関数だが widget が model-result-picker。メタデータの型と widget が不整合。現状は列/モデル選択で callback を代替できず、対象外判断は妥当だが metadata 修正が必要。 |
| pairwise | 対象外妥当 (N2) | 必須 data が object-editor。 |
| svyglm | 対象外妥当 (N2) | 必須 x が vector-or-matrix-picker。 |
| tsumTOST | 対象外妥当 (N2) | 必須 stats が object-editor。 |
| accuracy | 対象外妥当 (N2) | 必須 training が object-editor の学習データ/予測値構造。 |
| arimaSim | 対象外妥当 (N2) | 必須 model が object-editor の ARIMA 係数 object。 |
| armaAcf, armaToMa | 対象外妥当 (N1) | AR/MA 係数とラグ数を使うパラメータ計算で、観測系列列の分析ではない。 |
| bandwidthKernel, dfKernel | 対象外妥当 (N2) | 必須 kernel が object-editor。 |
| bizdays, easter, easterSunday, monthdays | 対象外妥当 (N1) | 暦年・月・期間から日数/祝日情報を生成するパラメータ関数。 |
| fourier, seasonaldummy | 対象外妥当 (N1) | 周期・高調波数・行数から基底/ダミー行列を生成する関数。 |
| kalmanForecast, kalmanLike, kalmanRun, kalmanSmooth | 対象外妥当 (N2) | 必須 mod が object-editor の状態空間モデル。 |
| kernapply | 対象外妥当 (N2) | 必須 k が object-editor の Kernel。 |
| kernel | 対象外妥当 (N1) | Kernel を生成する補助関数で、観測データ列の分析ではない。 |
| kernelCoefficients, kernelValue | 対象外妥当 (N2) | 必須 k が object-editor の Kernel。 |
| kpssPValue | 対象外妥当 (N1) | KPSS 統計量と種別から p 値を返す補助計算。 |
| makeArima | 対象外妥当 (N1) | AR/MA/差分係数から状態空間モデルを作る補助関数。 |
| minRootModulus | 対象外妥当 (N1) | 多項式係数から根の絶対値を求める補助計算。 |
| mvfft | 対象外妥当 (N1) | columns は列ベクトルの配列 (column-major)。Studio の matrix は行が観測・列が変数で向きが異なる。 |
| nextn, ocsbCritical | 対象外妥当 (N1) | FFT 長/季節周期から数値を返すパラメータ補助関数。 |
| tsCV | 対象外妥当 (N2) | 必須 forecastFun が object-editor の callback。 |

## 次回の再開位置

- CHECKS の 62 件は分類済み。今回 `paretoChart` と `nls` をバインディングの誤りに修正した。残りの分類も根拠を再確認する。
- tests の全バインディングを FUNCTION 表の順に確認し、列・式・models・hidden・overload を照合する。
- 続いて descriptive、regression、mixed、multivariate、timeseries、smoothing、causal、emmeans、distributions の順に 1〜6 を完了する。
- 対象外 77 件の再評価表を確認し、特に N3 の metaSubgroup と cor/cov の widget 制約が最新 metadata と一致するか再確認する。
- 全分野の 1〜6 完了後に限り、7 の名称・検索語・分類を確認する。
- テストは実行しない。変更対象は引き続きこの REVIEW.md のみ。
