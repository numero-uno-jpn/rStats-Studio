# 188. CountTable の平均・標準偏差入力がロケールの小数点カンマを数値として受け付けない

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/components/CountTable.vue`、`src/services/count-table.js`、`src/components/PasteSummaryDialog.vue`、`src/components/PasteTableDialog.vue`、`src/services/summary-table.js`、`src/components/fields/NumberListField.vue`、`src/services/number-list.js`
- **該当箇所:** `CountTable.vue` の `onInput()`／`putCells()`、`count-table.js` の `isWhole()`／`readValue()`／`readNumber()`、`summary-table.js` の `numbersIn()`／`eventsIn()`、`NumberListField.vue` の `readNumbers()`／`setPart()`
- **重要度:** 低（小数点がカンマのロケールで、平均・標準偏差を自然な表記で入力できない）

## 発生条件

フランス語・ドイツ語など、小数点記号がカンマのロケールで、平均・標準偏差を手入力する。例えば平均 `5,2`、標準偏差 `1,1` と入力する。

## 原因

`CountTable.vue` は画面ロケールを受け取り、平均・標準偏差セルには `inputmode="decimal"` を指定する。しかし、セル入力を保存する `putCells()` は `readValue()` を呼び、`readValue()` はロケールを受け取らず `readNumber()` で解析する。

`readNumber()` は小数点をピリオドとして扱い、カンマは 3 桁区切りの thousands 表記の場合にしか認めない。`isWhole()` も平均・標準偏差についてピリオドを前提とする正規表現を使うため、入力中の更新段階でも小数点カンマは受け付けない。そのため `5,2` は NaN と判定され、セルに反映されない。ロケールに応じた小数点カンマを処理する `readDecimal(value, locale)` は同じファイルに存在するが、CountTable の入力経路では使われていない。論文表を読む `summary-table.js` の `numbersIn()` も小数点カンマを許容しない正規表現を使い、`PasteSummaryDialog.vue` からロケールを渡していない。

平均値を含む表を `PasteTableDialog.vue` から貼り付ける場合も、`fromPasted()` が同じ `putCells()`／`readValue()` を通るため、小数点カンマが拒否される。

さらに `number-list.js` の `readNumbers()` はカンマを常にリスト区切りとして扱い、ロケール小数点としてのカンマを解釈しない。NumberListField の項目別入力でも値をこの関数で読み直すため、`1,5` は 1 と 5 の二つの数値に分割される。

## 影響

- 小数点カンマのロケールでは、平均・標準偏差の小数値を画面上の自然な表記で入力できない。論文表の貼り付けでも小数点カンマのセルが数値として認識されず、読み取りエラーになる。平均値の直接貼り付けでも同様に値が反映されない。NumberListField では小数点カンマを含む一つの値が複数の値へ分割される。
- 入力した値がセルの値に反映されず、利用者はピリオドへ打ち直す必要がある。
- 同じアプリ内の変数定義画面などではロケール小数点を受け付けるため、数値入力の挙動が不統一になる。

## 修正の方向

`CountTable` の入力処理からロケールを `putCells()`／`readValue()` へ渡し、平均・標準偏差の値を `readDecimal(value, locale)` で解析する。小数点カンマのロケールで `5,2` と `1,1` が数値として保存されるテストを追加する。

## 根拠の区分

- **ソースを読んで確認:** `CountTable.vue` は `locale` を受け取り、平均・標準偏差セルに `inputmode="decimal"` を指定する。
- **ソースを読んで確認:** `count-table.js` の `isWhole()` も平均・標準偏差の小数点をピリオドに固定している。
- **ソースを読んで確認:** `putCells()` は `readValue()` を呼び、`readValue()` は `readNumber()` を使う。
- **ソースを読んで確認:** `readNumber()` は小数点カンマを受け付けず、`readDecimal()` はロケールを使って小数点カンマを変換するが CountTable の入力経路では使われていない。
- **ソースを読んで確認:** `summary-table.js` の `numbersIn()` は小数点ピリオドを前提とする正規表現を使い、`PasteSummaryDialog.vue` の読み取り経路はロケールを渡さない。
- **ソースを読んで確認:** `PasteTableDialog.vue` の平均値表の取り込みは `fromPasted()`／`putCells()` を経由し、ロケールなしの `readValue()` で数値を解析する。
- **ソースを読んで確認:** `number-list.js` の `readNumbers()` はカンマを無条件に区切り文字として分割し、ロケールを受け取らない。
- **未確認:** 小数点カンマのロケールで実際に入力した際のブラウザー手動再現。
