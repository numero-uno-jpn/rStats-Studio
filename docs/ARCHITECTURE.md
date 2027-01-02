# rStats Studio のアーキテクチャ

更新日: 2026-12-15 (App.vue の分割後)。開発方針と優先順位は `DEVELOPMENT_PLAN.md`、新しい分析の追加手順は `docs/ADDING_AN_ANALYSIS.md` を参照してください。

## 全体像

Vue 3 + Vite の静的なシングルページアプリです。統計計算はすべて rStats.js (`@numero-uno-jpn/rstats`、バージョン固定) が行い、Studio はデータの管理、分析の設定画面、rStats.js への受け渡し、結果と図の表示、記録を受け持ちます。データはブラウザ内だけで扱い、サーバーには送りません。ビルド結果は Cloudflare Pages で配信します (`docs/DEPLOYMENT.ja.md`)。

## ディレクトリ構成

```
src/
  App.vue                 画面の骨格 (3 ペイン、ダイアログ、キーボード操作、モバイル表示、ナビゲーション)
                          と、機能どうしの接続
  composables/            機能ごとの状態とその処理 (下表)
  analyses/               分析ごとのモジュール
    registry.js           分析 ID → { run, format }
    forms.js              分析 ID → 設定フォームのコンポーネント
    shared.js             複数の分析で使う補助関数
    require-variables.js  選んだ列の確認 (variableChecks)。欄・問題・直し方を示すエラー
    <id>/run.js           実行: データと設定から rStats.js を呼び、結果オブジェクトを返す
    <id>/format.js        結果の整形 (rStats.js の format() 以外が必要な分析だけ)
    <id>/table.js         論文向けの結果の表 (ある分析だけ。仕様書 §34)
    auto-tables/          専用の表のない分析の表。結果から自動で作る (仕様書 §75)
    <id>/Form.vue         設定フォーム
  components/             画面の部品 (ワークシート、結果表示、グラフ、Notebook のレポートなど)
    AnalysisResultsPanels.vue  結果エリア全体 (rStats.js の出力と各分析の結果パネル)
    AnalysisBrowser.vue   分析を選ぶ画面
    ChartTypeBrowser.vue  グラフの種類を選ぶ画面 (見本の絵は charts/chart-thumbnails.js)
                          2 つの操作は composables/useBrowserDialog.js、見た目は browser.css で共通
    NotebookRail.vue      折りたたんだ Notebook の細いバー
    AnalysisPresetButton.vue  設定の見出しの「例を読み込む」(その分析の例のカード。文は data/example-cards.js と i18n/example-texts.js)
    SampleDataDialog.vue  データのメニュー「サンプルデータを開く…」(rStats.js のサンプルの一覧、ライセンスと出典)
  services/               rStats.js の読み込み、入出力、依存関係、Notebook のデータ操作など
  data/                   サンプルデータ、検証、CSV、分析カタログ、API カタログ
    analysis-presets.js   分析ごとの例 (データ + 設定値)。下の「サンプルデータと例」
  styles/
    theme.css             4 つのテーマの色 (変数)。デジタル庁の基準のコントラストを単体テストで確認
    app.css               Tailwind CSS の入口。テーマの色の名前 (bg-surface など) と部品のクラス (.ui-*)
    main.css              既存の画面の CSS。色はすべて theme.css の変数を使う
  i18n/
    messages.js           UI 文言の翻訳辞書 (キー単位)
    app-copy.js           画面の骨格まわりの言語別文言 (オブジェクト単位)
    jspreadsheet.js       ワークシート部品の翻訳
tests/                    Node のユニットテスト (fixtures/ を含む)
e2e/                      Playwright のテスト
```

## 機能単位 (composables)

それぞれの単位が自分の状態と、それを扱う処理を持ちます。App.vue は各 composable を呼び、必要なものを ctx で渡します。

