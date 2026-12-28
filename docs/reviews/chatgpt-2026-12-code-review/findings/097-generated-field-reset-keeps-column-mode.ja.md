# 97. GeneratedField の「既定値に戻す」で入力方式が戻らず、列選択モードに取り残される

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/generated/GeneratedField.vue`
- **該当箇所:** 29–35行、75–82行、テンプレート 100–104行
- **重要度:** 低〜中（生成フォームの More settings からリセットしても、入力欄が既定の入力方式に戻らない）

## 発生条件

1. 生成フォームの「入力値または列を選ぶ」フィールドで、最初は入力方式が「入力」になっている。
2. 「列」へ切り替え、列を選択する。
3. More settings に表示されたリセット操作で、そのフィールドを既定値に戻す。

## 原因

入力方式は `fromColumn` というローカル ref と、値の `column` プロパティから `usesColumn` を決めている。列モードへ切り替えると `fromColumn.value = true` になる。

一方、More settings に登録する reset callback は `props.control.defaultValue` を emit するだけで、`fromColumn` を false に戻さない。リセット後に値が undefined／既定値になっても、`fromColumn.value` が true のままなので `usesColumn` は true のままになり、列選択 UI が表示され続ける。

## 影響

値自体は既定値に戻っていても、入力方式が列選択のまま残る。利用者はリセット後も列を選ぶ必要があるように見え、既定のテキスト入力へ戻すには別途「入力」ボタンを押さなければならない。リセット操作の意味と画面表示が一致しない。

## 修正の方向

reset callback で `fromColumn.value = Boolean(props.control.defaultValue?.column)` など、既定値に対応する入力方式も復元する。入力方式をローカル ref だけで保持せず、値または明示的な mode と一緒に状態管理する方法もある。

## 根拠の区分

- **ソースを読んで確認:** GeneratedField.vue 29–35行は `fromColumn` をローカル ref で保持し、`usesColumn` はその値を参照する。
- **ソースを読んで確認:** 同ファイル 75–82行の More settings 登録では reset が既定値を emit するだけで、`fromColumn` を変更しない。
- **ソースを読んで確認:** 同ファイルのテンプレートは `usesColumn` が true の間、列選択 UI を表示する。
- **未確認:** 生成フォームで列モードを選択後に More settings のリセットを実行し、列選択 UI が残ることの実操作確認。
