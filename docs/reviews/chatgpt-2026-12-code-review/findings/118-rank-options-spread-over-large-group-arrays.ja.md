# 118. Brunner–Munzel の分離警告で大きな群の配列を spread し、引数数上限でフォームが例外になる

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/analyses/group-comparison/RankOptions.vue`
- **関連ファイル:** `src/analyses/group-tests/GroupsForm.vue`、`src/data/validation.js`
- **該当箇所:** `separated` computed
- **重要度:** 中（大規模データで Brunner–Munzel を選択するとフォーム表示が例外になる可能性）

## 発生条件

- 2群の順位検定フォームを表示する。
- Brunner–Munzel 検定を選択する。
- 片方の群に、JavaScript エンジンの関数引数上限を超える数の有効な観測値がある。

## 原因

`RankOptions.vue` の `groups` computed は、各群の有効な数値観測を配列 `values` に集める。`separated` computed は、2群それぞれの最小値・最大値を求めるために `Math.min(...group.values)` と `Math.max(...group.values)` を使う。

spread 構文は配列の全要素を関数の位置引数へ展開する。データ数が JavaScript エンジンの引数数上限を超えると、`Math.min`／`Math.max` の呼び出し自体が `RangeError` になる。これはデータセットの行数が大きい場合に発生し得る。

この computed は Brunner–Munzel 選択時の警告表示から参照されるため、検定実行前のフォーム描画で例外が発生する。

`validation.js` はデータセットの行数にこの規模の上限を設けていないため、アプリの入力検証によってこのケースが防止されるわけではない。

## 影響

- Brunner–Munzel を選択したとき、2群の有効観測が多いデータでフォームの computed が例外になる。
- 分離警告だけでなく、フォーム全体の再描画が失敗し、検定方法の選択や他の設定操作ができなくなる可能性がある。
- 同じデータでも Wilcoxon を選択している間はこの computed が短絡評価されず、Brunner–Munzel に切り替えたときに初めて発生する。

## 修正の方向

配列を spread せず、ループまたは reduce で最小値・最大値を求める。共通の min/max helper を使う場合も、大規模配列を引数展開しない実装にする。

## 根拠の区分

- **ソースを読んで確認:** `groups` は各群の有効な観測値を配列に集める。
- **ソースを読んで確認:** `separated` は `Math.min(...group.values)` と `Math.max(...group.values)` を実行する。
- **ソースを読んで確認:** テンプレートは Brunner–Munzel 選択時に `separated` を評価する。
- **ソースを読んで確認:** `validation.js` はデータセットの行数上限を検証していない。
- **未確認:** 対象ブラウザーで引数数上限を超えるデータを用いた実再現。
