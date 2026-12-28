# 43. Worksheet の履歴統合が Notebook 操作をまたぎ、全体 Undo の順序を壊す

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/composables/useDatasetEditing.js`、`src/composables/useUndoHistory.js`
- **該当箇所:** `useDatasetEditing.js` 114–121行、295行前後、241–255行
- **重要度:** 高（Undo が複数操作をまとめて戻す）

## 発生条件

Worksheet の編集を行い、その直後（400 ms 以内）に Notebook の操作を行い、さらに 400 ms 以内に Worksheet を編集する。Notebook 操作は、たとえば結果カードのタイトル変更や複製など、全体 Undo 履歴に記録される操作である。

## 原因

`commitDatasetChange()` は、データセット履歴の末尾に同じ `historyGroup` があり、400 ms 以内なら、全体 Undo 履歴の末尾が何の操作かを確認せずに `recordDatasetChange()` でデータ変更を統合する。

Worksheet の編集は常に `historyGroup: 'worksheet'` を使う。一方、全体 Undo 履歴の統合は `updateLatestUndo()` が「全体履歴の最後の項目」に対してしか行わない。間に Notebook 操作が入るとこの更新は失敗し、その後のコードは新しい Dataset Undo 項目を追加する。しかし、データセット履歴側では先の Worksheet 編集と後の Worksheet 編集が既に一つに統合されている。

その結果、全体 Undo 履歴には「最初の Dataset 編集」「Notebook 操作」「2 回目の Dataset 編集」の 3 項目があるのに、データセット履歴には Worksheet 編集が 1 項目しかないという不整合が生じる。

## 影響

全体 Undo を順に実行すると、2 回目の Dataset Undo で最初と2回目の Worksheet 編集がまとめて取り消され、Notebook 操作より前の状態まで戻る。さらに、その後に残る最初の Dataset Undo 項目は対応するデータ履歴がないため、実質的に何も戻せずスキップされる。利用者が期待する操作順の Undo/Redo にならない。

## 修正の方向

データセット履歴の統合条件に、全体 Undo 履歴の末尾も同じ Dataset の Worksheet グループであることを含める。全体 Undo 履歴に別ドメインの操作が挟まっている場合は、データセット履歴側も新しい履歴項目として分ける。両方の履歴が同じ単位で統合されることを一つの条件で保証する。

## 根拠の区分

- **ソースを読んで確認:** Worksheet 編集は固定の `historyGroup: 'worksheet'` で記録され、400 ms の間隔で統合される。
- **ソースを読んで確認:** `merged` の判定はデータセット履歴だけを見る一方、全体履歴の更新は末尾だけを対象にしている。
- **ソースを読んで確認:** Dataset Undo は全体履歴の各項目ごとにデータセット履歴を 1 項目戻すため、上記の履歴数の不一致が Undo の順序を壊す。
- **未確認:** 実ブラウザーでの高速操作による再現。
