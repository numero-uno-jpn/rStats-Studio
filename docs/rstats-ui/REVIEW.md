# 生成フォームのバインディングのレビュー

## 状況

このレビューは完了。全分野のレビュー項目 1〜6 と、7 の名称・検索語・category の確認を完了した。実装ファイル・metadata・binding は変更せず、REVIEW.md のみ更新した。テストは実行していない。

| 見た分野 | 指摘の数 (高 / 中 / 低) | 最後に見たファイル |
|---|---:|---|
| tests (前半・中盤・後半の binding を確認) | 4 / 40 / 0 | tests/zTest.js |
| descriptive (全 72 関数確認) | 1 / 2 / 0 | descriptive/xtabs.js |
| regression (全 91 関数確認) | 4 / 2 / 0 | regression/worstErrors.js |
| mixed (全 23 関数確認) | 0 / 1 / 0 | mixed/clmm.js |
| multivariate (全 30 関数確認) | 0 / 3 / 0 | multivariate/silhouette.js |
| timeseries (全 101 関数確認) | 0 / 0 / 1 | timeseries/whiteTest.js |
| smoothing (全 25 binding・対象外 1 件を確認) | 0 / 2 / 0 | smoothing/tukeySmooth.js |
| causal (全 13 関数確認) | 0 / 1 / 0 | causal/weightSummary.js |
| emmeans (全 12 関数・11 binding を確認) | 0 / 3 / 0 | emmeans/regrid.js |
| distributions (全 127 関数・125 binding と対象外 2 件を確認) | 0 / 2 / 0 | distributions/setWarningHandler.js |

## 指摘

| # | ファイル | 重さ | 種類 | 内容 | 直し方の案 |
|---:|---|---|---|---|---|
| 1 | descriptive/split.js | 高 | 形 | `descriptive-1.json` の split sig-02 は `x: Float64Array`、sig-03 は `x: readonly T[]`。ところが両 control の widget は `data-frame-picker` で、CHATGPT_BRIEF/BULK の規則では現在の DataFrame が自動で渡されるため、配列型の x と不整合。CHECKS の expected array / got object と一致する。sig-01 は x が DataFrame なので有効。 | sig-02・sig-03 を binding から外す。metadata 側で widget が配列入力に直された場合に限り、x を values で列選択できる形を再検討する。 |
| 2 | descriptive/qcc.js | 中 | 形 | `descriptive-1.json` の qcc sig-01 の data は `QccData` で、help は「1 グループにつき 1 値、または 1 グループにつき 1 行」と説明する。binding は `columns.data: 'values'` のためベクトルだけを渡し、既定の xbar chart が必要とする群ごとのサブグループ行列を生成フォームから選べない。CHECKS の xbar エラーはこの組合せで起きる。一方、xbar.one 等のベクトル形式もあるため、単純に一方を誤りとはできない。 | matrix 形式も選択できるようにする方法を検討する。単一の mapping では vector/matrix の両方を扱えない場合、フォームで chart type と入力形を整合させる設計が必要。 |
| 3 | descriptive/subset.js | 中 | 列 | `descriptive-1.json` の subset sig-01 の `options.select` は保持する列名の配列。binding は `keep` のみ列マッピングし、`options.select` は未指定のため列名を手入力する必要がある。CHECKS の keep 型エラーは数値列を割り当てた合成データ側の問題であり、この指摘とは別。 | `columns['options.select'] = 'names'` を追加する。 |
| 4 | tests/glm.js | 中 | その他 | `tests-2.json` の glm sig-01 で `options.levels` は Studio が自動処理する欄だが、binding が `hidden` に明示している。また `options.start` は利用者が指定できる数値係数ベクトル (`numeric-vector-input`) で、unsupported な function / matrix / object ではないのに同じく hidden。CHATGPT_BRIEF/BULK の決まりと不整合。 | `hidden` から `options.levels` と `options.start` を外す。 |
| 5 | tests/survSplit.js | 中 | その他 | `tests-4.json` の survSplit sig-01 に `options.ops` control は存在しないのに、binding が `hidden: ['options.ops']` と指定。CHECKS の path 検査で検出済み。 | 無効な hidden path を削除する。 |
| 6 | regression/getInitial.js | 高 | 式 | `regression-1.json` の getInitial は self-starting model の式を要求する (description/help)。現 template `{response} ~ {predictors}` は通常の `y ~ x` を生成し、SSlogis 等の自己開始型関数を含まないため、CHECKS の formula needs a self-starting model と一致。 | template で自己開始型モデル項を選べるようにするか、通常の列枠では表現できない点を踏まえ、有効な SS... 式を入力できる UI にする。 |
| 7 | regression/nls.js | 高 | 式 | `regression-1.json` の nls sig-01 は非線形平均式を要求するが、binding の template は `{response} ~ {predictors}` で通常の線形式を作る。また `options.start` は named initial parameter values なのに hidden にされている。CHECKS の「no free parameters were found in the formula」と一致し、現状の生成フォームでは通常の列選択から有効な NLS 式・初期値を与えられない。 | 非線形関数/パラメータを式で表せる UI にする。初期値を利用者が与える必要がある形では `options.start` を隠さない。 |
| 8 | regression/loglm.js | 高 | 形 | `regression-1.json` の loglm は `data` に named contingency table / nested table / DataFrame を受け、formula の group term は表の次元名または DataFrame のカテゴリ列を指す。一方、binding は `columns.data: 'matrix'` で数値列から行観測×列変数の行列を作る一方、formula は group-role のカテゴリ列名 (CHECKS では g2) を参照するため、渡された行列の次元名と式の変数が一致せず「g2 is not a dimension of the table」になる。 | DataFrame 形式を選べる経路に統一し、formula の group 列と同じ DataFrame を渡すか、table 形式なら式を次元名/番号で組み立てる別 overload を用意する。 |
| 9 | tests/boschlooTest.js, tests/diagnosticTests.js, tests/goodmanKruskalGamma.js, tests/lblTest.js, tests/oddsRatio.js, tests/stuartMaxwellTest.js | 中 | 対象外 | CHATGPT_LOG で N1 として対象外にされたが、各 metadata の必須 `table` は `array-input` で、いずれも二次元の度数表 (2×2、r×c、または正方表)。現在の `columns: 'matrix'` は複数の数値列から行×列の配列を作れるため、単一列ではないという理由だけで除外するのは誤り。 | 6 関数とも `columns.table: 'matrix'` を用いる形を検討し、対象外から戻す。 |
| 10 | multivariate/manova.js, multivariate/manovaSummary.js | 中 | 対象外 | manova は `data-frame-picker` の DataFrame と formula を受け、help に `cbind(y1, y2, y3) ~ group + covariate` の例がある。columnRoles は predictor のみだが、response1/response2 の role を省いた 2 つの列枠を作り、`cbind({response1}, {response2}) ~ {predictors}` とすれば少なくとも 2 応答の有効な式を生成できる。manovaSummary は manova の結果を model-result-picker で受けるため、models で接続可能。 | manova に `fits: true` と 2 応答枠を持つ式 overload を作り、manovaSummary に `models: { fit: ['manova'] }` を指定する形を検討し、両方を対象外から戻す。 |
| 11 | regression/seContrast.js | 中 | 対象外 | seContrast は `fit: LmFormulaResult | AovStrataFit` と `contrast: readonly (readonly boolean[])[] | readonly (readonly number[])[]` を受ける。fit は union-input だが決まりでは models は widget を問わず使える。contrast は観測行に対する重みを列とする行列として `'matrix'` で構成可能 (help は「columns of weights on the rows」)。 | `models.fit` に `lm` と `aov`、`columns.contrast: 'matrix'` を指定する形を検討し、対象外から戻す。 |

