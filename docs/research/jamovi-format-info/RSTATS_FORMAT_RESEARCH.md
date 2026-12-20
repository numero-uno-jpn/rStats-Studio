# rStats.js の format() 機能調査と Studio への適用方針

調査日: 2026-12-21  
調査対象: `numero-uno-jpn/rStats.js` の `main` ブランチ（調査時点の公開ソース）  
Studio側の保存先: `jamovi-format-info` ブランチのみ

## 1. 結論

ご指摘の `format()` は rStats.js 本体の正式な結果表示機能であり、今回のStudio設計に直接関係する重要な既存資産である。前回の比較資料ではこれを調査できておらず、「Studio側に独自Format Engineを新設する」という提案は、そのまま採用すべきではない。

ただし、rStats.js の `format()` は主に **分析結果オブジェクトを人が読めるテキストまたはMarkdownへ変換する出力機能** である。jamoviのような列単位の数値書式・セル装飾・HTMLテーブル描画をすべて担うUIフォーマッターとは役割が異なる。

特に重要なのは、`toBlocks()` がHTML等の独自Rendererを作るための言語中立ブロックを返す公開APIであること。ただしブロック内の数値は多くの場合すでに文字列化されている。したがって、Studioではこれを分析結果の共通表示に利用できるか検討する一方、セルの生の数値・型情報を保持する別モデルを不要と決めつけないこと。

**改訂方針:** rStats.js の `format()` / `toBlocks()` / `resolveText()` を優先的に活用し、Studio独自のResult Model / Rendererとの責務境界を設計する。既存機能と重複する一般的な結果解釈・ラベル解決・テキスト整形を、Studio側に二重実装しない。

## 2. 公開APIと配置

調査した主なファイル:

| ファイル | 役割 |
|---|---|
| `src/entries/format.ts` | 公開エントリー。format / print / resolveText / toBlocksと型をexport |
| `src/format/index.ts` | 公開関数、オプション検証、テキスト/Markdown出力 |
| `src/format/ir.ts` | Block / Text の中間表現 |
| `src/format/walk.ts` | 結果オブジェクトからブロック列への変換 |
| `src/format/families.ts` | 既知の分析結果ファミリー向けレイアウト |
| `src/format/generic.ts` | その他のオブジェクトの汎用走査・表認識 |
| `src/format/shape.ts` | 値の形状認識、数値・p値等の共通コンテキスト |
| `src/format/number.ts` | 数値表記 |
| `src/format/render.ts` | テキスト/Markdown Renderer、翻訳解決、文字幅 |
| `src/format/locale.ts`、`ja.ts` 等 | 英語・日本語・追加言語の辞書 |
| `test/format.test.ts` 等 | 数値、出力、ファミリー、ロケール、境界値テスト |
| `demo/app.js` | format area bundleの読み込み |
| `demo/resultView.js` | デモの任意結果Summary/JSONビュー（独自DOM表示） |

公開エントリーは `src/entries/format.ts` から `src/format/index.ts` をexportする。デモではformat areaが独立bundleとして読み込まれ、format機能の利用可能なリリースは1.39.0以降、locale bundleは1.40.0以降として扱われている。

## 3. APIの役割

### `format(x, options?)`

任意の結果値を読みやすい文字列へ変換する。既定はplain text、`as: "markdown"` でMarkdownを返す。

主なオプション:
- `locale`: 英語が既定。日本語は `localeJa()`。独自ロケールも指定可能。
- `as`: `"text"` または `"markdown"`。
- `digits`: 有効数字1〜22、既定4。
- `full`: 長いベクトル・深いオブジェクト等も表示。既定false。
- `explain`: ロケールに説明文があれば追加。既定false。
- `backtransf`: 対数スケールの効果量を元スケールへ戻すか。既定true。

これはRの `format()` と同じ関数契約を再現するものではなく、rStats.jsの分析結果を読みやすく表示する独自APIである。Rの `print` に近い目的を持つが、出力レイアウトの完全一致を約束しない。

### `print(x, options?)`

`format()` のテキストをconsoleへ出力する。加えて、通常の表示から省略したプロパティや全行表示の方法など、開発者向けヒントを英語で後置する。UIに直接使うより、コンソール・デバッグ用途。

