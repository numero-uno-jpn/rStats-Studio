# コードレビュー進捗

- **対象リポジトリ:** `numero-uno-jpn/rStats-Studio`
- **対象ブランチ:** `review/chatgpt-2026-12` のみ
- **レビュー範囲:** 数値計算そのものの正確性は前提とし、Vue UI、状態管理、非同期処理、ファイル操作、ブラウザー API、画面遷移・アクセシビリティ、生成フォームなどのアプリ構築コードを確認する。
- **この更新の直前の HEAD:** `a342b4bb1fcdd99bea080080a920053bbabc50a4`

## 指摘の記録状況

- 既存の 25〜39 番は前回レビューで扱ったものとして重複確認の基準にする。
- 40〜57 番、59〜72 番、74〜85 番の個別指摘ファイルが `findings/` に存在する（計 44 ファイル）。
- 58 番は一度作成したが、`worksheet-window.js` の `fill()` が同期処理であることを確認し、誤指摘として削除した。
- 73 番も一度作成したが、`usedRows()` が `buildAnalysisDataset()` の例外を捕捉して全行へフォールバックすることを確認し、誤指摘として削除した。無効なフィルターは RowFilterBar にエラー表示され、分析実行時にも報告される設計であり、当初の「usedRows から例外が伝播する」という指摘は誤りだった。
- 40 番は Notebook 再計算の中断後再開について追加検証し、既存ファイルに詳細を統合した。
- 42 番は生成例の内部画面遷移がブラウザー履歴に記録される点を追記した。
- 51 番は Notebook ドロワーだけでなくモバイルナビゲーションにも同じ Escape 競合があることを追記した。
- 53 番は独自 role dialog の対象に設定画面と ReportBuilder も追加した。
- 54 番は既存 E2E テストがフィルター時の元行インデックスを使っていることを根拠に追記した。
- 55 番は ColumnListPicker に加え ModelListPicker の同種の欠損 ID 消失も統合した。
- 78 番は ARIMA 結果を切り替えたとき、非リアクティブな分割代入のためモデル次数の表示だけが前の結果のまま残る問題を記録した。
- 79 番は ColumnRow に加え InfoTip の Escape 処理も確認し、TestWizard、DataReshapeDialog、VariableInspectorDialog、SampleDataDialog、WorksheetSearchDialog 内のツールチップで親ネイティブ dialog まで閉じる競合を追記した。
- 80 番は別の列の既存再コード変換を編集すると、初期化 watcher が保存済みの値の対応表を消してしまう問題を記録した。
- 81 番は PlotChart のエクスポート用チャート生成・SVG シリアライズが失敗した場合、失敗通知が捕捉されず未処理 Promise rejection になる問題を記録した。
- 82 番は ResultTable の画面上の折りたたみが印刷にも残り、21行目以降が印刷・PDFに含まれない問題を記録した。
- 83 番はプロジェクトファイルのダウンロード直後に Object URL を破棄し、ダウンロード失敗の可能性があるのに Work を保存済み扱いにする問題を記録した。
- 84 番は複数の図キャプチャ要求が ReportFigureCapture の単一 records ref を上書きし、レポート章の図が欠落する競合を記録した。
- 85 番は ReportFigureCapture の描画エラー・10秒タイムアウトで図が欠落しても skipped 数に加算されず、レポートに欠落注記が出ない問題を記録した。
- ModelPartDialog の既存形状が隠れるという仮説は、immediate watcher が同期実行され、後続の `others` 初期化に反映されることから誤りと判断して削除した。誤指摘は登録数に含めていない。

## 主に確認済みの領域

