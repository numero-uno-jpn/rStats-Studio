# jamovi-format-info 調査・設計準備ログ

## 2026-12-21 — Studio現行結果表示との比較

- 対象ブランチ: `jamovi-format-info`
- 比較基準HEAD: `8fc3650451e3dbc8be4f22a6883eabc775b57f4c`
- 調査対象: `index.html`、`docs/ARCHITECTURE.md`、`DEVELOPMENT_PLAN.md`、`README.md`
- 変更対象: このブランチ内の `docs/research/jamovi-format-info/` のみ
- アプリケーションコード、依存関係、Pages workflow、他ブランチは変更しない。

### 確認した事実

1. 現行プロトタイプは単一の `index.html` にCSS / HTML / JavaScript moduleを持つ。
2. 結果表示は `fmt`、`metric`、`table`、`shell`、`testView`、`run` で構成。
3. 分析ごとの `run()` 分岐がHTML文字列を作り、`#result` に挿入する。
4. 表は1段ヘッダーと本文セルが基本で、列型・セル型・書式・脚注等の共通モデルはない。
5. 数値は原則一律の有効数字6桁相当。度数表の割合は分析分岐内で文字列化。
6. コピーは結果DOMの `innerText` をClipboard APIに渡す。
7. `DEVELOPMENT_PLAN.md` は将来の `components/results/` と結果正規化サービスを想定。

### 設計判断

- 共通化する価値がある。初期対象はResult Model / Format Engine / HTML Renderer。
- 分析固有の統計値抽出は各分析アダプターに残す。
- Metric cardsは共通部品として残し、Tableへ統合しない。
- データ編集グリッドは分析結果テーブルと別物として扱う。
- コピーは将来Result Modelから直接生成し、DOM依存を解消する。
- 初期版では脚注、ソート、行選択、階層ヘッダー、セル結合、DOCX等を必須にしない。
- jamoviのコードは転載せず、Studio独自の契約と実装を作る。

### 作成資料

- `COMPARISON.md`: 現状の機能棚卸し、比較、問題点、判断。
- `DESIGN_PROPOSAL.md`: Result Model、書式仕様、Renderer、移行順、テスト条件、要確認事項。
- `WORK_LOG.md`: 調査内容と設計判断の記録。
- `README.md`: 資料群の入口とリンク。

### 未実施・留保

- アプリケーションコードは変更していない。
- テスト・ビルドは実行していない（設計文書のみ）。
- 別ブランチでVue化等が進んでいる場合、その最新構造はこの比較の対象外。実装時に対象ブランチを再監査する。
- 精度、p値表記、コピー形式はユーザー判断待ち。設計準備のブロッカーではない。


## 2026-12-21 — rStats.js format() 機能の調査

- ユーザーから、rStats.js本体に整備済みの `format()` 機能があり、公式デモでも利用されているとの指摘を受けて調査。
- `numero-uno-jpn/rStats.js` の `main` ブランチで公開エントリー、実装、IR、数値処理、ロケール、テスト、デモ読み込みを確認。
- 主なAPI: `format()`（text/Markdown）、`print()`、`toBlocks()`（言語非依存Block IR）、`resolveText()`（locale辞書解決）。
- Blockはtitle / line / fields / table / list / note。既知の結果familyと汎用shape walkerの組み合わせで結果を表示。
- 数値は既定4有効数字、1e-4〜1e6未満は通常表記、範囲外は指数表記、整数・NaN・Infを区別。p値は別経路で1e-4未満を閾値表記。
- ロケール辞書はlabels / messages / terms / explainを持ち、英語fallback、群名等のpattern terms、東アジア文字幅を考慮。
- デモの `resultView.js` は任意オブジェクトSummary/JSONの独自UIであり、`format()` APIとは別経路。デモの `rformat.js` はRコード整形で、今回の統計結果formatとは別物。
- 重要な制約: `toBlocks()` はUI向けIRだが、数値がすでに文字列化されているセルがあり、raw typed table modelの完全な代替とは限らない。
- 設計修正: Studio独自Format Engineの全面新設を避け、まず `toBlocks()` / `resolveText()` の利用PoCを行う。StudioはHTML Rendererと不足する型付きUI情報に集中する。
- 作成: `RSTATS_FORMAT_RESEARCH.md`; READMEへリンク追加; DESIGN_PROPOSAL.md §13へ設計修正を追記。
- 変更対象は `jamovi-format-info` ブランチ内の `docs/research/jamovi-format-info/` のみ。rStats.js側は閲覧のみで変更していない。テストは実行していない。
