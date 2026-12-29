# 170. GLM で応答列や説明変数を ID 尺度へ変更しても、実行時に候補外として拒否されない

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/analyses/glm/Form.vue`、`src/analyses/glm/run.js`、`src/analyses/require-variables.js`、`src/components/ColumnListPicker.vue`、`src/components/AnalysisVariablePicker.vue`
- **該当箇所:** 応答変数候補 `responses`、説明変数 `ColumnListPicker`、`variableChecks()`、GLM formula 実行
- **重要度:** 中（識別子列を応答または説明変数としてモデルに使う）

## 発生条件

GLM で応答列または説明変数として選択済みの列について、データ定義画面で測定尺度を `id` に変更し、そのまま解析を実行する。

## 原因

フォーム側では、応答列候補は `ColumnField` の既定条件、説明変数候補は `ColumnListPicker` の `kind="predictors"` によって ID 尺度を除外する。しかし、どちらの選択部品も以前選択した列が候補外になった場合に値を保持する。

実行側では、`glm/run.js` が応答変数を `variableChecks().variable()` で取得するが、存在と必要な型だけを確認し、`role === 'id'` を拒否しない。説明変数も GLM formula から実行され、式中の列が現在 ID 尺度であるかを検証しない。`require-variables.js` の `variable()` にも ID 尺度の検証がない。

そのため、選択後に ID 尺度へ変更した列が、数値型なら連続量、文字列型ならカテゴリ変数としてモデルに渡される。

## 影響

- 数値 ID が連続量として使われ、識別子の大小・間隔に意味があるかのような回帰モデルになる。
- 文字列 ID が高水準カテゴリとして使われ、過剰なパラメータや不安定なモデルにつながる。
- フォームで候補外として表示されても、実行側が受け入れるため、利用者が意図しない GLM を実行できる。

## 修正の方向

GLM の実行前に、応答変数および formula に含まれる説明変数が現在 ID 尺度でないことを検証する。ID 尺度へ変更された列が式に残っている場合は入力エラーを返し、再選択を促す。

応答列・説明変数を選択した後に ID 尺度へ変更した場合、GLM が実行されないテストを追加する。

## 根拠の区分

- **ソースを読んで確認:** GLM の応答列候補と説明変数候補は通常 ID 尺度を除外する。
- **ソースを読んで確認:** `ColumnListPicker.vue` と `AnalysisVariablePicker.vue` は候補外になった選択値を保持する。
- **ソースを読んで確認:** `glm/run.js` は応答変数の存在・型を確認するが、ID 尺度を拒否しない。
- **ソースを読んで確認:** formula 内の説明変数について、現在の役割が ID でないことを検証する処理がない。
- **未確認:** ブラウザー上で応答列・説明変数を ID 尺度へ変更して実行した際の手動再現。
