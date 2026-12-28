# 78. ARIMA 結果を切り替えてもモデル次数の表示が初回のまま残る

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/components/ArimaResults.vue`、`src/components/AnalysisResultsPanels.vue`、`src/App.vue`
- **該当箇所:** `ArimaResults.vue` 26–27行、`AnalysisResultsPanels.vue` 247行、`App.vue` 1168行
- **重要度:** 中（別の ARIMA 結果を表示しているのに、モデル次数だけ前の結果のまま表示される）

## 発生条件

ARIMA 分析を複数回実行し、Notebook などから別の ARIMA 結果へ表示を切り替える。切り替え前後とも結果の種類が `arima` で、結果表示領域のコンポーネントが再マウントされず、同じ `ArimaResults` インスタンスに新しい `fit` prop が渡される場合に発生する。

## 原因

`ArimaResults.vue` は setup 時に `props.fit.arma` を通常の定数へ分割代入し、その定数を `modelLabel` の computed で参照している。分割代入された値は props の変更を追跡しないため、同じコンポーネントインスタンスに別の `fit` が渡されても更新されない。

一方、係数表や予測表などは `props.fit`／`props.forecast` を computed 内で直接参照しているため、新しい結果へ更新される。モデル次数の表示だけが古い値に取り残される。

親の `AnalysisResultsPanels.vue` は `kind === 'arima'` の条件で `ArimaResults` を描画し、分析結果 ID を key に指定していない。また、App.vue 側の `AnalysisResultsPanels` も結果が存在する間は同じコンポーネントとして維持されるため、結果の切り替えで子が再利用される経路がある。

## 影響

画面の係数・予測・診断は新しい ARIMA 結果を示しているのに、モデル概要の ARIMA(p,d,q) と季節次数だけが以前に表示した結果の値を示す。利用者がモデル仕様を誤認し、結果の記録や比較を取り違えるおそれがある。

## 修正の方向

`fit.arma` からの次数の取得を computed 内で行うなど、`fit` prop の変更に追従する形にする。あるいは、親で結果 ID を key に含めて結果切り替え時に子を再生成する。ただし後者を採る場合は、図の表示設定など、再マウントによって失われる状態への影響も確認する。

## 根拠の区分

- **ソースを読んで確認:** `ArimaResults.vue` 26行で `props.fit.arma` を非リアクティブな定数へ分割代入し、27行の computed がその定数を使う。
- **ソースを読んで確認:** `AnalysisResultsPanels.vue` 247行では `ArimaResults` に結果 ID の key を指定していない。
- **ソースを読んで確認:** `App.vue` 1168行では `AnalysisResultsPanels` を結果の有無で表示し、結果 ID の key を指定していない。
- **未確認:** 実ブラウザーで異なる次数の ARIMA 結果を連続して選択する再現操作。
