# コードレビュー進捗

- **対象リポジトリ:** `numero-uno-jpn/rStats-Studio`
- **対象ブランチ:** `review/chatgpt-2026-12` のみ
- **レビュー範囲:** 数値計算そのものの正確性は前提とし、Vue UI、状態管理、非同期処理、ファイル操作、ブラウザー API、画面遷移・アクセシビリティ、生成フォームなどのアプリ構築コードを確認する。
- **今回の指摘118を追加する直前の HEAD:** `2234cf07683f89698e1348873b07fdd4071e415f`

## 指摘の記録状況

- 既存の 25〜39 番は前回レビューで扱ったものとして重複確認の基準にする。
- 40〜57 番、59〜72 番、74〜150 番の個別指摘ファイルが `findings/` に存在する（計 104 ファイル）。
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
- 86 番は JoinSettings とメインのデータインポートの両方で、Excel シート切替中の非同期読み込みが競合し、選択したシートが古い結果に上書きされる問題を記録した。
- 87 番は JoinSettings の file input をリセットしないため、読み込み失敗後に同じファイルを再選択しても change が発生しない問題を記録した。
- 88 番は ValueHistogram の Plot 遅延読み込み失敗が捕捉されず、変換プレビューのヒストグラムが空白になる問題を記録した。
- 89 番は body へ Teleport されたメニューを Tab で閉じる際、起点ボタンへフォーカスを戻さないため、フォーカス順がページ先頭・文書末尾側へ飛ぶ問題を記録した。
- 90 番は Worker コンストラクターが同期例外を投げる環境で readData の main-thread fallback が実行されない問題に加え、pairs-runner でも active job が残ってペアグリッドの計算が停止する同種の経路を追記した。
- 91 番は検索時には表記正規化で一致する説明文が、markMatch では元文字列を単純比較するためハイライトされない問題を記録した。
- 92 番はインポートしたプロジェクト内の SVG がサニタイズされず、レポート HTML にそのまま挿入されるため、細工された SVG から XSS が成立し得る問題を記録した。
- 93 番は通常の CSV／TSV と Table 1 の CSV／TSV 出力で数式開始文字を無害化せず、外部データの文字列が Excel 等で数式として評価され得る CSV Injection を記録した。
- 94 番は missingRange の null／空文字を Number() が 0 に変換するため、空の範囲が 0–0 として受け入れられ、ゼロ値を欠損扱いにする問題を記録した。
- 95 番は `__proto__` を列名として許すため、通常オブジェクトへの動的プロパティ代入で CSV インポート時や Worksheet 同期時に列値が失われる問題を記録した。
- 96 番はレポート snapshot の JSON clone が NaN／Infinity を null に変換し、レポート保存時に非有限値を失う問題を記録した。
- 97 番は GeneratedField の More settings リセットが入力方式を戻さず、列選択モードに取り残す問題を記録した。
- PasteTableDialog の YAML 非同期検証中に閉じた後も結果が反映される候補は、前回の未保存レビュー #28「古い非同期検証結果の反映」と同じ問題領域のため、新規指摘として登録しない。
- 98 番は ContingencyForm の連続列候補判定が行フィルター前の全行を使うため、フィルター後に2水準となる列が選択肢から除外される問題を記録した。
- 99 番は FrequenciesForm で行フィルターにより検定対象水準が消えても `frequencyTestLevel` が残り、実行時に対象水準が見つからず失敗する問題を記録した。
- 100 番は Contingency の診断精度検定で、行フィルター後に陽性・疾病水準が候補から消えても選択値が残り、実行時にテーブルへ水準を配置できず失敗する問題を記録した。
- 101 番は TSCV のローカルな Box-Cox 入力モードが同一セクションのプリセット読み込みでリセットされず、保存設定と UI 表示が不一致になる問題を記録した。
- 102 番は Table 1 に登録済みの変数を ID 役割へ変更しても、既存対象行・グループ列・相関列が Builder とウィザードに残り続ける問題を記録した。
- 103 番は大規模ワークシートで末尾へのスクロールがバックグラウンド行生成を先に完了させると、完了通知が失われ、後から生成された行にフィルター除外表示が付かない問題を記録した。
- 104 番は R コードへデータを直接埋め込む際、1セルの長い文字列を分割せず1行に出力し、R コンソールの4095バイト上限を超える問題を記録した。
- 105 番は R コードの確認用数値を生成する際、名前付き数値配列の途中の null を先に除外するため、後続の統計量名と数値の対応がずれる問題を記録した。
- 106 番は既存の非標準曲線形状を編集する際、形状を反映する前に「その他」の折りたたみ状態を決めてしまい、現在選択中の形状が隠れる問題を記録した。
- 107 番は確認ダイアログが別の確認要求で置き換えられると、ホストが元の起点要素ではなく旧ダイアログ内の要素をフォーカス復帰先として保存する問題を記録した。
- 108 番は直接入力のクリア／例読み込みの Undo 通知が、後続編集の有無を確認せず古いテーブル・設定スナップショットを復元し、後続編集を失わせる問題を記録した。
- 109 番は結果言語 composable のデフォルト引数が localStorage getter に直接触れるため、ストレージ取得時に例外を投げる環境では内部 try/catch より先に初期化が失敗する問題を記録した。
- 110 番は `undoIfLatest()` が指定エントリーの handler が `false` を返した場合にも通常の `undo()` を続け、別の古い操作を取り消してしまう問題を記録した。
- 111 番はキャンセル済みまたは古いデータ読込が後から完了すると、現在選択中の別ファイルのインポート状態を上書きする問題を記録した。
- 112 番はプロジェクトファイルのダウンロードで Blob URL をクリック直後に revoke し、ブラウザーによって保存処理が失敗する可能性を記録した。
- 113 番はリロード用 Undo 履歴のサイズ判定が現在のデータ量だけを参照し、履歴内に残る過去の巨大なデータスナップショットを見落とす問題を記録した。
- 114 番は PlotChart のブラシ選択が pointercancel を処理しないため、キャンセル後も古い選択矩形が残る問題を記録した。
- 115 番は Resume ダイアログから複数の保存済み作業を続けて開くと、読み込み完了順で画面が上書きされ、最後に選んだ作業と異なる作業が開く問題を記録した。
- 116 番は ReportBuilder が図のキャプチャ中でも保存を許可し、キャプチャ完了前の複製を保存するため、保存済みレポートから図が欠落する問題を記録した。
- 117 番は別ドラフト用に開始した非同期図キャプチャが、完了時に現在のドラフトを参照するため、切り替え後の保存済みレポートの図を上書きする問題を記録した。
- row-filter の `nameAt()` に関する候補は、`found.filter(callback)` の callback が空配列では実行されず、`found[0]` も評価されないため誤指摘と確認し、登録しなかった。
- ModelPartDialog の既存形状が隠れるという仮説は、immediate watcher が同期実行され、後続の `others` 初期化に反映されることから誤りと判断して削除した。誤指摘は登録数に含めていない。