| 12 | regression/glmnet.js | 高 | 形 | `regression-1.json` の glmnet は Gaussian/binomial/Poisson の scalar overload (sig-01)、binomial label overload (sig-02)、multinomial label overload (sig-03) を持つ。binding は sig-01 のみを表示し、options を hidden にしている。options は `composite-input` で family、alpha、lambda 等の設定を含み、sig-02/03 では必須。現状は family を変更できず、binomial/multinomial の主な使い方がフォームから失われている。 | options を表示し、sig-02・sig-03 も追加する。 |
| 13 | regression/glmnetPredict.js | 中 | 形 | `regression-1.json` の glmnetPredict は scalar fit の予測、multinomial fit の class 予測 (sig-02)、multinomial fit の数値予測 (sig-03) を持つ。binding は sig-01 と sig-03 のみで、sig-03 の options (s、type 等) を hidden にしているため、class 予測と予測スケール/ペナルティ値の選択肢が欠ける。 | sig-02 を追加し、sig-03 の options を表示する。 |
| 14 | multivariate/cmdscale.js, multivariate/isoMDS.js, multivariate/sammon.js | 中 | モデル | `multivariate-1.json` の各 sig-01 の `input` は `DistResult` または正方非類似度行列を受ける union-input。現在は `columns.input: 'matrix'` のみで、`dist` / `asDist` が返す DistResult を選ぶ `models` がない。通常のデータ行列は一般に長方であり、距離計算の結果を後続の MDS に渡す自然な経路が欠ける。 | 各 binding に `models: { input: ['dist', 'asDist'] }` を追加し、既存の matrix 形式も残す。 |
| 15 | multivariate/lda.js | 中 | 形 | `multivariate-1.json` の lda sig-03 は `options` が optional の `composite-input` で、help は prior probabilities、tolerance、leave-one-out CV を含むと説明する。binding は `hidden: ['options']` として全体を隠しており、利用者が事前確率・許容誤差を設定できず、さらに formula/data を受ける CV overload sig-04 も表示していない。CHATGPT_BULK の unsupported widget 一覧に composite-input は含まれず、迷ったら隠さない原則にも反する。 | sig-03 の options を隠さず表示し、同じ formula/data 形式の CV overload sig-04 も追加する。 |
| 16 | tests/aovSummary.js | 高 | モデル | `tests-1.json` の sig-01 は `fit: AovStrataFit` を要求するが、binding は `models.fit: ['aov', 'lm']`。`lm` は `LmFormulaResult` を返し、型が一致しない。また現在の `aov` binding は `{response} ~ {predictors}` の通常式のみで、`Error()` を含む層別 fit (`AovStrataFit`) を生成できないため、この overload は Studio 内で実行可能なモデルを選べない。 | sig-01 を外すか、aov の式で `Error()` を指定できる形を追加し、その場合だけ `aov` を model 候補にする。 |
| 17 | tests/baujat.js | 高 | モデル | `tests-1.json` の sig-01 は `m: MetaResult` を要求する。binding の `models.m` には `rma` (`RmaResult`)、`rmaGlmm` (`RmaGlmmResult`)、`rmaMh` / `rmaPeto` (`RmaMhResult`) が含まれ、いずれも `MetaResult` ではないため誤った当てはめ結果を選べる。一方、`metainc` は `MetaResult` を返すが候補から漏れている。 | `rma`・`rmaGlmm`・`rmaMh`・`rmaPeto` を外し、`metainc` を追加する。MetaResult を返す関数だけを候補にする。 |
| 18 | tests/TukeyHSD.js | 中 | 列 | binding の `sig-01` は `x` を標本値、`g` を群ラベルとして `values` で渡しており、渡し方自体は正しい。しかし `tests-4.json` の control `x` は `semanticRole: 'group'`、`acceptedScales: ['binary','nominal','ordinal']` となっている。x は連続量の標本なので、列選択 UI がこの尺度で絞られると通常の連続応答を選べない。逆に g には group role / categorical scales がない。 | metadata の x を response / continuous、g を group / nominal・ordinal・binary に修正する。 |
| 19 | tests/crr.js | 高 | hidden | `tests-2.json` の crr では `options.cov2` が time-dependent covariate matrix、`options.tf` がその時間変換関数で、cov2 を指定すると tf が必要になる。binding は `options.cov2: 'matrix'` を表示する一方、関数である `options.tf` を hidden にしているため、cov2 を選んだ場合に実行可能な入力を完成できない。 | 関数入力を表示できないなら `options.cov2` も hidden にし、cov1 のみの経路に限定する。 |
| 20 | tests/coxph.js | 中 | 式 | `tests-1.json` の coxph formula overload の `columnRoles` には `strata` の formula-call-argument role があるが、binding template は `Surv({time}, {event}) ~ {covariates}` のみで strata slot がない。層別 Cox モデルを通常の共変量として入れると別のモデルになり、strata の列を正しい形で選択できない。 | strata term を任意に追加できる formula 枠、または層別用 overload を用意する。任意 term を安全に表現できない場合は、未対応であることを明記する。 |
| 21 | tests/coxphResiduals.js | 中 | 列 | `tests-1.json` の `options.collapse` は boolean または各行の group labels 配列。後者はデータ列の値で渡せるが、binding は `models.fit` のみで列マッピングがないため、残差を群単位にまとめる利用法をフォームから指定できない。 | `columns['options.collapse'] = 'values'` を追加し、fit の cluster を使う boolean 経路も残す。 |
| 22 | tests/free1way.js | 中 | 形 | `tests-2.json` の free1way sig-01 は `options.mu` (帰無仮説の群別シフト) と `options.MPL_Jeffreys` (Jeffreys 事前分布による罰則) を optional union-input として提供。binding は両方を hidden にしているが、どちらも関数やネストした object ではなく、数値/配列または boolean/数値の単純な値で、CHATGPT_BULK の unsupported widget 一覧にも generic union-input は含まれない。特に MPL_Jeffreys を選べないのは推定法の選択肢を失う。 | 両項目を hidden から外し、union-input の自由入力として表示する。 |
| 23 | tests/kwAllPairsDunnTest.js | 中 | hidden | `tests-2.json` の `options.pAdjustMethod` は union-input で、名前付き調整法のほか `pAdjust` 関数も受ける。Conover 版 binding は同じ欄を hidden にしているが、Dunn 版は表示したまま。関数を受ける optional union-input を表示するのは CHATGPT_BULK の hidden 規則と不整合。 | `hidden: ['options.pAdjustMethod']` を追加する。 |

