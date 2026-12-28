# 5. 翻訳を点検する人（日本語と英語以外の 6 言語）

- 見たもの:
  - docs/GLOSSARY.md
  - src/i18n/messages.js（対応ロケールと主要 UI 文言）
  - src/i18n/options/（特に meta.js、glm.js、propensity.js、tests.js、common.js、regression.js）
  - src/i18n/test-wizard/groups.js
  - src/i18n/result-tables.js
  - src/i18n/code-dialog.js
- 見られなかったもの: 各言語の統計教科書・学会用語集との網羅的な照合。以下は、実際の UI 翻訳とリポジトリ内用語集を照合した結果であり、各国の教科書全体についての断定ではありません。

## ひとことで

翻訳全体はかなりよく整っており、検定ナビやコード確認画面に、統計的な意味を逆転させるような明白な誤訳は見つかりませんでした。ただし、**リスク比とハザード比が同じ訳語になっている言語が 4 つあります**。これは単なる表記ゆれではなく、研究結果の指標を取り違えさせるため、最優先で直すべきです。

## 指摘 (重要な順、7 件まで)

### 1. リスク比とハザード比が同じ訳語になっている

- **重要度**: 高
- **根拠**: 読んだ。用語集の Odds ratio / Risk ratio / Hazard ratio の行、src/i18n/result-tables.js の riskRatio・psRiskRatio・psHazardRatio（36、40、203 行付近）、src/i18n/options/meta.js の choice.metaBinaryMeasure.RR（56 行付近）を照合。
- **困る場面**: 2 群のイベント割合の比（risk ratio, RR）と、追跡時間における瞬間的な発生率の比（hazard ratio, HR）は異なる指標です。同じ用語だと、表の見出しやメタ解析の指標選択で RR と HR を区別できません。
- **提案**: 用語集に合わせ、RR を次のように統一してください。HR 側の訳語は現状のままで区別できます。

  | 言語 | 現在の RR 訳（該当キー） | 修正案 | HR の訳（維持） |
  |---|---|---|---|
  | 中国語（簡体字） | 风险比 | 相对危险度 | 风险比 |
  | 韓国語 | 위험비 / 위험도비 | 상대위험도 | 위험비 |
  | スペイン語 | Razón de riesgos | Riesgo relativo | Razón de riesgos |
  | ブラジル・ポルトガル語 | Razão de riscos | Risco relativo | Razão de riscos |

  対象は少なくとも result-tables.js の riskRatio と options/meta.js の choice.metaBinaryMeasure.RR です。psRiskRatio には既に近い訳（中国語「相对风险」、韓国語「상대위험도」、スペイン語「Riesgo relativo」、ポルトガル語「Risco relativo」）があるので、同じ概念の表記を用語集の形にそろえてください。
- **確かさ**: 高い
- **出典**: リポジトリ内 docs/GLOSSARY.md。外部資料は未確認。

### 2. オッズ比の訳が、同一言語内で用語集と一致していない

- **重要度**: 中
- **根拠**: 読んだ。src/i18n/result-tables.js の psOddsRatio と oddsRatio（39、134 行付近）、src/i18n/options/meta.js の choice.metaBinaryMeasure.OR（54 行付近）、docs/GLOSSARY.md の Odds ratio を照合。
- **困る場面**: 同じ統計量を、結果表と解析設定で別の言葉として覚える必要が生じます。翻訳の検索やヘルプの理解にも不利です。
- **提案**: 用語集の訳を優先してください。
  - 中国語: 比值比 → 优势比（用語集・傾向スコア結果表に合わせる）。
  - スペイン語: Razón de odds / 英語の Odds ratio → Razón de momios（用語集に合わせる）。
  - フランス語: 英語の odds ratio → Rapport des cotes（用語集に合わせる）。
  - ブラジル・ポルトガル語: 英語の odds ratio → Razão de chances（用語集に合わせる）。
  - 韓国語の 오즈비、ドイツ語の Odds Ratio は用語集と一致しており、変更不要です。
- **確かさ**: 高い（用語集との不一致について）。ただし、中国語の「比值比」やスペイン語の「Razón de odds」自体が専門文献で使われない、という意味ではありません。
- **出典**: docs/GLOSSARY.md と上記 UI ファイル。各国の教科書での頻度は未確認。

### 3. メタ解析の説明に、スペイン語・フランス語・ポルトガル語で英語の専門語が残っている

- **重要度**: 中
- **根拠**: 読んだ。src/i18n/options/meta.js の choice.metaInputMode.continuous.note（6 行付近）。
- **困る場面**: 連続値のメタ解析を初めて設定する利用者には、説明文の中心となる効果指標名が英語のままでは読み進めにくくなります。特に「log odds ratio」と「log hazard ratio」は別の指標なので、訳語の選択も重要です。
- **提案**: 用語集の語に合わせた表現にします。例えば次のように訳せます。
  - スペイン語: log odds ratios, log hazard ratios → logaritmos de las razones de momios y de riesgos
  - フランス語: log odds ratios, log hazard ratios → logarithmes des rapports de cotes et des rapports de risques
  - ブラジル・ポルトガル語: log odds ratios, log hazard ratios → logaritmos das razões de chances e das razões de riscos

  ドイツ語の Log-Odds-Ratios 等も英語由来の複合語ですが、専門用語としての定着度が異なるため、今回の確認だけで誤訳とは判定しません。
- **確かさ**: ふつう
- **出典**: src/i18n/options/meta.js。提案表現の各国教科書での採用状況は未確認。

## 質問への答え

1. **統計の意味が変わる誤訳**: 指摘 1 の RR / HR の混同が該当します。中国語・韓国語・スペイン語・ブラジルのポルトガル語で、同じ訳語が RR と HR の双方に使われています。解析設定と結果表示の双方で修正が必要です。
2. **その国の統計の教科書では使わない用語**: 今回読んだ範囲だけでは「教科書では使わない」と断定できる語はありません。ただし、指摘 2 の用語は、用語集が採用した標準表記と異なる、または英語表記が残るものです。地域・学派によって別表現が使われる可能性があるため、教科書や学会用語集を確認せずに誤りとは断定しません。
3. **同じ言語内の訳の揺れ**: 指摘 1 と 2 が該当します。特に RR / HR の混同は、単なる訳語の揺れではなく、指標の識別を妨げます。リスク差についても、韓国語の 위험차 と用語集の 위험 차이 など小さな表記差がありますが、意味の誤りではないため優先度は低いです。

検定ナビの群・対応・アウトカムに関する説明、GLM の分布族・リンク関数・オフセットの説明、コード確認画面の基本文言については、今回確認した範囲で、統計的意味を取り違えさせる明白な誤訳は見つかりませんでした。これらは「問題なし」と断定する網羅的な校閲ではなく、指定ファイルの主要な用語・説明文を対象とした確認です。

## 使うか、勧めるか

RR と HR の訳語の混同を修正することを条件に、専門家が結果を確認しながら使う用途なら勧めます。現状のままでは、4 言語の利用者に RR と HR の取り違えを起こすおそれがあるため、無条件には勧めません。
