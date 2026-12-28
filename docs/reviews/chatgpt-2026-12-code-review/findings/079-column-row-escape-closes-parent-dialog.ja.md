# 79. ColumnRow／InfoTip の Escape 処理で親ダイアログまで閉じる

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/components/ColumnRow.vue`、`src/components/InfoTip.vue`、`src/components/ColumnListPicker.vue`、`src/components/DataReshapeDialog.vue`、`src/components/TestWizard.vue`、`src/components/VariableDefinitionsEditor.vue`、`src/components/VariableInspectorDialog.vue`、`src/components/SampleDataDialog.vue`、`src/components/WorksheetSearchDialog.vue`
- **該当箇所:** `ColumnRow.vue` 71–83行、`InfoTip.vue` 34–45行、`ColumnListPicker.vue` 103–106行、`DataReshapeDialog.vue` 184行、`TestWizard.vue` 192・230行、`VariableDefinitionsEditor.vue` 115・157行、`VariableInspectorDialog.vue` 157・266行、`SampleDataDialog.vue` 65・67行、`WorksheetSearchDialog.vue` 35・37行
- **重要度:** 中（ツールチップを閉じる操作で、編集中の親ダイアログまで閉じてしまう）

## 発生条件

ネイティブ `<dialog>` 内でツールチップを開き、Escape を押す。該当する利用経路は次のとおり。

- TestWizard 内の ColumnRow
- DataReshapeDialog 内の ColumnListPicker 経由の ColumnRow
- VariableInspectorDialog 内の VariableDefinitionsEditor 経由の InfoTip
- SampleDataDialog 内の InfoTip
- WorksheetSearchDialog 内の InfoTip

## 原因

ColumnRow は document の capture フェーズで keydown を監視し、Escape を受けると `hide()` を呼ぶが、イベントの既定動作をキャンセルせず、伝播も止めない。

InfoTip も document の keydown リスナーで Escape を受けると `close()` を呼ぶだけで、`preventDefault()`／`stopPropagation()` を行わない。

そのため Escape の keydown は親のネイティブ dialog にも到達し、ブラウザーが dialog の `cancel` イベントを発生させる。親側は `@cancel.prevent` で独自の close 処理を呼ぶため、ツールチップだけでなく親ダイアログも閉じる。

## 影響

ツールチップを閉じるために Escape を押しただけで、TestWizard、DataReshapeDialog、VariableInspectorDialog、SampleDataDialog、WorksheetSearchDialog 自体が閉じる。編集中の設定や回答途中の内容を確定せずにダイアログを閉じてしまう可能性がある。局所 UI の Escape 処理が親ダイアログの Escape 操作と競合している。

## 修正の方向

ツールチップ側が Escape を処理した場合は keydown の既定動作をキャンセルし、親 dialog の Escape 処理へ到達しないようにする。ColumnRow と InfoTip の両方で、親ダイアログを閉じる Escape とツールチップを閉じる Escape の優先順位を一貫させる。

## 根拠の区分

- **ソースを読んで確認:** ColumnRow.vue 71行で document の capture フェーズに keydown リスナーを登録し、80–83行では Escape に対して hide() だけを呼び、preventDefault／stopPropagation を行わない。
- **ソースを読んで確認:** InfoTip.vue 34–45行では document の keydown リスナーを登録し、Escape に対して close() を呼ぶだけで、preventDefault／stopPropagation を行わない。
- **ソースを読んで確認:** TestWizard.vue 192行はネイティブ dialog の cancel を close に結び付け、230行で ColumnRow をその内部に描画する。
- **ソースを読んで確認:** DataReshapeDialog.vue 184行もネイティブ dialog の cancel を close に結び付け、ColumnListPicker を内部に描画する。ColumnListPicker.vue 103–106行は候補行に ColumnRow を使う。
- **ソースを読んで確認:** VariableInspectorDialog.vue 157行はネイティブ dialog の cancel を close に結び付け、266行で VariableDefinitionsEditor を内部に描画する。同コンポーネントの115・157行は InfoTip を配置する。
- **ソースを読んで確認:** SampleDataDialog.vue 65・67行、および WorksheetSearchDialog.vue 35・37行は、InfoTip をネイティブ dialog 内に配置し、dialog の cancel で close を実行する。
- **未確認:** 実ブラウザーで各ツールチップ表示中に Escape を押し、親ダイアログが閉じることの操作確認。