### `toBlocks(x, options?)`

結果を言語に依存しないブロック配列にする。主なBlock:
- `title`: 見出し
- `line`: 1行テキスト
- `fields`: ラベルと値の整列行
- `table`: 列見出し、任意の行名、セル行列
- `list`: 警告・メッセージ等のリスト
- `note`: 注記。developerフラグ付きは開発者向けヒント

`Text` は確定文字列のほか、`label`、`term`、`msg + params`、`join`、`explain` の辞書参照を持つ。ブロック構造はロケールに依存しないため、同じ結果から英語/日本語のRendererを作れる。

注意: `toBlocks()` は完全な生データモデルではない。数値は `shape.ts` 等で書式文字列に変換され、表のセルもText（多くはstring）である。列の数値型、元の数値、表示書式トークンを後からすべて復元できるとは限らない。

### `resolveText(text, locale?)`

ブロック内のTextを指定ロケールの文字列に解決する。独自HTML Rendererは、ブロック構造を保ったままタイトル・列見出し・ラベル・メッセージ等を翻訳できる。辞書にない項目は英語、または結果に含まれる元の名称を使う。

## 4. 結果構造の認識方法

結果オブジェクトに専用タグを追加して分類する設計ではない。オブジェクトの形状を見て、該当する場合は既知ファミリーのレイアウトを適用し、それ以外は汎用走査へフォールバックする。

確認できた設計:
- 検定結果（htest相当）や各種モデル等は `families.ts` のファミリー固有レイアウトで扱う。
- 分散分析表、列データ、行オブジェクト、名前付き行列等は表として認識する。
- それ以外のオブジェクトはフィールド単位で走査する。
- 名前配列を同じ長さのベクトルに対応させる。
- 同じ長さの並行ベクトルを一つの表にまとめる。
- `base.suffix` のような名前を持つスカラー群を表にまとめる規則がある。
- 警告、メッセージ、注記をリストとして扱う。
- 循環参照・予期しない値で全体が失敗しないよう、ファミリー固有処理が失敗したら汎用表示へ戻る。
- 長いテーブルは既定で先頭50行に制限し、残り行数と `full: true` のヒントを付ける。汎用オブジェクト内のテーブルやベクトルには別の短縮ルールもある。
- 長いベクトルや深い内部オブジェクトは既定では名前だけ示し、`full` で展開する。

この「結果の形状から認識し、既知レイアウトと汎用表示を組み合わせる」設計は、Studioが分析ごとの独自HTMLを増やさずに済ませるうえで参考になる。

## 5. 数値表記

`src/format/number.ts` の共通数値表記は次の性質を持つ。
- 既定4有効数字。
- 1e-4以上1e6未満の範囲では通常の小数表記を優先。
- その範囲外では指数表記。指数部は符号と少なくとも2桁。
- 1e15未満の整数は小数桁を付けずそのまま表示。
- 末尾の不要なゼロを除く。
- NaNは `NaN`、正の無限大は `Inf`、負の無限大は `-Inf`。
- p値は通常数値とは別の経路を持ち、1e-4未満は閾値表記 `< 0.0001` にする（ロケールのラベルと組み合わせる）。

これはStudio設計案の「general有効数字3桁」「p値3桁」「列単位精度決定」と異なる。Studio側で新しい桁数方針を先に決める前に、rStats.jsの既定表示を標準候補として評価すべきである。

また、rStats.jsの `format()` は数値を意味に応じて整形するが、jamoviのように列の全値を見て列単位の表示精度を決定し、セルを桁揃えする機能と同一とは限らない。Studioの表Rendererで列単位精度が必要なら、rStats.jsの数値フォーマッターを再利用できるか、別の列書式レイヤーが必要かを明確に分けて検討する。

## 6. ロケール

ロケールは `tag`、`labels`、`messages`、`terms`、任意の `explain` を持つ。
- `labels`: `pValue` 等のプロパティ名を表示名へ変換。
- `messages`: プレースホルダー付きの文を翻訳。
- `terms`: 結果オブジェクトに含まれる検定名・推定量名等を翻訳。
- `explain`: 統計量・結果プロパティの説明文。
- ロケールにない語は英語へフォールバックする。
- データ由来の変数名や群名は勝手に翻訳・分割せず保持する。
- 群名を含む定型句はパターン翻訳できる。
- 東アジアの全角文字等を考慮し、コンソール整列用の表示幅を別途計算する。

