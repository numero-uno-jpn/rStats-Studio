# 133. 分析結果の JSON エクスポートが NaN／Infinity を null に変換する

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/composables/useAnalysisNotebook.js`
- **関連ファイル:** `src/services/analysis-export.js`、`src/services/project-file.js`
- **該当箇所:** `downloadResults()` の JSON 生成
- **重要度:** 中（分析結果のダウンロードで非有限数値が欠損値に変わる）

## 発生条件

- 分析結果または入力データのスナップショットに `NaN`、`Infinity`、`-Infinity` が含まれる。
- 結果メニューから分析結果 JSON をダウンロードする。

## 原因

`createAnalysisExport()` は、分析レコードと入力スナップショットを含むエクスポート用オブジェクトを返す。`downloadResults()` はそのオブジェクトを `JSON.stringify(bundle, null, 2)` で直接 JSON 化する。

JSON.stringify は配列・オブジェクト内の NaN／Infinity／-Infinity を `null` に変換するため、ダウンロードした JSON には元の非有限値が残らない。

一方、プロジェクトファイルの保存処理には `writeNumbers()`／`readNumbers()` があり、非有限数値を `{$number: ...}` のマーカーとして保持している。分析結果 JSON のエクスポートではこの仕組みを使っていない。

## 影響

- ダウンロードした分析結果を読み戻すと、元の NaN／Infinity が null になり、欠損値と非有限値を区別できない。
- 分析結果の配列や図の元データに非有限値が含まれる場合、エクスポート後のデータが元の結果と一致しない。
- プロジェクトファイルでは保持される情報が、分析結果単体のダウンロードでは失われる。

## 修正の方向

分析結果 JSON の出力にも `writeNumbers()` 相当の可逆なマーカー変換を適用し、読み込み側で `readNumbers()` によって復元できる形式にする。少なくとも、NaN／Infinity／-Infinity を null に変換しないことをテストする。

## 根拠の区分

- **ソースを読んで確認:** `createAnalysisExport()` は分析レコードと入力スナップショットを含むオブジェクトを返す。
- **ソースを読んで確認:** `downloadResults()` はエクスポートオブジェクトを `JSON.stringify()` で直接シリアライズする。
- **ソースを読んで確認:** `project-file.js` には非有限数値をマーカーへ変換・復元する `writeNumbers()`／`readNumbers()` がある。
- **仕様上確認:** JSON.stringify は NaN／Infinity／-Infinity を null に変換する。
- **未確認:** 非有限値を含む結果を実際にダウンロードし、JSON 内で null に変わることの実操作確認。
