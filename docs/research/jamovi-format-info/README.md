# jamovi の統計結果テーブル表示機構：調査仕様

調査日: 2026-12-21  
調査対象: `jamovi/jamovi` の現行公開ソース、`jmvcore` の同梱実装、jamovi 開発者向け API / チュートリアル  
目的: rStats-Studio に MIT ライセンスで独立実装できるよう、表のデータモデル・整形規則・描画責務を仕様として整理する。

> **著作権・ライセンス上の境界**
>
> この文書は実装コードの移植資料ではなく、公開 API 文書とソースコードの挙動を観察して抽象化した機能仕様である。jamovi のソースコード、コード断片、独特なコメント・識別子のまとまりは転載していない。rStats-Studio 側の実装は本書の仕様をもとに独立して設計・実装すること。
>
> jamovi の公式ライセンス説明では、`client/` は AGPL-3.0、サーバー等も原則 AGPL-3.0、一部の共通・エンジン部分は GPL-2.0 以降、分析パッケージ `jmv` は GPL-2.0 以降とされる。`jmvcore` も GPL (>= 2)。これらのコードを MIT の rStats-Studio にコピー・改変して取り込むことは避ける。公開されている概念・APIの仕様を参考に、独自のデータ構造・実装・命名・テストを用意する。ライセンス適合性の最終判断が必要な場合は法律専門家に確認する。

## 1. 要約

jamovi の統一感は「検定ごとの専用表フォーマッター」だけで実現されているのではない。責務は大きく次のように分かれている。

1. **分析固有の結果定義**: 各分析が、必要な表・列・行・見出し・列単位の表示指定を宣言する。主に分析ごとの YAML 定義。
2. **分析固有の計算・値の格納**: R 側の分析処理が統計量を計算し、共通の表オブジェクトに値を格納する。
3. **共通結果モデル**: 表、列、セル、脚注、注記、可視性、ソート状態等を共通の構造で保持する。
4. **共通フロントエンド描画**: 共通 Table Renderer が列定義・セル情報を受け取り、HTML テーブルとして描画する。数値書式、グループ化、結合、操作性もここで処理する。
5. **出力形式ごとの変換**: 画面表示とは別に、HTML / LaTeX / DOCX 等のコピー・エクスポート変換がある。

したがって、検定ごとに定義するのは主として「何をどの列・行に出すか」であり、p 値の桁数やセル描画、脚注番号、列見出し、ソート UI などの共通部分を毎回実装する構造ではない。

## 2. 全体アーキテクチャ

概念的なデータフロー:

```text
Analysis-specific definition (.r.yaml)
       |  results tree / Table / Column definitions
       v
Analysis implementation (R)
       |  computed statistics -> named cells/rows
       v
Common results model (jmvcore)
       |  table / columns / cells / notes / state
       v
Serialization boundary (Protocol Buffers)
       |
       v
Client results model
       |  column-level number format determination
       |  sorting / folding / merged cells / annotations
       v
Shared Table Renderer (HTML)
       |
       +--> copy/export adapters (HTML, LaTeX, DOCX, etc.)
```

重要な点: 表の構造定義と値の計算は別工程。固定的な表は定義ファイルに列を宣言でき、選択肢依存の構造は初期化工程で、計算結果依存の構造は実行工程で追加できる。可能な限り早い段階で構造を確定する設計が推奨され、実行時に表構造が突然増えることによる UI の跳ねを避ける。

## 3. 分析固有の定義：結果ツリーと YAML

分析ごとの結果定義ファイル `.r.yaml` は、結果パネルの階層構造を宣言する。要素には Table のほか、Group、Array、Image、Notice、Text、Preformatted、Html、Svg、Output 等がある。

Table の定義で扱う主な概念:

- 内部名、表示タイトル、既定の表示状態
- 行数またはデータバインドされた行
- 列の内部名・表示見出し・データ型
- 列の表示形式指定
- 上位見出し（super title）
- 表示条件
- 下位セルとの同値連続時のまとめ表示
- ソート可否

値の格納は分析処理側が行い、列名に対応する値を行単位で設定する。計算パッケージの返り値をそのまま描画するのではなく、必要な統計量を選択して結果モデルにマッピングする。

