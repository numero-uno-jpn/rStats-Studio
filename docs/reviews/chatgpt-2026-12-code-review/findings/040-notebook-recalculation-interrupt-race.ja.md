# 40. 前景分析開始後、待機中の Notebook 再計算が再びバックグラウンド実行を開始する

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/composables/useAnalysisNotebook.js`
- **該当箇所:** 655–710行
- **重要度:** 高（前景分析と Notebook 再計算が同時に進み、実行状態が競合する）

## 発生条件

Notebook の古いモデル依存カードを再計算するキューが、依存モデルを準備するため `readyModels()` を await している間に、利用者が通常の前景分析を開始する。

## 原因

`drainNotebookRecalculationQueue()` は、対象カード ID を `activeBackgroundRecordId` に設定した後、依存モデルを準備するため `await readyModels(...)` する。この時点では対象カード自身の status はまだ `stale` のままである。

その間に前景の `runAnalysis()` が始まると、先頭で `interruptBackgroundExecution()` が呼ばれる。しかし、同関数は対象カードの status が `running` の場合だけ状態を戻すため、まだ `stale` の対象カードには何もせず、ID を再計算キューへ戻して `activeBackgroundRecordId` を null にする。

その後、先行する `readyModels()` が完了すると、元の drain 処理は `cardOf(id)?.status !== 'stale'` しか確認しない。対象カードは依然 `stale` なので、そのまま `runAnalysis({ targetRecordId: id, background: true })` を開始する。ここには前景分析が実行中か、バックグラウンド実行世代が変わったかを再確認する処理がない。また `activeBackgroundRecordId` はすでに null なので、この新しいバックグラウンド実行は以後の `interruptBackgroundExecution()` からも追跡されない。

## 影響

前景分析の開始によって中断されたはずの Notebook 再計算が、依存モデルの待機から復帰した後に再開し、前景分析と同時に実行される。両方が Notebook の状態や実行状態を更新するため、カードの status・結果表示・キャンセル状態が競合し得る。Worker が使えないページ内実行では複数の計算が同時に走り、メインスレッド負荷も増える。

## 修正の方向

`readyModels()` の await 後に、少なくとも次を再確認してから対象カードの実行を開始する。

- `analysisStatus.value !== 'running'`
- 開始時に保存した `backgroundExecutionSequence` が現在値と一致する
- `activeBackgroundRecordId === id` であり、対象カードが依然として再計算対象である

中断された drain はそのまま終了し、キュー再開は前景分析の完了後に行う。世代番号を使う場合は、`readyModels()` 内部の処理完了後にも古い drain が続行できないようにする。

## 根拠の区分

- **ソースを読んで確認:** drain は依存モデルの準備を await した後、カード status しか確認せずバックグラウンド実行へ進む。
- **ソースを読んで確認:** 前景分析開始時の interrupt は、対象カードがまだ stale の場合に active ID を解除してキューへ戻すが、await 中の drain 自体は停止しない。
- **ソースを読んで確認:** `runAnalysis({ background: true })` の開始条件には前景分析実行中かどうかの確認がない。
- **未確認:** readyModels を遅延させて前景分析を開始する実ブラウザーテスト。
