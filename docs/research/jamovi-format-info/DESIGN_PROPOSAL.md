# Studio 共通結果表示機構：設計提案と実装準備

状態: 設計提案（アプリケーションコード未変更）  
関連: [既存機構との比較](./COMPARISON.md)、[jamovi調査仕様](./README.md)

## 1. 目標と非目標

### 目標
- 分析結果をHTML文字列ではなく、検証可能なデータとして表す。
- 同じ意味の数値を、分析間で同じ規則で表示する。
- 値と表示文字列を分離し、精度・ロケール・出力形式を変更可能にする。
- 表、Metric cards、注記を共通部品で描画する。
- HTML表示とコピー/エクスポートを分離する。
- UIと統計計算を別々にテストできるようにする。

### 初期版の非目標
- jamoviの結果YAMLを採用すること。
- 折り畳み、複雑な階層見出し、行選択、セル結合、ソートを一度に実装すること。
- Result Modelを統計計算ライブラリに依存させること。
- データ編集グリッドと結果テーブルを統合すること。
- DOCX/PDF/LaTeXを初期版から実装すること。

## 2. 推奨レイヤー

1. **分析関数**: rStats.js等で統計計算。HTMLや表示用文字列を生成しない。
2. **分析アダプター**: 戻り値から必要な統計量を選び、意味的な列・行・Metric・Noteへ変換。
3. **Studio Result Model**: 値と表示メタデータを保持。DOMに依存しない。
4. **Format Engine**: 列の型・書式・設定に従って表示文字列を生成。
5. **Renderer**: Metric / Table / NotesをアクセシブルなUIへ描画。
6. **Export adapters**: Result ModelからTSV等を生成。画面DOMを解析しない。

| 層 | 担当 | 禁止事項 |
|---|---|---|
| 分析関数 | 統計計算 | HTML、CSS、翻訳済み表示文字列 |
| アダプター | 結果オブジェクトを共通モデル化 | DOM操作、表示専用丸め |
| Result Model | 値、列、注記、書式指定 | 数値の文字列化、HTML |
| Format Engine | 型と列規則に沿った表示値生成 | 元値や統計結果の変更 |
| Renderer | アクセシブルなUI | 統計計算、独自の精度決定 |
| Export adapter | モデルからTSV等を生成 | 画面DOMの解析 |

## 3. 初期データ契約案

plain objectで始め、JSDocまたはvalidatorで契約を明確にする。Vue移行前でも実装できる形にする。

### Result
- `schemaVersion`: 将来の保存形式移行用。
- `id`: 結果を識別する安定ID。
- `title`: 結果タイトル。
- `status`: running / complete / error。統計的な有意性とは別。
- `metrics`: 任意の要約カード配列。
- `tables`: 表配列。
- `notes`: 一般注記。
- `footnotes`: 将来の脚注本文。
- `reproducibility`: method、call、engine、engineVersion等。

### Metric
- `id`、`label`、`value`、`valueType`、`format`。
- 例: Nはinteger、平均はgeneral、p値はp-value。

### Table
- `id`、`title`、`columns`、`rows`、`notes`、`footnotes`。
- 表示順は配列順。列キーは表内で一意とする。

### Column
- `key`: セル値を参照する安定キー。
- `label`: 表示見出し。
- `role`: row-header / data。
- `type`: text / integer / number。
- `format`: text / integer / general / p-value / proportion / percent / scientific。
- `align`: left / center / right。省略時は型から決定。
- `sortable`: 将来用。初期版は未実装でもよい。

### Row / Cell
初期版では行を `{ id, cells: { columnKey: value } }` の形にする。セル脚注・強調等が必要になった時点で、プリミティブ値に加えて明示的なCell objectを許す。初期から全セルをオブジェクトで包む必要はない。

### Note / Footnote
Noteは `{ id, kind, text }`。kindはnote / warning / method等。脚注は独立IDを持ち、セル側から参照する。一般注記と脚注を単一文字列へ混ぜない。

## 4. 数値フォーマット

### 原則
1. Result Modelは元の数値を保持する。
2. Format EngineはColumnのtype / formatと表示設定から文字列を作る。
3. 文字列化した値をモデルへ書き戻さない。
4. p値、整数、割合、一般数値を異なる意味として扱う。
5. null、NaN、+Inf、-Infを暗黙に同一視しない。

### 初期書式案

| format | 表示方針 | 主な用途 |
|---|---|---|
| text | 文字列をそのままテキスト表示 | ラベル |
| integer | 小数なし | N、自由度、度数 |
| general | 有効数字3桁を初期案とし、列内で統一 | 推定値等 |
| p-value | 小数3桁相当、極小値は閾値表記 | p値 |
| proportion | 0〜1の小数 | 比率 |
| percent | schemaで0〜1または0〜100を明示して%表示 | 割合 |
| scientific | 指数表記 | 極端な値 |

有効数字3桁・p値3桁はStudioの方針案であり、jamoviの値をそのまま採用する意味ではない。既存6桁表示を当面維持する選択肢もある。

