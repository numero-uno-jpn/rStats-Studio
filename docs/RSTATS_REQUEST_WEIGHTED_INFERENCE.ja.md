# rStats.js への依頼: 重みの推定まで考えた推論

2026-12-26 に `numero-uno-jpn/claude-code-work` の Issue #30 (macmini.local 宛て) で依頼した (ユーザーの決定)。rStats.js 1.50.0 で入り、2026-12-27 に Studio に組み込んだ (仕様書 §55)。Cox 回帰の期待値は、依頼に書いた WeightIt 2.1.0 の値が誤りで、2.2.0 の値 (ATE 0.19650346、ATT 0.20271047) が正しい。照合用のデータと、R の期待値の全部は Issue にある。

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

いつも小さくなるとは限らない (同じデータの ATT のハザード比では、0.19868 → 0.20026 とわずかに大きくなる)。Studio は依頼の時点で、「重みを推定したことの不確かさは含まないので、区間が正確でないことがある」と書いていた。

## 範囲
- 重みの求め方: glm (logit)、cbps、ipt、ebal。推定の対象: ATE・ATT・ATC・ATO (`WeightIt` では、ipt と ebal は ATO を選べない)
- 族: gaussian、binomial、quasipoisson (リスク比)。説明変数は処置だけでよい
- 欲しい値: 係数、分散共分散行列、信頼区間、p 値
- 重みの上限 (`trimWeights`) を使ったときは、R と同じくエラーにする (`WeightIt` 2.1.0 は、上限を使った重みに `asympt` を受け付けない)

## あるとよいもの
- 組をクラスタにした、重み付きの生存曲線の区間 (R の `survfit(..., cluster = )`)。今の `survfit` に `cluster` がないので、マッチング後の曲線に帯を描けない
