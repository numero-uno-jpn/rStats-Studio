# rStats Studio — 包括的ショーケース完成計画

更新日: 2026-12-14  
対象リポジトリ: https://github.com/numero-uno-jpn/rStats-Studio  
作業ブランチ: work/vue3-dashboard-foundation のみ  
PR: #1（Draft・未マージ。明示的な許可なくマージしない）  
計画策定時HEAD: e348c7b635a3e128479e4f1911ab1f50f47d66d0  
基準エンジン: @numero-uno-jpn/rstats@1.44.0  
公開プレビュー: https://numero-uno-jpn.github.io/rStats-Studio/

> **この文書を今後の開発の正本とする。** 以前の開発計画・UI仕様・API監査文書は本計画を補足する仕様・証跡として維持する。ここに記載した完成条件を満たすまで「完成」「ほぼ完成」と判定しない。計画策定時のHEADは基準点であり、別セッションの新しいコミットがあれば必ず差分を確認し、上書きしない。

---

## 1. 目標と完成の定義

rStats Studioを、**rStats.jsの公開機能を発見し、理解し、GUIまたはFormulaで利用し、結果を適切な表・図で確認し、再現可能な形で保存できる、実用的かつ網羅的なショーケース**にする。

単に関数を呼べるデモでも、よく使う数個の分析だけを備えた統計アプリでもない。rStats.jsの機能の広さと深さをユーザーに伝え、各機能を実際に試せることが目的である。

### 1.1 完成に必要な二層構造

**A. 公開APIの網羅性（欠落を作らない層）**

- 対象バージョンの全公開ランタイムAPIを、機械的に列挙・照合できる。
- 全APIを検索・発見でき、API Workbenchから到達・実行できる。専用GUIがない関数も例外にしない。
- 引数・オプション・戻り値の型情報、利用方法、制約、エラーを可能な限り説明する。
- GUIで表現できない高度な型や未知の型は、Formulaまたは型安全性を損なわないJSONフォールバックで指定できる。
- APIの追加・削除・シグネチャ変更を検出し、カタログの陳腐化を防ぐ。

**B. 分析体験の完成度（専門家が日常利用できる層）**

- 研究・医療・データ分析で価値の高い分析は、関数名を知らなくても使える専用ワークフローを提供する。
- データ選択、オプション、前提条件、欠損処理、結果、警告、診断、図表を一貫させる。
- rStats.jsのplot-data APIを徹底的に活用し、分析に適した可視化を揃える。
- 全オプションをGUIまたはFormulaから指定でき、GUIとFormulaの間で値を失わない。
- Notebookで分析・図表・文章・データ版・エンジン版を追跡し、再実行・比較できる。

**重要：全関数に専用画面を作ることは要求しない。** すべての公開APIに汎用経路と説明を保証したうえで、ユーザー価値の高い機能を専用GUIにする。逆に、API Workbenchに関数が表示されるだけで専用ワークフロー完成とは判定しない。

### 1.2 完成判定の禁止事項

以下を完成の根拠にしてはならない。

- CIが成功したことだけ。
- APIカタログに関数名が載ったことだけ。
- 関数を一度呼び出せたことだけ。
- 画面やメニューの数が増えたことだけ。
- 型付き入力欄が存在することだけ。
- 図が表示されたことだけ。
- rStats.jsの戻り値をそのまま画面に出せたことだけ。

機能ごとに、到達性・入力契約・数値検証・結果理解・図表・多言語・再現性を評価する。

---

## 2. 絶対に守る設計原則

1. **統計計算はrStats.jsに委譲する。** 統計量、推定、検定、分布、行列演算、最適化、予測、欠損処理、plot用統計データなどをStudioで再実装しない。Studio側は入力検証・データ変換・結果表示・描画に徹する。例外は表示上の単純な座標整形など、統計的意味を持たない処理に限る。
2. **rStats.jsはread-only。** Studio側の都合で上流ライブラリを書き換えない。必要な機能は公開APIを調査し、薄いadapterから呼び出す。
3. **バージョンを固定して検証する。** 現在は1.44.0を基準とし、無断で更新しない。更新時は公開API・型・挙動・結果・plot dataの差分監査を別作業として実施する。
4. **ネイティブ結果を尊重する。** rStats.jsのformat()とlocale出力を主要な結果表示に使う。書式化文字列を解析して数値を復元しない。元の結果オブジェクトを保持する。
5. **図表の統計データはエンジン由来にする。** @numero-uno-jpn/rstats/plot のplot-data APIを優先し、Observable Plotは描画レイヤーとする。plot-dataが存在しない場合も、Studioで統計計算を新設せず、元結果オブジェクトを忠実に描く。
6. **GUIとFormulaは同格の入口。** GUIは標準利用者向け、Formula/APIは高度な利用者向け。GUIで表現できない値を隠したり捨てたりしない。
7. **8言語を維持する。** en / ja / zh / ko / es / de / fr / pt-BR。翻訳キー、説明、validation、図表ラベル、エラー、アクセシブルネームを対象とする。
8. **ブラウザ内処理を維持する。** MIT、静的配布、GitHub Pages、ローカル処理を維持。サーバー送信・テレメトリ・有料Pro依存を導入しない。
9. **小さく安全に変更する。** 大規模なApp.vue書き換えを避け、機能単位でservice/componentに分離する。既存のNotebook、データ、履歴、他セッションの変更を壊さない。
10. **未対応を正直に示す。** 未実装・部分対応・未検証を完成済みに見せない。

---

## 3. 全API網羅性台帳 — 最初に完成させる基盤

### 3.1 公開APIの正本を機械的に確定する

現在のアプリにはrStats.js 1.44.0の17 entry pointを対象とするAPIカタログと宣言由来メタデータがある。ただし、宣言上のexport数、実行時export数、ユニーク関数数を混同してはならない。

最初に以下を自動化する。

- packageの公開entry point一覧を取得。
- TypeScript宣言上のexportと、実際のruntime exportを別々に列挙。
- 型のみのexport、定数、クラス、関数、名前空間などを区別。
- re-exportによる重複を保持した一覧と、ユニークな公開名の一覧を両方作る。
- 宣言にあるがruntimeにないもの、runtimeにあるがカタログにないものを差分として失敗扱いにする。
- 各APIのentry point、正式名称、引数、オプション、戻り値、関連型、関連plot API、locale対応、利用例を管理する。
- 対象バージョンを明記し、更新時に自動比較できるようにする。

現時点で報告されている「17 entry point」「923ユニーク名」「927 export occurrence」「2,541 option key」は暫定的な監査値として扱う。再現可能な生成スクリプトで再計数し、定義と数え方を確定するまでは完成指標に固定しない。

### 3.2 APIごとに記録する項目

新規作成または既存監査文書を整理し、全APIについて以下を持つカバレッジ台帳を作る。

| 項目 | 内容 |
|---|---|
| API identity | entry point、export名、種類、バージョン |
| Runtime | 実行時exportの存在・呼び出し可能性 |
| Signature | 引数順序、必須/任意、rest、overload、default |
| Options | 全option key、型、許容値、default、説明 |
| Input | vector / matrix / DataFrame / formula / model / callback等 |
| Access | API Workbenchから実行可能か |
| Guided UI | 専用GUIまたは意味のある型付き入力があるか |
| Formula | Formulaで表現・再実行可能か |
| Example | 最小例、実データ例、説明 |
| Result | 戻り値の構造を理解・表示できるか |
| Plot | 関連plot-data APIと描画先 |
| Validation | smoke / fixture / numerical / edge-case / browser |
| Locale | 8言語の説明・表示 |
| Status | 未着手 / 調査中 / 汎用対応 / 専用UI / 検証済み |

ステータスは曖昧な一語にせず、上記各項目を独立して記録する。たとえば「API Workbenchで呼べるが数値検証なし」は、利用可能でも検証済みではない。

### 3.3 API Workbenchの完成条件

- すべてのruntime APIを検索・カテゴリ・entry pointで発見できる。
- 各関数の説明、引数、オプション、戻り値、例が表示される。説明が上流にない場合は未記載と明示する。
- 型付きGUI、Formula、JSON fallbackの間で値を損失しない。
- optional未指定、null、false、0、空文字、空配列を区別する。
- overload、rest、nested object、array、matrix、DataFrame、formula、model object、callback等を壊さない。
- エラーを握りつぶさず、関数・引数・原因を可能な範囲で示す。
- allowlist parserを維持し、eval / new Function / 任意グローバルアクセスを導入しない。
- 全APIについて最低1つの実行可能な最小例を用意する。統計的意味のある例が作れない場合は、その理由を台帳に記載する。
- APIカタログとruntime exportの整合性テストをCIで実行する。

---

## 4. 専門ワークフローの実装ロードマップ

以下は専用GUI・結果ビューを整える対象領域である。既存実装を再確認してから不足部分だけを追加し、既にある機能を作り直さない。

### 4.1 記述統計・データ探索

- 要約統計、分位点、歪度、尖度、外れ値候補、欠損状況。
- 度数表、クロス集計、周辺度数、割合、層別集計。
- データ変換、reshape、group/split/aggregate、merge等のデータ操作。
- ヒストグラム、密度、ECDF、箱ひげ図、QQ plot、散布図。
- 選択範囲や変数単位の探索をNotebookに保存可能にする。