- Composables: Notebook 実行・再計算、分析プリセット、データセット編集と Undo、データインポート、直接入力、Work セッション、結果言語、画面履歴、列要約、分析オプション・選択状態、プロジェクトファイルの入出力。
- Components: Worksheet、列選択・並べ替え、変数定義編集、変換ダイアログ、結果表示・エクスポート、ChartBuilder、ReportBuilder、CodeDialog、RowFilterBar、各種 dialog/menu。
- Generated forms: GeneratedForm、GeneratedControl、GeneratedField、ModelListPicker、form-state、definition、run、UI metadata loader。
- Analysis forms: 全 32 個の Form.vue を検索し、非同期処理・watch を持つものを中心に確認。Regression、DID、frequencies、multivariate、group-tests、summary-means、group-comparison の関連フォームを個別確認。
- Services/workers: Worksheet 仮想化・同期、分析実行 Worker、データ読込 Worker、ペア計算 Worker、Notebook 状態、データ定義、Work/Tab 保存、コード生成、tab-store／WorkStore の排他・永続化・クロスタブ通知、row-filter。
- E2E／unit tests: Notebook、Work セッション、Worksheet 同期・フィルター、画面履歴などの関連テストを必要に応じて照合。
- 今回の追加確認: `AnalysisBrowser.vue`、`AnalysisDiagnostics.vue`、`AnalysisResultsPanels.vue`、`AnalysisRowsField.vue`、`AnalysisVariablePicker.vue`、`AppDialogHost.vue`、`AppIcon.vue`、`AppToastHost.vue`、`ArimaResults.vue`、`BeginnerGuide.vue`、`BlandAltmanResults.vue`、`CardStatusBand.vue`、`ChartBuilder.vue`、`ChartColumnField.vue`、`ChartOptionsPanel.vue`、`ChartTypeBrowser.vue`、`CodeDialog.vue`、`ColumnListPicker.vue`、`ColumnMappingDialog.vue`、`ColumnMiniDistribution.vue`、`ColumnOverviewItem.vue`、`ColumnResizer.vue`、`ColumnRow.vue`、`ConsortForm.vue`、`ContingencyResults.vue`、`CorrelogramChart.vue`、`CorrespondenceAnalysisResults.vue`、`CountTable.vue`、`CoxphZphDiagnostics.vue`、`DataMenu.vue`、`DataReshapeDialog.vue`、`DataTransformDialog.vue`、`DecompositionResults.vue`、`DirectEntryPane.vue`、`EmmResults.vue`、`ErrorBanner.vue`、`EstimatesChart.vue`、`EtsResults.vue`、`EventValuePicker.vue`、`ExcludedColumnsPanel.vue`、`ExpressionInput.vue`、`FigureArea.vue`、`FigureEditor.vue`、`FigureSaveDialog.vue`、`ForecastChart.vue`、`ForecastComparisonResults.vue`、`GlmResults.vue`、`InfoTip.vue`、`LabbePlotResults.vue`、`LdaResults.vue`、`LinearRegressionResults.vue`、`ManovaResults.vue`、`MdsResults.vue`、`MetaAnalysisResults.vue`、`MetaCumulativeResults.vue`、`MetaInfluenceResults.vue`、`MetaRegressionResults.vue`、`MetaSubgroupResults.vue`、`MethodReferences.vue`、`ModelPartDialog.vue`、`MultivariateResults.vue`、`NetworkMetaResults.vue`、`NoDataPanel.vue`、`OrdinalRegressionResults.vue`、`PairsGrid.vue`、`PaneExpandButton.vue`、`PasteSummaryDialog.vue`、`PasteTableDialog.vue`、`PlotChart.vue`、`PlotFigure.vue`、`PublicationBiasResults.vue`、`QualityControlResults.vue`、`ReportBuilder.vue`、`ReportFigureCapture.vue`、`ResultColumnsDialog.vue`、`ResultExportMenu.vue`、`ResultFigure.vue`、`ResultFigures.vue`、`ResultLanguageToggle.vue`、`ResultTable.vue`、`ResumeDialog.vue`、`RowFilterBar.vue`、`RunProgress.vue`、`SampleDataDialog.vue`、`SettingTip.vue`、`SortableList.vue`、`SpectrumResults.vue`、`StationarityResults.vue`、`SurvivalComparison.vue`、`SurvivalPlot.vue`、`TableOneBuilder.vue`、`TableOneExportMenu.vue`、`TableOneWizard.vue`、`TestChoices.vue`、`TestPicker.vue`、`TestWizard.vue`、`TextExportDialog.vue`、`TsCvResults.vue`、`VariableDefinitionsEditor.vue`、`VariableDistributionCharts.vue`、`VariableInspectorDialog.vue`、`WizardCard.vue`、`WizardDataFigure.vue`、`WizardFigure.vue`、`WorkMenu.vue`、`Worksheet.vue`、`WorksheetSearchDialog.vue`。84・85番は ReportBuilder、ReportFigureCapture、report-export の非同期キャプチャと欠落通知を照合して登録した。

## 次の作業

1. `src/components` の残りをファイル順に継続し、残りのダイアログ、メニュー、結果表示コンポーネントを確認する。
2. 静的 Form.vue の条件付き表示・disabled・値リセットなど、UI と状態管理の整合性を引き続き確認する。
3. 既存指摘との重複を避け、再現条件・原因・影響がコードから確定できるものだけを新規登録する。
4. 新規指摘は 86 番から連番にし、各指摘を独立したコミットとしてこのブランチだけに追加する。
5. 必要に応じて既存指摘を再検証し、誤りがあれば根拠を確認して修正または撤回する。

**レビューは未完了。** PR 作成、他ブランチへの書き込み、アプリ本体コードの修正は行わない。
