# 107. 確認ダイアログを別の確認要求で置き換えると、最後に閉じた後のフォーカス復帰先が元の起点ではなくなる

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/components/AppDialogHost.vue`
- **関連ファイル:** `src/composables/useNotifications.js`
- **該当箇所:** `AppDialogHost.vue` の `opener` 記録と `state.dialog` watcher
- **重要度:** 低〜中（確認ダイアログの連続表示後にキーボード操作のフォーカス位置が失われる）

## 発生条件

1. ある操作から `confirmDialog()` を呼び出し、確認ダイアログを開く。
2. そのダイアログが開いている間に、別の処理からもう一度 `confirmDialog()` を呼び出す。
3. 置き換えられた2つ目のダイアログを閉じる。

## 原因

`useNotifications.js` の `confirmDialog()` は、既に `state.dialog` がある場合、その Promise を `false` で解決してから新しいダイアログを設定する。旧ダイアログの resolve は `state.dialog = null` を行うが、その直後に新しいオブジェクトが設定されるため、Vue の通常の watcher は中間の null 状態を描画せず、新しいダイアログへの置き換えとして処理する。

`AppDialogHost.vue` の watcher は、新しい `dialog` が設定された場合に毎回 `document.activeElement` を `opener` に保存する。置き換え時点では旧ダイアログがまだ開いているため、`document.activeElement` は旧ダイアログ内のキャンセルボタンなどであり、最初に確認を要求した画面上の要素ではない。

その後、新しいダイアログを閉じると、watcher は保存した旧ダイアログ内の要素へフォーカスを戻そうとする。元の起点要素は保持されていないため、フォーカス復帰が正しく行われない。

## 影響

- 連続した確認要求の後、キーボード利用者のフォーカスが閉じたダイアログ内に残る、またはブラウザーにより別の場所へ移される。
- 元の操作ボタンへ戻れず、画面上の現在位置を見失う。
- ダイアログ置き換え時に確認対象は表示されるが、終了後のフォーカス管理が不整合になる。

## 修正の方向

確認ダイアログが既に開いている場合の置き換えでは、最初のダイアログを開いた時点の起点要素を保持し続ける。ダイアログが完全に閉じるまで `opener` を上書きしないようにする。

## 根拠の区分

- **ソースを読んで確認:** `confirmDialog()` は既存ダイアログを resolve した後、同じ同期処理内で新しい `state.dialog` を設定する。
- **ソースを読んで確認:** `AppDialogHost.vue` は `state.dialog` が truthy になるたびに `document.activeElement` を `opener` へ上書きする。
- **ソースを読んで確認:** ダイアログを閉じると、`AppDialogHost.vue` は最後に保存された `opener` へフォーカスを戻す。
- **未確認:** 2つの確認要求が重なる実ブラウザー操作でのフォーカス遷移。
