# 73. 行フィルターが参照する列を削除すると、usedRows のコンパイルが例外になる

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/composables/useDatasetEditing.js`、`src/services/data-definitions.js`、`src/services/row-filter.js`、`src/analyses/did/Form.vue`、`src/analyses/multivariate/Form.vue`
- **該当箇所:** `useDatasetEditing.js` 336–340行・516–530行、`data-definitions.js` 154–158行、`row-filter.js` 418–423行、`did/Form.vue` 20行、`multivariate/Form.vue` 36行・44行
- **重要度:** 高（列削除後、行フィルターを使う複数の画面・処理で例外が発生する）

## 発生条件

行フィルター式が特定の列を参照している状態で、その列を変数一覧から削除する。その後、行フィルター適用済みデータを必要とする画面・処理が `usedRows()` を呼び出す。

## 原因

`deleteVariable()` は列と行データの値を削除した後、`keepExpressions()` を通して dataset をコミットする。`keepExpressions()` は列名変更時に行フィルター式を追従させるが、削除された列への参照は式に残す。削除時に行フィルターを無効化する処理や、欠損列を含む式を無効状態として扱う処理はない。

一方、`usedRows()` は行フィルター式が存在すると `compileRowFilter(expression, all)` を直接呼び出す。`compileRowFilter()` は式中の列名が現在の変数一覧に存在しない場合、`RowFilterError('unknownColumn')` を throw する。`usedRows()` 側にはこの例外を捕捉する処理がない。

この関数は実際に `did/Form.vue` と `multivariate/Form.vue` の computed からも直接呼ばれているため、対象フォームを開いたときにも例外が発生する。

## 影響

削除した列を参照する行フィルターが残ると、`usedRows()` を使う列要約・分析フォームなどの処理が例外で停止する。少なくとも DID と multivariate のフォームでは、条件付き選択肢を計算する computed が失敗する。利用者は行フィルターを手動で修正／解除するか、列削除を Undo しない限り、フィルター適用データを使う機能を正常に利用できない。

## 修正の方向

列削除時に、その列を参照する行フィルターを検出し、利用者に解除・修正を促すか、フィルターを無効状態として保持してデータ処理を止めないようにする。少なくとも `usedRows()` は `RowFilterError` を捕捉し、例外を画面全体へ伝播させず、無効なフィルター状態と原因を呼び出し側へ返す。列削除後のフィルター式を使ったテストを追加する。

## 根拠の区分

- **ソースを読んで確認:** `deleteVariable()` は列削除後も `rowFilter.expression` を保持し、`keepExpressions()` は削除列の参照を除去しない。
- **ソースを読んで確認:** `usedRows()` は `compileRowFilter()` を例外捕捉なしで呼び出す。
- **ソースを読んで確認:** `compileRowFilter()` は存在しない列名を `unknownColumn` として throw する。
- **ソースを読んで確認:** DID と multivariate のフォーム computed が `usedRows()` を直接呼び出す。
- **未確認:** 行フィルターで参照中の列を削除し、列要約・分析フォームを開く実ブラウザー操作。