| 24 | mixed/clmm.js | 中 | 列 | `mixed-1.json` の clmm sig-01 の任意欄 `options.weights` は union-input で、help は「Non-negative case weights, or the name of a data column」と説明する。現 binding は式の枠だけを定義し、この欄を列に結び付けていないため、行ごとのケース重みをデータ列から指定できない。glmer/coxme では同種の重み欄を `values` でマッピングしている。 | `columns['options.weights'] = 'values'` を追加する。 |
| 25 | distributions/distSummary.js | 中 | その他 | `distributions-1.json` の distSummary sig-01 は `params?: Record<string, number | undefined>` を受け、help は選択した分布に応じた名前付き数値パラメータを指定できると説明する。binding は `hidden: ['params']` としており、分布名は選べても平均・分散・中央値・歪度・尖度を求める分布パラメータを変更できない。これは関数・行列・入れ子 object ではない単純な数値 record で、CHATGPT_BRIEF の hidden 条件に該当しない。 | `hidden` から `params` を外し、record-input を表示する。 |
| 26 | distributions/setWarningHandler.js | 中 | 形 | `distributions-1.json` の `setWarningHandler` sig-01 は必須 `handler: WarningHandler \| null` を受け、help は警告を受け取る関数または `null` を指定すると説明する。binding は overload をそのまま表示するが、現行 `GeneratedForm.vue` は `union-input` を汎用テキスト欄として描き、JSON として `null` は入力できても JavaScript callback/function は入力できない。したがって警告ハンドラーを設定する本来の用途を生成フォームから実行できず、null による解除しかできない。 | callback を設定できる UI がない限り、この overload を分析カタログから外す (または `null` による解除専用として扱うことを明示する)。 |
| 27 | tests/timepoints.js, tests/timeROC.js, tests/survfitCoxph.js, tests/seSpPPVNPV.js | 中 | 列 | `tests-4.json` で `timepoints.times` は「Evaluation times」、`timeROC.options.times` は「Evaluation times (required; used as given)」、`survfitCoxph.options.times` は「Times at which to read the curves」、`seSpPPVNPV.options.times` は「Evaluation times」と説明される。いずれも解析対象者ごとの観測時間ではなく、曲線を評価・出力する時点を指定する数値パラメータである。それにもかかわらず binding は4関数とも `columns: ... 'values'` としており、データ列から選ばせる。これは CHATGPT_BULK §2 の「人が数を打つ欄 (確率・分位点・パラメータ・回数・閾値など) は何も書かない」に反する。 | 4関数とも `times` の列マッピングを外し、配列入力欄で評価時点を直接指定できるようにする。 |


