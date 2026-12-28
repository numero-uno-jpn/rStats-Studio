# 85. レポート図の描画失敗・タイムアウトが「除外数」に数えられず、欠落を通知しない

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/components/ReportFigureCapture.vue`、`src/components/ReportBuilder.vue`、`src/services/report-export.js`
- **該当箇所:** `ReportFigureCapture.vue` 20–37行、40–57行、`ReportBuilder.vue` 100行、`report-export.js` 139–140行
- **重要度:** 中（レポートから図が欠落しても、利用者に欠落が伝わらない）

## 発生条件

レポートへ Notebook の解析章を追加・更新する際、次のいずれかが発生する。

- PlotChart の描画がエラーになり、`data-render-error` が設定される。
- 図の描画が10秒以内に完了せず、`waitForCharts()` がタイムアウトする。
- 描画済み扱いにならず、host に SVG が存在しない。

## 原因

`chartsSettled()` は、`data-rendered === 'true'` または `data-render-error` のどちらかなら描画待ちを終了する。また `waitForCharts()` は10秒経過しても、タイムアウトしたことを戻り値や例外で通知しない。

その後 `capture()` は、`data-rendered !== 'true'` または SVG がない host を `continue` で飛ばすが、この場合 `skipped` を増やさない。`skipped` が増えるのは SVG の文字数が上限を超えた場合だけである。

ReportBuilder は `entry.skipped` を `snapshot.figuresSkipped` に保存し、report-export.js はその数が正の場合にだけ「図をレポートから除外した」という注記を出す。そのため、描画エラーやタイムアウトで図が欠落しても注記が出ない。

## 影響

レポートには解析結果や表が含まれているのに、図だけが欠落した状態で保存・ダウンロードされる。利用者には図が大きすぎて除外された場合と異なり、欠落した事実も理由も通知されない。レポートの読者は、図が存在しないのが元の解析結果の仕様なのか、キャプチャ失敗なのか判断できない。

## 修正の方向

描画エラー、タイムアウト、SVG未生成をそれぞれ捕捉し、除外数または失敗理由として結果に含める。必要であれば `figuresSkipped` を「サイズ超過数」だけに限定せず、失敗数・失敗理由も保持し、レポート本文に適切な注記を出す。タイムアウト時は部分キャプチャで続行するのか、キャプチャ全体を失敗として扱うのかも明示する。

## 根拠の区分

- **ソースを読んで確認:** ReportFigureCapture.vue 20–25行は描画エラーを settled と扱う。
- **ソースを読んで確認:** 同ファイル27–37行の waitForCharts() は10秒経過してもタイムアウト情報を返さず終了する。
- **ソースを読んで確認:** 同ファイル51行は描画未完了・SVG未生成の host を除外するが、skipped を増やさない。
- **ソースを読んで確認:** 同ファイル55行はサイズ超過の場合だけ skipped を増やす。
- **ソースを読んで確認:** ReportBuilder.vue 100行は entry.skipped を figuresSkipped として保存し、report-export.js 139–140行は figuresSkipped が正の場合だけ注記を出す。
- **未確認:** 描画失敗または10秒タイムアウトを発生させたレポートを実際に作成し、注記が表示されないことの操作確認。
