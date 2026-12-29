# 157. LDA の群変数候補から数値型の順序尺度列が除外される

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/analyses/multivariate/Form.vue`、`src/services/column-candidates.js`、`src/services/multivariate-analysis.js`
- **該当箇所:** `Form.vue` の `groupings` computed と LDA の群変数 `ColumnField`
- **重要度:** 低（有効なカテゴリ列を LDA の群変数として選べない）

## 発生条件

データに、数値型（number／integer）かつ測定尺度が ordinal（順序尺度）の列があり、その列を LDA の既知群を表す変数として使いたい場合。

## 原因

`Form.vue` の `groupings` は、群変数候補を `role === 'nominal'` または非数値型に限定している。数値型の `ordinal` 列は、カテゴリを表す列であるにもかかわらず候補から除外される。

同じフォームの `categories` は `nominal` と `ordinal` の両方をカテゴリとして扱い、`column-candidates.js` の `classes` ルールも数値型の整数カテゴリを候補にできる。また、LDA 実行側は群ラベルを文字列化してクラスとして扱っており、群変数の数値型 ordinal を拒否していない。

したがって、除外はフォームの候補抽出条件だけに存在し、数値型の順序カテゴリを群変数として使えない状態になっている。

## 影響

- 1〜5 などの整数コードで保存された順序尺度の群変数を LDA の群変数として選択できない。
- 同じカテゴリ情報を factor／text 型へ変換するか nominal に変更しないと分析できず、不要なデータ定義変更を利用者に強いる。
- 非数値型の ordinal 列は候補に含まれるため、数値型か文字列型かによって利用可否が不一致になる。

## 修正の方向

群変数候補の条件に `role === 'ordinal'` を含め、数値型の順序尺度列もカテゴリ群として選択できるようにする。数値型 ordinal と同じ水準を持つ文字列型 ordinal の双方を LDA の群変数として選択できるテストを追加する。

## 根拠の区分

- **ソースを読んで確認:** `Form.vue` の `groupings` は nominal または非数値型だけを返し、numeric／integer かつ ordinal の列を除外する。
- **ソースを読んで確認:** `Form.vue` の `categories` は nominal と ordinal の両方をカテゴリとして扱う。
- **ソースを読んで確認:** `column-candidates.js` の `classes` ルールは数値型の整数カテゴリを候補にできる。
- **ソースを読んで確認:** `multivariate-analysis.js` の LDA 実行側は群ラベルをカテゴリとして処理し、numeric ordinal を拒否する条件を持たない。
- **未確認:** 数値型 ordinal の列を使ったブラウザー上の LDA フォームでの手動再現。
