# rStats.js への依頼の案: 重みの推定まで考えた推論

2026-12-26 作成。**まだ依頼していない** (渡すかどうかはユーザーが決める)。

## 欲しいもの
`weightit()` の結果を受け取り、重みを推定したことの不確かさまで含めた分散で、アウトカムのモデルを当てはめる関数。R の `WeightIt` 2.1.0 の次の関数にあたるもの。
- `glm_weightit(formula, data, weightit, family, link, vcov = "asympt")` と `lm_weightit()`
- `coxph_weightit(formula, data, weightit, vcov = "asympt")` (生存時間)

## 理由
Studio の重み付けの比較は `svyglm` のロバスト分散を使う。重みを決まった値とみなすので、区間が正確でない。試したデータ (240 人、`tests/propensity.test.js` の `pressure`) では、標準誤差が次のように違った。

| 推定の対象 | `svyglm` | `lm_weightit` (漸近) |
|---|---|---|
| ATE | 1.017374 | 0.8491849 |
| ATT | 0.9820261 | 0.8432206 |

いつも小さくなるとは限らない。Studio は今、「重みを推定したことの不確かさは含まないので、区間が正確でないことがある」と書いている。

## 範囲
- 重みの求め方: glm (logit)、cbps、ipt、ebal。推定の対象: ATE・ATT・ATC・ATO
- 族: gaussian、binomial、quasipoisson (リスク比)。説明変数は処置だけでよい
- 欲しい値: 係数、分散共分散行列、信頼区間、p 値
- 重みの上限 (`trimWeights`) を使ったときは、R と同じ扱い (対応しないならエラー) にする

## あるとよいもの
- 組をクラスタにした、重み付きの生存曲線の区間 (R の `survfit(..., cluster = )`)。今の `survfit` に `cluster` がないので、マッチング後の曲線に帯を描けない
