# 94. プロジェクト読込時に missingRange の空端点を検証せず、ゼロ値を欠損扱いにする

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/services/project-file.js`、`src/services/data-definitions.js`
- **該当箇所:** `project-file.js` 67–97行・259行、`data-definitions.js` 20–25行
- **重要度:** 中（不正なプロジェクト定義を読み込むと、実データの 0 が欠損として扱われる）

## 発生条件

プロジェクトファイルの数値変数に、次のような空の missingRange が保存されている。

- `{ low: null, high: null }`
- `{ low: "", high: "" }`

## 原因

`parseProjectSnapshot()` は `assertDataset()` を呼び出すが、`assertDataset()` が検証するのは dataset の形、変数 ID／名前の一意性、row ID などに限られる。変数の `missingRange` の型や low/high の値は検証していない。そのため、上記の空の範囲を含むプロジェクトファイルが受け入れられる。

読み込み後の `isUserMissing()` は `Number(range.low)`／`Number(range.high)` で範囲を比較する。JavaScript では `Number(null)` と `Number("")` はどちらも 0 になるため、空の両端は有効な `0–0` の範囲として機能し、数値列の値 0 が欠損扱いになる。

## 影響

本来は範囲指定が空、または無効なプロジェクト定義であるのに、読み込みエラーにならず 0 の値だけが欠損として扱われる。ゼロが有効な測定値・対照値・イベント数などのデータでは、要約・表・解析に渡る有効データが意図せず変わる。

## 修正の方向

プロジェクト読み込み時の `assertDataset()` で missingRange の構造と low/high を検証する。low/high は数値、または空でない数値文字列に限定し、null、undefined、空文字、空白文字列を拒否する。範囲を解除する場合は missingRange 自体を null／未定義にし、両端が空の object を有効な範囲として保存しない。

## 根拠の区分

- **ソースを読んで確認:** project-file.js 67–97行の `assertDataset()` は変数 ID／名前と row ID 等を検証するが、missingRange を検証しない。
- **ソースを読んで確認:** project-file.js 259行は `parseProjectSnapshot()` から `assertDataset(project.dataset)` を呼ぶ。
- **ソースを読んで確認:** data-definitions.js 20–25行は数値型の値を Number(range.low)〜Number(range.high) で比較するため、空の両端は 0–0 として機能する。
- **仕様上確認:** `Number(null)` と `Number("")` は 0 になる。
- **未確認:** low/high が null または空文字のプロジェクトを読み込み、ゼロ値が欠損扱いになることの実操作確認。