### 4.2 分布・確率・乱数

- 対応する全分布について密度/確率、累積確率、分位点、乱数生成を探索できるUI。
- 分布名、パラメータ、入力値、tail/log probability等を適切に切り替える。
- 理論曲線、分位点、乱数サンプルの可視化。
- RNG seed、RNG kind、再現性を明示・保存する。
- すべての分布関数を専用フォーム化する必要はないが、分布族を選ぶ共通UIとAPI Workbenchから全関数へ到達できるようにする。

### 4.3 仮説検定・推定・多重比較・効果量・検出力

- 1標本、独立2群、対応あり、比率、カテゴリ、順位、分散、正規性、適合度、相関など。
- 信頼区間、等価性検定、非劣性、効果量、事後比較、多重性調整。
- 検出力、サンプルサイズ設計、事前計画。
- 手法選択、対立仮説、正確法/近似法、連続性補正、欠損処理、調整法をGUIで指定。
- Welchを基本にする既定値など、既存仕様で定めた統計上の意思決定を維持する。手法を自動選択して黙って変更しない。

### 4.4 回帰・一般化線形モデル・特殊回帰

- 単回帰・重回帰、GLM、ロジスティック、Poisson、負の二項、頑健回帰。
- 分位点回帰、GEE、正則化回帰、Tobit、ベータ回帰、非線形回帰、MLE等、上流APIが提供するモデル群。
- モデル式、factor/contrast、重み、offset、link、family、subset、欠損処理等を扱う。
- 係数・信頼区間・予測・予測区間・残差・影響診断・モデル比較を表示。
- 診断図・係数forest plot・予測帯などを網羅する。

### 4.5 反復測定・混合モデル・順序モデル

- lmer / glmer、GEE、clmm / clm / polr、関連するsummary・ANOVA・predict・confint・診断。
- 固定効果・ランダム効果・階層構造・共分散構造・リンク関数・閾値等を自然に指定。
- モデル比較、係数、予測確率、周辺効果、EMM/contrast相当のAPIがあれば統合する。
- 収束、特異適合、識別性、データ不足などの警告を隠さない。

### 4.6 生存時間・イベント解析

- Kaplan–Meier、群間比較、Cox、比例ハザード診断、RMST、競合リスク、survreg、time-dependent ROC等。
- 打ち切り、イベント、時間、層別、共変量、重み等の入力役割を明確化。
- 生存曲線、リスクテーブル、累積発生、Cox係数forest、残差・診断図を提供。
- イベント数、打ち切り数、解析対象数、警告を表示。

### 4.7 メタ解析・ネットワークメタ解析

- 効果量計算、固定/ランダム効果、異質性、予測区間、サブグループ、メタ回帰。
- 二値・連続・率・相関・割合などのデータ形式別ワークフロー。
- influence、cumulative、trim-and-fill、bias tests、Baujat、感度分析。
- network meta-analysis、順位、league table、分解、ネットワーク図。
- Forest、funnel、radial等、APIが提供するplot dataを活用。
- モデル型とplot-data関数の適合条件を検証し、異なるfit objectを誤って渡さない。

### 4.8 多変量解析・分類・クラスタリング

- PCA / princomp、LDA、MANOVA、判別、対応分析（CA/MCA）、MDS、canonical correlation。
- 距離、階層クラスタリング、k-means、その他クラスタリング、silhouette。
- Naive Bayes等の分類・予測。
- biplot、score/loading plot、dendrogram、cluster profile、silhouette、座標図。
- 入力変数の尺度・標準化・欠損処理・距離・linkage・群数を明示する。

### 4.9 時系列・予測

- 分解、定常性・診断、ARIMA / auto ARIMA、ETS、その他上流実装の時系列モデル。
- 周波数、季節性、差分、外生変数、forecast horizon、区間、seed等を扱う。
- 予測値・予測区間・残差・ACF/PACF・比較を表示。
- 時系列順序を壊さないデータ処理、rolling-origin評価、再現性を検証する。

### 4.10 品質管理・測定・診断精度・その他

- Shewhart、CUSUM、EWMA、工程能力、管理限界、ルール判定。
- ROC/AUC、timeROC、診断精度、感度/特異度、カットオフ、比較。
- Bland–Altman、反復測定一致性、ICC、信頼性、因子分析。
- 線形代数、数値積分、最適化、補間、ODE、特殊関数などはAPI Workbenchに加えて、用途が明確な探索用サンプルや可視化を提供する。
- rStats.jsに実装がない機能をStudio独自に追加して「rStats.js機能」と誤認させない。外部機能を追加する場合は出所と依存を明示する。

### 4.11 各専門ワークフローの必須要件

- 変数選択と尺度・型の妥当性チェック。
- 必須/任意引数、default、全optionへのアクセス。
- 前提条件とデータ除外件数の表示。
- 薄いrStats.js adapter。Studioで統計計算を行わない。
- ネイティブformat出力と元result objectの保持。
- 必要な表・図・診断・警告。
- Notebook保存、設定復元、再実行、データ依存関係。
- 8言語。
- 代表的な正常値、境界値、欠損値、不正入力のテスト。
- 独立参照値または上流の信頼できるfixtureとの数値照合。

---

## 5. 図表・可視化の完全監査

図表はショーケースの中核機能として扱う。既存の図を列挙して終わりにせず、rStats.jsのplot entry pointを全件監査する。

### 5.1 plot API台帳

- @numero-uno-jpn/rstats/plot の全runtime exportを列挙。
- 各plot関数の入力fit/result型、必須データ、option、返却layers/rows/schemaを記録。
- 対応する分析関数と、対応しないfit型を明示。
- Studioのどの画面・Notebook blockで使うかを紐づける。
- 既存図が独自に統計値を計算していないか調べる。
- 未使用plot APIは、統合しない理由を記録する（入力未対応、重複、非視覚API等）。

### 5.2 図表の対象

少なくとも以下を監査対象とする。最終的な関数名・網羅数は実際の1.44.0 runtime exportから生成する。

- 分布：histogram、density、ECDF、QQ、boxplot等。
- 回帰：diagnostics、coefficient/forest、prediction band、residual/influence等。
- 生存：survival、cumulative incidence、Cox forest、risk table等。
- メタ解析：forest、funnel、Baujat、L’Abbé、radial等。
- 多変量：biplot、dendrogram、MDS/CA座標等。
- 時系列：forecast、ACF/PACF/CCF、decomposition等。
- 品質管理：Shewhart、CUSUM、EWMA等。
- 測定・診断：ROC、Bland–Altman等。
- その他のplot-data export。

### 5.3 図表品質基準

- 元データとrStats.js plot dataに忠実である。
- 信頼区間・予測区間・基準線・群・凡例・単位を適切に表示する。
- 軸の意味、尺度、単位、欠損/除外を明示する。
- 色だけに依存せず、形・線種・ラベルも利用する。
- 長いラベル、多数カテゴリ、極端値、狭い画面で崩れない。
- アクセシブルな説明と8言語ラベルを持つ。
- SVG/PNG出力が正しく、巨大画像・異常寸法でブラウザをクラッシュさせない。
- Notebook内で図を独立ブロックとして編集・移動・複製・削除でき、caption/commentが再描画で失われない。

---

## 6. Notebook・データ・再現性の完成

既存のNotebook、依存関係追跡、再計算、Undo/Redo、project保存を完成度の高い研究記録へ引き上げる。

- 分析・図表・文章・見出しを順序付きブロックとして扱う。
- ブロックのtitle/comment/caption、複製・削除・並べ替えをサポート。
- 以前の分析を選択すると、実行時の全オプションを編集画面に復元する。
- データ依存列・行・変数metadata・formula依存を記録。証明できない依存はdataset-wideに倒す。
- async再計算ではimmutable snapshot、execution ID、revision guardを維持し、古い結果が新しい結果を上書きしない。
- stale/running/error/latest/fixed状態を表示し、最後の成功結果を保持する。
- Undo/Redo、変更履歴、監査ログの役割を分離。監査ログにセル値・PHI等を不用意に保存しない。旧形式の履歴を黙って消さず、移行・警告を設計する。
- project fileはschema version、manifest、integrity、engine/app version、dataset、metadata、Notebook、結果参照、locale、seed、undo state等を扱う。
- reload、破損、旧version、容量不足、途中失敗、競合、ブラウザ再起動をテストする。
- 固定済み結果とengine version comparisonの既存仕様を維持する。

---

## 7. インポート・データ品質・エクスポート

### 7.1 インポート

rStats.jsの/io公開readerを基準に、CSV/CSV2、TSV/TXT、XLSX、SAS、XPT、SPSS SAV/ZSAV/POR、Stata DTA等の全対応形式を監査する。

- readerの全optionへアクセスできるimport settings。
- previewで行列数、sheet、encoding、型、欠損、warning、metadataを確認。
- variable labels、value labels、formats、tagged/user missing、row names、factor levels等を保持できる範囲で保持。
- canonical datasetへの変換で値を黙って変えない。
- 各形式の小さな合成fixtureを用意し、読み込み結果を比較する。
- writerが上流にない形式については、対応済みと表示しない。

### 7.2 ワークシート

