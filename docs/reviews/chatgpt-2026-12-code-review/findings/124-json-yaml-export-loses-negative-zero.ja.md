# 124. JSON／YAML／プロジェクトファイル出力で負のゼロが正のゼロに変わる

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/services/text-export.js`、`src/services/yaml.js`、`src/services/project-file.js`、`src/composables/useTabState.js`、`src/composables/useAnalysisNotebook.js`
- **関連ファイル:** `src/data/csv.js`
- **該当箇所:** `serializeJson()`、`scalar()`
- **重要度:** 中（データの符号情報がエクスポート時に失われる）

## 発生条件

データセットに IEEE 754 の負のゼロ（`-0`）を含む数値列があり、JSON／YAML 形式でデータをエクスポートするか、プロジェクトファイルを保存する。

## 原因

`text-export.js` の `serializeJson()` は、非有限値だけを文字列へ変換する replacer を使い、それ以外の数値はそのまま `JSON.stringify()` に渡す。しかし JavaScript の `JSON.stringify(-0)` は `0` を出力するため、符号が失われる。

YAML 側も `yaml.js` の `scalar()` が有限数値を `String(value)` で文字列化するため、`String(-0)` が `"0"` となる。

プロジェクトファイル側では `project-file.js` の `createProjectSnapshot()` がデータセットを `cloneJson(dataset)` で複製する。`cloneJson()` は `JSON.stringify()` を使うため、データセット内の `-0` も `0` になり、プロジェクトファイルを保存して開き直した場合にも符号が失われる。データセット Undo 履歴や dataset versions も同様に `cloneJson()` される。

さらに、Work の自動保存を行う `useTabState.projectText()` は、データセット行を `rowsText()` で分割して `JSON.stringify(rows.slice(...))` するが、ここにも負のゼロを保持する処理がない。分析結果 JSON のダウンロードも `useAnalysisNotebook.downloadResults()` で `JSON.stringify(bundle)` を直接呼ぶため、結果内の負のゼロが失われる。

一方、同じデータの CSV／TSV 出力を行う `csv.js` の `escapeDelimited()` は、`Object.is(value, -0)` を判定して `"-0"` を出力するように明示的に保護している。JSON と YAML には同じ保護がない。

## 影響

- JSON／YAML でエクスポートして再インポートすると、負のゼロが正のゼロに変わる。
- プロジェクトファイルを保存して開き直した場合や、Work の自動保存から復元した場合も、データセットやその Undo 履歴に含まれる負のゼロが正のゼロに変わる。
- 分析結果 JSON をダウンロードして読み戻した場合も、結果に含まれる負のゼロが正のゼロに変わる。
- 負のゼロを区別する符号依存の処理（例：逆数や符号判定）で、元データと同じ結果にならない。
- CSV／TSV では保持される値が JSON／YAML では失われるため、形式によってデータの忠実性が異なる。

## 修正の方向

JSON とプロジェクトファイルでは負のゼロを明示的な表現へ変換し、インポート側で元に戻せるようにする。YAML では `-0` として出力し、使用する YAML スキーマで負のゼロとして読み戻せることを確認する。少なくとも、CSV／TSV と同じく符号を失わないことをテストする。

## 根拠の区分

- **ソースを読んで確認:** `serializeJson()` は非有限値だけを replacer で変換し、負のゼロを特別扱いしない。
- **ソースを読んで確認:** JavaScript の `JSON.stringify(-0)` は `0` を出力する。
- **ソースを読んで確認:** YAML の `scalar()` は `String(value)` で有限数値を出力するため、負のゼロを `0` にする。
- **ソースを読んで確認:** `project-file.js` の `createProjectSnapshot()` はデータセットを `cloneJson()` で複製し、`cloneJson()` は `JSON.stringify()` を使用する。
- **ソースを読んで確認:** `useTabState.projectText()` は `rowsText()` でデータセット行を `JSON.stringify()` し、負のゼロを特別扱いしない。
- **ソースを読んで確認:** `useAnalysisNotebook.downloadResults()` はエクスポートオブジェクトを `JSON.stringify()` で直接シリアライズする。
- **ソースを読んで確認:** `tests/project-file.test.js` は結果内の Infinity／NaN を検証するが、データセット内の負のゼロは検証していない。
- **ソースを読んで確認:** CSV／TSV の `escapeDelimited()` は `Object.is(value, -0)` で負のゼロを保持する。
- **未確認:** JSON／YAML をエクスポートして再インポートした際の実アプリ操作での確認。
