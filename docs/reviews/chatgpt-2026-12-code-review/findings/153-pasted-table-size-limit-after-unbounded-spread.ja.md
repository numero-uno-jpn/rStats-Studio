# 153. 貼り付け表の上限を確認する前に全行を spread し、大きな入力でダイアログが例外終了する

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/services/pasted-table.js`、`src/services/summary-table.js`、`src/components/PasteTableDialog.vue`、`src/components/PasteSummaryDialog.vue`、`src/services/count-table.js`
- **該当箇所:** `rectangle()`、`readPastedText()`、`summaryParts()`、`PasteTableDialog.vue` の `useText()` / `onPaste()`、`PasteSummaryDialog.vue` の `read()`
- **重要度:** 低（大きな貼り付けで表の読み込みが例外終了し、利用者がダイアログを使い続けられない）

## 発生条件

「表を貼り付ける」ダイアログに、非常に多くの行を含む TSV／CSV／テキスト表を貼り付ける。特に、JavaScript エンジンの関数引数上限を超える行数（環境によるが数万〜十数万行程度以上）を含む場合。

このダイアログで受け付ける表は、最終的に `MAX_SIZE = 20` の行・列上限を持つ。

## 原因

`readPastedText()` は入力全体を行配列へ分割した後、区切り文字を判定する際に `Math.min(...lines.map(...))` を呼ぶ。タブ区切りや数値だけの入力など別経路では、`rectangle()` が `Math.max(0, ...grid.map(...))` を呼ぶ。さらに、平均・標準偏差などの要約表を読む `summary-table.js` の `summaryParts()` も、各列の幅を求める際に `Math.max(...found.map(...))` を使い、入力行数分の引数を展開する。

どちらも入力行数を関数引数として一度に展開するため、十分に大きい入力では引数数の上限を超えて `RangeError` になる。

一方、貼り付け件数・行数の上限チェックは、貼り付け解析が終わった後にしか行われない。`PasteTableDialog.vue` は `taken` を作った後の `refusal` computed で判定し、`PasteSummaryDialog.vue` も `readSummary()` へ進む前に十分な行数上限を設けていない。`useText()` と `onPaste()` は解析例外を捕捉していないため、上限超過を案内する前に処理が中断する。

## 影響

- 本来は「表が大きすぎる」と案内して拒否すべき入力で、件数表・要約表の貼り付け処理が例外終了する。
- 貼り付け操作後に利用者が通常のエラー案内を得られず、やり直しやキャンセルが必要になる場合がある。
- タブ区切り・CSV・数値だけの入力など、複数の形式で同じ問題が起きる。要約表では、前段の spread を修正しても `summaryParts()` の spread が残るため、同じ大きさの入力で再び失敗する。

## 修正の方向

- `pasted-table.js` と `summary-table.js` の `Math.min(...)`／`Math.max(...)` を、spread を使わないループまたは reduce に置き換える。
- 件数表・要約表とも、表の上限を超える入力は全体の解析・推測を行う前に検出し、既存の「大きすぎる」案内へつなぐ。
- 上限より大きい行数の TSV／CSV と、HTML 表を両方の貼り付けダイアログへ入力しても、例外ではなくサイズ超過の案内になるテストを追加する。

## 根拠の区分

- **ソースを読んで確認:** `pasted-table.js` の `readPastedText()` と `rectangle()` が、行配列を spread して `Math.min` / `Math.max` に渡している。
- **ソースを読んで確認:** `PasteTableDialog.vue` のサイズ判定は `taken` 作成後であり、貼り付け解析を行う `useText()` に例外処理がない。
- **ソースを読んで確認:** `count-table.js` の `MAX_SIZE` は 20。
- **ソースを読んで確認:** `summary-table.js` の `summaryParts()` は、行数に比例する配列を spread して `Math.max()` に渡す。
- **ソースを読んで確認:** `PasteSummaryDialog.vue` は貼り付け解析後の要約表読み取りに `summaryParts()` を使い、解析例外をサイズ超過案内へ変換していない。
- **未確認:** 実ブラウザーで関数引数上限を超える貼り付けを行った際の手動再現。