| 28 | tests/gTest.js | 中 | 形 | `tests-2.json` の gTest sig-01 の `x` は度数ベクトルまたは行列形式の分割表を受ける union-input。binding は `columns.x: 'values'` のみで、ベクトルの適合度検定には使えるが、行列の分割表による独立性検定を列データから構成する経路がない。 | ベクトル形式と行列形式を別 overload として提示し、行列形式には `columns.x: 'matrix'` を設定する。 |
| 29 | causal/moderatedMediation.js | 中 | 列 | `causal-1.json` の moderatedMediation sig-01 では `options.treat` と `options.mediator` が必須 text-input で、それぞれ処置変数・媒介変数の列名を指定する。binding は `options.moderator: 'name'` のみ設定し、treat/mediator の列名マッピングがないため、両方を手入力する必要がある。 | `columns['options.treat'] = 'name'` と `columns['options.mediator'] = 'name'` を追加する。 |
| 30 | tests/ranktest.js | 中 | モデル | `tests-3.json` の ranktest sig-01 は `x: readonly number[] | RmaResult` を受け、help も「estimates, or an `rma` fit without moderators」と明記する。binding は `columns.x: 'values'` のみで、`models.x` に `rma` がないため、既存のメタ解析結果を直接渡す経路が欠ける。 | `models: { x: ['rma'] }` を追加する。 |
| 31 | tests/ranktest.js | 中 | 列 | `tests-3.json` の ranktest sig-01 の `options.sei` は標準誤差の配列を受ける任意 `array-input`。binding は `options.vi` を `values` に結び付ける一方、単純な数値配列である `options.sei` を hidden にしており、標準誤差を持つ研究データを列から指定できない。 | `hidden` から `options.sei` を外し、`columns['options.sei'] = 'values'` を追加する。 |
| 32 | tests/regtest.js | 中 | モデル | `tests-3.json` の regtest sig-01 は `x: readonly number[] | RmaResult` を受け、help は研究効果量または fitted meta-analysis model と説明する。binding は `columns.x: 'values'` のみで、`models.x` に `rma` がないため、既存の `rma` 結果を使う経路が欠ける。 | `models: { x: ['rma'] }` を追加する。 |
| 33 | tests/rma.js | 中 | モデル | `tests-3.json` の rma sig-01 の `yi` は `readonly number[] | EscalcResult` を受け、help は「Study effect estimates, or the result of `escalc`」と明記する。binding は `columns.yi: 'values'` のみで、`models.yi` に `escalc` がないため、効果量計算の結果をそのままメタ解析へ渡す接続が欠ける。 | `models: { yi: ['escalc'] }` を追加し、`escalc` の結果を選択できるようにする。 |

| 34 | tests/predict.js | 中 | 形 | `tests-3.json` の predict sig-01 は `newdata` に MatrixInput / Sample / DataFrame を許し、formula fit では formula の元変数を持つ DataFrame を渡すと factor・poly・scale・ns・offset 等の formula 呼び出しを学習時の状態で再評価できる。binding は `columns.newdata: 'matrix'` のみで、データフレーム経路がなく、factor/変換項を含む formula fit の予測で元変数を選択する自然な方法を欠く。 | matrix 経路を残しつつ、formula fit 向けに DataFrame を指定できる別 overload / control を用意する。 |

| 35 | tests/moodTest.js | 中 | overload | `tests-3.json` の moodTest sig-01 は数値の標本 x/y を受ける単純な 2 標本形式で、両方とも列の値 (`values`) から渡せる。binding は formula/data-frame-picker の sig-02 だけを表示しており、直接 2 標本を比較する supported overload を落としている。 | sig-01 を追加し、`columns: { x: 'values', y: 'values' }` を指定する。 |


| 36 | tests/pageTest.js | 中 | overload | `tests-3.json` の pageTest には、blocks×treatments の行列を受ける sig-01 (`array-input`) と、long-form の x/groups/blocks を受ける sig-02 (数値 vector + 2 つの label 配列) があり、どちらも `matrix` / `values` mapping で構成できる。binding は formula/data-frame-picker の sig-03 のみで、2 つの supported overload を落としている。 | sig-01 に `columns.y: 'matrix'`、sig-02 に `columns: { x: 'values', groups: 'values', blocks: 'values' }` を指定して追加する。 |
| 37 | tests/polychor.js | 中 | overload | `tests-3.json` の polychor sig-02 は必須 `table` が `array-input` の度数行列で、options は checkbox 2 個の通常 group。列から `columns.table: 'matrix'` で渡せるが、binding は x/y の sig-04 だけを表示している。sig-01/sig-03 は required composite-input なので対象外でよい。 | sig-02 を追加し、`columns.table: 'matrix'` を指定する。 |
| 38 | tests/poissonTest.js | 高 | 列 | `tests-3.json` の poissonTest の `x` はイベント数 1 個または 2 群比較用の `[count1, count2]`、`options.T` も各 count に対応する 1 個または 2 個の時間基準。binding は両方を `'values'` にして任意行数のデータ列を渡すため、通常のデータセットでは 1/2 要素という契約に合わず、CHECKS の「incorrect length of x」と整合する。これらは観測行ごとのデータ列ではなく、集計済みの数値パラメータ。 | `columns.x` と `columns['options.T']` を外し、数値/配列の手入力欄として残す。 |
| 39 | tests/pairwisePropTest.js, pairwiseTTest.js, pairwiseWilcoxTest.js | 中 | hidden | 3 関数の optional `options.pAdjustMethod` は union-input で、文字列の調整法に加えて `pAdjust` 関数も受ける。Conover / Dunn / many-one の各 pairwise binding は同種の function union を hidden にしているが、この 3 binding は表示したまま。CHATGPT_BULK の optional function union-input の扱いと不整合。 | 3 binding とも `hidden: ['options.pAdjustMethod']` を追加する。 |
| 40 | tests/omega.js | 中 | hidden | `tests-3.json` の `options.covmat` は optional `array-input` の相関/共分散行列で、行列を直接入力する supported widget。binding はこれを hidden にしているが、CHATGPT_BULK の hidden 対象は unsupported widget や function / nested object の union・record input であり、array-input の行列を一律に隠す根拠はない。これにより `x = null` と事前計算済み covariance matrix を使う経路が失われる。 | `hidden` から `options.covmat` を外す。 |
| 41 | smoothing/ksmooth.js | 中 | 列 | `smoothing-1.json` の sig-01 の `options.xPoints` は「Evaluation points」で、`nPoints`・`rangeX` を置き換える評価グリッドの数値配列。観測ごとの値ではなく利用者が指定する評価位置なのに、binding は `columns['options.xPoints']: 'values'` として元データ列を流用する。列の行数・順序が評価グリッドの意図と一致する保証がなく、CHATGPT_BULK §2 の数値パラメータを列にしない原則と不整合。 | `options.xPoints` の列マッピングを外し、評価点配列を直接入力する欄にする。 |
| 42 | smoothing/splineDesign.js | 中 | 列 | `smoothing-1.json` の sig-01 の `knots` は「Non-decreasing knot sequence defining the B-spline basis」であり、観測行ごとのデータではなく基底を定義するノット列。binding は `columns.knots: 'values'` として一般のデータ列を渡すため、ノットの非減少条件・基底の境界構造を利用者が意図して指定できない。 | `columns.knots` を外し、ノット列を直接入力する欄にする。 |
| 43 | emmeans/emmConfint.js, emmeans/emmSummary.js, emmeans/emmTest.js, emmeans/regrid.js | 中 | 列 | `emmeans-1.json` の各 sig-01 の `options.sigma` はバイアス補正に使う誤差 SD で、grid の各行に対する値を受ける (emmConfint は「one value or one per row」、regrid も「one value or one per row」)。しかし binding は4関数とも `columns['options.sigma']: 'values'` として現在の解析データの列を渡す。入力元データの行と推定周辺平均 grid の行は一般に対応しないため、同じ長さであっても別の行の SD を割り当てるおそれがある。 | `options.sigma` の列マッピングを外し、単一値または grid 行順の値配列を直接指定させる。 |
| 44 | emmeans/emmeans.js | 中 | モデル | `emmeans-1.json` の sig-01/sig-02/sig-03 の `object` は「fitted model、`emmprep` の結果、または grid (`refGrid`・以前の結果)」を受ける。binding の `models.object` は `lm`・`aov`・`glm`・`manova`・`lmer`・`glmer`・`clm`・`clmm`・`polr`・`coxph`・`coxme` のみで、`emmprep`、`refGrid`、既存の `emmeans` / `emtrends` / `contrast` / `pairs` / `regrid` の結果が候補にない。したがって、メタ解析の `emmprep` 経由やグリッドから別の marginal means を計算する連鎖利用ができない。 | `models.object` に `emmprep`、`refGrid`、`emmeans`、`emtrends`、`contrast`、`pairs`、`regrid` を追加する。 |


