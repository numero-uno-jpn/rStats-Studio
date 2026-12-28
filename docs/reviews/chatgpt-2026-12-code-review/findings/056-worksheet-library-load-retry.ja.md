# 56. Worksheet のライブラリ読込失敗が未処理で、以後の再試行もできない

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/components/Worksheet.vue`
- **該当箇所:** 486–492行、607行前後
- **重要度:** 高（データ編集画面が復旧不能になる）

## 発生条件

App 起動時または Worksheet の再マウント時に、`jspreadsheet-ce` の動的 import がネットワーク障害やチャンク取得失敗で reject する。

## 原因

`mountGrid()` は `jspreadsheetPromise` に import Promise を保存し、直接 await しているが、reject を捕捉していない。初回の `onMounted` からも `mountGrid()` を `void` で呼ぶため、失敗は未処理 Promise rejection になる。

さらに、Promise が reject した場合も `jspreadsheetPromise` を null に戻さない。後続の dataset/locale 変更で `mountGrid()` が再度呼ばれても、同じ reject 済み Promise を await するだけで再試行されない。

## 影響

Worksheet が描画されず、利用者はデータの閲覧・編集・行列操作ができない。ネットワークが復旧しても、アプリを再読み込みしない限り Worksheet は復旧しない。エラー表示もないため、原因がライブラリ読込失敗であることも分からない。

## 修正の方向

import を try/catch し、失敗時は `jspreadsheetPromise = null` に戻して再試行可能にする。Worksheet 内に読込エラー状態を表示し、再試行ボタンを用意する。初回 `mountGrid()` 呼び出しの rejection も確実に処理する。

## 根拠の区分

- **ソースを読んで確認:** `jspreadsheetPromise` は初回 import の Promise をキャッシュし、成功・失敗に関係なく保持する。
- **ソースを読んで確認:** `mountGrid()` は Promise を catch せず await する。
- **ソースを読んで確認:** 初回呼び出しは `onMounted` から非同期に起動され、失敗時のエラー表示や再試行処理がない。
- **未確認:** import チャンクを失敗させる実ブラウザーテスト。
