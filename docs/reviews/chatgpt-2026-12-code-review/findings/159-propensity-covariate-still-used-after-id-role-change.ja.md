# 159. 傾向スコア解析で選択済みの列を ID 尺度へ変更しても、実行時に拒否されない

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/analyses/propensity/Form.vue`、`src/analyses/propensity/run.js`、`src/analyses/propensity/design.js`、`src/services/propensity.js`、`src/analyses/require-variables.js`、`src/components/ColumnListPicker.vue`、`src/components/AnalysisVariablePicker.vue`
- **該当箇所:** 治療変数・共変量・アウトカムの選択欄、`run()` の変数取得、`variableChecks()`
- **重要度:** 中（識別子列を傾向スコアモデルの治療変数・共変量・アウトカムとして扱う）

## 発生条件

傾向スコア解析で選択済みの列について、データ定義画面で測定尺度を `id` に変更し、そのまま解析を実行する。対象は治療変数、共変量、アウトカム変数、時間変数、状態変数など。

## 原因

フォーム側の各選択欄は、候補を作るときには ID 尺度の列を除外する。複数列選択の `ColumnListPicker` は以前選択した列が候補外になっても選択値を保持し、単一列選択の `ColumnField` も `keeps-other` により同様に保持する。

しかし実行側では、`propensity/run.js` が治療変数・アウトカム変数などを `variableChecks().variable()` で取得する際、変数の存在と必要な数値型だけを確認し、`role === 'id'` を拒否しない。共変量も選択 ID から変数を引き直すだけで、ID 尺度を除外しない。

`require-variables.js` の `variableChecks().variable()` 自体にも ID 尺度の検証がない。`propensityDesign()` と `propensity.js` の `isAmount()` も ID 尺度を拒否しないため、数値型 ID は量的共変量としてモデルへ渡され、文字列 ID はカテゴリ共変量として扱われる。

## 影響

- 本来は候補外の ID 列が、治療変数・共変量・アウトカム等として解析に使用される。
- 行番号・患者 ID などの数値識別子が連続量として扱われ、意味のない調整や過適合につながる。
- 文字列 ID は高水準カテゴリとして扱われ、モデルが不安定になったり実行に失敗したりする。
- フォームでは未適合と表示されても、実行側が受け入れるため、利用者が意図しないモデルを実行できてしまう。

## 修正の方向

`variableChecks().variable()` に ID 尺度を拒否する共通検証を追加するか、傾向スコア解析の実行直前に選択されたすべての変数の役割を再検証する。選択後に治療変数・共変量・アウトカム等を ID 尺度へ変更した場合、解析を実行できないテストを追加する。

## 根拠の区分

- **ソースを読んで確認:** `Form.vue` の選択欄は通常候補から ID 列を除外する。
- **ソースを読んで確認:** `ColumnListPicker.vue` と `AnalysisVariablePicker.vue` は候補外になった選択済み ID を保持する。
- **ソースを読んで確認:** `propensity/run.js` は治療変数・アウトカム等を取得するが、ID 尺度を除外しない。共変量も選択 ID から変数を引き直すだけである。
- **ソースを読んで確認:** `require-variables.js` は変数の存在と任意の数値型だけを確認し、ID 尺度を拒否しない。
- **ソースを読んで確認:** `propensity.js` の `isAmount()` は数値型かつ nominal／ordinal でない列を量として扱い、ID 尺度を除外しない。
- **未確認:** ブラウザー上で選択済みの各列を ID 尺度へ変更して実行した際の手動再現。
