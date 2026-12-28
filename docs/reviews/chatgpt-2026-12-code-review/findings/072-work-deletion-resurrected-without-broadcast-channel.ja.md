# 72. BroadcastChannel 非対応環境では、別タブで削除した Work が自動保存で復活する

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/services/work-store.js`、`src/composables/useWorkSession.js`
- **該当箇所:** `work-store.js` 127–135行、`useWorkSession.js` 259–271行、`work-store.js` 100–103行
- **重要度:** 中（削除操作が別タブの自動保存で取り消される）

## 発生条件

`BroadcastChannel` が利用できないブラウザーで、同じ Work を開いた二つのタブを使う。一方のタブで Work を削除し、もう一方のタブで自動保存が実行される。

## 原因

`deletedWorksChannel()` は `BroadcastChannel` が存在しない場合、通知も削除イベントも行わない no-op を返す。別タブで Work が削除されても、もう一方のタブの `workId` は残り、自動保存も停止しない。

その後 `saveTabWork()` が実行されると、`saveTarget()` は保存先 Work が存在しない場合に `newWork: false` を返す。削除済み ID をそのまま使って `works` と `projects` に再登録するため、削除した Work が復活する。

BroadcastChannel がある環境では削除通知を受けた側が `workId` をクリアして自動保存を止めるが、非対応環境には代替通知がない。

## 影響

利用者が別タブで削除した Work が、開いたままのタブの自動保存によって復活する。削除操作が永続せず、削除済みだと思っていた作業が一覧に再び現れる。

## 修正の方向

BroadcastChannel 非対応時は localStorage の storage event などで削除通知を代替する。または保存時に `workId` が既に存在しないことを検出した場合、同じ ID で暗黙に復活させず、新規 Work として保存するか、利用者に確認する。

## 根拠の区分

- **ソースを読んで確認:** BroadcastChannel 非対応時の `deletedWorksChannel()` は no-op を返す。
- **ソースを読んで確認:** Work 削除後の別タブ通知と、受信側の `workId` 解除は BroadcastChannel 経由だけで行われる。
- **ソースを読んで確認:** 保存先 Work が存在しない場合、`saveTarget()` は既存 ID のまま再保存する。
- **未確認:** BroadcastChannel 非対応環境で別タブ削除後に自動保存を発生させる実ブラウザー操作。
