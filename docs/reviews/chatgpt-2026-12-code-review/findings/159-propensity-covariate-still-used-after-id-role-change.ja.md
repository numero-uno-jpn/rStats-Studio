# 159. 傾向スコア解析で共変量を ID 尺度へ変更しても、保存済み選択が共変量として使われる

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/analyses/propensity/Form.vue`、`src/analyses/propensity/run.js`、`src/analyses/propensity/design.js`、`src/services/propensity.js`、`src/components/ColumnListPicker.vue`
- **該当箇所:** 共変量 `ColumnListPicker`、`run()` の `covariates`、`propensityDesign()`
- **重要度:** 中（識別子を傾向スコアモデルの説明変数として扱う）

## 発生条件

傾向スコア解析の共変量に選択済みの列について、データ定義画面で測定尺度を `id` に変更し、そのまま解析を実行する。特に、数値型の ID 列の場合。

## 原因

`Form.vue` の共変量欄は `ColumnListPicker` の `kind="predictors"` を使い、通常の候補から ID 尺度を除外する。`ColumnListPicker` は以前選択した列が候補外になっても、選択値を保持して「未適合」として表示する。

しかし `propensity/run.js` は保存済み ID を `dataset.variables` から引き直し、存在する変数であれば共変量として残すだけで、`role === 'id'` を検証しない。`propensityDesign()` と `propensity.js` の `isAmount()` も ID 尺度を拒否しない。数値型 ID は量的共変量としてモデルへ渡される。

## 影響

- 本来は候補外の ID 列が傾向スコアモデルの共変量として使用される。
- 行番号・患者 ID などの数値識別子が連続量として扱われ、意味のない調整や過適合につながる。
- フォームでは未適合と表示されても、実行側が受け入れるため、利用者が意図しないモデルを実行できてしまう。

## 修正の方向

`propensity/run.js` で共変量の役割を再検証し、ID 尺度の列が含まれる場合は解析を拒否する。共変量選択後に列を ID 尺度へ変更したケースをテストし、未適合列がモデルへ渡らないことを確認する。

## 根拠の区分

- **ソースを読んで確認:** `Form.vue` は共変量に `kind="predictors"` を指定し、通常候補から ID 列を除外する。
- **ソースを読んで確認:** `ColumnListPicker.vue` は候補外になった選択済み ID を保持する。
- **ソースを読んで確認:** `propensity/run.js` は選択 ID から変数を引き直すが、ID 尺度を除外しない。
- **ソースを読んで確認:** `propensity.js` の `isAmount()` は数値型かつ nominal／ordinal でない列を量として扱い、ID 尺度を除外しない。
- **未確認:** ブラウザー上で共変量を ID 尺度へ変更して実行した際の手動再現。
