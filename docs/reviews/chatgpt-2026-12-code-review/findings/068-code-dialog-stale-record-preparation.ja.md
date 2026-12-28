# 68. CodeDialog の非同期データ準備中に結果が変わると、古い分析のコードを表示する

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/components/CodeDialog.vue`、`src/services/code-check.js`
- **該当箇所:** `CodeDialog.vue` 25–56行、`code-check.js` 50–78行
- **重要度:** 中（表示中の分析名とコード／添付データが一致しない）

## 発生条件

小さなデータの結果で「コードを確認」を押す。CodeDialog は `withData()` が完了するまで native dialog を開かないため、その準備中に利用者が別の分析結果へ切り替える。または、準備中に閉じて別の結果で開き直す。

## 原因

CodeDialog は `props.open` だけを watch し、開いた時点の `props.record` をローカル変数に保存して `withData(record, made)` を await する。結果レコードが変わっても watcher は再実行されず、古いレコードの準備を無効化しない。

さらに小データ経路では、await の結果を先に `code.value` へ代入し、その後で `stopped()` を確認する。途中で閉じて別の結果を開いた場合、古い要求が遅れて完了すると、停止済みでも新しい CodeDialog の `code.value` を上書きしてから return する。

小データ経路では `withData()` が終わるまで `showModal()` が呼ばれないため、その間は画面操作が可能であり、結果レコードが変わり得る。

## 影響

CodeDialog のタイトルは現在の分析名を表示する一方、コード本文や JSON データファイルは前に選択した結果から生成される可能性がある。利用者が誤った分析のコードをコピーしたり、別の結果のデータを添付して保存したりするおそれがある。

## 修正の方向

`props.open` と `props.record`（少なくとも record ID／revision）の両方を監視し、どちらかが変わったら要求世代を更新する。非同期処理の結果はローカル変数に受け、世代が現在の要求と一致することを確認してから `code.value` に代入する。小データ経路も、準備中であることを先に表示して dialog を開く方式にすると、背後の結果切替との競合を避けやすい。

## 根拠の区分

- **ソースを読んで確認:** watcher は `props.open` のみを監視し、`props.record` の変更を監視しない。
- **ソースを読んで確認:** 小データ経路は `withData()` を await してから `showModal()` を呼ぶ。
- **ソースを読んで確認:** 小データ経路は await 結果を `code.value` に代入した後で `stopped()` を確認する。
- **ソースを読んで確認:** `withData()` はデータ走査・ファイル構築中に `setTimeout` を使って処理を分割し、await する。
- **未確認:** 小データ準備中に別の分析結果へ切り替える実ブラウザー操作。
