# 136. 分析シグネチャとデータセット版保存が -0／NaN／Infinity を区別できない

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/services/analysis-signature.js`、`src/services/dataset-versions.js`
- **関連ファイル:** `src/services/analysis-dependencies.js`、`src/composables/useAnalysisNotebook.js`
- **該当箇所:** `createHasher().add()`、`analysisSignature()`、`classifyByData()`
- **重要度:** 中〜高（符号付きゼロを含む列の変更後、古い分析結果が最新として扱われる）

## 発生条件

1. Notebook の分析カードが、`-0`、`NaN`、`Infinity` のいずれかを含む数値列を使って実行される。
2. そのセルを `+0`、`null` など別の値へ変更する。
3. Notebook のカード状態を再評価する。

NaN／Infinity は、例えば派生列の計算結果に含まれ得る。

## 原因

`analysisSignature()` は使用列の各セル値を `createHasher().add()` に渡す。`add()` は文字列以外の値を `JSON.stringify(value ?? null)` で文字列化してハッシュする。

JavaScript の `JSON.stringify(-0)` は `"0"`、`JSON.stringify(NaN)` と `JSON.stringify(Infinity)` は `"null"` となるため、`-0` と `+0`、また NaN／Infinity と null はそれぞれ同じハッシュ入力になる。派生列の値は `computeDerived()` の結果をそのまま行へ格納するため、非有限値がデータセットに入る経路もある。

一方、`analysis-dependencies.js` の `diffWorksheetRows()` は `Object.is()` で比較するため、`-0` と `+0` の変更自体は検出し、依存カードを stale にする。しかし、`classifyByData()` は状態判定時に現在の分析シグネチャを再計算し、保存済みシグネチャと一致すれば `latest` を返す。負のゼロと正のゼロでシグネチャが変わらないため、stale にされたカードが latest と誤判定される。

さらに `dataset-versions.js` の `datasetVersionKey()` も同じ `analysisSignature()` を使うため、これらの値の変更前後でデータセット版キーが同じになる。`addVersion()` は同じキーの版が既にあると新しいスナップショットを保存しないため、別内容のデータ版が同一版として統合される。また、保存時の `clone()` 自体も `JSON.stringify()` を使うため、保存されたデータセット内の `-0` は `+0` に、NaN／Infinity は null に変わる。

同じ `JSON.stringify` の扱いにより、データセルに NaN／Infinity が残る経路がある場合、それらも null と同じハッシュ入力になる。

## 影響

- `-0` と `+0` を区別する処理を使う分析で、元データが変更されても Notebook カードが latest と表示される。
- 古い結果が現在のデータから計算された結果であるかのように扱われ、再計算が促されない。
- 「分析時のデータを読み戻す」機能でも、`-0` と `+0` のデータ版が同一キーになり、元のデータを正確に復元できない。
- 符号付きゼロの違いは逆数などの処理結果に影響し、NaN／Infinity と null も異なるデータ状態であるため、カードの freshness 表示と実データが不整合になる。

## 修正の方向

ハッシュ入力を JSON.stringify に任せず、数値を型付きで正規化し、`Object.is(value, -0)`、`Number.isNaN(value)`、`value === Infinity`、`value === -Infinity` をそれぞれ専用表現にする。データセット版の複製も可逆な値変換または structuredClone で行い、ハッシュと保存内容の両方で負のゼロを保持する。既存の `diffWorksheetRows()` と同じ値同一性の規則を、分析シグネチャにも適用する。

## 根拠の区分

- **ソースを読んで確認:** `createHasher().add()` はセル値を `JSON.stringify()` で文字列化する。
- **ソースを読んで確認:** `analysisSignature()` は使用列の各行値をハッシュに追加する。
- **ソースを読んで確認:** `diffWorksheetRows()` は `Object.is()` で比較し、`-0` と `+0` を異なる値として検出する。
- **ソースを読んで確認:** `classifyByData()` は現在のシグネチャが保存済みシグネチャと一致すると `latest` を返す。
- **ソースを読んで確認:** `datasetVersionKey()` は `analysisSignature()` を使用し、`addVersion()` は同じキーが存在すると新しい版を保存しない。
- **ソースを読んで確認:** `dataset-versions.js` の `clone()` も `JSON.stringify()` を使用する。
- **仕様上確認:** `JSON.stringify(-0)` は `"0"`、NaN／Infinity は `"null"` を出力する。
- **ソースを読んで確認:** `derived-columns.js` は計算結果の値をそのまま派生列へ格納する。
- **未確認:** `-0` から `+0` へ編集した実データで Notebook カードが latest に戻る実ブラウザー再現。
