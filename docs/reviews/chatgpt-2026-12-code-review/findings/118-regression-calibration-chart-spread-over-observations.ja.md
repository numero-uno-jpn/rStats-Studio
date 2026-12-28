# 118. 回帰キャリブレーション図が全観測値を spread して min/max を求め、大規模データで描画に失敗する

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/components/LinearRegressionResults.vue`
- **関連ファイル:** `src/analyses/shared.js`、`src/analyses/correlation-regression/run.js`、`src/analyses/glm/run.js`
- **該当箇所:** `calibrationChartSpec` computed
- **重要度:** 中（大規模データの回帰分析でキャリブレーション図が描画できない可能性）

## 発生条件

- 回帰または GLM の結果にキャリブレーション図用データが含まれる。
- 有効な観測数が、JavaScript エンジンの関数引数数上限のおよそ半分を超える。

## 原因

`src/analyses/shared.js` の `buildCalibrationPlotData()` は、予測値と観測値から有効な全観測の `points` を作る。回帰・GLM の run 処理は、この配列を結果の `calibrationData` として保持する。

`LinearRegressionResults.vue` の `calibrationChartSpec` は、各点の x と y をすべて `values` に展開し、その後 `Math.min(...values)` と `Math.max(...values)` で範囲を求める。観測数 N に対して引数は最大 2N 個になるため、大規模データでは JavaScript エンジンの引数数上限を超え、RangeError が発生する。

この computed はキャリブレーション図を描画するときに評価されるため、回帰分析自体が成功していても、結果パネルの図だけが描画できない可能性がある。

## 影響

- 大規模な回帰・GLM の結果でキャリブレーション図が表示されない。
- computed の例外が Vue の描画処理に伝播し、図を含む結果コンポーネントの描画エラーになる可能性がある。
- データ量が増えるほど発生しやすく、分析自体は成功しているのに結果の一部だけが欠落する。

## 修正の方向

`values` を spread せず、ループまたは reduce で最小値・最大値を求める。キャリブレーション点数が多い場合も描画可能であることを、大規模データを用いたテストで確認する。

## 根拠の区分

- **ソースを読んで確認:** `buildCalibrationPlotData()` は予測値・観測値の全有効ペアを `points` に格納する。
- **ソースを読んで確認:** 回帰と GLM の run 処理は `calibration.points` を `calibrationData` として結果へ格納する。
- **ソースを読んで確認:** `LinearRegressionResults.vue` は全点の x・y を配列へ展開し、`Math.min(...values)`／`Math.max(...values)` を呼ぶ。
- **ソースを読んで確認:** データセットの行数は `validation.js` で上限を設けていない。
- **未確認:** 引数数上限を超える回帰データでの実ブラウザー描画。
