# 89. Teleport されたメニューで Tab を押すと、フォーカスが起点ボタンの次へ移動しない

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/components/AnalysisPresetButton.vue`、`src/components/DataMenu.vue`、`src/components/WorkMenu.vue`、`src/components/ResultExportMenu.vue`
- **該当箇所:** `AnalysisPresetButton.vue` 60・74–75行、`DataMenu.vue` 88・109–110行、`WorkMenu.vue` 80・105–106行、`ResultExportMenu.vue` 69・88–89行
- **重要度:** 中（キーボード操作時にフォーカスがページ先頭などへ飛び、メニュー起点の自然な移動順を失う）

## 発生条件

いずれかのメニューをキーボードで開き、メニュー項目にフォーカスした状態で Tab または Shift+Tab を押す。

## 原因

4つのコンポーネントはいずれもメニューを `Teleport to="body"` で文書末尾へ移動し、Tab キーを受けると `close(false)` を呼ぶ。false は起点ボタンへフォーカスを戻さない指定である。

同時にメニューは `v-show` または `v-if` で非表示・破棄されるため、フォーカス中のメニュー項目が Tab の既定動作より先にフォーカス可能でなくなる。イベントの既定動作はキャンセルされないので、ブラウザーは起点ボタンではなく、非表示・破棄された項目の DOM 位置（body 末尾）を基準に次のフォーカス先を決める。結果としてページ先頭へ戻るなど、起点ボタンの直後にある操作へ自然に進めない。

## 影響

キーボード利用者がメニューを開いて項目を確認した後、Tab でメニューを抜けると、フォーカスがページの先頭や文書末尾側へ飛ぶ。メニューを開いたボタンの次の操作へ進むために、再度 Tab／Shift+Tab を繰り返す必要があり、操作の連続性を損なう。

## 修正の方向

Tab／Shift+Tab でメニューを閉じる際は、いったん起点ボタンへフォーカスを戻してから、Tab の既定動作に任せる。これにより Tab はボタンの次へ、Shift+Tab はボタンの前へ進める。必要に応じて、起点ボタンの次・前のフォーカス可能要素へ明示的に移動する方法でもよい。

## 根拠の区分

- **ソースを読んで確認:** AnalysisPresetButton.vue 60行、DataMenu.vue 88行、WorkMenu.vue 80行は Tab で `close(false)` を呼ぶ。
- **ソースを読んで確認:** ResultExportMenu.vue 69行も Tab で `close(false)` を呼び、直後に return する。
- **ソースを読んで確認:** 4コンポーネントはいずれもメニューを body へ Teleport しており、各メニューを v-show または v-if で非表示・破棄する。
- **未確認:** 各ブラウザーで Tab／Shift+Tab 後のフォーカス位置を実測した操作確認。
