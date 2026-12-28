# 74. ttestSignedTests の初期値が false のとき、符号付き検定のチェック項目を表示できない

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/composables/useAnalysisOptions.js`、`src/analyses/ttests/TTestOptions.vue`
- **該当箇所:** `useAnalysisOptions.js` 362行、`TTestOptions.vue` 13–15行・29行
- **重要度:** 中（1標本・対応あり t 検定で符号付き検定を有効化できない）

## 発生条件

新規セッション、または `ttestSignedTests` が false の保存状態で、1標本または対応ありの平均値検定フォームを開く。

## 原因

`useAnalysisOptions` は `ttestSignedTests` を `ref(false)` で初期化する。

`TTestOptions` は `beside` を `ref(ttestSignedTests.value)` で初期化するため、初期状態では false になる。符号付き検定の `CheckField` は `v-if="mode !== 'independent' && beside"` のときだけ表示される。

`beside` を true にする watcher は `ttestSignedTests` が true になった場合だけ動く。false のときはチェック項目自体が隠れているため、利用者がその項目を操作して true にする経路がない。確認できた他のフォーム・選択処理にも、この ref を true にする別の UI はない。

## 影響

新規セッションでは、1標本・対応ありの平均値検定で符号付き検定を有効化できない。設定が以前の保存状態などから true になっている場合だけチェック項目が表示されるため、機能を知っていても新規利用者は選択できない。

## 修正の方向

`beside` を初期状態から true にしてチェック項目を常に表示するか、別の明示的な操作で表示状態を切り替えられるようにする。表示状態と検定の有効状態を分ける場合は、false に戻してもチェック項目自体は残す。

## 根拠の区分

- **ソースを読んで確認:** `ttestSignedTests` の初期値は false。
- **ソースを読んで確認:** `beside` はその初期値をコピーし、watcher は true 方向にしか変更しない。
- **ソースを読んで確認:** CheckField は `beside` が true のときしか描画されない。
- **ソースを読んで確認:** GroupsForm、OneSampleForm、RepeatedForm は TTestOptions を利用するが、別の符号付き検定有効化 UI を持たない。
- **未確認:** 新規セッションで該当フォームを開き、チェック項目が表示されない実ブラウザー操作。
