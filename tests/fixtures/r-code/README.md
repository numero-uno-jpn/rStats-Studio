# レポートのコードを R と照合する

`src/services/r-functions.js` に関数を足すときは、R で同じ値になることを確かめてから足す (仕様書 §82)。CI では流さない (R が要るため)。

1. 専用画面の例をすべて実行し、R のコードと、計算エンジンの値を書き出す。JavaScript のコードは、ここで実行し直して比べる
   `node tests/fixtures/r-code/write-examples.mjs <新しいフォルダ> [例の id]`
2. R で実行して、値を比べる (`jsonlite` が要る)
   `Rscript tests/fixtures/r-code/compare.R <フォルダ> 0 1`

`SAME` は値が一致、`ERR` は R のエラー、`LOW` は一致しない値があるもの、`NONE` は比べる数がないもの。`LOW` は原因を必ず見る。値の並びや名前が違って比べられないだけのものと、反復計算の止まり方の違いがある。

2026-12-27 の結果 (R 4.5.2、rStats.js 1.49.3) は `PROGRESS.md` にある。
