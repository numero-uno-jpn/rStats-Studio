# ChatGPT の作業記録: 生成フォームの分析のプリセット

書き方は `docs/presets/PRESETS_BRIEF.md` の 6 節。追記だけ (先頭の「全体の状況」の表だけは毎回書き直す)。

## 全体の状況

| 済 (形) | なし (形) | 残り (形) | 最後に書いたファイル | 次に始めるファイル |
|---:|---:|---:|---|---|
| 10 | 0 | 750 | — | tests の表で状態が空欄の最初のファイル |

(済は Claude が書いた手本。形は全部で 760)

## 回 0 — 手本 (Claude)

- 済 (形 10): tTest (sig-02、sig-01)、coxph (sig-02、sig-02/strata)、lm (sig-01)、emmeans (sig-03、lm の例のカードを使う)、kruskalTest (sig-02)、pwrTTest (sig-01、データなし)、mcnemarTest (sig-01/table、新しいデータ)
- 新しいデータ: `paired-test-agreement` (治療の前後の検査結果の 2×2 の度数)
- 残した形: mcnemarTest sig-01 (対応のある 2 つのカテゴリの列。合うサンプルを探すか、新しいデータを作る)
