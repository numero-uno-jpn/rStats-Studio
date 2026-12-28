# 131. リッチクリップボード非対応時のレポートコピーが、非同期キャプチャ後に writeText を呼ぶため失敗する

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/composables/useResultExport.js`
- **関連ファイル:** `src/services/report-section.js`、`src/components/ReportFigureCapture.vue`
- **該当箇所:** `copyReport()` の `!canCopyImage()` 分岐
- **重要度:** 中（ClipboardItem を利用できないブラウザーでレポートのテキストコピーが失敗する可能性）

## 発生条件

- `canCopyImage()` が false になるブラウザーまたは環境である。
- 結果メニューから「レポートをコピー」を選択する。
- レポート作成に図の非同期キャプチャが必要である。

## 原因

`copyReport()` は最初に `makeReport(record)` を呼び出す。`makeReport()` は `captureFigures([record])` を await するため、図のレンダリングが完了するまで非同期に待つ。

リッチクリップボードが使えない場合の分岐は、その後に `await plain` でレポート本文を取得し、さらにその後で `navigator.clipboard.writeText()` を呼び出す。

しかし、Clipboard API の `writeText()` はブラウザーによってユーザー操作に伴う一時的な activation を要求する。クリック直後ではなく、図キャプチャ完了後に呼び出すため、その activation が失効してコピーが拒否される可能性がある。

リッチクリップボード分岐では、クリック処理中に Promise を含む `ClipboardItem` を作って `navigator.clipboard.write()` を呼んでいるため、この問題を回避している。プレーンテキスト分岐だけが非同期処理の後に clipboard API を呼ぶ。

## 影響

- ClipboardItem 非対応環境では、図のないテキストレポートをコピーする操作でも失敗する可能性がある。
- 利用者には `copyFailed` が通知されるが、同じ操作を繰り返してもキャプチャ時間が長い限り再現する場合がある。
- レポートのダウンロードは成功しても、コピーだけがブラウザー依存で失敗する。

## 修正の方向

プレーンテキスト分岐では、画像キャプチャを待たずに本文を作成できる経路を用意し、クリックのユーザー activation が有効な間に clipboard API を呼ぶ。対応ブラウザーでは `ClipboardItem` の `text/plain` のみを使う方法も検討する。非対応環境向けには、ユーザー操作を再度要求するコピー用テキスト欄などのフォールバックを設ける。

## 根拠の区分

- **ソースを読んで確認:** `makeReport()` は `captureFigures()` を await してからレポートを返す。
- **ソースを読んで確認:** `!canCopyImage()` 分岐はレポート取得後に `navigator.clipboard.writeText()` を呼ぶ。
- **ソースを読んで確認:** リッチクリップボード分岐は `ClipboardItem` を作り、Promise を渡して同じ処理内で `navigator.clipboard.write()` を呼ぶ。
- **未確認:** ClipboardItem 非対応ブラウザーで図キャプチャに時間がかかる状態での実コピー再現。