### 表構造を決めるタイミング

開発者向け資料では、概ね次の3段階を説明している。

- **宣言時**: 列と行が固定、またはユーザーオプションに直接対応する場合。
- **初期化時**: ユーザーの選択により列・行の数が変わるが、データ分析結果には依存しない場合。例: ANOVA のモデル項。
- **計算実行時**: 計算結果を見て初めて列構造が決まる場合。例: 抽出された因子数に応じた列。

設計上は宣言時または初期化時に確定できるならそちらを優先する。

## 4. 共通の表データモデル

### 4.1 Table

表全体は、列の配列を中心とした構造で管理される。主な情報は次のとおり。

- 列定義の配列（列ごとにセル配列を持つ）
- 行名・行キー
- 表示上の行列入れ替え指定
- 表末尾の一般注記
- 行選択の設定・選択中行
- ソート対象列と昇降順
- 結果要素としてのタイトル・状態・可視性

行列データは列指向で保持されるが、描画時には行列状に組み立てる。表の API は行の追加・更新、セル値の設定、注記・脚注・記号の追加、ソートキー指定等を提供する。

### 4.2 Column

列に属する情報:

- 安定した内部名
- 表示タイトル
- 型（text / number / integer 等）
- 書式指定（複数指定を区切って組み合わせ可能）
- 上位見出し
- 表示・非表示状態
- 下位セルの同値連続を結合するか
- ソート可能か、およびカスタムソートキー
- セル配列

列の型は配置にも影響し、テキストは左寄せ、数値は右寄せ、整数は小数なしとして扱われる。

### 4.3 Cell

セル値は少なくとも整数・実数・文字列・特殊値を区別する。値そのものに加えて、次の表示メタデータを持つ。

- グループ開始・終了等の書式フラグ
- 強調表示フラグ（例: 負値等に対する強調）
- 脚注本文の参照
- 上付き記号（有意性記号等）
- ソート用の補助キー

欠損値と NaN は区別される。画面では欠損値をピリオド表記、NaN を文字列として表示する実装が確認できる。整数セルは列の小数書式の影響を受けず整数のまま表示される。

### 4.4 Notes と Footnotes

- **表注記**: 表の下部に段落として表示される。オプションに基づく初期化時の注記と、データ計算に基づく実行時の注記を区別できる。
- **セル脚注**: セルから脚注本文を参照し、表内で同じ本文を重複番号化しないようにまとめる。セルには上付き番号を付し、本文は表下部に列挙する。
- **記号**: アスタリスク等のセル付加記号は脚注とは別に保持し、セル値の後ろに表示する。
- 注記・脚注は通常の統計値と別の意味情報として保持される。

## 5. 数値フォーマット

### 5.1 2段階の共通書式

jamovi は、列に書式トークンを指定し、列に含まれる値を見て表示パラメータを決めたうえで、各セル値を文字列化する。

概念的には次の2段階:

1. **列単位の測定**: 値の範囲・最小の非ゼロ値・指数表記が必要な値などから、小数桁数・有効数字・指数表記幅を決める。
2. **セル単位の整形**: その列に決めたルールを全セルに適用する。

これにより、同じ列の数値が縦方向に整列し、列内で表示桁が不必要にばらつかない。

### 5.2 全体設定

開発者向けの R API では、一般数値と p 値で別々のスタイル・桁数を設定できる。現行ソースの R 側既定値は、一般数値が有効数字 4 桁、p 値が小数点以下 3 桁。スタイルは有効数字（sf）または小数桁（dp）を選ぶ。

クライアント側には別の既定設定があり、一般数値の有効数字 3 桁、p 値の小数桁 3 桁として初期化される実装が確認できる。これは R 側のテキスト出力用整形と、画面テーブルの整形を同じものと見なしてはいけないことを示す。実際の画面設定は受け渡される書式設定オブジェクトに依存する。

### 5.3 ソースで確認できた書式トークン

公開 API 文書とクライアント実装で確認できる代表例:

- `pvalue`: p 値として専用の桁数・スタイルを使う。小さい p 値は閾値未満の表記にする。
- `zto`: 0〜1 の値を扱う書式。p 値でない場合に先頭ゼロ等の扱いが変わる。
- `pc`: 比率をパーセントに変換して表示する。
- `log10`: 格納値を対数値として解釈し、表示時に元スケールへ戻す。
- `narrow`: セル幅を狭くする表示クラスを付ける。

