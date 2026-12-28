# 119. 箱ひげ図・ヒストグラムのレイアウト計算が全観測値を spread し、大規模データで失敗する

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/charts/chart-layout.js`
- **関連ファイル:** `src/charts/types/box.js`、`src/charts/types/histogram.js`
- **該当箇所:** `beeswarmOffsets()`、`histogramBreaks()`
- **重要度:** 中（特定の表示設定で大規模データの図が描画できなくなる）

## 発生条件

次のいずれかの表示設定で、非常に多くの有効な観測値を持つデータを描画する。

- 箱ひげ図で全観測点を表示し、点の配置を Beeswarm にする。
- ヒストグラムでビンの区切りを自動ルールではなく、セル幅指定（`breaks: 'width'`）にする。

## 原因

`chart-layout.js` の `beeswarmOffsets()` は、有限値だけを集めた `finite` 配列に対して `Math.min(...finite)` と `Math.max(...finite)` を実行する。`histogramBreaks()` も、セル幅指定時に同じ `Math.min(...finite)`／`Math.max(...finite)` を実行する。

どちらも観測値の全配列を関数の位置引数へ展開するため、配列長が JavaScript エンジンの引数数上限を超えると RangeError になる。

箱ひげ図の `box.js` は、全観測点表示かつ Beeswarm のときに `beeswarmOffsets(values, ...)` を呼ぶ。ヒストグラムの `histogram.js` は、ビン幅指定のときに `histogramBreaks(values, settings)` を呼ぶ。したがって、いずれも大規模データで図のデータ生成中に例外になる。

## 影響

- 箱ひげ図で全観測点を表示する設定にすると、大規模な群の点配置ができず、図の描画に失敗する。
- ヒストグラムでビン幅を指定すると、大規模データで区切りの計算が失敗し、図が表示されない。
- データや統計結果は存在していても、表示方法を変更したときだけ図の生成が失敗する。

## 修正の方向

`Math.min(...finite)`／`Math.max(...finite)` を spread せず、ループまたは reduce で最小値・最大値を求める。箱ひげ図の Beeswarm と、ビン幅指定のヒストグラムの両方について、大規模な観測配列でのテストを追加する。

## 根拠の区分

- **ソースを読んで確認:** `beeswarmOffsets()` は `finite` 全体を `Math.min`／`Math.max` の引数に展開する。
- **ソースを読んで確認:** `histogramBreaks()` は `breaks === 'width'` のとき `finite` 全体を同様に展開する。
- **ソースを読んで確認:** `src/charts/types/box.js` は全観測点表示かつ Beeswarm の設定で `beeswarmOffsets()` を呼ぶ。
- **ソースを読んで確認:** `src/charts/types/histogram.js` は `histogramBreaks()` をビン設定に使う。
- **未確認:** 引数数上限を超えるデータで両方のチャートを実ブラウザー表示する再現。
