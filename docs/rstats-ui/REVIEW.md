# 生成フォームのバインディングのレビュー

## 状況

このファイルは継続作業中の記録です。全分野の 1〜6 はまだ完了していません。未確認のファイル・指摘を「問題なし」とは扱っていません。テストは実行していません。

| 見た分野 | 指摘の数 (高 / 中 / 低) | 最後に見たファイル |
|---|---:|---|
| tests (手本・CHECKS 対象を中心に確認) | 2 / 2 / 0 | tests/zTest.js |
| descriptive (CHECKS 対象と関連ファイルを再確認) | 3 / 1 / 0 | descriptive/subset.js |
| regression (CHECKS 対象を確認) | 1 / 0 / 0 | regression/getInitial.js |
| mixed | 未確認 | — |
| multivariate (抜き取り確認) | 0 / 0 / 0 | multivariate/lda.js |
| timeseries (CHECKS 対象を中心に確認) | 0 / 0 / 0 | timeseries/runsTest.js |
| smoothing (抜き取り確認) | 0 / 0 / 0 | smoothing/splineDesign.js |
| causal (CHECKS 対象を中心に確認) | 0 / 0 / 0 | causal/weightit.js |
| emmeans | 手本のみ確認 | emmeans/emmeans.js |
| distributions | 未確認 | — |

## 指摘

