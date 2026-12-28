# 111. 先に開始したデータ読込が後から開始したインポートを上書きする

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/composables/useDataImport.js`
- **関連ファイル:** インポートダイアログを開く `src/App.vue` の処理
- **該当箇所:** `openImport()`、`cancelImport()`、`applyImportSettings()`
- **重要度:** 高（別ファイルのデータを選択したファイルのプレビューとして表示し、そのまま取り込む可能性）

## 発生条件

1. ファイル A のインポートを開始し、`readData(fileA)` が完了する前にダイアログをキャンセルする。
2. 続けてファイル B のインポートを開始する。
3. ファイル A の読込がファイル B の読込より後に完了する。

同様に、読込中に別のインポート要求が開始され、前の要求の成功または失敗が後から返る場合にも発生する。

## 原因

`openImport(file)` は `pendingImportFile.value = file` を設定してから非同期の `readData(file, options)` を待つが、要求ごとの識別子やキャンセル後の無効化を行っていない。

成功時は完了した要求の結果を無条件に `pendingDataset.value` へ設定し、失敗時は `pendingImportFile.value = null` とする。

一方、`cancelImport()` は `pendingImportFile` と `pendingDataset` を null にするだけで、進行中の `readData()` の結果を無効化しない。

したがって、キャンセル済みの A の読込が後から完了すると、B のファイル名を保持したまま A のデータセットが `pendingDataset` に設定される可能性がある。失敗した場合も、古い A の catch が B の `pendingImportFile` を null にしてしまう。

`confirmImport()` は現在の `pendingDataset` をそのまま取り込むため、ファイル名と実際に取り込まれるデータの対応が保証されない。

## 影響

- B を選択したつもりでも、A の内容を B のプレビューとして確認・取り込む可能性がある。
- 古い読込の失敗によって、新しいインポートのファイル選択状態が消される。
- キャンセル後に完了した読込結果が、次のインポート操作の状態へ混入する。

## 修正の方向

インポート要求ごとに世代番号またはトークンを発行し、成功・失敗のいずれも、現在の要求と一致する場合だけ状態を更新する。キャンセル時にも世代番号を進め、進行中の結果を無効化する。読込開始時には古い `pendingDataset` も明示的にクリアする。

## 根拠の区分

- **ソースを読んで確認:** `openImport()` は非同期読込の結果を要求識別なしで `pendingDataset` に設定する。
- **ソースを読んで確認:** `openImport()` の catch は要求識別なしで `pendingImportFile` を null にする。
- **ソースを読んで確認:** `cancelImport()` は進行中の読込を無効化する仕組みを持たない。
- **ソースを読んで確認:** `confirmImport()` はファイルと結果の対応を再確認せず、`pendingDataset` を取り込む。
- **未確認:** 読込時間の異なる2ファイルを連続して選択する実ブラウザー操作での再現。