| composable | 持つ状態 | 持つ処理 |
|---|---|---|
| `useAnalysisOptions` | 全分析の設定値 (ref 約 430 個) | 設定どうしの補正 (GLM の family と link など) |
| `useAnalysisChoices` | データから導く選択肢 (型別の変数一覧、水準、Cox のプロファイル) | GLM と Cox の式の組み立て、新しいデータが来たときの変数選択の初期化 (`applyDatasetDefaults`) |
| `useAnalysisNotebook` | Notebook のブロック、選択中の結果、実行状態 | 分析の実行 (`runAnalysis`)、データ変更時の再計算の待ち行列、ブロックの操作、比較、結果の書き出し |
| `useDatasetEditing` | 変更履歴 (Undo/Redo)、監査ログと絞り込み | データ変更の確定 (`commitDatasetChange`)、ワークシートと変数の編集 |
| `useDataImport` | 読み込み待ちのデータ、読み込み設定 | rStats.js `/io` でのファイル読み込み、プレビュー、確定と取り消し |
| `useColumnSummary` | 選択中の列の要約、正規性、度数、選択範囲 | 要約の再計算 |
| `useProjectFiles` | レポートの下書き、行名を書き出すかどうか | 今の作業をプロジェクトにする (`currentProject`)、プロジェクトを当てはめる (`applyProject`)、プロジェクトファイルの書き出しと読み込み、CSV/TSV の書き出し |
| `useWorkSession` | このタブの作業 (ID、名前、保存した時刻)、未保存か、自動保存、再開の一覧 | このブラウザに保存、自動保存、再開・名前の変更・削除、離れるときの確認、前の版の保存の移行 |
| `useAnalysisPresets` | サンプルデータのダイアログの開閉、読み込み中 | rStats.js のサンプルを開く (`openSampleDataset`)、分析の例を当てはめる (`loadPreset`) |
| `useUndoHistory` | アプリ全体の Undo/Redo の時系列 (モジュール単位で 1 つ) | 領域 (データ、Notebook) ごとの戻し方の登録 (`registerUndoDomain`)、操作の記録、Undo/Redo、プロジェクト読み込み時の入れ替え |
| `useNotifications` | トーストと確認ダイアログ (モジュール単位で 1 つ) | `notify` (同じ文言はまとめる)、`confirmDialog` |
| `useTheme` | 表示テーマ (`rStatsStudioTheme`) | テーマの適用。「OS に合わせる」は OS のダークモードに追従 |

### 状態の持ち主と依存の向き

- `dataset` (作業中のデータ) は、データ編集、Notebook、インポート、プロジェクトのすべてが使う中心の状態なので、App.vue が持ち、各単位に渡します。
- データ編集から Notebook への依存は一方向です。データを変えると `markBlocksStale` (データを書き換える前) と `scheduleRecalculation` (書き換えた後) を呼び、影響を受けるブロックに古い印を付けて再計算を予約します。
- composable の戻り値は `const` なので、呼び出し順に意味があります。依存先の定義より後ろ、かつセットアップ中にその状態を読むコード (watch など) より前で呼びます。

## 列の詳細 (モーダル)

- `components/VariableInspectorDialog.vue` が列の要約・確かめたい値・定義と設定・取り込みの情報を 1 つにまとめる。開くのは `composables/useVariableInspector.js` の `openVariableInspector(id)` (どの部品からでも呼べる。ダイアログは App.vue に 1 つ)
- 要約は `useColumnSummary` を列全体で使う。確かめたい値は `services/notable-values.js` (外れ値は rStats.js の `boxplotStats`)。設定の変更は App.vue 経由で `useDatasetEditing` の関数に渡る (Undo が効く)
- ワークシートの列・セルを見せるのは `Worksheet.vue` の `revealCell(variableId, rowId)` (選択して、グリッドの中だけをスクロール)
- 入力の確定 (`@change`) で値を渡す欄は、`:value="unlessTyping(id, 値)"` と書く (`services/typing.js`)。`:value` に値をそのまま渡すと、入力の途中に描き直しが入ったときに文字が消える
- 列の尺度の初期値: 数値の列は `services/column-role.js` の `defaultNumericRole` (ReactiveStat と同じ決まり。仕様書 §4.3)。読み込み (`rstats-io.js` の `makeVariables`) と列の追加・変換 (`useDatasetEditing.js`) で使う

## 生成フォーム (rstats-ui)