| # | ファイル | 重さ | 種類 | 内容 | 直し方の案 |
|---:|---|---|---|---|---|
| 1 | descriptive/split.js | 高 | 形 | `descriptive-1.json` の `split` sig-02 は `x: Float64Array`、sig-03 は `x: readonly T[]` を受ける。一方、両 overload の `x` control は `data-frame-picker` であり、バインディングは `f` しか列マッピングしていない。そのため Studio はデータフレーム全体を `x` に渡し、CHECKS.md の「x (expected array, got object)」と一致する。sig-01 は `x: DataFrame` なので現在の扱いでよい。 | sig-02・sig-03 では `x` を列の値として選べるようにし、`columns.x: 'values'` を指定する。sig-01 の `x` はデータフレームのままにする。 |
| 4 | descriptive/qcc.js | 高 | 列 | `descriptive-1.json` の `qcc` sig-01 は `data: QccData`。help は「1 グループにつき 1 値、または 1 グループにつき 1 行」とし、既定 chart type は xbar。現在の `columns.data: 'values'` は単一列のベクトルしか渡さず、既定の xbar が必要とするサブグループ行列を列選択から構成できない。CHECKS の xbar エラーと整合する。なお xbar.one のベクトル形は利用可能なため、単純な置換では両方の使い勝手を損なう。 | `data` に行列を渡す `'matrix'` の選択肢を含める方法を検討する。Studio の単一 overload でベクトルと行列をどう提示できるかを確認し、必要ならメタデータ側の overload 分割を検討する。 |
| 5 | descriptive/subset.js | 中 | 列 | `descriptive-1.json` の `subset` sig-01 では `options.select` は「保持する列名の配列」。現在のバインディングは `keep` のみを `values` で列マッピングし、`options.select` をマッピングしていない。列名を手入力する必要があり、列選択 UI の利点を生かせていない。CHECKS の失敗は `keep` に数値列を割り当てた合成データの型不一致であり、この指摘とは別。 | `columns['options.select'] = 'names'` を追加する。 |
| 6 | tests/poissonTest.js | 高 | 列 | `tests-3.json` の `poissonTest` sig-01 は `x: number | readonly number[]` (1 件または 2 件のイベント数) と `options.T` (対応する 1 件または 2 件の曝露時間) を受ける。help も `[count1, count2]` と明記する。これらは観測ごとの標本列ではなく、1 標本/2 標本の少数の集計パラメータであるため、`columns.x` と `columns.options.T` に `'values'` を指定するとデータ列全体 (例: 15 行) が渡り、CHECKS の「incorrect length of x」と整合する。 | `x` と `options.T` の列マッピングを外し、数値/配列の手入力欄として提示する。 |
| 7 | tests/zTest.js | 中 | 形 | `tests-5.json` の `zTest` sig-01 は `y?: Sample | ZTestOptions` とし、1 標本検定では `y` に options object を渡す形も許す。現在 `columns.y: 'values'` を指定しているため、`y` が第 2 標本列として固定され、1 標本形式で options を渡す経路が生成フォームから利用しにくい。 | 1 標本形式と 2 標本形式を UI 上で選択できるようにする。可能なら overload の分割または optional `y` の列マッピングを再検討する。 |
| 8 | regression/getInitial.js | 高 | 式 | `regression-1.json` の `getInitial` は self-starting model の式を要求する (help/description にも明記)。現在の template `{response} ~ {predictors}` は `y ~ x` の通常の線形式になり、自己開始型関数 (`SSlogis` 等) を含まないため、そのまま実行すると「formula needs a self-starting model」になる。CHECKS の失敗と一致する。 | template で self-starting model を選べるようにするか、通常の列枠では表現できないことを明示し、手入力で有効な `SS...` 式を指定できるフォーム設計にする。 |
| 2 | descriptive/qcc.js | 高 | 列 | `descriptive-1.json` の `qcc` sig-01 は `data: QccData` で、help は「1 グループにつき 1 値、または 1 グループにつき 1 行」と説明する。chart type を省略した既定は xbar で、行がサブグループを表す行列が必要。一方、バインディングは `columns.data: 'values'` のため単一列のベクトルしか列から渡せず、CHECKS.md の「a xbar chart needs one row per group」と整合する。少なくとも既定の xbar をデータ列から実行できる形が不足している。 | 行列の列選択を可能にする `'matrix'` の採用を検討する。ベクトルを使う xbar.one などとの両立方法は、overload の分け方を含めて決める必要がある。 |
| 3 | tests/glm.js | 中 | その他 | `tests-2.json` の glm sig-01 では `options.levels` は因子水準を指定する `advanced-object`。一方、`CHATGPT_BRIEF.md`・`CHATGPT_BULK.md` は `options.levels` を Studio が自動で扱うためバインディングに書かないと定めている。バインディングは `hidden` に `options.levels` を明示しており、決まりとの整合性を再確認する必要がある。 | `hidden` から `options.levels` を外し、自動処理に委ねる。 |
| 4 | tests/poissonTest.js | 高 | 列 | `tests-3.json` の poissonTest sig-01 は `x` を単一のイベント数、または 2 群比較用の `[count1, count2]` と定義し、`options.T` も単一値または 2 群分の時間基準と定義する。バインディングは両方を `'values'` にして任意のデータ列全体を渡すため、観測行ごとの長さの配列になり、CHECKS.md の「incorrect length of x」と一致する。これは標本データ列ではなく、集計済みの数値パラメータである。 | `columns.x` と `columns['options.T']` を外し、数値を手入力する欄として残す。 |

## CHECKS.md の 62 件の分類