- row ID / column IDを保ち、sort/filter/reorder後も分析対象と一致。
- 空欄、null、missing、0、文字列"0"、空文字、日付、先頭ゼロIDを区別。
- cell edit、row/column add/delete、rename、paste、sort/filter、selection、undo/redoを検証。
- 選択範囲要約が画面上の選択セルと一致。
- 大規模データでの性能・メモリを測定。

### 7.3 エクスポート

- CSV/TSV、JSON、SVG/PNG、印刷/PDF、project archiveを検証。
- 表・解析条件・結果・図を可能な範囲で出力。
- 文字コード、引用符、改行、桁数、metadata、欠損のround-tripを確認。
- 巨大canvasや異常な寸法を安全に制限する。
- 対応形式と非対応形式を明確に区別する。

---

## 8. 多言語・アクセシビリティ・UX

- 8 localeのtranslation key completenessをCIで検証。
- API説明、分析カタログ、入力option、validation、エラー、図表、Notebook、import/exportを翻訳。
- 翻訳未整備時に空文字や内部keyを露出しない。
- キーボードのみで主要ワークフローを完了できる。
- focus順、dialog focus trap、screen reader label/live region、見出し階層、contrast、reduced motionを検証。
- デジタル庁のアクセシビリティ指針を参考にする。統計表の可読性と情報密度を優先し、根拠なく過度な文字サイズ制限をしない。
- desktop/tablet/mobileで3ペイン、worksheet、API Workbench、図表、Notebookが使える。
- 初心者には目的から探せるカタログを、上級者にはAPI/Formulaを提供する。

---

## 9. テスト・統計的検証・CI

### 9.1 テストの階層

1. **Inventory tests**：宣言/runtime/API catalog/plot catalogの一致。
2. **Schema tests**：全引数・optionの型・default・nullable・overload。
3. **Unit tests**：adapter、データ変換、依存関係、Notebook、import/export。
4. **Numerical fixtures**：既知の理論値、手計算可能な小データ、信頼できる参照値。
5. **Edge cases**：空、singleton、定数列、同順位、欠損、極端値、特異行列、不収束、無限大等。
6. **Integration tests**：実データ→GUI設定→rStats.js→結果/図→Notebook保存。
7. **Playwright E2E**：主要な利用者シナリオ、8言語、再ロード、図表出力、操作性。
8. **Performance tests**：大規模データ、描画、保存、再計算。

### 9.2 数値検証ルール

- 各専門ワークフローに最低1つ以上の独立数値fixtureを用意する。
- 可能な限り複数の条件・境界値を含める。
- rStats.js自身の出力をそのまま期待値にする自己参照テストだけで正しさを主張しない。
- R等との比較を使う場合、独立参照値の生成・バージョン・設定・差異の理由を記録する。
- 近似計算は許容誤差と根拠を明示する。
- 統計的な既定値やアルゴリズムをStudio側で勝手に変更しない。

### 9.3 CI

- push/PRのNode tests、metadata checks、production build、Playwrightを維持。
- Pages deployはpush側のみ。
- GitHub Actionsの実行回数と時間を抑えるため、複数の文書更新を一つのコミットにまとめる。
- CI待ちの間は独立したコード監査・仕様調査・テスト設計を進める。
- CIが失敗した場合はログを確認し、原因を解消してから次へ進む。
- 成功したrun ID、commit SHA、検証範囲をHANDOFF/PROGRESSへ記録する。

---

## 10. 実行順序とフェーズゲート

以下の順序を基本とする。各フェーズは独立した小さな作業単位に分け、完了条件を満たしたら自律的に次へ進む。必要なCIが実行中でも、並行して安全にできる監査・文書・テスト設計を進める。

### Phase 0 — 現在地・CI・差分の確定
- branch/HEAD/PR/CIを確認。
- HANDOFF、PROGRESS、API inventory、UI spec、既存計画を確認。
- 他セッションの変更を保持。
- 最新HEADのCI結果を確定し、失敗があれば修正。

**Gate:** HEAD・CI・既存実装の現在地が正確に記録される。

### Phase 1 — API / plot APIの全件インベントリとカバレッジ台帳
- runtimeと宣言の全exportを生成。
- 17 entry pointを全件監査。
- 引数/option/戻り値/plot対応/テスト/GUIの状態を一元管理。
- API Workbenchの欠落・型不整合を修正。
- 全APIの最小実行例を整備。

**Gate:** runtime exportに未登録・到達不能なAPIがゼロ。未検証は台帳上で明示される。

### Phase 2 — API Workbenchの完全性
- 型・overload・rest・JSON fallback・Formulaを監査。
- GUI/Formula/JSON往復の値保持テスト。
- 説明・例・エラー表示を改善。
- セキュリティ境界を再確認。

**Gate:** 全APIが汎用経路で呼び出せ、入力表現の意味が保存される。

### Phase 3 — 分析カタログと専門ワークフローの不足補完
- 既存実装と全API台帳を照合。
- 分野別優先度を設定し、専門GUIを追加。
- まず高価値の未実装領域（混合モデル、LDA/MANOVA/CA/MDS、検出力/サンプルサイズ、事後比較、ROC/診断精度、因果関連、分布探索等）を検討。
- 1機能ごとに数値fixture・図表・8 locale・Notebookを完了。

**Gate:** 優先度Aの分析領域に未実装の主要ワークフローがなく、すべて数値検証済み。残る機能は優先度と理由が台帳に記録される。

### Phase 4 — plot API全件監査と図表統合
- plot runtime exportを全件列挙。
- 入力fit型と返却データ構造を検証。
- 未統合plotを優先順位付けして追加。
- 表示・出力・アクセシビリティを検証。

**Gate:** 全plot APIの統合状態・非統合理由が説明可能。優先度Aの図表が揃い、元の統計データに忠実。

### Phase 5 — Import / worksheet / data fidelity
- 全readerの設定・preview・metadata保持。
- format別fixtures。
- worksheet操作・row ID・欠損意味論・性能。
- CSV等のround-tripとエクスポート。

**Gate:** サポートを謳う各形式の忠実性がfixtureで検証され、情報損失が明示される。

### Phase 6 — Notebook / project / reproducibility
- ブロック編集・復元・再実行・依存関係・競合・reload。
- データ履歴と監査ログのプライバシー。
- project migration/integrity/容量処理。
- 図表と文章を含む研究記録。

**Gate:** 主要シナリオで保存→終了→再読込→編集→再実行→比較が成立する。

### Phase 7 — 8言語・アクセシビリティ・UX・性能
- translation completeness。
- keyboard/screen reader/narrow viewport。
- 大規模データ・多数図表。
- 初心者と上級者の導線。

**Gate:** 8 localeと主要デバイスで主要ワークフローが完了できる。

### Phase 8 — リリース候補・最終受け入れ
- 全カバレッジ台帳を再生成し、差分ゼロを確認。
- 優先度Aの全ワークフロー、plot、import/export、NotebookをE2E。
- MIT・依存ライセンス・プライバシー・セキュリティ確認。
- README、利用ガイド、APIガイド、対応範囲、既知制約を更新。
- PR #1の差分・CI・公開Pagesを最終確認。
- マージはユーザーの明示的な許可がある場合のみ。

**Gate:** 下記の最終受け入れ条件をすべて満たす。

---

## 11. 優先度の決め方

機能を無差別に実装しない。以下を評価して順序を決める。

- 利用者価値・研究上の重要性
- rStats.jsにおける機能の独自性・代表性
- 現在のStudioの欠落度
- 専用GUIにすることで得られる利便性
- plot APIの有無と可視化価値
- 実装・検証の確実性
- 既存機能への影響

優先度は次の3段階とする。

- **A：完成必須** — 一般的な研究・データ分析で重要、またはrStats.jsを代表する機能。専用GUI・結果表示・図表・検証を要求。
- **B：高い価値** — 特定領域で有用。API Workbenchでの到達性に加え、例・説明・検証を整備。専用GUIは利用価値で判断。
- **C：専門・低頻度** — API WorkbenchとFormulaで完全到達可能にし、シグネチャ・例・注意点を記載。必要性が確認できればGUI化。

優先度CでもAPIをカタログから除外してはならない。未対応を隠さない。

---

## 12. 作業・記録・引き継ぎルール

ユーザーから「続けろ」と指示されたら、確認質問や途中報告を挟まず、計画に従い作業を進める。

1. 1つのまとまりを完了したら、コード・テスト・文書を整え、次の作業へ進む。
2. token切れに備え、各マイルストーンでHANDOFF.mdとPROGRESS.mdを更新する。次に行う具体的なファイル・調査対象・未解決事項・CI run ID・HEADを記録する。
3. 文書には完了したことだけでなく、未完了・未検証・既知の制約を明記する。
4. 進捗率を根拠なく推定しない。カバレッジ台帳の分母・分子から計算できる場合だけ数値化する。
5. 一つの分析を完了扱いにする前に、UI・オプション・結果・図・数値検証・8 locale・Notebookを確認する。
6. CI待ちの間も別の安全な作業を進める。CIが失敗したら原因を特定し、修正して再実行する。
7. GitHub Actionsコストを抑えるため、無意味な小刻みコミットを避け、関連変更をまとめる。
8. mainへpushしない。PR #1をマージしない。ブランチを削除しない。
9. rStats.jsリポジトリを変更しない。
10. 既存の他セッション作業・未コミット変更を尊重する。競合の可能性があれば上書きせず差分を調べる。
11. 作業が停止する場合は、停止理由・再開コマンド・次の具体的作業をHANDOFFに記録する。

