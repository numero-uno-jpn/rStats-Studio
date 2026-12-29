# 177. 多変量解析で削除済みの選択列が黙って除外され、残りだけで解析される

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/analyses/multivariate/Form.vue`、`src/services/multivariate-analysis.js`、`src/components/ColumnListPicker.vue`
- **該当箇所:** `selectedVariables()` と各解析分岐の変数取得
- **重要度:** 中（利用者が選択した測定変数の一部を使わずに多変量解析を実行する）

## 発生条件

PCA、MDS、階層的クラスタリング、k-means などで複数の列を選択した後、そのうち 1 列をデータセットから削除する。残りの選択列が当該解析の最低必要数を満たす状態で実行する。

## 原因

`Form.vue` の多変量解析では `ColumnListPicker` で複数列を選択する。`ColumnListPicker` はデータセットから削除された選択済み列の ID を保持し、未解決の選択として表示する。

一方、`multivariate-analysis.js` の `selectedVariables()` は選択 ID を `dataset.variables.find()` で変数へ変換した後、`filter(Boolean)` で未解決 ID を黙って除外する。各解析分岐は解決後の変数数だけを確認し、元の選択 ID 数との不一致を検証しない。残りの列が最低必要数を満たせば、その列だけで解析を実行する。

## 影響

- 利用者が選択した測定変数の一部が、警告なく解析から除外される。
- PCA の主成分、MDS の距離、クラスタリングの距離や割当てが、意図した変数集合と異なる。
- 残りの変数数が十分な場合に解析が成功するため、欠落列が使われなかったことに気づきにくい。

## 修正の方向

`selectedVariables()` で選択 ID のうち変数へ解決できないものがあれば、黙って除外せず入力エラーを返す。複数列選択後にその一部を削除した場合、残りだけで解析が実行されないテストを追加する。

## 根拠の区分

- **ソースを読んで確認:** `ColumnListPicker.vue` はデータセットに存在しない選択 ID を保持する。
- **ソースを読んで確認:** `multivariate-analysis.js` の `selectedVariables()` は `find()` 後に `filter(Boolean)` で未解決 ID を除外する。
- **ソースを読んで確認:** 各解析分岐は解決済み変数数を検証するが、元の選択 ID 数との不一致を検証しない。
- **未確認:** ブラウザー上で多変量解析の選択列を削除して実行した際の手動再現。
