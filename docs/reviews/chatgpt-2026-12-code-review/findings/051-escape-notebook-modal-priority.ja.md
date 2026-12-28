# 51. ナビゲーションドロワーから開いた確認 dialog が Escape で閉じられない

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/App.vue`、`src/components/AppDialogHost.vue`
- **該当箇所:** `App.vue` 735–751行、`AppDialogHost.vue` 15–17行
- **重要度:** 中（モーダルのキャンセル操作が妨げられる）

## 発生条件

狭い画面で Notebook ドロワーまたはモバイルナビゲーションを開き、その中の Work メニューやカード操作から確認ダイアログを表示してから、確認ダイアログ内で Escape を押す。

## 原因

`handleGlobalKeydown()` は、設定ダイアログの特別処理の後、Notebook ドロワーやモバイルナビゲーションが開いている場合の Escape を先に処理する。この分岐は、モーダルダイアログが開いているかどうかを確認せず、`event.preventDefault()` を呼んで背後のドロワー／ナビゲーションを閉じる。

Notebook のカード削除や Work の操作などは `confirmDialog()` を使い、`AppDialogHost.vue` のネイティブ `<dialog>` を開く。その dialog は Escape による `cancel` イベントで false を返す設計だが、App の window keydown 処理がブラウザーの Escape 動作を先に prevent するため、dialog の cancel 処理に到達しない。

## 影響

利用者が確認ダイアログをキャンセルしようとして Escape を押すと、確認ダイアログは残ったまま背後のドロワー／ナビゲーションが閉じる。モーダルが前面に残るため、利用者は Escape で閉じられない状態に見える。

## 修正の方向

グローバル Escape の優先順位を整理し、ネイティブ `dialog[open]` または `[role="dialog"][aria-modal="true"]` が開いている場合は、Notebook ドロワー／モバイルナビゲーション／ペインの Escape 処理を実行しない。モーダル自身の cancel ハンドラーが最初に処理できるようにする。

## 根拠の区分

- **ソースを読んで確認:** Notebook ドロワーとモバイルナビゲーションの Escape 分岐は、モーダルの有無を確認せず `preventDefault()` して return する。
- **ソースを読んで確認:** AppDialogHost はネイティブ dialog の `cancel` イベントで確認を false にする設計である。
- **ソースを読んで確認:** Notebook の削除操作や Work メニューの操作は確認ダイアログを呼び出す。
- **未確認:** 狭い画面でドロワー／ナビゲーションと確認 dialog を同時に表示した実ブラウザー操作。
