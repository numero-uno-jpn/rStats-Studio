# 90. Worker の生成が同期例外になる環境で、ファイル読み込みのメインスレッド fallback が使われない

- **対象ブランチ:** `review/chatgpt-2026-12`
- **対象ファイル:** `src/services/read-data.js`
- **該当箇所:** 9–27行
- **重要度:** 中（Worker が使えない環境で、読み込み可能な大きいファイルまで開けなくなる）

## 発生条件

ファイルサイズが 200,000 bytes を超え、`Worker` 自体は存在するものの、ブラウザーの Content Security Policy などにより Worker の生成が同期的に拒否される。

## 原因

`readData()` は Worker が存在しない場合にはメインスレッドの `here()` を使う。また、Worker が生成された後に `error` イベントが ready 前に届いた場合も `here()` へ fallback する。

しかし `new Worker(...)` は Promise executor 内で try/catch なしに実行される。CSP による `SecurityError` など、Worker コンストラクターが同期例外を投げると、Promise executor の規則で Promise は reject されるが、`here()` への fallback は実行されない。コメントにある「worker that could not be loaded」の fallback は、Worker の生成自体が拒否された場合をカバーしていない。

## 影響

Worker を利用できない環境でもメインスレッドで読み込めるファイルであるのに、200KB を超えるファイルだけ読み込みエラーになる。小さいファイルは同じ環境で開けるため、ファイルサイズによって挙動が変わり、原因も分かりにくい。

## 修正の方向

Worker の生成と初回 postMessage を try/catch で囲み、起動に失敗した場合は Worker を終了できる範囲で終了したうえで `here()` に fallback する。Worker が ready になる前の error イベントと同じ fallback 経路に統合する。

## 根拠の区分

- **ソースを読んで確認:** read-data.js 9–11行は Worker が存在しない場合だけ main-thread fallback を選ぶ。
- **ソースを読んで確認:** 同ファイル13行は `new Worker()` を同期 try/catch なしで実行する。
- **ソースを読んで確認:** 同ファイル22–25行の fallback は Worker の error イベントが発生した場合だけで、コンストラクターが同期例外を投げた場合には実行されない。
- **未確認:** Worker を拒否する CSP の環境で200KB超のファイル読み込みが失敗することの実操作確認。
