# rStats Studio から rstats-ui へ: 0.2.0 のメタデータで気づいたこと (2026-12-17)

rStats Studio は rstats-ui 0.2.0 のメタデータから、分析の関数 783 個の設定画面を作りました (関数ごとのバインディングは `src/generated/bindings/`)。作る途中とレビューで、メタデータについて次のことに気づきました。どれも Studio の側で回避しています。

## 1. widget や役割の誤り

| 関数 | 欄 | 気づいたこと | Studio の回避 |
|---|---|---|---|
| `split` sig-02・sig-03 | `x` | 型は `Float64Array` / `readonly T[]` (ベクトル) なのに、widget が `data-frame-picker` | この 2 つの形を見せない |
| `TukeyHSD` sig-01 | `x` | 連続量の標本なのに `semanticRole: "group"`、`acceptedScales: ["binary", "nominal", "ordinal"]` | 尺度を `continuous` に上書き |
| `metaSubgroup` | `refit` | 型は関数 (callback) なのに、widget が `model-result-picker` | 対象外 |

## 2. 列の尺度の推定 (`inferColumnScales`)

- 整数だけの列 (年齢、点数など) を `count` とだけ推定し、`continuous` を含めません。`acceptedScales: ["continuous"]` の欄で、こうした列が候補から外れます
- Studio は、利用者が決めた測定の水準 (連続・名義・順序) を推定に足して回避しています。整数の列に `continuous` も含める (確かさを `low` にする) と、ほかのアプリでも使いやすいと思います

## 3. 1 つの欄が複数の形を受ける場合

- `gTest`・`propTest`・`mcnemarTest` の `x`、`qcc` の `data`、`rmaMv` の `V` などは、ベクトルと行列 (度数表) の両方を受ける `union-input` です
- アプリは、どちらの形かを型の文字列 (`signature`) から読むしかありません。欄に「受ける形の一覧」(例: `accepts: ["vector", "matrix"]`) があると、アプリが形ごとに入力の部品を選べます
