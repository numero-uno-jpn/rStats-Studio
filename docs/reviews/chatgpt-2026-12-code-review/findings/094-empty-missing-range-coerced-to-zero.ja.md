# 94. missingRange の null／空文字を 0 として受け入れ、ゼロ値を欠損扱いにする

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/data/validation.js`、`src/services/data-definitions.js`、`src/services/project-file.js`
- **該当箇所:** `validation.js` 19–20行、`data-definitions.js` 20–25行、`project-file.js` 67–76行
- **重要度:** 中（不正なプロジェクト定義を読み込むと、実データの 0 が欠損として扱われる）

## 発生条件

プロジェクトファイルの変数定義に、次のような空の missingRange が保存されている。

- `{ low: null, high: null }`
- `{ low: "", high: "" }`

## 原因

`validateDataset()` は missingRange の両端を `Number(...)` で変換して有限値かどうかを検証する。JavaScript では `Number(null)` と `Number("")` はどちらも 0 になるため、上記の空の範囲は `low <= high` を満たす有効な `0–0` の範囲として受け入れられる。

読み込み後の `isUserMissing()` も同じく `Number(range.low)`／`Number(range.high)` を使うため、数値列の値 0 が missingRange に含まれると判定され、欠損扱いになる。

## 影響

本来は範囲指定が空、または無効なプロジェクト定義であるのに、エラーにならず 0 の値だけが欠損として扱われる。ゼロが有効な測定値・対照値・イベント数などのデータでは、要約・表・解析に渡る有効データが意図せず変わる。

## 修正の方向

missingRange の low/high は、数値または空でない数値文字列であることを先に検証する。null、undefined、空文字、空白文字列を拒否する。範囲を解除する場合は missingRange 自体を null／未定義にし、両端が空の object を有効な範囲として保存しない。

## 根拠の区分

- **ソースを読んで確認:** validation.js 19–20行は Number(low/high) の有限性だけで検証するため、null と空文字を 0 として受け入れる。
- **ソースを読んで確認:** data-definitions.js 20–25行は数値型の値を Number(range.low)〜Number(range.high) で比較するため、空の両端は 0–0 として機能する。
- **ソースを読んで確認:** project-file.js 67–76行は validateDataset() をプロジェクト読み込み時の検証に使用する。
- **未確認:** low/high が null または空文字のプロジェクトを読み込み、ゼロ値が欠損扱いになることの操作確認。
