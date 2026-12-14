# rStats Studio — 次期実装計画（出力・監査・可視化品質）

更新日: 2026-12-14
対象ブランチ: `work/vue3-dashboard-foundation`
PR #1: Draft維持。mainへのマージ禁止。
統計エンジン: `@numero-uno-jpn/rstats@1.44.0`

## 目的

既存の分析ワークフロー（記述統計、検定、回帰/GLM、生存、メタ解析、時系列、多変量解析、LDA、CA、MDS、k-means、順序ロジスティック等）を再実装せず、研究で使う成果物の保存・監査・共有と、チャートの完成度を高める。

## 絶対条件

- 推定、検定、分布、距離、座標、予測、信頼区間、平滑化、効果量などの統計計算はrStats.jsに委譲する。Studioで独自実装しない。
- Studioの単純処理は入力検証、データ/行ID整列、CSVエスケープ、表示用座標整形などに限定する。
- rStats.jsはread-only。8言語（en/ja/zh/ko/es/de/fr/pt-BR）を維持。
- MIT、ブラウザ内処理、静的GitHub Pages、Jspreadsheet CEのみ。Pro依存・サーバー送信・テレメトリ禁止。
- PR #1はDraft。main変更・マージ禁止。

## Phase A — 出力の忠実性と形式拡張

1. 現状のCSV/JSON出力経路とNotebook結果オブジェクトを棚卸しする。
2. CSV/TSV出力のround-tripテストを拡充する（BOM、CRLF/LF、引用符、カンマ/タブ、改行、空文字/null、先頭ゼロ、Unicode、日本語、数値精度）。
3. 図のSVG出力を検証する。SVGは実際のPlot SVGを出力し、軸・凡例・フォント・clip領域を保持する。DOM未描画時や複数図で誤ったSVGを取得しない。
4. PNG出力を追加する場合はSVGからのブラウザ変換とし、背景・DPI相当スケール・日本語フォント・大きな図の失敗をテストする。
5. PDFはブラウザ印刷を第一候補とし、印刷専用CSSで結果・図・注記・ページ分割を整える。サーバーや重い非MIT依存を導入しない。
6. 結果JSONは実行時snapshotとrStats.jsの生結果を保持し、format文字列から値を逆解析しない。

完了条件: 各形式の出力が入力/描画元と整合し、失敗をユーザーに通知し、8言語で操作可能。

## Phase B — 永続的な監査ログ

1. 現在のUndo/Redoと変更履歴の責務・保存上限を確認する。
2. Undo/Redoとは独立したappend-only監査記録を設計する。イベントは時刻、操作種別、対象dataset revision、行/列ID、変更前後の値または安全な差分、実行元を必要最小限保持する。
3. 個人情報・患者情報の誤保存を避けるため、監査記録にセル値を含めるかは明示的な設計判断とし、初期設定は値を複製せず構造的変更と件数のみを保存する。
4. 監査ログの検索、フィルタ、エクスポート、project保存/復元、上限/削除ポリシーを定義する。
5. 8言語UIとキーボード操作を追加。

完了条件: 通常Undo履歴が切り詰められても監査履歴の定義済み保持範囲は独立し、再読み込み/project往復後も整合する。

## Phase C — 依存関係再計算の堅牢性

1. Notebookの依存推定が列・重み・層別・cluster・formula変換をどこまで把握するか監査する。
2. 明示的に追跡できない依存は従来どおりdataset-wide invalidationへ倒す。誤った部分再計算をしない。
3. 再計算中の連続編集、削除、並べ替え、project切替、タブ再読込、エラー/キャンセルの競合をE2E化する。
4. immutable snapshot、revision、stale表示、結果固定の規則を検証する。
5. 競合時に古い結果が新しい結果を上書きしないことを保証する。

完了条件: race/failure/reloadのE2Eが安定し、失敗時にデータ・Notebookを破損しない。

## Phase D — 統計チャート網羅性監査

1. rStats.js 1.44.0の`/plot`と各分析APIのplot-data公開関数を宣言・実行時両面から列挙する。
2. Studioの既存チャートをAPI単位で対応表にする（統合済み、API Workbenchのみ、未統合、APIなし）。
3. 少なくとも分布/QQ、回帰診断・較正、ROC、Kaplan–Meier/Cox、forest/funnel、時系列/予測/ACF/PACF/CCF、管理図、Bland–Altman、多変量（PCA/LDA/CA/MDS/cluster）の図を点検する。
4. 新しい図はrStats.jsのplot-dataまたは統計結果を入力とし、Observable Plotは描画のみ担当する。
5. 軸ラベル、単位、凡例、群名、CI、欠損/除外、サンプル数、アクセシビリティ、SVG出力を検証する。
6. 不足図を追加する前に、対応するrStats.js APIが実在し、入力契約と戻り値を確認する。APIがなければStudio側で統計計算を代用しない。

