# 181. データ変更後のワークシート見出しに、再計算前のミニ分布が残る

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/components/Worksheet.vue`、`src/components/ColumnMiniDistribution.vue`、`src/services/column-distribution.js`
- **該当箇所:** `fillMini()`、`watch(() => props.dataset.revision)`
- **重要度:** 低（更新後のデータに対して古い分布図を一時表示する）

## 発生条件

ワークシートの列見出しにミニ分布が表示されている状態で、セル編集・行削除・データの入れ替えなどにより dataset revision が変わり、`columnDistribution()` の再計算に時間がかかる場合。

## 原因

`Worksheet.vue` の `fillMini()` は `mini.turn` を更新して古い非同期結果を無効化するが、新しい計算を始めるときに `mini.state.distribution` を `LOADING` に戻さない。初回の `decorateHeaders()` では `LOADING` で初期化される一方、revision watcher からの再計算では前回の distribution がそのまま残る。

そのため、データ変更後に `columnDistribution()` が完了するまで、更新前の bars／stats が列見出しのミニ分布に表示され続ける。

## 影響

- ワークシートのセル値は更新されているのに、同じ列の見出しミニ分布だけ古いデータを表す。
- 非同期処理が遅い環境では、古い分布が表示される時間が長くなる。
- 利用者が列の分布を見て入力値や変数定義を確認する際、更新前の分布を現在のものと誤認する可能性がある。

## 修正の方向

`fillMini()` の開始時に、対象の `mini.state.distribution` を `LOADING` に戻すか、更新中表示を別に持つ。データ revision の変更後、再計算が完了するまで旧分布が表示されないテストを追加する。

## 根拠の区分

- **ソースを読んで確認:** `decorateHeaders()` は初回のミニ分布を `LOADING` で初期化する。
- **ソースを読んで確認:** `fillMini()` は再計算開始時に distribution をクリアせず、await 後にだけ新しい値を設定する。
- **ソースを読んで確認:** dataset revision watcher は既存の header mini に対して `fillMini()` を再実行する。
- **未確認:** ブラウザー上で列分布の計算を遅らせた手動再現。
