# 80. 別の列の再コード変換を編集すると、保存済みの対応表が消える

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/components/DataTransformDialog.vue`、`src/App.vue`
- **該当箇所:** `DataTransformDialog.vue` 48–72行、177行、`App.vue` 1303行
- **重要度:** 中（既存の再コード変換を編集する際に、設定済みの値の対応表が失われる）

## 発生条件

1. ある列の再コード変換を編集して、ダイアログを閉じる。
2. その後、別の列に作成済みの再コード変換を編集する。
3. 2つ目の変換の設定を読み込む際、前回の列 ID と今回の列 ID が異なる。

DataTransformDialog は App.vue で常時マウントされ、`open` prop だけで表示を切り替えるため、閉じた後も前回の `draft.source` が残る。

## 原因

`begin()` は編集対象の `derivedFrom` から `params.map`、`params.others`、`params.otherValue` を `draft.recode` に復元する。しかし同時に、`draft.source` を前回の値から今回の編集対象の列 ID へ変更する。

一方、177行の watcher は、`draft.source` が変わり、変更前の値が truthy で、現在の操作が `recode` なら、対応表 `draft.recode.map` を空にする。編集開始時の復元と同じ更新サイクルでこの watcher が動くため、前回と異なる列の再コード変換を編集すると、復元したばかりの `params.map` が消される。

この watcher は、利用者が操作中にソース列を変更した場合の対応表リセットと、編集開始時の初期化を区別していない。

## 影響

既存の再コード変換を編集するだけで、保存済みの値の対応表が失われる。その他の設定が `others: 'keep'` なら `recodeEmpty` によって保存できなくなる場合があり、そうでなければ対応表のない別の変換内容になり得る。既存設定を維持したまま編集できない。

## 修正の方向

編集開始時の初期化中はソース変更 watcher によるリセットを抑止する、または編集対象の `params.map` を watcher 実行後に復元するなど、初期化と利用者による列変更を区別する。後者の場合は、編集対象のレシピが常に正しく保持されることを確認する。

## 根拠の区分

- **ソースを読んで確認:** DataTransformDialog.vue 48行以降の `begin()` は draft を再初期化し、67行で編集元の列 ID を設定し、72行で保存済みの `params.map` を復元する。
- **ソースを読んで確認:** 同ファイル177行の watcher は、変更前の `draft.source` が truthy で `op.value === 'recode'` の場合、`draft.recode.map` を空にする。
- **ソースを読んで確認:** App.vue 1303行は DataTransformDialog を `v-if` で破棄せず、`open` prop で開閉するため、前回の `draft.source` が次回まで残る。
- **未確認:** 実ブラウザーで異なる列の再コード変換を連続して編集し、対応表が消えることの操作確認。
