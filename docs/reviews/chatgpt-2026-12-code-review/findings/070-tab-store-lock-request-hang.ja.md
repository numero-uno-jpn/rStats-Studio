# 70. Web Locks の要求失敗時に tab-store の初期化 Promise が永久に解決しない

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/services/tab-store.js`
- **該当箇所:** 39–46行、77–80行
- **重要度:** 中（起動時のタブ状態初期化が停止する）

## 発生条件

`navigator.locks` が存在する環境で、`navigator.locks.request()` が `SecurityError`／`AbortError` などで reject する。

## 原因

`hold(id)` は Promise を作り、その中で `navigator.locks.request(...)` を呼ぶ。ロック要求の callback が実行されれば `resolve(Boolean(lock))` されるが、`request()` 自体が reject した場合の `.catch()` も reject 用の処理もない。

この場合、内側の request Promise は reject する一方、`hold()` が返す外側の Promise は resolve／reject のどちらにも到達せず、永久に pending のままになる。

`openTabStore()` は既存タブ ID のロック確認、および新しいタブ ID のロック取得で `hold()` を await する。したがって Web Locks 要求が reject すると `openTabStore()` も完了せず、`useTabState.start()` がその後の初期化へ進めない。

## 影響

該当環境ではアプリ起動時のタブ状態初期化が停止し、Work セッションの起動や画面状態の復元まで進まない。ロックを取得できないだけなら新しい tab ID で続行できるが、現在の実装ではそのフォールバックに到達しない。

## 修正の方向

`navigator.locks.request()` に reject handler を付け、失敗時は `resolve(false)` してロックなしの新しい tab ID へフォールバックする。外側 Promise が必ず settle する構造にし、Web Locks が利用できない／失敗する環境でも初期化を止めない。

## 根拠の区分

- **ソースを読んで確認:** `hold()` の外側 Promise は callback 実行時にしか resolve されず、request reject 時の処理がない。
- **ソースを読んで確認:** `openTabStore()` は `hold()` を await してから store を返す。
- **仕様上確認:** Web Locks の `request()` はロック要求自体が reject する場合がある。
- **未確認:** Web Locks 要求を reject させて起動停止を再現する実ブラウザー操作。