| 関数 | 判断 | 理由 |
|---|---|---|
| split sig-02 | バインディングの誤り | `x` がベクトル型なのにデータフレーム全体が渡る。上の指摘 #1。 |
| split sig-03 | バインディングの誤り | `x` が配列型なのにデータフレーム全体が渡る。上の指摘 #1。 |
| qcc sig-01 | バインディングの誤り (高) | 既定の xbar が必要とする群ごとの行列を単一列ベクトルで渡せない。上の指摘 #4。 |
| subset sig-01 | 合成データ | `keep` は真偽値または null の配列、または行述語関数。検査用の連続数値列を割り当てた場合の型不一致であり、values マッピング自体は適切。`options.select` の未マッピングは別途指摘 #5。 |
| split sig-03 | バインディングの誤り | `x` が配列型なのにデータフレーム全体が渡る。上の指摘 #1。 |
| paretoChart sig-01 | 合成データ | `names` はカテゴリ名の文字列配列。`columns.names: 'values'` はデータ列の値を渡す指定として適切で、検査用データに文字列のカテゴリ列がないための型エラーと判断する。前回の「`'names'` に変更」という指摘は誤りとして撤回する。 |
| clogit sig-01 | 合成データ | `y` は症例を示す 0/1・1/2・真偽値でなければならず、検査用の連続値は条件を満たさない。共変量 `x` は行列、`strata` は列の値という指定自体は metadata と一致する。 |
| cochranQTest sig-01 | 合成データ | 必須の `y` はブロックを行、処置を列とする 0/1 行列。検査用データは二値行列の値域を満たさない。 |
| free1way sig-01 | 合成データ | `options.event` は打ち切りを表す真偽値配列。検査用データの 0/1 数値列では TypeScript の boolean 配列に合わない。欄を列から渡す判断は適切。 |
| glm sig-01 | 合成データ (暫定) | metadata は応答を数値とし、検査用の連続応答は binomial の成功数・二値応答としては不適合。既定 family と検査データの組合せを含めて追加確認が必要。 |
| kappa2 sig-01 | 合成データ | 2 評定者の評定を列方向に並べた n×2 行列が必要。検査用データはこの形式ではない。 |
| match sig-01 | 合成データ | 処置指標は論理値である必要があり、検査用の 0/1 数値列は実装が要求する型と一致しない。 |
| metabin sig-01 | 合成データ | 成功数は各群の総数以下でなければならない。検査用の独立した連続数値列にはこの制約がない。 |
| metacor sig-01 | 合成データ | 相関係数は [-1, 1] に入る必要がある。検査用の連続数値列はこの範囲を保証しない。 |
| mcnemarTest sig-01 | 合成データ | 対応する 2 標本は同じ 2 水準以上のカテゴリを持つ必要がある。検査用の連続列は各値が別水準になり条件を満たさない。 |
| netposet sig-01 | 合成データ | 順位行列の全要素は [0, 1]。検査用の一般数値行列は値域を満たさない。 |
| rmst2 sig-01 | 合成データ | `arm` は 0/1 の 2 群が必要。検査用の 3 群列では条件を満たさない。 |
| runsTest sig-01 | 合成データ | 検定対象はちょうど 2 種類の値を取る系列。検査用の連続値列はこの前提を満たさない。 |
| tmergeCounts sig-01 | 合成データ | `tmerge` が返したデータフレームに付く操作履歴を読む関数であり、通常の合成データフレームでは必要な属性がない。 |
| tTOST sig-01 | 合成データ | 同等性境界 `eqb` または上下限は利用者が指定するパラメータ。列マッピングの対象ではなく、検査用呼び出しが境界を与えていない。 |
| wilcoxTOST sig-01 | 合成データ | 同等性境界は利用者が指定するパラメータ。列マッピングの対象ではなく、検査用呼び出しが境界を与えていない。 |
| weightit sig-01 | 合成データ | 二値処置指標は論理値として渡す必要があり、検査用の 0/1 数値列は実装の型要件を満たさない。 |
| wpCorrelation sig-01 | 合成データ | 検出力計算は `n`・`r`・`power`・`alpha` のうち 1 つを未知量として残す必要がある。これらは列ではなく利用者が入力する数値パラメータで、検査用呼び出しの指定不足。 |
| poissonTest sig-01 | バインディングの誤り | `x` と `options.T` は単一値または 2 群分の値に限られるのに、データ列全体を `'values'` で渡している。上の指摘 #4。 |

