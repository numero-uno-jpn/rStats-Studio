# 97. YAML貼り付けの検証中に閉じても、遅れてインポートが開始される

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/components/PasteTableDialog.vue`、`src/services/pasted-data.js`、`src/services/yaml.js`、`src/App.vue`
- **該当箇所:** `PasteTableDialog.vue` の `onPaste()`・`useText()`・`props.open` watcher、`pasted-data.js` の `formatOfPasted()`、`yaml.js` の `readYaml()`
- **重要度:** 中（キャンセルした貼り付けデータが後からインポートされる。条件により同じデータの二重インポートも起こり得る）

## 発生条件

Data メニューの「貼り付けてインポート」で、YAML 形式のテキストを貼り付け、YAML の形式判定・解析が完了する前にキャンセルする。特に、アプリ起動後に初めて YAML を貼り付け、`js-yaml` の動的 import がまだ完了していない場合に発生する。

## 原因

貼り付け時の `onPaste()` は、データモードでは `useText(plain)` を直ちに呼び出す。`useText()` は `formatOfPasted(value)` を await し、完了後に `text.value !== value` だけを確認してから `emit('text', value)` を実行する。

YAML と判定された場合、`formatOfPasted()` は `readYaml()` を await する。`readYaml()` は `await import('js-yaml')` を行うため、解析完了まで非同期処理が継続する。

一方、ダイアログを閉じる `props.open` watcher はネイティブ dialog を閉じるだけで、進行中の `useText()` を無効化せず、`text.value` もクリアしない。そのため、キャンセル後も入力文字列が同じままなら、遅れて完了した `useText()` が `emit('text', value)` を実行する。

親の `App.vue` はこのイベントを受ける `importPasted()` でダイアログを閉じたうえ、無条件に `importPastedText()` を開始する。ダイアログがすでにキャンセルで閉じられたかどうかは確認しない。

さらに、貼り付けイベント自体が `useText()` を開始する一方、入力欄の「取り込む」ボタンも同じ `useText()` を呼ぶ。YAML 解析中に両方が実行されると、同じ文字列に対する複数の非同期処理がどちらも同じ `text.value` を確認してイベントを発行し、インポートを重複開始する可能性がある。

## 影響

- 利用者がキャンセルした YAML のインポートが、解析完了後に開始される。
- 貼り付け時の自動検証とボタン操作が重なると、同じデータのインポートが複数回開始される可能性がある。
- キャンセル操作と非同期処理の完了順によって挙動が変わり、利用者が意図しないデータセットへの切り替えにつながる。

## 修正の方向

ダイアログを閉じた時点で非同期検証要求を無効化する世代 ID／キャンセルトークンを設け、開始時の要求が現在も有効で、かつダイアログが開いている場合に限って結果を反映・イベント発行する。また、同一入力に対する検証処理を多重起動しないようにする。親側でも、閉じたダイアログから遅れて届いたイベントを受け付けない設計にすると安全性が高い。

## 根拠の区分

- **ソースを読んで確認:** `PasteTableDialog.vue` の `onPaste()` はデータモードで非同期の `useText()` を開始する。
- **ソースを読んで確認:** `useText()` は await 後に入力文字列の一致だけを調べ、ダイアログの開閉状態や要求 ID を調べずにイベントを発行する。
- **ソースを読んで確認:** `formatOfPasted()` は YAML の場合 `readYaml()` を await し、`readYaml()` は `js-yaml` を動的 import する。
- **ソースを読んで確認:** 閉じる watcher は dialog を閉じるだけで、進行中の検証を無効化しない。親の `importPasted()` はイベントを受けるとインポートを開始する。
- **未確認:** YAML の初回動的 import 中にキャンセルする実ブラウザー操作、および同一データの二重インポートの再現。
