# 55. 順序付き Picker の並べ替えで、存在しない選択 ID が選択状態から消える

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/components/ColumnListPicker.vue`、`src/components/ModelListPicker.vue`、`src/components/DataTransformDialog.vue`、`src/composables/useDatasetEditing.js`
- **該当箇所:** `ColumnListPicker.vue` 52行・113–115行、`ModelListPicker.vue` 16–17行・31行、`DataTransformDialog.vue` 374–375行、`useDatasetEditing.js` 516–530行
- **重要度:** 中（既存レシピやモデル指定が意図せず変更される）

## 発生条件

次のいずれかの状態で、残っている項目の順序をドラッグ変更する。

1. 複数列を順序付きで使う combine 派生列の元列を一つ削除し、残った列を編集ダイアログで並べ替える。
2. Notebook の複数モデルを順序付きで指定している状態で、そのうち一つのモデルカードが削除され、残ったモデルが 2 件以上ある状態で並べ替える。

## 原因

ColumnListPicker と ModelListPicker は、modelValue に含まれる ID のうち現在の候補に存在するものだけを `chosen` に表示し、存在しない ID は `gone`／`unfit` として別欄に保持・表示する。

しかし、並べ替え時の更新値は `chosen` の ID だけから作るため、存在しない ID が modelValue から消える。

ColumnListPicker では、`useDatasetEditing.deleteVariable()` が元列を削除しても、参照する派生列の `derivedFrom.sources` に欠損 ID が残る。DataTransformDialog はそれを編集用 `draft.items` に読み込むが、並べ替えイベントが `chosen` のみを emit して欠損 ID を落とす。

ModelListPicker でも同じ構造で、削除済み Notebook カード ID は `gone` に表示されるが、並べ替えイベントは `chosen.map(model => model.id)` だけを emit する。

## 影響

- combine 派生列では、残っている元列の順序を変えただけで、削除済み元列への参照までレシピから失われる。あとで元列を戻す、またはレシピの欠損を修復する際に必要な情報が消える。
- ModelListPicker では、残っているモデルの順序を変えただけで、削除済みモデルへの参照が比較指定から失われる。利用者が明示的に「gone」項目を解除したわけではないのに、選択内容が変わる。

## 修正の方向

並べ替え時に `chosen` の ID だけで modelValue 全体を置き換えない。存在しない ID を保持したまま、既知 ID の相対順だけを入れ替える。あるいは欠損 ID がある場合は、欠損を解消するまで並べ替えを無効化する。

## 根拠の区分

- **ソースを読んで確認:** 削除処理は派生列を残し、削除元列 ID を派生レシピから除去しない。
- **ソースを読んで確認:** ColumnListPicker は欠損 ID を `unfit` に表示するが、`chosen` からは除外する。
- **ソースを読んで確認:** ModelListPicker も削除済みカード ID を `gone` に表示するが、`chosen` からは除外する。
- **ソースを読んで確認:** 両コンポーネントの並べ替えイベントは `chosen` の ID 配列だけを emit し、欠損 ID を含む元の配列を保持しない。
- **未確認:** 元列削除後の派生列編集、および削除済みモデルを含む複数モデル指定の並べ替え実ブラウザー操作。