| asDist sig-01 | 合成データ | 必須入力は正方行列。検査用の 15×3 行列は形が不適合。 |
| betareg sig-01 | 合成データ | 応答は (0, 1) の比率。検査用の連続応答は範囲外。 |
| cmdscale sig-01 | 合成データ | 距離行列は正方行列が必要。検査用行列は 15×3。 |
| cvGlmnet sig-01 | 合成データ | 応答のクラス水準と fold ごとの整数割当が必要。検査用の連続応答・一般数値列はその前提を満たさない。binding は `x`・`y`・`options.foldid` をそれぞれ matrix / values / values で指定している。 |
| frdAllPairsConoverTest sig-02 | 合成データ | 1 ブロック内に各処置が 1 回ずつ現れる完全ブロック計画が必要。検査用データの block と groups の組合せはこの条件を保証しない。 |
| frdAllPairsNemenyiTest sig-02 | 合成データ | 同上。 |
| frdManyOneNemenyiTest sig-02 | 合成データ | 同上。 |
| getInitial sig-01 | 合成データ | 必須の式は自己開始モデル (SSlogis など) を含む必要がある。検査用の一般的な線形式では条件を満たさない。 |
| holtWinters sig-01 | 合成データ | 季節成分を推定するには周期情報と複数周期の観測が必要。検査用系列にはその時系列属性・周期がない。 |
| isoMDS sig-01 | 合成データ | 距離行列は正方行列が必要。検査用行列は 15×3。 |
| lda sig-03 | 合成データ | クラス内で定数となる説明変数があるという失敗。検査用データのクラスと説明変数の組合せに依存し、binding の式の形そのものの誤りとは確認できない。 |
| periodicSpline sig-01 | 合成データ | x の範囲は 1 周期未満でなければならない。検査用の x と既定周期の組合せが条件を満たさない。 |
| propTest sig-01 | 合成データ | 成功数は試行数以下でなければならない。検査用の独立した数値列はこの関係を保証しない。 |
| propTrendTest sig-01 | 合成データ | 成功数は試行数以下でなければならない。検査用の独立した数値列はこの関係を保証しない。 |
| rmaMv sig-01 | 合成データ | `V` は k×k の標本共分散行列または対応するベクトル。検査用の 15×3 行列は正方行列でない。 |
| sammon sig-01 | 合成データ | 距離行列は正方行列が必要。検査用行列は 15×3。 |
| splineDesign sig-01 | 合成データ | 評価点 x はノット列の有効範囲内である必要がある。検査用の x がノット範囲外。 |
| subset sig-01 | 合成データ | `keep` は行ごとの boolean 配列。検査用データには数値列しかなく、boolean 条件列がない。 |
| zTest sig-01 | 合成データ | 既知標準偏差 `sigmaX` (2 標本なら `sigmaY` も) は利用者が入力する数値パラメータ。検査用呼び出しが必須値を与えていない。 |
上記以外の CHECKS.md の失敗は未分類。特に `ranktest`、`rmaMh`、`rmaPeto`、`loglm` は metadata と binding の対応をさらに調べて確定する。残りを一括して「合成データ」とは判定しない。

## 対象外の見直し

| 関数 | 判断 | 書ける形 |
|---|---|---|
| 77 件を一覧確認。個々の metadata の signature / controls と対象外理由を全件照合する作業は未完了。 | 未完了 | 次回、対象外一覧を先頭から再確認する。 |

## 次回の再開位置

- CHECKS.md の未分類項目 (特に loglm、acf2Ar、betareg、getInitial、glmer、pairwisePropTest、periodicSpline、splineDesign) と関連 metadata/binding を照合する。
- 次に descriptive、regression、mixed、multivariate、timeseries、smoothing、causal、emmeans、distributions の順に、見るところ 1〜6 を完了させる。
- 対象外 77 件は、列の値・行列・当てはめ結果・式で実現できる形がないかを全件再判定する。
- 1〜6 の全分野が終わった後に限り、7 の目立つ名称・検索語・分類を確認する。
- テストは実行しない。変更対象は引き続きこの REVIEW.md のみ。
