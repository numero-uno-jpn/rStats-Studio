# 176. GLM で削除済みのサブグループ列が黙って除外され、残りだけで解析される

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/analyses/glm/Form.vue`、`src/analyses/glm/run.js`、`src/analyses/glm/subgroups.js`、`src/components/ColumnListPicker.vue`
- **該当箇所:** `glmSubgroupVariables` の取得と `columns` 生成
- **重要度:** 中（利用者が指定したサブグループ変数の一部を使わずに GLM を実行する）

## 発生条件

GLM のサブグループ比較で複数のサブグループ列を選択した後、そのうち 1 列をデータセットから削除する。ほかのサブグループ列が残っている状態で解析を実行する。

## 原因

`Form.vue` のサブグループ列欄は `ColumnListPicker` を使う。`ColumnListPicker` はデータセットから削除された選択済み列の ID を保持し、未解決の選択として表示する。

一方、`glm/run.js` は `glmSubgroupVariables` の ID を `executionDataset.variables.find()` で変数へ変換した後、`filter(Boolean)` で未解決 ID を黙って除外する。選択 ID の数と解決できた列数を比較しないため、残りの列があれば `glmSubgroups()` を呼び、残りだけでサブグループ解析を行う。

## 影響

- 利用者が選択したサブグループ列の一部が、警告なく解析から除外される。
- 画面に保持された選択状態と実際に比較されたサブグループ列が一致しない。
- ほかの列が残っていると解析が成功するため、欠落したサブグループ列が使われなかったことに気づきにくい。

## 修正の方向

`glmSubgroupVariables` の ID が設定されているのに変数へ解決できないものがあれば、黙って除外せず入力エラーを返す。サブグループ列を複数選択した後、その一部を削除した場合に残りだけで解析が実行されないテストを追加する。

## 根拠の区分

- **ソースを読んで確認:** `ColumnListPicker.vue` はデータセットに存在しない選択 ID を保持する。
- **ソースを読んで確認:** `glm/run.js` は `glmSubgroupVariables` を `find()` で変数へ変換した後、`filter(Boolean)` で未解決 ID を除外する。
- **ソースを読んで確認:** `run.js` は選択 ID 数と解決済み列数の不一致を検証しない。
- **未確認:** ブラウザー上でサブグループ列を削除して実行した際の手動再現。
