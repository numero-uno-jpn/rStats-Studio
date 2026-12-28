# 134. データ監査ログのセル比較が -0 と +0 を同一視し、変更セル数を記録しない

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/services/dataset-audit.js`
- **関連ファイル:** `src/services/analysis-dependencies.js`、`src/composables/useDatasetEditing.js`
- **該当箇所:** `sameValue()`、`cloneAuditValue()`
- **重要度:** 低（負のゼロを正のゼロへ編集した場合に監査ログの変更内容が不正確になる）

## 発生条件

数値セルの値を IEEE 754 の負のゼロ（`-0`）から正のゼロ（`+0`）へ変更する、またはその逆を行う。

## 原因

`analysis-dependencies.js` の `diffWorksheetRows()` はセル値を `Object.is()` で比較するため、`-0` と `+0` の変更を検出する。

しかし、`dataset-audit.js` の `sameValue()` は `cloneAuditValue()` の結果を `JSON.stringify()` して比較する。`cloneAuditValue()` は非有限値をマーカー化するが、負のゼロは特別扱いしない。JavaScript の `JSON.stringify(-0)` は `"0"` になるため、監査側では `-0` と `+0` が同じ値と判定される。

その結果、編集処理の rowDiff では変更セルとして検出される一方、監査ログの `changedCells` は0となり、`cell-changes` が記録されず、代わりに `unclassified` の変更として記録される。

## 影響

- 負のゼロと正のゼロを区別するデータ編集が、監査ログではセル変更として数えられない。
- 監査ログの変更セル数・影響行数・影響列数が実際の編集内容と一致しない。
- 監査ログだけを見ると、どのセルに変更があったかを示す変更件数が欠落する。

## 修正の方向

`sameValue()` で数値の `Object.is()` を用いるか、`cloneAuditValue()` で `Object.is(value, -0)` を専用マーカーへ変換する。オブジェクト・配列内の負のゼロも再帰的に区別できるようにする。

## 根拠の区分

- **ソースを読んで確認:** `diffWorksheetRows()` は `Object.is()` でセル値を比較し、`-0` と `+0` を異なる値として検出する。
- **ソースを読んで確認:** `cloneAuditValue()` は `-0` を特別扱いしない。
- **仕様上確認:** `JSON.stringify(-0)` は `"0"` を出力する。
- **ソースを読んで確認:** `sameValue()` は clone 結果の JSON 文字列を比較するため、負のゼロと正のゼロを同一視する。
- **未確認:** ワークシートで `-0` を `+0` に編集した実操作で監査ログの件数を確認する再現。
