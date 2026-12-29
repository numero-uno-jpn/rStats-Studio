# 172. 線形回帰で応答列と重み列・cluster 列に同じ列を指定できる

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/analyses/correlation-regression/RegressionForm.vue`、`src/analyses/correlation-regression/run.js`
- **該当箇所:** 応答変数 `ColumnField`、重み・cluster の `ColumnField`、`run()` の補助変数取得
- **重要度:** 中（応答値を重みまたは cluster としても使う、意図しない回帰モデルを実行する）

## 発生条件

線形回帰で、先に重み列または cluster 列を選択した後、その列と同じ数値列を応答変数として選択する。

## 原因

`RegressionForm.vue` の重み欄と cluster 欄は `exclude=[outcomeVariable]` を指定して応答列を候補から除外する。一方、応答変数欄は重み列・cluster 列を `exclude` していない。そのため、重み列または cluster 列を先に選択すると、応答変数として同じ列を選択できる。

`run.js` は応答変数を取得した後、重み列を `variableChecks().variable()` で取得し、cluster 標準誤差の場合は cluster 列を取得するが、いずれも応答変数との ID 重複を検証しない。同じ列が応答と重みの両方に設定されると、その列の値を `y` と `weights` に使う。同じ列が応答と cluster の両方に設定されると、応答値自身を cluster ID としてロバスト分散推定に渡す。

## 影響

- 応答値自身が重みとなるため、利用者が意図していない重み付き回帰を実行する。
- 応答値自身が cluster ID として使われ、応答値によってクラスターを分ける不適切なロバスト標準誤差になる。
- 補助列を先に選択した場合だけ重複が作れ、フォーム上の候補制約と実行時検証が一致しない。

## 修正の方向

応答変数候補から現在の重み列・cluster 列を除外し、実行側でも応答列と重み列・cluster 列の ID 重複を拒否する。重みまたは cluster を先に選択して同じ列を応答変数へ指定した場合に、回帰 API が呼ばれないテストを追加する。

## 根拠の区分

- **ソースを読んで確認:** `RegressionForm.vue` の重み欄・cluster 欄は応答列を除外するが、応答欄は重み・cluster 列を除外しない。
- **ソースを読んで確認:** `run.js` は応答・重み・cluster の ID が同じか検証しない。
- **ソースを読んで確認:** 同じ列 ID が設定された場合、`lmOptions.weights` と cluster 配列に応答列の値が渡る。
- **未確認:** ブラウザー上で応答列と重み／cluster 列を同じ列へ指定して実行した際の手動再現。
