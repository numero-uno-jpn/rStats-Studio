# 156. 階層的クラスタリングの members が使用行数と異なっても、実行前に検証されない

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/analyses/multivariate/Form.vue`、`src/services/multivariate-analysis.js`、`src/multivariate/hclust.ts`（rStats.js）
- **該当箇所:** `parseMembers()` と `runMultivariateAnalysis()` の `method === 'cluster'` 分岐
- **重要度:** 低（入力数の不一致が解析エンジンの実行時例外として表面化する）

## 発生条件

階層的クラスタリングで「各行が代表する件数（members）」を入力し、その数列の要素数を、欠損値除外後に実際に使われる行数と異なる状態にする。例えば、完全ケースが 5 行なのに members を 4 個または 6 個入力する。

## 原因

`parseMembers()` は各値が有限かつ正であることだけを検証し、要素数を検証しない。クラスタリング分岐はそのまま `multivariate.hclust(dissimilarities, { members })` に渡す。

rStats.js の `hclust()` は `members.length === d.size` を要求するため、長さが異なると `RangeError('invalid length or values of members')` を投げる。Studio 側では `prepared.rows.length` と `members.length` を比較していないので、入力欄で検出できる不一致がエンジン呼び出しまで進み、エンジン由来のエラーとして表示される。

フォームの説明は「使用する行ごとに 1 つ」と案内しているため、完全ケース除外や行フィルター後の行数と一致しない場合も、Studio 側で具体的に知らせる必要がある。

## 影響

- members の入力数が使用行数と違うと、クラスタリング全体が失敗する。
- 利用者にはどの入力条件が間違っているかが分かりにくい、エンジン内部のエラー文が表示される。
- 行フィルターや欠損値により使用行数が変わった場合、以前の members を残したまま実行して失敗する。

## 修正の方向

`prepared.rows.length` を確定した後、members が指定されている場合はその長さと一致することを実行前に検証し、入力欄に対応する翻訳済みエラーを返す。行フィルター・完全ケース除外後の行数に対して、members の要素数が不足／超過するテストを追加する。

## 根拠の区分

- **ソースを読んで確認:** Studio の `parseMembers()` は正の有限値のみを検証し、要素数を確認しない。
- **ソースを読んで確認:** クラスタリング分岐は `members` を `hclust()` に渡すが、`prepared.rows.length` との比較がない。
- **ソースを読んで確認:** rStats.js `src/multivariate/hclust.ts` は `options.members.length !== n` を明示的に拒否し、`n` は距離オブジェクトのサイズである。
- **ソースを読んで確認:** `Form.vue` の説明文は、使用行ごとに件数を 1 つずつ入力すると案内している。
- **未確認:** ブラウザー上で不一致の members を入力して実行した際の手動再現。