- 計画は `docs/rstats-ui/PLAN.ja.md`。rStats.js の関数の設定画面を rstats-ui のメタデータから作る。分析の section は `rs:<関数名>`。`analyses/registry.js` の `analysisModuleFor` と `analyses/forms.js` の `analysisFormFor` が、専用画面のない section を `src/generated/` に回す
- 関数ごとの違いは `src/generated/bindings/<分野>/<関数名>.js` (データだけ) に書く: 見せる overload、式の枠、列で埋める欄、当てはめ結果の欄、隠す欄、分類と検索語。書き方は `docs/rstats-ui/CHATGPT_BRIEF.md`
- 描画: `GeneratedForm.vue` が列・式・データ・当てはめ結果の欄を Studio の部品で描き、利用者が打つ欄は `GeneratedField.vue` が描く。同じ overload を 2 通りに見せる (`key`)、自由に書く式、尺度の上書き (`scales`) はバインディングで指定する
- フォームの状態 (設定 `generatedForms[section]`) は列 ID・カード ID などの参照だけを持ち、実行の直前に `form-state.js` の `resolveCall` が列の値・データフレーム・当てはめ結果に直す。呼び出しと入力の検査は rstats-ui の `invokeUiFunction`、表示は format()

- 結果とエラーの扱い: `outcomes.js` (関数の結果を表にする、欠損による NaN の判定)、`dotted-names.js` (`scale.fix` のように名前に点を含む設定)、`mixed-control.js` (混合モデルの `control`)。入力の形で使えない選択肢はバインディングの `offered`、データを読まない呼び出しは `form-state.js` の `readsNoData`
- 専用画面の英語の入力エラーは `src/i18n/input-problems.js` で画面の言語に直す。`run.js` が投げる翻訳済みの文は対象にしない

## Notebook のカードとデータの変更

- 仕様は `docs/NOTEBOOK_DATA_CHANGES.ja.md`。カードは計算に使ったデータの「署名」(`services/analysis-signature.js`: 使った列の ID・型・役割・定義、行の条件、値。列名は含めない) を持つ。データが変わるたびに `classifyCard` で状態 (最新 / 計算中 / 古い / 計算できない / 別のデータ / 失敗) を判定し直し、固定していない「古い」カードだけを自動で計算し直す (`useAnalysisNotebook.js` の `reclassifyCards`)。署名のない古いカードは、今までどおりデータ変更の差分で判定する
- カードの最新の状態は保存せず、表示のたびに判定する (`App.vue` の `cardStates`)。結果の上の帯 (`CardStatusBand.vue`) と一覧のバッジに出す
- 計算に使ったデータは版ごとに 1 回だけ保存する (`services/dataset-versions.js`。内容の署名で重複を除き、どのカードも使わない版は消し、合計 50MB を超えたら古い版から使った列だけに縮める)。プロジェクトファイルと IndexedDB の保存に含まれる。「作成時のデータを読み込む」はこの版を `commitDatasetChange` で戻す (Undo できる)
- 別のデータで作ったカードを今のデータで動かすときは、列を名前で対応づけて設定の列 ID を置き換える (`services/column-mapping.js`)。名前が合わなければ「列を対応づける」で選ぶ。GLM・Cox の式は組み立て直す
- 式の中の列の名前は `services/formula-words.js` (使えない文字のエスケープ `formulaName` と、元に戻す `plainText`)、名前の変更や別のデータへの対応は `services/formula-columns.js`、別のカードのモデルを使うカードは `services/card-models.js`、行の順序は `generated/row-order.js` (`docs/NOTEBOOK_DATA_CHANGES.ja.md` 5.1〜5.3)

## 分析を選ぶ画面

- `components/AnalysisBrowser.vue` が画面、`data/analysis-areas.js` が分野と小見出しの表 (すべての分析がちょうど 1 か所)
- `services/analysis-list.js` が名前・1 行の説明・検索の語・解説の文をまとめ、`services/analysis-search.js` が探して順番を付ける。解説の文は、画面を開いたときに表示中の言語だけ読む (`services/guide-texts.js`)
- 専用画面とその検索の語は、今までどおり `data/analysis-catalogue.js`

## 直接入力 (件数の表、平均・SD・人数、件数と総数)

