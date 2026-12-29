# 182. グラフ設定の数値入力が定義済みの min／max を適用せず、Deming 誤差比に範囲外の値を渡せる

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/components/ChartOptionsPanel.vue`、`src/charts/chart-options.js`、`src/charts/types/scatter.js`
- **該当箇所:** `field.type === 'number'` の input、`demingRatio` option
- **重要度:** 低（設定定義の上限を超える値が入力・保存され、描画処理へ渡る）

## 発生条件

散布図でトレンド線を有効にし、トレンド法を Deming にした後、誤差比の数値欄へ 0.01 未満の正数、または 100 を超える値を入力する。

## 原因

`chart-options.js` は `demingRatio` に `min: 0.01`、`max: 100` を定義している。一方、`ChartOptionsPanel.vue` の `field.type === 'number'` の input は `step="any"` と値だけを設定し、`field.min` と `field.max` を input に渡していない。`set()` も数値化するだけで範囲を検証しない。

`scatter.js` は `demingRatio > 0` ならその値をそのまま `errorRatio` として渡すため、0 より大きい値なら 0.01 未満でも 100 を超えていても、実際の Deming トレンド計算に使われる。

## 影響

- 設定定義が許す範囲を超える誤差比が保存され、描画処理へ渡る。
- UI の設定仕様（0.01〜100）と実際に実行される設定が一致しない。
- 他の数値型チャート設定で min／max が定義された場合も、同じコンポーネント実装では制約が適用されない。

## 修正の方向

数値 input に `min`／`max` を渡し、`set()` でも定義範囲を検証する。Deming 誤差比へ 0.01 未満または 100 超の値を入力した場合、保存または適用されず範囲エラーになるテストを追加する。

## 根拠の区分

- **ソースを読んで確認:** `chart-options.js` は `demingRatio` の min／max を定義する。
- **ソースを読んで確認:** `ChartOptionsPanel.vue` の number input は min／max を渡さず、`set()` は Number 変換だけを行う。
- **ソースを読んで確認:** `scatter.js` は正の `demingRatio` を `errorRatio` にそのまま渡す。
- **未確認:** ブラウザー上で 100 を超える値を入力して保存・描画した際の手動再現。
