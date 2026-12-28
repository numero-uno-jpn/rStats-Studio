# 136. 分析シグネチャが -0 と +0 を同一視し、データ変更後の Notebook カードを latest と誤判定する

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/services/analysis-signature.js`
- **関連ファイル:** `src/services/analysis-dependencies.js`、`src/composables/useAnalysisNotebook.js`
- **該当箇所:** `createHasher().add()`、`analysisSignature()`、`classifyByData()`
- **重要度:** 中〜高（符号付きゼロを含む列の変更後、古い分析結果が最新として扱われる）

## 発生条件

1. Notebook の分析カードが、`-0` を含む数値列を使って実行される。
2. そのセルを `+0` に変更する（または逆方向に変更する）。
3. Notebook のカード状態を再評価する。

## 原因

`analysisSignature()` は使用列の各セル値を `createHasher().add()` に渡す。`add()` は文字列以外の値を `JSON.stringify(value ?? null)` で文字列化してハッシュする。

JavaScript の `JSON.stringify(-0)` は `"0"` となるため、`-0` と `+0` は同じハッシュ入力になる。

一方、`analysis-dependencies.js` の `diffWorksheetRows()` は `Object.is()` で比較するため、`-0` と `+0` の変更自体は検出し、依存カードを stale にする。しかし、`classifyByData()` は状態判定時に現在の分析シグネチャを再計算し、保存済みシグネチャと一致すれば `latest` を返す。負のゼロと正のゼロでシグネチャが変わらないため、stale にされたカードが latest と誤判定される。

同じ `JSON.stringify` の扱いにより、データセルに NaN／Infinity が残る経路がある場合、それらも null と同じハッシュ入力になる。

## 影響

- `-0` と `+0` を区別する処理を使う分析で、元データが変更されても Notebook カードが latest と表示される。
- 古い結果が現在のデータから計算された結果であるかのように扱われ、再計算が促されない。
- 符号付きゼロの違いは逆数などの処理結果に影響するため、カードの freshness 表示と実データが不整合になる。

## 修正の方向

ハッシュ入力を JSON.stringify に任せず、数値を型付きで正規化し、`Object.is(value, -0)` を専用表現にする。NaN／Infinity も null と区別する。既存の `diffWorksheetRows()` と同じ値同一性の規則を、分析シグネチャにも適用する。

## 根拠の区分

- **ソースを読んで確認:** `createHasher().add()` はセル値を `JSON.stringify()` で文字列化する。
- **ソースを読んで確認:** `analysisSignature()` は使用列の各行値をハッシュに追加する。
- **ソースを読んで確認:** `diffWorksheetRows()` は `Object.is()` で比較し、`-0` と `+0` を異なる値として検出する。
- **ソースを読んで確認:** `classifyByData()` は現在のシグネチャが保存済みシグネチャと一致すると `latest` を返す。
- **仕様上確認:** `JSON.stringify(-0)` は `"0"` を出力する。
- **未確認:** `-0` から `+0` へ編集した実データで Notebook カードが latest に戻る実ブラウザー再現。
