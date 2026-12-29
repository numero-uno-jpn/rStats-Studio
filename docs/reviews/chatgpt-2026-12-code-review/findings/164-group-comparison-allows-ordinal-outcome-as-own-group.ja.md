# 164. 群間比較で順序尺度のアウトカム列をそのまま群変数にも指定できる

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/analyses/group-tests/GroupsForm.vue`、`src/analyses/group-comparison/run.js`、`src/analyses/require-variables.js`
- **該当箇所:** `GroupsForm.vue` の `outcomes` と群変数欄、`run.js` の `outcome`／`grouping` 取得
- **重要度:** 中（同じ順序尺度変数を自分自身の群分けに使う検定を実行する）

## 発生条件

群間比較で、順序尺度の列 A をアウトカムとして選択し、同じ列 A を群変数として選択する。数値型・文字列型いずれの ordinal 列でも候補になり得る。

## 原因

`GroupsForm.vue` の `outcomes` は連続数値列に加えて `role === 'ordinal'` の列も含める。一方、群変数欄は `kind="category"` であり、順序尺度列も候補に含まれる。

この 2 つの欄は互いを `exclude` しておらず、同じ ordinal 列を両方に選択できる。`group-comparison/run.js` も `outcome` と `grouping` の ID が同じか検証しない。順序尺度アウトカムの場合は `orderCodes()` で値を順位化した後、同じ列を群分けにも使って検定を実行する。

## 影響

- 同じ順序尺度変数をアウトカムと群変数に使い、値自身で分けた群の間で値自身を比較する自己比較が実行される。
- 群間差や傾向の検定結果が表示されるが、独立した群とアウトカムの関係を検定したものではない。
- フォームで有効な選択肢として表示されるため、利用者が自己比較であることに気づきにくい。

## 修正の方向

アウトカム欄から群変数を除外し、群変数欄からアウトカムを除外する。実行側でも `outcome.id === grouping.id` を検証して入力エラーにする。同じ ordinal 列を両方に指定した場合、群間比較 API が呼ばれないテストを追加する。

## 根拠の区分

- **ソースを読んで確認:** `GroupsForm.vue` の `outcomes` は `role === 'ordinal'` を含む。
- **ソースを読んで確認:** 群変数欄は `kind="category"` で、ordinal 列を候補に含める。
- **ソースを読んで確認:** 2 欄に相互の `exclude` がない。
- **ソースを読んで確認:** `group-comparison/run.js` は outcome と grouping の ID が同じか検証せず、同じ列を使って検定を行う。
- **未確認:** ブラウザー上で同一 ordinal 列をアウトカム・群変数へ指定して実行した際の手動再現。