確認したロケールbundleには日本語のほか、ドイツ語、スペイン語、フランス語、韓国語、ポルトガル語、簡体字中国語がある。テストでは各辞書のキー整合、空訳の有無、プレースホルダー維持、スナップショットを検証している。

## 7. Studioへの適用可能性

| rStats.js機能 | Studioでの利用候補 | 注意点 |
|---|---|---|
| `format()` | 詳細テキスト、Markdownコピー、デバッグ表示 | HTMLの表UIそのものではない |
| `toBlocks()` | 結果表示アダプターの入力 | セル値が文字列化済みの場合がある |
| `resolveText()` | StudioのブロックRendererでラベル/語句解決 | UI全体のi18nと辞書責務を整理 |
| `FormatLocale` | 統計結果の用語辞書 | Studioの一般UI翻訳とは別レイヤー |
| family layouts | 分析固有の結果構造の共通化 | Studio側で分析固有データを独自解釈しない |
| generic walker | 未対応結果・追加フィールドのフォールバック | セキュリティ/情報量/表示制限を検討 |
| number formatting | 統計値表示の共通規則 | 列単位の桁揃えは別途検証 |
| developer notes | 折り畳み可能な「その他/詳細」表示 | 利用者向け文言と開発者ヒントを分ける |

### 推奨する統合パターン

**案A: toBlocksを共通の結果プレゼンテーション契約として使う**
- 各分析はrStats.jsの結果オブジェクトを返す。
- Studioアダプターが `toBlocks(result, options)` を呼ぶ。
- StudioはBlockごとにHTMLコンポーネントを描画する。
- Textは `resolveText()` でロケール解決する。
- 詳細テキスト/Markdownは `format()` で生成する。

利点: 結果ファミリーの認識、汎用フォールバック、ラベル、統計用語、既定数値表記の重複実装を避けられる。

制約: Blockは軽量な表示用IRであり、列の元数値・型・書式指定をすべて保持しない。セル単位の再フォーマット、ソート、数値型の比較、列単位精度の再計算をRenderer側で行うには情報不足となる場合がある。

**案B: Result ModelをStudioで維持し、rStats.jsのBlocksを一つの入力経路にする**
- StudioのResult Modelは型付き値とUI固有メタデータを保持する。
- rStats.jsの `toBlocks()` を利用し、標準的な結果のテキスト/表ブロックを作る。
- 必要な分析ではraw resultからStudioの型付きTableへ変換する。
- その場合もラベル・用語・説明の解決は `resolveText()` に寄せる。

利点: 高度なUIに必要な型情報を失わない。
制約: BlockとResult Modelの間のアダプター、二重表現の管理が必要。

**現時点の推奨は案Bを基本とし、最初に小さな実証を行うこと。** まずt検定、回帰係数表、ANOVA表、単純な任意オブジェクトを `toBlocks()` で描画し、Studioが必要とする列操作・値型・アクセシビリティを満たすか検証する。十分ならResult Modelを小さくし、不足する箇所だけ補う。最初から全面的な独自Format Engineを作らない。

## 8. 前回設計提案の修正

前回の `DESIGN_PROPOSAL.md` はrStats.jsのformat機能を考慮せず、StudioにFormat Engineを新設する前提で書かれている。次のように読み替える。

1. Result Model: 維持。ただしrStats.jsのBlockを入力できるアダプターを追加検討。
2. Format Engine: 一般的な結果解釈・数値表記・用語翻訳を再実装しない。rStats.js APIで足りない列単位精度、セル型、Studio固有表示だけを補う。
3. Renderer: Studioが担当。Block / Table / Metric / NoteをUIへ描画。
4. Export: `format(..., { as: "markdown" })` をMarkdown出力の既定候補とし、TSVやHTML等で不足があれば追加アダプターを設計。
5. i18n: StudioのUI文字列と統計結果の用語辞書を分離し、統計結果用語は `FormatLocale` / `resolveText()` の再利用を優先。
6. フォールバック: 未対応の結果形状をgeneric walkerで表示できることを活かし、分析追加時のUI実装量を減らす。