API 文書の例示で明記される代表は `zto` と `pvalue`。それ以外は今回のソース読解で観察した機能であり、安定した公開契約として採用する場合は対象バージョンで追加検証する。

### 5.4 表示上の規則

確認できた挙動:

- p 値が表示精度の閾値より小さい場合は「閾値未満」の表記にする。
- p 値や 0〜1 値では、先頭の 0 を省略するスタイルがある。
- パーセント書式は値を 100 倍し、パーセント記号を付ける。
- 指定範囲外の極端に大きい／小さい値は指数表記に切り替える。
- 小数点記号はロケール／分析設定に合わせられる。
- 負号は表示上の数学的マイナス記号に置換される。
- 数値セルの桁位置を揃えるため、空白幅を視覚的に補う処理がある。
- 欠損、NaN、無限大、整数、文字列は別扱いとなる。

**重要な責務分担**: 画面テーブルの数値整形はクライアント側の共通フォーマッターが行う。R 側にもテキスト／データフレーム出力用の整形処理があるが、それを画面描画の唯一の実装と考えるのは誤り。

## 6. フロントエンドの描画仕様

### 6.1 セマンティックなテーブル構造

結果表示の Table 要素は HTML の table を使い、caption、thead、tbody、tfoot に分けて描画する。

- caption: 表タイトルと実行状態
- thead: 通常の列見出し、および必要なら上位見出し
- tbody: データ行
- tfoot: 表注記・脚注・参照情報

行見出しとデータセルは意味に応じて th / td を使い分ける。アクセシビリティのため、表タイトルとの関連付け、見出し scope、ソートボタンの aria-label、セル内容の補助ラベル等が付く。

### 6.2 見出し階層

列の上位見出しは連続する同じ見出しを横方向にまとめ、colspan を使う。通常の列見出しの上にもう一段のヘッダー行として描画する。見出しはリッチテキストとして扱える。

### 6.3 行グループ・階層

セルのグループ開始フラグは、行間の余白や区切りとして視覚化される。表の列名に折り畳み用の規約がある場合、複数列を複数行へ展開する「folding」処理が行われる。折り畳み後のグループ先頭行にはグループ境界を付ける。

行頭側の列は内容から行見出し列として判定される場合があり、行見出し領域を th として描画する。グループ化された行見出しは rowspan でまとめる。

### 6.4 同じ値の連続セルを結合

列に結合指定がある場合、縦方向に連続する同じ値を後続行では空欄化し、DOM では rowspan を設定して視覚的に一つのセルにまとめる。値だけでなく、脚注・上付き記号の違いも結合判定に影響する。

### 6.5 ソートと行選択

- ソート可能列には昇順・降順の操作ボタンを付ける。
- ソートキーが明示されていればそれを使い、なければセル値を使う。
- ソート状態は結果モデルに保持され、分析オプション／状態へ反映される。
- 行選択が有効ならクリックで選択行を切り替え、選択状態を分析オプションに戻す。

### 6.6 状態表示

分析が初期化済み・実行中・完了等の状態を表要素に反映し、表タイトル周辺に状態表示を付ける。計算中も結果パネルの構造を維持するための仕組みである。

## 7. 画面表示以外の出力

画面表示の HTML Table Renderer とは別に、コピー・エクスポート用の変換処理が存在する。

ソース上で確認できる代表例:

- HTML 化
- LaTeX 化
- DOCX 化
- 表の画像コピー
- 通常のテキスト／HTML コピー

DOCX 変換では、表タイトル、上位見出し、列見出し、本文、脚注・注記を区別して文書表へ変換する。文書表の基本規則は APA 風の横罫線中心で、縦罫線を避ける構成が実装されている。画面の CSS をそのまま Word に流用するのではなく、出力形式に合わせた別アダプターを持つ。

## 8. rStats-Studio への設計上の示唆

以下は jamovi のコード移植ではなく、本調査から抽象化した独立設計案。

### 8.1 推奨する責務分割

