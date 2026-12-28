# 142. binary／counts の列候補判定が数値文字列を拒否し、Worksheet で入力した数値列が候補から消える

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/services/column-candidates.js`
- **関連ファイル:** `src/composables/useDatasetEditing.js`、`src/services/worksheet-sync.js`
- **該当箇所:** `RULES.binary`、`RULES.counts`
- **重要度:** 中（値が数値として読める列でも、編集後に二値・度数用の候補から除外される）

## 発生条件

- number／integer 型の列をワークシートで編集または貼り付ける。
- 編集値が文字列の `"0"`、`"1"`、`"2"` などとして行データに残る。
- その列を二値条件または度数列として選択する分析フォームを開く。

## 原因

`useDatasetEditing.onWorksheetChange()` は、数値列に対して `isPlainNumber(value)` が true なら数値文字列を不正値として扱わず、そのまま行データに残す。`worksheet-sync.js` の `mergeWorksheetRows()` も、編集値が以前の値と異なる場合は `rawValue` をそのまま保存するため、数値文字列が残る経路がある。

一方、`column-candidates.js` の `binary` は値が厳密に数値の `0` または `1` であることを要求し、`counts` は `Number.isInteger(value)` を直接呼ぶ。数値文字列の `"0"`、`"1"`、`"2"` はそれぞれの判定に通らない。

同ファイルの `looksNumeric()` や `whyNotNumeric()` は `Number(value)` で数値文字列を認識しているため、binary／counts の判定だけが数値文字列を扱わない。

## 影響

- 二値列の値が `"0"`／`"1"` として残ると、`binaryConditions` の候補から除外される。
- 度数列の値が数値文字列として残ると、`counts`／`squareCounts`／`wins` の候補から除外される。
- 列の型は number／integer のままなのに、ワークシート編集後だけ分析フォームで選択できなくなる。

## 修正の方向

number／integer 型の列については、binary／counts 判定でも有限数値へ正規化してから検査する。数値文字列を受け入れるなら、二値判定は `Number(value) === 0 || Number(value) === 1`、度数判定は変換後の値に `Number.isInteger()` を適用する。

## 根拠の区分

- **ソースを読んで確認:** `onWorksheetChange()` は `isPlainNumber()` が true の数値文字列を null に変換せず保持する。
- **ソースを読んで確認:** `mergeWorksheetRows()` は編集後の `rawValue` をそのままセル値に採用する。
- **ソースを読んで確認:** `RULES.binary` は `value === 0 || value === 1` の厳密比較を行う。
- **ソースを読んで確認:** `RULES.counts` は `Number.isInteger(value)` を直接使う。
- **未確認:** 実際の Jspreadsheet 編集・貼り付けで数値文字列が残り、候補から消えるブラウザー再現。