### 列単位の精度決定
1. 欠損・非有限値を除いて有限数値を収集。
2. 固定書式（integer / p-value / percent等）ならその規則を使う。
3. generalなら列内の値の桁・大きさから表示精度を決める。
4. 同じ列の全セルへ同じ列設定を適用。
5. 元値は保持。

精度決定は独立関数にし、境界テストを用意する。

### 必須テストベクトル
- p値: 0、極小値、表示閾値直下/一致/直上、0.0499、0.05、0.999、1
- 一般数値: 0、整数、正負、小数、非常に大きい/小さい値
- 比率: 0、0.01、0.5、0.999、1
- 特殊値: null、NaN、+Inf、-Inf
- ロケール: 小数点記号の切替
- 列値の組合せを変えても列内の表示が一貫すること

## 5. HTML Renderer

### 初期版の要件
- table / caption / thead / tbodyを使う。
- 列見出しは `th scope="col"`、行見出しは `th scope="row"`。
- 数値列は右寄せ、文字列列は左寄せを既定とする。
- 表幅を超える場合もデータを失わない。
- Noteは表に関連付けて表示する。
- セル値・ラベル・注記をHTMLとして解釈しない。
- 空表、列欠落、行キー欠落、型不一致を検出する。
- 結果全体に適切なライブリージョンを設ける。

### 後続機能
- 複数段見出しとcolspan
- 行グループ、インデント、グループ境界
- 同値連続セルの結合
- ソートと行選択
- セル脚注と上付き番号
- テーマ・印刷スタイル

## 6. コピー・出力

最初の出力形式はTSVを推奨する。Result Modelを直接入力にし、DOMのinnerTextを使わない。表題・列見出し・行データの順序、タブ/改行を含む文字列の引用規則、注記の出力位置をテストする。画面とコピーで同じFormat Engineを使いつつ、コピー専用オプションを持てるようにする。

その後Markdown、HTML、LaTeX、DOCXを独立アダプターとして検討する。画面CSSを他形式へ流用しない。

## 7. 現行分析の移行マッピング

| 現行分析 | Metrics | Table | Notes / 詳細 |
|---|---|---|---|
| Descriptives | N、平均、SD、中央値 | 統計量/値の2列 | Q1、Q3、IQR |
| t-test | 統計量、df、p | 必要なら検定統計量の小表 | 信頼区間、検定法 |
| Wilcoxon / Kruskal-Wallis | 統計量、parameter、p | 必要なら小表 | 検定法 |
| ANOVA | 群数、N | Term、Df、Sum Sq、Mean Sq、F、p | 行名と列数を検証 |
| Correlation | r、N、r² | 初期版では省略可 | Pearsonの説明 |
| Regression | R²、調整済みR²、N | Term、Estimate、p | 将来SE / CI追加 |
| Frequencies | N、水準数 | Level、Frequency、Percent | 割合は数値のまま保持 |

分析アダプターはrStats.jsの戻り値をそのまま表示しない。必要な統計量を選び、列型・書式を明示する。

## 8. 実装順と完了条件

### Step 0 — 対象ブランチの再確認
実装時はユーザー指定ブランチのHEADを調べ、Vue化等が進んでいれば既存構成に合わせる。このブランチから別ブランチへ変更を持ち込まない。完了条件: 対象構造、テストコマンド、既存結果コンポーネントを記録。

### Step 1 — Result Model
Result / Metric / Table / Column / Row / Noteの契約を定義。必須項目、重複key、行データ欠落、型不一致を検証。完了条件: DOMなしでfixtureを作成・検証できる。

### Step 2 — Format Engine
integer / general / p-value / proportion / percent / scientific、欠損・非有限値・ロケールを実装。列単位の精度決定とセル整形を別関数にする。完了条件: §4のテストベクトルが通り、元データが変更されない。

### Step 3 — Renderer
Metric / Table / Noteの共通描画、セマンティックHTML、安全なテキスト描画、不正モデル対応。完了条件: DOMテストとアクセシビリティ確認が通る。

### Step 4 — 小さな分析で縦断導入
DescriptivesとFrequenciesから開始。2列表と割合列を持ち、型・書式の差を検証しやすい。完了条件: 共通モデル経由で描画し、分析値が変わらない。

### Step 5 — 残りの分析
t-test、ANOVA、ノンパラメトリック、相関、回帰を移行。検定カードと信頼区間も正規化。完了条件: 分析別HTML文字列に依存せず、値と再現コードを維持。

### Step 6 — TSV
Modelから直接TSVを生成し、タブ・改行・空セルをテスト。完了条件: 表計算ソフトへ列として貼り付けられる。

### Step 7 — 拡張判断
実際の利用状況に基づき脚注、階層見出し、ソート、グループ化、HTML/Markdown/DOCX等を選ぶ。jamoviに存在するだけを理由に実装しない。

## 9. リスクと予防策

| リスク | 予防 |
|---|---|
| 表示変更で統計値が変わる | AdapterとRendererのテストを分離、元値保持 |
| p値を一般数値として丸める | p-value formatと境界テスト |
| 割合のスケール誤り | 0–1 / 0–100を明示 |
| 欠損をゼロと誤認 | missing-kindを区別 |
| HTML injection | framework text interpolation / text node |
| コピーが画面に依存 | Modelから直接出力 |
| Vue移行前後で二重実装 | 実装対象ブランチを再監査 |
| ライセンス問題 | jamoviコードを転載せず独立実装 |

