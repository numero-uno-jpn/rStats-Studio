# 79. ColumnRow のツールチップで Escape を押すと親ダイアログまで閉じる

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/components/ColumnRow.vue`、`src/components/ColumnListPicker.vue`、`src/components/DataReshapeDialog.vue`、`src/components/TestWizard.vue`
- **該当箇所:** `ColumnRow.vue` 71–83行、`ColumnListPicker.vue` 103–106行、`DataReshapeDialog.vue` 184行、`TestWizard.vue` 192・230行
- **重要度:** 中（列のツールチップを閉じる操作で、編集中の親ダイアログまで閉じてしまう）

## 発生条件

ネイティブ `<dialog>` 内にある ColumnRow の行へポインターを置くか、キーボードでフォーカスしてツールチップを開き、Escape を押す。実際の利用経路として、TestWizard は ColumnRow を直接使い、DataReshapeDialog は ColumnListPicker 経由で ColumnRow を使っている。

## 原因

ColumnRow はツールチップ表示中に document の capture フェーズで keydown を監視し、Escape を受けると `hide()` を呼ぶ。しかし、このハンドラーはイベントの既定動作をキャンセルせず、伝播も止めない。

そのため Escape の keydown は親のネイティブ dialog にも到達し、ブラウザーが dialog の `cancel` イベントを発生させる。親側は `@cancel.prevent` で独自の close 処理を呼ぶため、ツールチップだけでなく親ダイアログも閉じる。

## 影響

ツールチップを閉じるために Escape を押しただけで、TestWizard や DataReshapeDialog 自体が閉じる。特に DataReshapeDialog では、編集中の変換設定を確定せずにダイアログを閉じてしまう可能性がある。ColumnRow の「Escape でツールチップを閉じる」という局所動作が、親ダイアログの Escape 操作と競合している。

## 修正の方向

ColumnRow がツールチップを閉じる目的で Escape を処理した場合は、keydown の既定動作をキャンセルし、親 dialog の Escape 処理へ到達しないようにする。親ダイアログを閉じる Escape とツールチップを閉じる Escape の優先順位を明示する。

## 根拠の区分

- **ソースを読んで確認:** ColumnRow.vue 71行で document の capture フェーズに keydown リスナーを登録し、80–83行では Escape に対して hide() だけを呼び、preventDefault／stopPropagation を行わない。
- **ソースを読んで確認:** TestWizard.vue 192行はネイティブ dialog の cancel を close に結び付け、230行で ColumnRow をその内部に描画する。
- **ソースを読んで確認:** DataReshapeDialog.vue 184行もネイティブ dialog の cancel を close に結び付け、ColumnListPicker を内部に描画する。ColumnListPicker.vue 103–106行は候補行に ColumnRow を使う。
- **未確認:** 実ブラウザーでツールチップ表示中に Escape を押し、親ダイアログが閉じることの操作確認。