完了条件: APIごとの可視化対応表、優先順位、統合テストが存在し、未対応は明示される。

## 実行手順

Phase Aから順に、小単位で実装・Node tests・build・Playwrightを実施し、各単位の後にPROGRESS.mdとHANDOFF.mdを更新する。CIの失敗を解消するまで次の機能追加を重ねない。必要に応じてこの計画を更新する。

## 現行実装の事前監査メモ（2026-12-14）

- `src/data/csv.js` のparserは、空フィールドだけで構成されるdelimiter付きレコード（例: `,`）も空行として破棄していた。空の観測行が黙って失われるためPhase Aの先行修正対象とした。
- `src/services/dataset-audit.js` は現在、セル変更のbefore/after値および列追加/削除時の値を監査ログに複製している。PR説明の「監査要約にセル値をコピーしない」という説明とは一致しない。Phase Bではデータプライバシー上の影響を優先して監査ログ仕様・既存プロジェクト互換性・UI説明を修正する。移行時に既存ログをどう扱うか明示し、無断で消去しない。
- ChartBuilderにはヒストグラム、density、ECDF、Q-Q、ROC、ACF/PACF/CCF、bar、box、scatter、lineがあり、統計由来データはrStats.js plot-dataを利用している。これらは既存機能として再実装せず、Phase Dで宣言APIとの対応と境界ケースを監査する。


## Phase B 実装記録 — 2026-12-14（監査イベントの値非保存化）

- 新規監査イベントをschemaVersion 2 / `valuePolicy: metadata-only` とし、セルのbefore/after値、行オブジェクト、行ID、セル値を保存しない。
- セル変更は変更件数・影響行数・影響列数に集約。行追加/削除も件数のみ。列構造と変数メタデータは構造情報・変更フィールド名に限定する。
- 既存プロジェクト内の旧形式監査履歴は自動削除・書換えしない。schemaVersion 2でない既存記録がある場合、UIで過去のセル値を含む可能性を警告する。新規イベントは値非保存。
- 監査履歴の詳細表示を新schemaに対応させ、旧形式の値付きイベントも従来どおり読めるようにした。
- 8言語の説明文・旧形式警告を追加。
- 回帰テストを、セル値・行ID・追加行の値が新規イベントJSONに含まれないことを検証する内容へ変更。
- 実装コミット: `6c5f112`（監査生成）、`893376d`（テスト）、`d16b8f3`（表示）、`f5e3198`（i18n）、`7fdfdf1`（テスト修正）。
- Push workflow `49278050033` と PR workflow `49278060693` を起動。Node tests / build / Playwright / Pages結果は未確認。この状態ではPhase B完了と判定しない。

### Phase B 次の作業
1. CI結果を確認し、失敗があれば修正して再実行。
2. project file往復で旧形式監査履歴が保持され、新形式イベントが値非保存のまま復元されることをテスト。
3. 監査履歴の検索・操作種別フィルタ・JSON/CSVエクスポートを追加し、保持上限・削除ポリシーを文書化。


## Phase B 追加実装 — 監査履歴の検索・絞り込み・エクスポート

- 監査イベントの検索・操作種別フィルタを追加。検索対象は操作名、変更種別、列名・メタデータ名に限定し、旧形式履歴に残るセル値や行IDは検索インデックスに含めない。
- 絞り込み結果をJSONでエクスポートできるようにした。出力に形式名、エクスポート日時、保持上限、旧形式履歴を含む可能性のフラグを付ける。
- 監査履歴の保持方針を「最新5,000イベント」に明記。既存の append 処理も上限5,000件を維持する。
- 8言語の検索・フィルタ・エクスポート・保持上限の文言を追加。
- unit test: 検索/操作種別絞り込み、旧形式のセル値を検索しないこと。
- E2E: 行追加→検索→操作種別フィルタ→JSONダウンロードの一連の動作を追加。
- 関連コミット: `b5a0afe`, `8bbad50`, `dcb6ebf`, `451d24f`, `dbf9b9d`, `9aa26f8`。
- API Workbenchのオーバーロード選択・GUI→Formula→GUI往復も修正。Formula文字列がGUI生成時と同じならオーバーロードを保持し、編集時は再推定。E2EのselectOptionは値を明示して曖昧なラベル一致を避ける。
- CI: 監査フィルタ実装前のコミット `5bb0248` では unit tests/build/E2E すべて成功。今回の検索/エクスポート追加を含む最新コミットは CI 再実行待ち。

Phase B は最新コミットでの CI 成功を確認後に完了とする。


