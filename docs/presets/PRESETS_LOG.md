# ChatGPT の作業記録: 生成フォームの分析のプリセット

書き方は `docs/presets/PRESETS_BRIEF.md` の 6 節。追記だけ (先頭の「全体の状況」の表だけは毎回書き直す)。

## 全体の状況

| 済 (形) | なし (形) | 残り (形) | 最後に書いたファイル | 次に始めるファイル |
|---:|---:|---:|---|---|
| 26 | 3 | 731 | binomRatioCI | tests/blandAltman |

(済は Claude が書いた手本。形は全部で 760)

## 回 0 — 手本 (Claude)

- 済 (形 10): tTest (sig-02、sig-01)、coxph (sig-02、sig-02/strata)、lm (sig-01)、emmeans (sig-03、lm の例のカードを使う)、kruskalTest (sig-02)、pwrTTest (sig-01、データなし)、mcnemarTest (sig-01/table、新しいデータ)
- 新しいデータ: `paired-test-agreement` (治療の前後の検査結果の 2×2 の度数)
- 残した形: mcnemarTest sig-01 (対応のある 2 つのカテゴリの列。合うサンプルを探すか、新しいデータを作る)


## 回 1 — tests (add1..bartlettTest)

- コミット: feat: presets tests add1..bartlettTest
- 済 (形 10): add1 sig-01、adTest sig-01、anova sig-01、Anova sig-01、ansariTest sig-02、aov sig-02、aovEz sig-01、aovSummary sig-02・sig-03、bartlettTest sig-02
- なし (形 3): ansariTest sig-01 — 既存データに独立した 2 標本を表す別々の列がなく、同じ対象の異なる測定列を独立標本として扱うのは不適切。aovSummary sig-01 — 層別 (Error strata) の当てはめを作る式の枠がなく、対象の aov バインディングの例も通常の一元配置。auc sig-01 — 必須の ROC 当てはめ結果を作る roc 関数にまだ例がなく、今回の対象範囲外。
- 新しいデータ: なし
- 迷ったこと: anova は同じ palmer-penguins データの入れ子モデルを比較する例にした (aov: body_mass_g ~ species、lm: body_mass_g ~ flipper_length_mm + species)。add1 は既存 lm の式にない bill_depth_mm を追加候補にした。
- 次: tests/baujat


## 回 2 — tests (baujat..binomRatioCI)

- コミット: feat: presets tests baujat..binomRatioCI
- 済 (形 6): baujat sig-01、binomCI sig-01、binomDiffCI sig-01、binomDiffEquivalenceTest sig-01、binomRatioCI sig-01、metagen sig-01 (baujat の依存)
- なし (形 0): なし
- 新しいデータ: なし
- 迷ったこと: baujat は依存する metagen に例がなかったため、meta-analysis サンプルの log_odds_ratio_cc / standard_error_cc / study_id を使う metagen の例を先に追加した。metagen は表の順より先に依存例として処理。
- 次: tests/blandAltman
