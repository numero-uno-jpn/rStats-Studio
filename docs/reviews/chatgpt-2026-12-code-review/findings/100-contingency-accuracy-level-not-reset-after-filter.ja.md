# 100. Contingency の診断精度検定で、行フィルター後に消えた陽性・疾病水準が選択状態に残る

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/analyses/contingency/Form.vue`
- **関連ファイル:** `src/analyses/contingency/run.js`、`src/services/contingency.js`、`src/services/used-rows.js`
- **該当箇所:** `Form.vue` の `levelsOf()` と診断精度検定の `ChoiceField`、および選択値の変更監視がない点
- **重要度:** 中（フィルター変更後、診断精度検定の実行が入力エラーで失敗する）

## 発生条件

1. Contingency の検定を `accuracy` にする。
2. 行変数・列変数とも、元データでは3水準以上ある列を選び、現在の行フィルターではそれぞれ2水準だけが残る状態にする。
3. 陽性水準と疾病水準を選択する。
4. 行フィルターを変更し、選択済みの陽性水準または疾病水準を除外する一方、各列には別の2水準が残る状態にする。
5. 診断精度検定を実行する。

## 原因

`levelsOf()` は `usedRows(dataset.value)` から現在の分析対象にある水準だけを返すため、行フィルター変更後には `contingencyPositive`／`contingencyDisease` の選択肢が更新される。

しかし、`Form.vue` には `contingencyPositive` と `contingencyDisease` を現在の水準に照らしてリセットする watcher がない。フィルター変更前の選択値がそのまま残り、選択肢に存在しない値を保持する。

実行側の `run.js` は `accuracyTable(table, getOption('contingencyPositive'), getOption('contingencyDisease'))` を呼ぶ。`accuracyTable()` は陽性・疾病水準がテーブルに存在しない場合に `null` を返し、その直後に `contingencyAccuracyLevels` の入力エラーとして中断する。

この条件では、フィルター後も各軸に2水準が残るため、先行する `contingencyProblem()` の形状チェックは通過する。したがって、古い陽性・疾病選択値が直接の失敗原因になる。

## 影響

行フィルターを変更しただけで、診断精度検定の陽性・疾病水準が無効になる。フォーム上の選択肢は新しい水準に更新される一方、モデル値は古い水準のまま残るため、利用者が選び直すまで分析を実行できない。

## 修正の方向

`levelsOf(contingencyRowVariable)` と `levelsOf(contingencyColumnVariable)` の変化を監視し、それぞれの選択値が現在の水準に含まれなくなった場合は空に戻す。陽性・疾病の選択肢と実行時のテーブルが、常に同じ行集合に基づくようにする。

## 根拠の区分

- **ソースを読んで確認:** `levelsOf()` は `usedRows(dataset.value)` を使うため、行フィルター変更で候補水準が変わる。
- **ソースを読んで確認:** `Form.vue` は陽性・疾病の選択肢を更新するが、選択値の有効性を再確認する watcher はない。
- **ソースを読んで確認:** `accuracyTable()` は陽性・疾病のどちらかがテーブルにない場合に `null` を返す。
- **ソースを読んで確認:** `run.js` は `accuracyTable()` が `null` の場合、`contingencyAccuracyLevels` の入力エラーを投げる。
- **未確認:** 3水準以上の列を行フィルターで2水準に絞り、選択水準を除外する実ブラウザー操作の確認。