- `composables/useDirectEntry.js` が、左ペインのタブ、表の種類、入力のたびの計算 (`runAnalysis({ draft: true })`)、「記録に残す」(`keepDraft`) を受け持つ。表そのものは分析の設定 `directTable`、使うかどうかは `contingencySource`
- 画面は `components/DirectEntryPane.vue` (左ペイン)、`CountTable.vue` (表)、`PasteTableDialog.vue` (貼り付け。データの貼り付けも同じ部品)
- 画面のない関数: `services/count-table.js` (使う範囲、数の読み取り、名前、種類の変更)、`services/pasted-table.js` (HTML と文字の表、見出しと合計の見分け)
- 計算は `services/contingency.js` が、データの列からの分割表と共通に行う。群が行にある表は、計算の前に向きを変え、期待度数を元の向きに戻す
- 平均・SD・人数も `directTable` の種類の 1 つ (`means`)。種類から分析を決めるのは `count-table.js` の `sectionOfKind()`、データを読まないことを決めるのは `readsTypedTable()`。確認・仮のデータ・貼り付けの読み取りは `services/summary-table.js`、計算は `analyses/summary-means/`。登録表の `typed: true` は、分析の一覧にも例にも出さない印
- 件数と総数は種類 `events`。`countsOf()` が「あり・なし」の表に直し、分析は `contingency`。1 群だけのときは `analyses/contingency/one-proportion.js` が受け持ち、設定は度数の分析の `frequencyTest…` を共用する。種類を切り替えたときに数を引き継ぐかは `familyOf()` で決める
- 直接入力の記録の依存関係は `independent: true` (`services/analysis-dependencies.js`)。データの入力の写しと版は持たない

## 保存と再開

- 保存の単位は「作業」(データ、Notebook、変更履歴、レポートの下書き。中身は 書き出すプロジェクトファイル (YAML) と同じプロジェクト)。ブラウザへの保存は利用者の操作 (Notebook のペインの「作業 ▾」の「このブラウザに保存」) か、作業ごとに選ぶ自動保存 (既定オフ) だけで行う。黙って保存しない (共用 PC のため)
- 保存先は IndexedDB (`services/work-store.js`)。データベース `rStatsStudio` に、一覧用の `works` (名前、保存日時、行数・列数・ブロック数、自動保存) と中身の `projects` を分けて持つ。一覧を開くときに中身を読まない
- タブごとの作業: 開いている作業の ID を sessionStorage に置き、再読み込みではその作業に戻る。保存していない変更、設定、開いていた画面も戻る (`useTabState.js`、`services/tab-store.js`。仕様書 §74)。新しいタブでは何も読み込まず、「再開…」から選ぶ
- 別のタブが同じ作業を先に保存していたら上書きせず、「<名前> (2)」として新しい作業に保存する (`saveTarget`、`uniqueWorkName`)。確認と書き込みは 1 つの処理 (トランザクション) で行い、間に別のタブの保存が入らないようにする (`saveTabWork`)
- 保存済みの作業の名前と自動保存の設定は、変えたタブだけが書く (`updateWork`)。保存では上書きしない
- 作業を削除したら、ほかのタブへ知らせる (`deletedWorksChannel`、BroadcastChannel)。その作業を開いているタブは「未保存」に戻り、自動保存を止めて、そのことを通知に出す
- 作業に入る中央の画面の状態 (Table 1 の設定、最後のグラフ、レポートに追加した表と図) は `useCentreSettings.js` がまとめて持ち、`useProjectFiles`・`useWorkSession`・`useTabState` がそこから読み書きする。追加したものの形と、レポートの章への直し方は `services/report-items.js`、Table 1 の設定の読み書きは `services/table-one-settings.js` (仕様書 §103)
- グラフ、ペアの図、Table 1 の設定は、初めて読んだ時からタブごとに持つ (`services/tab-settings.js`、sessionStorage)。localStorage の値は、新しいタブの初めの値にだけ使う
- 新しく保存する作業の名前が、保存済みのものと同じなら「(2)」を付ける (`saveTabWork`)
- アプリの部品を読み込めなかったとき (新しい版の公開で古いファイルが消えたときなど) は、保存と再読み込みを案内する通知を出す (Vite の `vite:preloadError`)
- 未保存の変更 (データ、Notebook、レポートの下書きの変化) があるとき、ページを離れる前にブラウザの確認 (`beforeunload`) を出す。ブラウザへの保存か プロジェクトファイル の書き出しで「保存済み」になる
- 前の版の保存 (`localStorage` の `rStatsStudioProject`) は、初回の起動時に「以前の保存」として IndexedDB へ移す。ID は中身から決めるので、2 つのタブが同時に移しても作業は 1 つになる (`addWork`)。Notebook だけの自動保存 (`rStatsStudioNotebook`) は消す
- E2E 用に、自動操作のブラウザ (`navigator.webdriver`) のときだけ `window.__rStatsStudioTest.project()` で今の作業を読める

## 図

