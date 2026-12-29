# 184. NumberListField の項目別入力が、入力エラーをスクリーンリーダーへ関連付けていない

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/components/fields/NumberListField.vue`、`src/components/fields/FormField.vue`
- **該当箇所:** `items` を使う場合の各 number input
- **重要度:** 低（項目別の数値入力でエラーが発生しても、支援技術に入力とエラーの関連が伝わらない）

## 発生条件

`NumberListField` に `items` を渡す複数項目入力で、数値が不正、整数条件違反、または必要な項目数不足となる場合。

## 原因

`NumberListField.vue` の `error` computed は不正値や項目数不足を検出し、`FormField` にエラー文を渡す。`FormField.vue` は `id-error` の ID を持つエラー要素を表示する。

しかし、`items` 分岐の各 number input は `id` だけを設定し、`aria-invalid` と `aria-describedby` を設定していない。一方、`items` を使わない単一入力の分岐では両属性を設定している。

そのため、複数項目入力でエラーが出ても、スクリーンリーダーは各入力が無効であることや、どのエラー文を参照すべきかを取得できない。

## 影響

- スクリーンリーダー利用者が、どの数値入力にエラーがあるか把握しにくい。
- 必要数不足や整数条件違反が発生しても、入力欄とエラー文の関連が支援技術へ伝わらない。
- 単一入力と複数項目入力でアクセシビリティの挙動が不統一になる。

## 修正の方向

各項目別 input に `aria-invalid` と `aria-describedby` を設定し、FormField が表示するエラー ID を参照させる。エラーがある場合に各 input が無効状態として読み上げられることをアクセシビリティテストで確認する。

## 根拠の区分

- **ソースを読んで確認:** `NumberListField.vue` は `error` を計算し、`FormField` に渡す。
- **ソースを読んで確認:** `FormField.vue` は `id-error` のエラー要素を表示する。
- **ソースを読んで確認:** `items` 分岐の各 input には `aria-invalid`／`aria-describedby` がなく、単一入力分岐には両方ある。
- **未確認:** スクリーンリーダーを使った実際の読み上げ確認。
