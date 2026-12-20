# rStats-Studio の洗練された分析結果表示に向けた準備ロードマップ

調査日: 2026-12-21  
対象: `numero-uno-jpn/rStats-Studio`  
保存先: `jamovi-format-info` ブランチの調査資料のみ  
目的: jamovi のように読みやすく統一感のある分析結果表示を実現するため、実装前に必要な準備・判断・検証を整理する。

## 1. 結論

**第一選択は rStats.js 本体を変更せず、rStats-Studio 側で結果の見せ方を整えること。**

rStats.js には既に `toBlocks()`、`resolveText()`、`format()` がある。標準的な分析結果の構造化、統計用語の解決、テキスト/Markdown表現はこれらを優先利用する。Studio側は主に次を担当する。

- Blockを意味に応じたHTML/UIへ描画する。
- Metric、Table、Note、Warningなどを一貫した視覚デザインにする。
- 必要な場合だけ、raw resultから列型・書式・脚注などの追加メタデータを補う。
- コピー/エクスポートを画面DOMから独立させる。
- Studio全体の言語・テーマ・アクセシビリティと統合する。

rStats.jsの変更は、実データで不足が確認され、Studio側のアダプターで安全かつ簡潔に補えない場合に限って検討する。

## 2. jamoviから学ぶべきもの

jamoviの洗練された出力は、色や罫線だけでなく、結果を意味のある単位として扱う設計に支えられている。公開開発者資料で確認できる主要概念は次のとおり。

- 結果は階層構造で、Group/ArrayにTable、Text、Image、Notice等をまとめられる。
- Tableは列の型・書式・上位見出し・表示状態等を持つ。
- セルにはグループ境界、記号、脚注等の情報を持たせられる。
- 表注記とセル脚注は通常の値から分離する。
- 表示状態（初期化・実行中・完了・エラー）を結果要素に持たせる。
- 画面表示とコピー/エクスポートは別の変換経路にする。

Studioでは全機能を再現する必要はない。最初に取り入れる価値が高いのは、**結果の階層、列の意味情報、注記の分離、状態表示、表示と出力の分離**である。複雑なセル結合、行選択、折り畳み等は後回しにできる。