- 図はすべて `components/PlotChart.vue` で描く (Observable Plot)。図ごとの設定は `src/charts/<名前>.js` の関数 `(Plot, context, data) => Plot の options` で、色を書かない。テーマの色 (`theme.css` の `--theme-chart-series-*` など) は `PlotChart` が `charts/theme-colors.js` で読んで渡す
- 図の編集は `components/FigureEditor.vue` (仕様書 §84)。保存用に描いた SVG の写しを直接書き換える。図の描き方 (`src/charts/`) には手を入れない。元に戻す履歴は SVG の文字のまま持つ
- `PlotChart` は描画先の幅の変化 (`ResizeObserver`) とテーマの切り替え (`data-theme`) で描き直す。右上の「…」メニューに、SVG / PNG で保存、画像のコピー、編集、データを表で見る
- 保存とコピーの画像は、画面のテーマにかかわらず標準のテーマの色 (白い背景) で描き直す。Plot が HTML で出す凡例は、`services/chart-export.js` の `standaloneChartSvg` が SVG の中に描き込む
- 図のデータは rStats.js の `/plot` の関数か結果オブジェクトから取る。Studio で計算し直さない
- レポートの図: カードをレポートに加える (または更新する) とき、`components/ReportFigureCapture.vue` が画面の外でそのカードの結果を同じ結果の部品で描き (標準の色)、各図の SVG を節の `snapshot.figures` に保存する。HTML の書き出し (`services/report-export.js`) はそれを埋め込む
- 計画と進み具合は `docs/CHART_WRAPPER_PLAN.ja.md`

### グラフの種類と、結果に付く図
- 2026-12-23 以降に足した種類は `src/charts/chart-kinds.js` に、選ぶ列 (`slots`。順番のある複数の列は `slots.columns`) と設定 (`fields`) を宣言する。文言は `src/i18n/chart-kinds.js`、初めに選ぶ列は `src/charts/chart-columns.js`。Plot にない形 (扇形、帯、円の重なり) は `src/charts/svg-mark.js` で Plot のマークとして描く。D3 の部品は、その種類を選んだときだけ読み込む (`src/charts/d3-layouts.js`)
- グラフの種類は 1 種 1 ファイル (`src/charts/types/<kind>.js`)。`data(context)` が計算、`draw(...)` が描き方、`table(...)` が「表で見る」の列。`charts/chart-data.js` と `charts/chart-builder.js` は共通部分だけ
- モデルの図の「行 n」は、ワークシートの行番号 (`analyses/row-numbers.js`)。当てはめに使った行の順の番号を、記録した入力のデータと当てはめの `naAction` から直す。分からないときは「—」
- 結果の図は `src/analyses/<id>/figures.js` (生成フォームは `src/generated/figures.js`) が作り、`registry.js` の `analysisFigures` から `components/ResultFigures.vue` が描く。グラフ作成と同じ種類を使う。形は `src/analyses/figures-shared.js` の冒頭
- 結果には保存しない。記録の `inputSnapshot` から毎回作り、選んだ図と設定だけを記録の `figure` に残す
- `mosaic`・`heatmap`・`estimates` は結果の図でだけ使う種類。グラフ作成の一覧にはまだない
- レポートは `ReportFigureCapture.vue` が画面外で同じ部品を描いて取り込む。図の計算中は `data-figure-loading` を見て待つ

## サンプルデータと例

