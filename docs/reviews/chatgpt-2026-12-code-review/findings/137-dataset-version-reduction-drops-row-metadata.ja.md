# 137. データセット版のキーと縮小処理が行メタデータを無視し、元の情報が失われる

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/services/dataset-versions.js`、`src/services/analysis-signature.js`
- **関連ファイル:** `src/components/VariableInspectorDialog.vue`、`src/components/Worksheet.vue`
- **該当箇所:** `reduceToColumns()`、`pruneVersions()`
- **重要度:** 中（古い分析データを復元した際、列の元情報と行名が完全には復元されない）

## 発生条件

次のいずれかが起きる。

- セル値と列定義は同じだが、`__importMeta` または `__sourceRowName` が異なるデータセットを Notebook の分析時データとして保存する。
- データセット版の保存サイズが上限を超え、`pruneVersions()` が依存列だけを残す縮小版へ変換する。

その後、「分析時のデータを読み戻す」操作を行う。

## 原因

`datasetVersionKey()` は `analysisSignature()` を使うが、分析シグネチャは各行の `__rowId` と使用列の値だけをハッシュし、`__importMeta` と `__sourceRowName` を含めない。そのため、セル値・列定義が同じで行メタデータだけが異なるデータセットは同じ版キーになる。`addVersion()` は同じキーが既にあると新しいスナップショットを保存しないため、後から保存したデータセットのメタデータが失われる。

さらに、容量超過時に使われる `reduceToColumns()` は、データセットの変数定義を依存列だけに絞り、各行を次の情報だけで再構成する。

- `__rowId`
- 残す変数の値

元の行オブジェクトにある `__importMeta` と `__sourceRowName` はコピーされない。

`__importMeta` はインポート時の欠損値タグや非有限値など、セル単位の元情報を保持する。Variable Inspector はこれを参照してインポート注釈を表示する。`__sourceRowName` はワークシートの行見出しや行名付きエクスポートで使用される。

したがって、同じ値を持つ別の行メタデータの版が統合される場合も、縮小版から復元する場合も、残した列に付随するインポート注釈と元の行名は戻らない。列の値自体が残っていても、元データの完全な復元にはならない。

## 影響

- SPSS／Stata などから読み込んだ欠損値タグや非有限値の元情報が失われる。
- Variable Inspector のインポート注釈が消え、元の欠損値表現を確認できなくなる。
- 元の行名が消え、ワークシートの行見出しや行名付き CSV 出力が変わる。
- 行メタデータだけが異なるデータセット版が同一キーに統合され、後から保存した版の情報を復元できない。
- 利用者は「分析時のデータを読み戻す」で元データが復元されたと思うが、内部メタデータは復元されない。

## 修正の方向

`datasetVersionKey()` には分析シグネチャとは別に、`__importMeta` と `__sourceRowName` を含むデータセット全体の内容キーを使う。`reduceToColumns()` では `__importMeta` を保持列の variable ID だけに絞ってコピーし、`__sourceRowName` も各行に保持する。縮小時に不要列のセルメタデータだけを除き、残す列の付随情報は失わないようにする。

## 根拠の区分

- **ソースを読んで確認:** `datasetVersionKey()` は `analysisSignature()` を使い、同シグネチャは `__importMeta` と `__sourceRowName` をハッシュしない。
- **ソースを読んで確認:** `addVersion()` は同じキーが存在すると新しい版を保存しない。
- **ソースを読んで確認:** `reduceToColumns()` は `__rowId` と残す列値だけを `Object.fromEntries()` で再構成する。
- **ソースを読んで確認:** `pruneVersions()` は容量超過時に `reduceToColumns()` を呼び、`reduced: true` として保存する。
- **ソースを読んで確認:** `creationDataset()` は保存済みの縮小版を「分析時のデータ」として返す。
- **ソースを読んで確認:** `VariableInspectorDialog.vue` は `row.__importMeta` を参照してインポート注釈を表示する。
- **ソースを読んで確認:** `Worksheet.vue` は `__sourceRowName` を行見出しに利用する。
- **未確認:** 容量上限を小さくした状態でデータ版を縮小し、復元後のメタデータ欠落を実ブラウザーで確認する再現。
