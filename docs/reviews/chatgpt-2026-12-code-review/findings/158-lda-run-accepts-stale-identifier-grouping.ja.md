# 158. LDA の群変数を ID 尺度へ変更しても、保存済み選択が実行時に拒否されない

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/analyses/multivariate/Form.vue`、`src/components/fields/ColumnField.vue`、`src/components/AnalysisVariablePicker.vue`、`src/services/multivariate-analysis.js`
- **該当箇所:** `groupings` computed、`keeps-other`、LDA 分岐の `grouping` 検証
- **重要度:** 中（識別子列を群ラベルとして扱い、誤った分類分析を実行する）

## 発生条件

LDA の群変数に選択済みの列について、データ定義画面で測定尺度を `id` に変更し、そのまま LDA を実行する。

## 原因

`Form.vue` の `groupings` は `role === 'id'` の列を候補から除外する。`ColumnField.vue` は `AnalysisVariablePicker` に `keeps-other` を渡し、選択済みの列が候補から外れても選択値を保持する。そのため、列の尺度を ID に変更するとフォーム上では「候補外」の列として残るが、設定値自体は消えない。

一方、`multivariate-analysis.js` の LDA 実行時検証は群変数の存在と型だけを確認し、`grouping.role === 'id'` を拒否していない。ID 尺度の列も `number`／`integer`／`text` などの許可型なら検証を通過し、群ラベルとして LDA に渡される。

## 影響

- 本来は群変数として使えない識別子列が、群変数として解析に渡される。
- 行ごとに異なる ID を持つ列では、ほぼ全行が別クラスになり、LDA が失敗するか、意味のない分類モデルになる。
- フォームで候補外と示されても、実行時の検証が一致していないため、利用者に明確な入力エラーを返せない。

## 修正の方向

LDA 実行時に `grouping.role === 'id'` を明示的に拒否する。必要に応じて、群変数の選択値が現在の `groupings` に含まれるかを実行前に検証し、候補外になった設定を利用者に再選択させる。

LDA の群変数を選択した後にその列を ID 尺度へ変更した場合、実行が入力エラーになるテストを追加する。

## 根拠の区分

- **ソースを読んで確認:** `Form.vue` の `groupings` は ID 尺度を除外する。
- **ソースを読んで確認:** `ColumnField.vue` は `keeps-other` を使い、候補から外れた選択値を保持する。
- **ソースを読んで確認:** `AnalysisVariablePicker.vue` は現在の候補にない値を `other` としてデータセットから表示するが、値を自動消去しない。
- **ソースを読んで確認:** `multivariate-analysis.js` の LDA 実行時検証は変数の型を確認するが、ID 尺度を拒否していない。
- **未確認:** ブラウザー上で群変数を ID 尺度へ変更して LDA を実行した際の手動再現。
