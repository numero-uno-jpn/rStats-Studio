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