---

## 13. 最終受け入れ条件（Definition of Done）

以下をすべて満たすこと。

### API網羅性
- [ ] 対象バージョンの全runtime APIがカタログに登録されている。
- [ ] API Workbenchから全runtime APIに到達・実行できる。
- [ ] 全APIの引数・オプション・型・戻り値・例・制約の対応状態が台帳にある。
- [ ] 宣言/runtime/catalogue間の不整合がゼロ。
- [ ] GUI/Formula/JSONで値を損失しない。

### 専門ワークフロー
- [ ] 優先度Aの各分析領域に専用GUIがある。
- [ ] 全オプションがGUIまたはFormulaで指定可能。
- [ ] 各ワークフローに独立数値fixtureがある。
- [ ] 警告・欠損・除外・前提条件が適切に表示される。
- [ ] 結果から設定・データ版・エンジン版を追跡できる。

### 図表
- [ ] 全plot APIの統合状態または非統合理由が台帳にある。
- [ ] 優先度Aの分析に適切な図表がある。
- [ ] 図表はrStats.js由来のデータに忠実。
- [ ] SVG/PNG/印刷出力、狭い画面、アクセシビリティを検証済み。

### データ・再現性
- [ ] サポートを謳うimport形式にfixtureテストがある。
- [ ] データ値・metadataの損失が検出・説明される。
- [ ] Notebookの保存・復元・編集・再実行・比較が成立する。
- [ ] Undo/Redo、依存再計算、競合・reloadのテストがある。
- [ ] project fileのmigration・破損・容量不足を安全に処理する。

### UX・品質
- [ ] 8 localeで翻訳漏れがない。
- [ ] 主要操作がkeyboard・screen reader・狭い画面で利用できる。
- [ ] npm tests、metadata checks、production build、Playwrightが成功。
- [ ] 依存ライセンス・MIT・プライバシー・セキュリティを確認。
- [ ] 公開Pagesでリリース候補を確認。
- [ ] README・利用ガイド・APIガイド・既知制約を更新。

**上記を満たすまでは、rStats.jsを網羅するショーケースとして完成したとは判定しない。**

---

## 14. 次に着手する具体的タスク

計画策定時点のHEADは e348c7b635a3e128479e4f1911ab1f50f47d66d0。最初にPhase 0を実施し、最新コミット・PR・push/PR両CIを確認する。その後、次の順に進める。

1. src/data/rstats-api-catalogue.js、rstats-api-signatures.js、API schema生成器、upstream package 1.44.0のentry pointを照合する。
2. runtime exportを列挙するスクリプトと、再生成可能なAPIカバレッジ台帳を作る。
3. plot entry pointの全runtime export・入力型・戻り値を同じ方法で台帳化する。
4. 現在の専用ワークフローと全API台帳を突き合わせ、未統合領域・オプション欠落・未検証項目を優先度付きで列挙する。
5. その監査結果をもとに、Phase 2/3/4の実装順を確定し、1機能ずつ実装・検証・記録して自律的に継続する。

この計画は一度作って終わりではない。実装の実態に合わせて、根拠と変更履歴を残しながら更新する。ただし、完成基準を下げて未対応機能を完成扱いにする変更は禁止する。


---

## 2026-12-14 進捗更新 — Phase 4 完了、Phase 5 へ

- 検証対象コードHEAD: `c70b866258a23b796be73968cf17c9320a35616a`
- plot-data API 29件すべてに専用Studio統合があることを確認し、Phase 4のGateを閉じた。
- `labbePlotData`: 二値メタ解析の2×2表／イベント率ワークフローに統合。`rmaMh`/`rmaPeto` が返す対応fit objectをrStats.js内で生成し、L’Abbé図と研究ごとの表を表示する。flipと点サイズ範囲を指定できる。
- `emmipData` / `emmPlotData`: 線形回帰に推定周辺平均ワークフローを追加。因子、by因子、平均化重み、信頼水準、link/response、区間調整、ペア比較を指定でき、詳細なreference-grid optionsはJSONでrStats.jsへ渡す。Notebookへの設定保存、因子列依存、再実行を検証した。なお `at` 等のgrid値は配列で指定する（例: `{"at":{"v3":[45]}}`）。
- EMMの数値fixtureは、3群の平均値6、7.5、10.5を独立に求めた値と照合。L’AbbéとEMMのPlaywright E2E、Notebook再実行E2Eを追加。
- Push run `49304016826`: Node 292件、本番build、Playwright 113件、Pages artifact/deployすべて成功。PR run `49304028168`: Node、build、Playwright 113件成功（deployはPRのためskip）。
- 次はPhase 5。まずimport/worksheet/data fidelityを監査する。現状の `rstats-io.js` はdelimited/XLSX/Haven reader optionsを受け取れるが、import UIで指定できるのはXLSXのsheetだけ。日付・日時・時刻型、value labels、user-missing、tagged missing、row names、factor levels、非有限数値の正規化をfixtureで調べ、情報を失わない形式別Import Settingsとpreviewを実装する。
- rStats.js 1.44.0はread-only、PR #1はDraftのまま未マージ。mainへpushしない。


---

## 2026-12-14 進捗更新 — Phase 5 Import fidelity 着手

- 検証対象コードHEAD: `fb401714ee83f012b2d4bf56d4c6d9f3ad7b33c7`
- Import previewに `delimited` / `xlsx` / `statistical` のrStats.js reader options JSONを追加。Excel sheet選択はJSON設定と統合する。無効なJSON/reader optionsは確認を止め、修正後に再適用できる。実効デフォルト（dates、SPSS userNaを含む）は `importMetadata.options` に保存する。
- CSV、CSV2、TSV、TXT、XLSX、SAS7BDAT、XPT、SAV、ZSAV、POR、DTAのreader routing testを追加。SPSSは内部的にuserNa=trueで読み込み、既定userNa=falseでは元コードを行メタデータに保存したうえでnull化する。userNa=trueでは値を保持し、user-missingとして記録する。
- variable.sourceにvariable label/value labels/format/元のmissing tag列を保持。行ごとのmissing tag/user-missing/non-finite値は `__importMeta`、元の行名は `__sourceRowName` に保存。非有限数値は解析データではmissingとし、元トークンとwarningを残す。空文字列とmissingを区別し、CSVでは空文字列をquoted emptyとして出力する。
- Worksheetはstable `__rowId` で既存行メタデータをmergeする。行の移動・別セル編集では保持し、注釈対象セルの編集時のみ当該セルの注釈を消す。行追加で注釈を継承せず、行削除で除去する。列削除/型変更時も当該列の注釈を除去。Analysis snapshotとProject save/loadにも行メタデータを保持する。
- Import previewに変数ラベル・元名・型・尺度、reader warning、元行名数を表示。semicolon CSV、rowNames、invalid optionsからの復帰、local project保存をE2Eで検証。
- Push run `49312377998`: Node 308件、build、Playwright 113件、Pages deploy成功。PR run `49312391344`: Node、build、Playwright 113件成功。
- Phase 5は未完了。次の監査項目: SAV/ZSAV/POR/DTA/SAS7BDAT/XPT/XLSX実ファイルfixture、value labels/missing tags/source row namesの画面上での確認・利用、date/timeの表示、row names export、頻用reader optionsのGUI controls、labelled/missing値のround-trip。
- rStats.js 1.44.0はread-only。PR #1はDraftのまま未マージ。mainへpushしない。


---

## 2026-12-14 進捗更新 — Phase 5 source row name export

- 実装HEAD: `faa20586b0db11bdba8a33e4c02bef85d9ebfe73`（PR #1 head）。
- CSV/TSV serializerに `includeRowNames` オプションを追加。trueの場合は先頭列に元の行名を出力し、見出しは空欄とする。行名のない行は空欄。既定falseの出力は従来どおりで後方互換。
- データ画面に、元の行名が存在する場合のみ表示する8言語対応チェックボックスを追加。CSV/TSVの双方に適用。
- カンマを含む行名、欠損行名、CSV/TSV双方、既定出力不変をunit testで追加。実行CIはこのHEADでは未確認。
- Phase 5は未完了。次はSAV/ZSAV/POR/DTA/SAS7BDAT/XPT/XLSXの実ファイルfixture、value labels/missing tags/source row namesの閲覧UI、native date/time表示、頻用reader optionのGUI化、labelled/missing値のround-tripを継続。
- rStats.js 1.44.0はread-only。PR #1 Draft維持。mainへのpush・PR mergeは禁止。


## 2026-12-14 進捗更新 — Phase 5 provenance inspector

- 変数インスペクターに元変数名・元型・format・value labels・タグ付き欠損コード・セル単位のimport annotation・元行名プレビューを追加。8言語対応。
- 行名・セル注釈は表示件数を制限し、大量metadataによる画面負荷を抑制。読み取り専用であり、データの再符号化や統計計算は行わない。
- Playwrightのimportシナリオにprovenance panelとCSV/TSV行名exportの確認を追加。最新CIは未確認。
- Phase 5は未完了。binary fixtures、native date/time表示、頻用reader controls、labelled/missing round-tripを継続する。


