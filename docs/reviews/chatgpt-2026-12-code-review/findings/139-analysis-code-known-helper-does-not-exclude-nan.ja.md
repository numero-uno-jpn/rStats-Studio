# 139. 生成される JavaScript 再現コードの known() が NaN を欠損値として除外しない

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/services/analysis-code.js`
- **関連ファイル:** `src/services/analysis-signature.js`、`src/services/transforms/derived-columns.js`
- **該当箇所:** `wholeText()` が出力する `known()` ヘルパー
- **重要度:** 中（生成コードを実行すると、元の分析で除外された行が再び含まれる）

## 発生条件

- 分析が、複数列について欠損値のない行だけを選択して実行される。
- 対象列に `NaN` が含まれる（派生列の計算結果などで発生し得る）。
- 結果レポートから生成された JavaScript 再現コードを実行する。

## 原因

コードトレーサーの `missing()` は `Number.isNaN(value)` を欠損値として扱う。`select()` はこの関数を使い、指定列のいずれかが NaN の行を完全ケース選択から除外する。

その選択を再現するため、`writeParts()` は `known(row, ...names)` を使うコードを生成する。しかし `wholeText()` が出力する `known()` は、値が null または空文字でないことしか確認せず、NaN を除外しない。

したがって、元のトレーサーでは欠損として除外された NaN の行が、生成コードでは既知の値を持つ行として選択される。

## 影響

- 生成された JavaScript コードで再現した分析の対象行数が、アプリ内の実行と一致しない。
- NaN を含む列を完全ケース条件に使う分析では、推定結果や対象行の選択が変わる可能性がある。
- レポートに表示されたコードを再現用として利用すると、元の分析と異なるデータを使う。

## 修正の方向

生成する `known()` に `!Number.isNaN(row[name])` の判定を加え、トレーサーの `missing()` と同じ欠損値規則を適用する。null、undefined、空文字、NaN の扱いを共通化する。

## 根拠の区分

- **ソースを読んで確認:** `analysis-code.js` の `missing()` は null／undefined／空文字／NaN を欠損とする。
- **ソースを読んで確認:** `tracer.select()` は `missing()` を使って完全ケース行を選択する。
- **ソースを読んで確認:** `wholeText()` の `known()` は null と空文字だけを除外し、NaN を除外しない。
- **ソースを読んで確認:** `derived-columns.js` は計算結果の値をそのまま派生列へ格納するため、NaN が列に残る経路がある。
- **未確認:** NaN を含む派生列で分析を実行し、生成コードの選択行数がアプリ内の選択と異なることの実行確認。
