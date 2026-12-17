# ChatGPT の作業記録: 生成フォームのバインディング

書き方は `docs/rstats-ui/CHATGPT_BULK.md` の 4 節。追記だけ (先頭の「全体の状況」の表だけは毎回書き直す)。

## 全体の状況

| 済 | 対象外 | 保留 | 残り | 最後に書いた関数 | 次に始める関数 |
|---:|---:|---:|---:|---|---|
| 11 | 0 | 0 | 768 | tests/wilcoxTest | tests/add1 |

(済は ChatGPT が書いて Claude が確かめた 11 関数。手本の 4 関数は含めない)

## 回 1 — tests (kruskalTest)

- コミット: feat: add kruskalTest generated binding (`fc5c184`)
- 済 (1): kruskalTest
- Claude の確認: `index.js` の import 2 行が文字の `\\n` でつながっていた → 直した。題名の人名の対を en dash に

## 回 2 — tests (wilcoxTest ほか 10 関数)

- コミット: feat: add ten generated test bindings (`dc17729`)
- 済 (10): bartlettTest, corTest, dunnTest, flignerTest, friedmanTest, onewayTest, pairwiseTTest, shapiroTest, varTest, wilcoxTest
- Claude の確認 (`f489a21`): onewayTest の群の枠を 1 つに (oneway.test は群が 1 つ)。corTest の式を 2 枠 `~ {x} + {y}` に。wilcoxTest に列の値の形 (1 標本・対応あり) を足した。overload が 1 つのときの `label` は不要に

## 止まった理由 (回 2 の後)

- 条件: 3 (メタデータが読めない)
- 詳しく: 指定された `https://cdn.jsdelivr.net/npm/@numero-uno-jpn/rstats-ui@0.2.0/metadata/index.json` を取得できなかった。Web からの URL 取得も失敗し、利用可能な GitHub 取得手段では jsDelivr のホストを読めない。指定版の `index.json` と各分野の JSON を確認できないため、関数の順序・overload・controls を推測して実装することはしない。
- 再開の位置: tests/add1

## Claude の対応 (止まった後)

- メタデータの要約をリポジトリに入れた: `docs/rstats-ui/metadata/` (目次は `README.md`、分野ごとに 120〜160 KB のファイル)。決まり (`CHATGPT_BRIEF.md`・`CHATGPT_BULK.md`) の読み先をここに直した。外の URL は使わない
- 再開の位置は変わらず tests/add1
