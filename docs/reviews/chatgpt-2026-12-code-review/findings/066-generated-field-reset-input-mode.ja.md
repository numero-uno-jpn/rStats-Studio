# 66. GeneratedField の MoreOptions リセットが「列から入力」モードを解除しない

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/generated/GeneratedField.vue`、`src/generated/GeneratedForm.vue`
- **該当箇所:** `GeneratedField.vue` 25–31行、70–78行、`GeneratedForm.vue` 145–149行
- **重要度:** 中（リセット後も入力方式が意図せず固定される）

## 発生条件

生成分析フォームの「入力値を直接指定／列から取得」を切り替えられるフィールドで、一度「列から取得」を選び、その後 MoreOptions のリセットを実行する。

## 原因

`GeneratedField` は入力方式をローカル ref の `fromColumn` で保持し、`usesColumn` を `props.value?.column || fromColumn.value` で決める。

一方、MoreOptions に登録する reset callback は `emit('update', props.control.defaultValue)` だけで、`fromColumn.value` を false に戻さない。親の `GeneratedForm` は値を既定値に戻すが、子コンポーネントの入力方式状態は残る。そのため、既定値が直接入力側の値（または未設定）でも、`fromColumn` が true のまま列選択 UI が表示され続ける。

## 影響

利用者が MoreOptions からフィールドをリセットしても、入力方式が列選択のまま残り、直接入力欄に戻らない。リセット後に値が未設定になっても列選択 UI が残るため、既定状態に戻ったのか分かりにくく、再度「直接入力」を選ぶ必要がある。

## 修正の方向

reset callback で `fromColumn.value = false` も実行する。より堅牢にするなら、入力方式を親のフォーム state に含めるか、`props.value` の変更を監視して、列指定がなくなったときは typed mode に戻す。

## 根拠の区分

- **ソースを読んで確認:** `takesColumn()` 対象の control には `ways` が渡され、GeneratedField に入力方式切替 UI が表示される。
- **ソースを読んで確認:** MoreOptions の reset は値だけを更新し、ローカル `fromColumn` をリセットしない。
- **未確認:** 列選択後に MoreOptions の reset を押す実ブラウザー操作。