| 45 | emmeans/emmprep.js, emmeans/refGrid.js, emmeans/emmeans.js, emmeans/emtrends.js, emmeans/contrast.js, emmeans/pairs.js, emmeans/regrid.js | 中 | モデル | これらの結果オブジェクトは他の emmeans 関数の `models` に実際に列挙されている (refGrid/emtrends/jointTests が emmprep、contrast/pairs/regrid が refGrid・emmeans・emtrends 等を受ける)。しかし各 binding に `fits: true` がない。CHATGPT_BRIEF の「他の関数の models に名前が出てくるのに fits がない関数を探す」という基準に該当し、モデル選択 UI で結果を後続関数へ渡せない可能性が高い。 | 7 関数に `fits: true` を付け、model-result-picker で中間結果を選択できるようにする。 |

| 46 | tests/powerFree1wayTest.js, rfree1way.js | 中 | hidden | `tests-3.json` の optional `options.prob` は、単一ブロックの確率 vector またはブロック別の nested probability matrix を受ける `union-input`。後者は matrix/nested array であり、optional union-input の hidden 規則に該当するが、両 binding は表示したままにしている。 | `hidden: ['options.prob']` を追加する。 |
| 47 | tests/propTest.js | 中 | 形 | `tests-3.json` の propTest sig-01 の `x` は成功数 vector だけでなく、各群の成功/失敗数を並べた度数行列も受ける union-input。binding は `columns.x: 'values'` と `columns.n: 'values'` の vector 経路のみで、行列形式の 2×2 表をデータ列から構成する経路がない。gTest と同様、分割表を使う検定形をフォームから選べない。 | vector 形式と matrix 形式を別の binding overload として提示し、行列形式は `columns.x: 'matrix'`、`n` は省略する。 |

| 48 | tests/quadeTest.js | 中 | overload | `tests-3.json` の Quade sig-01 は blocks×treatments の数値行列を受ける `array-input`。行がブロック、列が処置という明確な matrix 形で、`columns.y: 'matrix'` で渡せるが、binding は formula/data-frame-picker の sig-02 だけを表示している。 | sig-01 を追加し、`columns.y: 'matrix'` を指定する。 |

