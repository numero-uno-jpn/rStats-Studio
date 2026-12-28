# 69. Ctrl+Shift+R の「最初から」処理が同一オリジンの sessionStorage 全体を消去する

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/composables/useTabState.js`
- **該当箇所:** 12–13行、170–175行
- **重要度:** 中（同一オリジン上の別アプリのタブ状態まで失われる）

## 発生条件

rStats Studio を開いた状態で Ctrl+Shift+R を実行し、ページが実際に離脱する。

## 原因

この composable は自アプリ用の sessionStorage キーとして `rStatsStudioTabView` と `rStatsStudioTabRestoring` を定義し、通常の削除には `session.drop(key)` を用意している。

しかし「最初から」再読み込みする場合の `onHide()` は、`sessionStorage.clear()` を呼ぶ。これは rStats Studio のキーだけでなく、同一オリジンに保存されたすべての sessionStorage キーを削除する。

GitHub Pages のユーザーサイトでは、複数リポジトリのプロジェクトページが同じ `username.github.io` オリジンを共有するため、別アプリが保存したタブ状態も消去され得る。

## 影響

利用者が rStats Studio の状態だけを初期化するつもりでも、同じオリジン上の別アプリが保持している sessionStorage の状態まで失われる。別アプリ側で未保存の画面状態や一時的な作業状態を復元できなくなる可能性がある。

## 修正の方向

`sessionStorage.clear()` を使わず、rStats Studio が所有する `VIEW_KEY` と `RESTORING_KEY` だけを `session.drop()` で削除する。今後キーを追加する場合も、アプリ所有キーの一覧を管理してその範囲だけを消去する。

## 根拠の区分

- **ソースを読んで確認:** アプリ専用キーは 2 件に限定して定義され、`session.drop()` も存在する。
- **ソースを読んで確認:** Ctrl+Shift+R 後の pagehide 処理は `sessionStorage.clear()` を呼ぶ。
- **仕様上確認:** sessionStorage はパス単位ではなくオリジン単位で分離される。
- **未確認:** 別の GitHub Pages プロジェクトに sessionStorage を設定した状態で rStats Studio の Ctrl+Shift+R を実行する実操作。
