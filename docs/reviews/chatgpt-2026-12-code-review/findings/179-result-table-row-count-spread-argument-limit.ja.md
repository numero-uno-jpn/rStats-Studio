# 179. 大きな結果表を表示すると、行数分の spread が Math.max の引数上限を超える

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/services/result-table.js`、`src/components/ResultTable.vue`、`src/services/limits.js`
- **該当箇所:** `resultMatrix()` の `Math.max(0, ...plain.map(...))`
- **重要度:** 中（行数の多い結果表が表示できず、結果パネルが失敗する）

## 発生条件

解析結果に 12 万行程度以上の大きな結果表が含まれ、その表を `ResultTable` で表示する場合。

## 原因

`ResultTable.vue` は表示用の行列を `resultMatrix()` で作る。`result-table.js` の `resultMatrix()` は、各数値列について小数点以下の桁数をそろえるため、行ごとの文字列配列を作り、`Math.max(0, ...plain.map(...))` で最大値を求めている。

この spread は結果表の行数分の引数を `Math.max()` に渡す。JavaScript エンジンでは関数呼び出しの引数数に上限があり、コードベースの `limits.js` も、約 12 万要素の配列を `Math.max(...values)` に渡すと失敗することを明記している。結果表が大きい場合、行列を生成する段階で `RangeError` となる。

さらに `ResultTable.vue` の `contentWidth()` も、ヘッダーと全行のセル文字列をまとめた配列を spread して `Math.max()` に渡す。したがって、表示用行列の処理を修正しても、列幅の自動調整・フィット操作で同じ引数上限に達する。

## 影響

- 大きな結果表がある分析カードで、結果表コンポーネントが表示できない。
- 結果表の行数が多いだけで、解析自体が成功していても表示段階で失敗する。
- 同じ用途の長い配列については `limitsOf()` が用意されているが、結果表の桁合わせ処理と列幅計算では使われていない。

## 修正の方向

`Math.max(0, ...plain.map(...))` を、`limitsOf()` など引数展開を使わない反復計算へ置き換える。12 万行を超える結果表でも `resultMatrix()` が正常に返るテストを追加する。

## 根拠の区分

- **ソースを読んで確認:** `resultMatrix()` と `ResultTable.vue` の `contentWidth()` は行数に比例する配列を spread して `Math.max()` に渡す。
- **ソースを読んで確認:** `ResultTable.vue` は `resultMatrix()` を表示用行列として利用する。
- **ソースを読んで確認:** `limits.js` のコメントは、データ長程度の配列に対する `Math.max(...values)` が約 120,000 要素で失敗することを明記している。
- **未確認:** 12 万行を超える結果表を使ったブラウザー上の手動再現。