- **Analysis Result Schema**: 分析ごとの表タイトル、行・列、列型、書式トークン、見出し階層、注記を宣言。
- **Result Table Model**: Table / Column / Cell / Note / Footnote を共通データ型で表現。
- **Format Engine**: 列単位の精度決定とセル単位の文字列化を分離。一般数値・p 値・割合・指数値・欠損・無限大・ロケールを扱う。
- **Table Renderer**: 共通の HTML/UI 描画。ヘッダー階層、グループ、結合、脚注、ソート、アクセシビリティを担当。
- **Export Adapters**: HTML、Markdown、LaTeX、DOCX 等を別々の出力先として実装。

### 8.2 先に仕様化すべき最小データ型

- Table: title, columns, notes, state, sort state, row selection
- Column: key, label, type, format, group label, visible, sortable, merge-repeated
- Cell: typed value, missing-kind, format flags, symbols, footnote references, sort key
- Footnote: stable id, text, display order
- Row/group metadata: group start/end, indentation, row-header role

内部データは数値のまま保持し、表示用文字列を統計計算結果へ書き戻さない。これにより、精度変更・ロケール変更・エクスポートを一貫して行える。

### 8.3 推奨実装順

1. 結果モデルとスキーマを定義する。
2. 列単位の数値精度決定とセル書式関数を実装し、R の期待表示と独立に照合するテストを作る。
3. HTML テーブル描画（タイトル・階層ヘッダー・型別配置・注記・脚注）を実装する。
4. 行グループ・インデント・繰返し値の結合を追加する。
5. ソート・行選択・アクセシビリティを追加する。
6. HTML / LaTeX / DOCX 等の出力アダプターを追加する。
7. 分析ごとの結果定義を増やす。

### 8.4 jamovi との互換性を目標にする場合の注意

表示が似ているだけでは互換とはいえない。少なくとも次のテストベクトルが必要:

- p 値: 0、閾値未満、閾値ちょうど、通常値、1
- 比率: 0、0.01、0.5、0.999、1
- 一般数値: 正負、ゼロ、整数、非常に小さい／大きい値
- 欠損・NaN・±Inf
- 小数点記号の切替
- セル記号と脚注の同時表示
- 同じ値が連続する行の結合
- 上位見出しの colspan
- グループ境界・インデント
- ソート後の脚注・行選択の対応
- 折り畳み前後の行順序

jamovi と同じ数値表記を再現する必要がある場合は、実装コードではなく公開仕様・観測可能な出力例をテスト基準にする。

## 9. 未確定・追加検証が必要な点

1. 今回の主対象は現行 jamovi のデスクトップ／クライアント結果表示。歴史的な前身アプリの個別実装や旧版の描画方式は追跡していない。
2. 書式トークンの全一覧・互換性・廃止予定は、公開 API 文書と現行ソースの観察だけでは完全に確定していない。特に `pc`、`log10`、`narrow` は対象バージョン別の動作テストが望ましい。
3. 実際の見た目の詳細は CSS、テーマ、画面幅、OS フォント等にも依存する。今回の文書は視覚デザイン全体のピクセル仕様ではない。
4. 結果通信の Protocol Buffers は実装上の境界を理解するために確認した。rStats-Studio が同じ通信方式を採用する必要はない。
5. R 側のテキスト出力用フォーマッターと、画面テーブル用フォーマッターは別系統。両者の既定桁数が異なるため、画面表示と R コンソール表示の一致を前提にしない。

## 10. 参照資料

### jamovi 公式ドキュメント

