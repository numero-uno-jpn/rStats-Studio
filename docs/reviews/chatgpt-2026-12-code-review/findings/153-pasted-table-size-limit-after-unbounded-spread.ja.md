# 153. 貼り付け表の上限を確認する前に全行を spread し、大きな入力でダイアログが例外終了する

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/services/pasted-table.js`、`src/components/PasteTableDialog.vue`、`src/services/count-table.js`
- **該当箇所:** `rectangle()`、`readPastedText()`、`PasteTableDialog.vue` の `useText()` / `onPaste()`
- **重要度:** 低（大きな貼り付けで表の読み込みが例外終了し、利用者がダイアログを使い続けられない）

## 発生条件

「表を貼り付ける」ダイアログに、非常に多くの行を含む TSV／CSV／テキスト表を貼り付ける。特に、JavaScript エンジンの関数引数上限を超える行数（環境によるが数万〜十数万行程度以上）を含む場合。

このダイアログで受け付ける表は、最終的に `MAX_SIZE = 20` の行・列上限を持つ。

## 原因

`readPastedText()` は入力全体を行配列へ分割した後、区切り文字を判定する際に `Math.min(...lines.map(...))` を呼ぶ。タブ区切りや数値だけの入力など別経路では、`rectangle()` が `Math.max(0, ...grid.map(...))` を呼ぶ。

どちらも入力行数を関数引数として一度に展開するため、十分に大きい入力では引数数の上限を超えて `RangeError` になる。

一方、`PasteTableDialog.vue` の行・列上限チェックは、貼り付け解析が終わって `taken` を作った後の `refusal` computed にしかない。`useText()` と `onPaste()` は解析例外を捕捉していないため、上限超過を案内する前に処理が中断する。

## 影響

- 本来は「表が大きすぎる」と案内して拒否すべき入力で、ダイアログの貼り付け処理が例外終了する。
- 貼り付け操作後に利用者が通常のエラー案内を得られず、やり直しやキャンセルが必要になる場合がある。
- タブ区切り・CSV・数値だけの入力など、複数の形式で同じ問題が起きる。

## 修正の方向

- `Math.min(...)` と `Math.max(...)` を、spread を使わないループまたは reduce に置き換える。
- 表の上限を超える入力は、全体の解析・推測を行う前に検出し、既存の「大きすぎる」案内へつなぐ。
- 上限より大きい行数の TSV と CSV を貼り付けても、例外ではなくサイズ超過の案内になるテストを追加する。

## 根拠の区分

- **ソースを読んで確認:** `pasted-table.js` の `readPastedText()` と `rectangle()` が、行配列を spread して `Math.min` / `Math.max` に渡している。
- **ソースを読んで確認:** `PasteTableDialog.vue` のサイズ判定は `taken` 作成後であり、貼り付け解析を行う `useText()` に例外処理がない。
- **ソースを読んで確認:** `count-table.js` の `MAX_SIZE` は 20。
- **未確認:** 実ブラウザーで関数引数上限を超える貼り付けを行った際の手動再現。
