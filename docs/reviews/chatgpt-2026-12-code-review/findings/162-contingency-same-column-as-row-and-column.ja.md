# 162. 分割表で行変数と列変数に同じ列が残っていても、自己クロス集計を実行できる

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/analyses/contingency/Form.vue`、`src/analyses/contingency/run.js`、`src/services/contingency.js`、`src/components/fields/ColumnField.vue`
- **該当箇所:** 行・列変数の `ColumnField`、`tableOfData()`
- **重要度:** 中（同じ変数を自分自身と比較し、意味のない関連検定を実行する）

## 発生条件

分割表の行変数と列変数に A・B を選択した後、片方の選択をもう一方と同じ列へ変更する。例えば、行変数 A を維持したまま列変数を A に変更する。

## 原因

`Form.vue` は行変数欄と列変数欄で互いを `exclude` している。しかし `ColumnField.vue` は `keeps-other` を使い、候補外になった既存の選択値を保持する。

`run.js` の `tableOfData()` は両方の変数を取得した後、同じ変数 ID でないことを検証せず、そのまま `crossTable(rowVariable, columnVariable, ...)` を呼ぶ。`contingency.js` の `contingencyProblem()` も行変数と列変数が同一かどうかを検証しない。

そのため、同じ列を行と列の両方に指定した対角クロス集計が作られ、通常の検定へ進む。

## 影響

- 同じ変数を自分自身と比較するため、完全な対角表から強い関連があるような結果が得られる。
- 利用者が意図した 2 変数間の関連ではなく、自己クロス集計に基づく p 値・効果量が表示される。
- フォームでは候補外として表示されても、実行時には拒否されず、誤った分析結果が得られる。

## 修正の方向

`tableOfData()` の実行前に `rowVariable.id === columnVariable.id` を検証し、同じ列が指定されている場合は入力エラーを返す。行変数または列変数をもう一方と同じ列へ変更した状態で、検定が実行されないテストを追加する。

## 根拠の区分

- **ソースを読んで確認:** `Form.vue` は行変数・列変数を互いに `exclude` する。
- **ソースを読んで確認:** `ColumnField.vue` は候補外になった既存の選択値を保持する。
- **ソースを読んで確認:** `run.js` の `tableOfData()` は同一 ID の検証をせず、同じ変数を `crossTable()` の両引数に渡せる。
- **ソースを読んで確認:** `contingencyProblem()` は変数 ID を受け取らず、同一変数による自己クロス集計を検出しない。
- **未確認:** ブラウザー上で行・列変数を同じ列へ変更して実行した際の手動再現。