参考: jamovi [Results Elements](https://dev.jamovi.org/api/results-elements/)、[Results Definition](https://dev.jamovi.org/api/results-definition)、[Table API](https://jamovi.readthedocs.io/en/latest/developer/dh_api_table/)。

## 3. rStats.jsを変更せずに利用する範囲

| 既存機能 | Studio側での利用 |
|---|---|
| `toBlocks(result, options)` | 分析結果をtitle / line / fields / table / list / noteへ構造化 |
| `resolveText(text, locale)` | Block内のラベル・用語・メッセージのロケール解決 |
| `format(result, options)` | 詳細テキスト、Markdown表示/コピー、デバッグ出力 |
| FormatLocale | 統計用語・結果ラベル。Studioの一般UI翻訳とは責務を分ける |
| generic walker | 未対応の結果形状に対するフォールバック |

注意点: `toBlocks()` は表示用IRであり、表セル等が文字列化済みの場合がある。従って、数値型を必要とするソート・列単位精度・数値比較・TSV出力などに、Blockだけで十分とは限らない。

推奨は既存調査で示した案Bを基本とする。Blockを標準表示入力として利用しつつ、raw resultから追加情報を取得できる小さなStudio側アダプターを用意する。最初から全分析に独自Result Modelを強制せず、不足が確認された表だけ補完する。

## 4. 実装前に済ませる準備

### P0 — 利用APIとバージョンの確定

- Studioが実際に読み込んでいるrStats.jsのバージョンを確認する。
- `toBlocks` / `resolveText` / `format` のimport経路とbundle構成を確認する。
- PoCで使った1.43.0と、実アプリで利用する版のAPI差を確認する。
- locale bundleの読み込み・Studio言語設定との同期方法を決める。
- CDN依存が本番・開発・オフライン環境で問題にならないか確認する。

**完了条件:** 実アプリと同じ依存バージョンで、PoC相当のAPI呼び出しが再現できる。

### P1 — Blockの実データ適合性を検証

最低限、次の実結果を英語・日本語で確認する。

1. t検定: fields、信頼区間、群別推定値、p値。
2. 線形回帰: 係数表、モデル指標、項名。
3. ANOVA: 行名・列見出し・複数統計量の表。
4. 記述統計: 数値表、整数、欠損値。
5. 度数/分割表: 度数・比率・百分率。
6. 非パラメトリック検定: 複数の統計量や注記。
7. generic object: 未対応形状、警告、HTML風文字列。

各ケースで、Blockの型・順序・列見出し・行見出し・空ラベル・特殊値・省略表示・developer noteの扱いを記録する。PoCのt検定英語表示は確認済みだが、その他は未確認として扱う。

**完了条件:** 分析別に「Blockだけで十分」「raw resultの補助情報が必要」「既存APIでは表現できない」を分類できる。

### P2 — 表示要件を先に定義

実装前に、結果画面の共通部品と責務を決める。

- Result header: 分析名、必要なら説明、状態。
- Metric cards: N、平均、R²等の主要指標。表とは別コンポーネント。
- Narrative/Fields: 検定統計量、信頼区間、仮説等。
- Result table: 列見出し、行見出し、数値の配置、スクロール。
- Notes/Warnings: 方法、欠損除外、警告、脚注。
- Details: 長い説明、補助情報、developer向け情報の折り畳み。

視覚デザインでは、文字階層、余白、罫線、数値の等幅桁、色の使い過ぎ回避、モバイル時の表スクロールを共通化する。見た目だけを先行させず、同じ意味の情報が分析ごとに違う位置・形式で現れないことを重視する。

### P3 — 数値表示ルールを決める

rStats.jsの数値表記をまず標準候補として評価し、jamoviの値に無条件で合わせない。

- 一般数値、有効数字、整数、p値、比率、百分率、指数表記を区別する。
- p値の閾値表記（例: `< 0.0001` と `< .001`）を決める。
- 0/1の比率と0〜100の百分率を混同しない。
- null、NaN、+Inf、-Inf、空文字を区別する。
- 同じ列で表示桁が揃う必要があるか検証する。
- 日本語等のロケール、小数点記号、負号を確認する。

jamoviの開発者向け資料では、列の型・書式と列単位の数値整形が区別されている。jmvcoreの文書も一般数値とp値の書式を別設定としている。これは参考仕様であり、Studioの既定値はユーザー判断を経て決める。

**重要:** 現在の設計資料にある「有効数字3桁」「p値3桁」は提案であり、確定仕様ではない。rStats.jsの既定値、既存Studioの6桁表示、jamoviの表示例を比較して決定する。

### P4 — コピー/エクスポート要件

- 画面DOMの `innerText` を唯一のデータ源にしない。
- まずTSVを実装候補とし、表題・見出し・行・注記の順序を定義する。
- MarkdownはrStats.jsの `format(..., { as: "markdown" })` が使える範囲を検証する。
- HTML/Word等は必要性が確認されてから独立アダプターとして追加する。
- 画面用の装飾文字・折り畳み状態・省略表示をコピー結果へ混入させない。

### P5 — アクセシビリティ・安全性

- `table` / `caption` / `thead` / `tbody` / `th` / `td` 等の意味的HTMLを使う。
- 列見出し・行見出しを明示する。
- 結果由来文字列はHTMLとして実行・解釈しない。テキストノードとして挿入する。
- キーボード操作、フォーカス表示、読み上げ、コントラストを確認する。
- 結果更新時のライブリージョンとエラー表示を維持する。

### P6 — テスト資産

- 分析別fixture（固定データと期待するBlock構造）。
- 数値書式境界値テスト。
- localeのキー・fallback・日本語表示テスト。
- HTML風文字列・特殊文字の安全性テスト。
- 表の空状態、列数不一致、欠損、長い表のテスト。
- コピー出力のスナップショット。
- 画面幅別スクリーンショット（desktop / tablet / mobile）。

## 5. 推奨する実装順

1. **調査完了:** 実アプリのrStats.jsバージョン、Block適合性、表示ギャップを確認。
2. **最小Renderer:** Block 6種類をアクセシブルなHTMLへ描画。Metric cardsはStudio既存UIを維持。
3. **実データ検証:** t検定・回帰・ANOVA・記述統計を同じデザインへ統一。
4. **不足情報の補完:** raw resultから必要な列型・数値値・脚注等だけをStudio側アダプターで追加。
5. **数値とlocale:** 方針決定後、表示とコピーの整合性をテスト。
6. **コピー/出力:** Result/BlockデータからTSV、必要ならMarkdown/HTML。
7. **高度な表:** グループ見出し、脚注、行グループ、ソート等を優先度順に追加。
8. **全分析へ展開:** 共通アダプターとRendererを既存分析に段階導入。

## 6. rStats.js本体を変更する必要が生じる条件

次のいずれかが実データで確認された場合のみ、rStats.jsの変更要否を検討する。

- 必要な分析結果が `toBlocks()` で欠落し、raw resultからも安定して取得できない。
- Blockの構造・意味が曖昧で、複数のRendererが一貫して解釈できない。
- locale辞書に必要な共通ラベルがなく、Studio側に重複辞書を大量に作る必要がある。
- 公開APIの仕様不足・バージョン不整合により、Studioで安全に利用できない。

逆に、CSS、HTML構造、カード、表の余白、スクロール、テーマ、コピー、Studio固有の表示状態はStudio側の責務であり、rStats.js本体を変更する理由にはしない。

## 7. 現在の確認状況

| 項目 | 状態 |
|---|---|
| jamoviの結果ツリー・要素概念 | 公開開発者資料で確認 |
| jamoviのTable列型・書式・注記・脚注 | 公開Table APIで確認 |
| rStats.js format API | 既存調査資料で確認 |
| Studio現行結果表示の課題 | 既存比較資料で確認（比較基準HEADは旧版） |
| PoC t検定・英語表示 | ユーザー環境で確認 |
| PoC 日本語表示 | 未確認 |
| PoC 回帰・ANOVA | 未確認 |
| PoC table/list/noteの実データ出力 | 未確認 |
| HTML風文字列の実行時安全性 | コード上はtextContentを使用。ブラウザー実行確認は未完了 |
| 実アプリの現行依存バージョン | 実装対象ブランチの再監査が必要 |
| 数値・p値のStudio既定表記 | ユーザー判断待ち |
| コピー形式 | 未決定 |

## 8. 現時点の推奨判断

- rStats.js本体は変更しない前提で準備を進める。
- rStats.jsのBlockを「統計結果の共通表現」として利用する。
- Studio側はBlock Renderer、デザイン、アクセシビリティ、コピー/エクスポートを担当する。
- raw resultの補助取得は必要な分析だけに限定する。
- 全分析に展開する前に、代表4分析（t検定・回帰・ANOVA・記述統計）で適合性を確認する。
- jamoviの高度な表機能を一度に作らず、視覚的一貫性と数値の正確さを先に完成させる。

## 9. 参考資料

- [jamovi Results Elements](https://dev.jamovi.org/api/results-elements/)
- [jamovi Results Definition](https://dev.jamovi.org/api/results-definition)
- [jamovi Table API](https://jamovi.readthedocs.io/en/latest/developer/dh_api_table/)
- [jmvcore Number formatting](https://cran.rstudio.com/web/packages/jmvcore/jmvcore.pdf#page=3)
- [rStats.js format API調査](./RSTATS_FORMAT_RESEARCH.md)
- [Studio現状比較](./COMPARISON.md)
- [Studio設計提案](./DESIGN_PROPOSAL.md)
- [PoC](./format-blocks-poc.html)
