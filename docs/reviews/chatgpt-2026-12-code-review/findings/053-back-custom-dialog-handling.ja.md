# 53. ブラウザー Back が独自 role dialog を閉じず、背後の画面を移動する

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/composables/useViewHistory.js`、`src/App.vue`
- **該当箇所:** `useViewHistory.js` 65–75行、`App.vue` 1227行
- **重要度:** 中（モーダル表示中に背後の画面履歴が変わる）

## 発生条件

インポートプレビューなど、ネイティブ `<dialog>` ではなく `role="dialog" aria-modal="true"` を付けた独自モーダルを表示している間に、ブラウザーの Back を押す。

## 原因

`useViewHistory.onPopState()` は、Back で先に閉じるべきモーダルを `document.querySelectorAll('dialog[open]')` だけで探している。ネイティブ dialog が見つかった場合は履歴を積み直して cancel イベントを送るが、独自の role dialog は検索対象にならない。

App のインポートプレビューは `<section role="dialog" aria-modal="true">` で実装されているため、開いていても検出されない。そのまま `entry.section` に応じて `show(entry)` が呼ばれ、背後の画面が移動する一方、インポートプレビューの状態は開いたまま残る。

## 影響

モーダルを閉じるために Back を押したつもりでも、背後の分析画面だけが切り替わり、モーダルは残る。モーダルの操作対象と画面履歴の対象が分離し、利用者にとって予測しにくい状態になる。

## 修正の方向

Back 処理で開いているモーダルを共通に検出できるようにする。ネイティブ dialog と `[role="dialog"][aria-modal="true"]` の両方を対象にし、それぞれの close/cancel API を呼ぶ。独自モーダルは、イベントを送るだけで閉じられない場合があるため、共通の close callback または状態管理経由で閉じる。

## 根拠の区分

- **ソースを読んで確認:** popstate 処理は `dialog[open]` しか検索せず、該当しなければ通常の画面履歴移動へ進む。
- **ソースを読んで確認:** インポートプレビューはネイティブ dialog ではなく `section[role="dialog"][aria-modal="true"]` である。
- **未確認:** インポートプレビューを開いた状態でブラウザー Back を押す実操作。
