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


## 2026-12-21 — rStats.js format Block HTML PoC

- 対象ブランチ: `jamovi-format-info`。この作業でも他ブランチ・rStats.js本体・Studioの既存アプリコードには書き込まない。
- 追加: `format-blocks-poc.html`。独立ページとして、Studioと同じ rStats.js 1.43.0 を読み込み、t検定・線形回帰・一元配置ANOVA・汎用オブジェクトを `toBlocks()` に渡す。
- RendererはBlockの6種類（title / line / fields / table / list / note）を扱い、DOM APIと `textContent` でテキストとして描画する。英語/日本語の切替、桁数、full、explain、developer note表示、Block JSON、`format()` テキスト出力を用意。
- rStats.jsのAPI入口は v1.43.0 tag の `src/entries/format.ts` で確認。format entryは `format` / `toBlocks` / `resolveText` / `localeJa` をexportする。Blockの型定義は同tagの `src/format/ir.ts` で確認。
- セキュリティ上の設計: 結果文字列をHTMLとして挿入しない。PoCの汎用fixtureにはHTML風文字列を含め、テキストとして扱う前提を明示。
- **実行検証の留保**: この実行環境から jsDelivr のホスト名を名前解決できず（DNS lookup failure）、CDNモジュールを取得してChromium上でページを実行するところまでは確認できていない。したがって、現時点で「ブラウザー実行済み」「API結合テスト成功」とは報告しない。ページはCDNへ接続できる通常のブラウザー環境で開いて確認する必要がある。
- この時点で確認できたのは、GitHub上のHTML保存と参照ソース上のAPI契約まで。実ブラウザーでの表示・各分析fixtureの実行結果は未確認。
- READMEとDESIGN_PROPOSAL.mdにPoCへのリンク・範囲を追記。

## 2026-12-21 — PoC実ブラウザー実行の追加試行

- HTMLの入力APIをrStats.js v1.43.0 tagの公開ファイルで再確認。`dist/rstats.js` は `dist/index.js` とは別のブラウザーbundleで、`tTest` / `lm` / `aov` / `aovSummary` を含む。`dist/entries/format.js` は `toBlocks` / `format` / `resolveText` / `localeJa` を再exportする。各関数の公開シグネチャも確認し、HTMLの呼び出し形と整合することを確認。
- 汎用fixtureにHTML風文字列を独立プロパティとして追加し、テキスト描画検証を明確化。
- 実行環境でCDNへアクセスを再試行したが、`cdn.jsdelivr.net` のDNS解決に失敗。Chromium自体は利用可能だが、モジュール取得ができないため実ブラウザーの統合実行には至らない。
- GitHub Actionsでブラウザー検証する一時workflowを同ブランチに置いてpush起動を試したが、該当コミットにworkflow runが作成されなかった。恒久的なworkflowを残さないよう一時ファイルは同ブランチで削除した。
- よって、ブラウザー実行結果は未確認のまま。確認済み事項は、HTML内module scriptの構文解析、Block 6種の分岐、`textContent`利用/`innerHTML`不使用、rStats.js v1.43.0公開ソース上のimport先・API export・関数シグネチャ。
- 追加・変更は `jamovi-format-info` ブランチ内のみ。一時workflowも最終差分には残していない。


## 2026-12-21 — ユーザー環境でのt検定PoC表示確認

- ユーザーがブラウザーでPoCを実行し、Welch Two Sample t-testの `format()` text output、`toBlocks()` JSON、およびRendererが生成したDOM構造を共有。
- Rendererの実表示DOMでは、title / line / fieldsの各Blockが表示され、検定名、t / df / p-value、対立仮説、95%信頼区間、群別平均、standard errorが英語ラベルで出力された。
- `pValue` → `p-value`、`stdErr` → `standard error`、`confInt` → `95 percent confidence interval:`、`estimates` → `sample estimates:` と解決されていることを確認。
- 信頼区間は空ラベルの `dt` と値の `dd` に分かれ、現状の汎用fields rendererでは値の前に空欄ができる。空ラベル行は値だけを表示するなど、Renderer側の改善候補。
- 結果はユーザーが共有したDOM断片に基づく。こちらでブラウザーを直接操作したわけではない。日本語ロケール、回帰・ANOVA・汎用fixture、HTML風文字列の安全な表示はこの報告だけでは未確認。
- 以上から、少なくともt検定の英語表示では `toBlocks()` → `resolveText()` → Studio独自DOM Rendererの経路が動作することを実測確認した。全Block型や全fixtureの統合検証完了とは扱わない。


## 2026-12-21 — Studio結果表示の準備ロードマップ

