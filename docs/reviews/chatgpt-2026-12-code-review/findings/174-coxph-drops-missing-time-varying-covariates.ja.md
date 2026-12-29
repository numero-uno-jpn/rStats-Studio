# 174. Cox 回帰で削除済みの時間依存共変量が黙って除外され、残りだけで解析される

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/analyses/coxph/Form.vue`、`src/analyses/coxph/run.js`、`src/components/ColumnListPicker.vue`
- **該当箇所:** `coxChangeVariables` の `ColumnListPicker`、`changeIds`／`changes` の取得
- **重要度:** 中（利用者が指定した時間依存共変量の一部を使わずに Cox 回帰を実行する）

## 発生条件

Cox 回帰で複数の時間依存共変量を選択した後、そのうち 1 列をデータセットから削除する。ほかの時間依存共変量や通常の予測変数は残っている状態で解析を実行する。

## 原因

`Form.vue` の時間依存共変量欄は `ColumnListPicker` を使う。`ColumnListPicker` はデータセットから削除された選択済み列の ID を保持し、未解決の選択として表示する。

一方、`coxph/run.js` は `coxChangeVariables` の ID を `executionDataset.variables.find()` で変数へ変換した後、`filter(Boolean)` で未解決 ID を黙って除外する。選択 ID の数と解決できた変数の数を比較しないため、残りの時間依存共変量があればそのまま Cox 回帰を実行する。

## 影響

- 利用者が選択した時間依存共変量の一部が、警告なくモデルから除外される。
- 画面に保持された選択状態と実際のモデル式・時間依存共変量が一致しない。
- 複数の時間依存共変量がある場合、削除した列だけを除外して解析が成功するため、設定の変化に気づきにくい。

## 修正の方向

`coxChangeVariables` の ID が設定されているのに変数へ解決できないものがあれば、黙って除外せず入力エラーを返す。時間依存共変量を複数選択した後、その一部を削除した場合に残りだけで解析が実行されないテストを追加する。

## 根拠の区分

- **ソースを読んで確認:** `ColumnListPicker.vue` はデータセットに存在しない選択 ID を保持する。
- **ソースを読んで確認:** `coxph/run.js` は `changeIds` を `find()` で変数へ変換した後、`filter(Boolean)` で未解決 ID を除外する。
- **ソースを読んで確認:** `run.js` は `changeIds.length` と `changes.length` の不一致を検証しない。
- **未確認:** ブラウザー上で時間依存共変量列を削除して実行した際の手動再現。