- rStats.js のサンプルデータは Studio に同梱せず、選んだときだけ `https://numero-uno-jpn.github.io/rStats.js/datasets/` から取得する (`services/sample-datasets.js`)。`catalog.json` で一覧・行数・ライセンス・出典を得て、`data.csv` をインポートと同じ `readDataFile` で読む。読んだデータの `importMetadata.sampleDataset` に出典とライセンスを残す。取得したものはセッション中メモリに置く
- 読み込む前にライセンスと出典を見せる: データのメニューからはダイアログ (`SampleDataDialog.vue`)、分析の例からは確認ダイアログ
- 分析の例 (`data/analysis-presets.js`) は「データ (rStats.js のサンプル、または `data/sample.js` で生成する Studio の例) + 設定値」。設定値のキーは `useAnalysisOptions` の ref 名。列は名前で書き、読み込んだときに列 ID に解決する。0/1 の列を群として使うときなどは `columns` で尺度を上書きする。v1, v2… を使う式 (Cox、GLM) は `after` で組み立て直す
- グラフの例 (`data/chart-examples.js`) も同じ形で書き、同じ処理 (`useAnalysisPresets` の `bringPresetData`) で読み込む。選べる種類には必ず 1 つ以上置く (`tests/chart-examples.test.js`)。`settings` は x・y・group の列と、`charts/chart-options.js` の設定。書いていない設定は既定値に戻す。見た目の好み (`LOOK_OPTIONS`: 配色、点と線の大きさ、文字の大きさ、目盛り線、凡例の位置、画像の大きさ) だけは利用者のものを残すので、例には書かない。CONSORT 図の例は `data` のない、設定だけの例
- グラフの例のためのデータは `data/preset-datasets/` に置き、名前を 8 言語で付け、合成データと分かるようにする。グラフ作成へは `ChartBuilder` の `request` で渡す (結果の図を開くときと同じ口)
- 列名は rStats.js の `readCsv` を通した後の名前で書く (R の `check.names` により `sepal length` は `sepal.length` になる)。単体テストは `tests/fixtures/sample-datasets/` の写しを同じ読み込みにかけて、例が指す列の実在を確かめる
- 読み込みは `commitDatasetChange` を通すので変更履歴に残り、Ctrl+Z で戻せる。読み込み中は実行ボタンを止める (読み込みが結果を空にするため)

## データの定義

元データは読み込んだ値・編集した値のまま 1 つだけ持ち、解析での扱いは「定義」として別に持ちます (SPSS の変数ビューや R の haven と同じ考え方)。

- 変数: `missingCodes` (欠損とみなす値。文字として比較)、`missingRange` (数値の範囲)、`levels` (カテゴリの順序。先頭が基準)、`excluded` (使わない列。一覧から外すだけ)
- データ: `rowFilter.expression` (解析に使う行の条件。R / dplyr 風。`services/row-filter.js`。列名は `columnNames` がデータの列と照らして読み、画面は `readColumns` で色を付ける。式を読む処理には `variables` を渡す。仕様書 §41)
- `buildAnalysisDataset(dataset)` (`services/data-definitions.js`) が、欠損コードを欠損に変え、次に行の条件を当てはめた解析用のデータを返します。`runAnalysis` はこれを `executionDataset` として各分析に渡します
- 計算の側が値や群を外したときは、結果の `dataNotes` (`[{ key, values }]`。文は `i18n/data-notes.js`) に残す。`services/data-notes.js` が結果の言語で文にし、結果の上と本文の末尾に出す。設定の選択肢は `services/used-rows.js`、時系列の並べ替えは `services/time-order.js` を使う (仕様書 §44)
- 分析ごとの条件 (この分析で使う行。仕様書 §54): 設定 `analysisRowFilters` (`{ 分析の ID: 式 }`)。`services/analysis-rows.js` の `withOwnRows` がデータの `rowFilter` に重ねてから `buildAnalysisDataset` に渡す。記録は `dependencies.rowCondition` に持ち、署名に入れる (ないときの署名は前と同じ)。`datasetVersions` には、重ねる前のデータを残す
- 定義の変更も `commitDatasetChange` を通るので、変更履歴・Undo・依存する分析の再計算にそのまま乗ります

## 分析の実行の流れ

1. 利用者が設定フォーム (`src/analyses/<id>/Form.vue`) で値を選ぶ。フォームは App.vue が `provide('analysisContext', …)` で渡す設定値と選択肢を `inject` で受け取る
2. 実行ボタンで `runAnalysis()` (`useAnalysisNotebook`) が動く。全設定値のスナップショット、依存する列の判定 (`services/analysis-dependencies.js`)、入力データのスナップショットを作る
3. `analysisRegistry[section].run(ctx)` が rStats.js を呼び、結果オブジェクトを返す。失敗したときは「エラーの伝え方」のとおりに表示する
4. 8 言語ぶんの整形済み出力を作る。各モジュールの `format()`、なければ rStats.js の `formatResult()`
5. 結果を Notebook のブロックとして保存し、`AnalysisResultsPanels` が表示する
6. データが変わると、依存するブロックだけが古い扱いになり、固定していないものはバックグラウンドで再計算される

保存される設定値のキー名 (ref の名前) は、Notebook (localStorage `rStatsStudioNotebook`)、プロジェクトファイル、e2e が参照する互換性上の約束です。変えないでください。

