# 55. 変換列の順序変更で、存在しない元列 ID が選択状態から消える

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/components/ColumnListPicker.vue`、`src/components/DataTransformDialog.vue`、`src/composables/useDatasetEditing.js`
- **該当箇所:** `ColumnListPicker.vue` 52行、113–115行、`DataTransformDialog.vue` 374–375行、`useDatasetEditing.js` 516–530行
- **重要度:** 中（既存の派生列レシピが意図せず変更される）

## 発生条件

複数列を順序付きで使う「combine」派生列を作成済みの状態で、元列の一つを削除する。その後、残った元列を使って派生列の編集ダイアログを開き、選択済み列の順序をドラッグで変更する。

## 原因

`useDatasetEditing.deleteVariable()` は元列を削除するが、その列を参照する派生列を同時に削除しない。そのため、派生列の `derivedFrom.sources` には、現在のデータセットに存在しない元列 ID が残り得る。

`DataTransformDialog` は既存 combine 列を編集するとき、元の sources を `draft.items` に読み込む。順序付きの `ColumnListPicker` は、選択済み ID のうち現在の `dataset.variables` に存在するものだけを `chosen` に表示する一方、存在しない ID は「gone」として別欄に保持・表示する。

しかし、ドラッグ並べ替え時の更新値は `chosen.map(variable => variable.id)` だけで作るため、存在しない ID が `draft.items` から消える。コンポーネント内のコメントにある「今は候補にない選択済み列は、黙って削除せず保持する」という方針に反する。

## 影響

利用者が残っている列の順序を変えただけなのに、削除済み元列への参照までレシピから失われる。あとで元列を戻す、またはレシピの欠損を修復する際に必要な情報が消える。編集を確定すれば、元のレシピを意図せず書き換える。

## 修正の方向

並べ替え時に `chosen` の ID だけで `modelValue` 全体を置き換えない。存在しない ID を保持したまま、既知 ID の相対順だけを入れ替える。あるいは欠損 ID がある場合は、欠損を解消するまで並べ替えを無効化する。

## 根拠の区分

- **ソースを読んで確認:** 削除処理は派生列を残し、削除元列 ID を派生レシピから除去しない。
- **ソースを読んで確認:** ColumnListPicker は欠損 ID を `unfit` に表示するが、`chosen` からは除外する。
- **ソースを読んで確認:** 並べ替えイベントは `chosen` の ID 配列だけを emit し、欠損 ID を含む元の配列を保持しない。
- **未確認:** 元列削除後に combine 派生列を編集・並べ替えする実ブラウザー操作。