| 49 | tests/roc.js | 中 | overload | `tests-4.json` の roc sig-01 は response vector と predictor vector の直接入力形式で、response はラベル値、predictor は数値列。両方とも `values` mapping で列から渡せるが、binding は formula/data-frame-picker の sig-02 だけを表示している。sig-03 は必須 object-editor なので対象外でよい。 | sig-01 を追加し、`columns: { response: 'values', predictor: 'values' }` を指定する。 |
| 50 | tests/rocTest.js | 中 | overload | `tests-4.json` の rocTest sig-02 は response と 2 本の predictor の vector を受ける直接形式で、すべて `values` mapping で渡せる。binding は既存 ROC model 2 個を選ぶ sig-01 のみで、直接 2 標本を比較する supported overload を落としている。 | sig-02 を追加し、`columns: { response: 'values', predictor1: 'values', predictor2: 'values' }` を指定する。 |
| 51 | tests/rmaMv.js | 中 | hidden | `tests-4.json` の optional `options.dist` は距離構造の指定で、文字列の距離名のほか距離行列も受ける `union-input`。binding は `options.R` の record-input は hidden にしている一方、行列 branch を含む `options.dist` は表示したまま。optional union-input に matrix を含む場合の hidden 規則と不整合。 | `hidden` に `options.dist` を追加する。 |
| 52 | tests/scheffePostHoc.js | 中 | hidden | `tests-4.json` の optional `options.contrasts` は levels×contrasts の行列だが widget は `array-input`。GeneratedForm は array-input を JSON 配列として編集でき、CHATGPT_BULK の hidden 対象である matrix-picker / nested object の union・record input ではない。binding が hidden にしているため、全ペア以外の任意 contrast を指定できない。 | `hidden` から `options.contrasts` を外す。 |
| 53 | tests/rmaMv.js | 中 | 形 | `tests-4.json` の sig-01 で必須 `V` は study ごとの標本分散 vector、または k×k の標本誤差 covariance matrix を受ける union-input。binding の `columns.V: 'matrix'` は複数列選択から行×列行列を作るため、study ごとの分散 vector を渡す経路が失われる。 | vector 形式を使える別 control / overload を設けるか、単一列を vector として渡せるようにする。 |
| 54 | tests/step.js, tests/stepAIC.js | 中 | hidden | `tests-4.json` の両 sig-01 の optional `options.scope` は、formula string または `{ lower, upper }` の nested object を受ける union-input。binding はこの欄を表示しているが、CHATGPT_BULK の optional union-input のうち nested object を含むものは hidden にする決まりに該当する。 | 両 binding に `hidden: ['options.scope']` を追加する。 |
| 55 | tests/rma.js, tests/rmaGlmm.js, tests/rmaMv.js | 中 | 形 | 各 metadata の `options.mods` は formula (with data)・numeric vector・matrix を受ける union-input。binding は3関数とも `columns['maybeOptions.mods']` または `columns['options.mods'] = 'matrix'` を指定し、GeneratedForm では該当欄が matrix の複数列 picker に固定される。formula なら扱えるカテゴリ moderator や交互作用、data を使う式指定ができず、より表現力の高い supported path を失っている。 | formula 形式を優先する別 overload/control を用意し、matrix 形式も必要なら選択可能な別経路として残す。 |
| 56 | tests/survfitCoxph.js | 中 | 形 | sig-02 の `options.newdata` は metadata で `data-frame-picker` (formula fit の変数を持つ DataFrame) だが、binding は `columns['options.newdata']: 'matrix'` を指定する。GeneratedForm はこの mapping により DataFrame 全体ではなく列選択から行列を作るため、factor・式変換を含む Cox formula fit の newdata 契約と型が合わない。sig-01 の `newdata` は array-input の共変量プロフィール行列なので matrix mapping が適切だが、sig-02 には適用できない。 | sig-02 の `options.newdata` mapping を外し、data-frame-picker から現在の DataFrame を渡す。sig-01 の matrix mapping は残す。 |
| 57 | tests/tmerge.js | 中 | widget | `tests-4.json` の必須 `data1` と `data2` はそれぞれ別の DataFrame (base data と time-dependent operation data) を受ける `data-frame-picker`。しかし GeneratedForm の `data-frame-picker` は現在の dataset を自動で渡すだけで、別々の DataFrame を選ぶ UI ではない。両欄に同じ dataset が渡るため、別表を使う通常の tmerge workflow をフォームで構成できない。 | 2 つの DataFrame を個別に選択できる picker がない限り、この overload を対象外にするか、複数データセット入力に対応する。 |
| 58 | tests/tmergeCounts.js | 中 | モデル | `tests-4.json` の必須 `x` は `tmerge` が返した DataFrame で、tmerge 操作履歴属性を読む。binding は `data-frame-picker` のみで、GeneratedForm では現在の dataset が渡されるため、直前の `tmerge` 結果を model-result-picker 等で選択する経路がない。CHECKS の属性欠如は通常の合成 DataFrame を渡した結果だが、現行 binding のままでは tmerge の出力を続けて集計する想定利用もフォームから指定できない。 | DataFrame の分析結果を選択できる result picker を用意するか、tmerge 結果を current dataset に引き継ぐ明示的な workflow を追加する。 |
| 59 | timeseries/whiteTest.js | 低 | 名称 | 英語 title は “White test for neglected nonlinearity” だが、日本語 title の「非考慮非線形性」は日本語として不自然で、検定対象も読み取りにくい。terms の「非線形性」「White検定」は適切なので title のみ整える。 | 「未考慮の非線形性に対する White 検定」などに変更する。 |
| 60 | tests/coxph.js | 中 | hidden | `tests-1.json` の optional `options.init` は初期回帰係数の数値 vector を受ける `array-input`。binding は `options.tt` (callback)・`options.contrasts` (record) と一緒に hidden にしているが、`options.init` は単純な数値配列であり、CHATGPT_BULK の hidden 条件に当たらない。初期値を指定して収束を調整する supported path が隠れている。 | `hidden` から `options.init` だけを外し、callback と contrasts は hidden のままにする。 |
| 61 | tests/friedmanTest.js, tests/frdAllPairsConoverTest.js, tests/frdAllPairsNemenyiTest.js, tests/frdManyOneNemenyiTest.js | 中 | overload | 各 metadata に blocks×treatments/groups の行列を受ける `array-input` overload (friedmanTest sig-01、frd 系 sig-01) があるが、binding は long-form vector または formula の overload だけを表示している。行列は `columns.y: 'matrix'` で現在のデータ列から構成できるため、CHATGPT_BULK の supported matrix mapping に該当する。 | 各 binding に matrix overload を追加し、`columns.y: 'matrix'` を指定する。 |
| 62 | tests/mcnemarTest.js | 中 | overload | `tests-2.json` の sig-01 の `x` は対応標本 vector だけでなく、正方度数表 (array of rows) も受ける。binding は `columns.x: 'values'` と `columns.y: 'values'` の paired-sample 経路のみで、事前集計済みの McNemar/Bowker 度数表を `columns.x: 'matrix'` で渡す経路がない。 | matrix 入力用の binding overload を追加し、`columns.x: 'matrix'` を指定して `y` を省略する。 |
| 63 | tests/ssizeEpiInt.js | 中 | widget | `tests-4.json` の sig-01 は必須 `covariates: EpiIntCovariates` を受け、help は `{ p, G, rho2 }`、`{ p00, p01, p10, p11 }`、`{ mya, myb, myc, myd }` の nested object 形状を指定する。binding はこの必須 union-input をそのまま表示し、現行フォームでは JSON object の手入力が必要となる。これは同じ構造の `powerEpiInt` と同様、CHATGPT_BULK の required union-input object の除外条件に該当する。 | この overload は対象外に戻すか、構造化入力 UI が用意されるまで表示しない。 |
| 64 | tests/Anova.upper.js, tests/aovSummary.js, tests/cuminc.js, tests/escalc.js | 中 | モデル | これらの binding は `fits: true` がないが、出力は他関数の `model-result-picker` で実際に要求される。Anova / aovSummary は `epsilonSquared`・`etaSquared`・`omegaSquared` の `AnovaEffectSizeModel` 候補、cuminc は `timepoints.fit` の `CumincResult` 候補、escalc は `rma.yi` の `EscalcResult` 候補である。fits がないため、後続関数の picker にこれらの結果が出ない。 | 4 binding に `fits: true` を付ける。escalc については指摘 #33 の `models.yi: ['escalc']` も併せて必要。 |
| 65 | tests/frdAllPairsConoverTest.js | 中 | hidden | `tests-2.json` の optional `options.pAdjustMethod` は `"single-step"` または `pAdjust` の調整法を受ける union-input で、関数による p 値調整も許す。binding はこの欄を表示したままにしており、同じ `ConoverTestOptions` を使う `kwAllPairsConoverTest` / `kwManyOneConoverTest` では hidden にしている扱いと不整合。 | `hidden: ['options.pAdjustMethod']` を追加する。 |
| 66 | tests/metareg.js, tests/predictRma.js | 中 | モデル | `tests-3.json` の metareg は moderator matrix から `RmaResult` を返すメタ回帰 fit だが、binding に `fits: true` がない。また predictRma の `object: RmaResult` は `models.object: ['rma']` のみで、metareg の結果を受け取る候補に含めていない。メタ回帰で推定した moderator 効果を新しい moderator 値で予測する自然な連鎖がフォームから選べない。 | metareg に `fits: true` を付け、predictRma の `models.object` に `metareg` を追加する (実行時の RmaResult 互換性を確認したうえで)。 |