## 9. 追加調査・実装前に検証する事項

- Studioで使うrStats.jsの実際のバージョンと、`format` area bundle / locale bundleの読み込み方式。
- rStats.js本体のexport surfaceとStudio側のimport経路。
- `toBlocks()` の各Blockで、統計値・p値・信頼区間・セル値がどの段階で文字列化されるか。
- Table Blockの列・行・セルの形が、Studioの必要なソート/レスポンシブ表示/コピー要件を満たすか。
- Metric cardsをBlockからどのように表現するか（現行Blockには専用metric型がない）。
- localeの選択をStudio全体の言語設定と同期する方法。
- `full` による表示量、generic walkerの情報漏えい/過剰表示、developer noteのUI表示制御。
- rStats.jsの数値書式とjamoviの列単位フォーマットの違いを実データで比較。
- `format()` の出力を安全にHTMLへ埋め込む方法。HTMLとして直接解釈せず、Text node等で扱う。
- `toBlocks()` が返すデータの安定性・バージョニング・公開API契約。

## 10. 調査ソースと確認した版

対象: [numero-uno-jpn/rStats.js](https://github.com/numero-uno-jpn/rStats.js) の `main`。以下のファイルを直接確認した。

- [src/entries/format.ts](https://github.com/numero-uno-jpn/rStats.js/blob/main/src/entries/format.ts)
- [src/format/index.ts](https://github.com/numero-uno-jpn/rStats.js/blob/main/src/format/index.ts)
- [src/format/ir.ts](https://github.com/numero-uno-jpn/rStats.js/blob/main/src/format/ir.ts)
- [src/format/walk.ts](https://github.com/numero-uno-jpn/rStats.js/blob/main/src/format/walk.ts)
- [src/format/families.ts](https://github.com/numero-uno-jpn/rStats.js/blob/main/src/format/families.ts)
- [src/format/generic.ts](https://github.com/numero-uno-jpn/rStats.js/blob/main/src/format/generic.ts)
- [src/format/shape.ts](https://github.com/numero-uno-jpn/rStats.js/blob/main/src/format/shape.ts)
- [src/format/number.ts](https://github.com/numero-uno-jpn/rStats.js/blob/main/src/format/number.ts)
- [src/format/render.ts](https://github.com/numero-uno-jpn/rStats.js/blob/main/src/format/render.ts)
- [src/format/locale.ts](https://github.com/numero-uno-jpn/rStats.js/blob/main/src/format/locale.ts)
- [src/format/ja.ts](https://github.com/numero-uno-jpn/rStats.js/blob/main/src/format/ja.ts)
- [test/format.test.ts](https://github.com/numero-uno-jpn/rStats.js/blob/main/test/format.test.ts)
- [test/formatLocales.test.ts](https://github.com/numero-uno-jpn/rStats.js/blob/main/test/formatLocales.test.ts)
- [demo/app.js](https://github.com/numero-uno-jpn/rStats.js/blob/main/demo/app.js)
- [demo/resultView.js](https://github.com/numero-uno-jpn/rStats.js/blob/main/demo/resultView.js)

`demo/rformat.js` はRコードの空白・改行を整える別機能であり、今回の統計結果 `format()` とは別物。名前が似ているため混同しない。

この調査は公開ソースの機能・APIを理解するためのもので、rStats.jsコードをStudioへ複製する許可や必要性を意味しない。Studioでは公開APIを依存先として利用し、必要な追加機能のみ独立実装する。

## 11. 調査上の留保

- 今回はrStats.jsの `main` ブランチの公開コードを調査した。Studioが実際に読み込むnpm/CDNリリースと完全に同じ版かは別途確認が必要。
- `demo/resultView.js` はデモ用の任意結果オブジェクト表示であり、`format()` のBlock Rendererではない。デモのSummary UIとformat APIは別の表示経路。
- `format()` はプレーンテキスト/Markdownを返し、`toBlocks()` は独自Renderer向けIRを返す。いずれもそのままjamovi互換の列書式・表UIを提供するとは限らない。
- テストはソース上で確認したが、今回こちらからrStats.jsのテストを実行したわけではない。
