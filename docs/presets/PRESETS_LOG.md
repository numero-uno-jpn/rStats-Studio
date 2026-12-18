# ChatGPT の作業記録: 生成フォームの分析のプリセット

書き方は `docs/presets/PRESETS_BRIEF.md` の 6 節。追記だけ (先頭の「全体の状況」の表だけは毎回書き直す)。

## 全体の状況

| 済 (形) | なし (形) | 残り (形) | 最後に書いたファイル | 次に始めるファイル |
|---:|---:|---:|---|---|
| 20 | 3 | 737 | bartlettTest | tests の表で状態が空欄の次のファイル (baujat) |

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

## Claude の対応 (回 1 の後)

- テスト: 全部の例を読み込んで rStats.js で呼ぶ検査で、anova sig-01 が落ちた。例の `models.fits` にバインディングの書き方 (`{ kinds: ['lm'], multiple: true }`) が写されていた → 関数の名前の配列 `['lm']` に直した。例の `models` に名前の配列も書けるようにし、決まりに「値は関数の名前か名前の配列だけ」と書いた
- auc sig-01 の「なし」(roc に例がない) は決まりに反する。表の順が後でも、当てはめる関数 (roc) の例を先に書いてから auc に書く (決まりに明記した)。次の回で直す
- ほかの例は意味が通っている (adTest は体重の正規性、bartlettTest は種ごとの体重、aovEz は縦断データの時点と処置など)。ansariTest sig-01 と aovSummary sig-01 の「なし」は妥当