## Phase B 完了 — 2026-12-14

- 監査イベントの値非保存化、旧形式警告、project round-trip、検索/操作フィルタ、JSONエクスポート、5,000件保持方針を実装。
- Push workflow `49282067822` と PR workflow `49282077712` はともに成功。Playwrightの監査検索/JSONダウンロードテストを含む。
- GitHub Pages deploy jobも成功。現在のブランチ成果物はリポジトリの共有Pages URLに公開されている（独立したpreview URLではない）。

## Phase C 実装記録 — 2026-12-14（CI待ち）

- 依存推定をversion 2へ更新。回帰重み/ordinal offset、survivalのdelayed-entry・subject ID・weights、multivariateのPCA/cluster/MDS・MANOVA・LDA・CAを明示的に追跡する。
- カスタムformula、未知multivariate method、必要列不明はdataset-wideへ倒す。旧versionまたは形状不正のdependency snapshotもfail-closedとし、reload時にstale化して再計算する。
- background実行guardをexecution sequence・record ID・running statusで検証可能な関数に分離。削除/中断/stale化されたrecordへの遅延結果書き込みを拒否する。
- reload時は同一dataset/revisionで現行dependency versionの「直前status=latest」のみlatestに復帰。それ以外の中断run/古いdependencyはstale化。
- 既存record更新時の`resultRevision`を実際の入力snapshot revisionに統一（現在のdataset revisionを誤記しない）。
- failure stateを共通patch関数に分離し、入力不変ならerror、実行中に入力が変わった場合はstaleにする。
- unit tests: dependency coverage、version/malformed fail-closed、row/order changes、queue coalescing、in-flight invalidation、background guard、reload recovery、failure transition。
- E2E: reload後に有効な中断分析が再計算され、無効な分析がerrorとして確定するシナリオを追加。
- 最新コードのCIは未確認。成功を確認してからPhase Cを完了扱いとする。


## Phase C 完了 — 2026-12-14

- dependency schema v2の対応漏れを修正。入力snapshot生成と再現性exportもv2を受け入れるよう統一した。これによりreportの入力パネル、固定Notebookの再現性export、現行エンジン比較に必要なsnapshotが復元される。
- 旧dependency versionはload時にstale化し、現行schemaで再計算する。fixed recordは固定の意図を尊重して自動更新しない。
- reload recovery + 成功/失敗するbackground queueのE2Eを含め、Node tests/build/Playwright全件成功。
- Push workflow `49286338657`、PR workflow `49286346636` とも成功。Pages deployも成功。
- Phase Cは完了。次はPhase D（chart coverage / chart-data contract / accessible chart rendering）へ進む。


## 2026-12-14 — Phase A execution checkpoint

- Implemented negative-zero preservation in CSV/TSV serialization and added round-trip tests for BOM, LF/CRLF, and IEEE-754 values.
- Added browser-level assertions against the downloaded SVG artifact and hardened reproducibility JSON object-URL lifecycle.
- Existing E2E coverage for CSV/TSV BOM and print/PDF pagination was verified by inspection.
- Final CI is pending; intermediate runs were cancelled by newer commits and are not accepted as evidence.
- Phase A remains IN PROGRESS until the final head passes Node tests, API metadata check, build, all Playwright tests, and Pages deployment.


## 2026-12-14 — Supplementary Phase A completed

- Final push run 49290816308 passed Node tests, build, all 77 Playwright tests, Pages artifact upload and deployment. Final PR run 49290827906 passed Node tests, build and all Playwright tests; deployment was skipped for the PR event as expected.
- Negative-zero CSV/TSV round-trip, IEEE-754/BOM/LF/CRLF tests, actual SVG download assertions and JSON download object-URL lifecycle hardening are validated.
- This supplementary output-hardening unit is complete. It does not replace or reorder the canonical docs/NEXT_WORK_PLAN.ja.md phases.


## 2026-12-14 — Phase D: Baujat plot-data integration

- The meta-influence workflow uses `baujatPlotData` on an FE `RmaResult` created by rStats.js from the same yi/vi inputs. The source `metagen` result is a `MetaResult` and is not accepted by the plot API. A direct fixture verifies parity against `tests.baujat(metagen(...))`; the Studio only converts SE to variance and maps returned layer fields to study labels.
- Added a direct parity fixture: `baujatPlotData(rma(yi, se², {method:'FE'}))` must reproduce the x/y coordinates from `tests.baujat(metagen(yi, se))`, in addition to the existing `RmaMhResult` fixture. Browser test checks all study points render.
- Remaining dedicated workflow gaps after this step: `labbePlotData`, `emmipData`, `emmPlotData` (pending CI confirmation before updating the coverage ledger count).
