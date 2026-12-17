# 生成フォームのバインディングのレビュー

## 状況

このコミットは会話の作業量上限に近づいた時点の中間記録です。全分野の 1〜6 は未完了であり、未確認のファイル・指摘を「問題なし」とは扱っていません。テストは実行していません。

| 見た分野 | 指摘の数 (高 / 中 / 低) | 最後に見たファイル |
|---|---:|---|
| tests (抜き取り確認) | 0 / 1 / 0 | tests/zTest.js |
| descriptive (抜き取り確認) | 1 / 0 / 0 | descriptive/split.js |
| regression (抜き取り確認) | 0 / 0 / 0 | regression/betareg.js |
| mixed | 未確認 | — |
| multivariate (抜き取り確認) | 0 / 0 / 0 | multivariate/lda.js |
| timeseries | 未確認 | — |
| smoothing (抜き取り確認) | 0 / 0 / 0 | smoothing/splineDesign.js |
| causal (抜き取り確認) | 0 / 0 / 0 | causal/weightit.js |
| emmeans | 手本のみ確認 | emmeans/emmeans.js |
| distributions | 未確認 | — |

## 指摘

| # | ファイル | 重さ | 種類 | 内容 | 直し方の案 |
|---:|---|---|---|---|---|
| 1 | descriptive/paretoChart.js | 高 | 列 | `descriptive-1.json` の `paretoChart` sig-01 は `names?: readonly string[]` で、help も度数データに対応するカテゴリラベルを受ける欄と説明している。一方、バインディングは `columns.names: 'values'` としている。CHECKS.md の失敗「readonly string[] を期待する names[0] に合わない」もこの欄の型の不一致と整合する。値列を渡す指定ではなく、列名の配列を渡す指定である。 | `columns.names` を `'names'` に変更する。 |
| 2 | tests/glm.js | 中 | その他 | `tests-2.json` の glm sig-01 では `options.levels` は因子水準を指定する `record-input`。一方、`CHATGPT_BRIEF.md`・`CHATGPT_BULK.md` は `options.levels` を Studio が自動で扱うためバインディングに書かないと定めている。glm の `hidden` に `options.levels` を列挙しており、決まりと不整合。 | `hidden` から `options.levels` を外す。 |

## CHECKS.md の 62 件の分類

| 関数 | 判断 | 理由 |
|---|---|---|
| paretoChart sig-01 | バインディングの誤り | `names` はカテゴリ名の配列であり、`'values'` ではなく `'names'` が必要。上の指摘 #1。 |

残り 61 件は未分類。現時点で内容を確認できた例では、0/1 応答を要求する Cochran Q・clogit、二値処置を要求する weightit、2×2 表のセル数の整合性を要求する比率検定・メタ解析、平方距離行列を要求する多次元尺度構成法など、合成データの性質が関数の前提を満たさない可能性が高い。ただし、個々のバインディングを照合したうえでの確定分類ではないため、残りを一括して「合成データ」とは判定しない。

## 対象外の見直し

| 関数 | 判断 | 書ける形 |
|---|---|---|
| 77 件を一覧確認。個々の metadata の signature / controls と対象外理由を全件照合する作業は未完了。 | 未完了 | 次回、対象外一覧を先頭から再確認する。 |

## 次回の再開位置

- まず tests 分野の未確認ファイルと CHECKS.md の残り 61 件を確認する。
- 次に descriptive、regression、mixed、multivariate、timeseries、smoothing、causal、emmeans、distributions の順に、見るところ 1〜6 を完了させる。
- CHECKS.md の各失敗は、metadata と該当 binding の両方を確認してから分類する。
- 対象外 77 件は、列の値・行列・当てはめ結果・式で実現できる形がないかを再判定する。
- 1〜6 の全分野が終わった後に限り、7 の目立つ名称・検索語・分類を確認する。
- テストは実行しない。変更対象は引き続きこの REVIEW.md のみ。
