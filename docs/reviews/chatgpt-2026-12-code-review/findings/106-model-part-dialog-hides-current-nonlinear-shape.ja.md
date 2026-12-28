# 106. 既存の曲線形状を編集すると、現在選択中の形状が折りたたまれて見えない

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/components/ModelPartDialog.vue`
- **関連ファイル:** `src/components/fields/FormulaField.vue`
- **該当箇所:** `shape` と `others` の初期化、および `watch(column, ...)`
- **重要度:** 低（編集時の現在値が隠れ、選択内容を確認しにくい）

## 発生条件

1. 回帰モデルの FormulaField で、既存の数値列に二次・三次・対数・平方根など、標準の直線／平滑化以外の形状を設定する。
2. その形状の行にある編集操作を開く。

## 原因

`ModelPartDialog.vue` は、最初に `shape` を `'smooth'` で初期化し、その直後に `others` を `!['line', 'smooth'].includes(shape.value)` で初期化する。この時点では `others` は `false` になる。

その後、`watch(column, ..., { immediate: true })` が `props.current` から既存の形状を `shape` に設定するが、`others` は更新しない。

既存形状が `square`、`cube`、`log`、`sqrt`、`category` の場合、該当するラジオボタンは `details` 内にあり、`details` の `open` は `others`（false）に結び付いているため、現在選択中の形状が折りたたまれたままになる。

## 影響

- 編集ダイアログを開いても、現在設定されている形状の選択状態が見えない。
- 利用者は現在の形状を確認するために、毎回「その他」を開く必要がある。
- 現在値が隠れているため、別の形状へ変更する際に誤操作しやすい。

## 修正の方向

既存形状を `shape` に設定する watcher の中で、形状が `line`／`smooth` 以外なら `others` も開く。または、`others` を `shape` から導く computed にして、表示状態と選択状態を一致させる。

## 根拠の区分

- **ソースを読んで確認:** `shape` は初期値 `smooth` で生成される。
- **ソースを読んで確認:** `others` は immediate watcher より前に初期化される。
- **ソースを読んで確認:** immediate watcher は既存の形状を `shape` に反映するが、`others` は変更しない。
- **ソースを読んで確認:** 既存形状の編集は `FormulaField.vue` から `current: { name }` を渡して開かれる。
- **ソースを読んで確認:** その他の形状のラジオボタンは `details :open="others"` の内部に置かれている。
- **未確認:** 実ブラウザーで既存の二次曲線などを編集した際の表示確認。
