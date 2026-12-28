# 69. Ctrl+Shift+R の「最初から」処理が同一タブの sessionStorage 全体を消去する

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/composables/useTabState.js`
- **該当箇所:** 12–13行、170–175行
- **重要度:** 中（同一オリジン内の別アプリのタブ状態まで失われる）

## 発生条件

rStats Studio を開いたタブで Ctrl+Shift+R を実行し、ページが実際に離脱する。その前に、同じタブで同一オリジン上の別アプリ／別ページが sessionStorage に状態を保存している。

## 原因

この composable は自アプリ用の sessionStorage キーとして `rStatsStudioTabView` と `rStatsStudioTabRestoring` を定義し、通常の削除には `session.drop(key)` を用意している。

しかし「最初から」再読み込みする場合の `onHide()` は、`sessionStorage.clear()` を呼ぶ。これは rStats Studio のキーだけでなく、同じタブの同一オリジンに保存されたすべての sessionStorage キーを削除する。

GitHub Pages のユーザーサイトでは、複数リポジトリのプロジェクトページが同じ `username.github.io` オリジンを共有する。同じタブで別プロジェクトページへ移動した場合、そのページの sessionStorage 値も同じストレージ領域に属する。

## 影響

利用者が rStats Studio の状態だけを初期化するつもりでも、同じタブで同一オリジン上の別アプリが保持していた sessionStorage の状態まで失われる。別アプリ側で未保存の画面状態や一時的な作業状態を復元できなくなる可能性がある。

## 修正の方向

`sessionStorage.clear()` を使わず、rStats Studio が所有する `VIEW_KEY` と `RESTORING_KEY` だけを `session.drop()` で削除する。今後キーを追加する場合も、アプリ所有キーの一覧を管理してその範囲だけを消去する。

## 根拠の区分

- **ソースを読んで確認:** アプリ専用キーは 2 件に限定して定義され、`session.drop()` も存在する。
- **ソースを読んで確認:** Ctrl+Shift+R 後の pagehide 処理は `sessionStorage.clear()` を呼ぶ。
- **仕様上確認:** sessionStorage はオリジン単位かつトップレベル閲覧コンテキスト（タブ）単位で分離され、同じタブで同一オリジン内を移動しても共有される。
- **未確認:** 別の GitHub Pages プロジェクトに sessionStorage を設定した状態で rStats Studio の Ctrl+Shift+R を実行する実操作。
