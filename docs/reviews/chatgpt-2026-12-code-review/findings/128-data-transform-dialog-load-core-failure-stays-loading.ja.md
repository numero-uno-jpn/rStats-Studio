# 128. データ変換・データ再構成ダイアログの計算エンジン読み込み失敗が未処理になり、画面が Loading のまま残る

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/components/DataTransformDialog.vue`、`src/components/DataReshapeDialog.vue`
- **関連ファイル:** `src/services/transforms/derived-columns.js`
- **該当箇所:** `watch(() => props.open, ...)` 内の `loadCore().then(...)`
- **重要度:** 低〜中（エンジン読み込み失敗時に変換ダイアログが利用不能になる）

## 発生条件

データ変換ダイアログを初めて開いた際、`loadCore()` が内部で読み込む rStats.js または時系列モジュールの import が失敗する。

## 原因

`DataTransformDialog.vue` と `DataReshapeDialog.vue` は、ダイアログを開くたびに `loadCore().then((loaded) => { core.value = loaded; })` を呼び出すが、reject 時の catch がない。

`loadCore()` は `Promise.all([loadRStats(), loadRStatsTimeSeries()])` を待つため、どちらか一方でも読み込みに失敗すると Promise が reject する。ダイアログ側はエラー状態を設定せず、`core` は null のままとなる。

両テンプレートは `!core` の間、Loading の表示を続けるだけで、エラー表示や再試行操作を提供しない。結果として、読み込み失敗が起きた場合に利用者は原因を把握できず、データ変換・再構成処理を開始できない。

## 影響

- データ変換またはデータ再構成ダイアログが Loading のままになり、該当機能を利用できない。
- Promise rejection が未処理になり、コンソールにエラーが残る。
- ダイアログを閉じて再度開けば再試行される可能性があるが、画面上にその案内はない。

## 修正の方向

`loadCore()` を try/catch で囲み、読み込み失敗時はエラー状態を設定してダイアログ内に説明を表示する。再試行ボタンを用意し、再試行時には同じ Promise の失敗状態を保持しないようにする。

## 根拠の区分

- **ソースを読んで確認:** `DataTransformDialog.vue` と `DataReshapeDialog.vue` は `loadCore().then(...)` を呼ぶが catch がない。
- **ソースを読んで確認:** `loadCore()` は rStats.js と時系列モジュールの両方を `Promise.all` で読み込む。
- **ソースを読んで確認:** 両テンプレートは `core` が null の間、Loading を表示し続ける。
- **未確認:** エンジン import を意図的に失敗させた場合の実ブラウザー再現。