## CHECKS.md の実行検査 62 件と静的パス検査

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
| getInitial sig-01 | バインディングの誤り | self-starting model 項を要求する関数に、通常の `response ~ predictors` template を与えている。上の指摘 #6。 |
| glm sig-01 | 合成データ | `tests-2.json` の formula control は `semanticRole: success-count` / `acceptedScales: count` を指定する一方、`columnRoles` の response は continuous・binary・count・nominal を許す。検査用データには count 尺度の応答がなく、連続 y を割り当てた呼び出しは control の尺度条件を満たさない。formula/column mapping の失敗を示す証拠ではない (metadata の尺度指定の不整合は別途確認事項)。 |
| glmer sig-01 | 合成データ | 検査は Gaussian identity を指定し、実装は線形混合モデルには lmer を使うよう警告する。formula/column mapping の誤りを示すものではない。 |
| holtWinters sig-01 | 合成データ | 季節成分の推定には周期が 1 より大きく、複数周期を含む系列が必要。検査データは既定 frequency=1 で季節成分なし/周期不足。 |
| isoMDS sig-01 | 合成データ | 正方非類似度行列が必要。検査用行列は一般の観測×変数行列。 |
| kappa2 sig-01 | 合成データ | 2 評定者の評定を列にした n×2 行列が必要。検査データはこの形でない。 |
| lda sig-03 | 合成データ | 検査用データでは一部変数が群内で定数となり、LDA の共分散推定条件を満たさない。 |
| loglm sig-01 | バインディングの誤り | formula の group-role 列名と `columns.data: 'matrix'` が作る数値行列の次元名が整合せず、g2 が table dimension にない。上の指摘 #8。 |
| match sig-01 | 合成データ | 処置指標は boolean として要求され、検査用の 0/1 数値列は実装の型要件に一致しない。 |
| mcnemarTest sig-01 | 合成データ | 対応する 2 標本は同じ 2 水準以上のカテゴリが必要。連続列はカテゴリの対応構造を満たさない。 |
| metabin sig-01 | 合成データ | 成功数は各群の総数以下。独立した連続数値列はこの制約を保証しない。 |
| metacor sig-01 | 合成データ | 相関係数は [-1, 1]。検査用連続列はこの範囲を保証しない。 |
| netposet sig-01 | 合成データ | 順位行列の要素は [0, 1]。検査用一般数値行列は値域が不適合。 |
| nls sig-01 | バインディングの誤り | 通常の `response ~ predictors` 式には非線形パラメータがなく、`options.start` も hidden。CHECKS の free parameters がないという失敗と整合。上の指摘 #7。 |

| pairwisePropTest sig-01 | 合成データ | 成功数 x は試行数 n 以下。独立した連続数値列の組合せでは制約を保証しない。 |
| paretoChart sig-01 | 合成データ | `names` はカテゴリラベルの文字列配列であり、`columns.names: 'values'` はカテゴリ列の値を渡す指定として正しい。検査用データには文字列ラベル列がなく、数値列を割り当てた場合の型エラーと考えられる。`'names'` はデータ列名を渡すため、ここでは誤った修正になる。 |
| periodicSpline sig-01 | 合成データ | x と y は対応する数値系列として列マッピングされている。CHECKS の失敗は入力 x の範囲が指定/default period を超えたことによるドメイン制約違反で、列の渡し方の誤りを示さない。 |
| pivotWider sig-01 | 合成データ | namesFrom の既定列 `name` が検査用データにない。binding は列名を選ぶ指定で、metadata の列名引数と整合する。 |
| poissonTest sig-01 | バインディングの誤り | `x` は 1 または 2 群の集計イベント数、`options.T` は各群の集計曝露時間であり、観測行ごとの標本列ではない。binding が任意行数のデータ列を `values` で渡すため、CHECKS の長さエラーは列の扱いの誤りと整合する。上の poissonTest 指摘を参照。 |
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
| qcc sig-01 | バインディングの不備 (中) | 既定 xbar は群ごとのサブグループ行列を必要とするが、現 binding は単一列ベクトルのみ。CHECKS の失敗はこの入力形と既定 chart の不整合を示す。上の指摘 #2。 |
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
| weightit sig-01 | 合成データ | 処置指標 tr は二値/boolean。検査用 0/1 数値列が実装の型要件に一致しない。 |
| wilcoxTOST sig-01 | 合成データ | 同等性境界は利用者が指定する数値パラメータ。検査呼び出しが境界を渡していない。 |
| wpCorrelation sig-01 | 合成データ | n/r/power/alpha のうち 1 つを未知量として残す検出力計算。検査側の一律入力が不適合。 |
| zTest sig-01 | 合成データ | 2 標本時の sigmaX/sigmaY は利用者が指定する既知標準偏差。検査呼び出しが必要な数値パラメータを渡していない。y は任意なので 1 標本形式も排除されない。 |

