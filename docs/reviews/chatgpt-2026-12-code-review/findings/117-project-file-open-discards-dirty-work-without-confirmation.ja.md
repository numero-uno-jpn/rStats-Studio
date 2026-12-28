# 117. 未保存の Work がある状態でプロジェクトファイルを開くと、確認なしに現在の作業が置き換わる

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/composables/useWorkSession.js`、`src/composables/useProjectFiles.js`
- **関連ファイル:** `src/App.vue`、`src/components/WorkMenu.vue`
- **該当箇所:** `startFromFile()`／`startFromFileNow()`、`importProjectFile()`
- **重要度:** 高（未保存のデータ・Notebook・レポートを確認なしに失う）

## 発生条件

1. Work の状態が未保存（`workSession.dirty === true`）である。
2. Work メニューから「プロジェクトファイルを開く」を選択する。
3. 有効なプロジェクトファイルを選ぶ。

## 原因

保存済み Work の再開を行う `resumeWork()` は、現在の Work が dirty の場合に `confirmDialog()` で確認してから読み込む。

一方、プロジェクトファイルを開く経路は、App.vue の `openProjectFile()` から `workSession.startFromFile(() => importProjectFile(event))` を直接呼ぶ。`startFromFile()` と `startFromFileNow()` には dirty の確認処理がなく、`importProjectFile()` はファイルを読み込んだ後に `applyProject()` を実行して、データセット、Notebook、レポート、各種履歴を置き換える。

このため、現在の Work が未保存であっても、ファイルを選ぶだけで既存の状態が置き換わる。ファイル読み込み中は `loading` が true になり、変更監視側も変更を保存対象として記録しないため、読み込み中に行われた編集も保護されない。

## 影響

- 未保存のデータセット編集、Notebook の解析結果・コメント、レポート編集が、プロジェクトファイルの内容に置き換えられて失われる。
- 保存済み Work の再開では確認されるのに、プロジェクトファイルを開く場合は確認されず、操作経路によって保護動作が異なる。
- 読み込み後は新しいプロジェクトが現在の Work として扱われるため、失われた変更を Undo で戻すこともできない。

## 修正の方向

`startFromFile()` の開始前に dirty を確認し、未保存なら保存・破棄・キャンセルの選択を求める。確認後にファイルを読み込む場合も、読み込み開始前の変更世代を保持し、読み込み中に状態が変わった場合は上書きしないか、再確認する。保存済み Work の再開と同じ置換保護ポリシーを適用する。

## 根拠の区分

- **ソースを読んで確認:** `resumeWork()` は dirty の場合に `confirmDialog()` を呼ぶ。
- **ソースを読んで確認:** `startFromFile()` は dirty を確認せず、`startFromFileNow()` を実行する。
- **ソースを読んで確認:** App.vue の `openProjectFile()` は `startFromFile()` に `importProjectFile()` を渡す。
- **ソースを読んで確認:** `importProjectFile()` は読み込み後に `applyProject()` を呼び、データセット・Notebook・レポート・履歴を置き換える。
- **未確認:** dirty な Work を持つ状態でプロジェクトファイルを開く実ブラウザー操作の確認。