## 主に確認済みの領域

- Composables: Notebook 実行・再計算、分析プリセット、データセット編集と Undo、データインポート、直接入力、Work セッション、結果言語、画面履歴、列要約、分析オプション・選択状態、プロジェクトファイルの入出力。
- Components: Worksheet、列選択・並べ替え、変数定義編集、変換ダイアログ、結果表示・エクスポート、ChartBuilder、ReportBuilder、CodeDialog、RowFilterBar、各種 dialog/menu。
- Generated forms: GeneratedForm、GeneratedControl、GeneratedField、ModelListPicker、form-state、definition、run、UI metadata loader。
- Analysis forms: 全 32 個の Form.vue を検索し、非同期処理・watch を持つものを中心に確認。Regression、DID、frequencies、multivariate、group-tests、summary-means、group-comparison の関連フォームを個別確認。
- Services/workers: Worksheet 仮想化・同期、分析実行 Worker、データ読込 Worker、ペア計算 Worker、Notebook 状態、データ定義、Work/Tab 保存、コード生成、tab-store／WorkStore の排他・永続化・クロスタブ通知、row-filter、プロジェクトファイル、レポート出力、テキスト／表エクスポート、サンプルデータ取得、ファイル読込・文字コード、分析署名・スナップショット・検索、CSV/TSV 入出力。
- E2E／unit tests: Notebook、Work セッション、Worksheet 同期・フィルター、画面履歴などの関連テストを必要に応じて照合。
- 今回の追加確認: `AnalysisPresetButton.vue`、`AppIcon.vue`、`CodeDialog.vue`、`ResultColumnsDialog.vue`、`ResultExportMenu.vue`、`TextExportDialog.vue`、`TsCvResults.vue`、`fields/CheckField.vue`、`fields/ChoiceField.vue`、`fields/ColumnField.vue`、`fields/EngineFields.vue`、`fields/FactorOrderField.vue`、`fields/FormField.vue`、`fields/FormulaField.vue`、`fields/GoalField.vue`、`fields/IndexListField.vue`、`fields/MoreOptions.vue`、`fields/NumberField.vue`、`fields/NumberListField.vue`、`fields/TermsField.vue`、`fields/TextField.vue`、`fields/use-option.js`、`transforms/CombineSettings.vue`、`transforms/CutSettings.vue`、`transforms/DateSettings.vue`、`transforms/ExpressionSettings.vue`、`transforms/FillSettings.vue`、`transforms/JoinSettings.vue`、`transforms/NumberSettings.vue`、`transforms/ParseSettings.vue`、`transforms/RecodeSettings.vue`、`transforms/RowPicker.vue`、`transforms/TablePreview.vue`、`transforms/TotalSettings.vue`、`transforms/TransformPreview.vue`、`transforms/ValueHistogram.vue`、`icons.js`、`services/analysis-search.js`、`services/analysis-seed.js`、`services/analysis-signature.js`、`services/analysis-steps.js`、`services/analysis-input-snapshot.js`、`services/analysis-list.js`、`services/page-turns.js`、`services/plain-copy.js`、`services/text-export.js`、`services/table-export.js`、`services/sample-datasets.js`、`services/fileBytes.js`、`services/file-encoding.js`、`services/read-data.js`、`services/rstats-io.js`、`services/dataset-versions.js`、`services/dataset-audit.js`、`services/dataset-history.js`、`services/xlsx-dates.js`、`services/xlsx-merged.js`、`services/yaml.js`、`services/project-file.js`、`services/tab-store.js`、`services/work-store.js`、`services/worksheet-sync.js`、`services/worksheet-window.js`、`services/tab-settings.js`、`services/notebook.js`、`services/analysis-dependencies.js`、`services/card-models.js`、`services/analysis-runner.js`、`services/analysis-comparison.js`、`services/column-mapping.js`、`services/column-candidates.js`、`services/column-role.js`、`services/column-title.js`、`services/pasted-data.js`、`services/pasted-table.js`、`services/code-check.js`、`services/r-code.js`、`services/analysis-export.js`、`services/figure-editor.js`、`services/figure-size.js`、`services/number-list.js`、`services/statistical-format.js`、`services/rstats-areas.js`、`services/used-rows.js`、`services/smooth-scroll.js`、`components/PasteTableDialog.vue`、`services/pasted-data.js`、`services/yaml.js`、`services/time-order.js`、`services/temporal-display.js`、`services/settings-restored.js`、`services/sortable.js`、`services/analysis-code.js`、`services/pairs-grid.js`、`services/pairs-runner.js`、`services/pairs-grid-export.js`、`services/column-distribution.js`、`services/mini-distribution.js`、`services/notable-values.js`、`services/chart-export.js`、`services/result-table.js`、`services/report-options.js`、`services/report-section.js`、`services/result-names.js`、`services/operation-log.js`、`services/relative-time.js`、`services/typing.js`、`src/generated/GeneratedField.vue`、`src/analyses/contingency/Form.vue`、`src/analyses/frequencies/Form.vue`、`src/analyses/frequencies/run.js`、`src/analyses/contingency/run.js`、`src/analyses/tscv/Form.vue`、`src/components/TableOneBuilder.vue`、`src/components/TableOneWizard.vue`、`src/services/table-one.js`、`src/services/worksheet-window.js`、`src/components/Worksheet.vue`、`src/services/analysis-signature.js`、`src/services/pasted-data.js`、`src/composables/useDataImport.js`、`src/data/csv.js`、`src/services/analysis-code.js`、`src/services/column-candidates.js`、`src/composables/useDatasetEditing.js`、`src/services/worksheet-sync.js`、`src/services/frequencies.js`、`src/services/summary-table.js`、`src/services/count-table.js`、`src/services/test-wizard/survival.js`、`src/analyses/survival/run.js`、`src/services/transforms/derived-columns.js`、`src/services/test-wizard/survival.js`、`src/analyses/cuminc/run.js`、`src/services/test-wizard/survival.js`、`src/composables/useTestWizard.js`、`src/components/TestWizard.vue`、`src/services/test-wizard/flow.js`、`src/services/test-wizard/agreement.js`、`src/services/test-wizard/diagnostic.js`、`src/services/test-wizard/survival.js`、`src/services/analysis-signature.js`、`src/services/transforms/derived-columns.js`、`src/services/analysis-code.js`、`src/services/code-check.js`、`src/services/r-code.js`、`src/services/app-values.js`、`src/services/analysis-code.js`、`src/components/ModelPartDialog.vue`、`src/components/fields/FormulaField.vue`、`src/components/AppDialogHost.vue`、`src/composables/useNotifications.js`、`src/composables/useDirectEntry.js`、`src/composables/useResultLanguage.js`、`src/composables/useUndoHistory.js`、`src/composables/useDatasetEditing.js`、`src/composables/useDataImport.js`、`src/services/text-export.js`、`src/services/yaml.js`、`src/services/project-file.js`、`src/composables/useTabState.js`、`src/composables/useAnalysisNotebook.js`、`src/services/column-distribution.js`、`src/components/ColumnOverviewItem.vue`、`src/services/transforms/dates.js`、`src/components/DataTransformDialog.vue`、`src/components/DataReshapeDialog.vue`、`src/services/transforms/derived-columns.js`、`src/services/analysis-signature.js`、`src/services/dataset-versions.js`、`src/components/VariableInspectorDialog.vue`、`src/components/Worksheet.vue`、`src/services/analysis-dependencies.js`、`src/services/rstats-io.js`、`src/data/validation.js`、`src/composables/useDatasetEditing.js`、`src/components/ColumnListPicker.vue`、`src/components/SortableList.vue`、`src/composables/useResultExport.js`、`src/services/report-section.js`、`src/components/ReportFigureCapture.vue`、`src/services/chart-export.js`、`src/services/table-export.js`、`src/services/analysis-runner.js`、`src/composables/useAnalysisNotebook.js`、`src/services/analysis-export.js`、`src/services/dataset-audit.js`、`src/services/analysis-dependencies.js`、`src/composables/useDatasetEditing.js`、`src/services/transforms/derived-columns.js`、`src/composables/useProjectFiles.js`、`src/composables/useTabState.js`、`src/services/dataset-history.js`、`src/components/PlotChart.vue`、`src/composables/useWorkSession.js`、`src/components/ResumeDialog.vue`、`src/components/ReportBuilder.vue`、`src/components/ReportFigureCapture.vue`、`src/composables/useWorkSession.js`、`src/composables/useProjectFiles.js`、`src/components/WorkMenu.vue`、`src/analyses/group-comparison/RankOptions.vue`、`src/analyses/group-tests/GroupsForm.vue`、`src/data/validation.js`、`src/components/LinearRegressionResults.vue`、`src/analyses/shared.js`、`src/analyses/correlation-regression/run.js`、`src/analyses/glm/run.js`、`src/charts/chart-layout.js`、`src/charts/types/box.js`、`src/data/csv.js`、`src/composables/useDataImport.js`、`src/charts/types/histogram.js`、`src/charts/types/heatmap.js`、`src/charts/types/datecount.js`、`src/charts/types/box.js`、`src/composables/useAnalysisPresets.js`、`src/services/section-options.js`、`src/components/fields/ColumnField.vue`、`data/csv.js`、`services/table-one-format.js`、`data/validation.js`、`data/analysis-presets.js`、`data/engine-definitions.js`、`data/engine-settings.js`、`data/test-wizard-sources.js`、`data/search-words.js`。92〜96番は外部入力・データ定義・出力境界の整合性を確認して登録した。97番は生成フォームの入力状態とリセット処理を確認して登録した。PasteTableDialog の非同期キャンセル競合は既存の未保存レビュー #28 と重複するため、新規登録しなかった。98番は行フィルター後の候補列不一致を確認して登録した。99番は行フィルター後の度数検定対象水準の stale state を確認して登録した。100番はContingencyの診断水準の stale state を確認して登録した。101番はTSCVのローカルなBox-Coxモードの設定復元不整合を確認して登録した。102番はTable 1の既存対象行・グループ列・相関列がID役割へ変更後も残る問題を確認して登録した。103番は仮想スクロールで末尾へ先に移動した場合の行フィルター除外表示漏れを確認して登録した。104番はRコードへ同梱する長文セルがコンソール行長上限を超える問題を確認して登録した。105番はRコードの確認用数値で、null要素の後の統計量名がずれる問題を確認して登録した。106番は既存の非標準曲線形状の編集で現在値が折りたたまれる問題を確認して登録した。107番は確認ダイアログ置換後のフォーカス復帰先が失われる問題を確認して登録した。110番はundoIfLatestが指定対象を取り消せない場合に別の古い操作まで取り消す問題を確認して登録した。113番はリロード用Undo履歴のサイズ判定が過去の巨大スナップショットを見落とす問題を確認して登録した。114番はPlotChartのブラシ選択がpointercancel後に残る問題を確認して登録した。116番は図キャプチャ中にレポート保存すると保存済みデータから図が欠落する問題を確認して登録した。117番は未保存のWorkがプロジェクトファイル読込で確認なく置き換わる問題を確認して登録した。118番候補（RankOptionsのspread引数上限）は既存75番と重複するため撤回した。新しい118番は回帰キャリブレーション図の大規模配列spread問題を登録した。119番は箱ひげ図・ヒストグラムのレイアウト計算にある同種の別コードパスを登録した。120番は高カーディナリティのヒートマップのセル値spreadによる描画失敗を登録した。121番は日付カウント図の多数バーをspreadする期間算出で描画が失敗する問題を登録した。122番は箱ひげ図のバイオリン密度曲線をspread／pushする処理で多数カテゴリの図データ生成が失敗する問題を登録した。123番はCSVの先頭空行により区切り文字の自動判定が誤る問題を登録した。124番はJSON/YAML／プロジェクトファイル出力で負のゼロの符号が失われる問題を登録した。125番はミニヒストグラムが極端な有限値の範囲計算で失敗する問題を登録した。126番は12時間表記の時0が有効な別時刻へ誤変換される問題を登録した。127番はUTCオフセットの範囲検証漏れで不正なタイムゾーンを受理する問題を登録した。128番はデータ変換・再構成ダイアログのloadCore失敗が未処理でLoadingに残る問題を登録した。129番はインポート列名と内部行メタデータ名の衝突で列値が上書きされる問題を登録した。130番は順序付き列選択の並べ替えで未解決IDが失われる問題を登録した。131番はプレーンテキストレポートコピーが非同期キャプチャ後のclipboard呼び出しで失敗する問題を登録した。132番はWorker非対応時のメインスレッド分析が停止要求を受けても中断されない問題を登録した。133番は分析結果JSONエクスポートで非有限数値がnullになる問題を登録した。134番は監査ログのセル比較が負のゼロと正のゼロを同一視する問題を登録した。135番は再計算エンジン読み込み失敗時にlive派生列が古い値のまま残る問題を登録した。136番は分析シグネチャとデータ版キーが負のゼロと正のゼロを同一視し、古いNotebookカードをlatestと誤判定する問題を登録した。137番はデータセット版の縮小で行メタデータと元行名が失われる問題を登録した。138番は小数点カンマの1列貼り付けをCSV区切りと誤判定する問題を登録した。139番は生成JavaScriptコードのknownがNaNを欠損として除外しない問題を登録した。140番はanalysis-codeのデータキーがセル型を区別せず、モデルコードを誤再利用する問題を登録した。141番はanalysis-codeのJavaScriptコード生成が負のゼロを正のゼロに変える問題を登録した。142番は数値文字列をbinary/counts候補が拒否する問題を登録した。143番は度数表で数値と同じ文字列ラベルが別カテゴリになる問題を登録した。144番はSummary／Events手入力表のサンプルサイズ・件数検証漏れを登録した。145番は生存時間WizardがInfinityの時刻を受け入れる問題を登録した。146番は打ち切りなしを選んでもcencodeに固定文字列censoredを渡す問題を登録した。147番は競合イベントをまとめる式が先頭2水準しか含めない問題を登録した。148番はデータ変更後もTest Wizardが古い回答を再利用する問題を登録した。149番はAgreement Wizardが名義尺度と順序尺度を混在して重み付き一致度を推奨する問題を登録した。150番はTest Wizardのカテゴリ値のR文字列引用処理が不完全な問題を登録した。151番は対応分析の旧形式の補助カテゴリ位置指定が、行フィルターやデータ変更後の現在のカテゴリ一覧で再解釈され、別カテゴリへずれるか無効な位置になる問題を登録した。152番は傾向スコア解析の初心者向けガイドがpsMethodに依存する一方、GUIDE_SETTINGSに同設定がなく、マッチング／重み付けを切り替えてもガイドの順序が更新されない問題を登録した。153番は貼り付け表の解析が上限確認前に行配列をspreadしており、大きなTSV／CSVで引数上限を超えて例外終了する問題を登録した。154番はLDAの新規データ予測で、同じ表示ラベルを持つカテゴリ予測変数の項が表示ラベルを識別キーにしているため混同される問題を登録した。155番はLDAの新規データ入力で、タブ区切り貼り付けでもカテゴリ値に含まれるカンマ／セミコロンを列区切りとして分割し、有効な値を拒否する問題を登録した。156番は階層的クラスタリングのmembersの要素数を使用行数と照合せず、rStats.jsのhclust実行時に初めてエラーになる問題を登録した。157番はLDAの群変数候補から数値型の順序尺度列が除外され、カテゴリ列を群変数として選択できない問題を登録した。158番は多変量解析で選択済みの列をID尺度へ変更しても、実行時検証が候補外の列を拒否せず、LDA・MANOVA・数値多変量解析で使用する問題を登録した。159番は傾向スコア解析で選択済みの治療変数・共変量・アウトカム等をID尺度へ変更しても、実行側が候補外の列を拒否せずモデルに使用する問題を登録した。160番は傾向スコア解析で治療変数を既存共変量へ変更した場合や共変量列を削除した場合に、無効な共変量が黙って除外され、残りの共変量で解析が続く問題を登録した。161番は分割表の行・列変数を層別変数と重複させると、層別設定が黙って無効になり非層別解析が実行される問題を登録した。162番は分割表の行変数と列変数に同じ列が残っていても、自己クロス集計と検定を実行できる問題を登録した。163番は相関分析で目的変数と説明変数に同じ列が残っていても、自己相関を実行できる問題を登録した。164番は群間比較で順序尺度のアウトカム列を群変数にも指定でき、同じ変数を自分自身の群分けに使う検定を実行する問題を登録した。165番は生存時間解析で時間列と状態列に同じ列が残っていても、二値列を時間・状態の両方に使って解析できる問題を登録した。166番は差の差分析でアウトカム・群変数・時点変数の列 ID が重複しても実行側が拒否せず、同じ列を複数の役割に使う問題を登録した。重複再照合により、108番候補は既存60番、109番候補は既存52番、111番候補は既存45番・59番、112番候補は既存83番、115番候補は既存47番、ReportBuilderの旧117番候補は既存84番と重複すると判明したため、各候補ファイルを撤回した。

## 次の作業

- **今回の再開時 HEAD:** `38fbce971500a54f9f1e17ec5c1a016945ba15df`

1. `src/analyses` の実行モジュールと Form.vue、各フォーム補助コンポーネントを順に確認する。特に条件付き表示・disabled・値リセット・非同期処理・選択列の適格性を調べる。
2. 解析フォームから呼ばれるサービスの入力検証と、フォーム側の候補制約が一致しているか照合する。
3. 既存指摘との重複を避け、再現条件・原因・影響がコードから確定できるものだけを新規登録する。
4. 新規指摘は 161 番から連番にし、各指摘を独立したコミットとしてこのブランチだけに追加する。
5. 必要に応じて既存指摘を再検証し、誤りがあれば根拠を確認して修正または撤回する。

**レビューは未完了。** PR 作成、他ブランチへの書き込み、アプリ本体コードの修正は行わない。
