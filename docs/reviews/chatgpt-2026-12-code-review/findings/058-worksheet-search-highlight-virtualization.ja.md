# 58. 大きな Worksheet で検索ハイライトが初期の仮想行にしか付かない

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/components/Worksheet.vue`、`src/services/worksheet-window.js`
- **該当箇所:** `Worksheet.vue` 389–410行、`worksheet-window.js` 146–158行
- **重要度:** 低〜中（検索結果の視覚的な位置確認が不完全）

## 発生条件

Worksheet の行数が多く、仮想行の全生成に 10 ms 以上かかるデータで検索を実行する。特に、初期表示範囲より後ろに複数の一致行がある場合に発生する。

## 原因

`highlightMatches()` は最初に `rowWindow.fill()` を呼ぶが、戻り値を await せず、直後に全行を走査して `getCellFromCoords()` でハイライト対象セルを探す。

`rowWindow.fill()` は非同期関数で、内部の `makeUntil(Infinity)` は処理時間が 10 ms を超えるとタイマーで yield しながら行を生成する。そのため、大きなデータでは `highlightMatches()` が走査を始めた時点で、後半の `instance.rows[y]` やセル要素がまだ作られていない。見つからなかったセルにはハイライトが付かず、fill 完了後に再度ハイライトする処理もない。

## 影響

検索結果一覧には一致行がすべて表示されるのに、Worksheet 上では初期生成済み範囲の一致しかハイライトされない。利用者が検索結果の位置関係を視覚的に把握できず、複数一致箇所の確認が難しくなる。

## 修正の方向

`highlightMatches()` を非同期化して `await rowWindow.fill()` の後にハイライトを適用する。検索語や dataset revision の変更を待機中に検出できるよう request ID を持たせ、古い検索の fill 完了が新しい検索結果を上書きしないようにする。全行生成が重い場合は、表示範囲ごとにハイライトを適用する方式も検討する。

## 根拠の区分

- **ソースを読んで確認:** `highlightMatches()` は `rowWindow.fill()` を await せず、直後に全行のセルを取得する。
- **ソースを読んで確認:** `fill()` は `makeUntil(Infinity)` を await し、処理時間が長い場合は途中で yield する。
- **ソースを読んで確認:** fill 完了後に `highlightMatches()` を再実行するコールバックは登録されていない。
- **未確認:** 大きなデータセットでの実ブラウザー表示テスト。
