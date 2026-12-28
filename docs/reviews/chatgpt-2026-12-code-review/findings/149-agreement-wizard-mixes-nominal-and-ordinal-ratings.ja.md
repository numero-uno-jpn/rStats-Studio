# 149. Agreement Wizard が nominal と ordinal の文字列列を混在させても、順序尺度として weighted kappa を推奨する

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/services/test-wizard/agreement.js`
- **該当箇所:** `scaleOf()`、`orderStep` の対象列選択、2列の kappa 分岐
- **重要度:** 中（名義尺度の列に順序を仮定して、重み付き一致度を案内する）

## 発生条件

- 3水準以上の文字列カテゴリを持つ列を2つ選ぶ。
- 一方の変数の役割が `ordinal`、もう一方が `nominal` である。
- Agreement Wizard で評価者間の一致など、2列のカテゴリ一致を調べる。

## 原因

`scaleOf()` は数値でない列が複数ある場合、列の役割に `ordinal` が一つでも含まれていれば、全体の尺度を `steps` と判定する。nominal 列が混在していても、順序尺度として扱う。

さらに順序を確認する `orderStep` は、`columns.find(column => column.levels?.length) ?? first` で最初に水準定義を持つ列を選ぶ。これは ordinal 列とは限らず、最初に選択された nominal 列の順序を使う可能性がある。

その後、2列の一致度分岐は `scale === 'steps'` を根拠に weighted kappa を推奨し、生成フォームにも同じ順序を渡す。名義尺度の列にも順序があると仮定した重み付けになる。

## 影響

- nominal 列と ordinal 列を組み合わせた場合に、名義尺度のカテゴリ間にも順序距離があるかのように重み付けする。
- nominal 列が先に選択されていると、利用者が定義した順序ではなく nominal 列の水準順が重み付けに使われる可能性がある。
- Wizard の推奨する一致度と、変数の尺度定義が一致しない。

## 修正の方向

文字列列を `steps` と判定する条件を、全列が ordinal であることに限定する。nominal／ordinal が混在する場合は nominal として扱うか、混在を警告して別々に比較する選択肢を提示する。順序を確認する場合は、ordinal と判定した列の水準だけを使う。

## 根拠の区分

- **ソースを読んで確認:** `ratingColumns()` は nominal と ordinal の両方の文字列列を選択肢に含める。
- **ソースを読んで確認:** `scaleOf()` は非数値列の役割に ordinal が一つでもあれば `steps` を返す。
- **ソースを読んで確認:** `orderStep` の対象は最初に `levels` を持つ列であり、ordinal であることを確認しない。
- **ソースを読んで確認:** 2列の `scale === 'steps'` 分岐は weighted kappa を推奨し、選んだ順序を生成フォームへ渡す。
- **未確認:** nominal／ordinal の文字列列を混在させたとき、Wizard が weighted kappa と誤った順序を提示する実ブラウザー再現。
