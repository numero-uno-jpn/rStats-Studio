# 40. Notebook のバックグラウンド再計算が前景分析の開始後に再開する

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/composables/useAnalysisNotebook.js`
- **該当箇所:** 341行前後、655–700行
- **重要度:** 高（分析実行状態の競合）

## 発生条件

Notebook のバックグラウンド再計算キューが、依存モデルを `readyModels()` で準備している間に、利用者が別の前景分析を開始する。

## 原因

前景分析の開始時には `runAnalysis()` が `interruptBackgroundExecution()` を呼び、バックグラウンド実行シーケンスを無効化して、実行中カードを元の状態に戻す。

しかし、キュー側の `drainNotebookRecalculationQueue()` は `await readyModels(...)` から戻った後、対象カードが `stale` かどうかしか確認していない。前景分析が始まったか（`analysisStatus` が `running` か）を再確認せず、続けて `runAnalysis({ targetRecordId: id, background: true })` を呼ぶ。

このバックグラウンド呼び出しは `background` が真のため、前景分析開始時の割り込み処理を通らず、また `analysisStatus` が `running` でも開始を拒否しない。結果として、前景分析の開始後に、割り込み済みのバックグラウンド再計算が新しい実行として復活する。

## 影響

- 前景分析中にもバックグラウンド再計算が開始され、Notebook のカード状態と実行状態が競合する。
- Worker が利用できない実行経路では、`analysis-runner.js` の `inPage` 経路が各ジョブを直ちに `runHere()` で実行するため、前景とバックグラウンドの計算が並行し得る。
- Worker 経路でもジョブキューに不要なバックグラウンド処理が追加され、前景分析と依存モデルの準備順序が不安定になる。

## 修正の方向

`readyModels()` の await 後、バックグラウンド分析を開始する直前に、当該キュー実行がまだ有効であること（少なくともバックグラウンド実行シーケンス、対象カード ID・状態、および前景分析が実行中でないこと）をまとめて再検証する。前景分析が始まっていた場合はキュー項目を失わず、前景分析終了後に再開する。

## 根拠の区分

- **ソースを読んで確認:** `runAnalysis()` の前景開始時の割り込み、`interruptBackgroundExecution()` のシーケンス更新とカード状態復帰、`drainNotebookRecalculationQueue()` の await 後の判定、バックグラウンド実行開始。
- **ソースを読んで確認:** `src/services/analysis-runner.js` の Worker 不使用時は `runHere()` を直接起動する実装。
- **未確認:** このタイミングを固定した統合テストによる再現。既存の Notebook テストは実行ガード等の純粋関数を検証しており、このキューと前景分析の競合を検証するケースは確認できなかった。