## 2026-12-14 進捗更新 — CSV行名escape修正とCI確認

- 最初のCSV/TSV行名round-tripテストで、行名をdelimiter escape処理に通していない欠陥を検出。通常セルと同じ `escapeDelimited` を適用する修正を `ca046d5` に追加。
- 旧HEADのpush run `49315155752` とPR run `49315166306` はこの新規テストのみ失敗（308/309 pass）。後続runは新しいcommitによりcancelled。修正後HEADのCIはまだ取得できていないため、成功扱いにしない。
- 次回は最新HEADのCIを再確認し、Node/build/Playwrightを完走させる。

## 2026-12-14 進捗更新 — Phase 5 reader settings GUI

- Import previewに8言語対応の基本reader controlsを追加。Delimitedはseparator / encoding / rowNames、XLSXおよび統計形式はdates（ISO/number）、SPSSはuserNaを操作できる。
- GUIとadvanced JSONを双方向同期し、変更対象以外のoptionを保持。全optionを扱うJSON fallbackは維持。
- PlaywrightでJSONからGUIへの反映、GUI変更からJSONへの反映を確認するテストを追加。最新HEADのCIは未確認。
- Phase 5未完了項目：binary fixtures、native date/time presentation、labelled/missing round-trip、各形式の実データfixture。


## 2026-12-14 進捗更新 — Phase 5 XLSX fixture

- 最小XLSX fixtureを追加（`test/fixtures/reader/clinical.xlsx.base64`）。識別子・群・数値・Excel日付形式の列を含む。base64テキストで保持し、PlaywrightでBufferへ復号して実ファイルとしてreaderへ渡す。
- openpyxlでfixtureを開き、日付セルが2024-01-02〜2024-01-04として解釈されることを確認。
- E2EでXLSX import、ISO→numeric date mode切替、Project保存後の数値日付とeffective optionsを検証するケースを追加。rStats.js browser integration CIは未確認。
- 他のbinary形式（SAV/ZSAV/POR/DTA/SAS7BDAT/XPT）のfixturesは未着手。


## 2026-12-14 進捗更新 — row name missing semantics

- 元行名が未設定の行はunquoted missing fieldとして出力し、明示的な空文字行名はquoted emptyとして出力するよう修正。欠損と空文字の意味を区別。
- 最新作業HEADは後続のCI未実行/未取得。GitHub status checkも空で、browser integrationは未検証。次は最新HEADのCI実行状況確認と失敗修正。


## 2026-12-14 進捗更新 — value labelの編集意味論

- 変数インスペクターに、value labelsは元ファイル由来の不変provenance metadataであり、セル編集では対応表を書き換えない旨を8言語で明示。
- 将来のrecode機能はStudio独自の統計処理として実装せず、rStats.js公開変換APIを使う方針を記録。
- CSV/TSVテストに「元行名なし」と「明示的空文字行名」の区別を追加。


## セッション終了時点の状態（2026-12-14）

- 最新HEAD: `1627720106ae859b43ee26d74040f72af4259858`。
- PR #1はDraft・未マージ。mainは未変更。GitHubはmergeable=falseを返しているが、merge操作はしていない。
- 最新HEADのActions runとcombined statusは取得できず、CI未検証。ローカル環境からgithub.comへ接続できず、clone/build/testも実行不能。
- Phase 5は未完了。次回はCIを実行・確認し、失敗修正後に残る統計形式のbinary fixtureとtemporal presentationを完了してPhase 6へ進む。


## 2026-12-15 進捗更新 — Phase 5 binary fixtureとtemporal presentation

- rStats.jsのdemo sampleからSAV/ZSAV/POR/DTA/SAS7BDAT/XPTの実ファイルを追加。出典revisionとMIT copyrightをfixture READMEに明記。既存のXLSX日付fixtureも維持。
- 6形式を一括importするE2Eを追加し、12行・6変数・元変数名・ラベル/value-label provenance・ISO日付・source formatを確認。
- TSVの行名exportテストが実タブではなく文字列\tを期待していた点と、previewの「6 Variables」の大文字小文字差を修正。
- 修正後のPR run `49325410449` でNode tests/build/Playwright 115件が成功。
- date/datetime/timeはrStats.jsのsource metadataに基づく表示専用rendererを実装中。Intl.DateTimeFormatで表示のみをlocale化し、datasetのISO文字列は変更しない。unit/E2E検証は次のCIで確認する。
- Phase 5は未完了。temporal表示のCI検証とlabelled/missing round-trip監査を終えてから次Phaseへ進む。
- 統計計算はrStats.js 1.44.0に限定。rStats.js変更、mainへのpush、PR mergeは禁止。


## 2026-12-15 進捗更新 — temporal renderer regex修正

- b97c232のCIでdate/timeのunit test 2件が失敗。regex literalのescapeが二重になり、日付/時刻文字列を認識できていなかった。
- `src/services/temporal-display.js` のregexを修正。datetime表示とinvalid/numeric値保持のテストは先行runで成功済み。修正後の全CIは再実行待ち。
- 表示のみの処理であり、datasetのISO文字列や統計計算は変更しない。E2Eで保存値不変を確認するまで完了扱いにしない。


## 2026-12-15 進捗更新 — temporal renderer callbackとXLSX metadata

- regex修正後のunit testは成功したが、PlaywrightでXLSXの日付fixtureがdate-onlyでなく `2024-01-02T00:00:00Z` のISO datetimeとして返ることを確認。
- Jspreadsheet rendererはcolumn optionsからmetadataを読む方式をやめ、source typeとlocaleをclosureで直接渡す方式に変更。
- source typeがdateの場合はISO datetime文字列でも日付部分を表示できるよう修正。datetimeの場合は時刻も含めて表示。
- E2Eは実際の保存値 `2024-01-02T00:00:00Z` が不変であることを確認する期待値へ更新。次のCIで検証する。


## 2026-12-15 進捗更新 — Phase 5 labelled/missing round-trip監査

- temporal rendererのpush CI成功: Node 313件、build、Playwright 116件、Pages deploy。
- binary fixture E2EにSPSS user-missingの既定動作を追加。既定では99をnull化し、`userMissing` と元コード99を行メタデータに保持することを確認する。
- DTAのextended missing `.a` について、値はnull、元tagは行メタデータとsource metadataに保持する検証を追加。
- SPSSの`userNa:true` GUI操作を追加。設定変更→preview更新→import→Project保存後も99とprovenanceが保持されることを確認する。
- Project serialization unit testに`userMissing` booleanの保持を追加。
- 新しいE2E/serializationテストはCI未検証。push/PR双方の成功を確認するまでPhase 5を閉じない。


## 2026-12-15 進捗更新 — Phase 5 Gate通過、Phase 6開始

- Phase 5のGateを通過。全reader系（CSV/CSV2/TSV/TXT/XLSX/SAS7BDAT/XPT/SAV/ZSAV/POR/DTA）についてfixtureまたはrouting coverageを確認。
- 実binary fixtureで12行・6変数、元変数名/label/value labels/source format/temporal metadataを確認。
- SPSS user-missing既定null化と元コード保持、`userNa:true`でコード保持、Stata extended missing `.a`の保持をE2E検証。
- temporal表示はlocale化しつつdatasetの元ISO値を変更しないことをE2E検証。
- row names、CSV/TSV export、空文字とmissingの区別、worksheet metadata同期、advanced reader optionsを検証。
- Push run `49329084652` とPR run `49329107421` は両方成功。各313 Node tests、production build、117 Playwright E2E tests。push runはGitHub Pages deployも成功。
- 次はPhase 6 Notebook / project / reproducibility。保存→再読込→編集→再実行、依存関係/revision guard、Undo/Redo/履歴/監査ログの分離、project schema/migration/integrity/quota/error handlingを監査する。
- rStats.js 1.44.0 read-only。統計計算はすべてrStats.jsに委譲。mainへのpush、PR mergeは禁止。


## 2026-12-15 進捗更新 — Phase 6 reproducibility hardening

- Notebook block編集/複製/並べ替え、option snapshot/restore、依存関係によるstale判定、execution/revision guard、fixed resultとengine version比較、reload時のinterrupted execution recoveryは既存実装とE2Eを確認済み。
- Undo/Redoは30件上限、監査ログは5000件上限で別管理。新規audit eventはcell値を保存しないmetadata-only policy。
- Project schema v1にmanifestとcanonical JSONのFNV-1a-64 checksumを追加。manifest件数とchecksumをparse時に検証し、旧schema-v1（manifest/checksumなし）との後方互換を維持。
- checksumは偶発的破損検出用であり、暗号学的署名・真正性保証・暗号化ではない。
- Notebook/history/dependency/audit/project integrityのunit testsとlocalStorage quota failure E2Eを追加。新規CIで検証する。


## 2026-12-15 進捗更新 — Phase 6 E2E修正

- 最初のintegrity実装runはNode tests/build成功、Playwright 116成功・2失敗。
- interrupted recoveryテストはexport済みprojectを変更したのにmanifest/checksumを残していた。旧schema-v1の後方互換テストとして両fieldを削除してからlocalStorageへseedするよう修正。
- quotaテストはclick完了を待ってから同期alertをacceptしようとしてdeadlock。dialog event handler内でmessageを検証して即acceptする方式に修正。
- 修正後のpush/PR CI成功を確認してからPhase 6を閉じる。


