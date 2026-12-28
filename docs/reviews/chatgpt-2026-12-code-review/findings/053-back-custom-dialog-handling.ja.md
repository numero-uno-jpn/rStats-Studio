# 53. ブラウザー Back が独自 role dialog を閉じず、背後の画面を移動する

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/composables/useViewHistory.js`、`src/App.vue`、`src/components/ReportBuilder.vue`
- **該当箇所:** `useViewHistory.js` 65–75行、`App.vue` 1227行・1269行、`ReportBuilder.vue` 215行
- **重要度:** 中（モーダル表示中に背後の画面履歴が変わる）

## 発生条件

インポートプレビュー、設定ダイアログ、ReportBuilder など、ネイティブ `<dialog>` ではなく `role="dialog" aria-modal="true"` を付けた独自モーダルを表示している間に、ブラウザーの Back を押す。

## 原因

`useViewHistory.onPopState()` は、Back で先に閉じるべきモーダルを `document.querySelectorAll('dialog[open]')` だけで探している。ネイティブ dialog が見つかった場合は履歴を積み直して cancel イベントを送るが、独自の role dialog は検索対象にならない。

App のインポートプレビューと設定ダイアログ、および ReportBuilder は `role="dialog" aria-modal="true"` を持つ section として実装されているため、開いていても検出されない。そのまま `entry.section` に応じて `show(entry)` が呼ばれ、背後の画面が移動する一方、独自モーダルの状態は開いたまま残る。

## 影響

モーダルを閉じるために Back を押したつもりでも、背後の分析画面だけが切り替わり、モーダルは残る。モーダルの操作対象と画面履歴の対象が分離し、利用者にとって予測しにくい状態になる。設定やレポート編集の途中で発生すると、別画面の上に古いモーダルが残ったように見える。

## 修正の方向

Back 処理で開いているモーダルを共通に検出できるようにする。ネイティブ dialog と `[role="dialog"][aria-modal="true"]` の両方を対象にし、それぞれの close API を呼ぶ。独自モーダルはイベントを送るだけで閉じられないため、共通の close callback または状態管理経由で閉じる。

## 根拠の区分

- **ソースを読んで確認:** popstate 処理は `dialog[open]` しか検索せず、該当しなければ通常の画面履歴移動へ進む。
- **ソースを読んで確認:** インポートプレビューと設定ダイアログは `App.vue` の section、ReportBuilder は独立コンポーネントの section として独自 role dialog を実装している。
- **未確認:** それぞれの独自モーダルを開いた状態でブラウザー Back を押す実操作。
