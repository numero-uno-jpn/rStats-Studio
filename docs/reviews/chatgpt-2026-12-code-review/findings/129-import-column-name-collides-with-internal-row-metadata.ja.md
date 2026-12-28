# 129. インポート列名が内部メタデータ名と衝突すると、列の値が行メタデータで上書きされる

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/services/rstats-io.js`
- **関連ファイル:** `src/data/validation.js`、`src/services/transforms/reshape.js`
- **該当箇所:** `makeVariables()` の `uniqueName())、`buildImportedRows()`
- **重要度:** 高（特定の列名を持つファイルを読み込むと、列の値が失われる）

## 発生条件

インポートするファイルに、次のいずれかの列名が含まれる。

- `__importMeta`
- `__sourceRowName`

特に SPSS／Stata など、欠損値タグや非有限値の元情報を保持するファイル、または行名を持つファイルで発生する。

## 原因

`makeVariables()` の `uniqueName()` は、内部予約名として `__rowId` だけを別名に変更する。`__importMeta` と `__sourceRowName` は通常の列名として許可される。

一方、`buildImportedRows()` は各変数の値を `row[variable.name]` に格納した後、行ごとの欠損値・非有限値メタデータがあれば `row.__importMeta = rowImportMeta` を設定する。また、入力ファイルに行名があれば `row.__sourceRowName = ...` を設定する。

そのため、インポート列名が内部メタデータ名と一致すると、先に格納した列の値が後段の内部メタデータ代入で上書きされる。さらに `validateDataset()` は `__rowId` だけを予約名として拒否し、他の内部キーとの衝突を検出しない。

## 影響

- `__importMeta` 列は、行にインポートメタデータが存在する場合、その列の値がメタデータオブジェクトに置き換わる。
- `__sourceRowName` 列は、ファイルに行名がある場合、その列の値が行名で置き換わる。
- 取り込んだデータが一部または全部失われても、列定義は残るため、利用者が気づかずに分析する可能性がある。

## 修正の方向

`__rowId` と同様に、内部で使用するすべての行プロパティ名を予約し、インポート時に安全な列名へ変更する。少なくとも `__importMeta` と `__sourceRowName` を `makeVariables()` の `uniqueName()` で保護し、`validateDataset()` と変数名生成処理でも同じ予約名一覧を共有する。

## 根拠の区分

- **ソースを読んで確認:** `makeVariables()` の `uniqueName()` は `__rowId` だけを特別扱いする。
- **ソースを読んで確認:** `buildImportedRows()` は列値を格納した後に `__importMeta` と `__sourceRowName` を設定する。
- **ソースを読んで確認:** `validateDataset()` は `__rowId` 以外の内部メタデータ名を予約していない。
- **ソースを読んで確認:** ワークシートや CSV 出力は `__sourceRowName` を行名メタデータとして参照する。
- **未確認:** 予約名と一致する列を持つ SPSS／CSV ファイルを実ブラウザーで読み込む再現。
