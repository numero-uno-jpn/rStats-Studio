# 83. プロジェクトファイルのダウンロード直後に Object URL を破棄し、保存完了扱いにしてしまう

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/composables/useProjectFiles.js`、`src/App.vue`
- **該当箇所:** `useProjectFiles.js` 69–80行、`App.vue` 546行
- **重要度:** 中（プロジェクトのダウンロードがブラウザーによって失敗し得るうえ、失敗しても未保存状態が解除される）

## 発生条件

Work メニューから「プロジェクトファイルを書き出す」を実行する。特に、ダウンロード開始が非同期に処理されるブラウザーや環境で発生し得る。

## 原因

`downloadProject()` は Blob から Object URL を作成し、ダウンロード用 anchor の `click()` を呼び出した直後に `URL.revokeObjectURL(url)` を実行する。ブラウザーがダウンロード対象を読み取る前に Object URL が無効化される可能性があり、ダウンロード開始が保証されない。

同じ `useProjectFiles.js` の `exportTextFile()` は、anchor を document に追加して click した後、1秒遅らせて Object URL を破棄している。プロジェクトファイルのダウンロードだけが即時破棄になっている。

さらに App.vue の `exportProjectFile()` は、`downloadProject()` が true を返すと直ちに `workSession.markExported()` を呼ぶ。`downloadProject()` は anchor.click() の実行だけで true を返すため、実際にファイルが取得できたか確認できていない。

## 影響

ブラウザーによってはプロジェクトファイルのダウンロードが開始されない、または失敗する可能性がある。それでもアプリは成功扱いにして Work の未保存状態を解除するため、利用者がプロジェクトファイルを取得できていないのに「保存済み」と判断するおそれがある。

## 修正の方向

プロジェクトファイルの Object URL も、ダウンロード開始に十分な猶予を置いてから破棄する。既存の `exportTextFile()` と同様に anchor を document に追加して click 後に除去し、Object URL は遅延して破棄する。なお、ブラウザーの download 完了イベントを一般的に取得できないため、アプリの「保存済み」表示は、少なくとも download の開始要求を出した状態と実際の保存完了を混同しないようにする。

## 根拠の区分

- **ソースを読んで確認:** useProjectFiles.js 74–79行は Object URL を作成し、anchor.click() の直後に revokeObjectURL() を実行する。
- **ソースを読んで確認:** 同ファイル36–46行の exportTextFile() は anchor を document.body に追加し、click 後に1秒遅らせて Object URL を破棄する。
- **ソースを読んで確認:** App.vue 546行は downloadProject() が true を返すと workSession.markExported() を呼ぶ。
- **未確認:** 各ブラウザーで実際にダウンロードが失敗する再現確認。問題は URL 破棄のタイミングと成功判定の設計上のリスクとして指摘する。