## 2026-12-15 進捗更新 — Phase 6 Gate通過、Phase 7開始

- Phase 6 Gate通過。Push run `49332740482` / PR run `49332756427` は両方成功（各329 Node tests、production build、118 Playwright tests）。push deploymentも成功。
- Project manifest/checksum、旧schema-v1互換、Notebook reproducibility、依存関係/revision guard、fixed result、interrupted recovery、Undo/Redo、audit privacy、storage quotaを検証済み。
- 次はPhase 7。8 localeの翻訳完全性、Jspreadsheet辞書、keyboard/screen reader、focus/contrast、狭いviewport、大規模dataset/chart性能、初心者/専門家双方の操作導線を監査する。


## 2026-12-15 進捗更新 — Phase 7 localization coverage

- 8 locale（en/ja/zh/ko/es/de/fr/pt-BR）とJspreadsheet辞書の存在を確認。
- zh/ko/es/de/fr/pt-BRで16個のbase UI keyに明示的翻訳がないことを検出。選択概要、選択行数、Welch/Student、結果警告、回帰診断plot関連の翻訳を追加。
- `getLocaleTranslationCoverage` と全base keyを対象にしたi18n testを追加。統計手法名・略語など同一表記が妥当なkeyは明示的allowlistで管理。
- 次のCIで検証後、keyboard/screen reader/focus/contrast/viewportの監査へ進む。


## 2026-12-15 進捗更新 — 日本語module翻訳coverage修正

- coverage testで日本語のmodule key 4件（AIC、I²、network P-score、reader options）が英語のままと判明。
- GLM、meta-analysis、network meta-analysis、import settingsの各日本語dictionaryを修正。全moduleを含むcoverage testを再実行する。


## 2026-12-15 進捗更新 — Phase 7 中国語翻訳coverage修正

- 最新HEAD `d9eee1e0347229db4a73c855ea213ab36aff2ef3` のpush run `49335805945` / PR run `49335824816` は両方 `npm test` で失敗。330件中329件成功、build/Playwrightは未実行。
- 唯一の失敗は簡体字中国語の5 key（`aic`、`iSquared`、`networkPScore`、`metaBinaryMethodMH`、`metaBinaryMethodPeto`）の未翻訳。ほかのテストは成功。
- `src/i18n/messages.js` に赤池信息准则、I²异质性统计量、网络P评分、Mantel–Haenszel合并法、Peto合并法を追加。表示文言のみの修正で統計計算には影響しない。
- 修正commit: `84e29db21db4bb1b2205f2b0d2b7089f33a5cf29`。このHEADのpush/PR両CIでNode tests、API metadata、build、Playwrightを確認してからPhase 7のkeyboard/screen reader、focus/contrast、responsive、performance監査へ進む。
- rStats.js 1.44.0 read-only。統計計算はすべてrStats.jsに委譲。


## 2026-12-15 進捗更新 — 中国語翻訳の上書き順序を修正

- HEAD `e657ddd8574685ea0e99acabd0529d5678ef52b2` のCIでは中国語未翻訳keyが2件（`metaBinaryMethodMH`、`metaBinaryMethodPeto`）残存。
- 原因は、先に追加した翻訳が後続のmodule dictionary `Object.assign(translations.zh, ...)` によって英語表記へ上書きされていたこと。5 keyの中国語翻訳を `src/i18n/messages.js` の全辞書拡張後、ファイル末尾へ移動。
- 同runの他のNode testsは成功。翻訳テスト失敗のためbuild/Playwrightはskip。新しい統合commitでpush/PR CIを再検証する。


## 2026-12-15 進捗更新 — 全localeの統計用語翻訳を補完

- `86d216fca571d80e7c81c409c510305dfaad99b6` のCIでは、簡体字中国語を修正した後、韓国語でも同じ5 key（`aic`、`iSquared`、`networkPScore`、`metaBinaryMethodMH`、`metaBinaryMethodPeto`）が未翻訳と判明。build/Playwrightは未実行。
- 韓国語・スペイン語・ドイツ語・フランス語・ブラジルポルトガル語の5 keyを明示的に翻訳し、すべてのmodule dictionary拡張より後の `src/i18n/messages.js` 末尾で適用。中国語のoverrideも維持。日本語は既に翻訳済み。
- push/PR両CIを再実行し、Playwrightが実際に実行されるまでアクセシビリティ変更を検証済みとしない。


## 2026-12-15 進捗更新 — 統計表記のlocale-invariant keyを明示

- `f1f08b1ef271892ebef0514b958cb01bda477d81` のCIはzh/koを通過し、スペイン語で5 key（`p`、`global`、`no`、`zStatistic`、`multivariateManova`）を検出。
- これらはスペイン語でも妥当な共通表記（p、Global、No、z、MANOVA）であり、説明文の翻訳漏れではないため、locale-invariant key allowlistへ明示。説明ラベルは引き続き翻訳する。次のCIで全localeを再確認する。
- unit test失敗によりbuild/Playwrightはskip。


## 2026-12-15 進捗更新 — ドイツ語module翻訳coverage修正

- `72da41dfb5c11d3b3a50d7c139a8114b53eb8b5a` のCIはzh/ko/esを通過し、ドイツ語の5 key（`text`、`term`、`qualityControlCapabilityIndex`、`etsOptional`、`multivariateClusterLabel`）を検出。
- ドイツ語で標準的なText/Term/Optionalは共有用語として明示し、工程能力指数とクラスタラベルにドイツ語訳を追加。Phase 7 Gateを閉じる前に全CIを再実行し、残りlocaleも確認する。


## 2026-12-15 進捗更新 — locale coverage testを全言語一括診断

- ドイツ語のText/Term/Optionalは共有用語として明示し、工程能力指数とクラスタラベルを翻訳。
- locale coverage testを変更し、最初の失敗localeで停止せず、全localeの未翻訳keyを一度に列挙するようにした。残り翻訳項目の把握とCI反復回数を減らす。
- 次のcurrent-head CIを、翻訳とナビゲーションアクセシビリティ変更を含む正式な検証とする。


## 2026-12-15 進捗更新 — aggregate監査で判明した残りlocaleを修正

- `a027e7339c9371c5bedebae74fb2417e99b03b60` の全locale一括監査では、未翻訳はフランス語9 keyとpt-BR 1 keyのみ。zh/ja/ko/es/deは通過。
- フランス語の解析/記述統計、工程能力の観測数、forest/funnel plot、直接/間接エビデンス、スペクトル位相、監査ログのaction filterを翻訳。pt-BRの`versus`を`em comparação com`へ翻訳。
- push/PR両CIを再実行し、全locale coverageを確認する。追加失敗があればallowlistで隠さず原因を調べる。


## 2026-12-15 進捗更新 — モバイルナビゲーションのEscape操作

- `187f808c8824413a86d44db3189d5755c4f39d37` のCIはNode testsとproduction buildが成功し、Playwrightのみ失敗。sidebarを開くとoverlayがmenu triggerを覆うため、triggerの再クリックでは閉じられなかった。
- global Escape handlerを追加してmobile navigationを閉じるようにした。既存のCtrl/Cmd+Z/Yによるデータ履歴ショートカットは維持。E2EはEscapeで閉じ、aria-expanded、閉状態、triggerへのfocus保持を確認するよう修正。
- push/PR両CIを再実行。次にdialog focus managementとresponsive/performance監査を続ける。


## 2026-12-15 checkpoint — UI redesign sequencing

- Header/settings milestone implemented on feature head `529adfc2a37bac6cb2a5f597dbf2843d764cd8f0`: home/logo header, settings modal, eight-locale selection, focus trap/restore, background inertness, locale and navigation tests.
- Node tests and production build succeeded in push run `49428542391` and PR run `49428552961`; Playwright was still running at the last status check. Treat browser validation and Pages deployment as pending until confirmed.
- The next UI implementation must follow UI specification sections 19–24. Sequence: (1) structural three-pane shell with worksheet left, analysis navigation/configuration/results center, Notebook right; (2) engine-derived column mini-distributions and accessible summaries; (3) method labels/tooltips and Notebook density/ordering/report composition; (4) data replacement/partial-edit behavior and full responsive/accessibility audit.
- Numeric mini histograms must consume `@numero-uno-jpn/rstats/plot` `histPlotData` (1.44.0); Studio may only transform returned plot data into display geometry. Categorical frequency summaries must call a verified engine API; no local frequency counting or custom binning.
- Do not start duplicate CI runs while the free Actions quota is exhausted. Keep feature commits grouped and use documentation-only `[skip ci]` commits for checkpoints; perform a single integrated validation when a sufficient implementation slice is ready.


## 2026-12-15 implementation checkpoint — worksheet mini distribution and locale test migration

- Added a selected numeric column mini histogram backed by rStats.js 1.44.0 `histPlotData()`. Only rendering geometry is Studio-owned; no binning or frequency calculation is duplicated. The E2E test checks the accessible SVG and non-empty bars.
- The prior PR workflow failed in Playwright because the language selector was moved to Settings but legacy E2E tests continued to use `#locale-select`. Node tests/build passed. Updated the 61 calls in dashboard, API Workbench, and responsive E2E specs to use the Settings modal; preserved tests asserting that the old selector is absent.
- The histogram and test migration have not been run in CI due to exhausted GitHub Actions quota. Do not mark them verified.
- Continue with the full three-pane layout. The mini histogram is only for the currently selected numeric column; per-column overview and categorical distributions remain incomplete. Audit the local categorical frequency helper before extending it: no Studio-side statistical counting is allowed.


