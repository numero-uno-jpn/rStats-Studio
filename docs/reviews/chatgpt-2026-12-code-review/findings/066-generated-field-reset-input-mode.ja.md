# 66. GeneratedField の MoreOptions リセットがローカルの入力方式状態を解除しない

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/generated/GeneratedField.vue`、`src/generated/GeneratedForm.vue`
- **該当箇所:** `GeneratedField.vue` 25–31行、70–78行、`GeneratedForm.vue` 145–149行
- **重要度:** 中（リセット後も入力方式が意図せず固定される）

## 発生条件

生成分析フォームの入力方式をローカル状態で切り替えるフィールドで、列から取得するモード、または自由入力モードを選んだ後、MoreOptions のリセットを実行する。

## 原因

`GeneratedField` は入力方式をローカル ref の `fromColumn` と `writes` で保持する。`usesColumn` は `props.value?.column || fromColumn.value`、自由入力表示は `writes.value` などで決まる。

一方、MoreOptions に登録する reset callback は `emit('update', props.control.defaultValue)` だけで、`fromColumn.value` と `writes.value` を初期状態へ戻さない。親の `GeneratedForm` は値を既定値に戻すが、子コンポーネントの入力方式状態は残る。

## 影響

- 列から取得するモードでリセットすると、既定値が直接入力側の値または未設定でも、列選択 UI が表示され続ける。
- 自由入力モードでリセットすると、既定値が標準選択肢でも、自由入力表示が残る場合がある。

利用者が MoreOptions からリセットしても、フィールドが既定の入力方式に戻らず、再度手動で方式を切り替える必要がある。

## 修正の方向

reset callback で `fromColumn.value = false` と `writes.value = false` も実行する。より堅牢にするなら、入力方式を親のフォーム state に含めるか、`props.value` の変更を監視して、列指定や自由入力値が解除されたときにローカル状態も同期する。

## 根拠の区分

- **ソースを読んで確認:** `takesColumn()` 対象の control には `ways` が渡され、GeneratedField に入力方式切替 UI が表示される。
- **ソースを読んで確認:** MoreOptions の reset は値だけを更新し、ローカル `fromColumn`／`writes` をリセットしない。
- **未確認:** 列選択／自由入力後に MoreOptions の reset を押す実ブラウザー操作。