### 計算のコード (仕様書 §82)

`execute.js` は、計算の間に呼ばれた関数と引数を `noteCalls()` (`services/rstats-areas.js`) で受け取り、`analysisCode()` (`services/analysis-code.js`) で JavaScript のコードにして `result.code.js` に入れる。`result.code.parts` は、この結果のモデルを使う別の分析が、自分のコードの前に付けるための部品 (式を持つ関数の行と、読む列)。レポートには `js` だけが入る。計算エンジンの関数を足すときに、ここを直す必要はない。点検は `node tests/fixtures/calc-code/check-examples.mjs generated 0 3` など (コードを実行し直して、結果と比べる)

## エラーの伝え方

- 選んだ列の確認は `variableChecks` (`analyses/require-variables.js`) で行う。列を選んでいない、数値の列でない、2 つの欄に同じ列、群の数が合わない、使う行に数値がない、の各場合に、フォームに出ている欄の名前と列の名前を入れて直し方まで示す (`AnalysisInputError`、文言は `app-copy.js` の `inputErrorMessages`)
- rStats.js の中で投げられた誤りは、`services/rstats-areas.js` が entry point を読み込むときに関数を包んで印を付ける (`isRStatsError`)。表示は「rStats.js からのエラー: <元の文言そのまま>」と見直しの案内。結果オブジェクトのメソッドの中で出た誤りには印が付かない
- それ以外 (Studio 側の確認) は、その文言をそのまま出す

## 見た目とテーマ

- 色は `theme.css` の変数 (`--theme-*`) だけを使う。選択中の背景などの薄い色は `color-mix(in srgb, <テーマの色> n%, var(--theme-bg-primary))` で作る。新しく混ぜ方を使うときは `tests/theme-contrast.test.js` に組み合わせを足す
- `main.css` の古い変数名 (`--navy`, `--line`, `--border`, `--text` など) は `:root` でテーマの変数に結びつけてある。新しいコードでは `--theme-*` か Tailwind の色の名前を使う
- ワークシート (Jspreadsheet CE) は同梱の `jspreadsheet.themes.css` を読み込み、その変数 (`--header_background` など) を `main.css` でテーマの色に結びつける
- 文字は 14px 以上。新しい部品は Tailwind のクラスで作る。preflight は入れていない (`main.css` と Jspreadsheet の見た目が崩れるため)
- Observable Plot に渡す色の一部 (多変量解析、スペクトル解析など) はまだ固定色

## 結果の表示

主な表示は rStats.js の `format()` の出力をそのまま使います。整形済みのテキストを解析して数値を取り出すことはしません。値が必要な表や図は、元の結果オブジェクトから作ります。図のデータは rStats.js の `/plot` を使い、Observable Plot で描きます。

結果エリアは今のところ 1 つのコンポーネントです。いくつかの分析で、結果パネルが共通の来歴パネルの前後に分かれて置かれており、e2e がその順序に依存しているためです。分析ごとの結果表示への分割は、結果の見せ方を作り直すとき (計画書の Phase 2〜3) に行います。

## 多言語化

- UI は 8 言語 (en、ja、zh、ko、es、de、fr、pt-BR)。英語が既定です。
- `messages.js` はキー単位の辞書で、全言語にキーがそろっているかをテストで確認しています。`app-copy.js` は画面の骨格まわりの文言をオブジェクト単位で持ち、こちらも全言語のキーがそろっているかをテストしています。
- 分析結果の文言は rStats.js の locale を使います。

## 今後の変更予定

専用の画面 (`Form.vue`) は、操作の流れや結果の見せ方に理由があるものだけを残し、設定欄の選択肢・範囲・初期値は `rstats-ui` の定義から取ります (仕様書 §49、`src/data/engine-settings.js`)。ほかの分析は関数ごとの自動生成の画面です (§48)。Studio が型宣言を独自に解析している仕組み (`scripts/generate-rstats-api-metadata.mjs` と `src/data/rstats-api-*.js`) は廃止します。

## データの変換 (列から作った列)