- [Results Definition](https://dev.jamovi.org/api/results-definition) — 結果ツリーと YAML 定義
- [Results Elements](https://dev.jamovi.org/api/results-elements/) — 結果要素の共通概念
- [Table API](https://dev.jamovi.org/api/table) — Table / Column / Cell 関連 API、注記・脚注・書式
- [Creating Rich Results](https://dev.jamovi.org/tutorial/tuts0106-creating-rich-results) — t 検定表の宣言と値の格納
- [Dynamic Tables](https://dev.jamovi.org/tutorial/tuts0201-dynamic-tables) — データバインド行
- [Advanced Table Techniques](https://dev.jamovi.org/tutorial/tuts0201a-advanced-table-techniques/) — 宣言・初期化・実行時の構造構築、folding
- [Distributing Modules / Licensing](https://dev.jamovi.org/tutorial/tuts0111-distributing-modules) — モジュールのライセンス注意事項

### 調査したソースファイル（閲覧のみ・転載なし）

対象リポジトリ: [jamovi/jamovi](https://github.com/jamovi/jamovi)

- [client/resultsview/table.ts](https://github.com/jamovi/jamovi/blob/main/client/resultsview/table.ts) — Table のブラウザ描画、セル・見出し・結合・ソート
- [client/common/formatting.ts](https://github.com/jamovi/jamovi/blob/main/client/common/formatting.ts) — 列単位の数値精度決定とセル数値整形
- [client/resultsview/main.css](https://github.com/jamovi/jamovi/blob/main/client/resultsview/main.css) — 結果画面の共通スタイル
- [client/main/formatio/htmlify.ts](https://github.com/jamovi/jamovi/blob/main/client/main/formatio/htmlify.ts) — HTML 出力変換
- [client/main/formatio/latexify.ts](https://github.com/jamovi/jamovi/blob/main/client/main/formatio/latexify.ts) — LaTeX 出力変換
- [client/main/formatio/docxify.ts](https://github.com/jamovi/jamovi/blob/main/client/main/formatio/docxify.ts) — DOCX 出力変換
- [server/jamovi/server/jamovi.proto](https://github.com/jamovi/jamovi/blob/main/server/jamovi/server/jamovi.proto) — 結果テーブルの通信データ構造
- [jmvcore/R/table.R](https://github.com/jamovi/jamovi/blob/main/jmvcore/R/table.R) — R 側 Table モデルと通信形式への変換
- [jmvcore/R/column.R](https://github.com/jamovi/jamovi/blob/main/jmvcore/R/column.R) — R 側 Column / Cell 情報
- [jmvcore/R/format.R](https://github.com/jamovi/jamovi/blob/main/jmvcore/R/format.R) — R 側の数値・テキスト出力整形

### ライセンス資料

- [jamovi/LICENSE.md](https://github.com/jamovi/jamovi/blob/main/LICENSE.md) — client は AGPL-3.0、その他一部は GPL-2.0 以降、jmv は GPL-2.0 以降と説明
- [jmvcore on CRAN](https://cran.r-project.org/web/packages/jmvcore/index.html) — GPL (>= 2)
- [jmv on CRAN](https://cran.r-project.org/web/packages/jmv/index.html) — GPL (>= 2)
- [rStats-Studio LICENSE](https://github.com/numero-uno-jpn/rStats-Studio/blob/main/LICENSE) — MIT

### 調査時のソース版

GitHub の取得結果でファイル内容を確認した時点の blob SHA:

| ファイル | Blob SHA |
|---|---|
| `client/resultsview/table.ts` | `3016cb06471405dbb17a82c484ae41a2c666b30e` |
| `client/common/formatting.ts` | `79a9a32dae6d7e4a41c08ee8897df55863afcee8` |
| `client/resultsview/main.css` | `1802f58250f2147738d8078f427234d4a34a8870` |
| `server/jamovi/server/jamovi.proto` | `2e7a5c92ae2738598a9182896f7003c91c98c6cc` |
| `jmvcore/R/format.R` | `31c02967886f7e2b61eb4e83c98b6d37d74923bc` |
| `jmvcore/R/column.R` | `573017df1df12add7b98172cac35db8d02768746` |
| `jmvcore/R/table.R` | `c13f3d490ef2ed4740547308c8f3094e4bdf5726` |

Blob SHA は内容の同定用であり、ライセンス許諾を意味しない。


---

## 11. rStats-Studio 既存機構との比較・設計準備

jamovi の仕様調査を Studio の現行プロトタイプと照合した結果、および共通結果表示機構の導入案を以下に記録した。

- [COMPARISON.md](./COMPARISON.md) — 現行 Studio の表示処理の棚卸し、jamovi との比較、共通化の判断。
- [DESIGN_PROPOSAL.md](./DESIGN_PROPOSAL.md) — 独自 Result Model、数値 Format Engine、HTML Renderer、移行順、テスト条件、実装前の確認事項。
- [WORK_LOG.md](./WORK_LOG.md) — 調査範囲、確認した事実、設計判断、未実施事項。

結論: Result Model / Format Engine / HTML Renderer を共通化する価値がある。分析固有の統計値抽出は各分析アダプターに残し、表示とコピー/エクスポートを分離する。初期版では機能を絞り、jamovi のコードは転載せず Studio 独自の契約と実装を作る。

このブランチの作業は設計文書の追加に限定しており、アプリケーションコードは変更していない。


---

## 12. rStats.js 本体の `format()` 機能調査

Studioの設計を進める前に、rStats.js本体が提供する結果表示APIを調査した。jamovi調査で提案したStudio独自Format Engineは、既存APIとの責務重複を避けるため再検討が必要である。

- [RSTATS_FORMAT_RESEARCH.md](./RSTATS_FORMAT_RESEARCH.md) — `format()`、`toBlocks()`、`resolveText()`、数値表記、ロケール、結果形状の認識、Studioへの統合案。
- [DESIGN_PROPOSAL.md](./DESIGN_PROPOSAL.md) — 設計提案にもrStats.jsとの役割分担を追記予定。

現時点の推奨: rStats.jsの `toBlocks()` と `resolveText()` を優先的に利用し、StudioはHTML/UI Rendererを担当する。Blockは表示用IRで、セルの生の数値・型情報を必ずしも保持しないため、必要な箇所ではStudio側の型付きResult Modelを補完する。独自Format Engineを最初から全面実装しない。


### HTML PoC

- [format-blocks-poc.html](./format-blocks-poc.html) — rStats.js 1.43.0 の実際の分析結果を `toBlocks()` で受け取り、Studio側のHTML Rendererで表示する独立検証ページ。t検定・回帰・ANOVA・汎用オブジェクト、英語/日本語、Block JSON、`format()` テキストを比較できる。
- [DESIGN_PROPOSAL.md §13.1](./DESIGN_PROPOSAL.md) — PoCの目的と検証範囲。


### 今後の準備ロードマップ

- [PREPARATION_ROADMAP.md](./PREPARATION_ROADMAP.md) — rStats.js本体を変更せずに洗練された結果表示を実現するための準備事項、優先順位、検証計画、変更が必要になる条件。


---

## 13. 分析定義・実行パイプラインの clean-room 調査

jamoviの「分析ごとの入力定義・結果定義・計算処理・共通結果Renderer」の関係を、公開開発者ドキュメントに基づいて独立実装向けに整理した。

- [ANALYSIS-PIPELINE.md](./ANALYSIS-PIPELINE.md) — Analysis Definition、Results Definition、分析アダプター、計算結果のマッピング、初期化/実行ライフサイクル、結果ツリー、動的表、MITアプリ向け独立設計案を詳述。

**ライセンス境界:** この新規資料は公開ドキュメントに記載された概念・入出力・責務分割の要約に限定し、jamovi / jmv / jmvcore のソースコードやコード断片を転載していない。MITアプリの設計参考資料として使う場合は、この文書の「仕様として確認できたこと／本資料で推奨したことの区別」と「ライセンス境界」を確認すること。既存の調査資料には過去の内部実装観察メモも含まれるため、コード移植の根拠として扱わない。


---

## 14. Clean-room閲覧ポリシー（必読）

MITライセンスのStudioを開発する担当者は、jamovi関連資料を読む前に必ず次を確認すること。

- [CLEAN-ROOM-READING-POLICY.md](./CLEAN-ROOM-READING-POLICY.md) — 読んでよい資料、条件付きで読める公式ドキュメント、閲覧禁止のソース・コード例・履歴資料を明示。
- [ANALYSIS-PIPELINE.md](./ANALYSIS-PIPELINE.md) — 公開仕様の独自要約。参考リンクはページ全体の閲覧許可ではなく、コード部分を除いた説明文・仕様表だけが対象。

**重要:** 以前の調査資料には、jamoviの内部ソース観察やファイル名・Blob SHAを含む履歴資料がある。MIT実装担当者は README 全体を漫然と読み進めず、上記ポリシーで閲覧可とされた箇所・資料だけを読むこと。特に COMPARISON.md、WORK_LOG.md 等は実装担当者向け資料ではない。