## 10. ユーザー判断が必要な事項

設計準備のブロッカーではないが、実装前に決めたい事項:

1. generalを有効数字3桁とする案を採用するか、既存6桁を維持するか。
2. p値の閾値表記を `p < .001` とするか `p < 0.001` とするか。ロケールごとの先頭ゼロ規則も決める。
3. 最初の共通コピー形式はTSVのみでよいか。

決定前にこれらを固定した実装へ進まない。

## 11. ライセンス・独立実装ルール

jamoviのコード、ソース断片、独特な識別子・コメント構成をコピーしない。公開API文書や観察可能な挙動から一般的な要件を抽象化し、Studio独自のデータ契約・命名・テストfixture・実装を用意する。依存パッケージのライセンスは別途確認する。不明な法的論点は専門家へ確認する。

## 12. この資料の位置づけ

実装前の設計準備であり、アプリケーションコード、依存関係、ビルド、デプロイ設定は変更していない。実装開始時は対象ブランチを再監査してから必要な変更だけを行う。


## 13. rStats.js format APIを踏まえた修正（2026-12-21）

前提の更新: rStats.js本体には `format()` / `toBlocks()` / `resolveText()` が既にある。詳細は [RSTATS_FORMAT_RESEARCH.md](./RSTATS_FORMAT_RESEARCH.md) を参照。

この節は本書§2〜§4のFormat Engine新設案を具体化・限定する。既存rStats.js機能を調べずに同等機能をStudioへ重複実装してはならない。

- rStats.js `toBlocks()` を標準結果オブジェクトの共通プレゼンテーション入力として評価する。
- `resolveText()` と `FormatLocale` を統計結果用語・ラベルの解決に利用する。
- `format()` は詳細テキスト/Markdown出力の既定候補とする。
- StudioはBlockをHTML/UIへ描画するRendererを主に担当する。
- `toBlocks()` は表示用IRで、数値が文字列化済みのセルがある。ソート・数値比較・列単位精度決定・編集可能な表等に必要な生値/型が不足する場合は、Studioの型付きResult Modelを併用する。
- Studio独自Format Engineは、rStats.jsが提供しない列単位書式、セル固有UIメタデータ等の不足部分に限定する。
- Metric cardは現行Block型に専用表現がないため、Studio側のUIモデルに残す。

実装着手前の最小PoC: t検定、回帰係数表、ANOVA表、一般オブジェクトを `toBlocks()` で取得し、BlockごとのHTML描画、ロケール切替、developer noteの非表示/展開を試す。さらに、raw resultから数値型・列書式が必要な場合にどの情報が不足するかを記録する。

**本書の先行する「Format Engineを最初から新設する」記述は、この節に従って読み替える。**


### 13.1 HTML PoC

実装前の最小PoCを `[format-blocks-poc.html](./format-blocks-poc.html)` に用意した。Studioの現行アプリ本体には手を加えず、調査資料ディレクトリ内で独立して開ける検証ページとする。

- Studioと同じ rStats.js 1.43.0 のブラウザーbundleを読み込み、別entry `dist/entries/format.js` から `toBlocks()` / `format()` / `resolveText()` / `localeJa()` を利用する。
- t検定・線形回帰・一元配置ANOVAの実結果と、汎用オブジェクトを入力例にする。
- BlockをDOM APIで描画し、結果由来の文字列はすべて `textContent` へ渡す。HTML文字列として解釈しない。
- 英語/日本語、桁数、full、explain、developer noteの表示切替を確認できる。
- `format()` のテキスト出力とBlock JSONも並べて比較できる。

このHTMLはPoCであり、本番Rendererではない。列の数値型を復元できるか、列単位精度やjamovi互換表示を実現できるかは別途評価する。


#### 13.1.1 ユーザー環境でのt検定表示結果

ユーザーがブラウザーでPoCを実行し、Welch Two Sample t-testのRenderer生成DOMを共有した。共有されたDOMでは、検定名、統計量行、対立仮説、信頼区間、群別平均、標準誤差が表示され、英語ラベルは `resolveText()` により `p-value`、`standard error`、`95 percent confidence interval:`、`sample estimates:` へ解決されていた。したがって、t検定fixtureについて `toBlocks()` から英語HTML表示までの経路はユーザー環境で動作確認できた。

表示上の改善点として、信頼区間の `fields` 行は空ラベルの `dt` と値の `dd` を生成するため、空欄が残る。Rendererではラベルが空の場合にラベル列を作らず、値を単独表示する扱いを検討する。これはBlock IRの欠陥と断定せず、汎用Renderer側のレイアウト判断として扱う。

この確認はユーザーが共有したDOM断片に基づく。日本語ロケール、回帰・ANOVA・汎用fixture、HTML風文字列の安全性、table / list / note Blockの実行は未確認であり、PoC全体の検証完了を意味しない。
