# rStats Studio — 今後の開発計画（次セッション引き継ぎ用）

更新日: 2026-12-13  
対象リポジトリ: https://github.com/numero-uno-jpn/rStats-Studio  
作業ブランチ: `work/vue3-dashboard-foundation` のみ  
PR: [#1](https://github.com/numero-uno-jpn/rStats-Studio/pull/1)（Draft・未マージ）  
基準HEAD: `16657dfdd372b5f8fc61b8deaa1b7747470f84a0`  
エンジン: `@numero-uno-jpn/rstats@1.44.0`  
公開プレビュー: https://numero-uno-jpn.github.io/rStats-Studio/

> この文書は、次の会話で作業を再開するための実行計画である。既存の `DEVELOPMENT_PLAN.md` を置き換えるものではなく、現在の実装状態に合わせて残作業を具体化する。完了済みの作業を再実装しないこと。

## 1. 現状認識

### 1.1 既に実装されている基盤

- Vue 3 + Vite の3ペイン型ダッシュボード、8言語（en / ja / zh / ko / es / de / fr / pt-BR）。
- Jspreadsheet CE 5.0.4 を Vue のライフサイクルから利用するワークシート。
- アプリケーション所有の canonical dataset、変数メタデータ、検証、リビジョン、分析履歴、ブラウザ内保存、CSV出力。
- rStats.js 1.44.0 の17エントリーポイントを対象にしたAPIカタログと、宣言ファイル由来のメタデータ生成。
- API Workbench（API Lab）：関数検索、引数入力、オプション指定、Formula/API-call言語、ネストした呼び出し、データ・列・前回結果の参照。
- 引数の型推定、オーバーロード、optional引数、rest引数への対応。GUIとFormulaの相互変換。
- 宣言情報に基づくオプション型付きコントロールと、損失のないJSONフォールバック。
- rStats.js の `format()` とlocaleオブジェクトを使ったネイティブな結果表示。アプリ側で統計結果の文章や表を再構築しない方針。
- CSV/TSV/TXT、XLSX、SAS7BDAT、XPT、SPSS SAV/ZSAV/POR、Stata DTA のreader接続。Excelシート選択と一部メタデータ保持。
- 基本的な記述統計、t検定、1要因ANOVA、ノンパラメトリック検定、相関、単回帰、度数表、探索的プロット、回帰診断。
- GitHub Pagesへの静的デプロイ。解析データは原則ブラウザ内で処理する。

### 1.2 直近で完了した作業

**Union型オプション監査は完了済み。次の作業でやり直さない。**

- 基準104ユニークフィールド（58宣言型、112 Union出現）を全件監査。
- 50フィールドを宣言型に応じた型付きGUIへ昇格。
- 残る54フィールド（27宣言型、58出現）は異種配列、nullable要素、行列/ベクトル/DataFrame代替、callback、tuple、string/object代替などの理由を明記してJSONフォールバックに維持。
- `docs/API_UNION_AUDIT.md` と `docs/API_UNION_AUDIT.generated.json` に全件と根拠を保存。
- 単体テスト、メタデータテスト、Playwrightテストを追加。
- 基準HEAD `5db8ff3f3dfa01fe06eba2d2c5c578830e66fd7d` に対し、push workflow run `48970439082` と pull_request workflow run `48970443391` がともに success。Node tests、build、browser testsを含むworkflowが成功している。

### 1.3 完了と誤認してはいけない点

- APIカタログに載っていることは、分析ワークフローとして完成・検証済みであることを意味しない。
- 宣言ファイルから引数・オプションを抽出できることは、GUIがその型を最も使いやすく編集できることを意味しない。
- 関数が例外なく実行できることは、統計結果の正しさを意味しない。
- readerを接続したことは、各形式のラベル・欠損値・日付・符号化・メタデータが正確に保持されることを意味しない。
- CIの成功は、全ての統計手法の独立検証や実運用適合性を保証しない。

## 2. 開発の最終目標

rStats.jsの公開機能を最大限活用できる、完成度の高い多言語ブラウザ統計ワークベンチにする。

1. **APIの到達可能性**：公開APIをAPI Workbenchから発見・呼び出しできる。型情報が不完全なケースにもFormulaとJSONで到達できる。
2. **GUIの使いやすさ**：利用頻度と利用者価値の高い分析は、関数名や生のJSONを知らなくても、変数選択と意味のあるオプション指定で実行できる。
3. **統計的信頼性**：各分析の入力条件、欠損値処理、出力、数値を独立した基準で検証する。
4. **結果の理解と再現性**：結果、図、警告、実行条件、データリビジョン、設定を追跡できる。
5. **データの信頼性**：インポート・編集・保存・出力で、値やメタデータを黙って壊さない。
6. **完成された操作性**：8言語、キーボード操作、狭い画面、エラー回復、アクセシビリティを含めて一貫したUIにする。
7. **MIT/静的配布の維持**：Pro依存、サーバー送信、テレメトリを導入せず、GitHub Pagesで動作させる。

「全APIを一画面の汎用JSON入力で呼べる」だけでは、製品としての完成とはしない。一方で、全関数に専用ダイアログを作ることも目的化しない。汎用API Workbenchを完全性の安全網とし、代表的な分析を専門ワークフローとして段階的に磨く。

## 3. 優先順位と実行フェーズ

以下の順で進める。各フェーズは小さな単位に分割し、実装・テスト・記録を済ませてから次へ進む。途中で失敗した場合は先に修正し、失敗を残したまま機能追加を重ねない。

### Phase 0 — 現在地の再確認とリリース品質ゲート

**最優先・次セッションの最初に実施**

1. ブランチ、HEAD、作業ツリー、PR #1の状態を確認する。
2. `HANDOFF.md`、`PROGRESS.md`、本書、`DEVELOPMENT_PLAN.md`、API監査文書を読む。
3. 基準HEAD以降に別セッションのコミットがある場合は差分を確認し、決して上書きしない。
4. 最新HEADに対するpush/PR両workflowを確認する。CI未完了なら完了を待つ。失敗時はログを読み、最小修正して再検証する。
5. `npm test`、`npm run build`、`npm run test:e2e` をローカルまたはCIで確認する。
6. APIメタデータ生成が再現可能で、生成物に予期しない差分がないことを確認する。

**完了条件**
- 作業対象HEADとブランチが明記されている。
- テスト・ビルド・ブラウザテストの最新結果が記録されている。
- 既存の未コミット変更・他セッションの変更を失っていない。
- CIの失敗があれば原因と修正を記録し、成功するまで次フェーズへ進まない。

### Phase 1 — API Workbenchの完全性・堅牢性

API WorkbenchはrStats.jsの広い機能を利用するための基盤である。専門ワークフローを増やす前に、汎用実行環境として信頼できる状態にする。

#### 1A. 宣言メタデータと実行APIの整合性
- 17エントリーポイントの宣言エクスポートと実行時エクスポートの整合性を維持する。
- 引数順序、optional、rest、オーバーロード、継承interface、inline型、default値を検証する。
- 引数・オプションの型推定不能ケースを一覧化し、誤った型のGUIを出さない。
- メタデータ生成器の再現性・差分検出・失敗時の明瞭なエラーをテストする。
- rStats.jsのバージョン更新時に差分を検知する仕組みを整える。

#### 1B. GUI / Formula / JSONの相互運用
- 同じ呼び出しをGUIとFormulaの両方で実行したとき、引数・オプション・結果が一致することをテストする。
- optional引数の未指定と明示的なnull/false/0を区別する。
- rest引数、配列、行列、DataFrame、formula、関数、ファイル、モデルオブジェクトを損失なく表現する。
- Formula parserはallowlist方式を維持し、eval/new Functionや任意のグローバル参照を導入しない。
- エラー位置、関数名、引数名を可能な範囲で特定し、修正可能なメッセージを出す。
- 前回結果やfit済みモデルを後続呼び出しに渡す場合、オブジェクト同一性・内部構造を壊さない。

#### 1C. 入力コントロールの品質

**進捗（2026-12-13）**

- Record編集のprototype-sensitive key対策、およびFormula AST→GUIのJSON互換値判定を修正済み。
- 文字列/真偽値/null/有限数値をplain JSON literalとして扱う。GUI→Formula→GUIでnested __proto__ keyを保持するPlaywright回帰テストを追加。
- Push run 48999882328 と PR run 48999886388 はともに成功（push側はPages deployまで成功）。
- 完了: nullable null・numeric zero・boolean falseのGUI→Formula→GUI往復、および不正JSON→修正JSONのエラー復旧をPlaywrightで検証。Push run 49001834442 / PR run 49001841407 とも成功。
- 完了: 数値/文字列配列の追加・編集・削除・Formula往復を検証。数値配列の空欄編集時に表示値が実データとずれる問題をblur時の復元で修正。Push run 49004132631 / PR run 49004137740 とも成功。
- 完了: GLM linkのJSON fallbackで不正入力→有効値修正→error解消→Formula往復を検証。配列の追加/編集/削除/空欄復元も検証。Push run 49004983177 / PR run 49004987771 とも成功。
- 最終確認: DataFrame/formula/callback/file/model argument controlsと、未対応型のJSON/Formula fallback境界を確認してPhase 1Cを閉じる。

- 型付きコントロールが実際の宣言契約を満たすことをテストする。
- vector/matrix/DataFrame/formula/callback/file/model bindingを、利用価値の高い順に専用化する。
- JSONフォールバックは常に残し、未知の型や複雑な値を入力不能にしない。
- default値を勝手に入力値へ変換しない。未指定とdefault適用の意味を維持する。
- 長い引数リスト、オーバーロード選択、エラー表示の操作性を改善する。

**完了条件**
- 代表的な型・オーバーロードのGUI/Formula往復テストがある。
- APIカタログ上の関数が汎用経路で呼び出せ、失敗時は説明可能なエラーになる。
- 任意コード実行経路が存在しない。
- 型メタデータの生成・検証テストがCIで成功する。

### Phase 2 — 専門分析ワークフローの拡充

APIの数を増やすだけでなく、研究者が自然な順序で使える分析画面を追加する。各ワークフローは共通の入力検証、rStats.js adapter、結果表示、履歴保存の仕組みを利用する。

**実装優先順位**

1. 記述統計・分布：分位点、要約、分布適合、正規性、外れ値、欠損状況。
2. 基本検定の拡充：1標本・対応あり・独立2群、比率・カテゴリ検定、信頼区間、等価性検定。
3. 多重比較・効果量・検出力：Tukey、Games–Howell、Dunn等、効果量、事前検出力・サンプルサイズ。
4. 回帰の拡充：重回帰、ロジスティック等のGLM、頑健回帰、モデル比較、影響診断。
5. 反復測定・混合モデル：対応構造、ランダム効果、共分散構造、モデル比較。
6. 生存時間解析：Kaplan–Meier、群間比較、Cox、比例ハザード診断、RMST。
7. メタ解析：固定/ランダム効果、異質性、予測区間、サブグループ、メタ回帰、ファンネル/バイアス診断。
8. 多変量解析：PCA、判別、MANOVA、相関/共分散構造、クラスタリング。
9. 時系列：分解、ARIMA/自動ARIMA、ETS、予測、残差診断。
10. その他の公開API：因果推論、管理図、ROC/診断精度、Bland–Altman、その他のplot data関数。

順序はrStats.jsの実際の公開APIと実装成熟度を確認して調整してよい。依存する入力構造や統計検証が不十分なら、先に基盤を整える。

各分析で必須の作業：
- 変数選択UIと型・尺度に応じた入力制約。
- 必須/任意引数、オプション、既定値、欠損値処理の明示。
- サンプル数・群構造・イベント数などの前提チェック。
- rStats.jsの公開関数を呼ぶ薄いadapter。
- 結果オブジェクトとネイティブformat出力の両方を保持。
- 適切な図・診断・警告・解釈上の注意。
- 実行条件とデータリビジョンを履歴に保存。
- 正常・境界・不正入力のテスト。

**完了条件**
- 優先度の高い分析群が専用GUIで実行できる。
- それぞれに独立参照値との数値検証がある。
- 未実装・未検証の機能はUI上で完成済みと誤認させない。
- API Workbenchの汎用実行経路も引き続き動作する。

### Phase 3 — 結果表示と可視化

- rStats.js `format()` の出力をそのまま表示する方針を維持する。文言・見出し・表構造・統計用語をStudio独自に再解釈しない。
- 元の結果オブジェクトを保持し、数値の再計算やformat文字列のパースでデータを取り出さない。
- fit済みモデル、summary、係数、信頼区間、予測、残差、診断、警告を適切に探索できる結果ビューを追加する。
- rStats.js `/plot` が返すplot dataを優先して利用し、Observable Plotは描画レイヤーとして用いる。
- 対応候補：分布/QQ、回帰診断、Kaplan–Meier、生存診断、forest、funnel、時系列/予測、管理図、ROC、Bland–Altman、多変量。
- 図に軸ラベル、単位、凡例、群名、信頼区間、欠損や除外情報を明示する。
- 表や図のコピー・画像/CSV/JSON出力を、ライセンスとブラウザ能力の範囲で追加する。
- 小画面・長いラベル・多数カテゴリ・極端な値で表示崩れを確認する。

**完了条件**
- 主要な分析結果が単なる文字列表示だけでなく、必要に応じて表・図・モデル詳細を備える。
- 描画値が元の結果オブジェクトまたはrStats.js plot dataに由来し、アプリ内で独自に統計量を再計算しない。
- 数値と図の整合性をテストする。

### Phase 4 — インポート・データ品質・エクスポート

現状はreader接続が進んでいるが、実ファイルでの忠実性検証が必要。

#### 4A. 形式別fixture
CSV/TSV/TXT、XLSX、SAS7BDAT、XPT、SAV、ZSAV、POR、DTAの代表的なfixtureを用意する。利用許諾・個人情報を確認した小さな合成データを優先する。

#### 4B. 検証項目
- 文字コード、日本語、BOM、改行、delimiter、quoted field、escaped quote。
- 日付/時刻、数値書式、桁区切り、欠損値、ユーザー定義欠損、tagged missing。
- 変数ラベル、値ラベル、factor levels、format、測定水準、行名。
- Excelの複数sheet、空行/空列、セル型、式セルの扱い。
- 読み込み警告、unsupported型、切り捨て・変換の検知。
- 読み込み前後の行数・列数・値・メタデータ比較。

#### 4C. Export / project
- CSV出力のround-tripと引用符・改行・文字コードを検証。
- 可能な形式で変数ラベル等のメタデータをJSON sidecarまたはproject形式に保持。
- XLSX等のwriterは、rStats.jsに存在しない場合、ライセンス・保守性・ブラウザ互換性を評価してから別途採用判断する。readerがあるだけでwriter対応を謳わない。
- 大容量データのメモリ使用量、進捗表示、キャンセル、エラー時の復旧を検討する。

**完了条件**
- サポートを表示する全形式についてfixtureテストがある。
- 失われるメタデータ・変換される値をユーザーに明示する。
- 対応していないwriterをサポート済みと表示しない。

### Phase 5 — ワークシートとデータ操作の実用性

- セル編集、行/列追加削除、列名変更、並べ替え、filter、selection range、copy/paste、undo/redoの実挙動を確認。
- Jspreadsheetの表示順・sort/filter後の行indexとcanonical datasetのrow IDの対応を検証する。
- 選択範囲の要約が画面上の選択セルと一致する。
- 編集時にdataset revisionが更新され、古い分析結果がstaleと判定される。
- 空文字、null、missing、0、文字列"0"、日付、先頭ゼロ付きIDを区別する。
- 大規模データのスクロール・編集・再描画性能を測定する。
- Jspreadsheet CE 5.0.4の機能境界を守り、Pro専用機能を誤って露出しない。

**完了条件**
- 主要なworksheet操作にPlaywrightテストがある。
- sort/filter後もデータ・行ID・選択範囲・分析対象が一致する。
- 編集内容が解析・保存・出力に一貫して反映される。

### Phase 6 — プロジェクト保存・再現性

- 現在のlocalStorage保存が対象とする規模と制限を明記する。
- 大きなデータセットを扱う場合はIndexedDB等への移行を検討する。
- Project形式にdataset、variable metadata、import metadata、analysis specification、結果参照、locale、アプリ/エンジンversionを保存する。
- Save/Open/Save As/重複/削除/破損ファイル/旧versionのmigrationを実装・テストする。
- analysis recordはdataset revision、関数、引数、options、rStats.js version、実行日時を保持する。
- 保存は明示操作とし、ブラウザストレージはバックアップではないことを説明する。
- 同じデータと設定で再実行できること、乱数seedが関係する分析ではseedを記録・復元できることを検証する。

**完了条件**
- ブラウザを閉じて再度開いてもprojectを復元できる。
- 破損・旧形式・容量超過時にデータを黙って失わない。
- analysis recordから入力条件と使用バージョンを確認できる。

### Phase 7 — 多言語・アクセシビリティ・UI品質

- 8 localeすべての翻訳キー完全性を自動検査する。
- UIラベル、validation、dialog、tooltip、worksheet、API Workbench、分析結果周辺、アクセシブルネームを翻訳する。
- 長いドイツ語/フランス語/ポルトガル語文字列、CJK、数値/日付のlocale表示でレイアウトを確認する。
- キーボードのみで主要ワークフローを完了できるようにする。
- focus表示、dialog focus trap、screen reader向けlabel/live region、見出し階層、コントラスト、色以外の状態表現、reduced motionを確認する。
- デジタル庁デザインシステム・アクセシビリティ指針を参考にしつつ、統計表の可読性を損なう過度な文字サイズ制約は避ける。
- desktop/tablet/mobileで3ペイン、worksheet、API Workbench、結果画面を検証する。

**完了条件**
- 翻訳漏れテストが通る。
- 主要操作がキーボードと狭い画面で利用できる。
- 色・hoverだけに依存する操作や意味づけがない。

### Phase 8 — セキュリティ・ライセンス・公開準備

- 依存関係を正確にpinし、npm audit結果と対応判断を記録する。
- MITライセンス、THIRD_PARTY_NOTICES、Jspreadsheet CE境界を再確認する。
- imported data、cell text、variable labels、Formula入力をすべてuntrustedとして扱う。
- XSS、unsafe HTML、任意コード実行、prototype pollution、危険なURL/ファイル処理を確認する。
- ブラウザ外へのデータ送信がないことをnetwork監査で確認する。テレメトリや分析データ送信を追加しない。
- GitHub Pagesのbase path、refresh、asset path、404、deploy workflowを確認する。
- README、利用上の注意、対応形式、統計検証範囲、既知制限、プライバシー説明を最新化する。
- 医療判断に使用できる検証済み医療機器であるかのような表現をしない。

**完了条件**
- license/privacy/security checklistを満たす。
- clean installからbuild・test・deployまで再現できる。
- 公開機能と未検証機能の境界が文書・UIで明確。
- PRレビュー後にユーザーの明示許可を得て初めてmergeする。

## 4. 統計的検証の標準

すべての専門分析は、最低限以下を満たすまで「完成」と表示しない。

1. 入力契約：変数型、尺度、群構造、必須条件、除外条件を定義。
2. 欠損値：listwise/pairwise/手法固有の扱いを確認し、解析対象nを報告。
3. 独立基準：信頼できる文献・手計算・別実装・公開例の少なくとも1つと照合。可能なら複数。
4. 境界例：小標本、同値、ゼロ分散、極端値、非有限値、不均衡、完全分離、特異行列など手法固有の例。
5. 失敗例：不正入力に対して黙って誤計算せず、明確なエラー/警告。
6. 精度：許容誤差と数値差の理由を記録。p値を0と表示しない。
7. 報告：推定量、SE/CI、検定統計量、自由度、p値、効果量、解析n、手法variantを適切に提示。
8. 再現性：入力データrevision、関数、引数、options、seed、engine versionを保存。

Rとの一致を無条件に正解としない。rStats.jsが数学的に正しい仕様を採用している場合は、他ソフトの実装差を明記して判断する。

## 5. 作業運用ルール

- 作業ブランチは `work/vue3-dashboard-foundation` のみ。mainにcommit/pushしない。
- PR #1はDraftのまま維持し、ユーザーの明示許可なしにready化・mergeしない。
- 他セッションの作業が同時進行している可能性を常に考慮し、着手前に最新HEADと差分を確認する。古いHEADを基準に強制pushしない。
- 小さく独立した単位で実装し、各単位でテスト・buildを実施する。
- CIはpushとpull_requestの両方を確認する。片方の成功だけで両方成功と報告しない。
- 失敗したテストを削除・弱体化して通すのではなく、期待値・実装・テストfixtureのどこが誤りか調査する。
- rStats.jsの処理をアプリ側で再実装しない。統計計算・format・plot dataは原則rStats.jsを利用する。
- 依存関係・ライセンス・プライバシー方針を壊さない。
- 一段落ごとに `PROGRESS.md` と `HANDOFF.md` を更新する。大きな設計判断は `DEVELOPMENT_PLAN.md` に反映する。
- 作業終了時には、commit SHA、変更ファイル、実施テスト、CI run ID、残課題、次の具体的ステップを記録する。

## 6. 次セッションの開始指示

次の会話では、まず以下を実行する。

1. GitHubで `work/vue3-dashboard-foundation` の最新HEADとPR #1のhead SHAを確認する。基準HEADはこの文書の値だが、別セッションが進めていれば最新HEADを優先する。
2. 最新HEADに対するpush/PR workflowを確認する。基準HEADのrun `48970439082` と `48970443391` は成功済みだが、次セッション時点の最新状態を必ず確認する。
3. `HANDOFF.md` と `PROGRESS.md` の最新追記を読み、本書より新しい作業内容があれば本書の前提を更新する。
4. Phase 0の品質ゲートを終えたら、**Phase 1A（宣言メタデータと実行APIの整合性）**から着手する。既に完了している項目はテスト・証拠を確認したうえでスキップする。
5. 各小単位で実装→単体テスト→build→必要なPlaywrightテスト→checkpoint更新を繰り返す。トークン切れや会話終了に備え、常に次回再開できる状態を保つ。

**最初の具体的な成果物**：API Workbenchについて、宣言型から実行時引数までの未検証箇所を一覧化し、優先順位をつけたうえで、最初の代表ケース（overload + optional/rest + nested Formula）をGUI/Formula双方から実行する回帰テストを整備する。

## 7. 最終リリース判定チェックリスト

- [ ] 全APIを汎用API Workbench経由で発見・呼び出せるか、未対応理由が明示されている。
- [ ] 主要分析群が専用GUIで実行でき、独立した統計検証を通過している。
- [ ] GUI/Formula/JSONで入力の意味が一致し、モデルオブジェクト連携が壊れない。
- [ ] 主要結果がネイティブformat、必要な表・図、診断、警告、再現情報を備える。
- [ ] 対応を謳う全import形式にfixtureベースの値・メタデータ検証がある。
- [ ] worksheetの編集・sort/filter・選択範囲がcanonical datasetと一致する。
- [ ] projectの保存・復元・migration・破損対応が検証されている。
- [ ] 8言語の翻訳完全性と主要アクセシビリティ要件を満たす。
- [ ] privacy/security/license/CE境界を確認済み。
- [ ] clean install、Node tests、production build、Playwright、Pages deployが成功。
- [ ] README、DEVELOPMENT_PLAN、PROGRESS、HANDOFF、既知制限が現状と一致する。
- [ ] Draft PRのレビュー内容を確認し、ユーザーの明示許可を得てから公開・mergeする。

---

**完成の定義**：APIカタログの網羅率やGUIコントロール数ではなく、主要な研究ワークフローを正確に・再現可能に・理解可能に実行でき、データを安全に扱い、未検証範囲を誤認させない状態を完成とする。

## Phase 1B 追加検証チェックポイント（2026-12-13）

- Formula object literal の `__proto__` / `constructor` / `prototype` キーを own data property として保持し、prototype pollution を起こさない回帰テストを追加。
- `confint(lm(...))` の入れ子モデル実行について、NodeとPlaywrightで検証。`confint(result)` と同じ結果になることも確認する。
- コードHEAD `78ca018f02a239ba12a445cd0b52f1193f159ed6` のPush run `48996392448` はNode tests / build / Playwright / Pages deployすべて成功。PR run `48996397606` はNode tests / build / Playwright成功。
- PR head `3a3b284702ad1b787690372f21156ab90502597b` はUI仕様書追加のみで、コード差分なし。
- 次はPhase 1C: 型付き入力コントロールの初期値・未指定値・null/false/0・配列・JSON fallback・不正入力を監査する。


## Phase 2.1 進捗更新 — 記述統計UI (2026-12-13)

- 記述統計の要約値をワークシート下部に拡張表示し、Descriptives解析でも欠損・無効値の件数を保持する。
- 8言語の指標名、150,000件の大規模列テスト、欠損数・外れ値候補の単体テスト、日英表示のPlaywrightテストを追加。
- Tukey 1.5×IQR fenceによる値は「外れ値候補」であり、正式な外れ値検定とは区別する。
- HEAD 16657dfdd372b5f8fc61b8deaa1b7747470f84a0: Push run 49026239182 はbuild / Node / Playwright / Pages deploy成功。PR run 49026243680 はbuild / Node / Playwright成功。
- Phase 2優先度1の残作業: Shapiro–Wilk等の正規性検定、分布適合・診断、解釈上の注意。次はShapiro–Wilkを独立参照値で検証し、8言語対応のUIへ追加。

 
## Phase 2.1 実装記録 — 正規性・分布診断 (2026-12-13)

- Shapiro–Wilkをワークシート要約と専用Descriptives解析に統合。標本数3～5,000件、定数データのガードを追加し、SciPy参照fixtureを検証する単体テストを追加。
- p値は0.001未満を「<0.001」と表示し、極小値を0.0000と誤表示しない。小数点はlocaleに従う。
- 密度曲線に標本平均・標本SDによる正規参照曲線（破線）を追加。rStats.jsのdnormを使う。これは形式的な分布適合検定ではない。
- density / ECDF / Q-QはrStats.js plot data APIを使用。正規参照曲線のON/OFF、日英表示をE2Eで検証。
- 8言語の翻訳を追加し、完全性テスト対象に含めた。
- 公開API確認の結果、rStats.js 1.44.0にはdistSummaryと各分布関数はあるが、一般的な標本分布fit推定関数はない。分布適合を完了扱いにせず、必要なら別途検証した推定法を実装する。
- HEAD `f5998547eca9161ffa3bc9cce40b11df61e04817`。Push run `49028336885` queued、PR run `49028341079` pending（記録時点）。次はこのHEADの両CI結果を確定させる。

 
## Phase 2.1 進捗 — 代表的な分布の最尤推定

- Descriptivesに正規・指数・対数正規分布の最尤推定を追加。パラメータ、logLik、AIC、BICを表示する。
- 正規分布は平均・母分散MLE、指数分布はrate=1/mean、対数正規分布はlog変換後の平均・母分散MLE。logLikはrStats.jsの密度関数で計算。
- 指数はx>=0、対数正規はx>0の支持域を検証。標本数不足、尺度0、支持域外、非有限尤度は計算不可として表示する。
- SciPy参照fixture、境界・欠損・invalidのテストを追加。8言語翻訳とDescriptives E2Eも追加。
- AIC/BICは候補間の相対比較であり適合の証明ではない。正式な適合度検定、推定パラメータ補正済みKS、Weibull/Gamma等は未実装。
- コードHEAD 96fb1884de4f2700e46bec80838052876f035ba8。CIは未確認。前HEAD d206e95e6f06ff0631454bf7f347c6fc1d73bac9のPush/PR両workflowは成功。


## Phase 2.1 追記 — 正規性検定スイートの完了と次の外れ値検定

- Shapiro–Wilk、Lilliefors、Cramér–von Mises、Shapiro–FranciaをDescriptivesとワークシートに統合。標本数の適用範囲、定数データ、欠損・無効値を個別に処理する。
- p値だけでなく統計量、解析n、欠損数、無効値数を表示する。エンジンが返す近似計算の警告を隠さない。
- 正規性検定は帰無仮説を棄却できないことが正規性の証明ではない。複数検定のp値を合算しない。Q-Qプロットと研究背景を併せて判断する。
- 次の優先タスクはGrubbsの単一外れ値検定。rStats.jsの公開tests.grubbsTestを利用し、StudioではtwoSided=trueを明示する。n>=3、非定数データ、有限値を前提チェックし、G/U統計量、p値、どの端の値を検定したかを表示する。
- Grubbs検定は正規母集団を仮定し、一度に1つの外れ値だけを検定する。繰り返し適用は多重性を生じるため、反復除外の自動機能は追加しない。Tukey 1.5×IQRの外れ値候補数とは明確に区別する。
- Grubbsの独立参照値、境界・定数・欠損・無効値テスト、8言語の注意書き、Playwrightを追加してから次の統計ワークフローへ進む。
- CI checkpoint: code HEAD 1b3df4b47370b00191c939266abff5e9c7333b0c。Push run 49030321849 success。PR run 49030326410 はARIMA xreg E2E 1件が60秒timeout（他71件pass）でfailure。新しいcommitで再実行し、偶発性か再現性かを確認する。


## Phase 2.1 追記 — Grubbs単一外れ値検定の実装完了

- DescriptivesにGrubbs単一外れ値検定を追加。Studioは両側検定を明示し、G/U統計量、p値、対象となった極端値、解析n/欠損/無効数を表示する。
- n>=3、有限値、非定数データを検証。Tukey fenceによる外れ値候補数と、仮説検定としてのGrubbs結果は別表示にする。
- 正規母集団の仮定と一度に1件だけを検定する制約、繰り返し検定時の多重性を8言語で説明する。
- 独立Student-t参照値と境界テストを追加。Push/PRの両CI成功を確認したコードHEADは7520b81a6ed53fd9b9c8d5abae90bbac2a5ca82e（Push 49031212058、PR 49031217313）。
- Phase 2.1の次の作業: 欠損状況の可視化、分布診断の限界・結果表示を確認し、Normal/Exponential/Log-normal以外のfitや正式GOF検定を未実装として明示する。これらの完成条件を満たしたらPhase 2.2の基本検定に進む。


## Phase 2.1 完了チェックポイント — 欠損状況と空列

- Descriptivesに有効・欠損・無効の割合を示す積み上げバーを追加。凡例には件数を表示し、aria-labelも付ける。
- 有効な数値がない列でも解析を継続し、統計量をnull（UIではダッシュ）とする。n=0の平均や分散を0と誤表示しない。
- 全欠損・全無効の要約、分布fit、正規性検定、Grubbs検定の境界をテストする。
- 8言語翻訳とE2Eを更新。最終コードHEAD 59c1a64e6051558f0bdd5014ba96172ecfd9833dのPush/PR両CI成功（49032211902 / 49032217360）。
- 次のPhase 2.2はt検定。1標本、独立2群（Welch/等分散）、対応ありを実装し、mu、alternative、信頼区間水準、欠損ペア処理をGUIから指定可能にする。rStats.js tTestの公開APIを使い、SciPy独立参照値で各モードを検証する。


## Phase 6.7 — dataset audit history

- Append-only dataset audit events are now integrated with the canonical dataset transition path, separately from Undo/Redo snapshots.
- Recorded event classes: cell changes, row/column add/remove, variable metadata changes, row/column order changes, dataset replacement, data import, project import, Undo and Redo.
- The project schema v1 envelope optionally stores `datasetAudit`; older files without it remain compatible and initialize an empty audit log.
- The Data workspace exposes the latest 20 events and bounded detail rows. This is a local, editable project history, not a tamper-proof or regulated audit system.
- Audit entries are bounded (5,000 entries; 10,000 detailed changes per entry) and malformed project audit data is rejected.
- Tests cover scoped diffs, variable rename behavior, project round-trip/validation, all eight locales, Undo/Redo, and project import.
- PR workflow `49085799521` passed all 87 Playwright tests on code head `64c77c9740723231085d3f9d50b6827cedfc5a57`. Push workflow `49085796648` is still queued; deployment remains pending.
- Next: verify Push CI and Pages deployment, then implement and validate CSV/TSV/SVG/PNG/PDF export fidelity.


## Phase 6.8 — CSV/TSV書き出し

- データ画面からUTF-8 BOM付きCSVおよびTSVを書き出せるようにする。改行はCRLFとする。
- 区切り文字、二重引用符、CR/LFを正しくエスケープし、NULLは空セル、数値はロケール依存の桁区切りを加えずに出力する。
- 文字列セルの前後空白を読み込み時に保持する。数値セルのみ前後空白を除去して数値変換する。
- CSV/TSVはセル値の交換形式であり、変数ラベル・尺度水準・宣言型などのStudioメタデータは保持しない。完全なプロジェクト復元にはバージョン付きプロジェクト形式を使う。
- 単体テストでタブ・カンマ・引用符・改行・NULL・0・数値・前後空白を検証し、E2EでCSV/TSVのダウンロードを検証する。
- 次はCIを確定後、SVG/PNGグラフ出力と印刷/PDFレポートへ進む。


## Phase 6.9 — グラフのSVG/PNG出力

- SVG出力時に名前空間・寸法を明示し、表示に必要な計算済みスタイルをインライン化して、アプリ外でも見た目を維持する。
- 2倍解像度のPNG出力を追加する。PNGは白背景、SVGはベクター形式として利用できる。
- 8言語にSVG/PNG出力名とPNG変換失敗時のメッセージを追加する。
- E2EでPNGファイル名とPNGシグネチャを確認する。
- 次は印刷向け解析レポートとブラウザの「印刷／PDFとして保存」を実装する。PDF/UAやタグ付きPDFへの適合は、実際に検証するまで表明しない。


## Phase 6.10 — 印刷・PDF保存

- 解析結果パネルに「印刷／PDF保存」操作を追加。ブラウザの印刷ダイアログを開き、保存先で「PDFとして保存」を選ぶ方式とする。サーバー側PDF生成や独自PDFエンジンは追加しない。
- 印刷時はナビゲーションや操作ボタンを隠し、現在の解析結果・計算エンジンとデータ版の来歴・表・SVGグラフを印刷対象にする。画面用カード装飾を外し、余白と改ページ規則を設定する。
- 8言語のボタン表示を追加。E2Eで印刷操作とprint media時の表示対象を検証する。
- ブラウザ生成PDFであり、タグ付きPDF、PDF/UA、アクセシビリティ適合を保証しない。
- 次は最新CIとPagesデプロイを確認し、長い解析結果・複数ページ表・グラフの改ページを検証する。


## Phase 6.8–6.10 CI確認と次段階

- 最終コードHEAD: ad49c18b7d275b3a5b6064f0bbb0317b8d4cc80b。
- PR workflow 49087760149 はNode/API検査・本番ビルド・Playwrightを含め成功。
- Push workflow 49087755565 は成功し、GitHub Pagesのartifact作成とdeploy-pagesも成功。
- CSV/TSVのBOM・区切り文字、PNGのシグネチャとファイル名、印刷操作、print media時の表示範囲をE2Eで確認。
- PR #1 はDraftのまま。マージしていない。
- 次は長い解析結果、横幅の広い表、診断SVGの複数ページ印刷を検証する。解析記録に保持される範囲で、印刷レポートにデータセット名と解析条件の要約を加える。その後、解析カタログの網羅性へ進む。


## Phase 6.11 — 印刷レポートの入力データ来歴

- 解析時に保存した不変の入力スナップショットから、データセット名、使用行数、使用変数名・ラベルを印刷レポートに表示する。
- 有効な入力スナップショットがない場合は表示しない。現在のワークシートを代用して古い解析の入力であるかのように表示することはしない。
- 8言語対応とE2Eを追加。
- 次は長い結果、横幅の広い表、診断SVGの印刷改ページを確認する。


## Phase 6.11 CI結果と次段階

- 最終コードHEAD 8fa3b19141141d071157b2b67dfe4ee57f809781について、PR workflow 49088940112 と Push workflow 49088935583 が両方成功。
- Node/API検査、本番ビルド、ブラウザE2E、Pages artifact作成、deploy-pagesまで成功。
- 入力スナップショット要約とエンジン来歴パネルを別々に検証するようE2Eを修正し、成功を確認。
- PR #1 はDraftのまま。マージしていない。
- 次はブラウザで実際にPDFを生成するE2Eを追加し、複数ページの印刷改ページを検証する。その後、解析カタログの網羅性に戻る。


## Phase 6.12 — PDF実生成と複数ページ印刷

- 印刷時の結果パネルをabsolute配置から通常フローに変更。解析オプション側を隠し、長い結果が複数ページに分割されるようにする。
- 表ヘッダーの繰り返し、表行の分割抑制、整形済み出力のwidow/orphan制御を追加。
- E2Eで180行の印刷用データを追加し、Chromiumのpage.pdf()で実際にA4 PDFを生成。PDFシグネチャと複数ページであることを検証する。
- CI完了までは未完了として扱う。


## Phase 6.12 — 複数ページPDFの検証完了

- 最終コードHEAD 7014910c5fdda6121e23989f466a45ed2fda195eについて、PR workflow 49089914664 と Push workflow 49089911548 が成功。Pagesデプロイも成功。
- E2EでChromiumのpage.pdf()からA4 PDFを実際に生成し、PDFシグネチャと複数ページを確認。後続テストの前に印刷用fixtureを削除する。
- 印刷時は通常フローで結果パネルを配置し、解析オプションを隠す。表ヘッダーの繰り返し、行分割抑制、widow/orphan制御を追加。
- PR #1 はDraftのまま。マージしていない。
- 次は解析カタログの網羅性監査へ戻る。各手法の実行可否、GUIオプション、標本数・境界ガード、結果表示、8言語対応を端から確認する。


## Phase 2.2 — 解析カタログの網羅性監査

- 全カテゴリ・全解析手法のラベルが8言語で解決されること、手法IDが一意であること、各検索語で該当手法が検索できることをテストする。
- Frequenciesは計算処理と単体テストは存在したが、専用の構造化テーブルがなかった。カテゴリ・件数・割合・有効n・欠損数を表示する表を追加し、割合の分母は欠損を除いた有効数とする。
- 2カテゴリのサンプルデータについて、行数と50%の割合をE2Eで検証する。
- 次は残る解析手法の結果表示とGUIオプションを確認し、汎用フォーマッタだけに依存する手法を優先する。


## Phase 2.2 解析カタログ監査チェックポイント

- 最終コードHEAD 708d78c21c17b9ea7b0b98575da87eb709619ec9について、PR workflow 49090976940 と Push workflow 49090972328 が成功。Pagesデプロイも成功。
- 全カテゴリ・手法ラベルの8言語対応、手法IDの一意性、全検索語からの検索可能性をテスト。
- Frequenciesにカテゴリ・件数・割合の構造化テーブルと、有効数・欠損数の表示を追加。Control/Treatment、n=24、各50%をE2Eで確認。
- PR #1 はDraftのまま。マージしていない。
- 次は汎用フォーマッタに依存する結果表示を洗い出し、各手法のGUIオプションと入力検証を順番に確認する。


## 2026-12-13 追加チェックポイント — 生存時間解析・Cox回帰

- Kaplan–Meier要約表: 層、対象数、イベント数、中央値、中央値の信頼区間、制限平均生存時間、エンジン警告を表示する。
- 生存曲線変換とCox回帰オプションのNotebook保存・再読み込み復元をE2Eで検証する。
- Coxのglobal PH testラベル欠落を修正し、8言語に翻訳を追加する。
- Coxの信頼区間ラベルはユーザー指定の信頼水準を表示する。meta-regressionの既存ラベルを変えないよう、Cox専用翻訳キーを用いる。
- rStats.jsが推定・検定・信頼区間を計算し、Studioは返却値を表示するだけとする。
- 次の実施順: 最新HEADのPush/PR CIを確認 → Cox信頼水準ラベルの90% E2Eを確認 → GLM等の構造化結果とNotebook再現性の監査。


## 2026-12-13 追加 — 生存曲線の群間比較

- 群変数が選択されている場合、rStats.js の `survdiff(time, status, group, { rho })` を呼び出す。
- `rho=0` をログランク検定、`rho=1` を Peto–Peto 修正 Gehan–Wilcoxon 検定、その他の有限値を Harrington–Fleming G-rho 検定として表示する。
- 群別の対象数・観測イベント数・期待イベント数、カイ二乗統計量、自由度、p値、警告はすべて rStats.js の返却値を使う。
- Notebook の旧記録に `survivalRho` がない場合は 0 として再実行する。
- 結果テキストのコピーにも群間比較を含め、8言語で表示する。
- 次の順序: CI確認 → 層別G-rho比較の実装可否確認 → Cox調整生存曲線のGUI → 生存解析の保存・再実行監査 → GLM監査。


## 2026-12-13 追加 — Cox調整生存曲線

- Cox式が右打ち切りデータで、`strata()`・`cluster()`・計数過程Surv形式を含まない場合、rStats.js `survfitCoxph(fit, { confInt })` を実行する。
- 第1段階ではエンジン既定の平均共変量プロファイル1本を表示する。推定値・信頼区間・リスク数・イベント/打ち切り数・中央値はすべてエンジン返却値を使う。
- Studio側は描画用データ構造への変換のみ行い、統計計算を実装しない。
- 未対応の式ではCox回帰自体は成功させ、調整曲線が未対応である理由を表示する。
- 次: CI確認 → `newdata` 複数プロファイル指定 → `survfit` 全オプションGUIとNotebook保存/復元 → GLM監査。
- `survdiff` は現時点で `rho` のみ対応し、層別比較オプションはない。未対応機能をGUIで擬似実装しない。


## 2026-12-13 追加 — survfit全オプションGUI

- `stype`、`ctype`、`robust`、`rmean`、`confType`、`confInt`、`scale` をGUIから指定可能にする。
- start時刻、subject ID、case weight の各列を任意指定できるようにし、型・欠損・start < stop・weight >= 0 を検証する。
- 旧Notebook記録に新しい設定がない場合は初期値で再実行できること。
- start/weights使用時は現行survdiff APIでは群間比較できないため、比較を抑止して理由を表示する。
- 次: CI確認 → Cox調整曲線のnewdataプロファイル指定 → 生存時間解析の全API/再現性監査 → GLM。


### 検証結果と次の作業

- survfit全オプションGUIのPush CI `49105233011` とPR CI `49105236521` は、単体テスト・ビルド・Playwrightとも成功。Push側のPagesデプロイも成功。
- 次はCox調整生存曲線に `newdata` の複数プロファイル指定を追加する。プロファイルごとの曲線は `survfitCoxph` の返却値を表示し、統計計算は実装しない。


## 2026-12-13 追加 — Cox調整生存曲線の複数プロファイル

- `survfitCoxph` の全オプション `newdata`、`confType`、`confInt`、`times` をGUI化する。
- Cox式の右辺にある共変量を抽出し、数値変数は数値入力、カテゴリ変数は既存水準の選択でプロファイルを作成する。最大8プロファイル。未指定時はエンジン既定の平均共変量曲線。
- `times` 指定時はエンジン返却の `at` データを描画する。中央値はエンジンの全曲線結果を表示する。
- `strata()`、`cluster()`、`offset()`、計数過程Surv式はrStats.jsの非対応条件として説明し、Studioで代替計算しない。
- E2Eで複数プロファイル、90%信頼区間、評価時刻、Notebook保存、8言語を確認。Push/PR CIとPagesデプロイ成功。
- 次: 生存時間解析APIカタログを全件監査し、特に `cuminc` 等の競合リスク機能と多状態機能を調査。対応APIがあればUI・検証・結果表示・Notebook再現性を実装。その後GLMへ。


## 追加実装記録（2026-12-13）

GLMの詳細オプションと統計チャートを拡張した。詳細は `PROGRESS.md` と `HANDOFF.md` を参照。

- GLM：weights / offset / naAction / contrasts / levels / start / epsilon / maxit、quasi、negative.binomial、power link。
- 測定法比較：Bland–Altman（rStats.jsの統計APIとplot-data APIを使用）。
- 品質管理：個別値Shewhart、CUSUM、EWMA（rStats.jsの計算APIとplot-data APIを使用）。
- 8言語のUIラベルとE2Eテストを追加。
- 親コミット `cf726ab9` のPush CI・PR CI・Pages deployは成功。GLM linkのユーザー選択を保持する小修正後の最新コミットは再CI中。

### 次の実装

1. `glmConfint` による係数のプロファイル尤度信頼区間、`glmAnova` による逸脱度分析表を追加。
2. サブグループ対応のX-bar/R/S管理図とp/np/c/u属性管理図を追加。
3. ROC・較正・分布・多変量など、残るrStats.jsのplot-data APIを監査して統計的価値の高いものから統合。
4. Notebookのスナップショット／再実行と8言語表示を新機能について検証する。


## 追加実装記録（2026-12-13・GLM推測統計）

- rStats.jsの `glmConfint` を用いたプロファイル尤度信頼区間を追加。信頼水準とLRT/Raoを選択可能。
- rStats.jsの `glmAnova` を用いた逐次逸脱度分析表を追加。検定方法と既知分散を指定可能。
- 係数表への信頼区間列、独立した逸脱度分析表、8言語ラベル、E2Eテストを追加。
- コミット `32d8fe32` のnpm test・本番ビルド・Playwright・Push/PR CI・Pages deployはすべて成功。

### 次の作業

1. サブグループ対応のX-bar/R/S管理図とp/np/c/u属性管理図。
2. qccの既知σ・手動管理限界・確率管理限界・新データ監視オプション。
3. ROC/較正、残差診断、分布、多変量チャートのplot-data API監査と統合。
4. GLM推測統計と管理図のNotebook保存・再実行、および8言語検証。


## 追加実装記録（2026-12-13・サブグループ管理図）

- 個別値Shewhartに加えて、サブグループX-bar/R/S、属性p/np/c/u管理図、個別値g管理図を追加。
- p/npでは0/1データからの不適合数集計、またはサイズ変数を伴う集計済み不適合数を扱う。uではサイズ・曝露量変数を指定可能。
- qccの標準偏差推定法、既知σ、手動管理限界、確率管理限界、連続点ルール、移動範囲幅をGUI化。
- 計算・管理限界・異常判定はすべてrStats.jsのqccに委譲。Studioは行のグループ化と入力データ整形のみ。
- コミット `c1423160` のnpm test・本番ビルド・Playwright・Push/PR CI・Pages deployはすべて成功。E2Eでは個別値、X-bar、p、CUSUM、EWMAを確認済み。

### 次の実装

1. qccのphase-II `newdata/newsizes/newlabels` を使った新データ監視を追加。
2. rStats.jsにプロセス能力指数APIがあれば統合し、StudioでCp/Cpk等を独自計算しない。
3. R/S/np/c/u/g、手動限界、既知σ、確率限界のE2EテストとNotebook再実行テスト。
4. ROC/較正、診断、分布、多変量チャートのplot-data API監査。


## 追加実装記録（2026-12-13・phase-II監視と工程能力）

- Shewhart管理図にrStats.jsの `newdata/newsizes/newlabels` を使ったphase-II監視を追加。別の数値列を新データとして指定でき、サブグループ管理図ではラベルを再利用。
- X-bar／個別値管理図にrStats.jsの `processCapability` を統合。LSL/USL/目標値/信頼水準をGUI指定し、Cp/Cpl/Cpu/Cpk/Cpmと信頼区間、規格外割合を表示。
- 工程能力指数、規格外割合、phase-II統計量はStudioで計算せず、すべてrStats.jsに委譲。
- E2Eでは工程能力、phase-II、サブグループX-bar/p、個別値Shewhart、CUSUM、EWMAを検証。
- コミット `5496d4f0` のnpm test・本番ビルド・Playwright・Push/PR CI・Pages deployはすべて成功。

### 次の実装

1. R/S/np/c/u/g管理図、phase-IIサブグループ属性管理図、欠損値処理のE2E追加。
2. qcc phase-IIと工程能力のNotebookスナップショット／再実行検証。
3. ROC/較正、残差診断、分布、多変量チャートのplot-data API監査。
4. 全統計ワークフローのオプション網羅性と、Studioに統計計算が残っていないことを監査。


## 追加実装記録（2026-12-13・管理図テスト拡張）

- E2EでShewhartの個別値、X-bar、R、S、p、np、c、u、gをすべて実行。
- 個別値とサブグループX-barのphase-II、新規データ数、工程能力指数、CUSUM、EWMAを検証。
- コミット `18c77326` で96件のPlaywrightテスト、npm test、本番ビルド、Push/PR CI、Pages deployがすべて成功。

### 次の作業

1. サブグループX-bar＋phase-II＋工程能力オプションのNotebook保存・再実行E2E。
2. 欠損サブグループ、欠損測定値、不正サイズ、p/npの非0/1入力、手動限界・確率限界の境界テスト。
3. ROC/較正、残差診断、分布、多変量のplot-data API監査。


## 追加実装記録（2026-12-13・Notebook再実行）

- サブグループX-bar、phase-IIデータ、LSL/USL/目標値を含む工程能力解析をNotebookに保存し、ページ再読込後に同じブロックを再実行するE2Eを追加。
- qccのサブグループ設定、新データ列、newstatistics、工程能力指数が保存・再実行後も維持されることを確認。
- コミット f16867a1 でnpm test、本番ビルド、Playwright 97件、Push/PR CI、Pages deployがすべて成功。

### 次の作業

1. 欠損サブグループ、欠損測定値・カウント、不正サイズ、p/npの不正な二値データ、手動限界・確率限界の境界テスト。
2. ROC/較正、残差診断、分布、多変量チャートのplot-data API監査・統合。
3. 新規統計オプションのNotebook保存／再実行とデータ版管理を監査。
4. rStats.js API署名に対するGUIオプション網羅性を監査。Studioで統計計算を実装しない。

## 2026-12-13 — エンジン版差分の再確認と次段階の安全策

- 作業再開時にGitHub上のrStats.js公開リポジトリを確認したところ、現行mainのpackage.jsonは `@numero-uno-jpn/rstats@1.44.3`。Studioのpackage.jsonは `1.44.0` に固定されている。
- これは直ちに更新すべきという意味ではない。StudioのAPIメタデータ生成・実行adapter・統計ワークフローは1.44.0を前提に検証されているため、無検証の依存更新は禁止する。
- 次のエンジン更新作業では、1.44.0→1.44.3の公開API・型宣言・plot-data API・結果構造の差分を監査し、互換性テストとNotebook再実行テストを通してから更新する。
- 現行Studioの管理図・Bland–Altman・生存曲線・回帰診断等の描画はrStats.jsの結果/plot-dataを描画レイヤーへ渡す構造を維持する。Studio側に統計計算を追加しない。
- PR #1はDraft維持、mainへの変更・マージなし。

## 2026-12-13 — rStats.js plot-data公開面の棚卸し

rStats.js 1.44.0の `src/entries/plot.ts` を確認し、公開plot-data APIを次の群に整理した。Studio側の搭載有無はカタログ・実装・Notebook再実行を照合して確定すること（エクスポートがあるだけで実装済みと判断しない）。

- 生存/診断精度: `survPlotData`, `cumincPlotData`, `rocPlotData`, `survTableData`, `coxphForestData`
- メタ解析: `forestPlotData`, `funnelPlotData`, `netgraphData`, `labbePlotData`, `baujatPlotData`
- 分布/探索: `qqPlotData`, `densityPlotData`, `boxplotData`, `ecdfPlotData`, `histPlotData`
- 回帰/時系列: `lmDiagnosticsData`, `coefPlotData`, `predictionBandData`, `acfPlotData`, `forecastPlotData`
- 多変量: `dendrogramData`, `biplotData`
- 推定周辺平均/順序回帰: `emmipData`, `emmPlotData`, `ordinalProbData`
- 品質管理: `blandAltmanPlotData`, `qccPlotData`, `cusumPlotData`, `ewmaPlotData`

優先監査対象はROC曲線、予測帯、係数プロット、分布図（QQ/density/box/ECDF/hist）、多変量（biplot/dendrogram）、推定周辺平均・順序回帰確率図。描画データはrStats.jsから取得し、Observable Plotは描画のみ担当する。ROC AUC、信頼帯、平滑化、クラスタ距離などをStudioで独自計算しない。

調査時点でrStats.jsのmainとv1.44.0の `src/entries/plot.ts` は同一blob SHAであり、少なくともこの公開エクスポート面では差分を認めなかった。依存全体の互換性が確認できたことを意味しない。

## 2026-12-13 — 統計計算のStudio内実装を是正

### 監査で判明した問題と修正

- `src/services/distribution-fit.js` が正規・指数・対数正規分布のMLEパラメータ推定、対数尤度、AIC/BICをStudio側で独自計算していた。rStats.js 1.44.0の公開APIには、この3分布の適合度推定を行う関数が存在しないことを宣言エントリーポイントで確認。
- 統計計算をStudioで代替実装しない方針に従い、上記の独自推定機能と結果テーブルを削除し、未対応の適合度推定を実装済みと誤認させないようにした。将来rStats.jsに適切な推定APIが追加された場合に再検討する。
- `summarize()` のTukey外れ値件数は、Studio独自の四分位範囲フェンス計算を廃止し、rStats.jsの `boxplotStats()` の返却値 `out` の件数を利用するよう変更。
- `test/rstats-service.test.js` を追加し、欠損・不正値の集計と外れ値件数がrStats.jsのboxplotStatsと一致することを検証。

### チャートAPI監査

- ChartBuilderにはヒストグラム、密度、ECDF、QQ、棒、箱ひげ、散布、折れ線、ROC、ACF、PACF、CCFが既にあり、ROCは `roc()` と `rocPlotData()`、分布図は各plot-data API、回帰トレンド帯は `predictionBandData()` を使用している。
- 回帰診断、生存曲線、Cox forest plot、Bland–Altman、品質管理、時系列/メタ解析チャートも専用結果コンポーネントに実装済み。
- 今回は重複するチャートを追加しない。次のチャート拡張候補は多変量解析ワークフローと `biplotData()` / `dendrogramData()` の専用UI統合。API Workbenchからの汎用呼び出しだけで、完成した分析ワークフローと見なさない。

### 次の作業

1. 最新HEADのNode tests/API metadata check、production build、Playwright、Push/PR CIを確認。新規rStats service testが成功すること。
2. Studio全体の統計演算監査を継続し、単純なデータ整形以外の推定・検定・分散・尤度・信頼区間・管理限界計算が残っていないか調べる。
3. `prcomp()` + `biplotData()`、`dist()` + `hclust()` + `dendrogramData()` を使う多変量ワークフローを追加する場合、入力変数選択、欠損行処理、オプション、Notebook保存/再実行、8言語、E2Eを一体で実装する。
4. ROC/較正についてはrStats.jsに較正曲線用の統計APIがあるか確認し、なければStudioで自作しない。

統計計算はrStats.jsへ委譲し、Studioはデータ整形・入力検証・描画・返却結果表示に限定する。

### 追加修正 — 大規模データでのrStats.js制約とテスト整理

- 150,000件の記述統計テストで、rStats.js 1.44.0の `boxplotStats()` が内部の大規模配列展開により `Maximum call stack size exceeded` を返すことを確認。
- Studioでは代替の外れ値計算を実装せず、この特定のRangeErrorに限り外れ値件数を `null`（UIでは「—」）として扱う。その他のエンジン例外は握りつぶさず再送出する。
- 削除した独自分布適合度機能を参照していた `tests/distribution-fit.test.js` も削除。rStats.js APIのない機能をStudio側で検証・提供しない。
- 次のCIでは、全Node tests/API metadata、build、Playwright、Push/PR両workflowを確認する。CIが通るまで次フェーズのコード変更を重ねない。


## 2026-12-13 — 多変量解析ワークフロー（PCA・階層的クラスタリング）

### 実装

- 解析カタログに多変量解析を追加。数値変数を複数選択し、PCAまたは階層的クラスタリングを実行できる専用GUIを実装。
- PCAはrStats.js prcomp() と biplotData() を使用。中心化、単位分散へのスケーリング、保持ランク、許容値、表示する主成分、biplot scaling、principal-component biplotを指定可能。
- 階層的クラスタリングはrStats.js dist() → hclust() → cutree() と dendrogramData() を使用。距離尺度、Minkowski p、linkage、members、kまたはh、hang、観測ラベルを指定可能。
- 欠損・非数値行のcomplete-case除外と行ラベル準備のみStudioで実施。距離、主成分、クラスタ、切断、プロット座標はStudioで再計算しない。
- Observable PlotはrStats.jsが返すplot-dataの描画だけを担当。PCA biplotと階層クラスタのdendrogramを専用結果コンポーネントに実装。
- 8言語（en/ja/zh/ko/es/de/fr/pt-BR）の解析UI、結果サマリー、図表ラベルを追加。
- Notebookには全GUIオプション、rStats.jsのfit/plot data、入力スナップショット、依存列を保存。行順も依存として扱い、変更時はstaleにする。
- NodeテストでrStats.js実APIへの委譲、complete-case除外、PCA biplot、cluster partition、dendrogramを検証。E2EでNotebook保存を含むPCA・クラスタの実行を追加。

### CI

- HEAD 3b7e99f4b359834d12cd9051da11223848dd3091 のPush workflow 49125289251では npm test と npm run build が成功。PlaywrightとPages処理は実行中。
- 同HEADのPR workflow 49125295546はNode tests実行中。Push/PR両方のPlaywright結果とPages deploy完了を確認してから次の段階へ進む。
- PR #1はDraftのまま。mainへのマージは禁止。

### 次の作業

1. Push/PR両workflowのPlaywrightを確認し、失敗時はerror-contextとログに基づいて修正。
2. PCA・階層クラスタのNotebook再実行、入力データ変更時のstale/自動再計算、プロジェクト保存・復元のE2Eを追加。
3. 多変量APIの残り（MANOVA、LDA、対応する予測・要約、対応分析、MDS、k-means、silhouette等）を個別の専用ワークフロー候補として優先順位付け。API exportだけで完成と判定しない。
4. rStats.jsの公開plot-data API（EMM/ordinal probability、calibrationの有無）とStudio統合状態を照合。
5. 統計計算の独自実装監査を継続。単純な入力整形・表示用計算以外の推定、検定、距離、分散、信頼区間、尤度をStudioに実装しない。


## 2026-12-13 — 多変量解析の図表拡張とCI完了記録

### 追加実装・修正

- 階層クラスタリングにrStats.jsの silhouette() を追加。シルエット幅の値と平均幅はエンジンの返却値をそのまま利用し、StudioはPlot.barYで描画するだけ。
- クラスター所属表、デンドログラム、シルエット幅グラフを同一結果ビューに表示。シルエット分析はGUIで有効/無効を指定可能。
- PCA・階層クラスタリングともにNotebook再実行をE2Eで検証。PCAの再実行で主成分スコアが再現され、クラスタリングでは距離尺度・結合法・シルエット設定が保存される。
- runAnalysisで使用するloadRStatsAreaのimport漏れを修正。
- 管理図のp/np/u chartにおけるサンプルサイズについて、欠損を除外したサブグループサイズが正の整数であることを実行前に検証。ゼロや非整数をrStats.jsに渡す前にエラー表示する。8言語のメッセージを追加。
- 以前の分布適合度MLE/AIC/BICの独自実装は削除済み。外れ値数もrStats.js boxplotStats()へ委譲済み。大規模ベクトルで同APIがRangeErrorを返す場合は、Studioで代替計算せず値を利用不可として表示。

### CI結果

コードHEAD a8637aff0ac39da7e2fa2bfb52c58e3df0a365fe に対して以下を確認。

- Push workflow 49126651110: 成功。npm test、production build、Playwright browser smoke tests、Pages artifact uploadまで成功。
- PR workflow 49126657164: 成功。npm test、production build、Playwright browser smoke testsが成功。PRイベントのためPages uploadはスキップ。
- 先行runの失敗はloadRStatsAreaのimport漏れと管理図のサンプルサイズ検証不足。両方修正し、再実行で全テスト成功を確認。
- PR #1はDraftのまま維持。mainへのマージは行っていない。

### 次の自律作業

1. k-meansワークフローを追加。rStats.js kmeans()、dist()、silhouette()を使用し、反復回数、nstart、アルゴリズム、中心数、再現可能なseedをGUI/Notebookに統合。クラスタ散布図はエンジンの割当と中心を描画する。
2. MANOVAの専用UIを追加。複数応答変数と説明変数をGUI/formulaで指定し、Pillai、Wilks、Hotelling-Lawley、Royの結果を表示。統計計算はMANOVA APIに委譲。
3. LDA、対応分析、MDSなどの多変量APIについて、plot-data APIの有無を確認して専用ワークフローを優先順位付け。
4. 回帰/GLMの較正図や順序ロジスティック回帰の予測確率図など、既存rStats.js plot-data APIの未統合箇所を調査。
5. 統計計算のStudio独自実装監査を継続。計算が必要な場合はrStats.jsへAPI追加し、Studioでは再実装しない。


## 2026-12-13 — k-means専用ワークフローと再現性検証

### 実装

- 多変量解析GUIにk-meansを追加。中心数、Hartigan-Wong/Lloyd/Forgy/MacQueen、最大反復回数、初期値の試行回数、乱数seedを指定可能。
- seedを空欄にした場合はStudioが再現可能なseedを生成し、Notebookの解析optionsとrandomness metadataへ保存。Notebook再実行では同じseedをrStats.js setSeed()へ渡し、cluster assignmentとcentersの再現をE2Eで確認。
- kmeans()のcluster assignment/centersを使用して、2変数のクラスタ散布図と中心マーカーを表示。距離行列とsilhouette()もrStats.jsで計算し、シルエット幅チャートと平均幅を表示。
- Studio側の計算はcomplete-case行選択、軸変数の割当、表示用ラベルに限定。k-means、距離、silhouette、乱数生成はrStats.jsへ委譲。
- k-meansのUI・Notebook・図表ラベルを8言語化。解析カタログ検索語にk-meansを追加。

### CI

- コードHEAD 055a966001741d3763983f1cb291d5af5bb092e9では、k-means散布図のE2E locatorがPlotのlegend swatchesも拾うstrict-mode問題を検出。
- locatorをPlot本体SVG（class prefix plot-）に限定。
- HEAD f4447889fb5acb29e7905efd6b4d0770da9898a8 のPush workflow 49128670428が成功。Node tests、production build、全Playwright smoke tests、Pages artifact uploadまで成功。
- 同HEADのPR workflow 49128676895も成功。Node tests、production build、全Playwright smoke testsが成功。PRイベントのためPages uploadはスキップ。
- PR #1はDraftのまま。mainへのマージは行っていない。

### 次の作業

1. LDAの外部newdata予測と `naAction: exclude` をGUIへ追加し、Notebook再現性を検証。
2. 対応分析（CA）を `ca()` / `caSummary()` / `caCoord()` で実装し、行・列の対応分析マップを追加。
3. MDSを `dist()` / `cmdscale()` で実装し、固有値・GOF・座標チャートを追加。
4. 回帰/GLMの較正図、順序ロジスティック回帰の予測確率図など既存plot-data APIの未統合箇所を調査。
5. Studio独自の統計計算監査を継続し、推定・検定・距離・座標変換はrStats.jsへ委譲。



## 2026-12-14 — LDA専用ワークフロー、判別スコア図、Notebook再現性

### 実装
- 多変量解析GUIに線形判別分析（LDA）を追加。群変数、数値説明変数、ランク許容値、事前確率、欠損値処理、判別スコア次元、leave-one-out交差検証を指定できる。
- 推定は rStats.js の `multivariate.lda()`、学習標本の判別スコアと事後確率は `multivariate.ldaPredict()`、交差検証予測も `multivariate.lda()` の CV オプションへ委譲。Studio独自の判別関数・確率計算・統計推定は実装していない。
- 判別スコア散布図（1次元の場合はLD1と群のドット図）、群別平均・事前確率・判別係数・事後確率・交差検証予測表を追加。図表の座標はエンジンが返すスコアを表示用に整形したもの。
- LDAのUI、要約、結果ラベルを英語、日本語、中国語、韓国語、スペイン語、ドイツ語、フランス語、ポルトガル語（ブラジル）に追加。
- NotebookへLDAの解析条件を保存し、再実行で判別スコアと交差検証予測が一致するE2E検証を追加。

### 検証と修正
- Node unit tests（`npm test`）成功。LDAのfit、欠損値処理、予測スコア、事後確率のエンジン委譲を確認。
- Production build成功。
- 最初のPlaywright E2Eで、LDAだけが多変量要約のローカライズ分岐から漏れ、内部fitオブジェクトがそのまま表示される不具合を検出。LDAを `formattedByLocale` の多変量要約分岐に追加（commit `e39c263b80dabe2be6225d33d1a3dfd0762345cc`）。
- 修正後のPush/PR CIでNode testsとbuildは再度成功。Playwright smoke testsの最終結果はこの記録時点で実行中のため、完了後に確認すること。

### 残作業
- LDAのnewdata予測とnaAction: excludeは実装済み。Playwrightでの最終確認を継続する。
- CAと古典的MDSの専用GUI・図表・Notebook統合は実装済み。CAの補助行/列など残りのAPIオプションを評価する。
- 回帰/GLMの較正図、順序ロジスティック回帰の予測確率図など、既存plot-data APIの未統合箇所を調査する。
- Studio側に残る統計計算を継続監査し、必要な計算はrStats.jsへ委譲する。


## 2026-12-14 — LDA拡張、対応分析（CA）、古典的MDS

### LDA追加修正
- 新規観測値を複数行入力し、説明変数の選択順で multivariate.ldaPredict() に渡す外部予測機能を追加。予測クラス・事後確率・判別スコアはrStats.jsの返却値を使用。
- naAction: exclude のGUI選択と、欠損行を除外した後の予測結果と元データ行IDの対応付けを追加。
- 外部予測テーブルをLDA結果パネル内へ移し、英語ラベルを補完。E2Eで発見した表示不具合を修正。

### 対応分析（CA）
- 2つのカテゴリ変数から度数表を構成し、multivariate.ca()、caSummary()、caCoord() に処理を委譲。
- GUIで行・列変数、欠損値のomit/fail、保持次元数、座標スケーリング方式を指定可能。
- 行・列カテゴリの対応マップ、主慣性（scree）図、行カテゴリ・列カテゴリの要約表を追加。
- 結果要約・UI・図表ラベルを8言語対応。解析条件・座標・要約をNotebookに保存し、再実行可能。

### 古典的多次元尺度構成法（MDS）
- multivariate.dist() で距離を作成し、multivariate.cmdscale() で座標・固有値・GOF・Cailliez加法定数を取得。Studio側で距離計算、固有分解、座標変換を実装していない。
- 距離尺度（Euclidean、Maximum、Manhattan、Canberra、Binary、Minkowski）、Minkowskiのp、次元数k、Cailliez補正、二重中心化距離行列の返却をGUI化。
- MDS配置図、固有値表、2種類のGOF、加法定数を表示。8言語対応とNotebook再実行用の条件保存を追加。

### 統計計算の境界
- CAの度数表集計、MDS/LDAの入力整形・欠損行選択・ラベル付けだけをStudioで実施。推定、距離、座標、固有値、適合度、判別予測はすべてrStats.jsに委譲。
- rStats.js はread-only。Studio側の独自統計計算は追加していない。


### CA APIオプション拡張
- 補助行・補助列を1始まりのカテゴリ番号で指定し、rStats.jsのca()へ suprow / supcol として渡す。
- 横軸・縦軸に表示する次元を選択可能。縦軸を空欄にした場合は、第2次元があれば自動選択し、1次元しかない場合は1次元マップにする。
- 選択次元・補助カテゴリをNotebookへ保存。入力検証は番号・重複・範囲などの検証に限定し、CA計算はすべてrStats.js。
- 補助行・列、次元選択のunit testを追加。8言語のラベルと説明も追加。

### 検証状況
- Push workflow 49169024396：Node tests、production build、Playwright browser smoke tests、GitHub Pages artifact uploadまで成功。
- PR workflow 49169028640：初回のChromium依存インストールでMicrosoft package feedが403を返したため、失敗jobを再実行。再実行ではNode tests、production build、Playwright browser smoke testsがすべて成功。
- CA/MDS/LDAのNotebook再実行E2E、CA補助行・列と次元選択のunit test、8言語キー検査を通過。
- PRはDraftのまま。mainへのマージは行わない。

### 当初計画の残項目（2026-12-14 完了）
- [x] 回帰・GLMの診断/較正図と順序ロジスティック回帰の予測確率図を統合。
- [x] Studio側の統計計算境界を監査し、推定・検定・距離・座標変換・尤度・信頼区間・平滑化をrStats.jsへ委譲。
- [x] 解析オプションをGUI/formula/汎用API Workbenchから指定できること、Notebook再実行とデータ版管理を検証。
- 本計画に記載した実装項目に未完了はない。新しい機能追加は、別の計画を作成してから着手する。

### 2026-12-14 完了記録：回帰診断・較正図・順序ロジスティック回帰

#### 回帰・GLMの図表
- 線形回帰の診断図はrStats.jsの `lmDiagnosticsData()` を使用。残差、レバレッジ、Cook距離、Q-Qなどの統計量をStudio側で再計算しない。
- 線形回帰の較正図は、rStats.jsの `fittedValues` と `residuals` から観測値を復元し、較正平滑化はrStats.jsの `lowess()` に委譲する。欠損除外後もfitの行対応を維持する。
- GLMの較正図はfitが返す `y` と `fittedValues` を使用し、平滑化は同じくrStats.jsの `lowess()` に委譲する。
- 重要な修正：Studioの `loadRStats()` は各領域APIを `api.core` にフラット結合するため、`rs.descriptive.lowess` ではなく `rs.lowess` を呼び出す。これにより線形回帰・GLMの較正図で発生していた未定義参照を解消。

#### 順序ロジスティック回帰
- 推定・要約はrStats.jsの `polr()` / `polrSummary()`、カテゴリ別・累積予測確率の図データは `ordinalProbData()` に委譲。Studio側で尤度、係数、閾値、予測確率を計算しない。
- GUIでリンク関数（logistic / probit / cloglog / loglog / cauchit）、応答・説明変数、欠損処理、重み、offset、初期値、反復上限、相対許容誤差、factor levels、contrasts、formula、図の変数・確率種別・点数・数値範囲・固定値を指定可能。
- 順序応答の水準順がデータに定義されていない場合に備え、8言語の順序指定ガイドを追加。データセット切替時は応答・説明変数・図の変数・関連オプションを再初期化し、無効な変数IDを残さない。
- 3水準のSeverityサンプルを追加。カテゴリ説明変数はformula内でfactorとして扱い、数値説明変数は連続値として扱う。
- 結果パネルは係数・閾値、収束、対数尤度、AIC/BIC、カテゴリ予測確率を表示。数値説明変数は線、カテゴリ説明変数は点で描画し、累積確率軸もローカライズ。
- Notebookに解析条件とplot範囲を保存し、再実行後の確率曲線が一致するE2Eを追加。

#### 統計計算の監査
- 推定・検定・回帰係数・分散・標準誤差・信頼区間・尤度・距離・固有値・座標・予測確率・平滑化はrStats.js APIから取得する。
- Studio内の残る計算は、欠損・型の検証、行/列の整列、カテゴリ度数表の単純集計、QC入力用のサブグループ集計、頻度表の件数/割合、表示用の指数変換・差分・座標レイアウトに限定。これらは入力準備または表示のための単純処理で、推定・検定の独自実装ではない。
- `ApiWorkbench` は生成済みAPIシグネチャ/オプションスキーマを参照し、ネストしたoptionsを含むJSON指定とformula実行を提供。専用画面に個別コントロールがないAPIオプションも汎用ワークベンチから指定可能。

#### 最終検証
- Push workflow **49173213286**：npm test **240 passed / 0 failed**、production build成功、Playwright **106 passed**、GitHub Pages artifact upload成功。
- PR workflow **49173220435**：Node tests、production build、Playwright browser smoke tests成功。
- 中間E2Eで見つかった較正API参照、デモ変数数、追加変数名、ordinal図SVGのstrict locatorを修正し、最終runで全106件成功。
- PRはDraftのまま維持。mainへのマージは行っていない。


## 2026-12-14 — 本計画の完了と次期計画への移行

本計画に列挙したLDA、CA、MDS、回帰/GLM較正図、順序ロジスティック回帰、統計計算境界監査、Notebook再現性の作業は完了。最終コードHEAD `25fcc13b71d199fda58993a129559ddd011b1491` に対するPush workflow `49173213286` とPR workflow `49173220435` はともに成功（Push側Pages deploy成功、Playwright 106件成功）。

以後の作業は完了項目を再実装せず、`docs/NEXT_QUALITY_PLAN.ja.md` に移行する。次の優先作業はCSV/TSV/SVG/PNG/PDFの出力品質とround-trip検証である。
