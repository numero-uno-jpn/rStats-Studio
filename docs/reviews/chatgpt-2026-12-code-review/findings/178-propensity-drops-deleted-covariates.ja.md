# 178. 傾向スコア解析で削除済みの共変量が黙って除外され、残りだけでモデルが実行される

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/analyses/propensity/Form.vue`、`src/analyses/propensity/run.js`、`src/components/ColumnListPicker.vue`
- **該当箇所:** `psCovariates` の `ColumnListPicker`、`covariates` の取得
- **重要度:** 中（利用者が選択した共変量の一部を使わずに傾向スコアモデルを実行する）

## 発生条件

傾向スコア解析で複数の共変量を選択した後、そのうち 1 列をデータセットから削除する。ほかの共変量が残っている状態で解析を実行する。

## 原因

`Form.vue` の共変量欄は `ColumnListPicker` を使う。`ColumnListPicker` はデータセットから削除された選択済み列の ID を保持し、未解決の選択として表示する。

一方、`propensity/run.js` は `psCovariates` の ID を `executionDataset.variables.find()` で変数へ変換した後、`filter(Boolean)` で未解決 ID を黙って除外する。選択 ID の数と解決できた共変量数を比較しないため、残りの共変量があればそのまま傾向スコアモデルを実行する。

## 影響

- 利用者が選択した共変量の一部が、警告なくモデルから除外される。
- 画面に保持された選択状態と実際に推定された傾向スコアモデルが一致しない。
- ほかの共変量が残っていると解析が成功するため、削除した共変量が使われなかったことに気づきにくい。

## 修正の方向

`psCovariates` の ID が設定されているのに変数へ解決できないものがあれば、黙って除外せず入力エラーを返す。共変量を複数選択した後、その一部を削除した場合に残りだけでモデルが実行されないテストを追加する。

## 根拠の区分

- **ソースを読んで確認:** `ColumnListPicker.vue` はデータセットに存在しない選択 ID を保持する。
- **ソースを読んで確認:** `propensity/run.js` は `psCovariates` を `find()` で変数へ変換した後、`filter(Boolean)` で未解決 ID を除外する。
- **ソースを読んで確認:** `run.js` は選択 ID 数と解決済み共変量数の不一致を検証しない。
- **未確認:** ブラウザー上で共変量列を削除して実行した際の手動再現。
