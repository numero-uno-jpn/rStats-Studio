# 163. 相関分析で目的変数と説明変数に同じ列が残っていても、自己相関を実行できる

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/analyses/correlation-regression/CorrelationForm.vue`、`src/analyses/correlation-regression/run.js`、`src/services/correlation-analysis.js`、`src/components/fields/ColumnField.vue`
- **該当箇所:** 目的変数・説明変数の `ColumnField`、相関分岐、`runCorrelationAnalysis()`
- **重要度:** 中（同じ列と同じ列の相関を計算し、完全相関の結果を返す）

## 発生条件

相関分析で目的変数 A と説明変数 B を選択した後、片方の選択をもう一方と同じ列へ変更する。例えば、目的変数 A を維持したまま説明変数を A に変更する。

## 原因

`CorrelationForm.vue` は目的変数欄と説明変数欄で互いを `exclude` している。しかし `ColumnField.vue` は `keeps-other` を使い、候補外になった既存の選択値を保持する。

`run.js` の相関分岐は両変数を取得して値配列を `runCorrelationAnalysis()` に渡すが、変数 ID が同一でないことを検証しない。`runCorrelationAnalysis()` も 2 配列の長さや値の妥当性は検証する一方、同じ列由来の配列でないことは検証しない。

そのため、同じ列を両方に指定した場合、その列と自身との相関が計算される。

## 影響

- Pearson では自身との相関として 1（または完全相関に対応する結果）が返り、Spearman／Kendall でも同一変数同士の完全な順位相関が返る。
- 利用者が意図した 2 変数間の関連ではなく、自己相関の結果を通常の相関分析結果として受け取る。
- 変数選択欄では候補外の状態が示されても、実行時には拒否されない。

## 修正の方向

相関分岐の実行前に `outcome.id === predictor.id` を検証し、同じ列が指定されている場合は入力エラーを返す。目的変数または説明変数をもう一方と同じ列へ変更した状態で、相関 API が呼ばれないテストを追加する。

## 根拠の区分

- **ソースを読んで確認:** `CorrelationForm.vue` は目的変数と説明変数を互いに `exclude` する。
- **ソースを読んで確認:** `ColumnField.vue` は候補外になった既存の選択値を保持する。
- **ソースを読んで確認:** `run.js` の相関分岐は両変数の ID が同じか確認せず、同じ列の値配列を渡せる。
- **ソースを読んで確認:** `runCorrelationAnalysis()` は同一列由来の配列を拒否せず、そのまま `corTest()` を呼ぶ。
- **未確認:** ブラウザー上で目的変数と説明変数を同じ列へ変更して実行した際の手動再現。