## 2026-12-15 — Engine-owned worksheet summary checkpoint

- Numeric mini histogram added for the selected continuous variable using rStats.js 1.44.0 `histPlotData()`; only SVG display geometry is application-owned.
- Categorical frequency summary was audited and corrected: local JavaScript Map counting has been removed. Category labels are encoded as integer codes and counts are delegated to rStats.js `table()`, including missing counts. Tests now exercise the real engine API.
- Legacy E2E locale changes were migrated to the Settings modal helper across dashboard, API Workbench, and responsive suites.
- No CI was triggered due exhausted GitHub Actions quota. Do not mark the new tests or UI changes verified until the next consolidated CI run.
- Remaining UI redesign order: complete the 3-pane shell; move worksheet and selected-variable inspector left; place analysis navigation/configuration/results in the center; keep Notebook permanently on the right; then implement all-column summaries/mini distributions, tooltips, Notebook density/reordering/reporting, and full responsive/accessibility checks.


## 2026-12-15 追加進捗 — 選択列カテゴリ分布

- [x] 選択中の連続変数のミニヒストグラム（rStats.js `plot.histPlotData()`）。
- [x] 選択中のカテゴリ／順序変数のミニ棒グラフ（rStats.js `table()` の度数を表示）。
- [x] 数値は緑、カテゴリは青で表示し、SVGに8 locale対応のアクセシブルな名前を付与。ID列は分布表示の対象外。
- [x] Group/Scoreを切り替えるPlaywright回帰テストを追加。
- [ ] CI・Playwright実行による検証（Actions quota枯渇のため未実施）。

この段階では選択中の1列のみ。全列のサマリー／ミニ分布、3ペイン構造、変数選択欄へのミニ分布、Notebook改善、全データ置換と部分編集の監査は未完了。rStats.js 1.44.0のAPIから得た統計値だけを表示し、Studio独自の度数・ビン計算を追加しない。


## 2026-12-15 追加進捗 — 解析画面の3ペイン構造

- [x] デスクトップの解析画面を左ワークシート／中央の解析設定・結果／右Notebookに配置。左ワークシートは既存の編集・履歴同期経路を利用する。
- [x] 中央上端に検索付き・カテゴリ別の解析選択メニューを配置。
- [x] 1180px以下ではワークシート・設定・結果を縦配置し、Notebookは既存のドロワーで表示。モバイルナビゲーションも維持。
- [x] デスクトップ3ペインと1024px時のNotebookドロワーを確認するPlaywrightテストを追加。
- [ ] 実行環境でのNode tests/build/Playwright検証（Actions quota枯渇のため未実施）。

この実装は画面構造の第一段階である。全列サマリー／ミニ分布の遅延計算、変数選択欄の分布、ツールチップ、Notebookのドラッグ並べ替え・レポート構成、置換／部分編集の監査は引き続き必要。


## 2026-12-15 追加進捗 — Notebookドラッグ並べ替え

- [x] Notebookカードに専用ドラッグハンドルを追加。カード本文や編集操作からのドラッグ開始を避ける。
- [x] 既存のmove helperで順序のみを変更し、block ID・解析結果・設定・コメント・provenanceを保持。
- [x] 8 localeのハンドル説明を追加。キーボード用の上へ／下へボタンも維持。
- [x] 複製ブロックをドラッグで並べ替えるPlaywrightテストを追加。
- [ ] CI/Playwright実行（Actions quota枯渇のため未確認）。

次はNotebookの独立レポート構成とカード情報密度を改善する。


## 2026-12-15 追加進捗 — 全列サマリー／ミニ分布

- [x] Data画面とAnalysis画面左ペインに全列の概要カードを追加。列名・型・尺度を表示し、クリックで選択列を変更。
- [x] 連続変数のN・欠損・平均・標準偏差・中央値と、rStats.js `plot.histPlotData()` によるミニヒストグラム。
- [x] カテゴリ／順序変数のN・欠損・カテゴリ数・上位カテゴリ度数と、rStats.js `table()` によるミニ棒グラフ。
- [x] IntersectionObserverで画面近傍の列だけを遅延計算し、dataset revision変更時に再計算。ID等は対象外を明示。
- [x] 7列サンプルの概要・数値／カテゴリ分布・ID列を確認するPlaywrightテストを追加。
- [ ] 実行検証（Actions quota枯渇のため未実施）。



## 2026-12-15 追加進捗 — 解析変数選択欄の分布プレビュー

- [x] 単一変数選択欄をネイティブselectのまま維持し、選択中の列の型・尺度・ミニ分布・代表統計量を直下に表示。
- [x] 記述統計、t検定、ANOVA、ノンパラメトリック、相関、回帰、GLM、生存時間、累積発生率、品質管理、時系列、メタ解析等の単一変数欄へ統合。複数選択欄は維持。
- [x] IntersectionObserverで表示時に計算し、選択列／dataset revision変更時に更新。aria-describedbyでプレビューとselectを関連付け。
- [x] 記述統計の変数選択プレビューを検証するPlaywrightテストを追加。
- [ ] CI/Playwright実行（Actions quota枯渇のため未確認）。


## 2026-12-15 追加進捗 — Notebook並べ替えUndo/Redo

- [x] ドラッグとキーボード上下移動の双方で、最大30段階の順序Undo/Redo履歴を記録。
- [x] block IDに基づいて順序だけを復元し、解析結果・設定・コメント等の内容を変更しない。
- [x] ドラッグ後のUndo/Redoを確認するPlaywrightテストを追加。
- [ ] CI/Playwright実行（Actions quota枯渇のため未確認）。


## 2026-12-15 追加進捗 — 変数選択欄の適用範囲拡大

- [x] 相関、順序回帰、GLM、生存時間／Cox、競合リスク、品質管理、Bland–Altman、時系列などの単一変数欄へプレビューを拡張。
- [x] 複数選択欄は従来のネイティブ操作を維持。必須placeholderのdisabled状態と任意None選択を保持。
- [x] option titleにlocale対応の列名・型・尺度を表示。
- [ ] CI/Playwright実行。


## 2026-12-15 追加進捗 — 解析手法の説明

- [x] 主要12手法にキーボード／タッチ対応の折りたたみ式説明を追加。
- [x] en/ja/zh/ko/es/de/fr/pt-BRの8 localeで説明を用意。解釈上の注意と既定手法の理由を含む。
- [x] locale/手法の網羅性を確認するNodeテストと、英語／日本語の表示・展開E2Eを追加。
- [ ] その他の専門手法と個別オプションの説明を補完。
- [ ] CI/Playwright実行。


## 2026-12-15 追加進捗 — Data画面の3ペイン化

- [x] Data画面も左ワークシート／中央サマリー・全列概要・Chart Builder／右変数Inspectorの3ペイン構造へ変更。
- [x] Data/Analysis画面の中央ナビゲーションにData・API Workbench・カテゴリ別解析を集約。
- [x] デスクトップの旧サイドバーを非表示にし、モバイルではドロワーとして維持。API Workbenchは従来の専用レイアウトを維持。
- [x] 主要E2Eの画面遷移を中央メニューに合わせて更新。
- [ ] CI/Playwright実行による確認。


## 2026-12-15 追加進捗 — 独立レポート作成

- [x] Notebookから独立したReport Builderを開き、表紙情報・序文・データ概要・目次を編集。
- [x] 解析ブロックを選択／並べ替えし、章題・コメント・結果・設定・provenanceの包含を指定。
- [x] 元Notebook block IDとdataset revisionを保持し、結果・設定等のコンパクトなスナップショットを保存。元ブロック変更時は警告し、明示的に更新。
- [x] projectファイルにreports配列を追加。旧ファイルのreports欠落は空配列として扱い、後方互換性を維持。
- [x] 印刷用HTMLを生成し、ブラウザ印刷でPDF化できるようにする。HTMLエスケープと印刷CSSを実装。
- [ ] HTML/PDFに図表を埋め込む（現状はNotebookに図表を保持し、HTMLにはテキスト／表出力のみ）。
- [ ] レポート削除・版履歴、印刷アクセシビリティ確認。
- [ ] CI/Playwright実行。


## 2026-12-15 追加進捗 — レポート版履歴

- [x] レポート削除時の確認ダイアログを追加。
- [x] 最大5版の履歴を保持し、過去版を復元可能にする。
- [x] 元blockの削除・タイトル／コメント変更・revision／timestamp変更・stale状態を検出。
- [x] レポートスナップショットにplot dataも保持（raw dataset rowsは複製しない）。
- [x] plot dataをHTML上のSVG図表として描画（数値座標・区間線・明示的なline layer。未対応shapeはfallback）。
- [ ] E2E/CI実行。


## 2026-12-15 追加進捗 — ペイン幅変更と折りたたみ

