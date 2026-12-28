# 132. Worker 非対応時のメインスレッド実行は cancelRuns の対象外で、停止要求が計算を中断しない

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/services/analysis-runner.js`
- **関連ファイル:** `src/composables/useAnalysisNotebook.js`
- **該当箇所:** `runJob()` の `inPage()` 分岐、`runHere()`、`cancelRuns()`
- **重要度:** 中（Worker が使えない環境では長時間計算を実際に停止できない）

## 発生条件

- `Worker` が存在しない、または Worker の読み込みに失敗して `unavailable` が true になる。
- 分析を実行する。
- 分析中に停止要求を行う。

## 原因

`runJob()` は `inPage()` が true の場合、`runHere(entry)` を直接呼び出して Promise を返す。この経路では `entry` を `active` や `queue` に登録しない。

一方、`cancelRuns()` は `queue` と `active` のエントリーだけを抽出・reject し、Worker を停止する。ページ内で実行中のジョブはどこにも登録されていないため、停止対象として見つからない。`runHere()` 自体もキャンセル状態や AbortSignal を受け取らず、`execute(job)` の完了まで実行を続ける。

Worker の起動後に読み込み失敗が起きた場合の `giveUp()` も、進行中・待機中のジョブを `runHere()` へ渡すだけで、その後の `cancelRuns()` からは追跡できない。

## 影響

- Worker 非対応・Worker 読み込み失敗時には、停止ボタンを押しても分析計算そのものは続く。
- 非同期処理が残る場合は、利用者が停止したつもりでも CPU・メモリを使い続ける。
- 同じ画面で別の分析を始めた後も、古い計算が並行して走り、ページの応答性をさらに悪化させる可能性がある。

## 修正の方向

ページ内実行のジョブも owner とともに追跡し、`cancelRuns()` でキャンセル状態を設定できるようにする。実行関数が協調的に中断できるよう、AbortSignal またはキャンセル世代番号を `execute()` へ渡し、長い処理の境界で確認する。同期処理で中断できない場合は、Worker が使えない環境では停止できないことを明示する。

## 根拠の区分

- **ソースを読んで確認:** `runJob()` は `inPage()` の場合、ジョブを `active`／`queue` に登録せず `runHere()` を直接呼ぶ。
- **ソースを読んで確認:** `cancelRuns()` は `active` と `queue` だけを停止対象にする。
- **ソースを読んで確認:** `runHere()` は `execute(job)` を待つだけで、キャンセル状態を確認しない。
- **ソースを読んで確認:** `giveUp()` は active と queue のジョブを `runHere()` へ移すが、以後のキャンセル追跡は行わない。
- **未確認:** Worker を無効にした環境で長時間分析を停止する実ブラウザー再現。
