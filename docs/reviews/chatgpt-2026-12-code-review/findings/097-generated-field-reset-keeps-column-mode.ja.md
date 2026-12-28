# 97. GeneratedField の「既定値に戻す」でローカル入力モードが戻らず、列選択／自由入力に取り残される

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/generated/GeneratedField.vue`
- **該当箇所:** 29–35行、42–45行、75–82行、テンプレート 100–104行
- **重要度:** 低〜中（生成フォームの More settings からリセットしても、入力欄が既定の入力方式に戻らない）

## 発生条件

1. 生成フォームの「入力値または列を選ぶ」フィールドで、最初は入力方式が「入力」になっている。
2. 「列」へ切り替え、列を選択する。
3. More settings に表示されたリセット操作で、そのフィールドを既定値に戻す。

## 原因

入力方式は `fromColumn` というローカル ref と、値の `column` プロパティから `usesColumn` を決めている。列モードへ切り替えると `fromColumn.value = true` になる。

一方、More settings に登録する reset callback は `props.control.defaultValue` を emit するだけで、`fromColumn` を false に戻さない。リセット後に値が undefined／既定値になっても、`fromColumn.value` が true のままなので `usesColumn` は true のままになり、列選択 UI が表示され続ける。

同じ問題は自由入力選択にもある。`choose(OWN)` は `writes.value = true` にして自由入力欄を表示するが、reset callback は `writes` も false に戻さない。そのため既定値が選択肢であっても、リセット後に `isOwn` が true のままになり、自由入力欄が残る。どちらも値だけを戻し、UI モードを管理するローカル ref を戻していないことが原因である。

## 影響

値自体は既定値に戻っていても、列選択または自由入力の UI モードが残る。利用者はリセット後も列を選ぶ／自由入力する必要があるように見え、既定の入力方式へ戻すには別途モード切替を操作しなければならない。リセット操作の意味と画面表示が一致しない。

## 修正の方向

reset callback で `fromColumn` と `writes` の両方を既定値に対応する状態へ戻す。入力方式をローカル ref だけで保持せず、値または明示的な mode と一緒に状態管理する方法もある。

## 根拠の区分

- **ソースを読んで確認:** GeneratedField.vue 29–35行は `fromColumn` をローカル ref で保持し、`usesColumn` はその値を参照する。
- **ソースを読んで確認:** 同ファイル 42–45行は自由入力モードを `writes` ref で保持し、`isOwn` がこれを参照する。
- **ソースを読んで確認:** 同ファイル 75–82行の More settings 登録では reset が既定値を emit するだけで、`fromColumn` と `writes` を変更しない。
- **ソースを読んで確認:** 同ファイルのテンプレートは `usesColumn` が true の間、列選択 UI を表示する。
- **未確認:** 生成フォームで列選択または自由入力モードにした後に More settings のリセットを実行し、既定の入力方式に戻らないことの実操作確認。
