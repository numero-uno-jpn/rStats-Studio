# 84. レポート図の同時キャプチャで対象 Notebook ブロックが上書きされ、図が欠落する

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/components/ReportBuilder.vue`、`src/components/ReportFigureCapture.vue`、`src/App.vue`
- **該当箇所:** `ReportBuilder.vue` 50–53行、93–103行、118–129行、227・255行、`ReportFigureCapture.vue` 40–46行、`App.vue` 859・1306行
- **重要度:** 中（レポートに追加・更新した解析章の図が欠落したり、別の操作で取得した図が混入したりする）

## 発生条件

1. レポートの新規作成、または「現在のNotebookから章を追加」を実行し、複数ブロックの図のキャプチャが始まる。
2. 図の描画完了を待っている間に、元ブロックが変更済みの章で「スナップショットを更新」を押す。
3. 2つ目のキャプチャ要求が、最初のキャプチャ処理が終わる前に開始される。

図の描画待ちは最大10秒続く。新規作成・章追加中は追加ボタンが無効になるが、各章の「スナップショットを更新」ボタンは `capturingFigures` によって無効化されていない。

## 原因

App.vue は単一の ReportFigureCapture インスタンスの `capture()` を ReportBuilder に渡す。ReportFigureCapture.capture() は、要求ごとに `records.value = list` として同じ reactive 配列を上書きし、その後 `waitForCharts()` を await する。処理中の要求を識別する ID、キュー、排他制御はない。

最初の capture が描画完了を待っている間に2つ目が呼ばれると、2つ目の `records.value` が最初の要求のキャプチャ対象も置き換える。最初の要求も、待機後に現在の root 内の `data-record-id` を走査するため、最初に要求した全ブロックではなく、後から要求されたブロックだけを含む Map を返し得る。

ReportBuilder.addFigures() は返された Map を現在の draft に反映する。最初の複数章キャプチャ中に1章の更新を開始すると、最初の要求で取得されるはずだった他の章の図が保存されない。

## 影響

複数の解析章をレポートへ追加した直後に1章を更新するなどの操作で、章のスナップショットには結果・表が保存されているのに図だけが欠落することがある。また、キャプチャ中に別のレポートへ切り替えると、完了した要求の Map がその時点の draft に反映され、同じ sourceBlockId を持つ章へ意図しないタイミングの図が設定される可能性がある。

## 修正の方向

ReportFigureCapture の capture 要求を直列化し、前の要求が完了するまで次の `records.value` を変更しない。あるいは要求ごとに独立した capture root を使う。併せて ReportBuilder 側でも、キャプチャ中は章更新・レポート切替・新規作成を抑止するか、要求開始時の draft ID と照合して、別の draft へ結果を反映しないようにする。

## 根拠の区分

- **ソースを読んで確認:** ReportFigureCapture.vue 40–46行は単一の `records` ref を上書きしてから非同期の `waitForCharts()` を待つ。
- **ソースを読んで確認:** 同ファイルの待機後の走査は、要求時の `list` ではなく、その時点の `root` の `data-record-id` を対象とする。
- **ソースを読んで確認:** ReportBuilder.vue 93–103行は capture を await するが、同時要求を直列化していない。118–129行の refreshSection も await せず addFigures を呼ぶ。
- **ソースを読んで確認:** ReportBuilder.vue 255行の更新ボタンは `capturingFigures` によって disabled にならず、227行の新規作成や保存済みレポート選択もキャプチャ中に操作できる。
- **ソースを読んで確認:** App.vue 859行は単一の ReportFigureCapture インスタンスへ全要求を渡している。
- **未確認:** 実ブラウザーで初回キャプチャ待機中に別章を更新し、他章の図が欠落することの操作確認。
