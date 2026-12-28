# 112. プロジェクトファイルのダウンロード直後に Blob URL を即時 revoke している

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/composables/useProjectFiles.js`
- **該当箇所:** `downloadProject()` の `URL.revokeObjectURL(url)`
- **重要度:** 中（ブラウザーによってはプロジェクトファイルの保存が失敗する）

## 発生条件

「プロジェクトファイルをダウンロード」を実行する。

## 原因

`downloadProject()` は Blob URL を生成し、ダウンロード用リンクに設定して `anchor.click()` を実行した直後、同じ同期処理内で `URL.revokeObjectURL(url)` を呼び出している。

リンクのクリックはダウンロード開始を要求するが、ブラウザーが実際に Blob URL の内容を読み取る処理が完了したことまでは保証しない。読み取り前に URL を revoke すると、ダウンロードが失敗する、または内容を取得できない可能性がある。

同じファイル内の `exportTextFile()` は、リンクをクリックした後に `window.setTimeout(..., 1000)` で revoke を遅らせている。プロジェクトファイルのダウンロードだけ即時 revoke となっており、処理が不整合である。

## 影響

- プロジェクトファイルを保存しようとしても、ブラウザーによってはダウンロードが開始されない、またはファイル内容を取得できない。
- データや Notebook を含む作業全体のバックアップができず、ファイル保存に失敗する可能性がある。

## 修正の方向

`exportTextFile()` と同様に、クリック後に十分な猶予を置いて revoke する。可能なら共通のダウンロード処理にまとめ、Blob URL の寿命管理を一貫させる。

## 根拠の区分

- **ソースを読んで確認:** `downloadProject()` は `anchor.click()` の直後に `URL.revokeObjectURL(url)` を実行する。
- **ソースを読んで確認:** 同じファイルの `exportTextFile()` は `window.setTimeout(..., 1000)` の後に revoke する。
- **未確認:** 対象ブラウザーで即時 revoke によりダウンロードが失敗する実機再現。