- 作り方は `variable.derivedFrom` の `{ live: true, op, sources: [列の ID], params }`。`{ expression }` だけの列 (2026-12 より前) は値のまま
- `services/transforms/operations.js` が操作ごとの計算 (画面なし。統計の計算は rStats.js)、`dates.js` が日付の読み取りと差、`number-text.js` が文字の中の数の読み取り、`derived-columns.js` が連動。`useDatasetEditing.commitDatasetChange` が確定の前に `refreshDerived` を呼ぶので、記録の状態・変更履歴・元に戻すは今までの仕組みのまま働く
- 計算エンジンが読み込まれる前の変更は、そのまま確定し、読み込み後に計算を追いつかせる
- ワークシートは作った列を読まない (`worksheet-sync.js`)。値の変化はグリッドへ書き戻す (`Worksheet.vue`)
- 操作を足すとき: `OPERATIONS` に計算、`components/transforms/` に設定、`DataTransformDialog.vue` に作り方と名前、`i18n/data-transform.js` に 8 言語の文言
- `services/transforms/reshape.js` はデータ全体の作り直し (行・列の削除、縦横の変換、集計、結合。仕様書 §40)。どれもデータを受け取って新しいデータを返す。`App.applyReshape` が `commitDatasetChange` で確定する。画面は `DataReshapeDialog.vue`、文言は `i18n/data-reshape.js`

## 結果の列 (分析の結果から作った列。仕様書 §54)

- `analyses/result-columns.js` の `OUTPUTS` が、結果の `kind` ごとに戻せる値を宣言する。`resultColumns(record)` が、記録に残した入力から使った行を求め、行の ID と値の組にする。行の数と値の数が合わなければ出さない。使った行は、読んだ列のすべてに数がある行か、分析が結果に残した位置 (`places`。傾向スコア解析のように、文字の列も読む分析)
- 由来は `derivedFrom: { live: false, op: 'analysis', analysis }`。作った列 (`live: true`) と違い、`refreshDerived` では計算し直さない。読み取り専用の判定は、両方に当てはまる `isComputed` (`services/transforms/derived-columns.js`)
- 今の結果との関係は保存せず、`resultColumnState` がそのつど求める。データシートの見出し (`Worksheet` の `differing`) と列の詳細が使う
- 加える・更新するは `useDatasetEditing` の `addResultColumns`・`updateResultColumn`

## 計算の Worker (2026-12-25)
- `services/analysis-runner.js` の `runJob` に、分析 1 回分の入力をただのデータ (job) として渡す。計算は `workers/analysis.worker.js` の中の `analyses/execute.js` が行う。単体テスト (Node) と、Worker が使えないブラウザでは、同じ `execute` を画面の側で動かす
- 当てはめたモデルは関数を持ち、画面へは送れない。Worker の中に残し (30 個まで)、それを使う分析は job の ID で指す。画面に届く結果は `services/plain-copy.js` を通したデータだけ
- **結果の関数を画面の側で呼ばない**。図などに要る値は、計算のとき一緒に求めて結果に入れる (例: `generated/run.js` の `gridIntervals`、`generated/slopes.js`)。`tests/generated-examples.test.js` が、全分析の例の図を、関数を落とした結果から描いて確かめる
- 続けたままの計算は `useAnalysisNotebook.js` の `detachedRuns` が持つ

## デモの自動再生 (仕様書 §106)
`components/DemoPane.vue` (右ペインのカード) → `services/demos.js` (押したときに `public/demos/<id>/` を取る) → `components/DemoPlayer.vue` (全画面の枠と帯) → 枠の中の `autopilot/demo.js`。枠の中では `gate.js` の `demoOn` が真になり、保存先と通信を切り離す。閉じると `clearDemo` が保存先を消す。

## オートパイロット (`src/autopilot/`、仕様書 §104)
`#autopilot` のときだけ動く。`gate.js` は `main.js` の先頭で読み、保存先と通信を切り離す。`hand.js` (操作)、`targets.js` (探す)、`settled.js` (終わりを待つ)、`stage.js` (ポインターと字幕)、`runner.js` (手を順に行う)、`panel.js` (操作盤)、`scripts/` (台本)。アプリから見えるのは `gate.js` だけで、ほかは別のファイルとして必要なときに読む。
## 紹介ページ (仕様書 §107)
`scripts/landing-pages.js` (Vite のプラグイン) が、ビルドと開発サーバーで `/<言語>/` と `/welcome/` の静的な HTML を作る。文は `src/i18n/landing.js`、デモは `src/data/demos.js`・`src/i18n/demos.js`、写真は `public/welcome/<言語>/` (`scripts/landing-shots.mjs` が撮る)。
