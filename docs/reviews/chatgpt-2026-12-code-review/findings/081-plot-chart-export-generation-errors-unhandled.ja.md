# 81. PlotChart の画像生成段階で失敗すると、保存・コピーのエラー通知が実行されない

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/components/PlotChart.vue`
- **該当箇所:** 198–221行
- **重要度:** 中（図の保存・コピーに失敗しても利用者に失敗理由が通知されない）

## 発生条件

チャートの「…」メニューから SVG 保存、PNG 保存、または画像コピーを実行し、画面上の描画とは別に行うエクスポート用チャートの生成・シリアライズが失敗する。たとえば Plot の遅延 import、エクスポート用 spec の実行、Plot.plot、standaloneChartSvg などが例外を投げる場合。

## 原因

`saveSvg()`、`savePng()`、`copyImage()` は、いずれも `exportSvg()` の await を try ブロックより前に置いている。try/catch が捕捉するのは、`exportSvg()` が正常に返した後のダウンロード・PNG変換・クリップボード操作だけである。

したがって、チャート生成や SVG シリアライズの段階で `exportSvg()` が reject すると、各関数内の `saveFailed`／`copyFailed` 通知へ到達しない。呼び出し側の `choose()` も `item.run()` を await せず、reject を捕捉しないため、利用者には失敗が通知されず、未処理の Promise rejection になる。

## 影響

保存やコピーが失敗したとき、利用者は操作が無視されたのか、ブラウザーの制限なのか、チャート生成の問題なのかを判断できない。アプリが用意している失敗通知も表示されないため、原因調査や再試行が難しい。

## 修正の方向

`exportSvg()` の await も try ブロック内へ含め、生成からダウンロード／コピーまでを一括して捕捉する。生成後に holder を作成するため、シリアライズに失敗した場合にも holder が残らないよう、`exportSvg()` 内でも DOM 追加後の処理を try/finally で保護する。

## 根拠の区分

- **ソースを読んで確認:** PlotChart.vue 198–209行の `exportSvg()` は Plot の読み込み、spec 実行、Plot.plot、SVG シリアライズを行う。
- **ソースを読んで確認:** 同ファイル211–221行では `await exportSvg()` が try ブロックの外にあり、後続処理だけが catch の対象となる。
- **ソースを読んで確認:** 同ファイル303–305行の `choose()` は `item.run()` を await／catch せずに呼び出す。
- **未確認:** エクスポート用 spec を意図的に失敗させ、画面上の通知が出ず Promise rejection になることの実操作確認。
