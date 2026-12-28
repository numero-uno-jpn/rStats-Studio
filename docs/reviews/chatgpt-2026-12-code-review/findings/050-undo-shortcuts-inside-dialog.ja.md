# 50. モーダルダイアログ内で Ctrl+Z / Ctrl+Y が背後のデータ履歴を操作する

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/App.vue`、`src/composables/useDatasetEditing.js`
- **該当箇所:** `App.vue` 718–779行、`useDatasetEditing.js` 241–263行
- **重要度:** 中（モーダル操作中に意図しないデータ変更）

## 発生条件

確認ダイアログ、Table 1 ウィザード、変数インスペクター、インポートプレビューなどのモーダル内で、テキスト入力欄ではなくボタン等にフォーカスがある状態で Ctrl+Z または Ctrl+Y を押す。

## 原因

App の `handleGlobalKeydown()` は、設定ダイアログを除き、モーダルダイアログ内かどうかを確認せず最後に `handleDatasetHistoryShortcut(event)` を呼ぶ。

`handleDatasetHistoryShortcut()` が除外するのは、入力欄・textarea・contenteditable にフォーカスがある場合などに限られる。ボタンにフォーカスがあるとその除外に該当せず、全体 Undo/Redo を実行する。モーダルの背景は inert でも、keydown はフォーカス中のモーダル要素から window まで伝播する。

## 影響

たとえば確認ダイアログの「キャンセル」ボタンにフォーカスして Ctrl+Z を押すと、ダイアログの操作ではなく、背後のデータセット編集が取り消される。Table 1 ウィザードの回答を選んでいる途中でも、確定前のドラフトとは無関係にデータが Undo される可能性がある。

## 修正の方向

グローバル Undo/Redo を呼ぶ前に、フォーカス要素が `dialog[open]` または `[role="dialog"][aria-modal="true"]` の内部にある場合は処理しない。ネイティブ dialog と独自 role dialog の両方を判定する。ダイアログ内で独自 Undo を提供する場合は、そのダイアログ側で明示的に処理する。

## 根拠の区分

- **ソースを読んで確認:** App は設定ダイアログ以外では、モーダル状態を問わず `handleDatasetHistoryShortcut()` を呼ぶ。
- **ソースを読んで確認:** Dataset Undo/Redo はボタン等へのフォーカスでも実行され、モーダル内を除外していない。
- **未確認:** 各モーダル内での実ブラウザー操作。