`paretoChart` は再検証の結果「合成データ」とし、以前のバインディング誤りという分類を撤回。`nls` と `loglm` は上の指摘 #10・#9 のとおりバインディングの誤り。62 件は分類済みだが、ほかの項目も引き続き根拠を再確認する。

## 対象外の見直し

| 関数 | 判断 | 書ける形 |
|---|---|---|
| 対象外 68 件 | 再評価済み | 77 件のうち 9 件は matrix / formula / models で実現できる候補として下記に分離。残る 68 件は CHATGPT_LOG の理由と metadata を照合し、現行ルール上は対象外妥当と判断。 |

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
| mjca | 対象外妥当 (N2) | 必須 input がカテゴリデータ表を受ける object-editor。 |
| princomp | 対象外妥当 (N2) | 必須 x が matrix-picker。 |
| princompPredict | 対象外妥当 (N2) | 必須 newdata が vector-or-matrix-picker。 |
| princompSummary | 条件付き候補 | 必須 fit は model-result-picker のみ。`models: { fit: ['princomp'] }` で指定可能。princomp の生成 binding は別途必要。 |
| promax, varimax | 対象外妥当 (N2) | 必須 x が因子負荷量行列を受ける matrix-picker。 |
| mle | 対象外妥当 (N2) | 必須 minuslogl callback と options.start が object-editor。 |
| mleConfint, mleProfile, mleSummary | 条件付き候補 | 必須 fit は model-result-picker のみ。`models: { fit: ['mle'] }` で指定可能。mle の生成 binding は別途必要。 |
| negativeBinomial | 対象外妥当 (N1) | glm family specification を返す補助関数で、単独のデータ分析ではなく、現行 Studio の glm family 欄へ結果を接続する経路もない。 |
| nknotsSmspl | 対象外妥当 (N1) | 観測データを分析せず、n から内部 knot 数を返す数値補助関数。 |
| binomTest | 対象外妥当 (N2) | 必須 x が number-or-count-pair-input。 |
| chisqTest | 対象外妥当 (N2) | 両 overload の必須 x が numeric-vector-or-matrix-input。 |
| fisherTest | 対象外妥当 (N2) | 必須 x が contingency-table-input。 |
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

### 対象外から戻す候補 (9)

| 関数 | 判断 | 書ける形 |
|---|---|---|
| boschlooTest | 対象外の誤り | `columns.table: 'matrix'`。2×2 度数表。 |
| diagnosticTests | 対象外の誤り | `columns.table: 'matrix'`。2×2 度数表。 |
| goodmanKruskalGamma | 対象外の誤り | `columns.table: 'matrix'`。順序分類の度数表。 |
| lblTest | 対象外の誤り | `columns.table: 'matrix'`。二分類の度数表。 |
| oddsRatio | 対象外の誤り | `columns.table: 'matrix'`。2×2 度数表。 |
| stuartMaxwellTest | 対象外の誤り | `columns.table: 'matrix'`。正方度数表。 |
| manova | 対象外の誤り | `fits: true`。式 `cbind({response1}, {response2}) ~ {predictors}`。response slots は role なし、predictors は role `predictor`。 |
| manovaSummary | 対象外の誤り | `models: { fit: ['manova'] }`。 |
| seContrast | 対象外の誤り | `models.fit: ['lm', 'aov']` と `columns.contrast: 'matrix'`。 |

## 最終確認

- 全分野のレビュー項目 1〜6 を完了。全 binding と metadata の対応、overload、columns、models、hidden、formula、category を確認した。
- tests は 270 binding を確認。CHECKS 62 件は全件分類済みで、未確定項目は残していない。
- 対象外 77 件は `FUNCTIONS.md` と照合し、68 件の除外理由と 9 件の復帰候補を再評価。77 件すべての名称が一致し、追加候補は見つからなかった。9 件は復帰候補として記録しただけで、binding 自体は変更していない。
- 7 の名称・検索語・category は目立つ項目を確認。大半は適切で、`timeseries/whiteTest.js` の日本語 title のみ改善候補として指摘 #59 に記録した。
- tests の最終クロスチェックで、coxph の数値初期値 hidden (#60)、Friedman 系 matrix overload の欠落 (#61)、McNemar の度数表 overload の欠落 (#62)、ssizeEpiInt の必須 nested union-input (#63)、後続 model picker に必要な fits の欠落 (#64) を追加。
- 追加クロスチェックで、Friedman 系の Conover binding における関数型 p 調整欄の hidden 漏れ (#65) を記録。
- 追加で、metareg が返す RmaResult を predictRma へ渡せないモデル連鎖 (#66) を記録。
- 指摘は計 66 件 (高 9 / 中 56 / 低 1)。CHECKS・対象外・名称/検索語の再確認を含め、レビュー記録を整理した。
- 変更対象は `docs/rstats-ui/REVIEW.md` のみ。実装ファイル・metadata・binding は変更していない。テストも実行していない。