- [x] 左右ペイン境界をpointerでドラッグして幅変更。左280–520px、右260–460pxに制限。
- [x] separatorをkeyboard focus可能にし、Arrowキーで16px単位の幅変更。
- [x] 幅をlocalStorageに保存。
- [x] デスクトップでワークシート／右Inspector・Notebookを個別に折りたたみ・復元。
- [x] 1180px以下では縦積みにし、デスクトップ用splitter/toggleを非表示。
- [x] keyboard resizeとcollapse/restoreのE2Eを追加（未実行）。
- [ ] タッチ端末実機・スクリーンリーダー手動検証、CI実行。
 

## 2026-12-15 追加進捗 — Report HTMLへのSVG図表埋め込み（未検証）

- Report Builderの印刷用HTMLに、保存済みrStats.js plot-dataの数値座標を使ったSVG描画を追加。x/yまたはestimate/yの点、lower/upper信頼区間、xmin/xmax領域線に対応。
- この処理は既存座標をSVG表示座標へ変換するだけで、統計計算・度数計算・ビニング・曲線推定・plot data再生成を行わない。元のplot dataはNotebook由来のsnapshotを保持する。
- SVGのタイトル・layer名はHTML escapeする。未対応のplot shapeは従来の説明文を残し、無言で欠落させない。
- Report Builderの説明を8 localeで更新し、SVG・区間・XSS escape・fallbackのunit testを追加。
- Commits: `4ddc83b`, `d3e2f8b`, `5bbbb94`, `c7670a8`。
- Node tests/build/Playwright/CIは未実行。検証済み扱いにしない。次は対象unit testと統合検証、印刷/PDFアクセシビリティ、データ全置換と部分編集の受け入れテストを続ける。


## 2026-12-15 追加進捗 — データセット全置換の受け入れテスト追加（未検証）

- Notebook解析を実行した状態で基準Projectを保存し、別CSVをimportしてデータセット全体を置換するPlaywrightシナリオを追加。
- 行数・変数名・dataset IDの変化、既存Notebook解析のstale化、監査ログのImport／Dataset replaced記録を確認する。
- 既存のworksheet部分編集・Undo/Redoテストを補完する全置換専用テストである。
- `e2e/dashboard.spec.js`、実装commit `3796d89`。テスト/build/Playwright/CIは未実行であり、検証済み扱いにしない。
- 次はテストとimport lifecycleの静的監査、実行可能になった段階で対象E2E・report-export unit test・統合CIを実行する。Phase 7は未完了。


- 追加静的監査：SVGのXSSテストは未使用のpoint labelではなくlayer keyにHTML風文字列を設定し、実際に描画されるaria-labelのescapeを検証する形へ修正。大量点数での引数stack超過を避けるためextent計算をreduce方式に変更。


## 2026-12-15 追加進捗 — SVGの点図表と線図表の描画意味論を分離（未検証）

- Forest plot／scatter等の独立点を入力順に線で結ばないよう修正。line/curve/history/mean/forecast/fitted/smooth/series/trend等のline系layer名のみpolyline化し、point・interval layerは独立markとして描画。
- history layerのunit fixtureを追加。実装commit `9e5efd1`、test commit `9d13718`。CI/テスト未実行。


- 追加修正：rStats.jsのregion layerがxmin/xmax/yのみを返す場合、区間中央をSVG上の表示アンカーとして使用して境界線を描画する。統計値やplot dataは変更しない。unit test追加。commits `5e40a39`, `731ccbc`。未検証。


## 2026-12-15 追加進捗 — 複数のengine plotを独立SVGとしてレポート出力（未検証）

- Report snapshot作成時に、result直下のrStats.js plot-data layerを持つ全propertyと、nested EMM plot／interaction dataを収集する。従来の単一plotData snapshotとの後方互換性を維持。
- forest/funnel等の異なる座標系を1図に重ねず、各plotを独立SVG figureとして出力。未対応shapeが混在する場合は対応図を出力したうえで、未描画形式がある旨を8 localeで表示。
- 複数図表・部分未対応のunit testを追加。commits `57fdf6b`, `1ecfdf9`, `81939c2`, `7c37f64`, `7be0c6f`。
- テスト/build/Playwright/CIは未実行。snapshotサイズ・serialization監査と対象unit testを実施するまで未検証扱い。


- snapshot容量の重複を修正：layer plotをplots配列へ収集した場合、同じpayloadを旧plotDataにも複製せずnullにする。旧形式のplotDataのみのsnapshotは引き続きexport可能。commit `f520d8f`。


- CI確認：実装HEAD `f520d8f` のpush run `49444479955` はbuild setup前にcancelled。PR run `49444488796` はcheckout/setup-node成功後、npm install中にcancelled。Node test/API check/build/Playwright/Pagesは未実行。成功扱いにもコード失敗扱いにもせず、原因を確認できるまで再実行しない。


## 2026-12-15 CI follow-up — remaining three browser regressions

- Push run `49451335319`: Node tests/build passed; Playwright 134/137 passed. Failures: Notebook drag order, right pane pointer resize, and import preview assertion capitalization. Phase 7 remains open; deployment not verified.
- Current patch (not yet validated): dragenter moves the dragged Notebook block toward its hovered target and records only one order-history checkpoint; pane pointer tracking uses pointer-ID-aware capture-phase document listeners; import preview E2E accepts locale-independent capitalization.
- Next gate: full Node tests + build + all Playwright tests on the new branch head, then verify Pages artifact/deployment and live preview. Do not mark Phase 7 complete until all are green.


## 2026-12-15 追加設計決定 — 共通3ペイン骨格の再定義

ユーザーの明示指示により、従来の「分析画面の3ペイン」およびData画面の別レイアウトを廃止し、共通骨格へ統一する。

- 最上部は厚みのないヘッダー1段のみ。
- ヘッダー直下の全作業領域を、左＝データ、中央＝分析、右＝履歴（Notebook）の3ペインにする。
- Data画面でも右ペインは履歴とし、変数Inspectorを右ペインに置かない。列の編集・詳細は左データ領域のコンテキスト領域へ統合する。
- 左データ領域に拡大／通常表示復帰ボタンを設け、全画面相当でワークシートを閲覧・編集できる。復帰時にペイン幅・スクロール・選択・解析・履歴を保持する。
- 中央領域に分析メニュー・設定・結果を置く。Data画面では探索サマリーとChart Builderを中央領域の内容として表示する。
- 右履歴領域は将来のタブ切替を見越して内部境界を分離するが、現段階ではNotebookだけを表示する。
- 旧UI_SPECIFICATION.ja.md第25節を画面配置の正本とする。第19〜24節の機能要件は維持し、位置関係だけを新骨格に適合させる。

### 実装順序（優先）
1. アプリ全体の薄いヘッダーと、ヘッダー直下の共通3ペイン・シェルを実装する。
2. Data画面の左ペインをワークシート、中央を概要／探索、右をNotebookへ再配置する。
3. 分析画面の左ペインをデータ／ワークシート、中央を分析メニュー・設定・結果、右をNotebookへ統一する。
4. 左ペイン拡大／復帰を実装し、状態保持をテストする。
5. 右ペインを将来タブ化できる独立コンテナにし、現時点ではNotebookだけを表示する。
6. 320px〜desktopのレスポンシブ、キーボード、スクリーンリーダー、永続化、E2Eを確認する。

### 新しいUI受け入れゲート
- [ ] 薄いヘッダー以外に独立したページ見出し／解析ナビゲーション行が作業領域を押し下げない。
- [ ] Data／Analysis両画面でデータ・分析・履歴の3領域が同じ順序・役割で表示される。
- [ ] データ領域拡大／復帰と状態保持が検証される。
- [ ] 履歴領域はNotebook専用の初期表示とし、将来タブ化できる。
- [ ] 既存の列サマリー、チャート、分析、Notebook、Report Builder、データ更新の機能を退行させない。
- [ ] 手動ブラウザ確認用のPagesプレビューで実際の操作が可能。

本設計決定により、旧計画の「3ペイン完了」チェックは自動的に満たされたとはみなさない。上記の共通骨格と拡大操作が実装・検証されるまでUI再設計ゲートは未完了とする。


## 2026-12-15 追記 — 共通3ペインの実装・公開検証済み

- docs/UI_SPECIFICATION.ja.md §25の共通骨格を実装。薄い全幅ヘッダー、左Data／中央Analysis／右Historyの順序をData・Analysis両画面で統一。
- Data画面の中央に分析ナビゲーションと探索機能を配置し、右にNotebookを表示。列詳細編集はデータ領域内。拡大／復帰ボタンを追加。
- E2EでData画面のヘッダー・Worksheet・履歴ホスト・拡大／復帰、Analysis画面のWorksheet・中央ナビゲーション・設定・結果・Notebook、レスポンシブ時のNotebook drawerを確認。
- CI run 49467640504 / commit 52a848b：Node tests、build、Playwright 138/138、Pages deployすべて成功。公開URL https://numero-uno-jpn.github.io/rStats-Studio/ 。
- これにより「ブラウザで操作して確認できる」段階に到達。Phase 7全体の完了を意味しない。
- 残り：実機でペイン寸法と状態保持を確認。pointer resize／Notebook drag reorderは今回の自動ゲートで直接検証していない。タッチ・スクリーンリーダーも手動QA継続。
- 次の優先順位はユーザーによるプレビュー操作とフィードバックの反映。その後にpointer／drag／アクセシビリティの未完了項目を閉じる。
