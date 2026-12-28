# 131. 非同期の画像生成・レポート生成後に clipboard API を呼ぶため、ユーザー activation が失効する

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/composables/useResultExport.js`、`src/services/chart-export.js`
- **関連ファイル:** `src/services/report-section.js`、`src/components/ReportFigureCapture.vue`、`src/services/table-export.js`
- **該当箇所:** `copyReport()` の `!canCopyImage()` 分岐
- **重要度:** 中（ClipboardItem を利用できないブラウザーでレポートのテキストコピーが失敗する可能性）

## 発生条件

次のいずれかのコピー操作を行う。

- `canCopyImage()` が false になる環境で、結果メニューから「レポートをコピー」を選択し、レポート作成に図の非同期キャプチャが必要になる。
- Table 1／結果表の「PNG をコピー」を選び、SVG から PNG Blob を非同期生成する。

## 原因

`copyReport()` は最初に `makeReport(record)` を呼び出す。`makeReport()` は `captureFigures([record])` を await するため、図のレンダリングが完了するまで非同期に待つ。

リッチクリップボードが使えない場合の分岐は、その後に `await plain` でレポート本文を取得し、さらにその後で `navigator.clipboard.writeText()` を呼び出す。

しかし、Clipboard API の `writeText()` はブラウザーによってユーザー操作に伴う一時的な activation を要求する。クリック直後ではなく、図キャプチャ完了後に呼び出すため、その activation が失効してコピーが拒否される可能性がある。

同じ問題は `chart-export.js` の `copyPng()` にもある。`copyPng()` は `svgToPngBlob()` を await してから `ClipboardItem` を作り、`navigator.clipboard.write()` を呼ぶ。Table 1／結果表の PNG コピーは `table-export.js` からこの関数を呼ぶため、SVG のラスタライズが終わるまで clipboard API の呼び出しが遅れる。

一方、レポートのリッチクリップボード分岐では、クリック処理中に Promise を含む `ClipboardItem` を作って `navigator.clipboard.write()` を呼んでおり、ユーザー activation を保持しやすい構造になっている。

## 影響

- ClipboardItem 非対応環境では、図のないテキストレポートをコピーする操作でも失敗する可能性がある。
- PNG コピーでは、SVG のラスタライズに時間がかかると、ClipboardItem 対応環境でもコピーが拒否される可能性がある。
- 利用者には `copyFailed` が通知されるが、同じ操作を繰り返してもキャプチャ時間が長い限り再現する場合がある。
- レポートのダウンロードは成功しても、コピーだけがブラウザー依存で失敗する。

## 修正の方向

ClipboardItem が利用できる場合は、クリック処理中に `ClipboardItem` を作り、画像 Blob の Promise を渡して `navigator.clipboard.write()` を先に呼ぶ。プレーンテキスト分岐では、画像キャプチャを待たずに本文を作成できる経路を用意するか、ユーザー操作を再度要求するコピー用テキスト欄などのフォールバックを設ける。

## 根拠の区分

- **ソースを読んで確認:** `makeReport()` は `captureFigures()` を await してからレポートを返す。
- **ソースを読んで確認:** `!canCopyImage()` 分岐はレポート取得後に `navigator.clipboard.writeText()` を呼ぶ。
- **ソースを読んで確認:** リッチクリップボード分岐は `ClipboardItem` を作り、Promise を渡して同じ処理内で `navigator.clipboard.write()` を呼ぶ。
- **ソースを読んで確認:** `copyPng()` は PNG Blob を await してから `navigator.clipboard.write()` を呼び、`table-export.js` の PNG コピーがこの関数を利用する。
- **未確認:** ClipboardItem 非対応ブラウザーで図キャプチャに時間がかかる状態での実コピー再現。
