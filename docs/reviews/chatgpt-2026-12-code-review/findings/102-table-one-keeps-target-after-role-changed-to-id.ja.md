# 102. Table 1 に登録済みの列を ID 役割へ変更しても、対象行・グループ・相関列から除外されない

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/components/TableOneBuilder.vue`
- **関連ファイル:** `src/components/TableOneWizard.vue`、`src/services/table-one.js`
- **該当箇所:** `TableOneBuilder.vue` の `variables` と `shownTargets` computed
- **重要度:** 中（ID 列が Table 1 の変数として残り、意味のない要約や過大なカテゴリ表が作られる）

## 発生条件

1. Table 1 に、連続変数またはカテゴリ変数を行として追加する。
2. その変数の役割を、変数インスペクターなどから `id` に変更する。
3. Table 1 Builder に戻る。

## 原因

`TableOneBuilder.vue` の `variables` は `role !== 'id'` で候補列を除外している。一方、既存設定を反映する `shownTargets` は、`variableOf(target.column)` が存在するかだけを判定する。また、`grouping` は変数の存在だけを確認し、`continuousColumns` は数値型であることだけを確認する。いずれも `role === 'id'` になったかを確認しない。

そのため、変数の役割を ID に変更して候補一覧からは消えても、既存の Table 1 行・グループ列・相関列は設定に残る。`table` computed はこれらの設定を `buildTableOne()` に渡し、`table-one.js` 側もグループ変数は存在するかだけ、連続相関列は数値型かだけを確認する。対象行・グループ・相関列のいずれにも ID 役割による除外は行われない。

`TableOneWizard.vue` の `rowTargets` も、対象変数が存在するかだけを確認しているため、ウィザード内でも同じ行が残る。

## 影響

- 数値 ID 列は連続変数として扱われ、ID の平均・標準偏差など意味のない要約が Table 1 に残る。
- ID 列がグループ変数として残ると、ID ごとのグループが生成される。
- 数値 ID 列が相関列として残ると、ID と Table 1 の各対象変数との相関が表示される。
- 文字列 ID 列はカテゴリ変数として扱われ、患者 ID ごとのカテゴリ行や「水準数が多すぎる」という通知が出る可能性がある。
- 候補一覧からは消えているため、利用者にはなぜ Table 1 に残っているのか分かりにくい。
- 変数を ID 役割に変更した操作と、Table 1 の設定・表示が整合しない。

## 修正の方向

`shownTargets` と `TableOneWizard.rowTargets` の双方で、変数が存在するだけでなく `role !== 'id'` であることも確認する。グループ列・相関列・対象行のすべてで `role !== 'id'` を確認する。可能なら `buildTableOne()` 側でも ID 役割の設定を除外し、UI とサービスの両方で不正な設定が残らないようにする。

## 根拠の区分

- **ソースを読んで確認:** `TableOneBuilder.vue` の候補変数一覧は ID 役割を除外する。
- **ソースを読んで確認:** 同ファイルの `shownTargets` は変数の存在のみを確認し、ID 役割を除外しない。
- **ソースを読んで確認:** `TableOneWizard.vue` の `rowTargets` も変数の存在のみを確認する。
- **ソースを読んで確認:** `table-one.js` の `buildTableOne()` は対象変数の存在のみを確認し、グループ列・相関列の ID 役割も除外しない。
- **未確認:** 変数インスペクターで Table 1 対象列を ID 役割へ変更する実ブラウザー操作の確認。
