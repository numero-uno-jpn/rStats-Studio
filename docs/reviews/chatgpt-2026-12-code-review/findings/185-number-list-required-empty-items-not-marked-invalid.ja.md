# 185. NumberListField の項目別入力は required でも全項目空欄のときエラーにならない

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/components/fields/NumberListField.vue`
- **該当箇所:** `error` computed の `missing` 判定
- **重要度:** 低（必須の数値リストを空欄のままでもフォーム上でエラー表示しない）

## 発生条件

`NumberListField` に `items` と `required` を渡し、項目別の数値入力をすべて空欄のままにする。

## 原因

`error` computed は、`props.items` があり、かつ `read.value.numbers.length` が 1 以上の場合にだけ不足数を計算する。

`required` が true でも、全項目が空欄なら `read.value.numbers.length` は 0 なので `missing` は 0 となり、エラー文字列は空のままになる。単一入力の分岐にも同様の required 検証はなく、項目別入力では必須項目が全て空でも FormField のエラー表示が出ない。

## 影響

- 必須の数値リストが未入力でも、フォーム上ではエラーとして示されない。
- 利用者は実行ボタンを押した後に解析側の検証エラーを受けることになり、どの入力欄が未入力なのか分かりにくい。
- 項目別入力では一部入力時だけ不足数が検出され、全項目空欄の方がエラーにならないという不整合が生じる。

## 修正の方向

`required` が true で `items` が存在する場合、全項目空欄でも必須エラーを返す。全項目空欄、一部入力、全項目入力の各状態をテストする。

## 根拠の区分

- **ソースを読んで確認:** `NumberListField.vue` の `error` computed は `props.required` を参照しない。
- **ソースを読んで確認:** `missing` は `read.value.numbers.length` が 0 の場合に 0 とされる。
- **ソースを読んで確認:** `FormField` へ渡す `error` が空文字列となるため、全項目空欄ではエラー表示が出ない。
- **未確認:** 実際のフォームで required な項目別リストを全て空欄にした際の手動再現。
