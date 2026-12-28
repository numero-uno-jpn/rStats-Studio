# 88. ValueHistogram の描画ライブラリ読み込み失敗が捕捉されず、プレビューが無言で空になる

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/components/transforms/ValueHistogram.vue`、`src/components/transforms/TransformPreview.vue`
- **該当箇所:** `ValueHistogram.vue` 18–22行、`TransformPreview.vue` 57–60行
- **重要度:** 低〜中（変換プレビューのヒストグラムが表示されず、失敗理由も示されない）

## 発生条件

数値列の変換または区間分割のプレビューで ValueHistogram がマウントされ、遅延読み込みする Plot ライブラリの import が失敗する。たとえば分割チャンクの読み込み失敗や実行時のモジュール読み込みエラー。

## 原因

ValueHistogram は `watch()` の非同期コールバック内で `await loadRStatsPlot()` を実行しているが、try/catch がない。読み込みが reject すると watcher の Promise が未処理のままになり、`bars` は空配列のまま残る。コンポーネントにはエラー状態や通知表示もない。

同じ Plot ライブラリを読み込む WizardDataFigure や VariableDistributionCharts では catch を行っているが、ValueHistogram では失敗を処理していない。

## 影響

変換処理そのものは利用できても、利用者にはヒストグラムが単に空白になったように見える。描画ライブラリの読み込み失敗を把握できず、区間分割のカットポイントを視覚的に調整できない。コンソールには未処理 Promise rejection が残る。

## 修正の方向

読み込みと `histPlotData()` の呼び出しを try/catch で囲み、失敗時はエラー状態を保持してプレビュー内に説明を表示する。新しい numbers で再試行できるよう、世代番号による古い要求の破棄は維持する。

## 根拠の区分

- **ソースを読んで確認:** ValueHistogram.vue 18–22行は watch の非同期コールバックで loadRStatsPlot() を await するが、例外を捕捉しない。
- **ソースを読んで確認:** 同ファイルの bars は成功時だけ設定され、失敗時の状態・表示がない。
- **ソースを読んで確認:** TransformPreview.vue 57–60行で ValueHistogram を変換プレビューに使用する。
- **未確認:** Plot ライブラリの import を意図的に失敗させ、空白表示と未処理 rejection が発生することの実操作確認。