- ユーザーの目的を「rStats-Studioでjamoviのように洗練された結果表示を実現するため、実装前に必要な準備を調査する」と明確化。
- 第一選択を「rStats.js本体は変更せず、Studio側でRenderer・デザイン・アクセシビリティ・コピー/エクスポートを整える」と整理。
- jamovi公式開発者資料で、結果ツリー、Table / Group / Array / Notice / Text等、Tableの列型・上位見出し・セル書式・脚注・注記・状態を再確認。
- rStats.jsの既存 `toBlocks()` / `resolveText()` / `format()` を優先利用し、Blockで不足する列型等だけraw resultからStudio側で補完する方針を整理。
- 代表分析の検証、数値表記、locale、コピー/エクスポート、アクセシビリティ、安全性、テスト資産を実装前準備として優先順位付け。
- 新規資料: `PREPARATION_ROADMAP.md`。
- 変更対象は `jamovi-format-info` ブランチの `docs/research/jamovi-format-info/` のみ。アプリケーションコード、rStats.js本体、他ブランチは変更していない。
- この段階では調査・計画資料の追加のみ。実装・テストは未実施。


## 2026-12-21 — jamovi 分析定義・実行パイプラインの clean-room 調査

- ユーザー依頼: jamoviのメカニズムを、MITライセンスのアプリを作るうえで参考にできる情報に限定し、ソースコードをコピーせず、動作と入出力を詳しく記録する。
- 対象ブランチ: `jamovi-format-info` のみ。
- 調査根拠: jamovi公式開発者向け公開文書（Analysis Definition / Results Definition / Results Elements / Building Your First Analysis / Implementing an Analysis / Creating Rich Results / Analysis Lifecycle / Dynamic Tables）。
- 新規作成: `ANALYSIS-PIPELINE.md`。
- 記録内容:
  - モジュール単位と分析単位の区別、および入力定義・結果定義・UI定義・実装ファイルの役割。
  - Analysis Definitionのメタデータ、入力オプションの意味型、入力検証。
  - Results Definitionの階層的な結果ツリー、Table / Group / Array / Image / Notice / Text等の要素。
  - 計算関数の戻り値をそのまま表示するのではなく、分析アダプターが必要な値を抽出し、列・行キーへ対応付ける仕組み。
  - 初期化段階と計算実行段階の分離、結果要素の状態、動的な行・列。
  - 「R関数ごと」ではなく「分析手続きごと」に定義すること、分析とR関数が1対1でないこと。
  - MITアプリ向けの独自Result Schema / Adapter / Result Model / Renderer構成、生成できる定型部分、テスト・導入順。
- ライセンス上の扱い: jamovi / jmv / jmvcoreのソースコード・コード断片は新規資料へ転載していない。例示JSON・状態遷移・アーキテクチャ図は説明用に独自作成した抽象例。公開ドキュメントに記載された概念・仕様と、Studio向け独立設計提案を明確に区別した。
- READMEに新規資料へのリンクと、既存のソース観察メモをコード移植の根拠として扱わない旨の注意を追記。
- 変更は `jamovi-format-info` ブランチの `docs/research/jamovi-format-info/` 内のみ。Studioアプリ本体、rStats.js、他ブランチは変更していない。
- 今回は調査・文書化のみ。アプリケーション実装、ビルド、テストは実施していない。


## 2026-12-21 — clean-room閲覧ポリシーの明文化

- ユーザー質問: 公式ドキュメントの参考資料をStudio開発者が読んでよいか、また資料ごとに閲覧可否を明記してほしい。
- 新規作成: `CLEAN-ROOM-READING-POLICY.md`。
- 区分:
  - A: 独自要約、ユーザー向け操作説明、統計学の独立資料、Studio自身の成果物は閲覧可。
  - B: jamovi公式API/開発ドキュメントは説明文・仕様表・概念説明のみ条件付きで閲覧可。コードブロック、インラインコード例、実装例、コード画像・添付は閲覧しない。
  - C: jamovi本体・jmv・jmvcore・モジュールのソース、実際の分析定義ファイル、テスト、パッチ、PR diff、コードスニペット等は実装担当者の閲覧禁止。
- 特にBuilding Your First Analysis、Implementing an Analysis、Creating Rich Results、Getting Startedはコード例を含むため、実装担当者はページ全体を読まず、本資料の独自要約を使うことを推奨。
- 既存調査ディレクトリには過去の内部ソース観察を含む履歴資料があるため、COMPARISON.md / WORK_LOG.md等の実装担当者向け閲覧制限を明記。
- ANALYSIS-PIPELINE.mdの参考資料節に閲覧制限を追記し、READMEに必読ポリシーへの導線を追加。
- ライセンス解釈の断定は避け、保守的な開発運用ルールとして記載。法的保証ではない旨、迷う場合は閲覧しない旨を明記。
- 変更は `jamovi-format-info` ブランチの `docs/research/jamovi-format-info/` 内のみ。アプリ本体・rStats.js・他ブランチは変更していない。
