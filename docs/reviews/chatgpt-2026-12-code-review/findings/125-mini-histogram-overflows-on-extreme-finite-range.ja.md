# 125. 数値列のミニヒストグラムで極端な有限値の範囲が Infinity になり、配列生成が失敗する

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/services/column-distribution.js`
- **関連ファイル:** `src/components/ColumnOverviewItem.vue`、`src/components/Worksheet.vue`
- **該当箇所:** `quickBars()`
- **重要度:** 中（特定の有限数値を含む列で、列概要・ワークシートのミニヒストグラムが表示できない）

## 発生条件

数値列に `-1e308` と `1e308` のように、個々には有限だが差を取ると JavaScript の数値範囲を超える値が含まれる。

## 原因

`quickBars()` は、数値の最小値 `low` と最大値 `high` を走査で求めた後、整数値の列では次の範囲計算を行う。

- `high - low + 1`
- その値を `wanted` で割った `step`
- `(high - low + 1) / step` から求める `parts`

`-1e308` と `1e308` はそれぞれ有限値であり、`Number.isInteger()` も true になるが、差 `high - low` は `Infinity` になる。その結果、`step` が `Infinity`、`parts` が `NaN` となり、`new Array(parts)` が RangeError を投げる。

この関数は列概要やワークシートのヘッダーなどに表示するミニヒストグラムを作るため、統計解析を実行しなくても列の分布表示時に失敗する。

## 影響

- 極端な有限数値を含む列のミニヒストグラムが生成できない。
- `ColumnOverviewItem.vue` など、列分布を要求する画面でエラー表示になる可能性がある。
- 入力値自体は有限であり、通常の数値列として扱えるため、利用者には表示処理のオーバーフローが原因と分かりにくい。

## 修正の方向

範囲計算が有限であることを確認し、`high - low` が Infinity になる場合は値をスケーリングしてビンを割り当てるか、安全なフォールバック表示にする。配列長を計算する前に `Number.isFinite(step)` と `Number.isFinite(parts)` を検証する。

## 根拠の区分

- **ソースを読んで確認:** `quickBars()` は `Number.isInteger(value)` で整数列を判定する。
- **ソースを読んで確認:** 整数列では `high - low + 1` を使って `step` と `parts` を計算する。
- **ソースを読んで確認:** `parts` を検証せず `new Array(parts)` に渡す。
- **ソースを読んで確認:** `distributionOf()` は数値列のミニヒストグラム生成に `quickBars()` を使う。
- **未確認:** `-1e308` と `1e308` を含む CSV を読み込んだ際の実ブラウザー再現。
